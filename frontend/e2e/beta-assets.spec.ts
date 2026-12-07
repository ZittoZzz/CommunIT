import {test, expect} from './beta-fixtures';

const common = {
  benefit: 'Verified learning with separate program conditions.',
  eligibility: 'Read the official eligibility conditions.',
  cost_note: 'Check the official terms.',
  availability_note: 'Account access may be required.',
  deadline_label: 'Check official availability',
  checked_at: '2026-12-04T00:00:00Z',
};
const opportunities = [
  {...common, id: 'isc2', publisher: 'ISC2', title: 'ISC2 existing exam codes',
    url: 'https://www.isc2.org/landing/1mcc', status: 'existing_holders_only', deadline: '2026-12-31'},
  {...common, id: 'tesda', publisher: 'TESDA', title: 'TESDA online learning',
    url: 'https://e-tesda.gov.ph/course/', status: 'self_paced', deadline: null},
  {...common, id: 'ignite', publisher: 'Microsoft', title: 'Ignite online labs',
    url: 'https://techcommunity.microsoft.com/blog/skills-hub-blog/heard-it-at-ignite-let%E2%80%99s-get-into-it-/4494135',
    status: 'limited_access', deadline: null, review_before: '2026-12-19'},
];

for (const width of [1440, 320]) test(`main assets load in the production build at ${width}px`, async ({page}) => {
  const errors: string[] = [];
  page.on('pageerror', error => errors.push(error.message));
  page.on('response', response => {
    if (response.status() >= 400) errors.push(`${response.status()} ${response.url()}`);
  });
  await page.setViewportSize({width, height: 900});
  await page.clock.install({time: new Date('2026-12-04T04:00:00Z')});
  await page.emulateMedia({reducedMotion: 'reduce'});
  await page.route('**/api/events', route => route.fulfill({json: {events: []}}));
  await page.route('**/api/opportunities', route => route.fulfill({json: {opportunities}}));
  await page.route('**/api/public-sources', route => route.fulfill({json: {communities: [], platforms: []}}));
  await page.goto('/');
  await expect(page).toHaveTitle('CommunIT');
  await expect(page.locator('.warm-brand img')).toBeVisible();
  await page.getByRole('link', {name: 'Courses', exact: true}).click();
  const artwork = page.locator('.learning-program-art img');
  await expect(artwork).toHaveCount(3);
  for (const img of await artwork.all()) {
    await img.scrollIntoViewIfNeeded();
    await expect.poll(() => img.evaluate(el => (el as HTMLImageElement).naturalWidth)).toBeGreaterThan(0);
  }
  await page.evaluate(() => document.fonts.ready);
  expect(await page.evaluate(() => document.fonts.check('16px Manrope'))).toBe(true);
  for (const icon of await page.locator('link[rel="icon"]').all()) {
    const response = await page.request.get((await icon.getAttribute('href'))!);
    expect(response.ok()).toBe(true);
    expect(response.headers()['content-type']).toContain('image/png');
  }
  await page.getByRole('link', {name: 'Sources', exact: true}).click();
  const logo = page.locator('.source-brand img');
  await expect(logo).toBeVisible();
  await expect.poll(() => logo.evaluate(el => (el as HTMLImageElement).naturalWidth)).toBeGreaterThan(0);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  expect(errors).toEqual([]);
});

for (const width of [1440, 320]) test(`event details share the painted image fallback at ${width}px`, async ({page}, testInfo) => {
  const events = [
    {id: 'missing-art', image_url: null},
    {id: 'failed-art', image_url: 'https://example.org/broken-art.svg'},
    {id: 'unsafe-art', image_url: 'javascript:alert(1)'},
    {id: 'original-art', image_url: 'https://example.org/original-art.svg'},
  ].map(item => ({...item, name: item.id, organizer: 'Community builders', geography: 'PH',
    region: 'NCR', status: 'scheduled', section: 'upcoming',
    start: {value: '2035-12-01', precision: 'date'}, topics: ['cloud'], format: 'online',
    notices: [], announcements: [], announcement_url: 'https://example.org/event'}));
  await page.setViewportSize({width, height: 900});
  await page.emulateMedia({reducedMotion: 'reduce'});
  await page.route('**/api/events', route => route.fulfill({json: {events}}));
  await page.route('**/api/opportunities', route => route.fulfill({json: {opportunities: []}}));
  await page.route('https://example.org/broken-art.svg', route => route.abort());
  await page.route('https://example.org/original-art.svg', route => route.fulfill({
    contentType: 'image/svg+xml', body: '<svg xmlns="http://www.w3.org/2000/svg" width="240" height="120"><rect width="240" height="120" fill="#2454d3"/></svg>',
  }));
  await page.goto('/#events');
  const card = page.locator('[data-event-id="missing-art"]');
  const painting = await card.locator('.event-image-placeholder img').getAttribute('src');
  await card.getByRole('link', {name: 'missing-art', exact: true}).click();
  await expect(page.locator('.warm-detail .event-image-placeholder img')).toHaveAttribute('src', painting!);
  await page.getByRole('button', {name: 'Back to events', exact: true}).click();
  await expect(page.locator('#notice-missing-art')).toBeFocused();

  for (const id of ['missing-art', 'failed-art', 'unsafe-art']) {
    await page.goto(`/?event=${id}`);
    const cover = page.locator('.warm-detail .cover-large');
    const image = cover.locator('.event-image-placeholder img');
    await expect(image).toBeVisible();
    await expect(image).toHaveAttribute('src', painting!);
    await expect.poll(() => image.evaluate(el => (el as HTMLImageElement).naturalWidth)).toBe(640);
    await expect(image).toHaveCSS('object-fit', 'cover');
    await expect(cover).toHaveAttribute('href', 'https://example.org/event');
    await expect(cover).toHaveAccessibleName(`View ${id} on the organizer’s page (opens in a new tab)`);
    await expect(cover.locator('.cover-caption')).toHaveCount(0);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  }
  await page.screenshot({path: testInfo.outputPath('detail-placeholder.png'), fullPage: true});
  await page.emulateMedia({forcedColors: 'active'});
  await expect(page.locator('.warm-detail .event-image-placeholder img')).toBeHidden();
  await page.emulateMedia({forcedColors: 'none'});
  await page.goto('/?event=original-art');
  const original = page.locator('.warm-detail .cover-large.artwork img');
  await expect.poll(() => original.evaluate(el => (el as HTMLImageElement).naturalWidth)).toBe(240);
  await expect(original).toHaveCSS('object-fit', 'contain');
  await expect(page.locator('.warm-detail .event-image-placeholder')).toHaveCount(0);
});
