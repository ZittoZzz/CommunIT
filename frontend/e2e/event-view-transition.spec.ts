import {test, expect, type Page} from './beta-fixtures';
import type {Competition} from '../src/App';

const instant = (value: string) => ({raw: value, value, precision: 'datetime' as const, timezone: 'Asia/Manila'});
const first = {id: 'transition-one', name: 'Community tools workshop', organizer: 'Community builders', region: 'NCR', format: 'in_person', geography: 'PH', topics: ['software_development'], status: 'scheduled', section: 'upcoming', start: instant('2035-12-14T12:00:00+08:00'), end: instant('2035-12-14T17:00:00+08:00'), registration_status: 'open', price: {kind: 'free'}, notices: [], announcements: [], announcement_url: 'https://example.org/transition-one', description: 'Build useful tools together.'} as Competition;
const second = {...first, id: 'transition-two', name: 'The next community workshop', announcement_url: 'https://example.org/transition-two'};

type Mode = 'native' | 'delayed' | 'unavailable' | 'throw';
type Commit = {heading: string | null; focused: string | null; href: string; marker: string | undefined};
interface Probe {
  nativeAvailable: boolean;
  calls: number;
  skips: number;
  commits: Commit[];
  readyStyles: {duration: string; pointerEvents: string; marker: string | undefined; oldAnimation: string; newAnimation: string; oldBlend: string; newBlend: string}[];
  arrivals: {target: string; duration: number; opacity: (string | number | null | undefined)[]}[];
  errors: string[];
  release: (index: number) => Promise<void>;
  finish: (index: number) => void;
}
declare global {interface Window {__eventTransitionProbe: Probe}}

async function setup(page: Page, mode: Mode = 'native', quiet?: 'reduced' | 'forced') {
  await page.setViewportSize({width: 1280, height: 900});
  await page.emulateMedia({reducedMotion: quiet === 'reduced' ? 'reduce' : 'no-preference', forcedColors: quiet === 'forced' ? 'active' : 'none'});
  await page.route('**/api/events', route => route.fulfill({json: {events: [first, second]}}));
  await page.route('**/api/opportunities', route => route.fulfill({json: {opportunities: []}}));
  await page.route('**/api/public-sources', route => route.fulfill({json: {communities: [], platforms: []}}));
  await page.addInitScript(({mode}) => {
    const native = document.startViewTransition?.bind(document);
    const pending: {run: () => Promise<void>; finish: () => void}[] = [];
    const probe: Probe = window.__eventTransitionProbe = {
      nativeAvailable: !!native, calls: 0, skips: 0, commits: [], readyStyles: [], arrivals: [], errors: [],
      release: index => pending[index].run(), finish: index => pending[index].finish(),
    };
    addEventListener('unhandledrejection', event => probe.errors.push(String(event.reason)));
    const snapshot = () => probe.commits.push({heading: document.getElementById('paper-title')?.textContent ?? null,
      focused: document.activeElement?.id ?? null, href: location.href, marker: document.documentElement.dataset.eventTransition});
    const animate = Element.prototype.animate;
    Element.prototype.animate = function (keyframes, options) {
      if (this.matches('.explore-detail, .intro-board')) probe.arrivals.push({
        target: this.matches('.explore-detail') ? 'detail' : 'board',
        duration: typeof options === 'number' ? options : Number(options?.duration),
        opacity: Array.isArray(keyframes) ? keyframes.map(frame => frame.opacity) : [],
      });
      return animate.call(this, keyframes, options);
    };
    Object.defineProperty(document, 'startViewTransition', {configurable: true, value: mode === 'unavailable' ? undefined : (update: () => void) => {
      probe.calls++;
      if (mode === 'throw') throw new Error('Native capture unavailable');
      if (mode === 'native') {
        const transition = native!(() => {const result = update(); snapshot(); return result;});
        void transition.ready.then(() => probe.readyStyles.push({
          duration: getComputedStyle(document.documentElement, '::view-transition-new(root)').animationDuration,
          pointerEvents: getComputedStyle(document.documentElement, '::view-transition').pointerEvents,
          marker: document.documentElement.dataset.eventTransition,
          oldAnimation: getComputedStyle(document.documentElement, '::view-transition-old(root)').animationName,
          newAnimation: getComputedStyle(document.documentElement, '::view-transition-new(root)').animationName,
          oldBlend: getComputedStyle(document.documentElement, '::view-transition-old(root)').mixBlendMode,
          newBlend: getComputedStyle(document.documentElement, '::view-transition-new(root)').mixBlendMode,
        }), () => {});
        return transition;
      }
      let resolveReady!: () => void;
      let rejectReady!: (reason: Error) => void;
      let resolveUpdate!: () => void;
      let rejectUpdate!: (reason: unknown) => void;
      let resolveFinished!: () => void;
      let skipped = false;
      let ran = false;
      const ready = new Promise<void>((resolve, reject) => {resolveReady = resolve; rejectReady = reject;});
      const updateCallbackDone = new Promise<void>((resolve, reject) => {resolveUpdate = resolve; rejectUpdate = reject;});
      const finished = new Promise<void>(resolve => {resolveFinished = resolve;});
      // Keep skipped callbacks pending deliberately: browsers still run them later.
      // Tests release them after newer navigation to expose stale commits.
      pending.push({run: async () => {
        if (ran) return;
        ran = true;
        try {update(); snapshot(); resolveUpdate(); if (skipped) resolveFinished(); else resolveReady();}
        catch (error) {rejectUpdate(error); rejectReady(error as Error); resolveFinished();}
      }, finish: resolveFinished});
      return {ready, updateCallbackDone, finished, skipTransition: () => {
        probe.skips++;
        skipped = true;
        rejectReady(new DOMException('Transition skipped', 'AbortError'));
        if (ran) resolveFinished();
      }};
    }});
  }, {mode});
  await page.goto('/');
  await expect(page.getByRole('link', {name: first.name, exact: true})).toBeVisible();
}

