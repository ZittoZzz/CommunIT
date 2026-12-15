import {test, expect, type Page} from './beta-fixtures';

const totals = {visitors: 12, visits: 16, pageviews: 37, event_opens: 20, registration_clicks: 8, course_clicks: 4};
const report = {days: 7, timezone: 'Asia/Manila', tracking_enabled: true, totals,
  daily: Array.from({length: 7}, (_, i) => ({date: `2026-12-0${i + 1}`, visitors: i + 1, visits: i + 2, pageviews: i + 4})),
  events: [{id: 'event-123', title: 'Community cloud workshop', opens: 20, clicks: 8}],
  courses: [{id: 'course-123', title: 'Getting Started with Generative AI', clicks: 4}],
  referrers: [{name: 'google.com', visits: 10}], devices: [{name: 'mobile', visits: 16}], actions: [{name: 'calendar_select', count: 3}]};

async function mockOwner(page: Page, configured = true, signedIn = true) {
  const session = () => ({configured, authenticated: signedIn, ...(signedIn ? {username: 'zittomiguel', csrf_token: 'fixture-csrf'} : {})});
  await page.route('**/api/events', r => r.fulfill({json: {events: []}}));
  await page.route('**/api/opportunities', r => r.fulfill({json: {opportunities: []}}));
  await page.route('**/api/owner/session', r => r.fulfill({json: session()}));
  await page.route('**/api/owner/sign-out', async r => {
    expect(r.request().headers()['x-csrf-token']).toBe('fixture-csrf');
    signedIn = false;
    await r.fulfill({json: session()});
  });
  await page.route('**/api/owner/analytics?*', r => r.fulfill({status: signedIn ? 200 : 401, json: signedIn ? report : {message: 'Sign in'}}));
}
test('Google-authorized owner session supports reports, ranges and logout', async ({page}) => {
  await mockOwner(page);
  await page.goto('/?owner=analytics');
  await expect(page.getByLabel('Password', {exact: true})).toHaveCount(0);
  await expect(page.getByRole('rowheader', {name: 'Community cloud workshop'})).toBeVisible();
  await page.getByRole('button', {name: 'Last 30 days'}).click();
  await expect(page.getByRole('button', {name: 'Last 30 days'})).toHaveAttribute('aria-pressed', 'true');
  await page.getByText('Traffic sources, devices and actions', {exact: true}).click();
  await expect(page.getByRole('rowheader', {name: 'google.com'})).toBeVisible();
  await page.getByRole('button', {name: 'Sign out', exact: true}).click();
  await expect(page.getByRole('heading', {name: 'Your CommunIT account'})).toBeVisible();
  await expect(page.getByRole('heading', {name: 'Website activity'})).toHaveCount(0);
});

test('retired owner URL opens the Google account page even without owner configuration', async ({page}) => {
  await mockOwner(page, false, false);
  await page.goto('/?owner=sign-in');
  await expect(page).toHaveURL('/?view=account');
  await expect(page.getByRole('heading', {name: 'Your CommunIT account'})).toBeVisible();
  await expect(page.getByLabel('Password', {exact: true})).toHaveCount(0);
});

for (const width of [1440, 390, 320]) test(`owner pages fit at ${width}px with keyboard and quiet-mode support`, async ({page}) => {
  await mockOwner(page);
  await page.setViewportSize({width, height: 900});
  await page.emulateMedia({reducedMotion: 'reduce'});
  await page.goto('/?owner=analytics');
  const heading = page.getByRole('heading', {name: 'Owner dashboard', exact: true});
  await expect(heading).toBeFocused();
  await expect(heading).toHaveCSS('outline-style', 'none');
  await page.keyboard.press('Tab');
  const submissions = page.getByRole('button', {name: 'Submissions', exact: true});
  await expect(submissions).toBeFocused();
  await expect(submissions).toHaveCSS('outline-style', 'solid');
  await expect(page.getByRole('heading', {name: 'Popular events'})).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await page.screenshot({path: `../.impeccable/review/owner-analytics/dashboard-${width}.png`, fullPage: true});
  await page.emulateMedia({forcedColors: 'active'});
  await expect(page.getByRole('button', {name: 'Last 7 days'})).toBeVisible();
});

test('empty reports, failures and expired sessions are recoverable', async ({page}) => {
  await mockOwner(page);
  await page.route('**/api/owner/analytics?*', r => r.fulfill({json: {...report, totals: Object.fromEntries(Object.keys(totals).map(key => [key, 0])), events: [], courses: [], tracking_enabled: false}}));
  await page.goto('/?owner=analytics');
  await expect(page.getByText('Your first visits will appear here.')).toBeVisible();
  await expect(page.getByRole('status')).toContainText('Tracking is paused');
  await page.route('**/api/owner/analytics?*', r => r.fulfill({status: 503, json: {}}));
  await page.getByRole('button', {name: 'Last 30 days'}).click();
  await expect(page.getByRole('alert')).toContainText('could not be loaded');
  await page.route('**/api/owner/analytics?*', r => r.fulfill({status: 401, json: {}}));
  await page.getByRole('button', {name: 'Reload activity'}).click();
  await expect(page).toHaveURL('/?view=account');
  await expect(page.getByRole('heading', {name: 'Your CommunIT account'})).toBeVisible();
});

