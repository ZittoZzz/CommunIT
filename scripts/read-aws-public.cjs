// Anonymous rendering of reviewed AWS public routes. No account, clicks,
// private API requests, persistent browser storage, or submitted login forms.
const { chromium } = require('../frontend/node_modules/playwright');
const fs = require('node:fs');
const {isolatedTransport} = require('./public-browser-transport.cjs');
let activeBrowser;
process.once('SIGTERM', () => {
  if (activeBrowser) activeBrowser.close().finally(() => process.exit(1));
  else process.exit(1);
});

async function main() {
  const input = JSON.parse(fs.readFileSync(0, 'utf8'));
  const {url} = input;
  const transport = isolatedTransport(input);
  const target = new URL(url);
  if (target.origin !== 'https://builder.aws.com' || target.username || target.password ||
      !/^\/connect\/(events|event\/[0-9a-f-]{36})$/.test(target.pathname)) throw Error('Unsupported public AWS route');
  const directory = target.pathname === '/connect/events';
  if (target.hash || (directory ? target.search !== '?country=PH' : target.search !== ''))
    throw Error('Unreviewed AWS public query');
  const browser = await chromium.launch();
  activeBrowser = browser;
  try {
    const context = await browser.newContext({ locale: 'en-US', timezoneId: 'Asia/Manila',
      userAgent: 'Mozilla/5.0 CTFFinderPH/1.0 (public event collection)', serviceWorkers: 'block' });
    await context.routeWebSocket('**/*', socket => socket.close());
    let requests = 0;
    await context.route('**/*', route => {
      const request = route.request();
      const parsed = new URL(request.url());
      const allowed = /(^|\.)(builder\.aws\.com|amazonaws\.com|cloudfront\.net|aws\.dev|awsstatic\.com|aws\.com|aws\.amazon\.com)$/.test(parsed.hostname) || parsed.hostname === 'us-east-1.signin.aws';
      if (++requests > 1000 || !allowed || !['https:'].includes(parsed.protocol) ||
          ['image', 'media', 'font'].includes(request.resourceType()) ||
          (request.isNavigationRequest() && parsed.origin !== target.origin && parsed.hostname !== 'us-east-1.signin.aws')) return route.abort();
      return transport(route);
    });
    const page = await context.newPage();
    const response = await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 15000 });
    if (!response || response.status() >= 400) throw Error('AWS HTTP ' + response?.status());
    const ready = isDirectory => {
      const main = document.querySelector('main');
      if (!main || !main.querySelector('h1')) return false;
      if (isDirectory) return !!main.querySelector('a[href*="/connect/event/"]') || /No events found/.test(main.innerText);
      return !!main.querySelector('[role="tabpanel"][id$="-about-panel"]') && /GMT[+-]\d/.test(main.innerText) &&
        [...main.querySelectorAll('h3')].some(h => h.textContent.trim() === 'Location');
    };
    // The site's own first-visit anonymous check can return login_required
    // to the public home page. No login is attempted. Resume the requested
    // public route once after that explicit anonymous result; a login wall,
    // challenge, error or second redirect remains a failure.
    const anonymousReturn = () => location.hostname === 'builder.aws.com' &&
      new URL(location.href).searchParams.get('error') === 'login_required';
    await Promise.race([page.waitForFunction(ready, directory, { timeout: 25000 }),
      page.waitForFunction(anonymousReturn, null, { timeout: 25000 })]);
    if (new URL(page.url()).searchParams.get('error') === 'login_required') {
      const retry = await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 15000 });
      if (!retry || retry.status() >= 400) throw Error('AWS public page unavailable after anonymous return');
      await page.waitForFunction(ready, directory, { timeout: 20000 });
    }
    if (page.url() !== url) throw Error('AWS redirected away from the requested public page');
    const html = await page.content();
    if (Buffer.byteLength(html) > 4000000) throw Error('AWS rendered page exceeds size limit');
    const warnings = [];
    if (directory) {
      const main = page.locator('main');
      if (!await main.getByText('Philippines', { exact: true }).count()) throw Error('AWS country filter was not rendered');
      if (await main.locator('button').filter({ hasText: /^(Load more|Show more|Next)$/i }).count())
        warnings.push('AWS directory has additional pages; only the visible slice was inspected');
    }
    process.stdout.write(JSON.stringify({ html, warnings, url: page.url() }));
  } finally { await browser.close(); }
}
main().catch(error => { process.stderr.write(error.name === 'TimeoutError' ? 'AWS public content did not become readable before timeout' : String(error.message).split('\n')[0].slice(0, 400)); process.exitCode = 1; });
