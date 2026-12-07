import {test, expect, type Page} from '@playwright/test';

const origin = 'http://127.0.0.1:5186';

async function googleCallback(page: Page, code = 'disposable-fixture-code') {
  await page.route('https://accounts.google.com/**', route => {
    const state = new URL(route.request().url()).searchParams.get('state')!;
    return route.fulfill({status: 302, headers: {Location: origin + '/api/account/google/callback?' + new URLSearchParams({state, code})}});
  });
}

async function googleSignIn(page: Page, acceptNickname = true) {
  await page.goto('/?view=account');
  await page.getByRole('button', {name: 'Sign in with Google', exact: true}).click();
  await expect(page.getByRole('heading', {name: 'Your CommunIT'})).toBeVisible();
  await expect(page.getByRole('button', {name: 'Sign out', exact: true})).toBeVisible();
  const session = await (await page.request.get('/api/account/session')).json();
  if (acceptNickname && session.username_setup_pending) {
    await page.getByRole('dialog').getByRole('button', {name: 'Use nickname', exact: true}).click();
    await expect(page.getByRole('dialog')).toHaveCount(0);
  }
}

async function expectOwnerDenied(page: Page) {
  const session = await page.request.get('/api/owner/session');
  expect(session.ok()).toBe(true);
  expect((await session.json()).authenticated).toBe(false);
  expect((await page.request.get('/api/owner/analytics')).status()).toBe(401);
  expect((await page.request.get('/api/owner/submissions')).status()).toBe(401);
}

test('browser → OAuth callback → private session → event → preferences → delete', async ({page, context}, testInfo) => {
  test.setTimeout(120_000);
  const errors: string[] = []; page.on('pageerror', error => errors.push(error.message));
  await page.emulateMedia({reducedMotion: 'reduce'});
  await googleCallback(page);
  await googleSignIn(page);
  await expect(page.getByRole('button', {name: 'Owner dashboard', exact: true})).toHaveCount(0);
  const regularSession = await (await page.request.get('/api/account/session')).json();
  expect(regularSession.owner_access).toBe(false);
  expect((await page.request.post('/api/account/owner-session', {data: {}, headers: {
    Origin: origin, 'X-CSRF-Token': regularSession.csrf_token,
  }})).status()).toBe(403);
  await expectOwnerDenied(page);
  const cookie = (await context.cookies()).find(cookie => cookie.name === 'communit_account')!;
  expect(cookie.httpOnly).toBe(true); expect(cookie.sameSite).toBe('Strict'); expect(cookie.path).toBe('/api/account');
  await page.goto('/?event=fixture-meetup');
  await expect(page.locator('#paper-title')).toHaveText('Community cloud workshop');
  await expect(page.getByRole('button', {name: /^(Save|Saved) event$/})).toHaveCount(0);
  await page.getByRole('link', {name: 'My account'}).click();
  await expect(page.getByRole('heading', {name: 'Saved events', exact: true})).toHaveCount(0);
  await page.getByLabel('Weekly event digest').check();
  await page.getByRole('button', {name: 'Save preferences'}).click();
  await expect(page.getByRole('status').filter({hasText: 'Preferences saved.'})).toBeVisible();
  await page.reload(); await expect(page.getByLabel('Weekly event digest')).toBeChecked();
  for (const width of [1440, 390, 320]) {
    await page.setViewportSize({width, height: 900});
    await page.screenshot({path: testInfo.outputPath(`live-account-${width}.png`), fullPage: true});
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
  }
  const denied = await page.request.patch('/api/account/preferences', {data: {weekly_digest: false, include_learning: false}, headers: {Origin: 'http://127.0.0.1:5186'}});
  expect(denied.status()).toBe(403);
  await page.getByRole('button', {name: 'Delete my account', exact: true}).click();
  await page.getByRole('button', {name: 'Delete account permanently'}).click();
  await expect(page.getByRole('status').filter({hasText: 'account has been deleted'})).toBeVisible();
  await expect(page.getByRole('button', {name: 'Sign in with Google'})).toBeVisible();
  expect((await context.cookies()).some(cookie => cookie.name === 'communit_account')).toBe(false);
  expect(errors).toEqual([]);
});

