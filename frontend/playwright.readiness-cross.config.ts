import {defineConfig} from '@playwright/test';
import path from 'node:path';
export default defineConfig({
 timeout:60000,
 testDir:'./e2e',testMatch:['readiness-improvements.spec.ts'],
 outputDir:'../data/readiness-improvements-2026-12-06/cross-browser-results',
 use:{baseURL:'http://127.0.0.1:5191',timezoneId:'Asia/Manila',serviceWorkers:'block',screenshot:'only-on-failure',trace:'retain-on-failure'},
 projects:[{name:'firefox',use:{browserName:'firefox'}},{name:'webkit',use:{browserName:'webkit',launchOptions:{executablePath:path.resolve('../data/readiness-improvements-2026-12-06/browser-libs/webkit.sh')}}}],
 reporter:[['list'],['json',{outputFile:'../data/readiness-improvements-2026-12-06/cross-browser-report.json'}]],workers:1,
});
