import {test, expect} from '@playwright/test';

const route = '/';
const event = {id:'workshop', name:'Software workshop', organizer:'Community builders', region:'NCR', geography:'PH', status:'scheduled', section:'upcoming', start:{value:'2035-12-01', precision:'date'}, end:null, deadline:null, registration_status:'open', notices:[], announcements:[], announcement_url:'https://example.org/event', summary:'A saved community announcement.', topics:['software_development'], format:'online'};
const payload = {events:[event, {...event, id:'past', name:'Past meetup', section:'finished'}], generated_at:'2035-11-01T00:00:00Z'};
const source = {name:'Community Builders', context:'A public community calendar.', url:'https://community.example/events/', destination:'Community calendar'};
const catalogue = {communities:[source], platforms:[{...source,name:'Event discovery',url:'https://directory.example/events/'}]};

test.beforeEach(async ({page}) => {
  await page.route('**/api/public-sources', r => r.fulfill({json:catalogue}));
});

test('source masthead opens a reading page and restores filters, focus, scroll and history', async ({page}) => {
  let requests = 0;
  await page.route('**/api/events', r => {requests++; return r.fulfill({json:payload});});
  await page.goto(route);
  await page.getByRole('button', {name:'Filters', exact:true}).click();
  await page.getByRole('tab', {name:/Past/}).click();
  await page.getByRole('searchbox').fill('Past');
  const initialRequests = requests;
  const link = page.locator('.intro-sources-link');
  await link.scrollIntoViewIfNeeded();
  const scroll = await page.evaluate(() => scrollY);
  await link.click();
  await expect(page.getByRole('heading', {name:'Sources & method', exact:true})).toBeFocused();
  await expect(page.locator('.intro-hero')).toBeHidden();
  await page.getByRole('link', {name:'How we check', exact:true}).click();
  await expect(page.locator('#how-we-check')).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(link).toBeFocused();
  expect(Math.abs(await page.evaluate(() => scrollY) - scroll)).toBeLessThan(3);
  await expect(page.getByRole('searchbox')).toHaveValue('Past');
  await expect(page.getByRole('tab', {name:/Past/})).toHaveAttribute('aria-selected', 'true');
  await page.goForward();
  await expect(page.locator('.source-page')).toBeVisible();
  await page.goBack();
  await expect(link).toBeFocused();
  expect(Math.abs(await page.evaluate(() => scrollY) - scroll)).toBeLessThan(3);
  await link.click();
  await page.getByRole('button', {name:'Back to events', exact:true}).first().click();
  await expect(link).toBeFocused();
  expect(Math.abs(await page.evaluate(() => scrollY) - scroll)).toBeLessThan(3);
  expect(requests).toBe(initialRequests);
  await page.getByRole('button', {name:'Past meetup', exact:true}).click();
  await expect(page.locator('#paper-title')).toHaveText('Past meetup');
  await expect(page.locator('#sources-footer')).toHaveCount(0);
  await page.getByRole('button', {name:'Back to events', exact:true}).click();
  await expect(page.locator('.explore-select')).toBeFocused();
});

test('top source entry restores zero scroll and its own focus through Back, Escape and history', async ({page}) => {
  let requests = 0;
  await page.emulateMedia({reducedMotion:'reduce'});
  await page.route('**/api/events', r => {requests++; return r.fulfill({json:payload});});
  await page.goto(route);
  await page.getByRole('button', {name:'Filters', exact:true}).click();
  await page.getByRole('tab', {name:/Past/}).click();
  await page.getByRole('searchbox').fill('Past');
  await page.evaluate(() => window.scrollTo({top:0, behavior:'instant'}));
  const entry = page.locator('.intro-sources-link');
  const initialRequests = requests;
  for (const close of ['button', 'escape', 'history']) {
    await expect.poll(() => page.evaluate(() => scrollY)).toBe(0);
    await entry.focus();
    await page.keyboard.press('Enter');
    await expect(page.getByRole('heading', {name:'Sources & method', exact:true})).toBeFocused();
    await expect(page.locator('.source-rows a')).toHaveCount(2);
    if (close === 'button') await page.getByRole('button', {name:'Back to events', exact:true}).first().click();
    else if (close === 'escape') await page.keyboard.press('Escape');
    else await page.goBack();
    await expect(entry).toBeFocused();
    await expect.poll(() => page.evaluate(() => scrollY)).toBe(0);
    await expect(page.getByRole('searchbox')).toHaveValue('Past');
    await expect(page.getByRole('tab', {name:/Past/})).toHaveAttribute('aria-selected', 'true');
    await page.goForward();
    await expect(page.getByRole('heading', {name:'Sources & method', exact:true})).toBeFocused();
    await page.goBack();
    await expect(entry).toBeFocused();
    await expect.poll(() => page.evaluate(() => scrollY)).toBe(0);
  }
  expect(requests).toBe(initialRequests);
});

