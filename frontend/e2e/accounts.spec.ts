import {test, expect, type Page} from './beta-fixtures';
import type {AccountSession} from '../src/accounts';

const event = {id: 'saved-meetup', name: 'Community cloud workshop', organizer: 'Community builders', geography: 'PH', region: 'NCR', status: 'scheduled', section: 'upcoming', start: {value: '2035-12-06T02:00:00Z', precision: 'datetime', timezone: 'UTC'}, end: null, deadline: null, registration_status: 'unknown', notices: [], announcements: [], topics: ['cloud'], format: 'online', announcement_url: 'https://example.org/workshop'};
const anonymous: AccountSession = {enabled: true, configured: true, authenticated: false, preferences: {weekly_digest: false, include_learning: false}, email_delivery_available: false, email_confirmed: false};
async function setup(page: Page, signedIn = false, owner: Partial<AccountSession> = {}) {
  let state: AccountSession = signedIn ? {...anonymous, authenticated: true, user: {id: 'test-member', name: 'Test member', email: 'member@example.com', username: 'Community Builder'}, csrf_token: 'test-csrf', ...owner} : {...anonymous};
  await page.emulateMedia({reducedMotion: 'reduce'});
  await page.clock.install({time: new Date('2035-12-03T04:00:00Z')});
  await page.route('**/api/events', route => route.fulfill({json: {events: [event]}}));
  await page.route('**/api/opportunities', route => route.fulfill({json: {opportunities: []}}));
  await page.route('**/api/public-sources', route => route.fulfill({json: {communities: [], platforms: []}}));
  await page.route('**/api/account/session', route => route.fulfill({json: state}));
  const savedRequests: string[] = [];
  await page.route(/\/api\/account\/saved(?:\/|$)/, route => {savedRequests.push(route.request().url()); return route.fulfill({status: 410, json: {message: 'Removed'}});});
  await page.route('**/api/account/preferences', async route => {
    expect(route.request().headers()['x-csrf-token']).toBe('test-csrf');
    state = {...state, preferences: route.request().postDataJSON()};
    await route.fulfill({json: state});
  });
  await page.route('**/api/account/sign-out', async route => {state = {...anonymous}; await route.fulfill({json: {authenticated: false}});});
  return {savedRequests};
}

test('Google is the only public sign-in, with native Back and separate owner access', async ({page}) => {
  await setup(page);
  await page.goto('/#events');
  const signIn = page.getByRole('link', {name: 'Sign in', exact: true});
  await signIn.click();
  await expect(page).toHaveURL(/view=account/);
  await expect(page.getByRole('button', {name: 'Sign in with Google', exact: true})).toBeEnabled();
  await expect(page.getByLabel(/password/i)).toHaveCount(0);
  await expect(page.getByRole('link', {name: 'Owner access'})).toHaveAttribute('href', '/?owner=sign-in');
  await page.getByRole('link', {name: 'Sources', exact: true}).filter({visible: true}).click();
  await page.getByRole('button', {name: 'Back to account', exact: true}).first().click();
  await expect(page.getByRole('heading', {name: 'Your CommunIT account'})).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page).toHaveURL('/#events');
  await expect(signIn).toBeFocused();
});

test('event sign-in navigation preserves Back without offering event saving', async ({page}) => {
  await setup(page);
  await page.goto('/?event=saved-meetup');
  await expect(page.getByRole('link', {name: 'Sign in to save'})).toHaveCount(0);
  const signIn = page.getByRole('link', {name: 'Sign in', exact: true});
  await signIn.click();
  await expect(page).toHaveURL(/view=account/);
  await page.keyboard.press('Escape');
  await expect(page).toHaveURL('/?event=saved-meetup');
  await expect(signIn).toBeFocused();
});

