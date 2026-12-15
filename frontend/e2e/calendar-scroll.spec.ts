import {test, expect, type Page} from './beta-fixtures';

const days = ['2035-12-03', '2035-12-03', '2035-12-03', '2035-12-03', '2035-12-06', '2035-12-12', '2035-12-18', '2035-12-28', '2036-01-02'];
const events = days.map((day, i) => ({id: `scroll-${i}`, name: `Community workshop ${i + 1}`, organizer: 'Community builders', geography: 'PH', region: 'NCR', status: 'scheduled', section: 'upcoming', start: {value: day, precision: 'date', timezone: 'Asia/Manila'}, end: null, deadline: null, registration_status: 'unknown', notices: [], announcements: [], topics: [], format: 'online', announcement_url: 'https://example.org/workshop'}));

type CalendarMotionEvidence = {
  startedAt: number | null;
  startScroll: number;
  status: 'armed' | 'sampling' | 'arrived' | 'timeout' | 'pagehide';
  samples: {elapsed: number; scroll: number; top: number; jumping: boolean}[];
  cancellationSignals: {type: string; elapsed: number}[];
  arrival: {elapsed: number; scroll: number; top: number; margin: number; color: string; underlineHeight: string; animationName: string; animationDuration: string} | null;
};
type CalendarMotionWindow = Window & {
  calendarMotionEvidence?: CalendarMotionEvidence;
  cleanupCalendarMotionEvidence?: () => void;
};

test.beforeEach(async ({page}) => {
  await page.clock.setFixedTime(new Date('2035-12-03T04:00:00Z'));
  await page.addInitScript(() => sessionStorage.setItem('communit:brand-opening-seen:v2', 'true'));
  await page.route('**/api/events', r => r.fulfill({json: {events}}));
  await page.route('**/api/opportunities', r => r.fulfill({json: {opportunities: []}}));
});

async function expectVisibleDates(page: Page) {
  await expect.poll(async () => page.evaluate(() => {
    const top = document.querySelector('.warm-masthead')!.getBoundingClientRect().height + (innerWidth < 1100 ? document.querySelector('.listing-tools')!.getBoundingClientRect().height + 12 : 0);
    const visible = [...document.querySelectorAll('.explore-day')].filter(group => {
      const rect = group.getBoundingClientRect();
      return rect.height > 0 && rect.bottom > top && rect.top < innerHeight;
    }).map(group => group.querySelector('time')!.getAttribute('datetime'));
    return [...document.querySelectorAll('.listing-calendar-grid button.has-events')].every(button => {
      const day = daysFromLabel(button.getAttribute('aria-label')!);
      return button.hasAttribute('data-viewing') === visible.includes(day);
    });
    function daysFromLabel(label: string) {
      const date = new Date(label.split(', ').slice(0, 2).join(', '));
      return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
    }
  })).toBe(true);
}

test('visible date groups track scrolling, including long groups and the year boundary', async ({page}) => {
  await page.emulateMedia({reducedMotion: 'reduce'});
  await page.setViewportSize({width: 1440, height: 900});
  await page.goto('/');
  const calendar = page.locator('.listing-calendar');
  await expect(page.locator('.explore-day')).toHaveCount(6);
  await page.locator('#event-day-2035-12-03').evaluate(node => scrollTo({top: scrollY + node.getBoundingClientRect().top + 150, behavior: 'instant'}));
  await expect(calendar.locator('[aria-current=date]')).toHaveAttribute('data-viewing');
  await expect(calendar.locator('[aria-current=date] > span')).toHaveCSS('text-decoration-line', 'underline');
  await expectVisibleDates(page);
  await page.locator('#event-day-2035-12-12').evaluate(node => node.scrollIntoView({behavior: 'instant'}));
  await expect(calendar.locator('[aria-current=date]')).not.toHaveAttribute('data-viewing');
  await expect(calendar.locator('[aria-current=date] > span')).toHaveCSS('text-decoration-line', 'underline');
  await expect(calendar.locator('[data-viewing]')).not.toHaveCount(0);
  await expectVisibleDates(page);
  await calendar.getByRole('button', {name: 'Next month'}).click();
  await expect(calendar.getByRole('heading')).toHaveText('January 2036');
  await page.waitForTimeout(200);
  await expect(calendar.getByRole('heading')).toHaveText('January 2036');
  await calendar.getByRole('button', {name: /January 2, 2036/}).click();
  await expect(page.locator('#event-day-2036-01-02')).toBeFocused();
  await expectVisibleDates(page);
  await page.locator('#event-day-2035-12-06').evaluate(node => node.scrollIntoView({behavior: 'instant'}));
  await expect(calendar.getByRole('heading')).toHaveText('December 2035');
  await expectVisibleDates(page);
  await page.locator('#global-opportunities').evaluate(node => node.scrollIntoView({behavior: 'instant'}));
  // At the page end the browser can clamp scrolling with a final group still visible.
  await expectVisibleDates(page);
});

