import {test, expect, type Locator, type Page} from './beta-fixtures';

test.beforeEach(async ({page}) => {
  await page.route('**/api/opportunities', route => route.fulfill({json: {opportunities: []}}));
});

const contactEmail = (process.env.CONTACT_TEST_EMAIL ?? 'communit.philippines@gmail.com').trim();
const event = {
  id:'saved event /?&=#+%', name:'Cloud & code\nWorkshop / Q&A', organizer:'Community builders',
  region:'NCR', geography:'PH', status:'scheduled', section:'upcoming',
  start:{value:'2035-12-01', precision:'date'}, end:null, deadline:null,
  registration_status:'open', notices:[], announcements:[],
  organizer_event_url:'https://organizer.example/workshop', announcement_url:'https://organizer.example/announcement',
  summary:'Bring questions about building software with your community.', topics:['software_development'], format:'online',
};
const second = {...event, id:'second-event', name:'Another community workshop'};
const past = {...event, id:'past event/&', name:'Past community meetup', section:'finished', status:'finished'};
const payload = {events:[event, second, past], generated_at:'2035-11-01T00:00:00Z'};
const cleanName = (name:string) => name.replace(/[\r\n]+/g, ' ');
const permalink = (page:Page, id:string) => new URL('/?' + new URLSearchParams({event:id}), page.url()).href;
const correction = (page:Page) => page.getByRole('link', {name:'Report a correction', exact:true});

async function fixture(page:Page) {
  await page.emulateMedia({reducedMotion:'reduce'});
  await page.route('**/api/events', route => route.fulfill({json:payload}));
  await page.route('**/api/public-sources', route => route.fulfill({json:{communities:[], platforms:[]}}));
  await page.addInitScript(() => {
    Reflect.set(window, 'contactActivations', []);
    // Exercise native keyboard activation without launching an external email application.
    document.addEventListener('click', event => {
      const link = (event.target as Element | null)?.closest('a[href^="mailto:"]');
      if (!link) return;
      event.preventDefault();
      Reflect.get(window, 'contactActivations').push(link.getAttribute('href'));
    }, true);
  });
}

async function emailUrl(link:Locator) {
  const href = await link.getAttribute('href');
  expect(href).toBeTruthy();
  expect(href).not.toMatch(/[\r\n]/);
  const url = new URL(href!);
  expect(url.protocol).toBe('mailto:');
  expect(decodeURIComponent(url.pathname)).toBe(contactEmail);
  return url;
}

async function expectEventContext(page:Page, item:typeof event) {
  const url = await emailUrl(correction(page));
  expect([...url.searchParams.keys()].sort()).toEqual(['body', 'subject']);
  expect(url.searchParams.get('subject')).toBe(`Correction: ${cleanName(item.name)}`);
  expect(url.searchParams.get('subject')).not.toMatch(/[\r\n]/);
  const body = url.searchParams.get('body')!;
  expect(body).toContain(`Event: ${cleanName(item.name)}`);
  expect(body).toContain(`CommunIT link: ${permalink(page, item.id)}`);
  expect(body).not.toContain(item.organizer_event_url);
  expect(body).toMatch(/details, venue, signup link, or removal/i);
  expect(body).toMatch(/supporting details, if available/i);
  const linkLine = body.split(/\r?\n/).find(line => line.startsWith('CommunIT link: '))!;
  const eventUrl = new URL(linkLine.slice('CommunIT link: '.length));
  expect(eventUrl.origin).toBe(new URL(page.url()).origin);
  expect(eventUrl.pathname).toBe('/');
  expect([...eventUrl.searchParams.entries()]).toEqual([['event', item.id]]);
  expect(eventUrl.hash).toBe('');
  return url.href;
}

test('an explicitly disabled inbox leaves contact actions absent on the board, event and source page', async ({page}) => {
  test.skip(Boolean(contactEmail), 'Set CONTACT_TEST_EMAIL and VITE_CONTACT_EMAIL to empty strings to check the disabled state.');
  await fixture(page);
  await page.goto('/');
  await expect(page.locator('.explore-select')).toHaveCount(2);
  await expect(page.locator('a[href^="mailto:"]')).toHaveCount(0);
  await page.getByRole('link', {name:second.name, exact:true}).click();
  await expect(page.locator('#paper-title')).toHaveText(second.name);
  await expect(correction(page)).toHaveCount(0);
  await expect(page.locator('.event-correction')).toHaveCount(0);
  await page.goto('/?view=sources');
  await expect(page.locator('.source-page')).toBeVisible();
  await expect(page.locator('a[href^="mailto:"]')).toHaveCount(0);
});

