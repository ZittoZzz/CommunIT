import {test, expect, type Page} from './beta-fixtures';
import {captchaFixture} from './submission-captcha-fixture';

const rows = [{id: 'a'.repeat(32), event_name: 'Community cloud workshop', event_start: '2027-02-04T14:30:00+08:00', event_link: 'https://example.org/community-workshop', status: 'pending', created_at: '2026-12-04T04:00:00.000000Z', reviewed_at: null}];
const report = {days: 7, timezone: 'Asia/Manila', tracking_enabled: false, totals: {visitors: 0, visits: 0, pageviews: 0, event_opens: 0, registration_clicks: 0, course_clicks: 0}, daily: [], events: [], courses: [], referrers: [], devices: [], actions: []};
async function publicFixture(page: Page) {
  await captchaFixture(page);
  await page.emulateMedia({reducedMotion: 'reduce'});
  await page.route('**/api/events', route => route.fulfill({json: {events: []}}));
  await page.route('**/api/opportunities', route => route.fulfill({json: {opportunities: []}}));
  await page.route('**/api/account/event-submissions/config', route => route.fulfill({json: {enabled: true, captcha_required: true, captcha_site_key: 'fixture-site-key', csrf_token: 'fixture-csrf'}}));
}
async function openForm(page: Page) {
  await page.goto('/');
  await page.getByRole('link', {name: 'Submit Event', exact: true}).click();
  await expect(page).toHaveURL(/\/\?view=submit-event$/);
  await expect(page.getByRole('heading', {name: 'Submit an event', exact: true})).toBeFocused();
}
async function fill(page: Page) {
  await page.getByLabel('Event name', {exact: true}).fill('Community cloud workshop');
  await page.getByLabel('Event date', {exact: true}).fill('2027-02-04');
  await page.getByLabel('Start time', {exact: true}).fill('14:30');
  await page.getByLabel('Event link', {exact: true}).fill('https://example.org/community-workshop');
}
async function ownerFixture(page: Page) {
  await publicFixture(page);
  await page.route('**/api/owner/session', route => route.fulfill({json: {configured: true, authenticated: true, username: 'zittomiguel', csrf_token: 'fixture-csrf'}}));
  await page.route('**/api/owner/analytics?*', route => route.fulfill({json: report}));
}

test('submission invitation closes the listing and opens a page that sends Manila time once', async ({page}) => {
  await publicFixture(page);
  const requests: unknown[] = [];
  await page.route('**/api/account/event-submissions', async route => {
    requests.push(route.request().postDataJSON());
    await route.fulfill({status: 202, json: {status: 'pending'}});
  });
  await page.goto('/');
  await expect(page.locator('#results > #submit-event')).toBeVisible();
  expect(await page.locator('#results').evaluate(node => node.lastElementChild?.id)).toBe('submit-event');
  await expect(page.locator('.explore-day #submit-event')).toHaveCount(0);
  expect(await page.locator('#submit-event').evaluate(node => Boolean(node.compareDocumentPosition(document.querySelector('#global-opportunities')!) & Node.DOCUMENT_POSITION_FOLLOWING))).toBe(true);
  await expect(page.getByLabel('Event name', {exact: true})).toHaveCount(0);
  await expect(page.getByRole('link', {name: 'Submit Event', exact: true})).toHaveAttribute('href', '/?view=submit-event');
  await page.getByRole('link', {name: 'Submit Event', exact: true}).click();
  await expect(page.getByRole('heading', {name: 'Submit an event', exact: true})).toBeFocused();
  await expect(page.locator('.warm-hero')).toBeHidden();
  await expect(page.locator('#submit-event')).toBeHidden();
  await fill(page);
  await page.getByRole('button', {name: 'Complete test CAPTCHA'}).click();
  await page.getByRole('button', {name: 'Submit for approval'}).click();
  await expect(page.getByRole('heading', {name: 'Thanks for sharing.'})).toBeVisible();
  expect(requests).toEqual([{event_name: 'Community cloud workshop', event_start: '2027-02-04T14:30:00+08:00', event_link: 'https://example.org/community-workshop', website: '', captcha_token: expect.stringMatching(/^fixture-captcha-/)}]);
  await expect(page.locator('.submission-success')).toBeFocused();
  await page.getByRole('button', {name: 'Submit another event'}).click();
  await expect(page.getByLabel('Event name', {exact: true})).toHaveValue('');
  await page.getByRole('button', {name: 'Cancel', exact: true}).click();
  await expect(page.getByRole('link', {name: 'Submit Event', exact: true})).toBeFocused();
});

