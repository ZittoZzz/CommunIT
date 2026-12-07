import {test, expect} from './beta-fixtures';

const posterEvents = Array.from({length: 8}, (_, index) => ({
  id: `opening-${index}`, name: `Community workshop ${index + 1}`, organizer: 'Community builders',
  region: 'NCR', geography: 'PH', status: 'scheduled', section: 'upcoming',
  start: {value: '2035-12-01', precision: 'date'}, end: null, deadline: null,
  registration_status: 'unknown', notices: [], announcements: [],
  announcement_url: 'https://example.org/event', topics: ['community'], format: 'online',
  image_url: `https://opening-artwork.example/poster-${index}.svg`,
}));
const posterSvg = '<svg xmlns="http://www.w3.org/2000/svg" width="120" height="150"><rect width="120" height="150" fill="#526778"/></svg>';

test.beforeEach(async ({page}) => {
  await page.route('**/api/events', route => route.fulfill({json: {events: []}}));
  await page.route('**/api/opportunities', route => route.fulfill({json: {opportunities: []}}));
  await page.route('**/api/public-sources', route => route.fulfill({json: {communities: [], platforms: []}}));
  await page.route('**/api/account/event-submissions/config', route => route.fulfill({json: {enabled: false}}));
});

test('first entrance uses the current logo, then stays dismissed across reloads', async ({page}) => {
  await page.goto('/');
  await expect(page.locator('.brand-loading')).toBeVisible();
  await expect(page.locator('.brand-loading-logo')).toHaveAttribute('viewBox', '0 27 568 568');
  await expect(page.locator('.brand-loading').getByRole('button')).toHaveCount(0);
  await expect(page.locator('.brand-loading-content')).toHaveAttribute('inert');
  await expect(page.locator('.warm-type-text')).toHaveText('');
  await expect(page.locator('.brand-loading')).toHaveCount(0);
  await expect(page.locator('.warm-type-text')).toHaveText('Find your nextcommunIT', {timeout: 7000});
  await expect(page.locator('.warm-hero-copy > p')).toHaveText('Tech meetups, workshops and competitions across the Philippines.');
  await expect(page.locator('.warm-hero-footnote')).toHaveCount(0);
  await page.reload();
  await expect(page.locator('.warm-brand')).toBeVisible();
  await expect(page.locator('.brand-loading')).toHaveCount(0);
  await page.evaluate(() => sessionStorage.removeItem('communit:brand-opening-seen:v2'));
  await page.reload();
  await expect(page.locator('.brand-loading')).toBeVisible();
});

test('automatic handoff releases keyboard navigation and scrolling without a skip button', async ({page}) => {
  await page.goto('/');
  await expect(page.locator('.brand-loading')).toBeVisible();
  await expect(page.getByRole('button', {name: 'Skip intro'})).toHaveCount(0);
  await expect(page.locator('.brand-loading')).toHaveCount(0);
  await expect(page.locator('.warm-brand')).toBeVisible();
  await expect(page.locator('.brand-loading-content')).not.toHaveAttribute('inert');
  await page.keyboard.press('Tab');
  await expect(page.getByRole('link', {name: 'CommunIT', exact: true}).first()).toBeFocused();
  expect(await page.evaluate(() => document.documentElement.style.overflow)).toBe('');
});

test('the logo draws before below-fold rendering while public data and hero artwork load immediately', async ({page}) => {
  await page.clock.install();
  await page.clock.pauseAt(new Date());
  const requests: string[] = [];
  page.on('request', request => requests.push(new URL(request.url()).pathname));
  await page.addInitScript(() => document.addEventListener('animationstart', event => {
    if ((event as AnimationEvent).animationName.startsWith('brand-')) (event.target as Element).getAnimations().forEach(animation => animation.pause());
  }, true));
  await page.route('**/api/events', route => route.fulfill({json: {events: posterEvents.slice(0, 3)}}));
  await page.route('https://opening-artwork.example/**', route => route.fulfill({contentType: 'image/svg+xml', body: posterSvg}));
  await page.goto('/');
  await expect(page.locator('.warm-hero-poster')).toHaveCount(3);
  await expect.poll(() => requests.includes('/api/opportunities')).toBe(true);
  await expect.poll(() => requests.includes('/poster-0.svg')).toBe(true);
  await expect(page.locator('.warm-browse')).toHaveCount(0);
  await page.evaluate(() => document.querySelector('.brand-loading-name-reveal')!.getAnimations().forEach(animation => animation.finish()));
  await expect(page.locator('.warm-browse')).toHaveCount(1);
  await expect(page.locator('.explore-select')).toHaveCount(3);
  await expect(page.locator('.brand-loading')).toHaveAttribute('data-leaving', 'false');
});

