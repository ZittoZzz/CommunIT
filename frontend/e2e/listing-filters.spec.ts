import {test, expect, type Locator, type Page} from './beta-fixtures';

const taxonomy = {version: 1, type: 'training', cost: 'free', subsidized: false, cost_conflict: false, mode: 'online', region: 'Philippines'};
const event = (id: string, name: string, day: string, extra = {}) => ({
  id, name, organizer: 'Community builders', geography: 'PH', region: 'NCR',
  section: 'upcoming', status: 'scheduled', start: {value: day, precision: 'date', timezone: 'Asia/Manila'},
  end: null, deadline: null, registration_status: 'unknown', notices: [], announcements: [],
  topics: ['cloud'], format: 'online', taxonomy, announcement_url: 'https://example.org/workshop', ...extra,
});
const events = [
  event('cloud-intro', 'Cloud foundations workshop', '2035-12-03'),
  event('cloud-paid', 'Cloud professional workshop', '2035-12-03', {taxonomy: {...taxonomy, cost: 'paid'}}),
  event('ai-lab', 'AI community lab', '2035-12-06', {topics: ['ai_data'], format: 'hybrid', taxonomy: {...taxonomy, mode: 'hybrid'}}),
  event('cloud-advanced', 'Cloud advanced workshop', '2035-12-12'),
  event('onsite-community', 'Community meetup', '2035-12-18', {topics: ['community'], format: 'in_person', taxonomy: {...taxonomy, type: 'meetup', mode: 'onsite'}}),
  event('unconfirmed', 'Community gathering', '2035-12-20', {topics: ['general_it'], taxonomy: undefined}),
  event('subsidized', 'Software training', '2035-12-28', {topics: ['software_development'], taxonomy: {...taxonomy, cost: 'paid', subsidized: true}}),
  event('january', 'January security conference', '2036-01-02', {topics: ['cybersecurity'], taxonomy: {...taxonomy, type: 'conference', cost: 'paid'}}),
];
const program = {
  id: 'independent-learning', title: 'Independent learning program', publisher: 'TESDA',
  url: 'https://e-tesda.gov.ph/course/', benefit: 'Self-paced learning for the Philippine community.',
  eligibility: 'Check the provider requirements.', cost_note: 'Free learning; exam fees are separate.',
  availability_note: 'Learn at your own pace.', deadline: null, deadline_label: 'Self-paced',
  checked_at: '2035-12-03T00:00:00Z', status: 'self_paced', taxonomy,
};

const observed = new WeakMap<Page, {errors: string[]; writes: string[]}>();
test.beforeEach(async ({page}) => {
  await page.clock.setFixedTime(new Date('2035-12-03T04:00:00Z'));
  await page.emulateMedia({reducedMotion: 'reduce'});
  await page.addInitScript(() => sessionStorage.setItem('communit:brand-opening-seen:v2', 'true'));
  await page.route('**/api/events', route => route.fulfill({json: {events}}));
  await page.route('**/api/opportunities', route => route.fulfill({json: {opportunities: [program]}}));
  await page.route('**/api/public-sources', route => route.fulfill({json: {communities: [], platforms: []}}));
  const result = {errors: [] as string[], writes: [] as string[]};
  observed.set(page, result);
  page.on('pageerror', error => result.errors.push(error.message));
  page.on('request', request => { if (request.method() !== 'GET') result.writes.push(request.url()); });
});
test.afterEach(async ({page}) => {
  expect(observed.get(page)?.errors).toEqual([]);
  expect(observed.get(page)?.writes).toEqual([]);
});

async function load(page: Page, width = 1440, height = 900) {
  await page.setViewportSize({width, height});
  await page.goto(process.env.COMMUNIT_FILTER_BASELINE ? '/?layout=before#events' : '/#events');
  await expect(page.locator('.explore-select')).toHaveCount(events.length);
  await expect(page.getByRole('searchbox', {name: 'Search events'})).toBeVisible();
  await expect(page.locator('#events')).toBeFocused();
  await page.evaluate(() => document.fonts.ready);
}
async function capture(page: Page, name: string) {
  await page.screenshot({path: `../.impeccable/review/calm-search/${name}.png`});
}
const resultStatus = (page: Page) => page.getByRole('status').filter({hasText: /^\d+ upcoming events?/});
async function expectNavbarSearch(page: Page) {
  const header = page.locator('.warm-masthead');
  const search = header.getByRole('searchbox', {name: 'Search events'});
  const trigger = header.getByRole('button', {name: /^Filters/});
  await expect(search).toBeVisible();
  await expect(trigger).toBeVisible();
  await expect(page.locator('.listing-tools').getByRole('searchbox')).toHaveCount(0);
  await expect(page.locator('.listing-tools').getByRole('combobox')).toHaveCount(0);
  const searchBounds = (await search.boundingBox())!;
  const triggerBounds = (await trigger.boundingBox())!;
  const formBounds = (await header.getByRole('search', {name: 'Search events'}).boundingBox())!;
  const navBounds = (await header.getByRole('navigation', {name: 'Main navigation'}).boundingBox())!;
  expect(triggerBounds.x).toBeGreaterThanOrEqual(searchBounds.x + searchBounds.width - 1);
  expect(Math.abs(triggerBounds.y + triggerBounds.height / 2 - searchBounds.y - searchBounds.height / 2)).toBeLessThan(2);
  if (page.viewportSize()!.width >= 1100) {
    expect(Math.abs(formBounds.x + formBounds.width / 2 - page.viewportSize()!.width / 2)).toBeLessThanOrEqual(1);
    expect(navBounds.x).toBeGreaterThanOrEqual(formBounds.x + formBounds.width);
  } else if (page.viewportSize()!.width <= 600) {
    expect(Math.abs(searchBounds.y + searchBounds.height / 2 - navBounds.y - navBounds.height / 2)).toBeLessThan(2);
    await expect(header.getByRole('link', {name: 'Events', exact: true})).toHaveCount(0);
    await expect(header.getByRole('link', {name: 'Courses', exact: true})).toHaveCount(0);
    await expect(header.getByRole('link', {name: 'Sources', exact: true})).toHaveCount(0);
  } else expect(searchBounds.y).toBeGreaterThanOrEqual(navBounds.y + navBounds.height);
  await expectWithinViewport(page, header);
}
async function openFilters(page: Page) {
  const trigger = page.locator('.warm-masthead').getByRole('button', {name: /^Filters/});
  await trigger.click();
  const panel = page.getByRole('region', {name: 'Event filters'});
  await expect(panel).toBeVisible();
  await expect(trigger).toHaveAttribute('aria-expanded', 'true');
  await expect(panel.getByRole('combobox')).toHaveCount(2);
  await expectWithinViewport(page, panel);
  return panel;
}
async function chooseFilter(panel: Locator, name: string, value: string) {
  const control = panel.getByRole('combobox', {name, exact: true});
  if (await control.evaluate(el => el.tagName === 'SELECT')) await control.selectOption(value);
  else {
    const label = await panel.locator('.listing-filter-field').filter({hasText: name}).locator(`option[value="${value}"]`).textContent();
    await control.click();
    await panel.getByRole('option', {name: label!, exact: true}).click();
  }
}
async function expectFilter(panel: Locator, name: string, value: string) {
  const control = panel.getByRole('combobox', {name, exact: true});
  if (await control.evaluate(el => el.tagName === 'SELECT')) await expect(control).toHaveValue(value);
  else {
    const label = await panel.locator('.listing-filter-field').filter({hasText: name}).locator(`option[value="${value}"]`).textContent();
    await expect(control).toHaveText(label!);
  }
}
async function expectWithinViewport(page: Page, locator: Locator) {
  const bounds = await locator.boundingBox();
  expect(bounds).not.toBeNull();
  const viewport = page.viewportSize()!;
  expect(bounds!.x).toBeGreaterThanOrEqual(-1);
  expect(bounds!.y).toBeGreaterThanOrEqual(-1);
  expect(bounds!.x + bounds!.width).toBeLessThanOrEqual(viewport.width + 1);
  expect(bounds!.y + bounds!.height).toBeLessThanOrEqual(viewport.height + 1);
}

