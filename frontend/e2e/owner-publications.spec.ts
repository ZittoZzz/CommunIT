import {test, expect, type Page} from './beta-fixtures';

const id = 'contributed-' + 'a'.repeat(32);
const row = {id: 'a'.repeat(32), event_name: 'Community cloud workshop', event_start: '2027-02-04T14:30:00+08:00', event_link: 'https://example.org/community-workshop', status: 'pending', created_at: '2026-12-05T04:00:00.000000Z', reviewed_at: null};
const listing = {id, name: row.event_name, start: {value: row.event_start}, section: 'upcoming', removable: true};
const benchmark = {submission_id: row.id, event_name: row.event_name, event_start: row.event_start, event_link: row.event_link, approved_at: row.created_at, published_at: row.created_at, removed_at: null};
async function setup(page: Page) {
  await page.route('**/api/events', route => route.fulfill({json: {events: []}}));
  await page.route('**/api/opportunities', route => route.fulfill({json: {opportunities: []}}));
  await page.route('**/api/owner/session', route => route.fulfill({json: {configured: true, authenticated: true, csrf_token: 'fixture-csrf'}}));
  await page.route('**/api/owner/analytics?*', route => route.fulfill({json: {days: 7, timezone: 'Asia/Manila', tracking_enabled: false, totals: {visitors: 0, visits: 0, pageviews: 0, event_opens: 0, registration_clicks: 0, course_clicks: 0}, daily: [], events: [], courses: [], referrers: [], devices: [], actions: []}}));
  await page.route('**/api/owner/submissions?*', route => route.fulfill({json: {submissions: [row], next_cursor: null}}));
  await page.route('**/api/owner/listings', route => route.fulfill({json: {listings: [listing, {id: 'collected', name: 'Collected community meetup', start: {value: row.event_start}, section: 'upcoming', removable: false}]}}));
  await page.route('**/api/owner/benchmarks', route => route.fulfill({json: {schema_version: 1, events: [benchmark]}}));
  await page.goto('/?owner=analytics');
}

test('current listings protect collected events, confirm removal and retain benchmarks', async ({page}) => {
  await setup(page);
  let removals = 0;
  await page.route('**/api/owner/listings/*/remove', async route => {
    expect(route.request().postDataJSON()).toEqual({confirm: true});
    expect(route.request().headers()['x-csrf-token']).toBe('fixture-csrf');
    removals++;
    await route.fulfill({json: {status: 'removed'}});
  });
  await page.getByRole('button', {name: 'Current listings', exact: true}).click();
  await expect(page.getByRole('button', {name: 'Remove Collected community meetup'})).toHaveCount(0);
  await page.getByRole('button', {name: 'Remove Community cloud workshop'}).click();
  const dialog = page.getByRole('dialog', {name: 'Remove this listing?'});
  await expect(dialog.getByRole('button', {name: 'Cancel', exact: true})).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(dialog).toHaveCount(0);
  expect(removals).toBe(0);
  await page.getByRole('button', {name: 'Remove Community cloud workshop'}).click();
  await page.getByRole('button', {name: 'Remove from listing'}).click();
  expect(removals).toBe(1);
  await expect(page.getByRole('link', {name: row.event_name, exact: true})).toHaveCount(0);
  await expect(page.getByRole('button', {name: 'Refresh', exact: true})).toBeFocused();
  await page.getByRole('button', {name: 'Benchmarks', exact: true}).click();
  await expect(page.getByRole('heading', {name: row.event_name, exact: true})).toBeVisible();
  await expect(page.getByRole('link', {name: 'Download benchmark JSON'})).toHaveAttribute('href', '/api/owner/benchmarks?download=1');
  await page.getByLabel('Find an event').fill('no match');
  await expect(page.getByText('No events match your search.')).toBeVisible();
});

