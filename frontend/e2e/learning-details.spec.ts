import {test, expect, type Page} from './beta-fixtures';

const offer = {
  id: 'isc2-example', title: 'Use your existing free ISC2 CC exam code', publisher: 'ISC2',
  url: 'https://www.isc2.org/landing/1mcc', benefit: 'A free CC exam for holders of an unexpired program code.',
  eligibility: 'New enrollment is closed. Existing valid code holders only.',
  cost_note: 'Check any certification or membership charges with ISC2.',
  deadline: '2035-12-31', deadline_label: 'Book and take the exam by',
  availability_note: 'Check Philippine appointment availability in your account.',
  checked_at: '2035-12-01T00:00:00Z', status: 'existing_holders_only',
};
const aws = {...offer, id: 'aws', publisher: 'AWS', title: 'AWS Student Rewards',
  url: 'https://builder.aws.com/student-rewards', auto_review_policy: 'aws_student_rewards',
  benefit_kind: 'student_benefit', status: 'self_paced', deadline: null,
  benefit: '12 months of Skill Builder after student verification and profile completion. A separate exam voucher requires 21 badges.',
  eligibility: 'Students aged 18+ at eligible institutions. SheerID verification required.'};
const event = {id: 'ph-example', name: 'Philippine community workshop', organizer: 'Community',
  geography: 'PH', region: 'NCR', section: 'upcoming', status: 'scheduled',
  start: {value: '2035-12-15', precision: 'date'}, topics: [], format: 'online',
  notices: [], announcements: [], announcement_url: 'https://example.org/event'};
const programUrl = (id = offer.id) => `/?view=program&program=${encodeURIComponent(id)}`;

async function publicFixture(page: Page) {
  await page.clock.install({time: new Date('2035-12-02T00:00:00Z')});
  await page.emulateMedia({reducedMotion: 'reduce'});
  await page.route('**/api/events', route => route.fulfill({json: {events: [event]}}));
  await page.route('**/api/public-sources', route => route.fulfill({json: {communities: [], platforms: []}}));
}

test.beforeEach(async ({page}) => publicFixture(page));

test('course keyboard opening, Back, history and Escape retain the browsing position and one catalogue request', async ({page}) => {
  let requests = 0;
  await page.route('**/api/opportunities', route => {
    requests++;
    return route.fulfill({json: {opportunities: [offer, aws]}});
  });
  await page.goto('/');
  await page.getByRole('link', {name: 'Courses', exact: true}).click();
  const preview = page.getByRole('link', {name: offer.title, exact: true});
  await preview.scrollIntoViewIfNeeded();
  await preview.focus();
  const y = await page.evaluate(() => scrollY);
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(new RegExp(`\\?view=program&program=${offer.id}$`));
  await expect(page.locator('#learning-detail-title')).toBeFocused();
  await expect(page.locator('.learning-detail-page .source-masthead')).toHaveCSS('background-color', 'rgba(250, 249, 246, 0.96)');
  await expect(page.locator('.warm-hero')).toBeHidden();
  await expect(page.locator('#global-opportunities')).toBeHidden();
  await expect(page.locator('.learning-detail-page')).toContainText(offer.eligibility);
  expect(await page.evaluate(() => scrollY)).toBe(0);
  await page.locator('.learning-detail-page .event-reading-content').scrollIntoViewIfNeeded();
  await expect(page.locator('.learning-detail-page .source-masthead')).toHaveCSS('background-color', 'rgba(250, 249, 246, 0.96)');
  for (const method of ['button', 'history', 'escape']) {
    if (method === 'button') await page.getByRole('button', {name: 'Back to courses', exact: true}).click();
    else if (method === 'history') await page.goBack();
    else await page.keyboard.press('Escape');
    await expect(preview).toBeFocused();
    expect(Math.abs(await page.evaluate(() => scrollY) - y)).toBeLessThan(3);
    await expect(page).not.toHaveURL(/view=program/);
    await page.goForward();
    await expect(page.locator('#learning-detail-title')).toBeFocused();
    await expect(page.locator('#learning-detail-title')).toHaveText(offer.title);
  }
  expect(requests).toBe(1);
});

