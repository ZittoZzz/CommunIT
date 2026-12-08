import {test, expect, type Page} from './beta-fixtures';
import {eventCalendar} from '../src/event-calendar';
import type {Competition} from '../src/App';

const instant = (value: string) => ({raw: value, value, precision: 'datetime' as const, timezone: 'Asia/Manila'});
const event = {id: 'reading-one', name: 'Building useful tools for the community', organizer: 'Community builders', region: 'NCR', format: 'in_person', geography: 'PH', topics: ['software_development', 'ai_data'], status: 'scheduled', section: 'upcoming', start: instant('2035-12-14T12:00:00+08:00'), end: instant('2035-12-14T17:00:00+08:00'), registration_status: 'open', price: {kind: 'free'}, notices: [], announcements: [], announcement_url: 'https://example.org/event', source_credit: 'Community source', description: 'A full description with useful details.\n\nBring your curiosity and a laptop. This final paragraph must remain available.', verification: {last_event_page_checked_at: '2035-12-03T04:00:00Z'}} as Competition;
const second = {...event, id: 'reading-two', name: 'The next community workshop'};
async function setup(page: Page) {
  await page.emulateMedia({reducedMotion: 'reduce'});
  await page.route('**/api/events', route => route.fulfill({json: {events: [event, second, {...event, id: 'unrelated', name: 'Unrelated security meetup', topics: ['cybersecurity']}]}}));
  await page.route('**/api/opportunities', route => route.fulfill({json: {opportunities: []}}));
}

test('event details expose one organizer or registration action with the correct destination', async ({page}) => {
  await setup(page);
  const organizerUrl = 'https://example.org/organizer-event';
  const registrationUrl = 'https://example.org/register';
  for (const scenario of [
    {url: null, status: 'open', href: organizerUrl, label: 'View organizer’s page'},
    {url: registrationUrl, status: 'open', href: registrationUrl, label: 'Register'},
    {url: organizerUrl, status: 'open', href: organizerUrl, label: 'Register'},
    {url: 'javascript:alert(1)', status: 'open', href: organizerUrl, label: 'View organizer’s page'},
    {url: registrationUrl, status: 'approval_required', href: registrationUrl, label: 'Apply to attend'},
    {url: registrationUrl, status: 'closed', href: registrationUrl, label: 'View registration page'},
    {url: registrationUrl, status: 'unknown', href: registrationUrl, label: 'View registration page'},
  ]) {
    await page.route('**/api/events', route => route.fulfill({json: {events: [{...event, organizer_event_url: organizerUrl, registration_url: scenario.url, registration_status: scenario.status}]}}));
    await page.goto('/?event=reading-one');
    const actions = page.locator('.event-reading .actions');
    const external = actions.locator('a[target="_blank"]');
    await expect(external).toHaveCount(1);
    await expect(external).toHaveAttribute('href', scenario.href);
    await expect(external).toContainText(scenario.label);
    await expect(external).toHaveClass(/primary/);
    await expect(actions.getByRole('button', {name: 'Share', exact: true})).toHaveCount(1);
    await expect(actions.getByRole('button', {name: 'Add to calendar'})).toHaveCount(1);
  }
});

for (const legacy of [false, true]) test(`event taxonomy keeps its type without an audience row (${legacy ? 'legacy snapshot' : 'current API'})`, async ({page}) => {
  await setup(page);
  await page.setViewportSize({width: legacy ? 390 : 1440, height: 900});
  const taxonomy = {version: 1, type: 'training', cost: 'free', subsidized: false, cost_conflict: false, mode: 'onsite', region: 'NCR', ...(legacy ? {audience: ['professional']} : {})};
  await page.route('**/api/events', route => route.fulfill({json: {events: [{...event, taxonomy}]}}));
  await page.goto('/?event=reading-one');
  await expect(page.getByRole('list', {name: 'Event categories'})).toContainText('Training');
  await expect(page.locator('.event-reading')).not.toContainText('Professional');
  await expect(page.locator('.event-reading-requirements')).toHaveCount(0);
  await expect(page.getByRole('button', {name: 'Share', exact: true})).toHaveCount(1);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);

  await page.route('**/api/events', route => route.fulfill({json: {events: [{...event, taxonomy, eligibility: 'Bring a laptop.'}]}}));
  await page.reload();
  await expect(page.locator('.event-reading-requirements')).toContainText('Who can join');
  await expect(page.locator('.event-reading-requirements')).toContainText('Bring a laptop.');
  await expect(page.locator('.event-reading-requirements')).not.toContainText('Audience');
});