type SearchActionSample = {value: string; count: number; y: number};
type SearchAction = {before: SearchActionSample; after?: SearchActionSample};
type TypingSample = SearchActionSample & {phase: number; at: number; lastInputAt: number; top: number; focused: boolean};
type TypingTrace = {phase: number; inputs: TypingSample[]; changes: TypingSample[]; frames: TypingSample[]; stop: () => void};
async function armSearchAction(page: Page, name: 'keydown' | 'click' | 'change' | 'focusout', selector: string) {
  // Sample inside the browser before the action, then on its next paint. This
  // verifies a pending draft was flushed/cancelled without protocol timing races.
  await page.evaluate(({name, selector}) => {
    const host = window as Window & {searchAction?: SearchAction};
    delete host.searchAction;
    const sample = () => ({
      value: document.querySelector<HTMLInputElement>('.listing-search input')!.value,
      count: document.querySelectorAll('.explore-select').length, y: scrollY,
    });
    const listen = (event: Event) => {
      if (!(event.target instanceof Element) || !event.target.matches(selector)) return;
      if (event instanceof KeyboardEvent && event.key !== 'Enter') return;
      document.removeEventListener(name, listen, true);
      const action = {before: sample()} as SearchAction;
      host.searchAction = action;
      requestAnimationFrame(() => { action.after = sample(); });
    };
    document.addEventListener(name, listen, true);
  }, {name, selector});
}
async function readSearchAction(page: Page, clocked = false) {
  if (clocked) await page.clock.runFor(32);
  await expect.poll(() => page.evaluate(() => !!(window as Window & {searchAction?: SearchAction}).searchAction?.after)).toBe(true);
  return (await page.evaluate(() => (window as Window & {searchAction?: SearchAction}).searchAction))!;
}

test('navbar search and its two filters compose while courses keep their own listing', async ({page}) => {
  await load(page);
  await expectNavbarSearch(page);
  await capture(page, 'desktop-1440-closed');
  const search = page.getByRole('searchbox', {name: 'Search events'});
  await search.fill('advanced');
  await expect(page.locator('.explore-select')).toHaveText(['Cloud advanced workshop']);
  const panel = await openFilters(page);
  const interest = panel.getByRole('combobox', {name: 'Interest', exact: true});
  const attendance = panel.getByRole('combobox', {name: 'Attendance', exact: true});
  await capture(page, 'desktop-1440-filters');
  await interest.selectOption('community');
  await expect(page.locator('.explore-select')).toHaveCount(0);
  await interest.selectOption('cloud');
  await expect(page.locator('.explore-select')).toHaveText(['Cloud advanced workshop']);
  await attendance.selectOption('in_person');
  await expect(page.locator('.explore-select')).toHaveCount(0);
  await attendance.selectOption('online');
  await expect(page.locator('.explore-select')).toHaveText(['Cloud advanced workshop']);
  await expect(resultStatus(page)).toHaveText(/^1 upcoming event.*search and filters\.$/);
  await expect(page.locator('.listing-calendar .has-events')).toHaveCount(1);
  await expect(page.locator('.listing-calendar').getByRole('button', {name: /December 12, 2035, 1 event/})).toBeVisible();
  await expect(page.locator('.learning-program-card')).toHaveCount(1);
  await expect(page.locator('.learning-program-card')).toContainText(program.title);
  await panel.getByRole('button', {name: 'Show results', exact: true}).click();
  await expect(panel).toBeHidden();
  await expectWithinViewport(page, page.locator('#event-day-2035-12-12'));
  await capture(page, 'desktop-1440-filtered');
  await openFilters(page);
  await panel.getByRole('button', {name: 'Clear all', exact: true}).click();
  await expect(panel).toBeHidden();
  await expect(search).toBeFocused();
  await expect(search).toHaveValue('');
  await expect(page.locator('.explore-select')).toHaveCount(events.length);
  await openFilters(page);
  await expect(interest).toHaveValue('');
  await expect(attendance).toHaveValue('');
});

test('no matches leaves an empty calendar and clear restores results and search focus', async ({page}) => {
  await load(page);
  const search = page.getByRole('searchbox', {name: 'Search events'});
  await search.fill('No such event');
  await expect(page.getByRole('heading', {name: 'No matching events.', exact: true})).toBeVisible();
  const calendar = page.locator('.listing-calendar');
  await expect(calendar.locator('.has-events')).toHaveCount(0);
  await expect(calendar.getByRole('button', {name: 'Previous month'})).toBeDisabled();
  await expect(calendar.getByRole('button', {name: 'Next month'})).toBeDisabled();
  await expect(calendar).toContainText('No matching events');
  await expect(page.locator('.learning-program-card')).toHaveCount(1);
  await page.locator('.warm-empty').getByRole('button', {name: 'Clear filters', exact: true}).click();
  await expect(search).toBeFocused();
  await expect(search).toHaveValue('');
  await expect(page.locator('.explore-select')).toHaveCount(events.length);
  await expect(calendar.getByRole('button', {name: 'Next month'})).toBeEnabled();
});