for (const width of [1440, 390, 320]) for (const reducedMotion of ['no-preference', 'reduce'] as const) {
  test(`calendar scroll connects to its destination at ${width}px, ${reducedMotion}`, async ({page}) => {
    await page.setViewportSize({width, height: 900});
    await page.emulateMedia({reducedMotion});
    const errors: string[] = [];
    const writes: string[] = [];
    page.on('pageerror', error => errors.push(error.message));
    page.on('request', request => {if (request.method() !== 'GET') writes.push(request.url());});
    await page.goto('/');
    const calendar = page.locator('.listing-calendar');
    await expect(page.locator('.explore-day')).toHaveCount(6);
    if (width < 1100) await calendar.locator('summary').click();
    // The phone disclosure closes after navigation; its date state still tracks
    // the listing and is ready when the visitor opens the calendar again.
    const button = calendar.getByRole('button', {name: /December 18, 2035/, includeHidden: true});
    await button.focus();
    // Capture native motion and the short-lived arrival state in the page before
    // the trusted key press. Protocol roundtrips must not decide whether a smooth
    // scroll has started or whether its 1200ms feedback has already expired.
    const initial = await button.evaluate(node => {
      const tracked = window as CalendarMotionWindow;
      tracked.cleanupCalendarMotionEvidence?.();
      const heading = document.getElementById('event-day-2035-12-18')!;
      const evidence: CalendarMotionEvidence = {startedAt: null, startScroll: scrollY, status: 'armed', samples: [], cancellationSignals: [], arrival: null};
      tracked.calendarMotionEvidence = evidence;
      let frame = 0;
      let timer = 0;
      const sample = () => {
        if (evidence.startedAt === null || evidence.status !== 'sampling') return;
        evidence.samples.push({elapsed: performance.now() - evidence.startedAt, scroll: scrollY, top: heading.getBoundingClientRect().top, jumping: node.hasAttribute('data-jumping')});
      };
      const tick = () => { sample(); if (evidence.status === 'sampling') frame = requestAnimationFrame(tick); };
      const signalNames = ['wheel', 'touchstart', 'pointerdown', 'keydown', 'resize', 'popstate', 'visibilitychange'];
      const recordSignal = (event: Event) => {
        if (evidence.startedAt !== null && evidence.status === 'sampling') evidence.cancellationSignals.push({type: event.type, elapsed: performance.now() - evidence.startedAt});
      };
      const cleanup = () => {
        cancelAnimationFrame(frame);
        clearTimeout(timer);
        observer.disconnect();
        node.removeEventListener('click', activate, true);
        window.removeEventListener('scroll', sample);
        window.removeEventListener('pagehide', pagehide);
        for (const name of signalNames) window.removeEventListener(name, recordSignal, true);
        delete tracked.cleanupCalendarMotionEvidence;
      };
      const finish = (status: 'timeout' | 'pagehide') => { sample(); evidence.status = status; cleanup(); };
      const pagehide = () => finish('pagehide');
      const activate = () => {
        evidence.startedAt = performance.now();
        evidence.startScroll = scrollY;
        evidence.status = 'sampling';
        sample();
        // This sample runs after the application's click handler without a
        // Playwright roundtrip; RAF and native scroll events capture progress.
        queueMicrotask(sample);
        frame = requestAnimationFrame(tick);
        clearTimeout(timer);
        timer = window.setTimeout(() => finish('timeout'), 4000);
      };
      const observer = new MutationObserver(() => {
        if (evidence.status !== 'sampling' || !heading.hasAttribute('data-calendar-arrival')) return;
        sample();
        const underline = getComputedStyle(heading.querySelector('strong')!, '::after');
        evidence.arrival = {elapsed: performance.now() - evidence.startedAt!, scroll: scrollY, top: heading.getBoundingClientRect().top, margin: parseFloat(getComputedStyle(heading).scrollMarginTop), color: getComputedStyle(heading.querySelector('time')!).color, underlineHeight: underline.height, animationName: underline.animationName, animationDuration: underline.animationDuration};
        evidence.status = 'arrived';
        cleanup();
      });
      observer.observe(heading, {attributes: true, attributeFilter: ['data-calendar-arrival']});
      node.addEventListener('click', activate, {capture: true, once: true});
      window.addEventListener('scroll', sample, {passive: true});
      window.addEventListener('pagehide', pagehide, {once: true});
      for (const name of signalNames) window.addEventListener(name, recordSignal, {capture: true, passive: true});
      timer = window.setTimeout(() => finish('timeout'), 10000);
      tracked.cleanupCalendarMotionEvidence = cleanup;
      return {scroll: scrollY, url: location.href, history: history.length};
    });
    await page.keyboard.press('Enter');
    const heading = page.locator('#event-day-2035-12-18');
    await expect(heading).toBeFocused();
    await page.waitForFunction(() => {
      const status = (window as CalendarMotionWindow).calendarMotionEvidence?.status;
      return status === 'arrived' || status === 'timeout' || status === 'pagehide';
    }, undefined, {timeout: 10000});
    const evidence = await page.evaluate(() => (window as CalendarMotionWindow).calendarMotionEvidence!);
    await test.info().attach('calendar-native-motion', {body: JSON.stringify(evidence, null, 2), contentType: 'application/json'});
    expect(evidence.status, JSON.stringify(evidence)).toBe('arrived');
    const arrival = evidence.arrival!;
    expect(arrival.top).toBeGreaterThanOrEqual(arrival.margin - 1);
    expect(arrival.top).toBeLessThan(arrival.margin + 2);
    if (reducedMotion === 'no-preference') {
      expect(evidence.samples.some(sample => sample.scroll > evidence.startScroll + 2 && sample.scroll < arrival.scroll - 2), JSON.stringify(evidence)).toBe(true);
      expect(arrival.animationName).toBe('calendar-arrival');
      expect(arrival.animationDuration).toBe('1.1s');
    } else {
      expect(arrival.color).toBe('rgb(36, 84, 211)');
      expect(arrival.underlineHeight).toBe('3px');
      expect(arrival.animationName).toBe('none');
    }
    const destinationTop = await heading.evaluate(node => parseFloat(getComputedStyle(node).scrollMarginTop));
    expect((await heading.boundingBox())!.y).toBeGreaterThanOrEqual(destinationTop - 1);
    expect((await heading.boundingBox())!.y).toBeLessThan(destinationTop + 2);
    if (width < 1100) await expect(calendar.locator('details')).not.toHaveAttribute('open');
    await expect(button).toHaveAttribute('data-viewing');
    await expectVisibleDates(page);
    const result = await page.evaluate(() => ({scroll: scrollY, url: location.href, history: history.length, overflow: document.documentElement.scrollWidth > innerWidth}));
    expect(result.scroll).toBeGreaterThan(initial.scroll + 200);
    expect(result.url).toBe(initial.url);
    expect(result.history).toBe(initial.history);
    expect(result.overflow).toBe(false);
    const y = result.scroll;
    await page.getByRole('link', {name: 'Community workshop 7', exact: true}).click();
    await expect(calendar).toBeHidden();
    await page.getByRole('button', {name: 'Back', exact: true}).click();
    await expect.poll(() => page.evaluate(() => scrollY)).toBeCloseTo(y, 0);
    await expectVisibleDates(page);
    expect(errors).toEqual([]);
    expect(writes).toEqual([]);
  });
}

