import {test, expect} from './beta-fixtures';

const account = {enabled: true, configured: true, authenticated: false, preferences: {weekly_digest: false, include_learning: false}, email_delivery_available: true, email_confirmed: false};
test.beforeEach(async ({page}) => {
  await page.emulateMedia({reducedMotion: 'reduce'});
  await page.route('**/api/account/session', r => r.fulfill({json: account}));
  await page.route('**/api/events', r => r.fulfill({json: {events: []}}));
  await page.route('**/api/opportunities', r => r.fulfill({json: {opportunities: []}}));
  await page.route('**/api/public-sources', r => r.fulfill({json: {communities: [], platforms: []}}));
});

for (const path of ['/?owner=sign-in', '/?owner=analytics']) test(`${path} sends an anonymous visitor to Google account access`, async ({page}) => {
  const passwords: string[] = [];
  await page.route('**/api/owner/sign-in', r => {passwords.push(r.request().method()); return r.abort();});
  await page.goto(path);
  await expect(page).toHaveURL('/?view=account');
  await expect(page.getByRole('button', {name: 'Sign in with Google'})).toBeEnabled();
  await expect(page.getByLabel('Password', {exact: true})).toHaveCount(0);
  await expect(page.getByRole('link', {name: 'Owner access', exact: true})).toHaveCount(0);
  await page.reload();
  await expect(page.getByRole('heading', {name: 'Community, in your inbox.'})).toBeFocused();
  expect(passwords).toEqual([]);
});

test('legacy owner URL is replaced so browser Back returns to the previous page', async ({page}) => {
  await page.goto('/?view=sources');
  await expect(page.getByRole('heading', {name: 'Sources & method', exact: true})).toBeVisible();
  await page.goto('/?owner=sign-in');
  await expect(page).toHaveURL('/?view=account');
  await page.goBack();
  await expect(page).toHaveURL('/?view=sources');
});

test('a regular Google member sees their account without owner controls', async ({page}) => {
  await page.route('**/api/account/session', r => r.fulfill({json: {...account, authenticated: true, csrf_token: 'fixture', user: {id: 'member', name: 'Preview member', email: 'member@example.invalid', username: 'Community Builder'}, owner_access: false}}));
  await page.goto('/?owner=sign-in');
  await expect(page).toHaveURL('/?view=account');
  await expect(page.getByRole('heading', {name: 'Your CommunIT', exact: true})).toBeVisible();
  await expect(page.getByRole('button', {name: 'Owner dashboard', exact: true})).toHaveCount(0);
  await expect(page.getByLabel('Password', {exact: true})).toHaveCount(0);
});

test('owner session failure retains retry and recovers to Google account access', async ({page}) => {
  await page.route('**/api/owner/session', r => r.fulfill({status: 503, json: {}}));
  await page.goto('/?owner=analytics');
  await expect(page.getByRole('alert')).toContainText('Owner access could not be loaded');
  await page.route('**/api/owner/session', r => r.fulfill({json: {configured: true, authenticated: false}}));
  await page.getByRole('button', {name: 'Try again'}).click();
  await expect(page).toHaveURL('/?view=account');
  await expect(page.getByRole('button', {name: 'Sign in with Google'})).toBeEnabled();
});
