import {test, expect, type Page} from './beta-fixtures';
import {mkdir} from 'node:fs/promises';
import type {AccountSession} from '../src/accounts';

const event = {id: 'credit-meetup', name: 'Community cloud workshop', organizer: 'Community builders', geography: 'PH', region: 'NCR', status: 'scheduled', section: 'upcoming', start: {value: '2035-12-06T02:00:00Z', precision: 'datetime', timezone: 'UTC'}, end: null, deadline: null, registration_status: 'unknown', notices: [], announcements: [], topics: ['cloud'], format: 'online', announcement_url: 'https://example.org/workshop'};
async function setup(page: Page, username = '', pending = false) {
  let state: AccountSession = {enabled: true, configured: true, authenticated: true, user: {id: 'fixture-member', name: 'Private Google name', email: 'private@example.com', username}, csrf_token: 'fixture-csrf', preferences: {weekly_digest: false, include_learning: false}, email_delivery_available: false, email_confirmed: false};
  const writes: unknown[] = [];
  state.username_setup_pending = pending;
  await page.emulateMedia({reducedMotion: 'reduce'});
  await page.clock.install({time: new Date('2035-12-03T04:00:00Z')});
  await page.route('**/api/**', async route => {
    const path = new URL(route.request().url()).pathname;
    if (path === '/api/events') return route.fulfill({json: {events: [{...event, contributors: state.user?.username ? [state.user.username] : []}]}});
    if (path === '/api/opportunities') return route.fulfill({json: {opportunities: []}});
    if (path === '/api/account/session') return route.fulfill({json: state});
    if (path === '/api/analytics/config') return route.fulfill({json: {enabled: false}});
    if (path === '/api/account/profile') {
      expect(route.request().method()).toBe('PATCH');
      expect(route.request().headers()['x-csrf-token']).toBe('fixture-csrf');
      const body = route.request().postDataJSON(); writes.push(body);
      expect(Object.keys(body)).toEqual(['username']);
      state = {...state, username_setup_pending: false, user: {...state.user!, username: body.username.normalize('NFKC').trim().replace(/ +/g, ' ')}};
      return route.fulfill({json: state});
    }
    return route.fulfill({status: 404, json: {message: 'Fixture: unsupported endpoint'}});
  });
  return {writes};
}

test('assigned nickname prompts once and accepts the suggestion without changing Google identity', async ({page}) => {
  const {writes} = await setup(page, 'CalmOtter0427', true);
  await page.goto('/?view=account');
  const dialog = page.getByRole('dialog', {name: 'Choose your contributor name'});
  const input = dialog.getByLabel('Nickname / username', {exact: true});
  await expect(dialog).toBeVisible();
  await expect(input).toHaveValue('CalmOtter0427');
  await expect(input).toBeFocused();
  await expect(dialog).toContainText('appears publicly');
  expect(writes).toHaveLength(0);
  await dialog.getByRole('button', {name: 'Use nickname', exact: true}).click();
  await expect(dialog).toHaveCount(0);
  await expect(page.getByLabel('Username', {exact: true})).toHaveValue('CalmOtter0427');
  await expect(page.locator('.account-identity')).toContainText('Private Google name');
  await page.reload();
  await expect(page.getByLabel('Username', {exact: true})).toBeVisible();
  await expect(dialog).toHaveCount(0);
  expect(writes).toEqual([{username: 'CalmOtter0427'}]);
});

test('nickname draft survives refresh and moderation failure before a successful edit', async ({page}) => {
  await setup(page, 'CalmOtter0427', true);
  await page.goto('/?view=account');
  const dialog = page.getByRole('dialog');
  const input = dialog.getByLabel('Nickname / username', {exact: true});
  await input.fill('  Bayan   Dev  ');
  await page.evaluate(() => window.dispatchEvent(new Event('focus')));
  await expect(input).toHaveValue('  Bayan   Dev  ');
  await page.route('**/api/account/profile', route => route.fulfill({status: 400, json: {message: 'Choose another nickname without profanity, slurs or staff impersonation.'}}));
  await input.press('Enter');
  await expect(dialog.getByRole('alert')).toContainText('Choose another nickname');
  await expect(input).toHaveValue('  Bayan   Dev  ');
  await expect(input).toBeFocused();
  await page.unroute('**/api/account/profile');
  await input.press('Enter');
  await expect(dialog).toHaveCount(0);
  await expect(page.getByLabel('Username', {exact: true})).toHaveValue('Bayan Dev');
});

