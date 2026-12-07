// Anonymous public catalog rendering, only after Python's robots/access checks.
const { chromium } = require('../frontend/node_modules/playwright');
const fs = require('node:fs');
const {isolatedTransport} = require('./public-browser-transport.cjs');
let browser;
process.once('SIGTERM', () => browser ? browser.close().finally(() => process.exit(1)) : process.exit(1));

async function main() {
  const input = JSON.parse(fs.readFileSync(0, 'utf8'));
  const {url} = input;
  const transport = isolatedTransport(input);
  const catalogs = {
    'https://learn.microsoft.com/en-us/credentials/browse/': {
      selector: 'main a[href*="/credentials/applied-skills/"]',
      hosts: ['learn.microsoft.com', 'wcpstatic.microsoft.com'],
    },
    'https://www.netacad.com/catalogs/learn': {
      selector: 'a[href*="/trainings/"]',
      hosts: ['www.netacad.com', 'netacad.com'],
    },
  };
  const config = catalogs[url];
  if (!config) throw Error('Unreviewed learning catalog');
  browser = await chromium.launch();
  try {
    const context = await browser.newContext({ locale: 'en-US', serviceWorkers: 'block' });
    await context.routeWebSocket('**/*', socket => socket.close());
    let requests = 0;
    await context.route('**/*', route => {
      const request = route.request();
      const target = new URL(request.url());
      if (++requests > 250 || target.protocol !== 'https:' || !config.hosts.includes(target.hostname) ||
          !['GET', 'HEAD'].includes(request.method()) ||
          ['image', 'media', 'font'].includes(request.resourceType())) return route.abort();
      return transport(route);
    });
    const page = await context.newPage();
    const response = await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 15000 });
    if (!response || response.status() >= 400) throw Error('Catalog HTTP ' + response?.status());
    await page.locator(config.selector).first().waitFor({ state: 'visible', timeout: 25000 });
    if (page.url() !== url) throw Error('Catalog redirected away from its approved public root');
    const pages = [await page.content()];
    // Follow at most two visible Next controls. This is a bounded slice,
    // never an assertion that the whole vendor catalog was enumerated.
    if (new URL(url).hostname === 'learn.microsoft.com') {
      for (let i = 0; i < 2; i++) {
        const next = page.getByRole('button', { name: 'Next', exact: true });
        if (!await next.count() || !await next.isEnabled()) break;
        // Later pages can contain certification exams without Applied Skills.
        // Wait for the result list to change, not for a particular benefit type.
        const resultSelector = 'main a[href*="/credentials/"]';
        const previous = await page.locator(resultSelector).first().textContent();
        await next.click({ timeout: 3000 });
        await page.waitForFunction(({ selector, previous }) => {
          const link = document.querySelector(selector);
          return link && link.textContent !== previous;
        }, { selector: resultSelector, previous }, { timeout: 7000 });
        if (new URL(page.url()).origin !== new URL(url).origin ||
            new URL(page.url()).pathname !== new URL(url).pathname) throw Error('Catalog navigation left the approved root');
        pages.push(await page.content());
      }
    }
    const html = pages.join('\n');
    if (Buffer.byteLength(html) > 4000000) throw Error('Catalog exceeds size budget');
    process.stdout.write(JSON.stringify({ url, html, pages: pages.length }));
  } finally { await browser.close(); }
}
main().catch(error => {
  process.stderr.write(error.name === 'TimeoutError' ? 'Public catalog entries did not become readable; no empty result inferred' : String(error.message).split('\n')[0].slice(0, 300));
  process.exitCode = 1;
});
