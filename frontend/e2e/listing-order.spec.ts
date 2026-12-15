import {test, expect, type Page} from './beta-fixtures';

const moment = (value: string, timezone: string | null = 'Asia/Manila') => ({
  value, precision: value.includes('T') ? 'datetime' : 'date', timezone,
});
const event = (id: string, start: ReturnType<typeof moment> | null, extra = {}) => ({
  id, name: id, organizer: 'Community builders', geography: 'PH', region: 'NCR',
  section: 'upcoming', status: 'scheduled', start, end: null, deadline: null,
  registration_status: 'unknown', notices: [], announcements: [], topics: [],
  format: 'online', announcement_url: 'https://example.org/workshop', ...extra,
});

// Intentionally neither date-sorted nor time-sorted. Offset spellings must not
// affect the Manila day/time used by the visible calendar and listing rows.
const events = [
  event('Date only', moment('2035-12-06')),
  event('Afternoon', moment('2035-12-06T16:00:00+08:00')),
  event('Following day', moment('2035-12-06T16:15:00Z', 'UTC')),
  event('First lunch tie', moment('2035-12-06T13:00:00+08:00')),
  event('Undated lead', null),
  event('Invalid start with date', moment('2035-12-06TbadZ'), {competition_date: moment('2035-12-06')}),
  event('Manila midnight', moment('2035-12-05T16:00:00Z', 'UTC')),
  event('Fallback morning', null, {competition_date: moment('2035-12-06T09:00:00+08:00')}),
  event('Previous evening', moment('2035-12-05T15:45:00Z', 'UTC')),
  event('Second lunch tie', moment('2035-12-06T00:00:00-05:00', 'America/New_York')),
  event('Unzoned start with date', moment('2035-12-06T07:00:00', null), {competition_date: moment('2035-12-06')}),
  event('Date takes precedence', moment('2035-12-06'), {competition_date: moment('2035-12-06T06:00:00+08:00')}),
  event('Invalid without date', moment('not-a-date')),
  event('Conflicting dates', moment('2035-12-06'), {date_conflicts: ['Two conflicting start dates']}),
];
const sameDayOrder = [
  'Manila midnight', 'Fallback morning', 'First lunch tie', 'Second lunch tie',
  'Afternoon', 'Date only', 'Invalid start with date', 'Unzoned start with date',
  'Date takes precedence',
];
const expectedOrder = ['Previous evening', ...sameDayOrder, 'Following day'];
const observed = new WeakMap<Page, {errors: string[]; writes: string[]}>();

// A non-Manila browser timezone catches sorting or display that uses local time.
test.use({timezoneId: 'America/Los_Angeles'});
test.beforeEach(async ({page}) => {
  await page.clock.setFixedTime(new Date('2035-12-03T04:00:00Z'));
  await page.emulateMedia({reducedMotion: 'reduce'});
  await page.addInitScript(() => sessionStorage.setItem('communit:brand-opening-seen:v2', 'true'));
  await page.route('**/api/events', route => route.fulfill({json: {events}}));
  await page.route('**/api/opportunities', route => route.fulfill({json: {opportunities: []}}));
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

for (const width of [1440, 390]) test(`event days and known times sort chronologically and survive Back at ${width}px`, async ({page}) => {
  await page.setViewportSize({width, height: 900});
  await page.goto('/#events');
  const listing = page.getByRole('region', {name: 'Event listings', exact: true});
  const titles = listing.locator('.explore-select');
  await expect(titles).toHaveText(expectedOrder);
  expect(await listing.locator('.explore-day-heading > time').evaluateAll(elements =>
    elements.map(element => element.getAttribute('datetime')),
  )).toEqual(['2035-12-05', '2035-12-06', '2035-12-07']);
  const sameDay = listing.locator('.explore-day').filter({has: page.locator('#event-day-2035-12-06')});
  await expect(sameDay.locator('.explore-select')).toHaveText(sameDayOrder);
  await expect(sameDay.locator('.explore-start-time')).toHaveText(['12:00 AM', '9:00 AM', '1:00 PM', '1:00 PM', '4:00 PM']);
  await expect(sameDay.locator('.explore-start-time').first()).toHaveAttribute('aria-label', 'Starts at 12:00 AM Philippine Time');
  for (const name of sameDayOrder.slice(5)) {
    const row = listing.locator('.explore-card').filter({has: page.getByRole('link', {name, exact: true})});
    await expect(row.locator('.explore-start-time')).toHaveCount(0);
  }

  // Preserve the existing public eligibility boundary: undated, malformed and
  // conflicting leads never enter the public listing in the first place.
  await expect(listing.getByRole('link', {name: /^(Undated lead|Invalid without date|Conflicting dates)$/})).toHaveCount(0);
  await expect(page.locator('#event-day-unconfirmed')).toHaveCount(0);
  const selected = listing.getByRole('link', {name: 'First lunch tie', exact: true});
  await selected.scrollIntoViewIfNeeded();
  const before = await page.evaluate(() => scrollY);
  await selected.click();
  await expect(page.locator('#paper-title')).toHaveText('First lunch tie');
  await page.getByRole('button', {name: 'Back', exact: true}).click();
  await expect(titles).toHaveText(expectedOrder);
  await expect(selected).toBeFocused();
  await expect.poll(() => page.evaluate(() => scrollY)).toBeCloseTo(before, 0);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});