test('Escape dismisses setup without leaving event details or writing a profile', async ({page}) => {
  const {writes} = await setup(page, 'SunnyFinch1234', true);
  await page.goto('/?event=credit-meetup');
  await expect(page.getByRole('dialog')).toBeVisible();
  await page.getByLabel('Nickname / username', {exact: true}).press('Escape');
  await expect(page.getByRole('dialog')).toHaveCount(0);
  await expect(page).toHaveURL(/event=credit-meetup/);
  await expect(page.getByRole('heading', {name: event.name, exact: true})).toBeVisible();
  await page.evaluate(() => window.dispatchEvent(new Event('focus')));
  await expect(page.getByRole('dialog')).toHaveCount(0);
  expect(writes).toHaveLength(0);
});

test('Not now leaves the assigned name and session expiry removes setup', async ({page}) => {
  const {writes} = await setup(page, 'SunnyFinch1234', true);
  await page.goto('/?view=account');
  await page.getByRole('button', {name: 'Not now', exact: true}).click();
  await expect(page.getByRole('dialog')).toHaveCount(0);
  await expect(page.getByLabel('Username', {exact: true})).toHaveValue('SunnyFinch1234');
  expect(writes).toHaveLength(0);
  await page.reload();
  const input = page.getByLabel('Nickname / username', {exact: true});
  await input.fill('My nickname');
  await page.route('**/api/account/profile', route => route.fulfill({status: 401, json: {message: 'Sign in with Google to continue.'}}));
  await input.press('Enter');
  await expect(page.getByRole('dialog')).toHaveCount(0);
  await expect(page.getByRole('button', {name: 'Sign in with Google', exact: true})).toBeVisible();
});

test('a session refresh started before saving cannot restore the old nickname prompt', async ({page}) => {
  await setup(page, 'CalmOtter0427', true);
  await page.goto('/?view=account');
  await page.getByLabel('Nickname / username', {exact: true}).fill('New contributor');
  let release: () => void = () => {};
  const hold = new Promise<void>(resolve => {release = resolve;});
  let arrived: () => void = () => {};
  const waiting = new Promise<void>(resolve => {arrived = resolve;});
  await page.route('**/api/account/session', async route => {
    arrived(); await hold;
    await route.fulfill({json: {enabled: true, configured: true, authenticated: true,
      username_setup_pending: true, user: {id: 'fixture-member', name: 'Private Google name', email: 'private@example.com', username: 'CalmOtter0427'},
      csrf_token: 'fixture-csrf', preferences: {weekly_digest: false, include_learning: false}, email_delivery_available: false, email_confirmed: false}});
  });
  await page.evaluate(() => window.dispatchEvent(new Event('focus')));
  await waiting;
  await page.getByRole('button', {name: 'Use nickname', exact: true}).click();
  await expect(page.getByRole('dialog')).toHaveCount(0);
  const response = page.waitForResponse('**/api/account/session');
  release(); await response;
  await expect(page.getByLabel('Username', {exact: true})).toHaveValue('New contributor');
  await expect(page.getByRole('dialog')).toHaveCount(0);
});

for (const status of [200, 401]) {
  test(`a delayed ${status} nickname response cannot replace a newer sign-in session`, async ({page}) => {
    await setup(page, 'CalmOtter0427', true);
    await page.goto('/?view=account');
    const input = page.getByLabel('Nickname / username', {exact: true});
    await input.fill('Previous session draft');
    let release: () => void = () => {};
    const hold = new Promise<void>(resolve => {release = resolve;});
    let arrived: () => void = () => {};
    const waiting = new Promise<void>(resolve => {arrived = resolve;});
    const current = {enabled: true, configured: true, authenticated: true, username_setup_pending: true,
      user: {id: 'fixture-member', name: 'Private Google name', email: 'private@example.com', username: 'SunnyFinch1234'},
      csrf_token: 'new-fixture-csrf', preferences: {weekly_digest: false, include_learning: false}, email_delivery_available: false, email_confirmed: false};
    await page.route('**/api/account/profile', async route => {
      arrived(); await hold;
      await route.fulfill({status, json: status === 401 ? {message: 'Sign in again.'} : {
        ...current, csrf_token: 'fixture-csrf', username_setup_pending: false,
        user: {...current.user, username: 'Previous session draft'},
      }});
    });
    await input.press('Enter'); await waiting;
    await page.route('**/api/account/session', route => route.fulfill({json: current}));
    await page.evaluate(() => window.dispatchEvent(new Event('focus')));
    await expect(input).toHaveValue('SunnyFinch1234');
    const response = page.waitForResponse('**/api/account/profile');
    release(); await response;
    await expect(input).toHaveValue('SunnyFinch1234');
    await expect(input).toBeEditable();
    await expect(page.getByRole('dialog')).toBeVisible();
  });
}