test('hero typing stays in place until Enter explicitly reveals results without losing search focus', async ({page}) => {
  await page.setViewportSize({width: 1440, height: 900});
  await page.goto('/');
  await expect(page.locator('.explore-select')).toHaveCount(events.length);
  await expect(page.locator('.warm-hero')).toBeInViewport();
  const search = page.getByRole('searchbox', {name: 'Search events'});
  await search.fill('advanced');
  await expect(search).toBeFocused();
  await expect(page.locator('.explore-select')).toHaveText(['Cloud advanced workshop']);
  expect(await page.evaluate(() => scrollY)).toBe(0);
  await expect(page.locator('.warm-hero')).toBeInViewport();
  const panel = await openFilters(page);
  await search.focus();
  await page.keyboard.press('Enter');
  await expect(panel).toBeHidden();
  await expect(search).toBeFocused();
  await expectWithinViewport(page, page.locator('#event-day-2035-12-12'));
  await expect(resultStatus(page)).toHaveText(/^1 upcoming event.*search and filters\.$/);
});

for (const width of [1440, 390]) test(`deep search stays in place until Enter reveals matching events at ${width}px`, async ({page}) => {
  // Keep a substantial independent course listing below the events. Without it,
  // browser scroll clamping can obscure an unwanted automatic results jump.
  const programs = Array.from({length: 6}, (_, index) => ({...program,
    id: `independent-learning-${index}`, title: `Independent learning program ${index + 1}`,
  }));
  await page.route('**/api/opportunities', route => route.fulfill({json: {opportunities: programs}}));
  await load(page, width, 700);
  const tools = page.locator('.listing-tools');
  const search = page.getByRole('searchbox', {name: 'Search events'});
  const courses = page.locator('.learning-program-card');
  await expect(courses).toHaveCount(6);
  await expect(resultStatus(page)).toHaveText('8 upcoming events.');
  const courseTitles = await courses.locator('h3').allTextContents();
  await page.locator('#event-day-2035-12-20').evaluate(element => element.scrollIntoView({behavior: 'instant'}));
  const before = await page.evaluate(() => scrollY);
  expect(before).toBeGreaterThan(500);
  await expectWithinViewport(page, tools);
  await search.fill('Cloud foundations');
  await expect(search).toBeFocused();
  await expect(page.locator('.explore-select')).toHaveText(['Cloud foundations workshop']);
  await expect(resultStatus(page)).toHaveText(/^1 upcoming event.*search and filters\.$/);
  expect(await page.evaluate(() => document.documentElement.scrollHeight - innerHeight)).toBeGreaterThanOrEqual(before);
  expect(Math.abs(await page.evaluate(() => scrollY) - before)).toBeLessThanOrEqual(1);
  await expect(courses.locator('h3')).toHaveText(courseTitles);
  await search.press('Enter');
  await expect(search).toBeFocused();
  const heading = page.locator('#event-day-2035-12-03');
  await expectWithinViewport(page, tools);
  await expectWithinViewport(page, heading);
  const header = (await page.locator('.warm-masthead').boundingBox())!;
  const rail = (await tools.boundingBox())!;
  const headingBounds = (await heading.boundingBox())!;
  expect(headingBounds.y).toBeGreaterThanOrEqual(width < 1100 ? rail.y + rail.height : header.y + header.height);
  expect(await page.evaluate(() => scrollY)).toBeLessThan(before);
  await expect(courses).toHaveCount(6);
  await expect(courses.locator('h3')).toHaveText(courseTitles);
  await capture(page, `deep-search-${width}`);
});

for (const width of [1440, 390]) test(`debounced typing keeps a short listing steady through 8, 1, 0 and 8 matches at ${width}px`, async ({page}) => {
  await page.route('**/api/opportunities', route => route.fulfill({json: {opportunities: []}}));
  await page.emulateMedia({reducedMotion: 'no-preference'});
  await load(page, width, 900);
  await expect(page.getByText('No verified opportunities available right now. Philippine events are listed above.')).toBeVisible();
  await expect(page.locator('.learning-program-card')).toHaveCount(0);
  const search = page.getByRole('searchbox', {name: 'Search events'});
  await search.focus();
  const baseline = await page.evaluate(() => {
    const input = document.querySelector<HTMLInputElement>('.listing-search input')!;
    const heading = document.getElementById('events')!;
    let lastInputAt = 0;
    let count = document.querySelectorAll('.explore-select').length;
    let frame = 0;
    const trace: TypingTrace = {phase: 1, inputs: [], changes: [], frames: [], stop: () => {}};
    const sample = (): TypingSample => ({
      phase: trace.phase, value: input.value, count: document.querySelectorAll('.explore-select').length,
      at: performance.now(), lastInputAt, y: scrollY, top: heading.getBoundingClientRect().top,
      focused: document.activeElement === input,
    });
    const recordInput = () => { lastInputAt = performance.now(); trace.inputs.push(sample()); };
    const observer = new MutationObserver(() => {
      const next = sample();
      if (next.count !== count) { trace.changes.push(next); count = next.count; }
    });
    const recordFrame = () => { trace.frames.push(sample()); frame = requestAnimationFrame(recordFrame); };
    input.addEventListener('input', recordInput, true);
    observer.observe(document.getElementById('results')!, {childList: true, subtree: true});
    frame = requestAnimationFrame(recordFrame);
    trace.stop = () => { cancelAnimationFrame(frame); observer.disconnect(); input.removeEventListener('input', recordInput, true); };
    (window as Window & {typingTrace?: TypingTrace}).typingTrace = trace;
    return {y: scrollY, top: heading.getBoundingClientRect().top, height: document.documentElement.scrollHeight};
  });
  expect(baseline.y).toBeGreaterThan(0);

  // Native key bursts update the input immediately. Browser-side input and
  // mutation samples prove the result list waits for the quiet period.
  await search.pressSequentially('Cloud foundations', {delay: 20});
  await expect(search).toHaveValue('Cloud foundations');
  await expect(page.locator('.explore-select')).toHaveText(['Cloud foundations workshop']);
  expect(await page.evaluate(() => document.documentElement.scrollHeight)).toBeLessThan(baseline.height);
  await capture(page, `short-list-${width}-one-match`);
  await page.evaluate(() => { (window as Window & {typingTrace?: TypingTrace}).typingTrace!.phase = 2; });
  await search.pressSequentially(' zzz', {delay: 20});
  await expect(search).toHaveValue('Cloud foundations zzz');
  await expect(page.locator('.explore-select')).toHaveCount(0);
  await expect(resultStatus(page)).toHaveText(/^0 upcoming events.*search and filters\.$/);
  await capture(page, `short-list-${width}-no-matches`);
  await page.evaluate(() => { (window as Window & {typingTrace?: TypingTrace}).typingTrace!.phase = 3; });
  await search.press('ControlOrMeta+A');
  await search.press('Backspace');
  await expect(search).toHaveValue('');
  await expect(page.locator('.explore-select')).toHaveCount(8);
  await expect(resultStatus(page)).toHaveText('8 upcoming events.');
  await page.evaluate(() => new Promise<void>(resolve => requestAnimationFrame(() => requestAnimationFrame(() => resolve()))));
  const trace = await page.evaluate(() => {
    const trace = (window as Window & {typingTrace?: TypingTrace}).typingTrace!;
    trace.stop();
    return {inputs: trace.inputs, changes: trace.changes, frames: trace.frames};
  });
  await test.info().attach(`calm-typing-${width}`, {body: JSON.stringify({baseline, ...trace}), contentType: 'application/json'});
  await capture(page, `short-list-${width}-restored`);
  expect(trace.inputs.filter(sample => sample.phase === 1).map(sample => sample.value)).toEqual(
    Array.from('Cloud foundations', (_, index) => 'Cloud foundations'.slice(0, index + 1)),
  );
  for (const [phase, count] of [[1, 8], [2, 1], [3, 0]]) {
    const inputs = trace.inputs.filter(sample => sample.phase === phase);
    expect(inputs.length).toBeGreaterThan(0);
    expect(inputs.every(sample => sample.count === count)).toBe(true);
  }
  expect(trace.changes.map(sample => sample.count)).toEqual([1, 0, 8]);
  for (const change of trace.changes) expect(change.at - change.lastInputAt).toBeGreaterThanOrEqual(300);
  for (const sample of [...trace.inputs, ...trace.changes, ...trace.frames]) {
    expect(Math.abs(sample.y - baseline.y)).toBeLessThanOrEqual(1);
    expect(Math.abs(sample.top - baseline.top)).toBeLessThanOrEqual(1);
    expect(sample.focused).toBe(true);
  }
  await expect(search).toBeFocused();
});

