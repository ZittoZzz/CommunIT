import {test, expect, type Page} from './beta-fixtures';
import {captchaFixture} from './submission-captcha-fixture';

async function setup(page: Page, signedIn = false, captchaFailure = false) {
  await page.emulateMedia({reducedMotion: 'reduce'});
  await page.route('**/api/events', route => route.fulfill({json: {events: []}}));
  await page.route('**/api/opportunities', route => route.fulfill({json: {opportunities: []}}));
  await page.route('**/api/account/event-submissions/config', route => route.fulfill({json: {
    enabled: true, captcha_required: true, captcha_site_key: 'fixture-site-key', csrf_token: signedIn ? 'fixture-csrf' : null,
  }}));
  if (captchaFailure) await page.route('https://www.google.com/recaptcha/enterprise.js?*', route => route.abort());
  else await captchaFixture(page);
  await page.goto('/?view=submit-event');
  await page.getByLabel('Event name', {exact: true}).fill('Community workshop');
  await page.getByLabel('Event date', {exact: true}).fill(new Date(Date.now() + 10 * 86400000).toISOString().slice(0, 10));
  await page.getByLabel('Start time', {exact: true}).fill('14:30');
  await page.getByLabel('Event link', {exact: true}).fill('https://example.org/workshop');
}

test('anonymous requires CAPTCHA, submits once and clears the receipt form', async ({page}) => {
  await setup(page);
  const requests: Record<string, unknown>[] = [];
  await page.route('**/api/account/event-submissions', route => {
    requests.push(route.request().postDataJSON());
    return route.fulfill({status: 202, json: {status: 'pending'}});
  });
  await page.getByRole('button', {name: 'Submit for approval'}).click();
  await expect(page.getByRole('alert')).toContainText('Complete the CAPTCHA');
  expect(requests).toHaveLength(0);
  await page.getByRole('button', {name: 'Complete test CAPTCHA'}).click();
  await page.getByRole('button', {name: 'Submit for approval'}).click();
  await expect(page.getByRole('heading', {name: 'Thanks for sharing.'})).toBeVisible();
  expect(requests).toHaveLength(1);
  expect(requests[0].captcha_token).toMatch(/^fixture-captcha-/);
  expect(requests[0].website).toBe('');
  await page.getByRole('button', {name: 'Submit another event'}).click();
  await expect(page.getByLabel('Event name', {exact: true})).toHaveValue('');
  await expect(page.getByRole('button', {name: 'Complete test CAPTCHA'})).toBeVisible();
});

test('signed-in session requires CAPTCHA; expiry retains fields', async ({page}) => {
  let scriptLoads = 0;
  page.on('request', request => { if (request.url().includes('/recaptcha/enterprise.js')) scriptLoads++; });
  await setup(page, true);
  await expect(page.getByRole('button', {name: 'Complete test CAPTCHA'})).toBeVisible();
  expect(scriptLoads).toBe(1);
  await page.getByRole('button', {name: 'Complete test CAPTCHA'}).click();
  await expect(page.getByText('Signed-in users can submit without completing a CAPTCHA.')).toHaveCount(0);
  await page.route('**/api/account/event-submissions', route => {
    expect(route.request().headers()['x-csrf-token']).toBe('fixture-csrf');
    expect(route.request().postDataJSON().captcha_token).toMatch(/^fixture-captcha-/);
    return route.fulfill({status: 400, json: {code: 'captcha_required', field: 'captcha', message: 'Complete the CAPTCHA to submit. Your details are still here.', captcha_required: true, captcha_site_key: 'fixture-site-key'}});
  });
  await page.getByRole('button', {name: 'Submit for approval'}).click();
  await expect(page.getByRole('button', {name: 'Complete test CAPTCHA'})).toBeVisible();
  await expect(page.getByLabel('Event name', {exact: true})).toHaveValue('Community workshop');
  await expect(page.getByLabel('Event link', {exact: true})).toHaveValue('https://example.org/workshop');
});

test('field validation and duplicate errors preserve values and reset CAPTCHA', async ({page}) => {
  await setup(page);
  await page.getByLabel('Event name', {exact: true}).fill('ab');
  await page.getByLabel('Event link', {exact: true}).fill('http://example.org/workshop');
  await page.getByRole('button', {name: 'Submit for approval'}).click();
  await expect(page.getByLabel('Event name', {exact: true})).toBeFocused();
  await expect(page.getByLabel('Event name', {exact: true})).toHaveAttribute('aria-invalid', 'true');
  await expect(page.locator('#error-event_link')).toContainText('https://');
  await page.getByLabel('Event name', {exact: true}).fill('Community workshop');
  await page.getByLabel('Event link', {exact: true}).fill('https://example.org/workshop');
  await page.route('**/api/account/event-submissions', route => route.fulfill({status: 409, json: {field: 'event_link', message: 'This event is already on the board or in review.'}}));
  await page.getByRole('button', {name: 'Complete test CAPTCHA'}).click();
  await page.getByRole('button', {name: 'Submit for approval'}).click();
  await expect(page.locator('#error-event_link')).toContainText('already on the board');
  await expect(page.getByLabel('Event link', {exact: true})).toBeFocused();
  await expect(page.getByLabel('Event name', {exact: true})).toHaveValue('Community workshop');
  await page.getByRole('button', {name: 'Submit for approval'}).click();
  await expect(page.getByRole('alert')).toContainText('Complete the CAPTCHA');
});

test('CAPTCHA load failure retains draft and can be retried', async ({page}) => {
  await setup(page, true, true);
  await page.route('**/api/account/event-submissions', route => route.fulfill({status: 400, json: {code: 'captcha_required', field: 'captcha', message: 'Complete the CAPTCHA.', captcha_required: true, captcha_site_key: 'fixture-site-key'}}));
  await page.getByRole('button', {name: 'Submit for approval'}).click();
  await expect(page.getByRole('button', {name: 'Retry CAPTCHA'})).toBeVisible();
  await expect(page.getByLabel('Event name', {exact: true})).toHaveValue('Community workshop');
  await captchaFixture(page);
  await page.getByRole('button', {name: 'Retry CAPTCHA'}).click();
  await expect(page.getByRole('button', {name: 'Complete test CAPTCHA'})).toBeVisible();
});

for (const width of [320, 390, 820, 1440]) {
  test(`submission CAPTCHA and error fit ${width}px`, async ({page}) => {
    await page.setViewportSize({width, height: 900});
    const errors: string[] = [];
    page.on('pageerror', error => errors.push(error.message));
    await setup(page);
    await page.getByRole('button', {name: 'Submit for approval'}).click();
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    await page.screenshot({path: `../data/contact-intake-2026-12-09/anonymous-${width}.png`, fullPage: true});
    expect(errors).toEqual([]);
  });
}