for (const width of [1440, 820, 390, 320]) {
  test(`nickname prompt fits, traps focus and supports quiet modes at ${width}px`, async ({page}) => {
    const errors: string[] = []; page.on('pageerror', error => errors.push(error.message));
    await setup(page, 'CuriousSparrow0427', true);
    await page.setViewportSize({width, height: 850});
    await page.goto('/?view=account');
    const dialog = page.getByRole('dialog');
    const input = dialog.getByLabel('Nickname / username', {exact: true});
    await expect(input).toBeFocused();
    await input.press('Shift+Tab');
    await expect(dialog.getByRole('button', {name: 'Not now', exact: true})).toBeFocused();
    await page.keyboard.press('Tab');
    await expect(input).toBeFocused();
    const assertFits = async () => expect(await dialog.evaluate(element => {
      const box = element.getBoundingClientRect();
      return box.left >= 0 && box.right <= innerWidth && box.top >= 0 && box.bottom <= innerHeight && element.scrollWidth <= element.clientWidth;
    })).toBe(true);
    await assertFits();
    await mkdir('../data/account-nicknames-2026-12-05/screenshots', {recursive: true});
    await page.screenshot({path: `../data/account-nicknames-2026-12-05/screenshots/prompt-${width}.png`});
    if (width === 320) {
      await page.emulateMedia({forcedColors: 'active'});
      await page.addStyleTag({content: '.account-nickname-dialog {font-size:22px} .account-nickname-dialog p,.account-nickname-dialog label,.account-nickname-dialog input {font-size:22px}'});
      await assertFits();
      await page.screenshot({path: '../data/account-nicknames-2026-12-05/screenshots/prompt-forced-enlarged.png'});
    }
    expect(errors).toEqual([]);
  });
}

test('username is optional, saved explicitly, editable and reflected in event credit', async ({page}) => {
  const {writes} = await setup(page);
  await page.goto('/?event=credit-meetup');
  await expect(page.locator('.event-contributors')).toHaveCount(0);
  await page.getByRole('link', {name: 'My account', exact: true}).click();
  const input = page.getByLabel('Username', {exact: true});
  await expect(input).toHaveValue('');
  await expect(page.getByRole('button', {name: 'Save username', exact: true})).toBeDisabled();
  await input.fill('  Bayan_Dev  ');
  await input.press('Enter');
  await expect(page.locator('.account-profile [role=status]')).toHaveText('Username saved.');
  await expect(input).toHaveValue('Bayan_Dev');
  await page.getByRole('button', {name: 'Back to events', exact: true}).filter({visible: true}).click();
  await expect(page.locator('.event-contributors')).toHaveText('Contributor: Bayan_Dev');
  await page.getByRole('link', {name: 'My account', exact: true}).click();
  await input.fill('New username');
  await page.getByRole('button', {name: 'Save username', exact: true}).click();
  await expect(page.locator('.account-profile [role=status]')).toHaveText('Username saved.');
  await page.reload();
  await expect(input).toHaveValue('New username');
  await input.fill('');
  await page.getByRole('button', {name: 'Save username', exact: true}).click();
  await expect(page.locator('.account-profile [role=status]')).toHaveText('Username removed.');
  await page.goto('/?event=credit-meetup');
  await expect(page.getByRole('heading', {name: event.name, exact: true})).toBeVisible();
  await expect(page.locator('.event-contributors')).toHaveCount(0);
  const stores = await page.evaluate(() => JSON.stringify({local: {...localStorage}, session: {...sessionStorage}}));
  for (const privateValue of ['Bayan_Dev', 'New username', 'private@example.com', 'fixture-csrf']) expect(stores).not.toContain(privateValue);
  expect(writes).toHaveLength(3);
});

