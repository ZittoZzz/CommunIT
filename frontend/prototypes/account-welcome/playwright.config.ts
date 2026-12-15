import {defineConfig} from '@playwright/test';
export default defineConfig({
  testDir: '../../e2e', testMatch: ['accounts.spec.ts', 'owner-account-navigation.spec.ts'],
  outputDir: '../../../data/account-welcome-2026-12-10/regression-artifacts',
  use: {baseURL: 'http://127.0.0.1:5205', browserName: 'chromium', timezoneId: 'Asia/Manila', serviceWorkers: 'block', trace: 'retain-on-failure'},
  reporter: 'list', workers: 1,
});
