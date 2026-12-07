import {test, expect, type Page} from './beta-fixtures';

const events = Array.from({length: 8}, (_, index) => ({
  id: `section-${index}`, name: `Community meetup ${index + 1}`, organizer: 'Community builders',
  geography: 'PH', region: 'NCR', section: 'upcoming', status: 'scheduled',
  start: {value: '2035-12-06T02:00:00Z', precision: 'datetime', timezone: 'UTC'},
  end: null, deadline: null, registration_status: 'unknown', notices: [], announcements: [],
  topics: ['community'], format: 'online', announcement_url: 'https://example.org/meetup',
}));

test.beforeEach(async ({context}) => {
  await context.route('**/api/events', route => route.fulfill({json: {events}}));
  await context.route('**/api/opportunities', route => route.fulfill({json: {opportunities: []}}));
  await context.route('**/api/public-sources', route => route.fulfill({json: {communities: [], platforms: []}}));
});

async function arrived(page: Page, hash: string) {
  await expect(page).toHaveURL(`/${hash}`);
  await expect(page.locator(hash)).toBeFocused();
  await expect(page.locator(hash)).toBeInViewport();
  await expect(page.locator('.brand-loading')).toHaveCount(0);
}

for (const hash of ['#courses', '#events', '#warm-board-title', '#global-opportunities']) {
  test(`a fresh ${hash} waits for the opening and every hero typing step`, async ({page}) => {
    await page.goto(`/${hash}`);
    await expect(page.locator('.brand-loading')).toBeVisible();
    await expect(page.locator('.warm-type-text')).toHaveText('');
    expect(await page.evaluate(() => scrollY)).toBe(0);
    await expect(page.locator('.brand-loading')).toHaveCount(0);
    await expect(page.locator('#warm-hero-title')).toHaveAttribute('data-typing-phase', 'typing');
    await page.waitForTimeout(900);
    expect(await page.evaluate(() => scrollY)).toBe(0);
    await expect(page.locator('#warm-hero-title')).toHaveAttribute('data-typing-phase', 'complete', {timeout: 7000});
    await arrived(page, hash);
    await page.reload();
    await arrived(page, hash);
  });
}

for (const width of [1440, 820, 390, 320]) {
  test(`Sources and account navigation goes straight to sections without reloading at ${width}px`, async ({page}) => {
    await page.setViewportSize({width, height: 900});
    await page.goto('/?view=sources');
    await expect(page.getByRole('heading', {name: 'Sources & method'})).toBeVisible();
    const documentId = await page.evaluate(() => {
      const id = Math.random();
      (window as unknown as {sectionDocumentId: number}).sectionDocumentId = id;
      return id;
    });
    for (const source of ['Sources', 'Sign in', 'My account']) {
      if (source === 'My account') {
        await page.route('**/api/account/session', route => route.fulfill({json: {
          enabled: true, configured: true, authenticated: true, user: {id: 'test', name: 'Test member', email: 'member@example.com'},
          csrf_token: 'fixture-only', saved_event_ids: [], preferences: {weekly_digest: false, include_learning: false}, email_delivery_available: false, email_confirmed: false,
        }}));
        await page.route('**/api/account/saved', route => route.fulfill({json: {events: [], unavailable_count: 0}}));
        await page.evaluate(() => window.dispatchEvent(new Event('focus')));
        await expect(page.getByRole('link', {name: 'My account', exact: true}).filter({visible: true})).toBeVisible();
      }
      for (const name of ['Courses', 'Events']) {
        if (source !== 'Sources' || name !== 'Courses') await page.getByRole('link', {name: source, exact: true}).filter({visible: true}).click();
        await page.evaluate(() => {
          const frames: number[] = [];
          (window as unknown as {sectionFrames: number[]}).sectionFrames = frames;
          let count = 0;
          const sample = () => {
            if (location.hash === '#courses' || location.hash === '#events') frames.push(scrollY);
            if (++count < 12) requestAnimationFrame(sample);
          };
          requestAnimationFrame(sample);
        });
        await page.getByRole('link', {name, exact: true}).filter({visible: true}).click();
        await arrived(page, `#${name.toLowerCase()}`);
        expect(await page.evaluate(() => (window as unknown as {sectionDocumentId: number}).sectionDocumentId)).toBe(documentId);
        await page.waitForTimeout(220);
        expect(await page.evaluate(() => (window as unknown as {sectionFrames: number[]}).sectionFrames.every(y => y > 0))).toBe(true);
        expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
      }
    }
    await page.reload();
    await arrived(page, '#events');
  });
}

