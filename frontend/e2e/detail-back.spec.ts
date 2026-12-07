import {test, expect, type Page} from './beta-fixtures';

const event = {id: 'back-event', name: 'Community workshop', organizer: 'Community', geography: 'PH', region: 'NCR', section: 'upcoming', status: 'scheduled', start: {value: '2035-12-15', precision: 'date'}, topics: [], format: 'online', notices: [], announcements: [], announcement_url: 'https://example.org/event'};
const course = {id: 'back-course', title: 'Community learning program', publisher: 'TESDA', url: 'https://e-tesda.gov.ph/course/', benefit: 'Learn at your own pace.', eligibility: 'Open to everyone.', cost_note: 'Free online access.', deadline: null, deadline_label: 'Self-paced', availability_note: 'Check the official catalogue.', checked_at: new Date().toISOString(), status: 'self_paced'};
type Kind = 'event' | 'course';
type Mode = 'native' | 'unavailable' | 'throw' | 'delayed';
interface BackProbe {mode: Mode; calls: number; skips: number; errors: string[]; styles: {marker?: string; duration: string; old: string; blend: string; pointer: string; focus: string; y: number}[]; release: () => void}
declare global {interface Window {__backProbe: BackProbe}}
const heading = (page: Page, kind: Kind) => page.locator(kind === 'event' ? '#paper-title' : '#learning-detail-title');
const card = (page: Page, kind: Kind) => page.getByRole('link', {name: kind === 'event' ? event.name : course.title, exact: true});
const back = (page: Page, kind: Kind) => page.getByRole('button', {name: kind === 'event' ? 'Back to events' : 'Back to courses', exact: true});
const directUrl = (kind: Kind) => kind === 'event' ? '/?event=back-event' : '/?view=program&program=back-course';
async function setup(page: Page, kind: Kind, direct = false) {
  await page.route('**/api/events', route => route.fulfill({json: {events: [event]}}));
  await page.route('**/api/opportunities', route => route.fulfill({json: {opportunities: [course]}}));
  await page.route('**/api/public-sources', route => route.fulfill({json: {communities: [], platforms: []}}));
  await page.addInitScript(() => {
    sessionStorage.setItem('communit:brand-opening-seen:v2', 'true');
    const native = document.startViewTransition.bind(document);
    const probe: BackProbe = window.__backProbe = {mode: 'native', calls: 0, skips: 0, errors: [], styles: [], release: () => {}};
    addEventListener('unhandledrejection', event => probe.errors.push(String(event.reason)));
    document.startViewTransition = ((update: () => void) => {
      probe.calls++;
      if (probe.mode === 'throw') throw new Error('Capture unavailable');
      if (probe.mode === 'delayed') {
        let ready!: () => void, finished!: () => void;
        const readyPromise = new Promise<void>(resolve => ready = resolve);
        const finishedPromise = new Promise<void>(resolve => finished = resolve);
        probe.release = () => {update(); ready(); finished();};
        return {ready: readyPromise, updateCallbackDone: finishedPromise, finished: finishedPromise, skipTransition: () => {probe.skips++;}};
      }
      const transition = native(update);
      void transition.ready.then(() => {
        if (document.documentElement.dataset.eventTransition !== 'back') return;
        probe.styles.push({marker: document.documentElement.dataset.eventTransition,
          duration: getComputedStyle(document.documentElement, '::view-transition-new(root)').animationDuration,
          old: getComputedStyle(document.documentElement, '::view-transition-old(root)').animationName,
          blend: getComputedStyle(document.documentElement, '::view-transition-new(root)').mixBlendMode,
          pointer: getComputedStyle(document.documentElement, '::view-transition').pointerEvents,
          focus: document.activeElement?.id || '', y: scrollY});
      }, () => {});
      return transition;
    }) as typeof document.startViewTransition;
  });
  await page.goto(direct ? directUrl(kind) : '/');
  if (direct) {await expect(heading(page, kind)).toBeFocused(); return 0;}
  await card(page, kind).scrollIntoViewIfNeeded();
  await card(page, kind).focus();
  await page.waitForTimeout(650);
  const y = await page.evaluate(() => scrollY);
  await card(page, kind).press('Enter');
  await expect(heading(page, kind)).toBeFocused();
  await expect(page.locator('html')).not.toHaveAttribute('data-event-transition');
  return y;
}
async function mode(page: Page, value: Mode) {
  await page.evaluate(value => {
    window.__backProbe.mode = value;
    if (value === 'unavailable') Object.defineProperty(document, 'startViewTransition', {value: undefined});
  }, value);
}
async function clean(page: Page) {
  await expect(page.locator('html')).not.toHaveAttribute('data-event-transition');
  expect(await page.evaluate(() => window.__backProbe.errors)).toEqual([]);
}
for (const kind of ['event', 'course'] as const) {
  for (const method of ['button', 'escape', 'history'] as const) test(`${kind} ${method} crossfades Back with exact focus and scroll`, async ({page}) => {
    await page.setViewportSize({width: method === 'button' ? 1440 : 390, height: 900});
    const y = await setup(page, kind);
    if (method === 'button') await back(page, kind).click();
    else if (method === 'escape') await page.keyboard.press('Escape');
    else await page.goBack();
    await expect(card(page, kind)).toBeFocused();
    expect(Math.abs(await page.evaluate(() => scrollY) - y)).toBeLessThan(3);
    await expect.poll(() => page.evaluate(() => window.__backProbe.styles.length)).toBe(1);
    const styles = await page.evaluate(() => window.__backProbe.styles[0]);
    expect(styles).toMatchObject({marker: 'back', duration: '0.12s', old: 'none', blend: 'normal', pointer: 'none'});
    expect(Math.abs(styles.y - y)).toBeLessThan(3);
    await clean(page);
    await page.goForward();
    await expect(heading(page, kind)).toBeFocused();
  });
  for (const quiet of ['reduced', 'forced', 'unavailable', 'throw', 'theme'] as const) test(`${kind} ${quiet} return preserves navigation and cleans up`, async ({page}) => {
    const y = await setup(page, kind);
    if (quiet === 'reduced') await page.emulateMedia({reducedMotion: 'reduce'});
    else if (quiet === 'forced') await page.emulateMedia({forcedColors: 'active'});
    else if (quiet === 'theme') await page.evaluate(() => document.documentElement.dataset.themeTransition = 'light');
    else await mode(page, quiet);
    const calls = await page.evaluate(() => window.__backProbe.calls);
    await back(page, kind).click();
    await expect(card(page, kind)).toBeFocused();
    // Switching forced colors hides artwork, so the shorter board can clamp
    // an old position to its new scroll limit. Focus still returns to the card.
    const expectedY = quiet === 'forced'
      ? await page.evaluate(original => Math.min(original, document.documentElement.scrollHeight - innerHeight), y) : y;
    expect(Math.abs(await page.evaluate(() => scrollY) - expectedY)).toBeLessThan(3);
    expect(await page.evaluate(() => window.__backProbe.calls)).toBe(calls + (quiet === 'throw' ? 1 : 0));
    await clean(page);
  });
  test(`${kind} direct link returns once without leaving the site`, async ({page}) => {
    await setup(page, kind, true);
    const length = await page.evaluate(() => history.length);
    await back(page, kind).evaluate(button => {(button as HTMLButtonElement).click(); (button as HTMLButtonElement).click();});
    await expect(heading(page, kind)).toBeHidden();
    await expect(kind === 'course' ? page.locator('#courses') : card(page, kind)).toBeFocused();
    expect(await page.evaluate(() => history.length)).toBe(length);
    await expect.poll(() => page.evaluate(() => window.__backProbe.styles.length)).toBe(1);
    await clean(page);
  });
  for (const destination of ['sources', 'section', 'forward'] as const) test(`${kind} delayed Back cannot override ${destination}`, async ({page}) => {
    await setup(page, kind);
    await mode(page, 'delayed');
    await back(page, kind).click();
    await expect(page.locator('html')).toHaveAttribute('data-event-transition', 'back');
    if (destination === 'forward') await page.goForward();
    else {
      const surface = page.locator(kind === 'event' ? '.warm-masthead' : '.learning-detail-page .source-masthead');
      await surface.getByRole('link', {name: destination === 'sources' ? 'Sources' : 'Courses', exact: true}).click();
    }
    const href = page.url();
    const focused = await page.evaluate(() => document.activeElement?.id);
    await page.evaluate(() => window.__backProbe.release());
    expect(page.url()).toBe(href);
    expect(await page.evaluate(() => document.activeElement?.id)).toBe(focused);
    // If Back never committed, Forward may keep focus on the still-visible Back
    // control. The stale callback must preserve that focus, not force a new one.
    if (destination === 'forward') await expect(heading(page, kind)).toBeVisible();
    else await expect(heading(page, kind)).toBeHidden();
    await clean(page);
  });
  test(`${kind} scrolling interrupts pending snapshots without losing Back`, async ({page}) => {
    const y = await setup(page, kind);
    await mode(page, 'delayed');
    await back(page, kind).click();
    await expect(page.locator('html')).toHaveAttribute('data-event-transition', 'back');
    await page.evaluate(() => {dispatchEvent(new Event('wheel')); window.__backProbe.release();});
    await expect(card(page, kind)).toBeFocused();
    expect(Math.abs(await page.evaluate(() => scrollY) - y)).toBeLessThan(3);
    expect(await page.evaluate(() => window.__backProbe.skips)).toBeGreaterThan(0);
    await clean(page);
  });
}