test('magnetic invitation keeps a stationary link and resets for keyboard and interruptions', async ({page}) => {
  await publicFixture(page);
  await page.emulateMedia({reducedMotion: 'no-preference'});
  await page.goto('/#submit-event');
  const link = page.getByRole('link', {name: 'Submit Event', exact: true});
  const surface = link.locator('.submission-magnetic-surface');
  await link.scrollIntoViewIfNeeded();
  const resting = (await link.boundingBox())!;
  const card = page.locator('#submit-event .submission-card-frame');
  const panel = card.locator('.submission-invitation');
  const cardBounds = (await card.boundingBox())!;
  await card.hover({position: {x: 30, y: 10}});
  await expect.poll(() => panel.evaluate(node => new DOMMatrix(getComputedStyle(node).transform).m41)).toBeGreaterThan(7);
  expect(await card.boundingBox()).toEqual(cardBounds);
  const tilt = await panel.evaluate(node => {
    const matrix = new DOMMatrix(getComputedStyle(node).transform);
    return {x: matrix.m23, y: matrix.m13};
  });
  expect(Math.abs(tilt.x)).toBeGreaterThan(.01);
  expect(Math.abs(tilt.y)).toBeGreaterThan(.01);
  expect(Math.abs(tilt.x)).toBeLessThan(.071);
  expect(Math.abs(tilt.y)).toBeLessThan(.071);
  // Approach the fixed resting action area; the panel settles before activation.
  await page.mouse.move(resting.x - 12, resting.y + resting.height / 2);
  await expect.poll(() => panel.evaluate(node => new DOMMatrix(getComputedStyle(node).transform).m41)).toBe(0);
  const movement = () => surface.evaluate(node => {
    const matrix = new DOMMatrix(getComputedStyle(node).transform);
    return {x: matrix.m41, y: matrix.m42};
  });
  const attract = async () => {
    await link.hover({position: {x: resting.width - 4, y: resting.height - 8}});
    await expect.poll(async () => (await movement()).x).toBeGreaterThan(5);
    expect(await link.boundingBox()).toEqual(resting);
    const moved = await movement();
    expect(Math.abs(moved.x)).toBeLessThanOrEqual(8);
    expect(Math.abs(moved.y)).toBeLessThanOrEqual(5);
  };
  await attract();
  await page.mouse.move(resting.x - 24, resting.y);
  await expect.poll(movement).toEqual({x: 0, y: 0});
  for (const interruption of ['scroll', 'resize', 'blur']) {
    await attract();
    await page.evaluate(type => window.dispatchEvent(new Event(type)), interruption);
    await expect.poll(movement).toEqual({x: 0, y: 0});
    await page.mouse.move(resting.x - 24, resting.y);
  }
  await attract();
  await page.keyboard.press('Tab');
  await link.focus();
  await expect(link).toBeFocused();
  await expect.poll(movement).toEqual({x: 0, y: 0});
  await page.mouse.move(resting.x + 4, resting.y + 4);
  expect(await movement()).toEqual({x: 0, y: 0});
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(/\?view=submit-event$/);
  await expect(page.getByRole('heading', {name: 'Submit an event', exact: true})).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(link).toBeFocused();
  expect(await movement()).toEqual({x: 0, y: 0});
});

test('invitation stays still with reduced motion, forced colors and touch', async ({page}) => {
  await publicFixture(page);
  await page.goto('/#submit-event');
  const link = page.getByRole('link', {name: 'Submit Event', exact: true});
  const surface = link.locator('.submission-magnetic-surface');
  for (const mode of ['reduce', 'forced', 'touch']) {
    await page.emulateMedia({reducedMotion: mode === 'reduce' ? 'reduce' : 'no-preference', forcedColors: mode === 'forced' ? 'active' : 'none'});
    await link.scrollIntoViewIfNeeded();
    const box = (await link.boundingBox())!;
    if (mode === 'touch') await link.dispatchEvent('pointermove', {pointerType: 'touch', clientX: box.x + box.width - 4, clientY: box.y + 4, buttons: 0});
    else await link.hover({position: {x: box.width - 4, y: 4}});
    await expect(surface).toHaveCSS('transform', 'none');
    const card = page.locator('#submit-event .submission-card-frame');
    if (mode === 'touch') await card.dispatchEvent('pointermove', {pointerType: 'touch', clientX: 50, clientY: 50, buttons: 0});
    else await card.hover({position: {x: 30, y: 10}});
    await expect(card).not.toHaveAttribute('data-tilting');
    if (mode !== 'touch') await expect(card.locator('.submission-invitation')).toHaveCSS('transform', 'none');
    await page.mouse.move(box.x - 24, box.y);
  }
});

