import {test, expect, type Page} from './beta-fixtures';

const anonymous = {enabled: true, configured: true, authenticated: false, preferences: {weekly_digest: false, include_learning: false}, email_delivery_available: false, email_confirmed: false};
const member = {...anonymous, authenticated: true, csrf_token: 'fixture-csrf', user: {id: 'fixture-member', name: 'Fixture member', email: 'fixture@example.invalid', username: ''}};
const submission = {id: 'a'.repeat(32), event_name: 'Community cloud workshop', event_start: '2027-02-04T14:30:00+08:00', event_link: 'https://example.org/community-workshop', status: 'pending', created_at: '2026-12-06T04:00:00Z', reviewed_at: null};
const report = {days: 7, timezone: 'Asia/Manila', tracking_enabled: false, totals: {visitors: 0, visits: 0, pageviews: 0, event_opens: 0, registration_clicks: 0, course_clicks: 0}, daily: [], events: [], courses: [], referrers: [], devices: [], actions: []};

async function publicFixture(page: Page) {
  await page.emulateMedia({reducedMotion: 'reduce'});
  await page.route('**/api/events', route => route.fulfill({json: {events: []}}));
  await page.route('**/api/opportunities', route => route.fulfill({json: {opportunities: []}}));
}
async function ownerFixture(page: Page) {
  await publicFixture(page);
  await page.route('**/api/owner/session', route => route.fulfill({json: {configured: true, authenticated: true, csrf_token: 'fixture-csrf'}}));
  await page.route('**/api/owner/analytics?*', route => route.fulfill({json: report}));
  await page.route('**/api/owner/submissions?*', route => route.fulfill({json: {submissions: [submission], next_cursor: null}}));
}

test('account outage describes a retryable failure and recovers without claiming sign-in is unconfigured', async ({page}) => {
  await publicFixture(page);
  let available = false;
  await page.route('**/api/account/session', route => route.fulfill(available ? {json: anonymous} : {status: 503, json: {}}));
  await page.goto('/?view=account');
  await expect(page.getByRole('alert')).toContainText('Account access couldn’t be loaded. Please try again.');
  await expect(page.getByText('Sign-in isn’t available on this site yet.', {exact: false})).toHaveCount(0);
  await expect(page.getByRole('button', {name: 'Sign in with Google', exact: true})).toBeDisabled();
  available = true;
  await page.getByRole('button', {name: 'Try again', exact: true}).click();
  await expect(page.getByRole('alert')).toHaveCount(0);
  await expect(page.getByRole('button', {name: 'Sign in with Google', exact: true})).toBeEnabled();
  await expect(page.getByRole('button', {name: 'Sign in with Google', exact: true})).toBeFocused();
  await expect(page.getByText('Sign-in isn’t available on this site yet.', {exact: false})).toHaveCount(0);
});

test('a confirmed unconfigured account retains its accurate availability message', async ({page}) => {
  await publicFixture(page);
  await page.route('**/api/account/session', route => route.fulfill({json: {...anonymous, configured: false}}));
  await page.goto('/?view=account');
  await expect(page.getByText('Sign-in isn’t available on this site yet.', {exact: false})).toBeVisible();
  await expect(page.getByRole('alert')).toHaveCount(0);
  await expect(page.getByRole('button', {name: 'Try again', exact: true})).toHaveCount(0);
  await expect(page.getByRole('button', {name: 'Sign in with Google', exact: true})).toBeDisabled();
});

test('Reject requires confirmation, restores focus on cancellation and commits only once', async ({page}) => {
  await ownerFixture(page);
  const writes: unknown[] = [];
  let finish!: () => void;
  const response = new Promise<void>(resolve => {finish = resolve;});
  await page.route('**/api/owner/submissions/*/review', async route => {
    expect(route.request().method()).toBe('POST');
    expect(route.request().headers()['x-csrf-token']).toBe('fixture-csrf');
    writes.push(route.request().postDataJSON());
    await response;
    await route.fulfill({json: {status: 'rejected'}});
  });
  await page.goto('/?owner=analytics');
  const reject = page.getByRole('button', {name: `Reject ${submission.event_name}`, exact: true});
  const dialog = page.getByRole('dialog', {name: 'Reject this submission?'});
  for (const cancel of ['button', 'Escape']) {
    await reject.click();
    await expect(dialog).toContainText('cannot be restored from this screen');
    await expect(dialog.getByRole('button', {name: 'Cancel', exact: true})).toBeFocused();
    expect(writes).toEqual([]);
    if (cancel === 'button') await dialog.getByRole('button', {name: 'Cancel', exact: true}).click();
    else await page.keyboard.press('Escape');
    await expect(dialog).toHaveCount(0);
    await expect(reject).toBeFocused();
    expect(writes).toEqual([]);
  }
  await reject.click();
  await dialog.getByRole('button', {name: 'Reject submission', exact: true}).click();
  await expect(dialog.getByRole('button', {name: 'Saving…', exact: true})).toBeDisabled();
  await expect(dialog.getByRole('button', {name: 'Cancel', exact: true})).toBeDisabled();
  await page.keyboard.press('Enter');
  await page.keyboard.press('Escape');
  await expect(dialog).toBeVisible();
  expect(writes).toEqual([{decision: 'rejected'}]);
  finish();
  await expect(dialog).toHaveCount(0);
  await expect(page.getByText('Submission rejected.', {exact: true})).toBeVisible();
  await expect(page.getByRole('button', {name: 'Refresh submissions', exact: true})).toBeFocused();
  expect(writes).toEqual([{decision: 'rejected'}]);
});