test('Enter, Show results, facets and Clear all handle pending search drafts immediately', async ({page}) => {
  await page.clock.install({time: new Date('2035-12-03T04:00:00Z')});
  await load(page);
  // Keep drafts pending regardless of protocol/actionability delays.
  await page.clock.pauseAt(new Date('2035-12-03T04:01:00Z'));
  const search = page.getByRole('searchbox', {name: 'Search events'});
  await page.evaluate(() => scrollTo({top: 0, behavior: 'instant'}));
  await armSearchAction(page, 'keydown', '.listing-search input');
  await search.pressSequentially('advanced', {delay: 10});
  await search.press('Enter');
  let action = await readSearchAction(page, true);
  expect(action.before).toMatchObject({value: 'advanced', count: 8, y: 0});
  expect(action.after).toMatchObject({value: 'advanced', count: 1});
  await expect(search).toBeFocused();
  await expectWithinViewport(page, page.locator('#event-day-2035-12-12'));

  const panel = await openFilters(page);
  const clear = panel.getByRole('button', {name: 'Clear all', exact: true});
  await clear.click();
  await openFilters(page);
  await expect(clear).toBeDisabled();
  await armSearchAction(page, 'click', '.listing-reset');
  await search.fill('No such event');
  await clear.click();
  action = await readSearchAction(page, true);
  expect(action.before).toMatchObject({value: 'No such event', count: 8});
  expect(action.after).toMatchObject({value: '', count: 8});
  await expect(panel).toBeHidden();
  await expect(search).toBeFocused();
  await page.clock.runFor(450);
  await expect(search).toHaveValue('');
  await expect(page.locator('.explore-select')).toHaveCount(8);

  await openFilters(page);
  await armSearchAction(page, 'click', '.listing-show-results');
  await search.fill('advanced');
  await panel.getByRole('button', {name: 'Show results', exact: true}).click();
  action = await readSearchAction(page, true);
  expect(action.before).toMatchObject({value: 'advanced', count: 8});
  expect(action.after).toMatchObject({value: 'advanced', count: 1});
  await expect(panel).toBeHidden();
  await expect(page.locator('#warm-board-title')).toBeFocused();
  await expectWithinViewport(page, page.locator('#warm-board-title'));

  await openFilters(page);
  await clear.click();
  await openFilters(page);
  await armSearchAction(page, 'change', '.listing-filter-field select');
  await search.fill('Cloud foundations');
  await chooseFilter(panel, 'Attendance', 'online');
  action = await readSearchAction(page, true);
  expect(action.before).toMatchObject({value: 'Cloud foundations', count: 8});
  expect(action.after).toMatchObject({value: 'Cloud foundations', count: 1});
  expect(Math.abs(action.after!.y - action.before.y)).toBeLessThanOrEqual(1);
  await expect(panel).toBeVisible();
  await expect(page.locator('.explore-select')).toHaveText(['Cloud foundations workshop']);
});

test('IME composition leaves results and scroll unchanged until the completed text settles', async ({page}) => {
  await load(page);
  const search = page.getByRole('searchbox', {name: 'Search events'});
  await search.focus();
  const before = await page.evaluate(() => ({y: scrollY, top: document.getElementById('events')!.getBoundingClientRect().top}));
  await search.dispatchEvent('compositionstart');
  await search.fill('Cloud');
  await page.evaluate(() => new Promise(resolve => setTimeout(resolve, 450)));
  await expect(search).toHaveValue('Cloud');
  await expect(page.locator('.explore-select')).toHaveCount(8);
  await search.fill('Cloud foundations');
  await search.press('Enter');
  await page.evaluate(() => new Promise(resolve => setTimeout(resolve, 450)));
  await expect(page.locator('.explore-select')).toHaveCount(8);
  await search.dispatchEvent('compositionend', {data: 'Cloud foundations'});
  await expect(page.locator('.explore-select')).toHaveText(['Cloud foundations workshop']);
  await expect(search).toHaveValue('Cloud foundations');
  await expect(search).toBeFocused();
  const after = await page.evaluate(() => ({y: scrollY, top: document.getElementById('events')!.getBoundingClientRect().top}));
  expect(Math.abs(after.y - before.y)).toBeLessThanOrEqual(1);
  expect(Math.abs(after.top - before.top)).toBeLessThanOrEqual(1);
});

