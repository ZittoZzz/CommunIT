import {defineConfig} from '@playwright/test';
export default defineConfig({
 testDir:'./e2e',testMatch:'accounts-live.spec.ts',
 outputDir:'../data/readiness-improvements-2026-12-06/account-live-results',
 use:{baseURL:'http://127.0.0.1:5186',browserName:'chromium',timezoneId:'Asia/Manila',serviceWorkers:'block',screenshot:'only-on-failure',trace:'retain-on-failure'},
 webServer:{command:'../.venv/bin/python ../scripts/test-accounts-server.py --port 5186 --build ../data/readiness-improvements-2026-12-06/build',url:'http://127.0.0.1:5186',reuseExistingServer:false,
 env:{COMMUNIT_SUBMISSION_NOTIFICATION_TRANSPORT:'disabled',COMMUNIT_SUBMISSION_WEBHOOK_URL:''}},
 reporter:'list',workers:1,
});
