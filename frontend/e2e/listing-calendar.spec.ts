import {test, expect} from './beta-fixtures';

const route = process.env.COMMUNIT_DESIGN_ROUTE || '/';
const moment = (value: string) => ({value, precision: value.includes('T') ? 'datetime' : 'date', timezone: 'UTC'});
const event = (id: string, start: string, extra = {}) => ({
  id, name: id, organizer: 'Community builders', geography: 'PH', region: 'NCR',
  status: 'scheduled', section: 'upcoming', start: moment(start), end: null, deadline: null,
  registration_status: 'unknown', notices: [], announcements: [], topics: [], format: 'online',
  announcement_url: 'https://example.org/workshop', ...extra,
});
const events = [
  event('Manila midnight', '2035-12-05T16:00:00Z'),
  event('Same day', '2035-12-06'),
  event('New year', '2036-01-02', {deadline: moment('2035-12-12')}),
  event('Unresolved', '2035-12-10', {date_conflicts: ['Conflicting start dates']}),
];
test.beforeEach(async ({page}) => {
  await page.route('**/api/opportunities', r => r.fulfill({json: {opportunities: []}}));
  await page.emulateMedia({reducedMotion: 'reduce'});
  await page.clock.install({time: new Date('2035-12-03T04:00:00Z')});
  await page.route('**/api/events', r => r.fulfill({json: {events}}));
});

test('calendar follows Manila day groups, jumps without filtering, and crosses the year', async ({page}) => {
  await page.setViewportSize({width: 1440, height: 900});
  await page.goto(route);
  const calendar = page.getByRole('complementary', {name: 'Event calendar'});
  await expect(calendar.locator('.has-events')).toHaveCount(1);
  await expect(calendar.getByRole('button', {name: /December 6, 2035, 2 events/})).toBeVisible();
  await expect(calendar.getByRole('button', {name: 'Previous month'})).toBeDisabled();
  await calendar.locator('.has-events').click();
  await expect(page.locator('#event-day-2035-12-06')).toBeFocused();
  await expect(page.locator('.explore-select')).toHaveCount(3);
  await calendar.getByRole('button', {name: 'Next month'}).click();
  await expect(calendar.getByRole('heading')).toHaveText('January 2036');
  await expect(calendar.getByRole('button', {name: 'Next month'})).toBeDisabled();
  await calendar.locator('.has-events').click();
  await expect(page.locator('#event-day-2036-01-02')).toBeFocused();
  await page.getByRole('link', {name: 'New year', exact: true}).click();
  await expect(calendar).toBeHidden();
  await page.getByRole('button', {name: 'Back', exact: true}).click();
  await expect(calendar.getByRole('heading')).toHaveText('January 2036');
});

test.describe('relative date headings', () => {
  test.use({timezoneId: 'America/Los_Angeles'});

  test('Today and Tomorrow follow Manila midnight across the year', async ({page}) => {
    await page.clock.setSystemTime(new Date('2035-12-31T15:59:00Z'));
    await page.route('**/api/events', r => r.fulfill({json: {events: [
      event('Year end', '2035-12-31'),
      event('New year', '2035-12-31T16:00:00Z'),
      event('Following day', '2036-01-02'),
    ]}}));
    await page.goto(route);
    const today = page.locator('#event-day-2035-12-31');
    const newYear = page.locator('#event-day-2036-01-01');
    const followingDay = page.locator('#event-day-2036-01-02');
    await expect(today.locator('strong')).toHaveText('Today');
    await expect(newYear.locator('strong')).toHaveText('Tomorrow');
    await expect(newYear.locator('time')).toHaveAttribute('datetime', '2036-01-01');
    await expect(newYear.locator('time')).toHaveAttribute('aria-label', /Tomorrow, .*2036/);
    await expect(followingDay.locator('strong')).not.toHaveText(/Today|Tomorrow/);
    const calendar = page.getByRole('complementary', {name: 'Event calendar'});
    await calendar.getByRole('button', {name: 'Next month'}).click();

    await page.clock.fastForward(60_001);
    await expect(newYear.locator('strong')).toHaveText('Today');
    await expect(followingDay.locator('strong')).toHaveText('Tomorrow');
    await expect(newYear.locator('time')).toHaveAttribute('aria-label', /Today, .*2036/);

    await calendar.getByRole('button', {name: /January 1, 2036, 1 event/}).click();
    await expect(newYear).toBeFocused();
  });
});

test('phone calendar starts collapsed and expands without overflow', async ({page}) => {
  await page.setViewportSize({width: 320, height: 844});
  await page.goto(route);
  const calendar = page.locator('.listing-calendar');
  await expect(calendar.locator('details')).not.toHaveAttribute('open');
  await calendar.locator('summary').click();
  await expect(calendar.locator('.has-events')).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await page.setViewportSize({width: 1440, height: 900});
  await expect(calendar.locator('.has-events')).toBeVisible();
});

test('empty calendar has no highlighted dates or enabled month navigation', async ({page}) => {
  await page.setViewportSize({width: 1440, height: 900});
  await page.route('**/api/events', r => r.fulfill({json: {events: []}}));
  await page.goto(route);
  const calendar = page.locator('.listing-calendar');
  await expect(calendar).toContainText('No upcoming events listed this month.');
  await expect(calendar.locator('.has-events')).toHaveCount(0);
  await expect(calendar.getByRole('button', {name: 'Next month'})).toBeDisabled();
  await expect(calendar.getByRole('button', {name: 'Previous month'})).toBeDisabled();
});