test('leaving search discards pending text before event and Sources navigation', async ({page}) => {
  await page.clock.install({time: new Date('2035-12-03T04:00:00Z')});
  await load(page);
  const search = page.getByRole('searchbox', {name: 'Search events'});
  await search.fill('Cloud');
  await expect(page.locator('.explore-select')).toHaveCount(3);
  await page.clock.pauseAt(new Date('2035-12-03T04:01:00Z'));
  for (const destination of ['event', 'Sources']) {
    const target = destination === 'event'
      ? page.getByRole('link', {name: 'Cloud advanced workshop', exact: true})
      : page.locator('.warm-masthead').getByRole('link', {name: 'Sources', exact: true});
    await target.scrollIntoViewIfNeeded();
    await search.focus();
    await search.press('End');
    await armSearchAction(page, 'focusout', '.listing-search input');
    await search.pressSequentially(' foundations', {delay: 10});
    await target.click();
    const action = await readSearchAction(page, true);
    expect(action.before).toMatchObject({value: 'Cloud foundations', count: 3});
    if (destination === 'event') await expect(page).toHaveURL(/event=cloud-advanced/);
    else await expect(page.getByRole('heading', {name: 'Sources & method'})).toBeVisible();
    await expect(search).toBeHidden();
    const entered = await page.evaluate(() => ({url: location.href, y: scrollY}));
    await page.clock.runFor(450);
    expect(await page.evaluate(() => location.href)).toBe(entered.url);
    expect(Math.abs(await page.evaluate(() => scrollY) - entered.y)).toBeLessThanOrEqual(1);
    if (destination === 'event') await page.getByRole('button', {name: 'Back', exact: true}).click();
    else await page.locator('.source-page').getByRole('button', {name: 'Back to events', exact: true}).first().click();
    await expect(target).toBeFocused();
    await expect(search).toHaveValue('Cloud');
    await expect(page.locator('.explore-select')).toHaveCount(3);
    await expect(page.locator('.explore-select')).toContainText(['Cloud foundations workshop', 'Cloud professional workshop', 'Cloud advanced workshop']);
  }
});

test('filtering the only January event clamps the month and updates date counts', async ({page}) => {
  await load(page);
  const calendar = page.locator('.listing-calendar');
  await calendar.getByRole('button', {name: 'Next month'}).click();
  await expect(calendar.getByRole('heading')).toHaveText('January 2036');
  await expect(calendar.getByRole('button', {name: /January 2, 2036, 1 event/})).toBeVisible();
  const panel = await openFilters(page);
  await chooseFilter(panel, 'Interest', 'cloud');
  await expect(calendar.getByRole('heading')).toHaveText('December 2035');
  await expect(calendar.getByRole('button', {name: 'Next month'})).toBeDisabled();
  await expect(calendar.locator('.has-events')).toHaveCount(2);
  await expect(calendar.getByRole('button', {name: /December 3, 2035, 2 events/})).toBeVisible();
  await panel.getByRole('button', {name: 'Clear all', exact: true}).click();
  await expect(calendar.getByRole('button', {name: 'Next month'})).toBeEnabled();
  await expect(calendar.getByRole('button', {name: /December 3, 2035, 2 events/})).toBeVisible();
});

test('event Back preserves filters, focus, and the captured list position', async ({page}) => {
  await load(page, 1440, 600);
  const panel = await openFilters(page);
  await chooseFilter(panel, 'Attendance', 'online');
  await panel.getByRole('button', {name: 'Show results', exact: true}).click();
  const card = page.getByRole('link', {name: 'Software training', exact: true});
  await card.evaluate(element => element.scrollIntoView({block: 'center', behavior: 'instant'}));
  await card.focus();
  const before = await page.evaluate(() => ({y: scrollY, url: location.href}));
  await page.keyboard.press('Enter');
  await expect(page.locator('.listing-tools')).toBeHidden();
  await expect(page.getByRole('searchbox', {name: 'Search events'})).toBeHidden();
  await expect(page).toHaveURL(/event=subsidized/);
  await page.getByRole('button', {name: 'Back', exact: true}).click();
  await expect(page).toHaveURL(before.url);
  await expect(card).toBeFocused();
  await expect.poll(() => page.evaluate(() => scrollY)).toBeCloseTo(before.y, 0);
  await expect(page.locator('.explore-select')).toHaveCount(6);
  await openFilters(page);
  await expectFilter(panel, 'Attendance', 'online');
});

test('desktop search, filters and calendar remain within a 600px-tall viewport', async ({page}) => {
  await load(page, 1440, 600);
  await page.locator('#event-day-2035-12-12').evaluate(element => element.scrollIntoView({behavior: 'instant'}));
  const tools = page.locator('.listing-tools');
  const calendar = page.locator('.listing-calendar-content');
  await expectWithinViewport(page, tools);
  await expectWithinViewport(page, calendar);
  await expectNavbarSearch(page);
  const before = await calendar.boundingBox();
  const panel = await openFilters(page);
  const after = await calendar.boundingBox();
  expect(Math.abs(after!.y - before!.y)).toBeLessThan(2);
  expect(Math.abs(after!.height - before!.height)).toBeLessThan(2);
  await chooseFilter(panel, 'Attendance', 'online');
  await expectWithinViewport(page, tools);
  await expectWithinViewport(page, calendar);
  await capture(page, 'desktop-1440x600-filters');
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});

for (const width of [820, 390, 320]) test(`compact refinement and date navigation stay in bounds at ${width}px`, async ({page}) => {
  if (width === 390) await page.emulateMedia({reducedMotion: 'no-preference'});
  await load(page, width, 700);
  const calendar = page.locator('.listing-calendar');
  await expect(calendar.locator('details')).not.toHaveAttribute('open');
  await expectWithinViewport(page, page.locator('.listing-tools'));
  await expectNavbarSearch(page);
  await capture(page, `compact-${width}-closed`);
  const panel = await openFilters(page);
  await chooseFilter(panel, 'Attendance', 'online');
  await capture(page, `compact-${width}-filters`);
  await panel.getByRole('button', {name: 'Show results', exact: true}).click();
  await expect(panel).toBeHidden();
  await expect(page.locator('#warm-board-title')).toBeFocused();
  await expectWithinViewport(page, page.locator('.listing-tools'));
  await capture(page, `compact-${width}-filtered`);
  await calendar.locator('summary').click();
  await expectWithinViewport(page, page.locator('.listing-calendar-content'));
  await capture(page, `compact-${width}-calendar`);
  await calendar.getByRole('button', {name: /December 28, 2035/}).click();
  const heading = page.locator('#event-day-2035-12-28');
  await expect(heading).toBeFocused();
  await expect(calendar.locator('details')).not.toHaveAttribute('open');
  await expect(heading).toHaveAttribute('data-calendar-arrival', '', {timeout: 4000});
  const rail = (await page.locator('.listing-tools').boundingBox())!;
  expect((await heading.boundingBox())!.y).toBeGreaterThanOrEqual(rail.y + rail.height);
  await expectWithinViewport(page, page.locator('.listing-tools'));
  await openFilters(page);
  await panel.getByRole('button', {name: 'Clear all', exact: true}).click();
  await expect(panel).toBeHidden();
  await expect(page.getByRole('searchbox', {name: 'Search events'})).toBeFocused();
  await expect(page.locator('.explore-select')).toHaveCount(events.length);
  await openFilters(page);
  await expectFilter(panel, 'Attendance', '');
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});