test('accounts and event details omit saving while notification preferences still work', async ({page}) => {
  const {savedRequests} = await setup(page, true);
  await page.goto('/?event=saved-meetup');
  await expect(page.locator('#paper-title')).toHaveText(event.name);
  await expect(page.getByRole('button', {name: /^(Save|Saved) event$/})).toHaveCount(0);
  await expect(page.getByRole('button', {name: 'Share', exact: true})).toBeVisible();
  await expect(page.getByRole('button', {name: 'Add to calendar'})).toBeVisible();
  await page.getByRole('link', {name: 'My account'}).click();
  await expect(page.getByRole('button', {name: 'Owner dashboard'})).toHaveCount(0);
  await expect(page.getByRole('heading', {name: 'Saved events', exact: true})).toHaveCount(0);
  await expect(page.getByLabel('Username', {exact: true})).toHaveValue('Community Builder');
  await expect(page.getByLabel('Weekly event digest')).not.toBeChecked();
  await page.getByLabel('Weekly event digest').check();
  await page.getByLabel('Include learning opportunities').check();
  await page.getByRole('button', {name: 'Save preferences'}).click();
  await expect(page.getByRole('status').filter({hasText: 'Preferences saved.'})).toContainText('no digest will be sent until you confirm');
  await page.reload();
  await expect(page.getByLabel('Weekly event digest')).toBeChecked();
  await expect(page.getByRole('heading', {name: 'Saved events', exact: true})).toHaveCount(0);
  expect(savedRequests).toEqual([]);
  const stores = await page.evaluate(() => JSON.stringify({local: {...localStorage}, session: {...sessionStorage}}));
  expect(stores).not.toContain('member@example.com'); expect(stores).not.toContain('test-csrf');
  await page.getByRole('button', {name: 'Sign out', exact: true}).click();
  await expect(page.getByRole('button', {name: 'Sign in with Google'})).toBeVisible();
  await expect(page.getByText('member@example.com', {exact: true})).toHaveCount(0);
});

test('an approved Google account opens a separate owner session with CSRF', async ({page}) => {
  await setup(page, true, {owner_access: true, owner_reauth_required: false});
  let ownerSession = false;
  await page.route('**/api/account/owner-session', async route => {
    expect(route.request().method()).toBe('POST');
    expect(route.request().headers()['x-csrf-token']).toBe('test-csrf');
    expect(route.request().postDataJSON()).toEqual({});
    ownerSession = true;
    await route.fulfill({json: {redirect_url: '/?owner=analytics'}});
  });
  await page.route('**/api/owner/session', route => route.fulfill({json: {configured: true, authenticated: ownerSession, username: 'fixture-owner', csrf_token: 'owner-csrf'}}));
  await page.route('**/api/owner/analytics?*', route => route.fulfill({json: {days: 7, timezone: 'Asia/Manila', tracking_enabled: false, totals: {visitors: 0, visits: 0, pageviews: 0, event_opens: 0, registration_clicks: 0, course_clicks: 0}, daily: [], events: [], courses: [], referrers: [], devices: [], actions: []}}));
  await page.goto('/?view=account');
  await page.getByRole('button', {name: 'Owner dashboard', exact: true}).click();
  await expect(page).toHaveURL('/?owner=analytics');
  await expect(page.getByRole('heading', {name: 'Website activity'})).toBeVisible();
  expect(ownerSession).toBe(true);
});

test('owner entry recovers when recent Google authentication has expired', async ({page}) => {
  await setup(page, true, {owner_access: true, owner_reauth_required: false});
  await page.goto('/?view=account');
  await expect(page.getByRole('button', {name: 'Owner dashboard', exact: true})).toBeVisible();
  let ownerCalls = 0;
  await page.route('**/api/account/owner-session', async route => {
    ownerCalls += 1;
    await route.fulfill({status: 409, json: {message: 'Sign in again with Google for owner access.'}});
  });
  await page.route('**/api/account/session', route => route.fulfill({json: {...anonymous, authenticated: true, user: {id: 'test-member', name: 'Test member', email: 'member@example.com', username: 'Community Builder'}, csrf_token: 'test-csrf', owner_access: true, owner_reauth_required: true}}));
  await page.getByRole('button', {name: 'Owner dashboard', exact: true}).click();
  await expect(page.getByRole('alert')).toContainText('Sign in again with Google');
  const reauth = page.getByRole('button', {name: 'Sign in again for owner access'});
  await expect(reauth).toBeEnabled();
  await page.route('**/api/account/google/start', route => route.fulfill({json: {authorization_url: 'https://accounts.google.com/o/oauth2/v2/auth?fixture=reauth'}}));
  await page.route('https://accounts.google.com/**', route => route.fulfill({contentType: 'text/html', body: '<main>Fixture Google sign-in</main>'}));
  await reauth.click();
  await expect(page).toHaveURL('https://accounts.google.com/o/oauth2/v2/auth?fixture=reauth');
  expect(ownerCalls).toBe(1);
});