test('failed publication keeps confirmation and session expiry closes management access', async ({page}) => {
  await setup(page);
  await page.route('**/api/owner/submissions/*/review', route => route.fulfill({status: 503, json: {}}));
  await page.getByRole('button', {name: 'Approve Community cloud workshop'}).click();
  await page.getByRole('button', {name: 'Approve and publish'}).click();
  await expect(page.getByRole('dialog').getByRole('alert')).toContainText('review could not be confirmed');
  await page.getByRole('button', {name: 'Cancel', exact: true}).click();
  await page.route('**/api/owner/listings', route => route.fulfill({status: 401, json: {}}));
  await page.getByRole('button', {name: 'Current listings', exact: true}).click();
  await expect(page.getByRole('heading', {name: 'Your CommunIT account', exact: true})).toBeVisible();
  await expect(page.getByRole('group', {name: 'Manage events'})).toHaveCount(0);
});

test('current listings show active events and retain ongoing events', async ({page}) => {
  await setup(page);
  await page.route('**/api/owner/listings', route => route.fulfill({json: {listings: [listing,
    {...listing, id: 'live', name: 'Ongoing workshop', status: 'live', removable: false},
    {...listing, id: 'date-only', name: 'Date-only workshop', start: {value: '2027-02-04'}, removable: false},
    {...listing, id: 'past', name: 'Past workshop', section: 'past'},
    {...listing, id: 'finished', name: 'Finished workshop', section: 'finished'},
    {...listing, id: 'cancelled', name: 'Cancelled workshop', status: 'cancelled'},
  ]}}));
  await page.getByRole('button', {name: 'Current listings', exact: true}).click();
  await expect(page.getByText('3 active listings', {exact: true})).toBeVisible();
  await expect(page.locator('.owner-submission-list h3')).toHaveText([row.event_name, 'Ongoing workshop', 'Date-only workshop']);
  await expect(page.getByText('Feb 4, 2027 · PHT', {exact: true})).toBeVisible();
  await expect(page.getByText('Collected listing · Ongoing', {exact: true})).toBeVisible();
  await page.getByLabel('Find an event').fill('past');
  await expect(page.getByText('No events match your search.')).toBeVisible();
});

for (const width of [1440, 820, 390, 320]) test(`dashboard publication views and confirmations fit ${width}px`, async ({page}) => {
  const errors: string[] = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.setViewportSize({width, height: 1000});
  await setup(page);
  await page.evaluate(() => document.fonts.ready);
  await page.getByRole('button', {name: 'Approve Community cloud workshop'}).click();
  await expect(page.getByRole('dialog')).toBeVisible();
  await page.screenshot({path: `../data/submission-publication-2026-12-05/approval-${width}.png`});
  await page.getByRole('button', {name: 'Cancel', exact: true}).click();
  await page.getByRole('button', {name: 'Current listings', exact: true}).click();
  await expect(page.getByRole('link', {name: row.event_name, exact: true})).toBeVisible();
  await page.screenshot({path: `../data/submission-publication-2026-12-05/listings-${width}.png`});
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await page.getByRole('button', {name: 'Remove Community cloud workshop'}).click();
  await page.screenshot({path: `../data/submission-publication-2026-12-05/removal-${width}.png`});
  await page.getByRole('button', {name: 'Cancel', exact: true}).click();
  await page.getByRole('button', {name: 'Benchmarks', exact: true}).click();
  await expect(page.getByRole('heading', {name: row.event_name, exact: true})).toBeVisible();
  await page.screenshot({path: `../data/submission-publication-2026-12-05/benchmarks-${width}.png`});
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  if (width === 320) {
    await page.emulateMedia({forcedColors: 'active'});
    await page.screenshot({path: '../data/submission-publication-2026-12-05/benchmarks-forced-colors.png'});
    await page.addStyleTag({content: 'html {font-size: 24px} .owner-submission-details h3 {font-size: 28px}'});
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  }
  expect(errors).toEqual([]);
});