for (const [width, height] of [[1440, 560], [320, 450]]) test(`a six-week empty calendar remains usable in a ${width}x${height} viewport`, async ({page}) => {
  await load(page, width, height);
  const tools = page.locator('.listing-tools');
  const calendar = page.locator('.listing-calendar');
  await expect(calendar.locator('details')).not.toHaveAttribute('open');
  await page.getByRole('searchbox', {name: 'Search events'}).fill('No such event');
  await expect(page.locator('.explore-select')).toHaveCount(0);
  await expectWithinViewport(page, tools);
  await expectNavbarSearch(page);
  await calendar.locator('summary').click();
  await expect(calendar.getByRole('heading')).toHaveText('December 2035');
  await expect(calendar.locator('.listing-calendar-day')).toHaveCount(31);
  await expect(calendar.locator('.has-events')).toHaveCount(0);
  const content = calendar.locator('.listing-calendar-content');
  await expect.poll(async () => content.evaluate(element => {
    const bounds = element.getBoundingClientRect();
    return bounds.top >= 0 && bounds.bottom <= innerHeight;
  })).toBe(true);
  await expectWithinViewport(page, content);
  await expectWithinViewport(page, tools);
  const pagePosition = await page.evaluate(() => scrollY);
  const note = calendar.locator('.listing-calendar-note');
  // A short viewport scrolls the calendar internally, so its last row and empty
  // message remain reachable without pushing the sticky controls off screen.
  await note.scrollIntoViewIfNeeded();
  await expect(note).toHaveText('No matching events this month.');
  await expectWithinViewport(page, note);
  await expectWithinViewport(page, tools);
  expect(Math.abs(await page.evaluate(() => scrollY) - pagePosition)).toBeLessThan(2);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await capture(page, `empty-calendar-${width}x${height}`);
});

test('native filter keyboard controls, Escape and light dismissal preserve selections in forced colors', async ({page}) => {
  await page.emulateMedia({forcedColors: 'active'});
  await load(page);
  await expectNavbarSearch(page);
  const trigger = page.locator('.warm-masthead').getByRole('button', {name: /^Filters/});
  await trigger.focus();
  await page.keyboard.press('Enter');
  const panel = page.getByRole('region', {name: 'Event filters'});
  await expect(panel).toBeVisible();
  const interest = panel.getByRole('combobox', {name: 'Interest', exact: true});
  const attendance = panel.getByRole('combobox', {name: 'Attendance', exact: true});
  await interest.focus();
  await page.keyboard.press('Home');
  await page.keyboard.press('ArrowDown');
  await page.keyboard.press('ArrowDown');
  await page.keyboard.press('ArrowDown');
  await expect(interest).toHaveValue('cloud');
  await expect(page.locator('.explore-select')).toHaveCount(3);
  await page.keyboard.press('Tab');
  await expect(attendance).toBeFocused();
  await page.keyboard.press('ArrowDown');
  await expect(attendance).toHaveValue('online');
  await expect(page.locator('.explore-select')).toHaveCount(3);
  await expectWithinViewport(page, page.locator('.listing-tools'));
  await expectWithinViewport(page, panel);
  await capture(page, 'desktop-1440-forced-colors');
  await page.keyboard.press('Escape');
  await expect(panel).toBeHidden();
  await expect(trigger).toBeFocused();
  await expect(trigger).toHaveAttribute('aria-expanded', 'false');
  await page.keyboard.press('Enter');
  await expect(interest).toHaveValue('cloud');
  await expect(attendance).toHaveValue('online');
  const search = page.getByRole('searchbox', {name: 'Search events'});
  await search.click();
  await expect(panel).toBeHidden();
  await expect(search).toBeFocused();
  await expect(page.locator('.explore-select')).toHaveCount(3);
  await openFilters(page);
  await panel.getByRole('button', {name: 'Clear all', exact: true}).focus();
  await page.keyboard.press('Enter');
  await expect(panel).toBeHidden();
  await expect(search).toBeFocused();
  await expect(page.locator('.explore-select')).toHaveCount(events.length);
});

test('Sources closes the navbar popover and Back restores the active event search', async ({page}) => {
  await load(page);
  const search = page.getByRole('searchbox', {name: 'Search events'});
  await search.fill('Cloud');
  const panel = await openFilters(page);
  await chooseFilter(panel, 'Attendance', 'online');
  const sourceLink = page.locator('.warm-masthead').getByRole('link', {name: 'Sources', exact: true});
  // Keyboard navigation avoids pointer light dismissal and exercises cleanup
  // when the listing's parent becomes hidden behind an auxiliary page.
  await sourceLink.evaluate(link => link.focus({preventScroll: true}));
  await page.keyboard.press('Enter');
  await expect(page.getByRole('heading', {name: 'Sources & method'})).toBeVisible();
  await expect(panel).toBeHidden();
  await expect(search).toBeHidden();
  await page.locator('.source-page').getByRole('button', {name: 'Back to events', exact: true}).first().click();
  await expect(sourceLink).toBeFocused();
  await expect(search).toHaveValue('Cloud');
  await expect(page.locator('.explore-select')).toHaveCount(3);
  await expect(panel).toBeHidden();
  await openFilters(page);
  const interest = panel.getByRole('combobox', {name: 'Interest', exact: true});
  const attendance = panel.getByRole('combobox', {name: 'Attendance', exact: true});
  await expect(interest).toHaveValue('');
  await expect(attendance).toHaveValue('online');
});