for (const width of [1440, 390, 320]) test(`top source entry ${width}px: fits the masthead with a touch-sized target`, async ({page}) => {
  await page.setViewportSize({width, height:844});
  await page.emulateMedia({reducedMotion:'reduce'});
  await page.route('**/api/events', r => r.fulfill({json:payload}));
  await page.goto(route);
  await expect(page.locator('.explore-select')).toHaveCount(1);
  const entry = page.locator('.intro-sources-link');
  await expect(entry).toHaveAccessibleName('Sources');
  await expect(entry).toHaveAttribute('href', '?view=sources');
  await expect(entry).toBeInViewport();
  const box = (await entry.boundingBox())!;
  const masthead = (await page.locator('.intro-masthead').boundingBox())!;
  expect(box.height).toBeGreaterThanOrEqual(44);
  expect(box.width).toBeGreaterThanOrEqual(44);
  expect(box.x).toBeGreaterThanOrEqual(masthead.x);
  expect(box.y).toBeGreaterThanOrEqual(masthead.y);
  expect(box.x + box.width).toBeLessThanOrEqual(masthead.x + masthead.width + 1);
  expect(box.y + box.height).toBeLessThanOrEqual(masthead.y + masthead.height + 1);
  for (const sibling of ['.intro-logo', '.intro-place']) {
    const other = (await page.locator(sibling).boundingBox())!;
    const overlaps = box.x < other.x + other.width && box.x + box.width > other.x && box.y < other.y + other.height && box.y + box.height > other.y;
    expect(overlaps).toBe(false);
  }
  const logo = page.locator('.intro-logo');
  const logoBox = (await logo.boundingBox())!;
  const nameBox = (await logo.locator('span').boundingBox())!;
  expect(logoBox.x + logoBox.width).toBeCloseTo(nameBox.x + nameBox.width, 0);
  expect(logoBox.height).toBeGreaterThanOrEqual(44);
  const emptyPoint = {x: logoBox.x + logoBox.width + 16, y: logoBox.y + logoBox.height / 2};
  expect(await page.evaluate(({x, y}) => !!document.elementFromPoint(x, y)?.closest('a, button'), emptyPoint)).toBe(false);
  const documentMarker = await page.evaluate(() => { document.documentElement.dataset.clickCheck = 'retained'; return location.href; });
  await page.mouse.click(emptyPoint.x, emptyPoint.y);
  await expect(page.locator('html')).toHaveAttribute('data-click-check', 'retained');
  expect(page.url()).toBe(documentMarker);
  expect(await entry.evaluate(e => getComputedStyle(e).color)).toBe(await page.locator('.intro-place').evaluate(e => getComputedStyle(e).color));
  expect(await entry.evaluate(e => getComputedStyle(e).textDecorationLine)).toContain('underline');
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await expect(page.locator('#sources-footer')).toHaveCount(0);
  await entry.click();
  await expect(page.getByRole('heading', {name:'Sources & method', exact:true})).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(entry).toBeFocused();
  await expect.poll(() => page.evaluate(() => scrollY)).toBe(0);
});

