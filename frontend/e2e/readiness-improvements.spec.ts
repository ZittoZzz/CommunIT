import {test, expect, type Page} from './beta-fixtures';
const event = {id: 'readiness-event', name: 'A workshop for the community', organizer: 'Community builders',
  geography: 'PH', region: 'NCR', status: 'scheduled', section: 'upcoming',
  start: {value: '2035-12-14T02:00:00Z', precision: 'datetime', timezone: 'UTC'},
  end: null, deadline: null, registration_status: 'unknown', notices: [], announcements: [], topics: ['cloud'],
  format: 'online', announcement_url: 'https://example.org/workshop', description: 'Bring your curiosity and a laptop.',
  verification: {last_event_page_checked_at: '2035-12-03T04:00:00Z'}};
async function setup(page: Page) {
  await page.emulateMedia({reducedMotion: 'reduce'});
  await page.route('**/api/events', route => route.fulfill({json: {events: [event]}}));
  await page.route('**/api/opportunities', route => route.fulfill({json: {opportunities: []}}));
  await page.route('**/api/account/event-submissions/config', route => route.fulfill({json: {enabled: true, captcha_required: false, csrf_token: 'fixture'}}));
}

for (const width of [1440, 390]) test(`cold and cached direct readings initialize the same paper at ${width}px`, async ({page}) => {
  await setup(page); await page.setViewportSize({width, height: 900});
  await page.goto('/?event=readiness-event');
  const surface = async () => page.locator('.event-reading-paper').evaluate(el => {
    const rect = el.getBoundingClientRect(); const style = getComputedStyle(el);
    return {height: rect.height, top: rect.top, paperTop: style.getPropertyValue('--event-paper-top'),
      hold: getComputedStyle(document.querySelector('.event-color-backdrop')!).getPropertyValue('--event-gradient-hold')};
  });
  await expect(page.locator('#paper-title')).toHaveText(event.name);
  await page.evaluate(() => document.fonts.ready);
  await expect.poll(async () => (await surface()).height).toBeGreaterThan(0);
  const cold = await surface();
  await page.reload();
  await expect(page.locator('#paper-title')).toHaveText(event.name);
  await page.evaluate(() => document.fonts.ready);
  await expect.poll(surface).toEqual(cold);
  await page.getByRole('button', {name: 'Back to events', exact: true}).click();
  await page.getByRole('link', {name: event.name, exact: true}).click();
  await expect.poll(surface).toEqual(cold);
});

test('event titles support native tabs and keyboard navigation with exact return position', async ({page, context}) => {
  await setup(page);
  // New tabs share fixture routes and cannot contact a running API.
  await context.route('**/api/events', route => route.fulfill({json: {events: [event]}}));
  await context.route('**/api/opportunities', route => route.fulfill({json: {opportunities: []}}));
  await page.goto('/#events');
  const link = page.getByRole('link', {name: event.name, exact: true});
  await expect(link).toHaveAttribute('href', '/?event=readiness-event');
  await expect(link).not.toHaveAttribute('aria-pressed');
  await link.scrollIntoViewIfNeeded(); await link.focus();
  const scroll = await page.evaluate(() => scrollY);
  for (const click of [{button: 'middle' as const}, {modifiers: ['Control' as const]}]) {
    const opened = context.waitForEvent('page');
    await link.click(click); const tab = await opened;
    await expect(tab).toHaveURL(/event=readiness-event/); await tab.close();
    await expect(page).toHaveURL('/#events');
  }
  await link.focus(); await page.keyboard.press('Enter');
  await expect(page.locator('#paper-title')).toBeFocused();
  await page.goBack(); await expect(link).toBeFocused();
  expect(await page.evaluate(() => scrollY)).toBe(scroll);
});

test('Manila date bounds include the final day, clamp leap years and refresh without losing drafts', async ({page}) => {
  await setup(page); await page.clock.install({time: new Date('2028-02-29T15:58:00Z')});
  await page.clock.pauseAt(new Date('2028-02-29T15:59:59Z'));
  await page.goto('/?view=submit-event');
  const date = page.getByLabel('Event date', {exact: true});
  await expect(date).toHaveAttribute('min', '2028-02-29');
  await expect(date).toHaveAttribute('max', '2029-02-28');
  await expect(page.locator('#submission-date-range')).toContainText('inclusive');
  await page.getByLabel('Event name', {exact: true}).fill('Retained draft');
  await date.fill('2029-02-28');
  expect(await date.evaluate((input: HTMLInputElement) => input.validity.rangeOverflow)).toBe(false);
  await page.clock.fastForward(1500);
  await expect(date).toHaveAttribute('min', '2028-03-01');
  await expect(date).toHaveAttribute('max', '2029-03-01');
  await expect(page.getByLabel('Event name', {exact: true})).toHaveValue('Retained draft');
  await expect(date).toHaveValue('2029-02-28');
});

for (const available of [false, true]) test(`account benefits describe email availability (${available})`, async ({page}) => {
  await setup(page);
  await page.route('**/api/account/session', route => route.fulfill({json: {enabled: true, configured: true,
    authenticated: false, preferences: {weekly_digest: false, include_learning: false},
    email_delivery_available: available, email_confirmed: false}}));
  await page.goto('/?view=account');
  await expect(page.getByText('Optional weekly emails', {exact: true})).toBeVisible();
  await expect(page.getByText(/Weekly email delivery isn’t available yet/)).toHaveCount(available ? 0 : 1);
  if (available) await expect(page.getByText(/Confirm your email before delivery begins/)).toBeVisible();
});
