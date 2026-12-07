import type {Page} from '@playwright/test';

// The widget alone is replaced; full-stack tests still call the real endpoint,
// session lookup, replay claims, validation, rate limits and private SQLite store.
export async function captchaFixture(page: Page) {
  await page.route('https://www.google.com/recaptcha/enterprise.js?*', route => route.fulfill({
    contentType: 'application/javascript', body: `
      window.grecaptcha = {enterprise: {
        render(element, options) {
          const button = document.createElement('button'); button.type = 'button';
          button.textContent = 'Complete test CAPTCHA';
          button.onclick = () => options.callback('fixture-captcha-' + crypto.randomUUID());
          element.appendChild(button); return 1;
        }, reset() {}
      }};
      window.communitCaptchaReady();
    `,
  }));
}