test('source entry retains its native destination for modified clicks', async ({page}) => {
  let catalogueRequests = 0;
  await page.route('**/api/public-sources', r => {catalogueRequests++; return r.fulfill({json:catalogue});});
  await page.route('**/api/events', r => r.fulfill({json:payload}));
  await page.goto(route);
  await expect(page.locator('.explore-select')).toHaveCount(1);
  for (const selector of ['.intro-sources-link']) {
    const entry = page.locator(selector);
    await expect(entry).toHaveAttribute('href', '?view=sources');
    for (const modifiers of [{ctrlKey:true}, {metaKey:true}, {shiftKey:true}, {altKey:true}, {button:1}]) {
      const intercepted = await entry.evaluate((element, init) => {
        let prevented = false;
        // Observe React's decision, then suppress the browser action so this check opens no extra tabs.
        document.addEventListener('click', event => {prevented = event.defaultPrevented; event.preventDefault();}, {once:true});
        element.dispatchEvent(new MouseEvent('click', {bubbles:true, cancelable:true, ...init}));
        return prevented;
      }, modifiers);
      expect(intercepted).toBe(false);
      await expect(page.locator('.source-page')).toHaveCount(0);
    }
  }
  await expect(page).not.toHaveURL(/[?&]view=sources/);
  expect(catalogueRequests).toBe(0);
});