test('section navigation after resizing on Sources uses the visible navbar height', async ({page}) => {
  await load(page, 1440, 900);
  const header = page.locator('.warm-masthead');
  const search = header.getByRole('searchbox', {name: 'Search events'});
  await search.fill('Cloud');
  const panel = await openFilters(page);
  await chooseFilter(panel, 'Attendance', 'online');
  await panel.getByRole('button', {name: 'Show results', exact: true}).click();
  const desktopHeight = (await header.boundingBox())!.height;
  await header.getByRole('link', {name: 'Sources', exact: true}).click();
  await expect(page.getByRole('heading', {name: 'Sources & method'})).toBeVisible();
  await page.setViewportSize({width: 820, height: 900});

  for (const [section, target, heading] of [
    ['Events', '#events', '#warm-board-title'],
    ['Courses', '#courses', '#global-opportunities-title'],
  ]) {
    if (section === 'Courses') {
      await header.getByRole('link', {name: 'Sources', exact: true}).click();
      await expect(page.getByRole('heading', {name: 'Sources & method'})).toBeVisible();
    }
    await page.locator('.source-page').getByRole('link', {name: section, exact: true}).click();
    await expect(page).toHaveURL(`/${target}`);
    await expect(page.locator(target)).toBeFocused();
    await expect.poll(async () => {
      const navbar = (await header.boundingBox())!;
      const title = (await page.locator(heading).boundingBox())!;
      return title.y >= navbar.y + navbar.height && title.y + title.height <= page.viewportSize()!.height;
    }).toBe(true);
    expect((await header.boundingBox())!.height).toBeGreaterThan(desktopHeight);
    await expect(search).toHaveValue('Cloud');
    await expect(page.locator('.explore-select')).toHaveCount(3);
    await expect(page.locator('.learning-program-card')).toHaveCount(1);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  }

  await openFilters(page);
  await expectFilter(panel, 'Attendance', 'online');
  await expectFilter(panel, 'Interest', '');
});

test('centered search preserves responsive keyboard order, focus and glass preferences', async ({page}) => {
  await load(page, 1440, 900);
  await expectNavbarSearch(page);
  const header = page.locator('.warm-masthead');
  const brand = header.getByRole('link', {name: 'CommunIT', exact: true});
  const search = header.getByRole('searchbox', {name: 'Search events'});
  const form = header.getByRole('search', {name: 'Search events'});
  const trigger = header.getByRole('button', {name: /^Filters/});
  const eventsLink = header.getByRole('link', {name: 'Events', exact: true});
  await brand.focus();
  await page.keyboard.press('Tab');
  await expect(search).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(trigger).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(eventsLink).toBeFocused();

  await search.fill('Cloud');
  await expect(page.locator('.explore-select')).toHaveCount(3);
  await page.setViewportSize({width: 390, height: 900});
  await expect(search).toBeFocused();
  await expect(search).toHaveValue('Cloud');
  await expectNavbarSearch(page);
  await brand.focus();
  await page.keyboard.press('Tab');
  await expect(search).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(trigger).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(header.getByRole('link', {name: 'Sign in', exact: true})).toBeFocused();
  const panel = await openFilters(page);
  await chooseFilter(panel, 'Interest', 'cloud');
  await panel.getByRole('combobox', {name: 'Interest', exact: true}).focus();
  await page.setViewportSize({width: 1440, height: 900});
  await expect(panel).toBeHidden();
  await expect(trigger).toBeFocused();
  await expect(search).toHaveValue('Cloud');
  await expectNavbarSearch(page);
  await openFilters(page);
  await expectFilter(panel, 'Interest', 'cloud');
  await expect(page.locator('.explore-select')).toHaveCount(3);
  await page.keyboard.press('Escape');

  await expect(form).toHaveCSS('backdrop-filter', /blur\(18px\)/);
  const cdp = await page.context().newCDPSession(page);
  await cdp.send('Emulation.setEmulatedMedia', {features: [
    {name: 'prefers-reduced-motion', value: 'reduce'},
    {name: 'prefers-reduced-transparency', value: 'reduce'},
  ]});
  await expect(form).toHaveCSS('backdrop-filter', 'none');
  await expect(form).toHaveCSS('background-color', /^rgb\(\d+,\s*\d+,\s*\d+\)$/);
  await capture(page, 'desktop-1440-reduced-transparency');
  await page.emulateMedia({forcedColors: 'active'});
  await expect(form).toHaveCSS('backdrop-filter', 'none');
  await capture(page, 'desktop-1440-centered-forced-colors');
});

