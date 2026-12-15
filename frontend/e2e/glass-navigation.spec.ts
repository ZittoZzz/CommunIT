import {test, expect, type Locator} from './beta-fixtures';

test.beforeEach(async ({page}) => {
  await page.route('**/api/events', route => route.fulfill({json: {events: []}}));
  await page.route('**/api/opportunities', route => route.fulfill({json: {opportunities: []}}));
  await page.route('**/api/public-sources', route => route.fulfill({json: {communities: [], platforms: []}}));
  await page.route('**/api/account/event-submissions/config', route => route.fulfill({json: {enabled: true}}));
});

async function expectHighlightOn(nav: Locator, link: Locator) {
  const highlight = nav.locator('.glass-navigation-highlight');
  await expect(highlight).toHaveCSS('opacity', '1');
  await expect.poll(async () => {
    const [target, plate] = await Promise.all([link.boundingBox(), highlight.boundingBox()]);
    return !!target && !!plate && Math.abs(target.x - plate.x) < 1 && Math.abs(target.width - plate.width) < 1
      && Math.abs(target.y + 4 - plate.y) < 1;
  }).toBe(true);
}

test('hover travels across links and gaps, interrupts cleanly, and preserves reading navigation', async ({page}) => {
  const errors: string[] = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.goto('/?view=submit-event');
  const nav = page.getByRole('navigation', {name: 'Main navigation'}).filter({visible: true});
  const events = nav.getByRole('link', {name: 'Events', exact: true});
  const courses = nav.getByRole('link', {name: 'Courses', exact: true});
  const sources = nav.getByRole('link', {name: 'Sources', exact: true});
  const before = await events.boundingBox();
  await events.hover();
  await expectHighlightOn(nav, events);
  await expect(events.locator('.glass-navigation-label')).toHaveCSS('transform', 'none');
  expect(await events.boundingBox()).toEqual(before);
  const signIn = nav.getByRole('link', {name: 'Sign in', exact: true});
  await signIn.hover();
  await expect.poll(() => signIn.locator('.glass-navigation-label').evaluate(el => {
    const matrix = new DOMMatrix(getComputedStyle(el).transform);
    return Math.abs(matrix.a - 1.08) < .005 && Math.abs(matrix.f + 2) < .05;
  })).toBe(true);
  await courses.hover();
  await sources.hover();
  await courses.hover();
  await expectHighlightOn(nav, courses);
  await expect(courses.locator('.glass-navigation-label')).toHaveCSS('transform', 'none');
  await expect(events.locator('.glass-navigation-label')).toHaveCSS('transform', 'none');
  const courseBox = (await courses.boundingBox())!;
  await page.mouse.move(courseBox.x - 2, courseBox.y + 20);
  await expectHighlightOn(nav, courses);
  await sources.click();
  await expect(page.getByRole('heading', {name: 'Sources & method', exact: true})).toBeVisible();
  await expect(nav.getByRole('link', {name: 'Sources', exact: true})).toHaveAttribute('aria-current', 'page');
  await page.getByRole('button', {name: 'Back to submission', exact: true}).first().click();
  await expect(page.getByRole('heading', {name: 'Submit an event', exact: true})).toBeVisible();
  await expect(nav.getByRole('link', {name: 'Sources', exact: true})).toBeFocused();
  await page.mouse.move(4, 200);
  await page.getByRole('heading', {name: 'Submit an event', exact: true}).focus();
  await expect(nav.locator('.glass-navigation-highlight')).toHaveCSS('opacity', '0');
  expect(errors).toEqual([]);
});

test('keyboard focus remains visible and quiet modes avoid spatial animation', async ({page}) => {
  await page.emulateMedia({reducedMotion: 'reduce'});
  await page.goto('/?view=submit-event');
  const nav = page.getByRole('navigation', {name: 'Main navigation'}).filter({visible: true});
  await page.getByRole('link', {name: 'CommunIT', exact: true}).filter({visible: true}).focus();
  await page.keyboard.press('Tab');
  await expect(nav.getByRole('link', {name: 'Events', exact: true})).toBeFocused();
  await page.keyboard.press('Tab');
  const courses = nav.getByRole('link', {name: 'Courses', exact: true});
  await expect(courses).toBeFocused();
  await expectHighlightOn(nav, courses);
  await expect(courses).toHaveCSS('outline-style', 'solid');
  await courses.hover();
  await expect(courses.locator('.glass-navigation-label')).toHaveCSS('transform', 'none');
  expect(await nav.locator('.glass-navigation-highlight').evaluate(el => el.getAnimations().filter(a => a.playState === 'running').length)).toBe(0);
  const cdp = await page.context().newCDPSession(page);
  await cdp.send('Emulation.setEmulatedMedia', {features: [{name: 'prefers-reduced-transparency', value: 'reduce'}]});
  await expect(page.locator('.source-masthead:visible')).toHaveCSS('backdrop-filter', 'none');
  await expect(page.locator('.source-masthead:visible')).toHaveCSS('background-color', 'rgb(250, 249, 246)');
  await page.emulateMedia({forcedColors: 'active'});
  await expect(nav.locator('.glass-navigation-highlight')).toBeHidden();
  await page.keyboard.press('Tab');
  await expect(nav.getByRole('link', {name: 'Sources', exact: true})).toBeFocused();
});

for (const width of [1440, 820, 390, 320]) test(`shared navbar fits main and reading routes at ${width}px`, async ({page}) => {
  await page.setViewportSize({width, height: 900});
  await page.emulateMedia({reducedMotion: 'reduce'});
  for (const route of ['/#events', '/?view=submit-event', '/?view=sources', '/?owner=sign-in']) {
    await page.goto(route);
    // Anonymous owner links now resolve to account access, replacing the shell.
    if (route === '/?owner=sign-in') await expect(page.getByRole('heading', {name: 'Your CommunIT account', exact: true})).toBeVisible();
    const nav = page.getByRole('navigation', {name: 'Main navigation'}).filter({visible: true});
    await expect(nav.getByRole('link')).toHaveCount(4);
    for (const link of await nav.getByRole('link').all()) {
      const box = (await link.boundingBox())!;
      expect(box.x).toBeGreaterThanOrEqual(0);
      expect(box.x + box.width).toBeLessThanOrEqual(width);
      expect(box.height).toBeGreaterThanOrEqual(44);
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    const header = nav.locator('..');
    if (route === '/#events') {
      const search = header.getByRole('searchbox', {name: 'Search events'});
      await expect(search).toBeVisible();
      const bounds = (await search.boundingBox())!;
      const headerBounds = (await header.boundingBox())!;
      expect(bounds.y + bounds.height).toBeLessThanOrEqual(headerBounds.y + headerBounds.height);
      expect(headerBounds.height).toBeGreaterThanOrEqual(width < 1100 ? 104 : 60);
    } else expect((await header.boundingBox())!.height).toBe(56);
    await expect(header).toHaveCSS('background-color', 'rgba(0, 0, 0, 0)');
    await expect(header).toHaveCSS('box-shadow', 'none');
  }
  // Enlarged navigation text may grow the masthead instead of clipping actions.
  await page.addStyleTag({content: '.glass-navigation .intro-sources-link { font-size: 26px !important; }'});
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  const nav = page.getByRole('navigation', {name: 'Main navigation'});
  const signIn = nav.getByRole('link', {name: 'Sign in', exact: true});
  await signIn.focus();
  await expectHighlightOn(nav, signIn);
});