test('Reject errors remain cancellable and an expired owner session removes the dialog', async ({page}) => {
  await ownerFixture(page);
  let status = 503;
  await page.route('**/api/owner/submissions/*/review', route => route.fulfill({status, json: {}}));
  await page.goto('/?owner=analytics');
  const reject = page.getByRole('button', {name: `Reject ${submission.event_name}`, exact: true});
  const dialog = page.getByRole('dialog', {name: 'Reject this submission?'});
  await reject.click();
  await dialog.getByRole('button', {name: 'Reject submission', exact: true}).click();
  await expect(dialog.getByRole('alert')).toContainText('The review could not be confirmed.');
  await dialog.getByRole('button', {name: 'Cancel', exact: true}).click();
  await expect(reject).toBeFocused();
  status = 403;
  await reject.click();
  await dialog.getByRole('button', {name: 'Reject submission', exact: true}).click();
  await expect(dialog).toHaveCount(0);
  await expect(page.getByRole('heading', {name: 'Your CommunIT account', exact: true})).toBeVisible();
});

for (const width of [320, 390]) for (const mode of ['quiet', 'typing'] as const) {
  test(`hero copy fits at 200% text with text spacing at ${width}px in ${mode} mode`, async ({page}, testInfo) => {
    await publicFixture(page);
    await page.setViewportSize({width, height: 1000});
    if (mode === 'typing') await page.emulateMedia({reducedMotion: 'no-preference'});
    await page.goto('/');
    await expect(page.locator('#warm-hero-title')).toHaveAttribute('data-typing-phase', mode === 'quiet' ? 'static' : 'complete', {timeout: 12000});
    await expect(page.locator('.brand-loading')).toBeHidden({timeout: 12000});
    await page.evaluate(async () => {
      await document.fonts.ready;
      const sizes = Array.from(document.querySelectorAll<HTMLElement>('body *'), element => ({element, size: parseFloat(getComputedStyle(element).fontSize)}));
      for (const {element, size} of sizes) element.style.setProperty('font-size', `${size * 2}px`, 'important');
    });
    await page.addStyleTag({content: '* {line-height:1.5!important;letter-spacing:.12em!important;word-spacing:.16em!important} p {margin-block-end:2em!important}'});
    const geometry = await page.locator('.warm-hero').evaluate(hero => {
      const bounds = hero.getBoundingClientRect();
      const copy = hero.querySelector('.warm-hero-copy')!.getBoundingClientRect();
      const heading = hero.querySelector('.warm-type-text')!.getBoundingClientRect();
      const paragraph = hero.querySelector('.warm-hero-copy > p')!.getBoundingClientRect();
      const clipped: string[] = [];
      for (const selector of ['.warm-type-text', '.warm-hero-copy > p', '.warm-magnetic-surface']) {
        const element = hero.querySelector(selector)!;
        const walker = document.createTreeWalker(element, NodeFilter.SHOW_TEXT);
        let node: Node | null;
        while ((node = walker.nextNode())) {
          const range = document.createRange(); range.selectNodeContents(node);
          for (const rect of range.getClientRects()) if (rect.width && (rect.left < bounds.left - 1 || rect.right > bounds.right + 1)) clipped.push(`${selector}: ${node.textContent}`);
        }
      }
      return {clipped, copyWidth: copy.width, heroWidth: bounds.width, headingBottom: heading.bottom, paragraphTop: paragraph.top, overflow: document.documentElement.scrollWidth > innerWidth};
    });
    expect(geometry.clipped).toEqual([]);
    expect(geometry.copyWidth).toBeLessThanOrEqual(geometry.heroWidth);
    expect(geometry.headingBottom).toBeLessThanOrEqual(geometry.paragraphTop);
    expect(geometry.overflow).toBe(false);
    await page.screenshot({path: testInfo.outputPath('hero-enlarged.png'), fullPage: true});
    await page.getByRole('button', {name: 'Browse events', exact: true}).click();
    await expect(page.locator('#warm-board-title')).toBeFocused();
  });
}