for (const width of [1440, 390, 320]) test(`source page ${width}px: readable links, responsive layout, direct entry and return`, async ({page}) => {
  const errors: string[] = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.setViewportSize({width, height:844});
  await page.emulateMedia({reducedMotion:'reduce'});
  await page.route('**/api/events', r => r.fulfill({json:payload}));
  await page.goto(route+'?view=sources');
  await expect(page.getByRole('heading', {name:'Sources & method', exact:true})).toBeVisible();
  await expect(page.getByRole('link', {name:'CommunIT', exact:true})).toHaveCount(1);
  await expect(page.locator('.source-rows a')).toHaveCount(catalogue.communities.length + catalogue.platforms.length);
  for (const link of await page.locator('.source-rows a').all()) {
    expect(await link.getAttribute('href')).toMatch(/^https:\/\//);
    await expect(link).toHaveAttribute('rel', 'noopener noreferrer');
    expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
  }
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await page.getByRole('button', {name:'Back to events', exact:true}).first().click();
  await expect(page.locator('.intro-sources-link')).toBeFocused();
  await expect(page.locator('.source-page')).toHaveCount(0);
  await expect.poll(() => page.evaluate(() => scrollY)).toBe(0);
  await page.locator('.explore-footer').scrollIntoViewIfNeeded();
  await page.screenshot({path:`../data/remove-source-section/board-bottom-${width}.png`});
  expect(errors).toEqual([]);
});

test('source explanation remains available when event loading fails, including keyboard and forced colors', async ({page}) => {
  await page.emulateMedia({forcedColors:'active', reducedMotion:'reduce'});
  await page.route('**/api/events', r => r.abort());
  await page.goto(route);
  const link = page.locator('.intro-sources-link');
  await link.focus();
  await page.keyboard.press('Enter');
  await expect(page.getByRole('heading', {name:'Sources & method', exact:true})).toBeFocused();
  await expect(page.locator('.source-rows a')).toHaveCount(2);
  await page.keyboard.press('Tab');
  await expect(page.getByRole('link', {name:'Community sources', exact:true})).toBeFocused();
  await expect(page.getByRole('link', {name:'Community sources', exact:true})).toHaveCSS('outline-style', 'solid');
  await page.keyboard.press('Escape');
  await expect(link).toBeFocused();
});

test('main board offers source credits and loads them only when opened', async ({page}) => {
  let catalogueRequests = 0;
  await page.route('**/api/public-sources', r => {catalogueRequests++; return r.fulfill({json:catalogue});});
  await page.route('**/api/events', r => r.fulfill({json:payload}));
  await page.goto('/');
  await expect(page.locator('.explore-select')).toHaveCount(1);
  await expect(page.locator('#sources-footer')).toHaveCount(0);
  await expect(page.locator('.source-page')).toHaveCount(0);
  expect(catalogueRequests).toBe(0);
  await page.locator('.intro-sources-link').click();
  await expect(page.locator('.source-rows a')).toHaveCount(2);
  await expect(page.getByText(/prototype/i)).toHaveCount(0);
  await expect(page.getByRole('link', {name:'CommunIT',exact:true})).toHaveAttribute('href', '/');
});

test('new sources appear on reopen and removal appears on refresh without changing page code', async ({page}) => {
  await page.setViewportSize({width:320,height:844});
  let current = structuredClone(catalogue);
  let requests = 0;
  await page.route('**/api/public-sources', r => {requests++; return r.fulfill({json:current});});
  await page.route('**/api/events', r => r.fulfill({json:payload}));
  await page.goto(route);
  await expect(page.locator('.explore-select')).toHaveCount(1);
  expect(requests).toBe(0);
  await page.locator('.intro-sources-link').click();
  await expect(page.locator('.source-rows a')).toHaveCount(2);
  await page.getByRole('button', {name:'Back to events',exact:true}).first().click();
  current.communities.push({...source,name:'New provincial student community with a long wrapping public name',url:'https://new.example/events/'});
  await page.locator('.intro-sources-link').click();
  await expect(page.locator('.source-rows a')).toHaveCount(3);
  await expect(page.getByRole('link', {name:/New provincial student community/})).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  current.communities.shift();
  const refresh = page.getByRole('button', {name:'Refresh sources',exact:true});
  await refresh.click();
  await expect(page.locator('.source-rows a')).toHaveCount(2);
  await expect(page.getByRole('link', {name:/^Community Builders/})).toHaveCount(0);
  await expect(refresh).toBeFocused();
});

test('catalogue loading, error, retry and empty states keep the method readable', async ({page}) => {
  await page.setViewportSize({width:390,height:844});
  let available = false;
  let release: (() => void)[] = [];
  let hold = true;
  let requests = 0;
  await page.route('**/api/public-sources', async r => {
    requests++;
    if (hold) await new Promise<void>(resolve => release.push(resolve));
    await r.fulfill(available ? {json:catalogue} : {status:503,json:{message:'Internal details must not be rendered'}});
  });
  await page.route('**/api/events', r => r.fulfill({json:payload}));
  await page.goto(route+'?view=sources');
  await expect(page.getByText('Loading public sources…', {exact:true})).toBeVisible();
  await expect(page.getByRole('heading', {name:'How we check',exact:true})).toBeVisible();
  const checking = page.getByRole('button', {name:'Checking sources…',exact:true});
  await expect(checking).toHaveAttribute('aria-disabled', 'true');
  await checking.focus();
  const pendingRequests = requests;
  await page.keyboard.press('Enter');
  await expect(checking).toBeFocused();
  expect(requests).toBe(pendingRequests);
  hold = false; release.forEach(resolve => resolve());
  await expect(page.getByText('Couldn’t load the source list. Please try again.',{exact:true})).toBeVisible();
  await expect(page.getByText('Internal details must not be rendered')).toHaveCount(0);
  await page.locator('.source-content').screenshot({path:'../data/source-sharing-adoption/source-error-390.png'});
  available = true;
  await page.getByRole('button', {name:'Retry sources',exact:true}).click();
  await expect(page.locator('.source-rows a')).toHaveCount(2);
  await expect(page.getByRole('button', {name:'Refresh sources',exact:true})).toBeFocused();
  await page.route('**/api/public-sources', r => r.fulfill({json:{communities:[],platforms:[]}}));
  await page.getByRole('button', {name:'Refresh sources',exact:true}).click();
  await expect(page.getByText('No public sources are listed yet. Each event still links to its organizer.')).toBeVisible();
  await expect(page.locator('.source-rows a')).toHaveCount(0);
  await expect(page.getByRole('link', {name:'Community sources',exact:true})).toHaveCount(0);
  await expect(page.getByRole('link', {name:'Discovery platforms',exact:true})).toHaveCount(0);
});

test('malformed catalogue is an error and a failed refresh retains the last loaded list', async ({page}) => {
  await page.route('**/api/events', r => r.fulfill({json:payload}));
  await page.goto(route+'?view=sources');
  await expect(page.locator('.source-rows a')).toHaveCount(2);
  await page.route('**/api/public-sources', r => r.fulfill({json:{communities:[{...source,url:'javascript:alert(1)'}],platforms:[]}}));
  await page.getByRole('button', {name:'Refresh sources',exact:true}).click();
  await expect(page.getByText('Couldn’t update sources. Showing the last loaded list.')).toBeVisible();
  await expect(page.locator('.source-rows a')).toHaveCount(2);
  await expect(page.locator('a[href^="javascript:"]')).toHaveCount(0);
});

test('closing a pending source request allows reopening with current data', async ({page}) => {
  let release!: () => void;
  let held = false;
  let finished!: () => void;
  const firstFinished = new Promise<void>(resolve => {finished = resolve;});
  await page.route('**/api/public-sources', async r => {
    if (!held) {
      held = true;
      await new Promise<void>(resolve => {release = resolve;});
      try {await r.fulfill({json:{communities:[],platforms:[]}});} finally {finished();}
    } else await r.fulfill({json:catalogue});
  });
  await page.route('**/api/events', r => r.fulfill({json:payload}));
  await page.goto(route);
  const entry = page.locator('.intro-sources-link');
  await entry.click();
  await expect.poll(() => held).toBe(true);
  await page.keyboard.press('Escape');
  await expect(entry).toBeFocused();
  await entry.click();
  await expect(page.locator('.source-rows a')).toHaveCount(2);
  release();
  await firstFinished;
  await expect(page.locator('.source-rows a')).toHaveCount(2);
  await expect(page.getByText('No public sources are listed yet. Each event still links to its organizer.')).toHaveCount(0);
});

for (const id of ['workshop', 'unavailable']) test(`event links take precedence over a mixed sources URL: ${id}`, async ({page}) => {
  let catalogueRequests = 0;
  await page.route('**/api/public-sources', r => {catalogueRequests++; return r.fulfill({json:catalogue});});
  await page.route('**/api/events', r => r.fulfill({json:payload}));
  await page.goto(`/?view=sources&event=${id}`);
  await expect(page.locator('#paper-title')).toHaveText(id === 'workshop' ? event.name : 'Event unavailable');
  await expect(page.locator('.source-page')).toHaveCount(0);
  expect(catalogueRequests).toBe(0);
  await page.keyboard.press('Escape');
  await expect(page.locator('.explore-detail')).toHaveCount(0);
  await expect(page).not.toHaveURL(/[?&](event|view)=/);
  await page.locator('.intro-sources-link').click();
  await expect(page.locator('.source-page')).toBeVisible();
  await expect(page.locator('.source-rows a')).toHaveCount(2);
});

test('event and source history return to their own views without losing board context', async ({page}) => {
  await page.route('**/api/events', r => r.fulfill({json:payload}));
  await page.goto(route);
  const card = page.getByRole('button', {name:event.name,exact:true});
  await card.click();
  await expect(page.locator('#paper-title')).toHaveText(event.name);
  await page.getByRole('button', {name:'Back to events',exact:true}).click();
  await expect(page.locator('.explore-select')).toBeFocused();
  const sources = page.locator('.intro-sources-link');
  await sources.click();
  await page.keyboard.press('Escape');
  await expect(sources).toBeFocused();
  await page.goForward();
  await expect(page.locator('.source-page')).toBeVisible();
  await page.goBack();
  await expect(sources).toBeFocused();
  await card.click();
  await expect(page.locator('#paper-title')).toBeFocused();
  await page.goBack();
  await expect(page.locator('.explore-select')).toBeFocused();
  await page.goForward();
  await expect(page.locator('#paper-title')).toBeFocused();
  await expect(page.locator('.source-page')).toHaveCount(0);
  await page.keyboard.press('Escape');
  await expect(page.locator('.explore-select')).toBeFocused();
});