test('errors preserve draft and focus, and retry succeeds', async ({page}) => {
  await setup(page, 'Original');
  await page.goto('/?view=account');
  const input = page.getByLabel('Username', {exact: true});
  await input.fill('My new name');
  await page.route('**/api/account/profile', route => route.fulfill({status: 503, json: {message: 'Accounts are temporarily unavailable. Please try again.'}}));
  await page.getByRole('button', {name: 'Save username', exact: true}).click();
  await expect(page.locator('.account-profile [role=alert]')).toContainText('temporarily unavailable');
  await expect(input).toHaveValue('My new name');
  await expect(input).toBeFocused();
  await page.unroute('**/api/account/profile');
  await input.press('Enter');
  await expect(page.locator('.account-profile [role=status]')).toHaveText('Username saved.');
  await expect(page.locator('.account-profile [role=alert]')).toHaveCount(0);
});

test('expired session removes profile and its unsaved private state', async ({page}) => {
  await setup(page, 'Original');
  await page.goto('/?view=account');
  await page.getByLabel('Username', {exact: true}).fill('Unsaved change');
  await page.route('**/api/account/profile', route => route.fulfill({status: 401, json: {message: 'Sign in with Google to continue.'}}));
  await page.getByRole('button', {name: 'Save username', exact: true}).click();
  await expect(page.getByRole('button', {name: 'Sign in with Google', exact: true})).toBeVisible();
  await expect(page.getByLabel('Username', {exact: true})).toHaveCount(0);
  await expect(page.getByText('private@example.com', {exact: true})).toHaveCount(0);
});

test('an older API keeps account controls usable until username support is loaded', async ({page}) => {
  await setup(page);
  await page.route('**/api/account/session', route => route.fulfill({json: {
    enabled: true, configured: true, authenticated: true,
    user: {id: 'fixture-member', name: 'Private Google name', email: 'private@example.com'},
    csrf_token: 'fixture-csrf',
    preferences: {weekly_digest: false, include_learning: false},
    email_delivery_available: false, email_confirmed: false,
  }}));
  await page.goto('/?view=account');
  await expect(page.getByRole('heading', {name: 'Your CommunIT', exact: true})).toBeVisible();
  await expect(page.getByLabel('Username', {exact: true})).toHaveCount(0);
  await expect(page.getByRole('button', {name: 'Save preferences', exact: true})).toBeEnabled();
});

test('contributor text is escaped and never persisted with the public board', async ({page}) => {
  const injected = '<img src=x onerror=alert(1)>';
  await setup(page, injected);
  await page.goto('/?event=credit-meetup');
  await expect(page.locator('.event-contributors')).toHaveText('Contributor: ' + injected);
  await expect(page.locator('.event-contributors img')).toHaveCount(0);
  expect(await page.evaluate(() => JSON.stringify({...sessionStorage}))).not.toContain(injected);
});

for (const width of [1440, 820, 390, 320]) {
  test(`username settings and contributor credit fit at ${width}px`, async ({page}) => {
    const errors: string[] = []; page.on('pageerror', error => errors.push(error.message));
    await setup(page, 'Manggagawang Tech');
    await page.setViewportSize({width, height: 1000});
    await page.goto('/?view=account');
    const input = page.getByLabel('Username', {exact: true});
    await expect(input).toHaveValue('Manggagawang Tech');
    await input.focus();
    await expect(input).toBeFocused();
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    await mkdir('../data/account-username-2026-12-05/screenshots', {recursive: true});
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.screenshot({path: `../data/account-username-2026-12-05/screenshots/account-${width}.png`, fullPage: true});
    await page.goto('/?event=credit-meetup');
    await expect(page.locator('.event-contributors')).toHaveText('Contributor: Manggagawang Tech');
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    await page.screenshot({path: `../data/account-username-2026-12-05/screenshots/event-${width}.png`, fullPage: true});
    if (width === 320) {
      await page.emulateMedia({forcedColors: 'active'});
      await page.goto('/?view=account');
      await expect(input).toHaveValue('Manggagawang Tech');
      await page.addStyleTag({content: '.account-page {font-size:22px} .account-profile input {font-size:22px}'});
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
      await page.screenshot({path: '../data/account-username-2026-12-05/screenshots/account-320-forced.png', fullPage: true});
    }
    expect(errors).toEqual([]);
  });
}