test('manually granted Google owner opens real dashboard; owner and public sessions revoke independently', async ({page, context}) => {
  test.setTimeout(120_000);
  const errors: string[] = []; page.on('pageerror', error => errors.push(error.message));
  await page.emulateMedia({reducedMotion: 'reduce'});
  await googleCallback(page, 'disposable-owner-code');
  await googleSignIn(page);
  const publicSession = await (await page.request.get('/api/account/session')).json();
  expect(publicSession.owner_access).toBe(true);
  expect(publicSession.owner_reauth_required).toBe(false);
  await expectOwnerDenied(page);

  // Even a granted public session cannot elevate without its CSRF and exact origin.
  expect((await page.request.post('/api/account/owner-session', {data: {}, headers: {Origin: origin}})).status()).toBe(403);
  expect((await page.request.post('/api/account/owner-session', {data: {}, headers: {
    Origin: 'https://outside.example', 'X-CSRF-Token': publicSession.csrf_token,
  }})).status()).toBe(403);

  await page.getByRole('button', {name: 'Owner dashboard', exact: true}).click();
  await expect(page).toHaveURL(origin + '/?owner=analytics');
  await expect(page.getByRole('heading', {name: 'Owner dashboard', exact: true})).toBeVisible();
  await expect(page.getByRole('heading', {name: 'Website activity', exact: true})).toBeVisible();
  await expect(page.getByRole('heading', {name: 'Event submissions', exact: true})).toBeVisible();
  const cookies = await context.cookies();
  const ownerCookie = cookies.find(cookie => cookie.name === 'communit_owner')!;
  const publicCookie = cookies.find(cookie => cookie.name === 'communit_account')!;
  expect(ownerCookie.httpOnly).toBe(true); expect(ownerCookie.sameSite).toBe('Strict'); expect(ownerCookie.path).toBe('/api');
  expect(publicCookie.path).toBe('/api/account'); expect(ownerCookie.expires).toBeLessThanOrEqual(publicCookie.expires);
  expect((await page.request.get('/api/owner/analytics')).status()).toBe(200);
  expect((await page.request.get('/api/owner/submissions')).status()).toBe(200);

  // Owner sign-out ends the separate owner session while preserving the account.
  await page.getByRole('button', {name: 'Sign out', exact: true}).click();
  await expect(page.getByRole('heading', {name: 'Sign in', exact: true})).toBeVisible();
  await expectOwnerDenied(page);
  expect((await (await page.request.get('/api/account/session')).json()).authenticated).toBe(true);
  expect((await context.cookies()).some(cookie => cookie.name === 'communit_owner')).toBe(false);

  await page.goto('/?view=account');
  await page.getByRole('button', {name: 'Owner dashboard', exact: true}).click();
  await expect(page.getByRole('heading', {name: 'Owner dashboard', exact: true})).toBeVisible();
  await page.goto('/?view=account');
  await page.getByRole('button', {name: 'Sign out', exact: true}).click();
  await expect(page.getByRole('button', {name: 'Sign in with Google', exact: true})).toBeVisible();
  // A retained browser owner cookie cannot outlive its revoked public session.
  expect((await context.cookies()).some(cookie => cookie.name === 'communit_owner')).toBe(true);
  await expectOwnerDenied(page);

  await googleSignIn(page);
  await page.getByRole('button', {name: 'Owner dashboard', exact: true}).click();
  await expect(page.getByRole('heading', {name: 'Owner dashboard', exact: true})).toBeVisible();
  await page.goto('/?view=account');
  await page.getByRole('button', {name: 'Delete my account', exact: true}).click();
  await page.getByRole('button', {name: 'Delete account permanently', exact: true}).click();
  await expect(page.getByRole('status').filter({hasText: 'account has been deleted'})).toBeVisible();
  await expectOwnerDenied(page);

  // Recreating the same Google identity gets a new account ID, not a new grant.
  await googleSignIn(page);
  const recreatedSession = await (await page.request.get('/api/account/session')).json();
  expect(recreatedSession.authenticated).toBe(true);
  expect(recreatedSession.owner_access).toBe(false);
  await expect(page.getByRole('button', {name: 'Owner dashboard', exact: true})).toHaveCount(0);
  expect(errors).toEqual([]);
});

test('real account setup assigns, moderates, edits and preserves explicit clearing across sign-ins', async ({page}) => {
  await page.emulateMedia({reducedMotion: 'reduce'});
  await googleCallback(page);
  await googleSignIn(page, false);
  const session = await (await page.request.get('/api/account/session')).json();
  expect(session.username_setup_pending).toBe(true);
  expect(session.user.username).toMatch(/^[A-Z][a-z]+[A-Z][a-z]+\d{4}$/);
  const input = page.getByRole('dialog').getByLabel('Nickname / username', {exact: true});
  await expect(input).toHaveValue(session.user.username);
  await input.fill('g4g0');
  await input.press('Enter');
  await expect(page.getByRole('dialog').getByRole('alert')).toContainText('Choose another nickname');
  const rejected = await (await page.request.get('/api/account/session')).json();
  expect(rejected.user.username).toBe(session.user.username);
  expect(rejected.username_setup_pending).toBe(true);
  await input.fill('  Ｂayan   Dev  ');
  await input.press('Enter');
  await expect(page.getByRole('dialog')).toHaveCount(0);
  await expect(page.getByLabel('Username', {exact: true})).toHaveValue('Bayan Dev');
  await page.getByRole('button', {name: 'Sign out', exact: true}).click();
  await googleSignIn(page, false);
  await expect(page.getByRole('dialog')).toHaveCount(0);
  await expect(page.getByLabel('Username', {exact: true})).toHaveValue('Bayan Dev');
  await page.getByLabel('Username', {exact: true}).fill('');
  await page.getByRole('button', {name: 'Save username', exact: true}).click();
  await expect(page.locator('.account-profile [role=status]')).toHaveText('Username removed.');
  await page.getByRole('button', {name: 'Sign out', exact: true}).click();
  await googleSignIn(page, false);
  await expect(page.getByRole('dialog')).toHaveCount(0);
  await expect(page.getByLabel('Username', {exact: true})).toHaveValue('');
});