for (const width of [320, 390]) test(`saved listing metadata fits 200% text with and without spacing at ${width}px`, async ({page}) => {
  await publicFixture(page);
  await page.setViewportSize({width, height: 1000});
  // Preserve the saved rows' problematic location/topic words independently of
  // their eventual expiry. The complete saved-data capture covers all ten rows.
  const start = new Date(Date.now() + 30 * 86400000).toISOString().slice(0, 10);
  await page.route('**/api/events', route => route.fulfill({json: {events: [{
    id: 'saved-metadata-regression', name: 'Digital Frontiers 2026', organizer: 'ICT Davao',
    geography: 'PH', region: 'Mandaluyong', format: 'in_person', topics: ['cybersecurity'],
    section: 'upcoming', status: 'scheduled', start: {value: start, precision: 'date'},
    end: null, deadline: null, notices: [], announcements: [], registration_status: 'unknown',
    announcement_url: 'https://example.org/saved-metadata',
  }]}}));
  await page.goto('/');
  const metadata = page.locator('.explore-card-meta');
  await expect(metadata.locator('.explore-location')).toHaveText('Mandaluyong');
  await expect(metadata.locator('.explore-topic')).toHaveText('Cybersecurity');
  await expect(page.locator('.brand-loading')).toBeHidden({timeout: 12000});
  await page.evaluate(async () => {
    await document.fonts.ready;
    const sizes = Array.from(document.querySelectorAll<HTMLElement>('body *'), element => ({element, size: parseFloat(getComputedStyle(element).fontSize)}));
    for (const {element, size} of sizes) element.style.setProperty('font-size', `${size * 2}px`, 'important');
  });
  for (const spacing of [false, true]) {
    if (spacing) await page.addStyleTag({content: '* {line-height:1.5!important;letter-spacing:.12em!important;word-spacing:.16em!important} p {margin-block-end:2em!important}'});
    const geometry = await metadata.evaluate(element => {
      const bounds = element.getBoundingClientRect();
      const clipped: string[] = [];
      const walker = document.createTreeWalker(element, NodeFilter.SHOW_TEXT);
      let node: Node | null;
      while ((node = walker.nextNode())) {
        const range = document.createRange(); range.selectNodeContents(node);
        for (const rect of range.getClientRects()) if (rect.width && (rect.left < bounds.left - 1 || rect.right > bounds.right + 1)) clipped.push(node.textContent || '');
      }
      return {clipped, iconWidth: element.querySelector('svg')!.getBoundingClientRect().width, overflow: document.documentElement.scrollWidth > innerWidth};
    });
    expect(geometry.clipped, `spacing=${spacing}`).toEqual([]);
    expect(geometry.iconWidth).toBe(14);
    expect(geometry.overflow, `spacing=${spacing}`).toBe(false);
  }
});

for (const prompt of [false, true]) test(`${prompt ? 'nickname prompt' : 'account username'} has a perceivable unfocused boundary when empty and populated`, async ({page}) => {
  await publicFixture(page);
  await page.route('**/api/account/session', route => route.fulfill({json: {...member, username_setup_pending: prompt}}));
  await page.goto('/?view=account');
  const input = page.getByLabel(prompt ? 'Nickname / username' : 'Username', {exact: true});
  const blurTarget = page.getByRole('button', {name: prompt ? 'Not now' : 'Change', exact: true});
  for (const value of ['', 'Community member']) {
    await input.fill(value);
    await blurTarget.focus();
    const ratios = await input.evaluate(element => {
      const luminance = (color: string) => {
        const rgb = color.match(/[\d.]+/g)!.slice(0, 3).map(Number).map(value => {const unit = value / 255; return unit <= .04045 ? unit / 12.92 : ((unit + .055) / 1.055) ** 2.4;});
        return rgb[0] * .2126 + rgb[1] * .7152 + rgb[2] * .0722;
      };
      const contrast = (a: string, b: string) => {const x = luminance(a), y = luminance(b); return (Math.max(x, y) + .05) / (Math.min(x, y) + .05);};
      const style = getComputedStyle(element);
      let parent = element.parentElement!;
      while (getComputedStyle(parent).backgroundColor === 'rgba(0, 0, 0, 0)') parent = parent.parentElement!;
      return {outside: contrast(style.borderTopColor, getComputedStyle(parent).backgroundColor), inside: contrast(style.borderTopColor, style.backgroundColor)};
    });
    expect(ratios.outside).toBeGreaterThanOrEqual(3);
    expect(ratios.inside).toBeGreaterThanOrEqual(3);
  }
  await input.focus();
  expect(await input.evaluate(element => parseFloat(getComputedStyle(element).outlineWidth))).toBeGreaterThan(0);
  await page.emulateMedia({forcedColors: 'active'});
  expect(await input.evaluate(element => parseFloat(getComputedStyle(element).borderTopWidth))).toBeGreaterThan(0);
});
