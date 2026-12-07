import {test, expect} from './static-snapshot-fixtures';
import {readFileSync} from 'node:fs';
import {resolve} from 'node:path';

const snapshot = process.env.COMMUNIT_SNAPSHOT_DIRECTORY;
test.skip(!snapshot, 'Run explicitly with the captured public snapshot and a static-only server.');
const read = (name: string) => JSON.parse(readFileSync(resolve(snapshot!, `${name}.json`), 'utf8'));
test.beforeEach(async ({page}) => {
  await page.clock.install({time: new Date(read('manifest').captured_at)});
  // Verify the static flag, not the normal analytics automation exclusion.
  await page.addInitScript(() => Object.defineProperty(navigator, 'webdriver', {get: () => false}));
});

for (const width of [1440, 390, 320]) test(`saved listings, reading, Sources and learning without an API at ${width}px`, async ({page}) => {
  const api: string[] = [], mutations: string[] = [], errors: string[] = [];
  page.on('request', request => {
    if (new URL(request.url()).pathname.startsWith('/api/')) api.push(request.url());
    if (!['GET', 'HEAD'].includes(request.method())) mutations.push(request.url());
  });
  page.on('pageerror', error => errors.push(error.message));
  await page.setViewportSize({width, height: 900});
  await page.goto('/');
  const upcoming = read('events').events.filter((event: {section: string}) => event.section === 'upcoming');
  await expect(page.locator('.explore-select')).toHaveCount(upcoming.length);
  await expect(page.locator('.snapshot-notice')).toHaveCount(0);
  const nav = page.getByRole('navigation', {name: 'Main navigation'});
  await expect(nav.getByRole('link')).toHaveText(['Events', 'Courses', 'Sources']);
  await expect(nav.getByRole('link', {name: 'Events', exact: true})).toHaveAttribute('href', '/#events');
  await expect(nav.getByRole('link', {name: 'Courses', exact: true})).toHaveAttribute('href', '/#courses');
  await expect(nav.getByRole('link', {name: 'Sources', exact: true})).toHaveAttribute('href', '/?view=sources');
  await expect(page.locator('.learning-program-card')).toHaveCount(read('opportunities').opportunities.length);
  await nav.getByRole('link', {name: 'Events', exact: true}).click();
  const card = page.locator('.explore-select').first();
  await card.click();
  await expect(page.locator('#paper-title')).toBeVisible();
  const permalink = page.url();
  await page.reload();
  await expect(page.locator('#paper-title')).toBeVisible();
  expect(page.url()).toBe(permalink);
  await page.getByRole('button', {name: 'Back to events', exact: true}).first().click();
  await expect(page.locator('.explore-select')).toHaveCount(upcoming.length);
  await nav.getByRole('link', {name: 'Sources', exact: true}).click();
  await expect(page.getByRole('heading', {name: 'Sources & method'})).toBeVisible();
  await expect(page.locator('.source-rows li')).toHaveCount(read('public-sources').communities.length + read('public-sources').platforms.length);
  await expect(page.getByRole('button', {name: 'Reload saved sources'})).toBeVisible();
  await page.getByRole('button', {name: 'Back to events', exact: true}).first().click();
  await nav.getByRole('link', {name: 'Courses', exact: true}).click();
  await expect(page).toHaveURL(/\/#courses$/);
  await page.locator('.learning-program-preview').first().click();
  await expect(page.locator('#learning-detail-title')).toBeVisible();
  await expect(page.locator('.learning-detail-action a')).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  expect(api).toEqual([]); expect(mutations).toEqual([]); expect(errors).toEqual([]);
  expect(await page.evaluate(() => Object.keys(localStorage).filter(key => key.startsWith('communit:analytics:')))).toEqual([]);
});

test('owner links explain unavailable access without attempting authentication', async ({page}) => {
  const requests: string[] = [];
  page.on('request', request => { if (new URL(request.url()).pathname.startsWith('/api/')) requests.push(request.url()); });
  for (const view of ['sign-in', 'analytics']) {
    await page.goto(`/?owner=${view}`);
    await expect(page.getByRole('heading', {name: 'Owner access is unavailable on this site'})).toBeVisible();
    await expect(page.locator('input')).toHaveCount(0);
  }
  expect(requests).toEqual([]);
});

test('public account links stay inactive with zero API requests in snapshots', async ({page}) => {
  const requests: string[] = [];
  page.on('request', request => {if (new URL(request.url()).pathname.startsWith('/api/')) requests.push(request.url());});
  await page.goto('/?view=account');
  await expect(page.getByRole('button', {name: 'Sign in with Google'})).toBeDisabled();
  await expect(page.getByText('Accounts aren’t available in this saved preview.', {exact: false})).toBeVisible();
  await expect(page.getByRole('link', {name: 'Owner access'})).toHaveCount(0);
  expect(requests).toEqual([]);
});

test('saved preview explains submission unavailability without calling an API', async ({page}) => {
  const requests: string[] = [];
  page.on('request', request => { if (new URL(request.url()).pathname.startsWith('/api/')) requests.push(request.url()); });
  await page.goto('/');
  await expect(page.getByRole('link', {name: 'Submit Event', exact: true})).toHaveCount(0);
  await expect(page.locator('.submission-invitation-copy')).toContainText('Event submissions aren’t available in this saved preview.');
  await page.goto('/?view=submit-event');
  await expect(page).toHaveTitle('Submit an event | CommunIT');
  await expect(page.getByRole('region', {name: 'Event submission'}).getByText('Event submissions aren’t available in this saved preview.')).toBeVisible();
  await expect(page.locator('.brand-loading')).toHaveCount(0);
  await expect(page.locator('.submission-page input')).toHaveCount(0);
  expect(requests).toEqual([]);
});

test('snapshot preserves public payloads and expiry still applies', async ({page, request}) => {
  for (const name of ['events', 'opportunities', 'public-sources']) {
    const response = await request.get(`/snapshot/${name}.json`);
    expect(response.ok()).toBe(true);
    expect(await response.json()).toEqual(read(name));
  }
  await page.clock.setFixedTime(new Date(Date.parse(read('manifest').captured_at) + 8 * 86400000));
  await page.goto('/#global-opportunities');
  await expect(page.locator('.learning-program-card')).toHaveCount(0);
  await expect(page.locator('#global-opportunities')).toContainText('No verified opportunities available right now.');
  const expired = read('events').events.find((event: {retention_expires_at: string}) => event.retention_expires_at && Date.parse(event.retention_expires_at) < Date.parse(read('manifest').captured_at) + 8 * 86400000);
  expect(expired).toBeTruthy();
  await page.goto(`/?event=${expired.id}`);
  await expect(page.getByRole('heading', {name: 'Event unavailable', exact: true})).toBeVisible();
});