async function clickWithoutWaiting(page: Page, name = first.name) {
  return page.getByRole('link', {name, exact: true}).evaluate(button => {
    (button as HTMLAnchorElement).click();
    return {href: location.href, title: document.getElementById('paper-title')?.textContent,
      focused: document.activeElement?.id, historyLength: history.length};
  });
}

async function clean(page: Page) {
  await expect(page.locator('html')).not.toHaveAttribute('data-event-transition', 'open');
  expect(await page.evaluate(() => window.__eventTransitionProbe.errors)).toEqual([]);
}

test('native opening fades for 160ms and commits keyboard focus/history before animation; related and Back preserve return', async ({page}) => {
  await setup(page);
  test.skip(!await page.evaluate(() => window.__eventTransitionProbe.nativeAvailable), 'Browser does not expose native view transitions');
  const original = page.getByRole('link', {name: first.name, exact: true});
  const initialHistory = await page.evaluate(() => history.length);
  await original.focus();
  await original.press('Enter');
  await expect(page.locator('#paper-title')).toHaveText(first.name);
  await expect(page.locator('#paper-title')).toBeFocused();
  await expect.poll(() => page.evaluate(() => window.__eventTransitionProbe.readyStyles.length)).toBe(1);
  const opening = await page.evaluate(() => ({commit: window.__eventTransitionProbe.commits[0], styles: window.__eventTransitionProbe.readyStyles[0], length: history.length}));
  expect(opening.commit).toMatchObject({heading: first.name, focused: 'paper-title', marker: 'open'});
  expect(opening.commit.href).toContain('?event=transition-one');
  expect(opening.styles).toEqual({duration: '0.16s', pointerEvents: 'none', marker: 'open',
    oldAnimation: 'none', newAnimation: 'event-snapshot-arrive', oldBlend: 'normal', newBlend: 'normal'});
  expect(opening.length).toBe(initialHistory + 1);
  await clean(page);
  await page.locator('.event-reading-related a').click();
  await expect(page.locator('#paper-title')).toHaveText(second.name);
  await expect(page.locator('#paper-title')).toBeFocused();
  await clean(page);
  expect(await page.evaluate(() => history.length)).toBe(initialHistory + 2);
  await page.locator('.warm-back').click();
  await expect(page.locator('#paper-title')).toHaveText(first.name);
  await expect(page.locator('.event-reading-related a')).toBeFocused();
  await expect.poll(() => page.evaluate(() => window.__eventTransitionProbe.readyStyles.length)).toBe(3);
  expect(await page.evaluate(() => window.__eventTransitionProbe.readyStyles[2])).toMatchObject({duration: '0.12s', marker: 'back', oldAnimation: 'none', newAnimation: 'event-snapshot-arrive'});
  await page.locator('.warm-back').click();
  await expect(original).toBeFocused();
  expect(new URL(page.url()).searchParams.has('event')).toBe(false);
  await expect.poll(() => page.evaluate(() => window.__eventTransitionProbe.readyStyles.length)).toBe(4);
  expect(await page.evaluate(() => window.__eventTransitionProbe.calls)).toBe(4);
  expect(await page.evaluate(() => window.__eventTransitionProbe.readyStyles[3])).toMatchObject({duration: '0.12s', marker: 'back', oldAnimation: 'none', newAnimation: 'event-snapshot-arrive'});
  expect(await page.evaluate(() => window.__eventTransitionProbe.arrivals)).toEqual([]);
});