test('a quiet preference change releases deferred content even with the assembly paused', async ({page}) => {
  await page.clock.install();
  await page.clock.pauseAt(new Date());
  await page.addInitScript(() => document.addEventListener('animationstart', event => {
    if ((event as AnimationEvent).animationName.startsWith('brand-')) (event.target as Element).getAnimations().forEach(animation => animation.pause());
  }, true));
  await page.goto('/');
  await expect(page.locator('.brand-loading')).toBeVisible();
  await expect(page.locator('.warm-browse')).toHaveCount(0);
  await page.emulateMedia({reducedMotion: 'reduce'});
  await page.clock.runFor(100);
  await expect(page.locator('.warm-browse')).toHaveCount(1);
  await expect(page.locator('.brand-loading')).toHaveCount(0);
});

for (const height of [200, 800]) test(`cards still reveal at the smaller of 20 percent or 80px (${height}px card)`, async ({page}) => {
  await page.setViewportSize({width: 1440, height: 900});
  await page.addInitScript(() => sessionStorage.setItem('communit:brand-opening-seen:v2', 'true'));
  await page.route('**/api/events', route => route.fulfill({json: {events: posterEvents.map(event => ({...event, image_url: null}))}}));
  await page.goto('/');
  const frame = page.locator('[data-event-id="opening-7"]');
  await expect(frame).toBeAttached();
  // A viewport change refreshes the effect only when motion preferences change;
  // establish the fixture height before recreating its observer.
  await page.addStyleTag({content: `[data-event-id="opening-7"] {height:${height}px}`});
  await page.emulateMedia({reducedMotion: 'reduce'});
  // A pair of CDP preference commands can coalesce before React observes either
  // change. Wait for each committed effect so the observer measures this fixture.
  await expect(frame).toHaveCSS('opacity', '1');
  await page.emulateMedia({reducedMotion: 'no-preference'});
  await expect(frame).toHaveCSS('opacity', '0.08');
  await expect(frame).not.toHaveAttribute('data-revealed', 'true');
  const threshold = Math.min(height * .2, 80);
  const expose = async (pixels: number) => {
    await frame.evaluate((element, pixels) => {
      const bounds = element.getBoundingClientRect();
      window.scrollTo({top: scrollY + bounds.top - innerHeight + 48 + pixels, behavior: 'instant'});
    }, pixels);
  };
  await expose(threshold - 8);
  await page.waitForTimeout(120);
  await expect(frame).not.toHaveAttribute('data-revealed', 'true');
  await expose(threshold + 8);
  await expect(frame).toHaveAttribute('data-revealed', 'true');
  await expect(frame).toHaveCSS('opacity', '1');
});

test('a stalled request never holds the opening indefinitely', async ({page}) => {
  await page.clock.install();
  await page.clock.pauseAt(new Date());
  await page.route('**/api/events', () => {});
  await page.goto('/');
  await expect(page.locator('.brand-loading')).toBeVisible();
  await page.clock.runFor(5000);
  await expect(page.locator('.brand-loading')).toHaveAttribute('data-leaving', 'true');
  await expect(page.locator('.warm-browse')).toHaveCount(1);
  await page.clock.runFor(600);
  await expect(page.locator('.brand-loading')).toHaveCount(0);
  await expect(page.getByRole('button', {name: 'Browse events'})).toBeEnabled();
});

test('slow hero artwork stays behind the opening and keeps its position through handoff', async ({page}) => {
  await page.setViewportSize({width: 1440, height: 900});
  await page.clock.install();
  await page.clock.pauseAt(new Date());
  let release!: () => void;
  const gate = new Promise<void>(resolve => { release = resolve; });
  await page.route('**/api/events', route => route.fulfill({json: {events: posterEvents.slice(0, 3)}}));
  await page.route('https://opening-artwork.example/**', async route => {
    await gate;
    await route.fulfill({contentType: 'image/svg+xml', body: posterSvg});
  });
  await page.goto('/', {waitUntil: 'domcontentloaded'});
  await expect(page.locator('.warm-hero-poster')).toHaveCount(3);
  await page.evaluate(() => document.fonts.ready);
  await page.clock.runFor(2600);
  await expect(page.locator('.brand-loading')).toHaveAttribute('data-leaving', 'false');
  await expect(page.locator('.warm-hero-posters')).toHaveAttribute('data-running', 'false');
  release();
  await expect.poll(() => page.locator('.warm-hero-poster img').evaluateAll(images =>
    images.every(image => (image as HTMLImageElement).complete && (image as HTMLImageElement).naturalWidth > 0))).toBe(true);
  await page.clock.runFor(100);
  await expect(page.locator('.brand-loading')).toHaveAttribute('data-leaving', 'true');
  const positions = () => page.locator('.warm-hero-poster').evaluateAll(posters => posters.map(poster => {
    const rect = poster.getBoundingClientRect();
    return {x: rect.x, y: rect.y};
  }));
  const before = await positions();
  await page.clock.runFor(600);
  await expect(page.locator('.brand-loading')).toHaveCount(0);
  await expect(page.locator('.warm-hero-posters')).toHaveAttribute('data-running', 'true');
  await page.clock.runFor(32);
  const after = await positions();
  after.forEach((position, index) => {
    expect(Math.abs(position.x - before[index].x)).toBeLessThan(3);
    expect(Math.abs(position.y - before[index].y)).toBeLessThan(3);
  });
});

