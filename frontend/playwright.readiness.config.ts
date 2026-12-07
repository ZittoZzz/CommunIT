import {defineConfig} from '@playwright/test';
export default defineConfig({
  testDir: './e2e',
  testMatch: ['readiness-improvements.spec.ts', 'event-reading.spec.ts', 'event-permalinks.spec.ts',
    'event-gradient.spec.ts', 'event-palette.spec.ts', 'event-view-transition.spec.ts',
    'learning-details.spec.ts', 'accounts.spec.ts', 'account-username.spec.ts',
    'event-submissions.spec.ts', 'submission-rules.spec.ts'],
  outputDir: '../data/readiness-improvements-2026-12-06/browser-results',
  use: {baseURL: 'http://127.0.0.1:5186', timezoneId: 'Asia/Manila', serviceWorkers: 'block',
    screenshot: 'only-on-failure', trace: 'retain-on-failure'},
  projects: [{name: 'chromium', use: {browserName: 'chromium'}}],
  webServer: {command: 'node ../data/readiness-improvements-2026-12-06/server.cjs',
    url: 'http://127.0.0.1:5186', reuseExistingServer: false},
  reporter: [['list'], ['json', {outputFile: '../data/readiness-improvements-2026-12-06/browser-report.json'}]], workers: 1,
});
