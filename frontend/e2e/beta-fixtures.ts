import {test as base} from '@playwright/test';
export * from '@playwright/test';

// Keep the current beta gate independent of any running backend or owner account.
export const test = base.extend({
  page: async ({page, context}, use) => {
    await context.route('**/api/account/session', route => route.fulfill({json: {enabled: false, configured: false, authenticated: false, saved_event_ids: [], preferences: {weekly_digest: false, include_learning: false}, email_delivery_available: false, email_confirmed: false}}));
    await context.route('**/api/owner/session', route => route.fulfill({json: {configured: false, authenticated: false}}));
    await context.route('**/api/owner/users/count', route => route.fulfill({json: {registered_users: 0}}));
    await context.route('**/api/analytics/config', route => route.fulfill({json: {enabled: false}}));
    await context.route('**/api/owner/submissions?*', route => route.fulfill({json: {submissions: [], next_cursor: null}}));
    await use(page);
  },
});
