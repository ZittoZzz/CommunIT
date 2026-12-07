// Render the existing vector logo, font and homepage copy into a social card.
// Run explicitly when the brand changes; snapshot builds copy the checked asset.
import {readFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {chromium} from '@playwright/test';

const publicRoot = new URL('../public/', import.meta.url);
const logo = readFileSync(new URL('brand/communit-cit.svg', publicRoot), 'utf8');
const font = readFileSync(new URL('fonts/manrope-latin.woff2', publicRoot)).toString('base64');
const browser = await chromium.launch({headless: true});
try {
  const page = await browser.newPage({viewport: {width: 1200, height: 630}, deviceScaleFactor: 1});
  await page.route('**/*', route => route.abort());
  await page.setContent(`<!doctype html><html lang="en"><head><style>
    @font-face{font-family:Manrope;src:url(data:font/woff2;base64,${font}) format('woff2');font-weight:200 800}
    *{box-sizing:border-box}body{margin:0;width:1200px;height:630px;background:#f8f7f3;color:#202126;font-family:Manrope,sans-serif;padding:68px 82px}
    .brand{display:flex;align-items:center;gap:20px;font-size:58px;font-weight:800;letter-spacing:-2.8px}
    svg{width:86px;height:86px;flex:none}h1{font-size:77px;line-height:1.09;letter-spacing:-4px;font-weight:750;margin:48px 0 22px}h1 span{color:#0909ae}
    p{font-size:28px;line-height:1.5;margin:0;max-width:870px;color:#4c505a}
    .foot{position:absolute;left:82px;right:82px;bottom:48px;border-top:1px solid #cbcdd1;padding-top:18px;font-size:19px;letter-spacing:.1px;color:#4c505a}
  </style></head><body><div class="brand">${logo}<span>CommunIT</span></div>
    <h1>Find your next<br/><span>community</span></h1>
    <p>Tech meetups, workshops and competitions<br/>across the Philippines.</p>
    <div class="foot">Events · Courses · Communities</div>
  </body></html>`);
  await page.evaluate(() => document.fonts.ready);
  if (await page.evaluate(() => document.documentElement.scrollWidth !== 1200 || document.documentElement.scrollHeight !== 630)) {
    throw new Error('Social card must fit its 1200 × 630 canvas.');
  }
  await page.screenshot({path: fileURLToPath(new URL('brand/communit-share.png', publicRoot))});
} finally { await browser.close(); }