test('the opening waits for the page font before measuring the handoff', async ({page}) => {
  await page.clock.install();
  await page.clock.pauseAt(new Date());
  let release!: () => void;
  const gate = new Promise<void>(resolve => { release = resolve; });
  await page.route('**/fonts/manrope-latin.woff2', async route => { await gate; await route.continue(); });
  await page.goto('/', {waitUntil: 'domcontentloaded'});
  await expect(page.locator('.warm-empty')).toBeAttached();
  await expect.poll(() => page.evaluate(() => document.fonts.status)).toBe('loading');
  await page.clock.runFor(2600);
  await expect(page.locator('.brand-loading')).toHaveAttribute('data-leaving', 'false');
  release();
  await page.evaluate(() => document.fonts.ready);
  await page.clock.runFor(100);
  await expect(page.locator('.brand-loading')).toHaveAttribute('data-leaving', 'true');
  await page.clock.runFor(600);
  await expect(page.locator('.brand-loading')).toHaveCount(0);
});

test('a failed poster replacement cannot leave the opening waiting indefinitely', async ({page}) => {
  await page.clock.install();
  await page.clock.pauseAt(new Date());
  await page.route('**/api/events', route => route.fulfill({json: {events: posterEvents}}));
  await page.route('https://opening-artwork.example/**', route => {
    if (route.request().url().endsWith('poster-0.svg')) return route.fulfill({status: 404});
    if (route.request().url().endsWith('poster-7.svg')) return;
    return route.fulfill({contentType: 'image/svg+xml', body: posterSvg});
  });
  await page.goto('/', {waitUntil: 'domcontentloaded'});
  await expect(page.locator('.warm-hero-poster img[src$="poster-0.svg"]')).toHaveCount(0);
  await expect(page.locator('.warm-hero-poster img[src$="poster-7.svg"]')).toHaveCount(1);
  await page.clock.runFor(2600);
  await expect(page.locator('.brand-loading')).toHaveAttribute('data-leaving', 'false');
  await page.clock.runFor(2400);
  await expect(page.locator('.brand-loading')).toHaveAttribute('data-leaving', 'true');
  await page.clock.runFor(600);
  await expect(page.locator('.brand-loading')).toHaveCount(0);
  await expect(page.getByRole('button', {name: 'Browse events'})).toBeEnabled();
});

test('reduced motion shows a static logo while loading and ends as soon as data arrives', async ({page}) => {
  await page.emulateMedia({reducedMotion: 'reduce'});
  let release!: () => void;
  const gate = new Promise<void>(resolve => { release = resolve; });
  await page.route('**/api/events', async route => { await gate; await route.fulfill({json: {events: []}}); });
  await page.goto('/');
  await expect(page.locator('.brand-loading')).toBeVisible();
  expect(await page.locator('.brand-loading-c').evaluate(el => getComputedStyle(el).animationName)).toBe('none');
  release();
  await expect(page.locator('.brand-loading')).toHaveCount(0);
  await expect(page.locator('#warm-hero-title')).toHaveAttribute('data-typing-phase', 'static');
});

test('direct reading links bypass the opening', async ({page}) => {
  for (const url of ['/?event=unavailable', '/?view=sources', '/?view=account', '/?view=submit-event', '/?view=program&program=unavailable']) {
    await page.goto(url);
    await expect(page.locator('.brand-loading-content')).toBeAttached();
    await expect(page.locator('.brand-loading')).toHaveCount(0);
    expect(await page.evaluate(() => sessionStorage.getItem('communit:brand-opening-seen:v2'))).toBeNull();
  }
});

for (const width of [1440, 320]) test(`handoff lands on the real header and survives resizing at ${width}px`, async ({page}) => {
  await page.setViewportSize({width, height: 900});
  await page.clock.install();
  await page.clock.pauseAt(new Date());
  await page.goto('/');
  await expect(page.locator('.warm-empty')).toBeAttached();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await page.evaluate(() => document.fonts.ready);
  await page.clock.runFor(2200);
  await expect(page.locator('.brand-loading')).toHaveAttribute('data-leaving', 'true');
  const positions = await page.evaluate(() => {
    const logo = document.querySelector('.brand-loading-logo')!;
    logo.getAnimations().forEach(a => { a.pause(); a.currentTime = 600; });
    const a = logo.getBoundingClientRect(), b = document.querySelector('.warm-brand img')!.getBoundingClientRect();
    return [Math.abs(a.x-b.x), Math.abs(a.y-b.y), Math.abs(a.width-b.width), Math.abs(a.height-b.height)];
  });
  positions.forEach(delta => expect(delta).toBeLessThan(1));
  await page.setViewportSize({width: width === 1440 ? 390 : 1280, height: 850});
  await expect(page.locator('.brand-loading')).toHaveCount(0);
  await expect(page.locator('.warm-brand')).toBeVisible();
});