for (const width of [1440, 820, 390, 320]) test(`event reading has a coherent layout at ${width}px`, async ({page}) => {
  await setup(page);
  await page.setViewportSize({width, height: 900});
  await page.goto('/?event=reading-one');
  await expect(page.locator('#paper-title')).toHaveText(event.name);
  await expect(page.locator('.event-reading-essentials > .event-reading-heading #paper-title')).toHaveText(event.name);
  await expect(page.getByRole('list', {name: 'Event categories'})).toContainText('Software Development');
  const poster = await page.locator('.event-reading-poster').boundingBox();
  const actions = await page.locator('.event-reading .actions').boundingBox();
  const facts = await page.locator('.event-reading-essentials').boundingBox();
  const hero = await page.locator('.event-reading-layout').boundingBox();
  const content = await page.locator('.event-reading-content').boundingBox();
  const description = await page.locator('.event-description').boundingBox();
  const body = await page.locator('.event-detail-body').boundingBox();
  const evidence = await page.locator('.event-reading-evidence').boundingBox();
  expect(content!.y).toBeGreaterThan(hero!.y + hero!.height);
  if (width > 800) {
    expect(Math.abs(poster!.y + poster!.height - actions!.y - actions!.height)).toBeLessThan(2);
    expect(facts!.x).toBeGreaterThan(poster!.x + poster!.width);
    expect(Math.abs(description!.y - evidence!.y)).toBeLessThan(2);
    expect(evidence!.x).toBeGreaterThan(body!.x + body!.width);
  } else {
    expect(facts!.y).toBeGreaterThan(poster!.y + poster!.height);
    expect(evidence!.y).toBeGreaterThan(body!.y + body!.height);
  }
  await expect(page.locator('.event-description')).toContainText('This final paragraph must remain available.');
  await expect(page.locator('.event-reading-related a')).toHaveCount(1);
  await expect(page.getByRole('button', {name: 'Share', exact: true})).toHaveCount(1);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});

for (const rows of [2, 3]) test(`event actions align with portrait artwork with ${rows} fact rows`, async ({page}, testInfo) => {
  await setup(page);
  await page.setViewportSize({width: 1440, height: 1000});
  const imageUrl = 'https://example.org/aligned-poster.svg';
  await page.route(imageUrl, route => route.fulfill({contentType: 'image/svg+xml', body: '<svg xmlns="http://www.w3.org/2000/svg" width="600" height="900"><rect width="600" height="900" fill="#48635b"/></svg>'}));
  await page.route('**/api/events', route => route.fulfill({json: {events: [{...event, image_url: imageUrl, registration_status: rows === 3 ? 'approval_required' : 'unknown', eligibility: 'Bring a laptop.'}]}}));
  await page.goto('/?event=reading-one');
  await expect(page.locator('.event-reading-facts > div')).toHaveCount(rows);
  await page.evaluate(() => document.fonts.ready);
  await page.locator('.event-reading-poster img').evaluate((img: HTMLImageElement) => img.decode());
  const poster = await page.locator('.event-reading-poster img').boundingBox();
  const details = await page.locator('.event-reading-essentials').boundingBox();
  const actions = await page.locator('.event-reading .actions').boundingBox();
  const requirements = await page.locator('.event-reading-requirements').boundingBox();
  expect(Math.abs(poster!.y - details!.y)).toBeLessThan(2);
  expect(Math.abs(poster!.y + poster!.height - actions!.y - actions!.height)).toBeLessThan(2);
  expect(requirements!.y).toBeGreaterThan(actions!.y + actions!.height);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await page.screenshot({path: testInfo.outputPath(`aligned-${rows}-rows.png`)});
});

test('the date badge uses the event start in Philippine time and omits conflicting dates', async ({page}) => {
  await setup(page);
  const overnight = {...event, start: instant('2035-12-13T16:30:00Z'), end: instant('2035-12-13T18:00:00Z')};
  await page.route('**/api/events', route => route.fulfill({json: {events: [overnight]}}));
  await page.goto('/?event=reading-one');
  await expect(page.locator('.event-reading-date')).toHaveAttribute('datetime', '2035-12-14');
  await expect(page.locator('.event-reading-date')).toContainText('14');
  await expect(page.locator('.event-schedule')).toHaveText('Dec 14, 2035 · 12:30–2:00 AM PHT');
  await page.route('**/api/events', route => route.fulfill({json: {events: [{...overnight, status: 'date_conflict'}]}}));
  await page.reload();
  await expect(page.getByRole('heading', {name: 'Event unavailable'})).toBeVisible();
  await expect(page.locator('.event-reading-date')).toHaveCount(0);
  await expect(page.getByRole('button', {name: 'Add to calendar'})).toHaveCount(0);
});

test('related events retain the original listing return and download the current event', async ({page}) => {
  await setup(page);
  await page.goto('/');
  const original = page.getByRole('link', {name: event.name, exact: true});
  await original.scrollIntoViewIfNeeded();
  await original.click();
  await page.locator('.event-reading-related a').click();
  await expect(page.locator('#paper-title')).toHaveText(second.name);
  await expect(page.locator('#paper-title')).toBeFocused();
  await expect(page.getByRole('button', {name: 'Share', exact: true})).toHaveCount(1);
  await expect(page.getByRole('link', {name: 'Sign in to save', exact: true})).toHaveCount(0);
  const downloading = page.waitForEvent('download');
  await page.getByRole('button', {name: 'Add to calendar'}).click();
  const download = await downloading;
  expect(download.suggestedFilename()).toBe('communit-reading-two.ics');
  const stream = await download.createReadStream();
  const chunks: Buffer[] = [];
  for await (const chunk of stream!) chunks.push(chunk);
  const content = Buffer.concat(chunks).toString('utf8').replace(/\r\n /g, '');
  expect(content).toContain(`SUMMARY:${second.name}`);
  expect(content).toContain('DTSTART:20351214T040000Z');
  expect(content).toContain('DTEND:20351214T090000Z');
  expect(content).toContain('/?event=reading-two');
  await page.getByRole('button', {name: 'Back to events'}).click();
  await expect(original).toBeFocused();
});

