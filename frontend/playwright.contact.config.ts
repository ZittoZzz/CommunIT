import {defineConfig} from '@playwright/test';
export default defineConfig({
  testDir:'./e2e', testMatch:['contact.spec.ts','event-submissions.spec.ts','submission-rules.spec.ts'],
  outputDir:'../data/contact-intake-2026-12-09/browser-results',
  use:{baseURL:'http://127.0.0.1:5196',browserName:'chromium',timezoneId:'Asia/Manila',serviceWorkers:'block',screenshot:'only-on-failure',trace:'retain-on-failure'},
  webServer:{command:'npm run preview -- --port 5196 --strictPort --outDir ../data/contact-intake-2026-12-09/build',url:'http://127.0.0.1:5196',reuseExistingServer:false},
  reporter:'list',workers:1,
});
