import {defineConfig} from '@playwright/test';

process.env.COMMUNIT_DESIGN_ROUTE = '/';

// Current main-app checks. Remaining historical checks are outside this gate.
// Every API call is fulfilled by e2e fixtures. No saved database is required.
export default defineConfig({
  testDir: './e2e',
  testMatch: [
    'beta-assets.spec.ts',
    'brand-loading.spec.ts',
    'section-navigation.spec.ts',
    'hero-hover.spec.ts',
    'benchmark-improvements.spec.ts',
    'glass-navigation.spec.ts',
    'listing-calendar.spec.ts',
    'calendar-scroll.spec.ts',
    'listing-filters.spec.ts',
    'listing-order.spec.ts',
    'global-opportunities.spec.ts',
    'learning-details.spec.ts',
    'event-permalinks.spec.ts',
    'event-reading.spec.ts',
    'event-disclosure.spec.ts',
    'event-gradient.spec.ts',
    'event-palette.spec.ts',
    'event-retention.spec.ts',
    'contact.spec.ts',
    'owner-analytics.spec.ts',
    'owner-account-navigation.spec.ts',
    'accounts.spec.ts',
    'event-submissions.spec.ts',
    'submission-rules.spec.ts',
  ],
  use: {
    baseURL: 'http://127.0.0.1:5180',
    browserName: 'chromium',
    timezoneId: 'Asia/Manila',
    serviceWorkers: 'block',
    screenshot: 'only-on-failure',
    trace: 'retain-on-failure',
  },
  webServer: {
    command: 'npm run preview -- --port 5180 --strictPort --outDir ../data/beta-build',
    url: 'http://127.0.0.1:5180',
    reuseExistingServer: false,
  },
  reporter: 'list',
  workers: 1,
});
