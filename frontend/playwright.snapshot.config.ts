import {defineConfig} from '@playwright/test';

export default defineConfig({
  testDir: './e2e', testMatch: ['static-snapshot.spec.ts', 'static-sharing.spec.ts'],
  outputDir: process.env.COMMUNIT_SNAPSHOT_TEST_OUTPUT || '../data/vercel-snapshot-test-results',
  use: {baseURL: process.env.COMMUNIT_SNAPSHOT_URL || 'http://127.0.0.1:5182', browserName: 'chromium', timezoneId: 'Asia/Manila',
    reducedMotion: 'reduce', serviceWorkers: 'block', screenshot: 'only-on-failure', trace: 'retain-on-failure'},
  reporter: 'list', workers: 1,
});