test('a direct program link bypasses the opening and retries a failed catalogue read', async ({page}) => {
  let failing = true;
  await page.emulateMedia({reducedMotion: 'no-preference'});
  await page.route('**/api/opportunities', route => failing
    ? route.fulfill({status: 503}) : route.fulfill({json: {opportunities: [offer]}}));
  await page.goto(programUrl());
  await expect(page.locator('.brand-loading')).toHaveCount(0);
  const detail = page.locator('.learning-detail-page');
  await expect(detail.getByRole('button', {name: 'Try again', exact: true})).toBeVisible();
  await expect(detail.getByRole('link', {name: 'Check official terms'})).toHaveCount(0);
  failing = false;
  await detail.getByRole('button', {name: 'Try again', exact: true}).click();
  await expect(page.locator('#learning-detail-title')).toHaveText(offer.title);
  await expect(detail.getByRole('link', {name: 'Check official terms'})).toHaveAttribute('href', offer.url);
  await expect(page).toHaveTitle(`${offer.title} | CommunIT`);
  await page.reload();
  await expect(page.locator('#learning-detail-title')).toBeFocused();
  await expect(page.locator('.brand-loading')).toHaveCount(0);
  await page.getByRole('button', {name: 'Back to courses', exact: true}).click();
  await expect(page).not.toHaveURL(/view=program|program=/);
  await expect(page.locator('#courses')).toBeFocused();
});

test('unknown and expired direct programs have no official action or substitute selection', async ({page}) => {
  await page.route('**/api/opportunities', route => route.fulfill({json: {opportunities: [offer, aws]}}));
  for (const id of ['missing', '']) {
    await page.goto(programUrl(id));
    await expect(page.getByRole('heading', {name: 'Program unavailable', exact: true})).toBeVisible();
    await expect(page.locator('.learning-detail-page a[href^="https:"]')).toHaveCount(0);
  }
  await page.clock.setSystemTime(new Date('2035-12-08T00:00:01Z'));
  await page.goto(programUrl());
  await expect(page.getByRole('heading', {name: 'Program unavailable', exact: true})).toBeVisible();
  await expect(page.getByRole('link', {name: 'Check official terms'})).toHaveCount(0);
  await page.getByRole('button', {name: 'Back to courses', exact: true}).click();
  await expect(page.locator('#courses')).toBeFocused();
  await expect(page.locator('.warm-card-frame')).toHaveCount(1);
});

test('an open program expires on return to the tab without retaining its official action', async ({page}) => {
  await page.route('**/api/opportunities', route => route.fulfill({json: {opportunities: [offer]}}));
  await page.goto('/#courses');
  await page.getByRole('link', {name: offer.title, exact: true}).click();
  await expect(page.getByRole('link', {name: 'Check official terms'})).toBeVisible();
  await page.clock.setSystemTime(new Date('2035-12-08T00:00:01Z'));
  await page.evaluate(() => document.dispatchEvent(new Event('visibilitychange')));
  await expect(page.getByRole('heading', {name: 'Program unavailable', exact: true})).toBeVisible();
  await expect(page.getByRole('link', {name: 'Check official terms'})).toHaveCount(0);
  await page.getByRole('button', {name: 'Back to courses', exact: true}).click();
  await expect(page.locator('#global-opportunities')).toContainText('No verified opportunities available right now');
  await expect(page.locator('#courses')).toBeFocused();
});

for (const kind of ['missing', 'failed']) test(`${kind} learning artwork uses the painting on preview and detail with a usable forced-colors page`, async ({page}) => {
  const program = kind === 'missing' ? aws : offer;
  await page.setViewportSize({width: 320, height: 844});
  await page.route('**/api/opportunities', route => route.fulfill({json: {opportunities: [program]}}));
  if (kind === 'failed') await page.route('**/prototypes/learning-cards/isc2-cc.png', route => route.abort());
  await page.goto('/#courses');
  const preview = page.getByRole('link', {name: program.title, exact: true});
  const painting = preview.locator('.learning-program-art img');
  await expect(painting).toHaveAttribute('src', '/brand/event-placeholder-painting.webp');
  await expect(painting).toHaveAttribute('alt', '');
  await expect.poll(() => painting.evaluate(image => (image as HTMLImageElement).naturalWidth)).toBeGreaterThan(0);
  await preview.click();
  const detail = page.locator('.learning-detail-page');
  const detailArt = detail.locator('.learning-program-art');
  await expect(detailArt).toHaveAttribute('aria-hidden', 'true');
  await expect(detailArt.locator('img')).toHaveAttribute('src', '/brand/event-placeholder-painting.webp');
  await expect.poll(() => detailArt.locator('img').evaluate(image => (image as HTMLImageElement).naturalWidth)).toBeGreaterThan(0);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await page.emulateMedia({forcedColors: 'active'});
  await expect(detailArt).toBeHidden();
  const official = detail.getByRole('link', {name: kind === 'missing' ? 'View official program' : 'Check official terms'});
  await expect(official).toBeVisible();
  await official.focus();
  expect(await official.evaluate(node => parseFloat(getComputedStyle(node).outlineWidth))).toBeGreaterThan(0);
  await page.getByRole('button', {name: 'Back to courses', exact: true}).click();
  await expect(preview).toBeFocused();
  await expect(preview.locator('.learning-program-art')).toBeHidden();
});

