import {test, expect} from './beta-fixtures';

const offer = {
  id: 'isc2-example', title: 'Use your existing free ISC2 CC exam code', publisher: 'ISC2',
  url: 'https://www.isc2.org/landing/1mcc', benefit: 'A free CC exam for holders of an unexpired program code.',
  eligibility: 'New enrollment is closed. Existing valid code holders only.',
  cost_note: 'Check any certification or membership charges with ISC2.',
  deadline: '2035-12-31', deadline_label: 'Book and take the exam by',
  availability_note: 'Check Philippine appointment availability in your account.',
  checked_at: '2035-12-01T00:00:00Z', status: 'existing_holders_only',
};
const event = {id: 'ph-example', name: 'Philippine community workshop', organizer: 'Community',
  geography: 'PH', region: 'NCR', section: 'upcoming', status: 'scheduled',
  start: {value: '2035-12-15', precision: 'date'}, topics: [], format: 'online',
  notices: [], announcements: [], announcement_url: 'https://example.org/event'};

test.beforeEach(async ({page}) => {
  await page.clock.install({time: new Date('2035-12-02T00:00:00Z')});
  await page.emulateMedia({reducedMotion: 'reduce'});
  await page.route('**/api/events', route => route.fulfill({json: {events: [event]}}));
});

for (const width of [1366, 390, 320]) test(`separate global program at ${width}px preserves event reading`, async ({page}) => {
  await page.setViewportSize({width, height: 844});
  await page.route('**/api/opportunities', route => route.fulfill({json: {opportunities: [offer]}}));
  await page.goto('/');
  await expect(page.locator('.warm-card-frame')).toHaveCount(1);
  await page.getByRole('link', {name: 'Courses', exact: true}).click();
  await expect(page.getByRole('heading', {name: offer.title})).toBeVisible();
  const image = page.locator('.learning-program-art img');
  await expect(image).toBeVisible();
  await expect.poll(() => image.evaluate(img => (img as HTMLImageElement).naturalWidth)).toBeGreaterThan(0);
  const preview = page.getByRole('link', {name: offer.title, exact: true});
  await expect(preview).toHaveAttribute('href', '/?view=program&program=isc2-example');
  await expect(preview.locator('details, button, a')).toHaveCount(0);
  await expect(preview).not.toContainText(offer.eligibility);
  await preview.focus();
  await page.keyboard.press('Enter');
  const details = page.locator('.learning-detail-page');
  await expect(page.locator('#learning-detail-title')).toBeFocused();
  await expect(details).toContainText('New enrollment is closed');
  await expect(details).toContainText(offer.cost_note);
  await expect(details).toContainText(offer.availability_note);
  await expect(details).toContainText('Terms checked');
  await expect(details.locator('time[datetime="2035-12-31"]')).toBeVisible();
  await expect(details.locator('details')).toHaveCount(0);
  await expect(page.getByRole('link', {name: 'Check official terms'})).toHaveAttribute('href', offer.url);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await page.getByRole('button', {name: 'Back to courses', exact: true}).click();
  await expect(preview).toBeFocused();
  await page.getByRole('link', {name: event.name, exact: true}).click();
  await expect(page.locator('#global-opportunities')).toBeHidden();
  await page.getByRole('button', {name: 'Back', exact: true}).click();
  await expect(page.locator('#global-opportunities')).toBeVisible();
  await expect(page.locator('.warm-card-frame')).toHaveCount(1);
});

test('opportunity errors and retry do not interrupt Philippine listings', async ({page}) => {
  let failing = true;
  await page.route('**/api/opportunities', route => failing
    ? route.fulfill({status: 503}) : route.fulfill({json: {opportunities: []}}));
  await page.goto('/');
  await expect(page.locator('.warm-card-frame')).toHaveCount(1);
  await expect(page.getByRole('button', {name: 'Try again', exact: true})).toBeVisible();
  failing = false;
  await page.getByRole('button', {name: 'Try again', exact: true}).click();
  await expect(page.locator('#global-opportunities')).toContainText('No verified opportunities available right now');
  await expect(page.locator('.warm-card-frame')).toHaveCount(1);
});

test('stale and expired opportunities are hidden on focus without touching events', async ({page}) => {
  await page.route('**/api/opportunities', route => route.fulfill({json: {opportunities: [offer]}}));
  await page.goto('/');
  await expect(page.locator('.learning-program-card')).toHaveCount(1);
  await page.clock.setSystemTime(new Date('2035-12-08T00:00:01Z'));
  await page.evaluate(() => window.dispatchEvent(new Event('focus')));
  await expect(page.locator('.learning-program-card')).toHaveCount(0);
  await expect(page.locator('.warm-card-frame')).toHaveCount(1);
});