for (const width of [1440, 390, 320]) test(`adopted navigation and sections at ${width}px`, async ({page}) => {
  await page.setViewportSize({width, height: 900});
  await page.route('**/api/opportunities', r => r.fulfill({json: {opportunities: []}}));
  await page.route('**/api/public-sources', r => r.fulfill({json: {communities: [], platforms: []}}));
  await page.goto(route);
  await expect(page.locator('.explore-select')).toHaveCount(3);
  await expect(page.locator('.warm-toolbar,.warm-interest-rail,.warm-timezone,.warm-introduction p')).toHaveCount(0);
  const nav = page.getByRole('navigation', {name: 'Main navigation'});
  if (width <= 600) {
    await expect(nav.getByRole('link')).toHaveText(['Sign in']);
    await page.goto('/#courses');
    await expect(page.locator('#global-opportunities-title')).toBeInViewport();
    await page.goto('/?view=sources');
    await expect(page.locator('.source-page')).toBeVisible();
    await page.locator('.source-page').getByRole('button', {name: 'Back to events', exact: true}).first().click();
    await expect(page.getByRole('searchbox', {name: 'Search events'})).toBeFocused();
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    return;
  }
  await expect(nav.getByRole('link')).toHaveText(['Events', 'Courses', 'Sources', 'Sign in']);
  for (const [name, href] of [['Events', '/#events'], ['Courses', '/#courses'], ['Sources', '/?view=sources'], ['Sign in', route === '/' ? '/?view=account' : '/?owner=sign-in']]) {
    await expect(nav.getByRole('link', {name, exact: true})).toHaveAttribute('href', href);
  }
  await expect(nav.getByRole('link', {name: 'Sources', exact: true})).toHaveCSS('text-decoration-line', 'none');
  if (route === '/') {
    await expect(page.locator('.warm-prototype-note')).toHaveCount(0);
    await expect(page.getByRole('link', {name: 'CommunIT', exact: true}).first()).toHaveAttribute('href', '/');
    await expect(nav.getByRole('link', {name: 'Courses', exact: true})).toHaveAttribute('href', '/#courses');
  }
  await nav.getByRole('link', {name: 'Courses', exact: true}).click();
  await expect(page).toHaveURL(/\/#courses$/);
  await expect(page.locator('#global-opportunities-title')).toBeInViewport();
  await nav.getByRole('link', {name: 'Events', exact: true}).click();
  await expect(page).toHaveURL(/\/#events$/);
  await expect(page.locator('#warm-board-title')).toBeInViewport();
  // Keep the sticky-header activation at the current scroll position.
  await nav.getByRole('link', {name: 'Sources', exact: true}).evaluate(link => link.focus({preventScroll: true}));
  const y = await page.evaluate(() => scrollY);
  await page.keyboard.press('Enter');
  await expect(page.locator('.source-page')).toBeVisible();
  await page.locator('.source-page').getByRole('button', {name: 'Back to events', exact: true}).first().click();
  await expect(nav.getByRole('link', {name: 'Sources', exact: true})).toBeFocused();
  expect(Math.abs(await page.evaluate(() => scrollY) - y)).toBeLessThan(3);
  await page.getByRole('link', {name: 'Same day', exact: true}).click();
  await nav.getByRole('link', {name: 'Courses', exact: true}).click();
  await expect(page).not.toHaveURL(/event=/);
  await expect(page.locator('#global-opportunities-title')).toBeInViewport();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});

test('new and legacy section links land below the navbar after saved events load', async ({page}) => {
  await page.route('**/api/events', async response => {
    await new Promise(resolve => setTimeout(resolve, 200));
    await response.fulfill({json: {events}});
  });
  for (const [hash, heading] of [['events', '#warm-board-title'], ['courses', '#global-opportunities-title'], ['warm-board-title', '#warm-board-title'], ['global-opportunities', '#global-opportunities-title']]) {
    await page.goto(`/#${hash}`);
    await expect(page.locator('.explore-select')).toHaveCount(3);
    await expect(page.locator(heading)).toBeInViewport();
    await expect.poll(async () => (await page.locator(heading).boundingBox())!.y).toBeGreaterThanOrEqual(56);
    await expect(page.locator('.brand-loading')).toHaveCount(0);
  }
});

test('logo always returns home and owner navigation clears the owner page', async ({page}) => {
  await page.route('**/api/public-sources', r => r.fulfill({json: {communities: [], platforms: []}}));
  for (const start of ['/?view=sources', '/?event=Same%20day', '/?owner=sign-in']) {
    await page.goto(start);
    await page.getByRole('link', {name: 'CommunIT', exact: true}).first().click();
    await expect(page).toHaveURL(/\/$/);
    await expect(page.locator('.warm-hero')).toBeInViewport();
  }
  await page.goto('/?owner=sign-in');
  await page.getByRole('navigation', {name: 'Main navigation'}).getByRole('link', {name: 'Courses', exact: true}).click();
  await expect(page).toHaveURL(/\/#courses$/);
  await expect(page.locator('#global-opportunities-title')).toBeInViewport();
  await expect(page.locator('.owner-page')).toHaveCount(0);
});