test('owner entry rejects an unexpected redirect destination', async ({page}) => {
  await setup(page, true, {owner_access: true});
  await page.route('**/api/account/owner-session', route => route.fulfill({json: {redirect_url: 'https://example.org/unexpected'}}));
  await page.goto('/?view=account');
  await page.getByRole('button', {name: 'Owner dashboard', exact: true}).click();
  await expect(page.getByRole('alert')).toContainText('Owner access could not be opened');
  await expect(page).toHaveURL('/?view=account');
});

test('account errors recover and session expiry clears private content', async ({page}) => {
  await setup(page, true);
  await page.route('**/api/account/session', route => route.fulfill({status: 503, json: {message: 'Unavailable'}}));
  await page.goto('/?view=account');
  await expect(page.getByRole('alert')).toContainText('Account access couldn’t be loaded');
  await page.unroute('**/api/account/session');
  await page.route('**/api/account/session', route => route.fulfill({json: {...anonymous, authenticated: true, user: {id: 'test-member', name: 'Test member', email: 'member@example.com'}, csrf_token: 'test-csrf'}}));
  await page.getByRole('button', {name: 'Try again'}).click();
  await expect(page.getByRole('button', {name: 'Sign out', exact: true})).toBeVisible();
  await page.route('**/api/account/preferences', route => route.fulfill({status: 401, json: {message: 'Sign in with Google to continue.'}}));
  await page.getByRole('button', {name: 'Save preferences'}).click();
  await expect(page.getByRole('button', {name: 'Sign in with Google'})).toBeVisible();
  await expect(page.getByText('member@example.com', {exact: true})).toHaveCount(0);
});

test('email fragment is removed and requires an explicit confirmation action', async ({page}) => {
  await setup(page);
  const calls: string[] = [];
  await page.route('**/api/account/email/confirm', async route => {calls.push(route.request().method()); expect(route.request().postDataJSON()).toEqual({token: 'disposable-link'}); await route.fulfill({json: {message: 'Your email is confirmed.'}});});
  await page.goto('/?view=account&mail=confirm#token=disposable-link');
  await expect(page).not.toHaveURL(/token=/);
  expect(calls).toEqual([]);
  await page.getByRole('button', {name: 'Confirm email subscription'}).click();
  expect(calls).toEqual(['POST']);
  await expect(page.getByRole('status').filter({hasText: 'Your email is confirmed.'})).toBeVisible();
});

test('unconfigured Google sign-in explains availability without a dead enabled action', async ({page}) => {
  await setup(page);
  await page.route('**/api/account/session', route => route.fulfill({json: {...anonymous, enabled: false, configured: false}}));
  await page.goto('/?view=account');
  await expect(page.getByRole('button', {name: 'Sign in with Google'})).toBeDisabled();
  await expect(page.getByText('Sign-in isn’t available on this site yet.', {exact: false})).toBeVisible();
});

for (const width of [320, 390, 820, 1440]) test(`account views fit ${width}px, including enlarged text and forced colors`, async ({page}) => {
  await setup(page, true, {owner_access: true, owner_reauth_required: true}); await page.setViewportSize({width, height: 900});
  await page.goto('/?view=account');
  await expect(page.getByRole('heading', {name: 'Your CommunIT'})).toBeVisible();
  await expect(page.getByRole('button', {name: 'Sign in again for owner access'})).toBeVisible();
  await expect(page.getByRole('heading', {name: 'Saved events', exact: true})).toHaveCount(0);
  await page.screenshot({path: `../data/saved-events-removed-2026-12-05/account-${width}.png`, fullPage: true});
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  const nav = page.getByRole('navigation', {name: 'Main navigation'}).filter({visible: true});
  await expect(nav.getByRole('link')).toHaveCount(4);
  for (const control of await nav.getByRole('link').all()) expect((await control.boundingBox())!.height).toBeGreaterThanOrEqual(44);
  await page.getByLabel('Weekly event digest').focus(); await page.keyboard.press('Space');
  await expect(page.getByLabel('Weekly event digest')).toBeChecked();
  await page.addStyleTag({content: '.account-page {font-size: 200%} .account-page p,.account-page span,.account-page strong,.account-page a,.account-page button {font-size: inherit !important}'});
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await page.emulateMedia({forcedColors: 'active'});
  await expect(page.getByRole('button', {name: 'Save preferences'})).toBeVisible();
  await page.screenshot({path: `../data/saved-events-removed-2026-12-05/account-${width}-accessible.png`, fullPage: true});
});