test('TESDA keeps its complete catalogue and program conditions on the reading page', async ({page}) => {
  const tesda = {...offer, id: 'tesda', publisher: 'TESDA', title: 'TESDA Online Program',
    url: 'https://e-tesda.gov.ph/course/', status: 'self_paced', deadline: null,
    benefit: 'Free online courses for self-paced learning. Catalogue: Web Development, Computer Systems Servicing, and Digital Literacy.',
    deadline_label: 'Self-paced · Check course availability', eligibility: 'Create a TESDA Online Program account.',
    cost_note: 'Online access is free. Separate assessment and certification conditions apply.',
    availability_note: 'Use the official catalogue for current enrollment availability.'};
  await page.route('**/api/opportunities', route => route.fulfill({json: {opportunities: [tesda]}}));
  await page.goto('/#courses');
  const preview = page.getByRole('link', {name: tesda.title, exact: true});
  await expect(preview).not.toContainText('Catalogue:');
  await preview.click();
  const detail = page.locator('.learning-detail-page');
  for (const text of [tesda.benefit, tesda.eligibility, tesda.cost_note, tesda.deadline_label, tesda.availability_note]) {
    await expect(detail).toContainText(text);
  }
  await expect(detail).toContainText('Terms checked');
  await expect(detail.locator('details')).toHaveCount(0);
  await expect(detail.getByRole('link', {name: 'Explore official courses'})).toHaveAttribute('href', tesda.url);
});

test('Sources returns to the same program before restoring its original course preview', async ({page}) => {
  await page.route('**/api/opportunities', route => route.fulfill({json: {opportunities: [offer]}}));
  await page.goto('/#courses');
  const preview = page.getByRole('link', {name: offer.title, exact: true});
  await preview.scrollIntoViewIfNeeded();
  const y = await page.evaluate(() => scrollY);
  await preview.click();
  const sources = page.locator('.learning-detail-page').getByRole('link', {name: 'Sources', exact: true});
  await sources.click();
  await expect(page.getByRole('heading', {name: 'Sources & method'})).toBeFocused();
  await expect(page).not.toHaveURL(/program=/);
  await page.getByRole('button', {name: 'Back to program', exact: true}).first().click();
  await expect(page).toHaveURL(new RegExp(`\\?view=program&program=${offer.id}$`));
  await expect(page.locator('#learning-detail-title')).toHaveText(offer.title);
  await expect(sources).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(preview).toBeFocused();
  expect(Math.abs(await page.evaluate(() => scrollY) - y)).toBeLessThan(3);
});

test('late program loading cannot take focus from Sources, and mixed links retain event and owner precedence', async ({page}) => {
  let release!: () => void;
  const held = new Promise<void>(resolve => release = resolve);
  await page.route('**/api/opportunities', async route => {
    await held;
    await route.fulfill({json: {opportunities: [offer]}});
  });
  await page.goto(programUrl());
  await page.locator('.learning-detail-page').getByRole('link', {name: 'Sources', exact: true}).click();
  const heading = page.getByRole('heading', {name: 'Sources & method'});
  await expect(heading).toBeFocused();
  const loaded = page.waitForResponse('**/api/opportunities');
  release();
  await loaded;
  await expect(heading).toBeFocused();
  await page.goto(`${programUrl()}&event=${event.id}`);
  await expect(page.locator('#paper-title')).toHaveText(event.name);
  await expect(page.locator('.learning-detail-page')).toBeHidden();
  await page.route('**/api/owner/session', route => route.fulfill({json: {configured: true, authenticated: false}}));
  await page.goto(`${programUrl()}&owner=sign-in`);
  await expect(page.getByRole('heading', {name: 'Sign in', exact: true})).toBeVisible();
  await expect(page.locator('.learning-detail-page')).toBeHidden();
  await expect(page.getByRole('link', {name: 'Check official terms'})).toHaveCount(0);
});
