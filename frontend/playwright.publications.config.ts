import {defineConfig} from '@playwright/test';
import path from 'node:path';

export default defineConfig({
  testDir: './e2e', testMatch: ['event-submissions-live.spec.ts', 'owner-publications.spec.ts', 'event-submissions.spec.ts'],
  outputDir: '../data/submission-publication-2026-12-05/browser-results',
  use: {baseURL: 'http://127.0.0.1:5188', browserName: 'chromium', timezoneId: 'Asia/Manila',
    reducedMotion: 'reduce', serviceWorkers: 'block', screenshot: 'only-on-failure', trace: 'retain-on-failure'},
  webServer: {command: '../.venv/bin/python ../scripts/test-submissions-server.py', url: 'http://127.0.0.1:5188', reuseExistingServer: false,
    env: {COMMUNIT_SUBMISSIONS_TEST_BUILD: path.resolve('../data/submission-publication-2026-12-05/build')}},
  reporter: 'list', workers: 1,
});