test('unknown details remain explicit and unsafe schedules have no calendar action', async ({page}) => {
  await setup(page);
  await page.route('**/api/events', route => route.fulfill({json: {events: [{...event, start: {raw: '2035-12-14', value: '2035-12-14', precision: 'date', timezone: null}, end: null, status: 'cancelled', price: {kind: 'unknown'}, registration_status: 'unknown', image_url: 'https://example.org/broken.png'}]}}));
  await page.route('https://example.org/broken.png', route => route.abort());
  await page.goto('/?event=reading-one');
  await expect(page.locator('.event-schedule')).toHaveText('Dec 14, 2035');
  await expect(page.locator('.event-reading-date')).toHaveAttribute('datetime', '2035-12-14');
  await expect(page.locator('.paper-status')).toHaveText('Cancelled');
  await expect(page.locator('.event-reading-facts .price-detail')).toHaveCount(0);
  await expect(page.locator('.event-reading-facts')).not.toContainText('Cost not confirmed');
  await expect(page.getByRole('button', {name: 'Add to calendar'})).toHaveCount(0);
  await expect(page.locator('.event-reading .event-image-placeholder')).toBeVisible();
  await page.emulateMedia({forcedColors: 'active'});
  await expect(page.locator('.event-reading .event-image-placeholder img')).toBeHidden();
  const primary = page.locator('.event-reading .actions .primary');
  await expect(primary).toHaveCSS('border-top-style', 'solid');
  await primary.focus();
  await expect(primary).toBeFocused();
  await expect(primary).toHaveCSS('outline-style', 'solid');
  await page.setViewportSize({width: 640, height: 900});
  await page.addStyleTag({content: 'html {font-size: 200% !important}'});
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});

test('CTF and parent schedules remain distinct and parent-only dates cannot publish an event', async ({page}) => {
  await setup(page);
  const ctf = {...event, parent_event_start: instant('2035-12-12T09:00:00+08:00'), parent_event_end: instant('2035-12-16T17:00:00+08:00')};
  await page.route('**/api/events', route => route.fulfill({json: {events: [ctf]}}));
  await page.goto('/?event=reading-one');
  await expect(page.locator('.event-schedule')).toHaveText('CTF schedule · Dec 14, 2035 · 12:00–5:00 PM PHT');
  await expect(page.locator('.event-reading-date')).toHaveAttribute('datetime', '2035-12-14');
  await expect(page.locator('.parent-schedule')).toContainText('Parent event schedule: Dec 12, 2035');
  await expect(page.locator('.parent-schedule')).toContainText('These dates do not establish the complete CTF schedule.');
  await page.route('**/api/events', route => route.fulfill({json: {events: [{...ctf, start: null, end: null}]}}));
  await page.reload();
  await expect(page.getByRole('heading', {name: 'Event unavailable'})).toBeVisible();
});

test('calendar exports preserve evidence, escape text and fold by UTF-8 bytes', () => {
  const permalink = 'https://example.org/?event=one';
  const output = eventCalendar({...event, end: null, name: 'Community, tools; \\ shared\nBEGIN:VEVENT ' + '👩🏽‍💻'.repeat(40)}, permalink)!;
  expect(output).not.toContain('DTEND');
  expect(output).not.toContain('DURATION');
  expect(output.replace(/\r\n /g, '')).toContain('SUMMARY:Community\\, tools\\; \\\\ shared\\nBEGIN:VEVENT');
  expect(output.split('\r\n').every(line => Buffer.byteLength(line, 'utf8') <= 75)).toBe(true);
  const day = {raw: '2035-12-14', value: '2035-12-14', precision: 'date' as const, timezone: null};
  expect(eventCalendar({...event, start: day, end: null}, permalink)).toContain('DTSTART;VALUE=DATE:20351214');
  expect(eventCalendar({...event, start: day, end: {...day, value: '2035-12-16'}}, permalink)).toContain('DTEND;VALUE=DATE:20351217');
  for (const changes of [{status: 'cancelled'}, {lifecycle: 'postponed'}, {date_conflicts: [{}]}, {start: instant('2035-02-30T12:00:00+08:00')}, {start: instant('2035-12-14T24:00:00+08:00')}, {start: instant('2035-12-14T12:00:00')}, {end: instant('2035-12-13T12:00:00+08:00')}]) {
    expect(eventCalendar({...event, ...changes}, permalink)).toBeNull();
  }
});