test('direct submission links focus the page, bypass the opening, and return safely to the board', async ({page}) => {
  await publicFixture(page);
  await page.emulateMedia({reducedMotion: 'no-preference'});
  await page.goto('/?view=submit-event');
  await expect(page.getByRole('heading', {name: 'Submit an event', exact: true})).toBeFocused();
  await expect(page).toHaveTitle('Submit an event | CommunIT');
  await expect(page.locator('.brand-loading')).toHaveCount(0);
  await expect(page.getByLabel('Event name', {exact: true})).toBeVisible();
  await expect(page.getByLabel('Event name', {exact: true})).not.toBeFocused();
  await page.reload();
  await expect(page.getByRole('heading', {name: 'Submit an event', exact: true})).toBeFocused();
  await page.getByRole('button', {name: 'Back to events', exact: true}).click();
  await expect(page).toHaveURL(/\/$/);
  await expect(page.getByRole('link', {name: 'Submit Event', exact: true})).toBeFocused();
  await expect(page).toHaveTitle('CommunIT');
});

test('Back, Forward, Escape and Cancel preserve the draft and restore the invitation position', async ({page}) => {
  await publicFixture(page);
  await page.setViewportSize({width: 390, height: 844});
  await page.goto('/#events');
  const invitation = page.getByRole('link', {name: 'Submit Event', exact: true});
  await invitation.scrollIntoViewIfNeeded();
  await invitation.focus();
  const y = await page.evaluate(() => scrollY);
  await invitation.click();
  await fill(page);
  const browserState = await page.evaluate(() => JSON.stringify([location.href, history.state, {...localStorage}, {...sessionStorage}]));
  expect(browserState).not.toContain('Community cloud workshop');
  expect(browserState).not.toContain('https://example.org/community-workshop');
  for (const back of ['browser', 'escape', 'cancel'] as const) {
    if (back === 'browser') await page.goBack();
    if (back === 'escape') await page.keyboard.press('Escape');
    if (back === 'cancel') await page.getByRole('button', {name: 'Cancel', exact: true}).click();
    await expect(page).toHaveURL(/\/#events$/);
    await expect(invitation).toBeFocused();
    expect(Math.abs(await page.evaluate(() => scrollY) - y)).toBeLessThan(3);
    await page.goForward();
    await expect(page.getByRole('heading', {name: 'Submit an event', exact: true})).toBeFocused();
    await expect(page.getByLabel('Event name', {exact: true})).toHaveValue('Community cloud workshop');
    await expect(page.getByLabel('Event date', {exact: true})).toHaveValue('2027-02-04');
    await expect(page.getByLabel('Start time', {exact: true})).toHaveValue('14:30');
    await expect(page.getByLabel('Event link', {exact: true})).toHaveValue('https://example.org/community-workshop');
  }
});

test('Sources returns to the submission draft and mixed event links keep event precedence', async ({page}) => {
  await publicFixture(page);
  await page.route('**/api/public-sources', route => route.fulfill({json: {communities: [], platforms: []}}));
  await openForm(page);
  await fill(page);
  await page.getByRole('navigation', {name: 'Main navigation'}).getByRole('link', {name: 'Sources', exact: true}).click();
  await expect(page.getByRole('heading', {name: 'Sources & method'})).toBeFocused();
  await page.locator('.source-page').getByRole('button', {name: 'Back to submission', exact: true}).first().click();
  await expect(page).toHaveURL(/\/\?view=submit-event$/);
  await expect(page.getByLabel('Event name', {exact: true})).toHaveValue('Community cloud workshop');
  await expect(page).toHaveTitle('Submit an event | CommunIT');
  await page.getByRole('button', {name: 'Back to events', exact: true}).click();
  await expect(page.getByRole('link', {name: 'Submit Event', exact: true})).toBeFocused();
  await page.goto('/?view=submit-event&event=missing');
  await expect(page.getByRole('heading', {name: 'Event unavailable', exact: true})).toBeVisible();
  await expect(page.locator('.submission-page')).toBeHidden();
  await expect(page.getByLabel('Event name', {exact: true})).toHaveCount(0);
});

test('late configuration and acceptance never move focus away from the current page', async ({page}) => {
  await publicFixture(page);
  await page.route('**/api/public-sources', route => route.fulfill({json: {communities: [], platforms: []}}));
  let releaseConfig!: () => void;
  const heldConfig = new Promise<void>(resolve => releaseConfig = resolve);
  let configFinished = false;
  await page.route('**/api/account/event-submissions/config', async route => {
    await heldConfig;
    await route.fulfill({json: {enabled: true, captcha_required: true, captcha_site_key: 'fixture-site-key', csrf_token: 'fixture-csrf'}});
    configFinished = true;
  });
  await openForm(page);
  await expect(page.getByText('Opening the submission form…', {exact: true})).toBeVisible();
  await page.getByRole('button', {name: 'Back to events', exact: true}).click();
  const invitation = page.getByRole('link', {name: 'Submit Event', exact: true});
  await expect(invitation).toBeFocused();
  releaseConfig();
  await expect.poll(() => configFinished).toBe(true);
  await expect(invitation).toBeFocused();
  await page.goForward();
  await fill(page);
  let releaseSubmission!: () => void;
  const heldSubmission = new Promise<void>(resolve => releaseSubmission = resolve);
  await page.route('**/api/account/event-submissions', async route => {
    await heldSubmission;
    await route.fulfill({status: 202, json: {status: 'pending'}});
  });
  await page.getByRole('button', {name: 'Complete test CAPTCHA'}).click();
  await page.getByRole('button', {name: 'Submit for approval'}).click();
  await expect(page.getByRole('button', {name: 'Submitting…', exact: true})).toBeDisabled();
  await page.getByRole('navigation', {name: 'Main navigation'}).getByRole('link', {name: 'Sources', exact: true}).click();
  const sourceHeading = page.getByRole('heading', {name: 'Sources & method'});
  await expect(sourceHeading).toBeFocused();
  const accepted = page.waitForResponse('**/api/account/event-submissions');
  releaseSubmission();
  await accepted;
  await expect(page.locator('.submission-success')).toHaveCount(1);
  await expect(page.locator('.submission-success')).toBeHidden();
  await expect(sourceHeading).toBeFocused();
  await page.locator('.source-page').getByRole('button', {name: 'Back to submission', exact: true}).first().click();
  await expect(page.getByRole('heading', {name: 'Thanks for sharing.'})).toBeVisible();
});

test('errors, rate limits and unavailable intake retain details and permit retry', async ({page}) => {
  await publicFixture(page);
  await page.route('**/api/account/event-submissions/config', route => route.fulfill({status: 503, json: {}}));
  await page.goto('/');
  await page.getByRole('link', {name: 'Submit Event', exact: true}).click();
  await expect(page.getByText('Event submissions are temporarily unavailable.', {exact: false})).toBeVisible();
  await page.route('**/api/account/event-submissions/config', route => route.fulfill({json: {enabled: true, captcha_required: true, captcha_site_key: 'fixture-site-key', csrf_token: 'fixture-csrf'}}));
  await page.getByRole('button', {name: 'Try again', exact: true}).click();
  await fill(page);
  for (const status of [503, 429, 400]) {
    await page.route('**/api/account/event-submissions', route => route.fulfill({status, json: {message: 'Enter a public website address.'}}));
    await page.getByRole('button', {name: 'Complete test CAPTCHA'}).click();
  await page.getByRole('button', {name: 'Submit for approval'}).click();
    await expect(page.getByRole('alert')).toBeVisible();
    await expect(page.getByLabel('Event name', {exact: true})).toHaveValue('Community cloud workshop');
    await expect(page.getByRole('heading', {name: 'Thanks for sharing.'})).toHaveCount(0);
  }
  await page.route('**/api/account/event-submissions', route => route.abort());
  await page.getByRole('button', {name: 'Complete test CAPTCHA'}).click();
  await page.getByRole('button', {name: 'Submit for approval'}).click();
  await expect(page.getByRole('alert')).toContainText('connection');
});

test('queue escapes submitted markup, uses safe links and sends authenticated decisions', async ({page}) => {
  await ownerFixture(page);
  let reviewed = false;
  const malicious = {...rows[0], id: 'c'.repeat(32), event_name: '<img src=x onerror=alert(1)>', event_link: 'javascript:alert(1)'};
  await page.route('**/api/owner/submissions?*', route => route.fulfill({json: {submissions: reviewed ? [] : [rows[0], malicious], next_cursor: null}}));
  await page.route('**/api/owner/submissions/*/review', async route => {
    expect(route.request().headers()['x-csrf-token']).toBe('fixture-csrf');
    expect(route.request().postDataJSON()).toEqual({decision: 'approved', publish: true});
    reviewed = true;
    await route.fulfill({json: {status: 'approved'}});
  });
  await page.goto('/?owner=analytics');
  await expect(page.getByRole('heading', {name: malicious.event_name, exact: true})).toBeVisible();
  await expect(page.locator('.owner-submission-list img')).toHaveCount(0);
  await expect(page.locator('.owner-submission-list a[href^="javascript:"]')).toHaveCount(0);
  const link = page.getByRole('link', {name: /https:\/\/example.org\/community-workshop/});
  await expect(link).toHaveAttribute('rel', 'noopener noreferrer nofollow');
  await page.getByRole('button', {name: 'Approve Community cloud workshop', exact: true}).click();
  await expect(page.getByRole('dialog', {name: 'Publish this event?'})).toBeVisible();
  expect(reviewed).toBe(false);
  await page.getByRole('button', {name: 'Cancel', exact: true}).click();
  expect(reviewed).toBe(false);
  await page.getByRole('button', {name: 'Approve Community cloud workshop', exact: true}).click();
  await page.getByRole('button', {name: 'Approve and publish', exact: true}).click();
  await expect(page.getByText('Event approved and published. It has also been saved to Benchmarks.')).toBeVisible();
  await expect(page.getByRole('button', {name: 'Refresh submissions'})).toBeFocused();
  await page.getByRole('button', {name: 'Approved', exact: true}).click();
  await expect(page.getByText('No approved submissions yet.')).toBeVisible();
});

test('queue retries, handles concurrent review and expires with the owner session', async ({page}) => {
  await ownerFixture(page);
  await page.route('**/api/owner/submissions?*', route => route.fulfill({status: 503, json: {}}));
  await page.goto('/?owner=analytics');
  await expect(page.getByRole('alert')).toContainText('could not be loaded');
  await page.route('**/api/owner/submissions?*', route => route.fulfill({json: {submissions: rows, next_cursor: null}}));
  await page.getByRole('button', {name: 'Refresh submissions'}).click();
  await page.route('**/api/owner/submissions/*/review', route => route.fulfill({status: 409, json: {}}));
  await page.getByRole('button', {name: 'Reject Community cloud workshop'}).click();
  await page.getByRole('button', {name: 'Reject submission', exact: true}).click();
  await expect(page.getByText('This submission has already been reviewed. The queue has been refreshed.')).toBeVisible();
  await page.route('**/api/owner/submissions?*', route => route.fulfill({status: 401, json: {}}));
  await page.getByRole('button', {name: 'Refresh submissions'}).click();
  await expect(page.getByRole('heading', {name: 'Sign in', exact: true})).toBeVisible();
  await expect(page.getByRole('heading', {name: 'Event submissions', exact: true})).toHaveCount(0);
});

for (const width of [1440, 390, 320]) test(`submission and queue fit ${width}px with keyboard and forced colors`, async ({page}) => {
  await publicFixture(page);
  await page.setViewportSize({width, height: 1000});
  await openForm(page);
  await fill(page);
  await page.evaluate(async () => { window.scrollTo({top: 0, behavior: 'instant'}); await document.fonts.ready; });
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await page.screenshot({path: `../.impeccable/review/event-submission-page/form-${width}.png`, fullPage: width < 600});
  await page.getByLabel('Event name', {exact: true}).focus();
  await page.keyboard.press('Tab');
  await expect(page.getByLabel('Event date', {exact: true})).toBeFocused();
  await page.emulateMedia({forcedColors: 'active'});
  expect(await page.getByLabel('Event date', {exact: true}).evaluate(node => parseFloat(getComputedStyle(node).outlineWidth))).toBeGreaterThan(0);
  await page.emulateMedia({forcedColors: 'none'});
  await ownerFixture(page);
  await page.route('**/api/owner/submissions?*', route => route.fulfill({json: {submissions: [...rows, {...rows[0], id: 'b'.repeat(32), event_name: 'Community event with a very long name '.repeat(4), event_link: 'https://example.org/' + 'long-url-'.repeat(30)}], next_cursor: null}}));
  await page.goto('/?owner=analytics');
  await expect(page.getByRole('heading', {name: 'Event submissions'})).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await page.screenshot({path: `../.impeccable/review/event-submissions/queue-${width}.png`, fullPage: true});
  await page.emulateMedia({forcedColors: 'active'});
  await page.getByRole('button', {name: 'Approve Community cloud workshop', exact: true}).focus();
  expect(await page.getByRole('button', {name: 'Approve Community cloud workshop', exact: true}).evaluate(node => parseFloat(getComputedStyle(node).outlineWidth))).toBeGreaterThan(0);
});