test('an interrupted jump stops and rapid date changes honor the last choice', async ({page}) => {
  await page.setViewportSize({width: 1440, height: 900});
  await page.goto('/');
  const calendar = page.locator('.listing-calendar');
  await expect(page.locator('.explore-day')).toHaveCount(6);
  await calendar.getByRole('button', {name: /December 28, 2035/}).click();
  await page.waitForTimeout(60);
  await page.mouse.wheel(0, -120);
  await page.waitForTimeout(250);
  const interrupted = await page.evaluate(() => scrollY);
  await page.waitForTimeout(350);
  expect(Math.abs(await page.evaluate(() => scrollY) - interrupted)).toBeLessThan(2);
  await expect(page.locator('[data-calendar-arrival]')).toHaveCount(0);
  await calendar.getByRole('button', {name: /December 28, 2035/}).click();
  await calendar.getByRole('button', {name: /December 6, 2035/}).click();
  await expect(page.locator('#event-day-2035-12-06')).toHaveAttribute('data-calendar-arrival');
  await expect(page.locator('#event-day-2035-12-06')).toBeFocused();
  await expect(page.locator('#event-day-2035-12-28')).not.toHaveAttribute('data-calendar-arrival');
});

test('today without events remains underlined and forced colors distinguish visible dates', async ({page}) => {
  await page.emulateMedia({forcedColors: 'active'});
  await page.setViewportSize({width: 1440, height: 900});
  await page.route('**/api/events', r => r.fulfill({json: {events: events.slice(4)}}));
  await page.goto('/');
  const calendar = page.locator('.listing-calendar');
  await expect(calendar.locator('.listing-calendar-day[aria-current=date] > span')).toHaveCSS('text-decoration-line', 'underline');
  await calendar.getByRole('button', {name: /December 18, 2035/}).click();
  await expect(page.locator('#event-day-2035-12-18')).toHaveAttribute('data-calendar-arrival');
  await expect(calendar.locator('[data-viewing]').first()).toHaveCSS('forced-color-adjust', 'none');
  await expectVisibleDates(page);
});