test('section navigation preserves browser history and the original event return', async ({page}) => {
  await page.emulateMedia({reducedMotion: 'reduce'});
  await page.goto('/#courses');
  await arrived(page, '#courses');
  await page.getByRole('link', {name: 'Sources', exact: true}).click();
  await page.getByRole('link', {name: 'Events', exact: true}).filter({visible: true}).click();
  await arrived(page, '#events');
  await page.goBack();
  await expect(page.getByRole('heading', {name: 'Sources & method'})).toBeFocused();
  await page.goForward();
  await arrived(page, '#events');
  const card = page.locator('#notice-section-4');
  await card.click();
  await expect(page).toHaveURL(/event=section-4/);
  await page.getByRole('link', {name: 'Courses', exact: true}).click();
  await arrived(page, '#courses');
  await page.goBack();
  await expect(page).toHaveURL(/event=section-4/);
  await page.goForward();
  await arrived(page, '#courses');
  await page.getByRole('link', {name: 'Events', exact: true}).click();
  await card.click();
  await page.getByRole('button', {name: 'Back to events', exact: true}).click();
  await expect(card).toBeFocused();
});

for (const mode of ['reduced', 'forced', 'paused'] as const) {
  test(`${mode} fresh section links use the complete static heading`, async ({page}) => {
    if (mode === 'paused') await page.addInitScript(() => sessionStorage.setItem('communit:poster-motion-paused', 'true'));
    else await page.emulateMedia(mode === 'reduced' ? {reducedMotion: 'reduce'} : {forcedColors: 'active'});
    await page.goto('/#courses');
    await arrived(page, '#courses');
    await expect(page.locator('#warm-hero-title')).toHaveAttribute('data-typing-phase', 'static');
  });
}

test('a later route or manual scroll cancels the deferred section jump', async ({page}) => {
  await page.goto('/#courses');
  await expect(page.locator('.brand-loading')).toHaveCount(0);
  await page.getByRole('link', {name: 'Sources', exact: true}).click();
  await page.waitForTimeout(4500);
  await expect(page).toHaveURL('/?view=sources');
  await expect(page.getByRole('heading', {name: 'Sources & method'})).toBeFocused();
  await page.evaluate(() => sessionStorage.removeItem('communit:brand-opening-seen:v2'));
  await page.goto('/#courses');
  await expect(page.locator('.brand-loading')).toHaveCount(0);
  await page.mouse.wheel(0, 150);
  await page.waitForTimeout(4500);
  expect(await page.evaluate(() => scrollY)).toBeLessThan(500);
});

test('slow or failed events settle before the destination, without stealing focus later', async ({page}) => {
  await page.emulateMedia({reducedMotion: 'reduce'});
  let release!: () => void;
  const gate = new Promise<void>(resolve => {release = resolve;});
  await page.route('**/api/events', async route => {await gate; await route.fulfill({status: 503, json: {message: 'Unavailable'}});});
  await page.goto('/#courses');
  await expect(page.locator('.brand-loading')).toBeVisible();
  release();
  await arrived(page, '#courses');
  await expect(page.locator('#courses')).toContainText('Learning & certification');
});

test('same-session navigation reaches the loading section immediately and respects later interaction', async ({page}) => {
  let release!: () => void;
  const gate = new Promise<void>(resolve => {release = resolve;});
  await page.route('**/api/events', async route => {await gate; await route.fulfill({json: {events}});});
  await page.goto('/?view=sources');
  await page.getByRole('link', {name: 'Courses', exact: true}).filter({visible: true}).click();
  await arrived(page, '#courses');
  await page.getByRole('link', {name: 'Sources', exact: true}).click();
  release();
  await expect(page.locator('#notice-section-7')).toBeAttached();
  await expect(page.getByRole('heading', {name: 'Sources & method'})).toBeFocused();
  expect(await page.evaluate(() => scrollY)).toBe(0);
});

test('Back during the introduction preserves both history entries', async ({page}) => {
  await page.goto('/?view=sources');
  await page.goto('/#courses');
  await expect(page.locator('.brand-loading')).toHaveCount(0);
  await page.goBack();
  await expect(page).toHaveURL('/?view=sources');
  await page.goForward();
  await arrived(page, '#courses');
});

test('opening a section in a new tab keeps native navigation and a fresh introduction', async ({page, context}) => {
  await page.goto('/');
  await expect(page.locator('.brand-loading')).toHaveCount(0);
  const opened = context.waitForEvent('page');
  await page.getByRole('link', {name: 'Courses', exact: true}).click({modifiers: ['ControlOrMeta']});
  const newTab = await opened;
  await newTab.waitForLoadState('domcontentloaded');
  await expect(newTab.locator('.brand-loading')).toBeVisible();
  await expect(newTab.locator('#warm-hero-title')).toHaveAttribute('data-typing-phase', 'complete', {timeout: 12000});
  await arrived(newTab, '#courses');
});