test('reviewed Ignite labs have no invented deadline and expire at the review horizon', async ({page}) => {
  await page.clock.setSystemTime(new Date('2026-12-18T00:00:00Z'));
  const ignite = {...offer, id:'ignite-reviewed', title:'Microsoft Ignite 2026 — free online labs', publisher:'Microsoft',
    url:'https://techcommunity.microsoft.com/blog/skills-hub-blog/heard-it-at-ignite-let%E2%80%99s-get-into-it-/4494135',
    status:'limited_access', deadline:null, deadline_label:'30 days after Ignite · Exact cutoff unconfirmed',
    checked_at:'2026-12-18T00:00:00Z', review_before:'2026-12-19',
    eligibility:'Digital registration required; account access needs confirmation.', cost_note:'No exam voucher is established.'};
  await page.route('**/api/opportunities', route => route.fulfill({json:{opportunities:[ignite]}}));
  await page.goto('/');
  await expect(page.locator('.learning-program-card')).toHaveCount(1);
  await expect(page.locator('.learning-program-publisher')).toHaveText('Microsoft · Digital registration required');
  await expect(page.locator('.learning-program-card time')).toHaveCount(0);
  await page.getByRole('link', {name: ignite.title, exact: true}).click();
  await expect(page.locator('.learning-detail-page')).toContainText('Exact cutoff unconfirmed');
  await expect(page.locator('.learning-detail-page time[datetime="2026-12-19"]')).toHaveCount(0);
  await page.clock.setSystemTime(new Date('2026-12-18T16:00:00Z'));
  await page.evaluate(() => window.dispatchEvent(new Event('focus')));
  await expect(page.locator('.learning-program-card')).toHaveCount(0);
  await expect(page.getByRole('heading', {name: 'Program unavailable', exact: true})).toBeVisible();
  await expect(page.getByRole('link', {name: 'Check official terms'})).toHaveCount(0);
});

test('reviewed venue needs matching primary-page evidence', async ({page}) => {
  let primary = true;
  await page.route('**/api/events', route => route.fulfill({json:{events:[{...event,
    format:'in_person', venue:{name:'Community Conference Room',city:'Cebu City'},
    field_evidence:{venue:{url:primary ? event.announcement_url : 'https://example.org/another-event',quote:'Community Conference Room, Cebu City'}},
    announcements:[{url:event.announcement_url,access:'full',kind:'event'}]
  }]}}));
  await page.route('**/api/opportunities', route => route.fulfill({json:{opportunities:[]}}));
  await page.goto('/?event=ph-example');
  await expect(page.locator('.paper')).toContainText('Community Conference Room · Cebu City');
  await page.getByRole('button', {name:'See more', exact:true}).click();
  await expect(page.locator('.missing-fields')).not.toContainText('exact venue');
  primary = false;
  await page.reload();
  await expect(page.locator('.missing-fields')).toContainText('exact venue');
  await expect(page.locator('.paper')).not.toContainText('Community Conference Room · Cebu City');
});

for (const width of [320, 1366]) test(`automatically reviewed programs show precise benefits at ${width}px`, async ({page}) => {
  const programs = [
    {...offer, id: 'aws', publisher: 'AWS', title: 'AWS Student Rewards', url: 'https://builder.aws.com/student-rewards',
      auto_review_policy: 'aws_student_rewards', benefit_kind: 'student_benefit', status: 'self_paced', deadline: null,
      benefit: '12 months of Skill Builder after verification and profile completion. A separate exam voucher requires 21 badges.',
      eligibility: 'Students aged 18+ at eligible institutions. SheerID verification required.'},
    {...offer, id: 'azure', publisher: 'Microsoft', title: 'Microsoft Applied Skills: Azure management tasks',
      url: 'https://learn.microsoft.com/en-us/credentials/applied-skills/get-started-with-azure-management-tasks/',
      auto_review_policy: 'microsoft_azure_tasks', benefit_kind: 'free_credential', status: 'self_paced', deadline: null,
      benefit: 'Complete an online Azure lab assessment. This is not AZ-900 certification.'},
    {...offer, id: 'ibm', publisher: 'IBM', title: 'IBM SkillsBuild: Getting Started with Generative AI', url: 'https://ibm.biz/Bde7Me',
      auto_review_policy: 'ibm_genai', benefit_kind: 'free_course_badge', status: 'self_paced', deadline: null,
      benefit: 'A three-hour beginner course and digital badge.'},
    offer,
  ];
  await page.setViewportSize({width, height: 844});
  await page.route('**/api/opportunities', route => route.fulfill({json: {opportunities: programs}}));
  await page.goto('/');
  await page.getByRole('link', {name: 'Courses', exact: true}).click();
  const cards = page.locator('.learning-program-card');
  await expect(cards).toHaveCount(4);
  await expect(cards.nth(0)).toContainText('Student benefit');
  await expect(cards.nth(0)).toContainText('21 badges');
  await expect(cards.nth(1)).toContainText('Free credential');
  await expect(cards.nth(1)).toContainText('not AZ-900');
  await expect(cards.nth(1).locator('img')).toHaveAttribute('src', '/brand/event-placeholder-painting.webp'); // Never reuse Ignite artwork.
  await expect(cards.nth(2)).toContainText('Free course + badge');
  await expect(cards.nth(3)).toContainText('Existing code holders only');
  await expect(cards.nth(0)).not.toContainText('Students aged 18+');
  await page.getByRole('link', {name: programs[0].title, exact: true}).click();
  await expect(page.locator('.learning-detail-page')).toContainText('Students aged 18+');
  await expect(page.getByRole('link', {name: 'View official program'})).toHaveAttribute('href', programs[0].url);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});