for (const mode of ['unavailable', 'throw'] as const) test(`${mode} native API preserves synchronous navigation and the 160ms arrival fallback`, async ({page}) => {
  await setup(page, mode);
  const committed = await clickWithoutWaiting(page);
  expect(committed.title).toBe(first.name);
  expect(committed.focused).toBe('paper-title');
  expect(committed.href).toContain('?event=transition-one');
  expect(await page.evaluate(() => window.__eventTransitionProbe.arrivals)).toEqual([{target: 'detail', duration: 160, opacity: [.72, 1]}]);
  await clean(page);
});

for (const quiet of ['reduced', 'forced'] as const) test(`${quiet} preference navigates synchronously without native or fallback animation`, async ({page}) => {
  await setup(page, 'delayed', quiet);
  const committed = await clickWithoutWaiting(page);
  expect(committed.title).toBe(first.name);
  expect(committed.focused).toBe('paper-title');
  expect(await page.evaluate(() => ({calls: window.__eventTransitionProbe.calls, arrivals: window.__eventTransitionProbe.arrivals}))).toEqual({calls: 0, arrivals: []});
  await clean(page);
});

test('a second pending open supersedes the first without a stale history entry or focus change', async ({page}) => {
  await setup(page, 'delayed');
  const initialHistory = await page.evaluate(() => history.length);
  await clickWithoutWaiting(page);
  await clickWithoutWaiting(page, second.name);
  await page.evaluate(() => window.__eventTransitionProbe.release(1));
  await expect(page.locator('#paper-title')).toHaveText(second.name);
  await page.evaluate(() => window.__eventTransitionProbe.release(0));
  await expect(page.locator('#paper-title')).toHaveText(second.name);
  await expect(page.locator('#paper-title')).toBeFocused();
  expect(new URL(page.url()).searchParams.get('event')).toBe(second.id);
  expect(await page.evaluate(() => history.length)).toBe(initialHistory + 1);
  // Completion of the old transition must not remove the new transition's marker.
  await expect(page.locator('html')).toHaveAttribute('data-event-transition', 'open');
  await page.evaluate(() => window.__eventTransitionProbe.finish(1));
  await clean(page);
});

test('wheel, touchmove and resize stop snapshots while preserving the requested event commit', async ({page}) => {
  await setup(page, 'delayed');
  for (const eventName of ['wheel', 'touchmove', 'resize']) {
    if (eventName !== 'wheel') {
      await page.goto('/');
      await expect(page.getByRole('link', {name: first.name, exact: true})).toBeVisible();
    }
    await clickWithoutWaiting(page);
    await page.evaluate(name => window.dispatchEvent(new Event(name)), eventName);
    await page.evaluate(() => window.__eventTransitionProbe.release(0));
    await expect(page.locator('#paper-title')).toHaveText(first.name);
    await expect(page.locator('#paper-title')).toBeFocused();
    expect(await page.evaluate(() => window.__eventTransitionProbe.skips)).toBeGreaterThan(0);
    await clean(page);
  }
});

for (const destination of ['popstate', 'section', 'sources'] as const) test(`${destination} navigation invalidates a delayed event callback`, async ({page}) => {
  await setup(page, 'delayed');
  await clickWithoutWaiting(page);
  if (destination === 'popstate') {
    await page.evaluate(() => {
      history.replaceState({...history.state, communitEvent: false}, '', '/#events');
      dispatchEvent(new PopStateEvent('popstate', {state: history.state}));
    });
  } else {
    const href = destination === 'section' ? '/#events' : '/?view=sources';
    await page.locator(`.warm-masthead a[href="${href}"]`).first().evaluate(link => (link as HTMLAnchorElement).click());
  }
  const destinationUrl = page.url();
  const historyLength = await page.evaluate(() => history.length);
  await page.evaluate(() => window.__eventTransitionProbe.release(0));
  expect(page.url()).toBe(destinationUrl);
  expect(await page.evaluate(() => history.length)).toBe(historyLength);
  await expect(page.locator('#paper-title')).toHaveCount(0);
  await clean(page);
});

test('a motion preference change skips pending snapshots without losing navigation', async ({page}) => {
  await setup(page, 'delayed');
  await clickWithoutWaiting(page);
  await page.emulateMedia({reducedMotion: 'reduce'});
  await expect.poll(() => page.evaluate(() => window.__eventTransitionProbe.skips)).toBeGreaterThan(0);
  await page.evaluate(() => window.__eventTransitionProbe.release(0));
  await expect(page.locator('#paper-title')).toHaveText(first.name);
  await expect(page.locator('#paper-title')).toBeFocused();
  expect(await page.evaluate(() => window.__eventTransitionProbe.arrivals)).toEqual([]);
  await clean(page);
});
