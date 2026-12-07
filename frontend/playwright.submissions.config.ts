import {defineConfig} from '@playwright/test';
export default defineConfig({
  testDir: './e2e', testMatch: 'event-submissions-live.spec.ts',
  outputDir: '../data/submissions-live-test-results',
  use: {baseURL: 'http://127.0.0.1:5188', browserName: 'chromium', timezoneId: 'Asia/Manila',
    reducedMotion: 'reduce', serviceWorkers: 'block', screenshot: 'only-on-failure', trace: 'retain-on-failure'},
  webServer: {command: '../.venv/bin/python ../scripts/test-submissions-server.py', url: 'http://127.0.0.1:5188', reuseExistingServer: false},
  reporter: 'list', workers: 1,
});
