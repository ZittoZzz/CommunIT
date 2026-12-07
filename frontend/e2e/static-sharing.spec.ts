import {test, expect} from './static-snapshot-fixtures';
import {readFileSync} from 'node:fs';
import {resolve} from 'node:path';

const snapshot = process.env.COMMUNIT_SNAPSHOT_DIRECTORY;
test.skip(!snapshot, 'Requires the public snapshot and its generated static artifact.');
const read = (name: string) => JSON.parse(readFileSync(resolve(snapshot!, `${name}.json`), 'utf8'));
const canonicalOrigin = process.env.COMMUNIT_SNAPSHOT_CANONICAL_ORIGIN || 'https://communit-ph.vercel.app';

test('homepage preview exists without JavaScript and its branded PNG is publicly served', async ({browser, request, baseURL}) => {
  const context = await browser.newContext({javaScriptEnabled: false, userAgent: 'facebookexternalhit/1.1'});
  try {
    const page = await context.newPage();
    await page.goto(baseURL!);
    await expect(page.locator('meta[property="og:title"]')).toHaveAttribute('content', 'CommunIT');
    await expect(page.locator('meta[property="og:url"]')).toHaveAttribute('content', canonicalOrigin + '/');
    await expect(page.locator('meta[property="og:image"]')).toHaveAttribute('content', canonicalOrigin + '/brand/communit-share.png');
    await expect(page.locator('meta[property="og:image:width"]')).toHaveAttribute('content', '1200');
    await expect(page.locator('meta[property="og:image:height"]')).toHaveAttribute('content', '630');
    await expect(page.locator('meta[name="twitter:card"]')).toHaveAttribute('content', 'summary_large_image');
    const image = await request.get('/brand/communit-share.png');
    expect(image.status()).toBe(200);
    expect(image.headers()['content-type']).toContain('image/png');
    expect((await image.body()).subarray(1, 4).toString()).toBe('PNG');
  } finally {await context.close();}
});

test('all saved event links expose their own title, canonical URL and poster without JavaScript', async ({browser, baseURL, request}) => {
  const context = await browser.newContext({javaScriptEnabled: false, userAgent: 'facebookexternalhit/1.1'});
  try {
    const page = await context.newPage();
    for (const event of read('events').events) {
      const path = `/?${new URLSearchParams({event: event.id})}`;
      const response = await page.goto(baseURL + path);
      expect(response!.status()).toBe(200);
      await expect(page).toHaveURL(baseURL + path);
      await expect(page).toHaveTitle(`${event.name} | CommunIT`);
      await expect(page.locator('meta[property="og:title"]')).toHaveAttribute('content', `${event.name} | CommunIT`);
      await expect(page.locator('meta[property="og:image"]')).toHaveAttribute('content', event.image_url || canonicalOrigin + '/brand/communit-share.png');
      await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', canonicalOrigin + path);
      await expect(page.locator('meta[name="twitter:title"]')).toHaveAttribute('content', `${event.name} | CommunIT`);
      expect((await request.head(path)).status()).toBe(200);
    }
  } finally {await context.close();}
});

test('unrelated query parameters preserve event identity, missing/empty IDs have unavailable metadata', async ({browser, baseURL}) => {
  const context = await browser.newContext({javaScriptEnabled: false});
  try {
    const page = await context.newPage(), event = read('events').events[2];
    await page.goto(`${baseURL}/?utm_source=share&event=${event.id}&view=sources`);
    await expect(page).toHaveTitle(`${event.name} | CommunIT`);
    await expect(page.locator('meta[property="og:url"]')).toHaveAttribute('content', `${canonicalOrigin}/?event=${event.id}`);
    for (const query of ['event=missing', 'event=', 'event', 'event=%3Cscript%3E']) {
      await page.goto(`${baseURL}/?${query}`);
      await expect(page).toHaveTitle('Event unavailable | CommunIT');
      await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', 'noindex');
      await expect(page.locator('meta[property="og:url"]')).toHaveCount(0);
    }
  } finally {await context.close();}
});

for (const width of [1440, 390]) test(`Share, direct reload, Back focus and return scroll stay intact at ${width}px`, async ({page, baseURL}) => {
  const errors: string[] = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.setViewportSize({width, height: 900});
  await page.clock.setFixedTime(new Date(read('manifest').captured_at));
  await page.addInitScript(() => Object.defineProperty(navigator, 'share', {value: async (data: ShareData) => Reflect.set(window, 'sharedEvent', data)}));
  await page.goto('/');
  const event = read('events').events[2], card = page.getByRole('link', {name: event.name, exact: true});
  await card.scrollIntoViewIfNeeded();
  const scroll = await page.evaluate(() => scrollY);
  await card.click();
  await expect(page.locator('#paper-title')).toHaveText(event.name);
  const share = page.getByRole('button', {name: 'Share', exact: true});
  await share.focus();
  await page.keyboard.press('Enter');
  expect(await page.evaluate(() => Reflect.get(window, 'sharedEvent'))).toEqual({title: event.name, url: `${baseURL}/?event=${event.id}`});
  await expect(share).toBeFocused();
  await page.getByRole('button', {name: 'Back to events', exact: true}).first().click();
  await expect(card).toBeFocused();
  expect(Math.abs(await page.evaluate(() => scrollY) - scroll)).toBeLessThan(3);
  await page.goto(`/?event=${event.id}`);
  await page.reload();
  await expect(page.locator('#paper-title')).toHaveText(event.name);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  expect(errors).toEqual([]);
});

test('API, private and configuration paths stay closed', async ({request}) => {
  for (const path of ['/api/events', '/api/account/session', '/api/owner/session', '/.env', '/data/owner/config.json', '/vercel.json']) {
    expect((await request.get(path)).status(), path).toBe(404);
  }
});

test('repeated event parameters normalize to Vercel’s last value before the app starts', async ({page}) => {
  const [first, second] = read('events').events;
  for (const [a, b] of [[first, second], [second, first]]) {
    await page.goto(`/?event=${a.id}&event=${b.id}&utm_source=share`);
    await expect(page.locator('#paper-title')).toHaveText(b.name);
    await expect(page.locator('meta[property="og:title"]')).toHaveAttribute('content', `${b.name} | CommunIT`);
    expect(new URL(page.url()).searchParams.getAll('event')).toEqual([b.id]);
    expect(new URL(page.url()).searchParams.get('utm_source')).toBe('share');
  }
  for (const last of ['missing', '']) {
    await page.goto(`/?event=${first.id}&event=${last}`);
    await expect(page.getByRole('heading', {name: 'Event unavailable', exact: true})).toBeVisible();
    await expect(page.locator('meta[property="og:title"]')).toHaveAttribute('content', 'Event unavailable | CommunIT');
    expect(new URL(page.url()).searchParams.getAll('event')).toEqual([last]);
  }
});
