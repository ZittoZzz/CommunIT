import {test, expect, type Page} from './beta-fixtures';

const description = `**Build with your community.**\n\n**${'Learn together, share ideas, and meet other builders. '.repeat(12).trimEnd()}**\n\nHere is the complete event programme:\n\n* **Connect** with local organizers.\n* Explore *new projects*.\n\nThe final organizer paragraph stays available.`;
const first = {id: 'disclosure-one', name: 'Community gathering', organizer: 'Local builders', region: 'NCR', format: 'online', geography: 'PH', topics: ['software_development'], status: 'scheduled', section: 'upcoming', start: {value: '2035-12-14', precision: 'date'}, registration_status: 'open', price: {kind: 'free'}, notices: [], announcements: [], announcement_url: 'https://example.org/event', source_credit: 'Saved organizer page', description};
const second = {...first, id: 'disclosure-two', name: 'Another community gathering'};
async function setup(page: Page) {
  await page.emulateMedia({reducedMotion: 'reduce'});
  await page.route('**/api/events', route => route.fulfill({json: {events: [first, second]}}));
  await page.route('**/api/opportunities', route => route.fulfill({json: {opportunities: []}}));
  await page.route('**/api/public-sources', route => route.fulfill({json: {communities: [], platforms: []}}));
}

for (const width of [1440, 390, 320]) test(`See more reveals the full formatted description and evidence at ${width}px`, async ({page}) => {
  await setup(page);
  await page.setViewportSize({width, height: 844});
  if (width === 320) await page.emulateMedia({forcedColors: 'active'});
  await page.goto('/?event=disclosure-one');
  const about = page.locator('#event-description-text');
  const toggle = page.locator('.event-description-toggle');
  const initialHistory = await page.evaluate(() => history.length);
  await expect(toggle).toHaveText('See more');
  await expect(toggle).toHaveAttribute('aria-expanded', 'false');
  const preview = await about.innerText();
  expect(preview.length).toBeLessThanOrEqual(361);
  expect(preview).toMatch(/…$/);
  await expect(about.locator('strong')).toHaveCount(2);
  await expect(about).not.toContainText('**');
  await expect(about).not.toContainText('final organizer paragraph');
  await expect(page.getByRole('complementary', {name: 'About this listing'})).toHaveCount(0);
  await expect(page.getByText('What we found', {exact: true})).toHaveCount(0);
  await toggle.scrollIntoViewIfNeeded();
  expect((await toggle.boundingBox())!.height).toBeGreaterThanOrEqual(44);
  await toggle.focus();
  await page.keyboard.press('Enter');
  await expect(toggle).toBeFocused();
  await expect(toggle).toHaveText('See less');
  await expect(toggle).toHaveAttribute('aria-expanded', 'true');
  await expect(about).toContainText('The final organizer paragraph stays available.');
  await expect(about.locator('li')).toHaveText(['Connect with local organizers.', 'Explore new projects.']);
  await expect(page.getByText('What we found', {exact: true})).toBeVisible();
  await expect(page.getByRole('complementary', {name: 'About this listing'})).toContainText('Saved organizer page');
  await toggle.click();
  await expect(toggle).toBeFocused();
  await expect(toggle).toBeInViewport();
  await expect(toggle).toHaveText('See more');
  await expect(about).toHaveText(preview, {useInnerText: true});
  await expect(page.getByText('What we found', {exact: true})).toHaveCount(0);
  expect(await page.evaluate(() => history.length)).toBe(initialHistory);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});

for (const copy of ['Short **organizer description**.', '', null]) test(`evidence remains reachable with ${copy ? 'short' : copy === null ? 'fallback summary' : 'missing'} description`, async ({page}) => {
  await setup(page);
  await page.route('**/api/events', route => route.fulfill({json: {events: [{...first, description: copy, summary: copy === null ? 'Saved summary.' : null}]}}));
  await page.goto('/?event=disclosure-one');
  await expect(page.getByText('What we found', {exact: true})).toHaveCount(0);
  if (copy) await expect(page.locator('#event-description-text strong')).toHaveText('organizer description');
  if (copy === null) await expect(page.locator('#event-description-text')).toHaveText('Saved summary.');
  await page.getByRole('button', {name: 'See more', exact: true}).click();
  await expect(page.getByText('What we found', {exact: true})).toBeVisible();
});

test('preview cutoffs preserve Unicode and do not leave an empty bullet marker', async ({page}) => {
  await setup(page);
  for (const copy of ['x'.repeat(359) + '🚀 continuing text', 'x'.repeat(358) + '\n- Further organizer details']) {
    await page.route('**/api/events', route => route.fulfill({json: {events: [{...first, description: copy}]}}));
    await page.goto('/?event=disclosure-one');
    const preview = await page.locator('#event-description-text').innerText();
    expect(preview).toMatch(/…$/);
    expect(preview).not.toMatch(/[-*•]…$/);
    expect(preview).not.toMatch(/[\uD800-\uDBFF](?![\uDC00-\uDFFF])/);
    await page.getByRole('button', {name: 'See more', exact: true}).click();
    await expect(page.locator('#event-description-text')).toContainText(copy.includes('🚀') ? '🚀 continuing text' : 'Further organizer details');
    await page.getByRole('button', {name: 'See less', exact: true}).click();
  }
});

