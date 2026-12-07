import {test, expect, type Page} from './beta-fixtures';

const events = Array.from({length: 7}, (_, i) => ({
  id: `hover-${i}`, name: `Community workshop ${i + 1}`, organizer: 'Community builders',
  region: 'NCR', geography: 'PH', status: 'scheduled', section: 'upcoming',
  start: {value: '2035-12-01', precision: 'date'}, end: null, deadline: null,
  registration_status: 'unknown', notices: [], announcements: [],
  announcement_url: 'https://example.org/event', topics: ['community'], format: 'online',
  image_url: `https://hero-artwork.example/poster-${i}.svg`,
}));

test.beforeEach(async ({page}) => {
  await page.setViewportSize({width: 1440, height: 900});
  await page.emulateMedia({reducedMotion: 'no-preference'});
  await page.addInitScript(() => sessionStorage.setItem('communit:brand-opening-seen:v2', 'true'));
  await page.route('**/api/events', route => route.fulfill({json: {events}}));
  await page.route('**/api/opportunities', route => route.fulfill({json: {opportunities: []}}));
  await page.route('https://hero-artwork.example/*', route => route.fulfill({contentType: 'image/svg+xml', body: '<svg xmlns="http://www.w3.org/2000/svg" width="120" height="150"><rect width="120" height="150" fill="#2454d3"/></svg>'}));
});

const poster = (page: Page) => page.locator('.warm-hero-poster[data-slot="3"]');
const poses = (page: Page) => page.locator('.warm-hero-poster').evaluateAll(nodes => nodes.map(node => (node as HTMLElement).style.transform));
async function hoverPoster(page: Page) {
  const rect = await poster(page).boundingBox();
  expect(rect).not.toBeNull();
  await page.mouse.move(rect!.x + rect!.width / 2, rect!.y + rect!.height / 2);
  await expect(poster(page)).toHaveAttribute('data-hovered', '');
}

test('poster response holds the hit area and surrounding layout steady', async ({page}) => {
  await page.goto('/');
  await expect(page.locator('.warm-hero-posters')).toHaveAttribute('aria-hidden', 'true');
  const geometry = await page.locator('.warm-hero-copy').boundingBox();
  const hero = await page.locator('.warm-hero').boundingBox();
  await hoverPoster(page);
  const stopped = await poses(page);
  await expect(page.locator('.warm-hero-posters')).toHaveAttribute('data-exploring', 'true');
  await expect(poster(page).locator('.warm-hero-poster-surface')).toHaveCSS('opacity', '1');
  await page.waitForTimeout(300);
  expect(await poses(page)).toEqual(stopped);
  expect(await page.locator('.warm-hero-copy').boundingBox()).toEqual(geometry);
  expect(await page.locator('.warm-hero').boundingBox()).toEqual(hero);
  await expect(poster(page).locator('.warm-hero-poster-surface')).not.toHaveCSS('transform', 'none');
  await page.mouse.move(20, 20);
  await expect(page.locator('[data-hovered]')).toHaveCount(0);
  await expect.poll(() => poses(page)).not.toEqual(stopped);
  await expect(poster(page).locator('.warm-hero-poster-surface')).toHaveCSS('transform', 'none');
});

test('interruptions clear hover and a fresh pointer movement can explore again', async ({page}) => {
  await page.goto('/');
  for (const interruption of ['blur', 'scroll', 'resize', 'pointercancel', 'pointerdown', 'hidden']) {
    await hoverPoster(page);
    await page.evaluate(kind => {
      if (kind === 'hidden') {
        Object.defineProperty(document, 'hidden', {configurable: true, value: true});
        document.dispatchEvent(new Event('visibilitychange'));
      } else if (kind.startsWith('pointer')) {
        document.querySelector('.warm-hero')!.dispatchEvent(new PointerEvent(kind, {bubbles: true, pointerType: 'mouse'}));
      } else if (kind !== 'resize') window.dispatchEvent(new Event(kind));
    }, interruption);
    if (interruption === 'resize') await page.setViewportSize({width: 1400, height: 900});
    await expect(page.locator('[data-hovered]')).toHaveCount(0);
    await expect(page.locator('.warm-hero-posters')).not.toHaveAttribute('data-exploring', 'true');
    if (interruption === 'hidden') await page.evaluate(() => {
      Object.defineProperty(document, 'hidden', {configurable: true, value: false});
      document.dispatchEvent(new Event('visibilitychange'));
    });
    await page.mouse.move(20, 20);
  }
});

test('switching to reduced motion clears an active hover and preserves Browse keyboard focus', async ({page}) => {
  await page.goto('/');
  await hoverPoster(page);
  await page.emulateMedia({reducedMotion: 'reduce'});
  await expect(page.locator('[data-hovered]')).toHaveCount(0);
  await expect(poster(page).locator('.warm-hero-poster-surface')).toHaveCSS('transform', 'none');
  const stopped = await poses(page);
  await page.waitForTimeout(200);
  expect(await poses(page)).toEqual(stopped);
  await page.getByRole('button', {name: 'Browse events', exact: true}).focus();
  await page.keyboard.press('Enter');
  await expect(page.locator('#warm-board-title')).toBeFocused();
  await page.emulateMedia({forcedColors: 'active'});
  await expect(page.locator('.warm-hero-posters')).toBeHidden();
});

test('touch pointers do not activate decorative hover or move Browse', async ({page}) => {
  await page.goto('/');
  await poster(page).dispatchEvent('pointermove', {pointerType: 'touch', clientX: 720, clientY: 150});
  await expect(page.locator('[data-hovered]')).toHaveCount(0);
  await page.getByRole('button', {name: 'Browse events', exact: true}).dispatchEvent('pointermove', {pointerType: 'touch', clientX: 720, clientY: 500});
  await expect(page.locator('.warm-magnetic-surface')).toHaveCSS('transform', 'none');
});

test('single artwork still responds; failed artwork leaves Browse usable', async ({page}) => {
  await page.route('**/api/events', route => route.fulfill({json: {events: events.slice(0, 1)}}));
  await page.goto('/');
  await hoverPoster(page);
  await expect(poster(page).locator('.warm-hero-poster-surface')).toHaveCSS('opacity', '1');
  await page.route('https://hero-artwork.example/*', route => route.abort());
  await page.reload();
  await expect(page.locator('.warm-hero-poster')).toHaveCount(0);
  await page.getByRole('button', {name: 'Browse events', exact: true}).click();
  await expect(page.locator('#warm-board-title')).toBeFocused();
});

test('phone and enlarged text retain intrinsic layout without horizontal overflow', async ({page}) => {
  await page.setViewportSize({width: 320, height: 640});
  await page.emulateMedia({reducedMotion: 'reduce'});
  await page.goto('/');
  await page.addStyleTag({content: 'html {font-size: 200% !important}'});
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await page.getByRole('button', {name: 'Browse events', exact: true}).click();
  await expect(page.locator('#warm-board-title')).toBeFocused();
});