test('configured general contact links use the same inbox without adding event context', async ({page}) => {
  test.skip(!contactEmail, 'Contact is explicitly disabled for this run.');
  await fixture(page);
  await page.goto('/');
  const boardLink = page.locator('.warm-footer').getByRole('link', {name:'Contact us by email', exact:true});
  await expect(boardLink).toBeVisible();
  const boardUrl = await emailUrl(boardLink);
  expect([...boardUrl.searchParams.keys()]).toEqual(['subject']);
  expect(boardUrl.searchParams.get('subject')).toBe('CommunIT enquiry');
  await page.getByRole('link', {name:'Sources', exact:true}).click();
  const sourceLink = page.locator('.source-page-footer').getByRole('link', {name:'Contact us by email', exact:true});
  await expect(sourceLink).toBeVisible();
  expect((await emailUrl(sourceLink)).href).toBe(boardUrl.href);
  await expect(correction(page)).toHaveCount(0);
});

test('correction email safely encodes the saved event and updates when another event is selected', async ({page}) => {
  test.skip(!contactEmail, 'Contact is explicitly disabled for this run.');
  await fixture(page);
  await page.goto('/?tracking=discard#top');
  await page.getByRole('link', {name:cleanName(event.name), exact:true}).click();
  await expect(correction(page)).toBeVisible();
  const firstHref = await expectEventContext(page, event);
  expect(await page.locator('.actions').evaluate(actions => Boolean(actions.compareDocumentPosition(document.querySelector('.event-correction')!) & Node.DOCUMENT_POSITION_FOLLOWING))).toBe(true);
  await expect(page.getByRole('link', {name:/^View organizer’s page/})).toHaveAttribute('href', event.organizer_event_url);
  await page.keyboard.press('Escape');
  await page.getByRole('link', {name:second.name, exact:true}).click();
  const secondHref = await expectEventContext(page, second);
  expect(secondHref).not.toBe(firstHref);
  expect(decodeURIComponent(secondHref)).not.toContain(cleanName(event.name));
});

test('direct Past permalinks retain correction context and unavailable events have no correction action', async ({page}) => {
  test.skip(!contactEmail, 'Contact is explicitly disabled for this run.');
  await fixture(page);
  await page.goto('/?view=sources&event=' + encodeURIComponent(past.id));
  await expect(page.locator('#paper-title')).toHaveText(past.name);
  await expectEventContext(page, past);
  await page.getByRole('button', {name:'Back to events', exact:true}).click();
  await expect(page.locator('#warm-board-title')).toBeFocused();
  await expect(page.locator('#warm-board-title')).toHaveText('Upcoming events');
  await expect(page.getByRole('link', {name:past.name, exact:true})).toHaveCount(0);
  for (const id of ['missing-event', '']) {
    await page.goto('/?event=' + encodeURIComponent(id));
    await expect(page.getByRole('heading', {name:'Event unavailable', exact:true})).toBeVisible();
    await expect(correction(page)).toHaveCount(0);
    await expect(page.locator('.event-correction')).toHaveCount(0);
  }
});

test('contact actions fit desktop and narrow phones with visible keyboard and forced-colors focus', async ({page}) => {
  test.skip(!contactEmail, 'Contact is explicitly disabled for this run.');
  await fixture(page);
  for (const width of [1440, 390, 320]) {
    await page.setViewportSize({width, height:844});
    await page.emulateMedia({forcedColors:'none'});
    for (const [path, selector] of [
      ['/', '.warm-footer .contact-link'],
      ['/?event=' + encodeURIComponent(event.id), '.event-correction .contact-link'],
      ['/?view=sources', '.source-page-footer .contact-link'],
    ]) {
      await page.goto(path);
      const link = page.locator(selector);
      await expect(link).toBeVisible();
      await link.scrollIntoViewIfNeeded();
      const box = (await link.boundingBox())!;
      expect(box.height).toBeGreaterThanOrEqual(44);
      expect(box.width).toBeGreaterThanOrEqual(44);
      expect(box.x).toBeGreaterThanOrEqual(0);
      expect(box.x + box.width).toBeLessThanOrEqual(width + 1);
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
      await link.focus();
      await page.keyboard.press('Enter');
      await expect(link).toBeFocused();
      expect(await page.evaluate(() => Reflect.get(window, 'contactActivations'))).toEqual([await link.getAttribute('href')]);
      expect(await link.evaluate(element => parseFloat(getComputedStyle(element).outlineWidth))).toBeGreaterThan(0);
      await page.emulateMedia({forcedColors:'active'});
      await expect(link).toBeFocused();
      expect(await link.evaluate(element => parseFloat(getComputedStyle(element).outlineWidth))).toBeGreaterThan(0);
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
      await page.emulateMedia({forcedColors:'none'});
    }
  }
});
