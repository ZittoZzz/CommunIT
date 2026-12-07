import {defineConfig} from '@playwright/test';
import path from 'node:path';

export default defineConfig({
  testDir: './e2e', testMatch: ['event-submissions-live.spec.ts', 'owner-publications.spec.ts', 'submission-rules.spec.ts'],
  outputDir: '../data/readiness-improvements-2026-12-06/live-browser-results',
  use: {baseURL: 'http://127.0.0.1:5188', browserName: 'chromium', timezoneId: 'Asia/Manila',
    reducedMotion: 'reduce', serviceWorkers: 'block', screenshot: 'only-on-failure', trace: 'retain-on-failure'},
  webServer: {command: '../.venv/bin/python ../scripts/test-submissions-server.py', url: 'http://127.0.0.1:5188', reuseExistingServer: false,
    env: {COMMUNIT_SUBMISSION_NOTIFICATION_TRANSPORT: 'disabled', COMMUNIT_SUBMISSION_WEBHOOK_URL: '',
      COMMUNIT_SUBMISSIONS_TEST_BUILD: path.resolve('../data/readiness-improvements-2026-12-06/build')}},
  reporter: 'list', workers: 1,
});
