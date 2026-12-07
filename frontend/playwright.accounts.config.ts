import {defineConfig} from '@playwright/test';

export default defineConfig({
  testDir: './e2e', testMatch: 'accounts-live.spec.ts',
  outputDir: '../data/google-accounts-2026-12-04/browser-artifacts',
  use: {baseURL: 'http://127.0.0.1:5186', browserName: 'chromium', timezoneId: 'Asia/Manila', serviceWorkers: 'block', trace: 'retain-on-failure'},
  webServer: {command: '../.venv/bin/python ../scripts/test-accounts-server.py --port 5186 --build dist', url: 'http://127.0.0.1:5186', reuseExistingServer: false},
  reporter: 'list', workers: 1,
});