// Mobile keeps separate dropdown fields and a compact vertical option list.
test.describe('mobile dropdowns', () => {
  test.use({hasTouch: true});
  for (const [width, height] of [[390, 844], [320, 640], [600, 720], [568, 320]]) {
    test(`touch selection and retained filters at ${width}x${height}`, async ({page}) => {
      await load(page, width, height);
      const panel = await openFilters(page);
      const interest = panel.getByRole('combobox', {name: 'Interest', exact: true});
      await interest.tap();
      await expect(panel.getByRole('option')).toHaveCount(9);
      const list = panel.getByRole('listbox', {name: 'Interest', exact: true});
      const bounds = await list.getByRole('option').evaluateAll(options => options.map(option => option.getBoundingClientRect().height));
      expect(bounds.every(height => height >= 44)).toBe(true);
      await list.getByRole('option', {name: 'Cloud', exact: true}).tap();
      await expect(list).toBeHidden();
      await expect(interest).toHaveText('Cloud');
      await expect(interest).toBeFocused();
      await expect(page.locator('.explore-select')).toHaveCount(3);
      await chooseFilter(panel, 'Attendance', 'in_person');
      await expect(panel.getByText('0 events', {exact: true})).toBeVisible();
      await panel.getByRole('button', {name: 'Close filters', exact: true}).tap();
      await expect(page.getByRole('button', {name: /^Filters/})).toBeFocused();
      await openFilters(page);
      await expectFilter(panel, 'Interest', 'cloud');
      await expectFilter(panel, 'Attendance', 'in_person');
      await chooseFilter(panel, 'Attendance', 'online');
      await panel.getByRole('button', {name: 'Show results', exact: true}).tap();
      await expect(page.locator('#warm-board-title')).toBeFocused();
      const card = page.getByRole('link', {name: 'Cloud advanced workshop', exact: true});
      await card.scrollIntoViewIfNeeded();
      const y = await page.evaluate(() => scrollY);
      await card.tap();
      await page.getByRole('button', {name: 'Back', exact: true}).tap();
      await expect(card).toBeFocused();
      expect(Math.abs(await page.evaluate(() => scrollY) - y)).toBeLessThanOrEqual(1);
      await openFilters(page);
      await panel.getByRole('button', {name: 'Clear all', exact: true}).tap();
      await expect(page.locator('.explore-select')).toHaveCount(events.length);
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    });
  }
  test('keyboard browsing, typeahead, nested Escape, outside dismissal and resizing', async ({page}) => {
    await page.emulateMedia({forcedColors: 'active'});
    await load(page, 390, 844);
    const panel = await openFilters(page);
    const interest = panel.getByRole('combobox', {name: 'Interest', exact: true});
    await interest.focus();
    await page.keyboard.press('Enter');
    await page.keyboard.press('End');
    await page.keyboard.press('Enter');
    await expect(interest).toHaveText('General IT');
    await page.keyboard.type('cl');
    await expect(panel.getByRole('listbox', {name: 'Interest', exact: true})).toBeVisible();
    await page.keyboard.press('Enter');
    await expect(interest).toHaveText('Cloud');
    await interest.click();
    await page.keyboard.press('ArrowDown');
    await page.keyboard.press('Escape');
    await expect(panel).toBeVisible();
    await expect(panel.getByRole('listbox')).toHaveCount(0);
    await expect(interest).toHaveText('Cloud');
    await page.keyboard.press('Escape');
    await expect(panel).toBeHidden();
    await openFilters(page);
    await interest.click();
    await page.setViewportSize({width: 820, height: 900});
    await expect(panel).toBeHidden();
    await expect(page.getByRole('button', {name: /^Filters/})).toBeFocused();
    await openFilters(page);
    await expectFilter(panel, 'Interest', 'cloud');
    await page.setViewportSize({width: 390, height: 844});
    await openFilters(page);
    await page.getByRole('searchbox', {name: 'Search events'}).tap();
    await expect(panel).toBeHidden();
  });
  test('doubled text keeps dropdown options reachable', async ({page}) => {
    await load(page, 320, 640);
    const panel = await openFilters(page);
    await panel.evaluate(panel => {
      const sizes = Array.from(panel.querySelectorAll<HTMLElement>('*')).map(el => [el, parseFloat(getComputedStyle(el).fontSize)] as const);
      for (const [el, size] of sizes) el.style.fontSize = `${size * 2}px`;
    });
    await chooseFilter(panel, 'Interest', 'networking_systems');
    await expectFilter(panel, 'Interest', 'networking_systems');
    await chooseFilter(panel, 'Attendance', 'unknown');
    await expectFilter(panel, 'Attendance', 'unknown');
    await expectWithinViewport(page, panel.getByRole('button', {name: 'Show results', exact: true}));
    expect(await panel.evaluate(el => el.scrollWidth <= el.clientWidth)).toBe(true);
  });
});

test.describe('compact mobile header and calendar', () => {
  test.use({hasTouch: true});
  test('Sources Back restores visible focus after resizing to mobile', async ({page}) => {
    await load(page, 820, 900);
    await page.locator('.warm-masthead').getByRole('link', {name:'Sources', exact:true}).click();
    await expect(page.locator('.source-page')).toBeVisible();
    await page.setViewportSize({width:390, height:844});
    await page.locator('.source-page').getByRole('button', {name:'Back to events', exact:true}).first().click();
    await expect(page.getByRole('searchbox', {name:'Search events'})).toBeFocused();
  });
  for (const width of [320, 390, 600]) test(`search, sign in and calendar remain reachable at ${width}px`, async ({page}) => {
    await load(page, width, 844);
    const header = page.locator('.warm-masthead');
    const search = header.getByRole('searchbox', {name: 'Search events'});
    const signIn = header.getByRole('link', {name: 'Sign in', exact: true});
    await expectNavbarSearch(page);
    await expect(signIn).toBeVisible();
    expect(await search.evaluate(el => getComputedStyle(el, '::placeholder').color)).toBe('rgba(0, 0, 0, 0)');
    const head = (await header.boundingBox())!;
    expect(head.height).toBeLessThanOrEqual(68);
    expect((await search.boundingBox())!.width).toBeGreaterThanOrEqual(44);
    await search.fill('Cloud');
    await expect(page.locator('.explore-select')).toHaveCount(3);
    await signIn.tap();
    await expect(page).toHaveURL(/view=account/);
    await expect(page.locator('.source-masthead').getByRole('link', {name: 'Events', exact: true})).toHaveCount(0);
    await page.getByRole('button', {name: 'Back', exact: true}).tap();
    await expect(signIn).toBeFocused();
    await expect(search).toHaveValue('Cloud');
    const calendar = page.locator('.listing-calendar');
    const summary = calendar.locator('summary');
    await summary.tap();
    await expect(calendar.locator('details')).toHaveAttribute('open');
    await expectWithinViewport(page, calendar.locator('.listing-calendar-content'));
    expect((await summary.boundingBox())!.height).toBeGreaterThanOrEqual(56);
    await calendar.getByRole('button', {name: /December 12, 2035/}).tap();
    await expect(page.locator('#event-day-2035-12-12')).toBeFocused();
    await expect(calendar.locator('details')).not.toHaveAttribute('open');
    const day = (await page.locator('#event-day-2035-12-12').boundingBox())!;
    const rail = (await page.locator('.listing-tools').boundingBox())!;
    expect(day.y).toBeGreaterThanOrEqual(rail.y + rail.height - 1);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  });
  test('signed-in account, enlarged labels and narrow header stay usable', async ({page}) => {
    await page.route('**/api/account/session', route => route.fulfill({json: {enabled:true,configured:true,authenticated:true,user:{id:'fixture',name:'Preview visitor'},saved_event_ids:[],preferences:{weekly_digest:false,include_learning:false},email_delivery_available:false,email_confirmed:false}}));
    await load(page, 320, 844);
    const header = page.locator('.warm-masthead');
    await expect(header.getByRole('link', {name: 'My account', exact: true})).toBeVisible();
    await expectWithinViewport(page, header);
    await header.evaluate(el => {
      const nodes = [...el.querySelectorAll<HTMLElement>('input, button, a')].filter(el => el.getClientRects().length);
      const sizes = nodes.map(el => [el, parseFloat(getComputedStyle(el).fontSize)] as const);
      for (const [el,size] of sizes) el.style.fontSize = `${size * 2}px`;
    });
    await expectWithinViewport(page, header);
    await expect(header.getByRole('searchbox', {name:'Search events'})).toBeVisible();
    await openFilters(page);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  });
});