for (const reload of [false, true]) test(`expanded event history restores copy, evidence and recommendation position${reload ? ' after reload' : ''}`, async ({page}) => {
  await setup(page);
  await page.setViewportSize({width: 390, height: 844});
  await page.goto('/?event=disclosure-one');
  await page.getByRole('button', {name: 'See more', exact: true}).click();
  const recommendation = page.locator('.event-reading-related a');
  await recommendation.scrollIntoViewIfNeeded();
  const y = await page.evaluate(() => scrollY);
  await recommendation.click();
  await expect(page.locator('#paper-title')).toHaveText(second.name);
  await expect(page.getByRole('button', {name: 'See more', exact: true})).toHaveAttribute('aria-expanded', 'false');
  await recommendation.click();
  await expect(page.locator('#paper-title')).toHaveText(first.name);
  // A new visit to A must not inherit the earlier A history entry's expansion.
  await expect(page.getByRole('button', {name: 'See more', exact: true})).toBeVisible();
  await expect(page.getByText('What we found', {exact: true})).toHaveCount(0);
  if (reload) await page.reload();
  await page.getByRole('button', {name: 'Back', exact: true}).click();
  await expect(page.locator('#paper-title')).toHaveText(second.name);
  await page.getByRole('button', {name: 'Back', exact: true}).click();
  await expect(page.locator('#paper-title')).toHaveText(first.name);
  await expect(page.getByRole('button', {name: 'See less', exact: true})).toHaveAttribute('aria-expanded', 'true');
  await expect(page.getByText('What we found', {exact: true})).toBeVisible();
  await expect(recommendation).toBeFocused();
  expect(Math.abs(await page.evaluate(() => scrollY) - y)).toBeLessThan(3);
  if (reload) {
    await page.reload();
    await expect(page.getByRole('button', {name: 'See less', exact: true})).toBeVisible();
    await expect(page.getByText('What we found', {exact: true})).toBeVisible();
  }
});

for (const interrupt of [false, true]) test(`delayed return artwork ${interrupt ? 'respects subsequent user scrolling' : 'restores the expanded event position after reload'}`, async ({page}) => {
  await setup(page);
  await page.setViewportSize({width: 390, height: 900});
  const firstPoster = 'https://example.org/disclosure-portrait.svg';
  const secondPoster = 'https://example.org/disclosure-landscape.svg';
  const svg = (width: number, height: number) => `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}"><rect width="100%" height="100%" fill="#2447d6"/></svg>`;
  let delayFirst = false;
  let releaseFirst!: () => void;
  const firstReady = new Promise<void>(resolve => {releaseFirst = resolve;});
  await page.route(firstPoster, async route => {
    if (delayFirst) await firstReady;
    await route.fulfill({contentType: 'image/svg+xml', body: svg(600, 900)});
  });
  await page.route(secondPoster, route => route.fulfill({contentType: 'image/svg+xml', body: svg(900, 450)}));
  await page.route('**/api/events', route => route.fulfill({json: {events: [
    {...first, image_url: firstPoster}, {...second, image_url: secondPoster},
  ]}}));
  try {
    await page.goto('/?event=disclosure-one');
    await expect(page.locator('#paper-title')).toHaveText(first.name);
    await page.evaluate(() => document.fonts.ready);
    await page.locator('.event-reading-poster img').evaluate((img: HTMLImageElement) => img.decode());
    await page.getByRole('button', {name: 'See more', exact: true}).click();
    const recommendation = page.locator('.event-reading-related a');
    await page.evaluate(() => window.scrollTo({top: document.documentElement.scrollHeight, behavior: 'instant'}));
    await expect(recommendation).toBeInViewport();
    const y = await page.evaluate(() => scrollY);
    await recommendation.click();
    await expect(page.locator('#paper-title')).toHaveText(second.name);
    await page.reload();
    await expect(page.locator('#paper-title')).toHaveText(second.name);
    await page.evaluate(() => document.fonts.ready);
    await page.locator('.event-reading-poster img').evaluate((img: HTMLImageElement) => img.decode());
    // The square reserves its complete height even before the image loads.
    delayFirst = true;
    await page.getByRole('button', {name: 'Back', exact: true}).click();
    await expect(page.locator('#paper-title')).toHaveText(first.name);
    await expect(page.getByRole('button', {name: 'See less', exact: true})).toBeVisible();
    await expect(recommendation).toBeFocused();
    await expect.poll(async () => Math.abs(await page.evaluate(() => scrollY) - y)).toBeLessThan(3);
    expect(await page.locator('.event-reading-poster img').evaluate((img: HTMLImageElement) => img.complete)).toBe(false);
    if (interrupt) {
      const clampedY = await page.evaluate(() => scrollY);
      await page.mouse.wheel(0, -200);
      await expect.poll(() => page.evaluate(() => scrollY)).toBeLessThan(clampedY - 100);
    }
    releaseFirst();
    await page.locator('.event-reading-poster img').evaluate((img: HTMLImageElement) => img.decode());
    await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
    if (interrupt) expect(Math.abs(await page.evaluate(() => scrollY) - y)).toBeGreaterThan(80);
    else await expect.poll(async () => Math.abs(await page.evaluate(() => scrollY) - y)).toBeLessThan(3);
    await expect(page.getByRole('button', {name: 'See less', exact: true})).toHaveAttribute('aria-expanded', 'true');
  } finally {
    releaseFirst();
  }
});