test('main navigation exposes Sign in without collecting automated traffic', async ({page}) => {
  await mockOwner(page);
  const events: unknown[] = [];
  await page.route('**/api/analytics/events', r => {events.push(r.request().postDataJSON()); return r.fulfill({status: 204});});
  await page.emulateMedia({reducedMotion: 'reduce'});
  await page.goto('/');
  await page.getByRole('link', {name: 'Sign in', exact: true}).click();
  await expect(page.getByRole('heading', {name: 'Your CommunIT account'})).toBeVisible();
  await expect(page.getByRole('link', {name: 'Owner access', exact: true})).toHaveCount(0);
  await expect(page.getByLabel('Password', {exact: true})).toHaveCount(0);
  expect(events).toEqual([]);
});

test('enabled first-party tracking records allowlisted routes once and honors opt-out', async ({page}) => {
  await mockOwner(page);
  await page.addInitScript(() => Object.defineProperty(navigator, 'webdriver', {get: () => false}));
  await page.route('**/api/analytics/config', r => r.fulfill({json: {enabled: true}}));
  await page.route('**/api/public-sources', r => r.fulfill({json: {communities: [], platforms: []}}));
  const events: Record<string, unknown>[] = [];
  await page.route('**/api/analytics/events', r => {events.push(r.request().postDataJSON()); return r.fulfill({status: 204});});
  await page.emulateMedia({reducedMotion: 'reduce'});
  await page.goto('/');
  await expect.poll(() => events.filter(row => row.event === 'page_view').length).toBe(1);
  await page.getByRole('link', {name: 'Sources', exact: true}).click();
  await expect.poll(() => events.filter(row => row.event === 'sources_view').length).toBe(1);
  expect(events.every(row => !('url' in row) && !('username' in row) && !('title' in row))).toBe(true);
  await page.getByRole('button', {name: 'Back to events', exact: true}).first().click();
  await page.locator('footer summary').filter({hasText: /^Privacy$/}).click();
  // A full/blocked store must not prevent an immediate opt-out on this page.
  await page.evaluate(() => {
    const original = Storage.prototype.setItem;
    Storage.prototype.setItem = function(key, value) {
      if (key === 'communit:analytics:disabled') throw new DOMException('Storage full', 'QuotaExceededError');
      original.call(this, key, value);
    };
  });
  await page.getByRole('button', {name: 'Turn off analytics for this browser'}).click();
  await expect(page.getByRole('button', {name: 'Analytics off for this page'})).toBeDisabled();
  const count = events.length;
  await page.getByRole('link', {name: 'Sources', exact: true}).click();
  await page.waitForTimeout(100);
  expect(events.length).toBe(count);
});

test('page-only opt-out wins over a delayed analytics configuration response', async ({page}) => {
  await mockOwner(page);
  await page.addInitScript(() => Object.defineProperty(navigator, 'webdriver', {get: () => false}));
  let release!: () => void;
  const gate = new Promise<void>(resolve => {release = resolve;});
  await page.route('**/api/analytics/config', async r => {await gate; await r.fulfill({json: {enabled: true}});});
  const sent: unknown[] = [];
  await page.route('**/api/analytics/events', r => {sent.push(r.request().postDataJSON()); return r.fulfill({status: 204});});
  await page.emulateMedia({reducedMotion: 'reduce'});
  await page.goto('/');
  await page.locator('footer summary').filter({hasText: /^Privacy$/}).click();
  await page.evaluate(() => {
    const original = Storage.prototype.setItem;
    Storage.prototype.setItem = function(key, value) {
      if (key === 'communit:analytics:disabled') throw new DOMException('Storage full', 'QuotaExceededError');
      original.call(this, key, value);
    };
  });
  await page.getByRole('button', {name: 'Turn off analytics for this browser'}).click();
  release();
  await expect(page.getByRole('button', {name: 'Analytics off for this page'})).toBeDisabled();
  await page.waitForTimeout(150);
  expect(sent).toEqual([]);
});


test('registered user count is independent of activity period and supports retry', async ({page}) => {
  await mockOwner(page);
  await page.route('**/api/owner/users/count', route => route.fulfill({json: {registered_users: 1234}}));
  await page.goto('/?owner=analytics');
  const count = page.locator('.owner-user-count');
  await expect(count).toContainText('Registered users');
  await expect(count.locator('dd')).toHaveText('1,234');
  await page.getByRole('button', {name: 'Last 30 days'}).click();
  await expect(count.locator('dd')).toHaveText('1,234');
  await page.route('**/api/owner/users/count', route => route.fulfill({status: 503, json: {}}));
  await page.reload();
  await expect(count).toContainText('User count is unavailable.');
  await expect(page.getByRole('heading', {name: 'Popular events'})).toBeVisible();
  await page.route('**/api/owner/users/count', route => route.fulfill({json: {registered_users: 0}}));
  await page.getByRole('button', {name: 'Retry user count'}).click();
  await expect(count.locator('dd')).toHaveText('0');
});

test('expired user-count authorization returns to the account page', async ({page}) => {
  await mockOwner(page);
  await page.route('**/api/owner/users/count', route => route.fulfill({status: 401, json: {}}));
  await page.goto('/?owner=analytics');
  await expect(page).toHaveURL('/?view=account');
  await expect(page.getByRole('heading', {name: 'Your CommunIT account'})).toBeVisible();
  await expect(page.locator('.owner-user-count')).toHaveCount(0);
});
