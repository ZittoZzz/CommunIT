import {test, expect, type Page} from '@playwright/test';
import type {Competition} from '../src/App';

// Synthetic browser/unit fixtures only; never runtime discovery inputs.
const date = (value: string) => ({value, raw: value, precision: 'date' as const, timezone: null});
const base = {id:'workshop',name:'Cloud Lab: Build Together!',organizer:'Community Builders',geography:'PH',region:'Cebu City',format:'in_person',section:'upcoming',status:'scheduled',start:date('2035-12-03'),end:null,deadline:null,price:{kind:'unknown'},registration_status:'unknown',registration_url:null,announcement_url:'https://meetup.com/example/events/123',topics:['cloud'],notices:[],announcements:[{url:'https://meetup.com/example/events/123',access:'full',kind:'announcement'}],verification:{basis:'event_page',last_event_page_checked_at:'2035-12-02T00:00:00Z'}} as Competition;

const events = [base,{...base,id:'mirror',name:'CLOUD LAB: BUILD TOGETHER!',summary:'Bring your laptop to this guided cloud workshop.',price:{kind:'free'},announcement_url:'https://luma.com/example',announcements:[{url:'https://luma.com/example',access:'full',kind:'announcement'}]},
  {...base,id:'online',name:'Online Security Workshop',format:'online',topics:['cybersecurity'],start:date('2035-12-04')},
  {...base,id:'next',name:'Next Week Networking',topics:['networking_systems'],start:date('2035-12-10')},
  {...base,id:'past',name:'Past Workshop',section:'past',status:'finished',start:date('2035-12-01')}];
async function setup(page: Page, width=1440) {
  await page.setViewportSize({width,height:900});await page.clock.setFixedTime(new Date('2035-12-03T02:00:00Z'));
  await page.emulateMedia({reducedMotion:'reduce'});
  await page.route('**/api/events',r=>r.fulfill({json:{events,generated_at:'2035-12-03T02:00:00Z'}}));
  await page.route('**/api/public-sources',r=>r.fulfill({json:{communities:[{name:'Community Builders',context:'Community calendar',url:'https://example.org/calendar',destination:'Calendar'}],platforms:[]}}));
  await page.goto('/prototypes/community-tool.html');await expect(page.locator('.tool-row')).toHaveCount(3);
}
test('real-derived counts, dedupe, quick filters and search combine; reset preserves section', async({page})=>{
  await setup(page);await expect(page.locator('.tool-stats strong')).toHaveText(['3','2','1','1']);
  await expect(page.locator('.tool-row').first()).toContainText('via Luma + Meetup');
  await page.getByRole('button',{name:'Today',exact:true}).click();await expect(page.locator('.tool-row')).toHaveCount(1);
  await page.getByRole('button',{name:'Online only',exact:true}).click();await expect(page.locator('.tool-row')).toHaveCount(0);
  await page.getByRole('button',{name:'Clear filters',exact:true}).first().click();await expect(page.locator('.tool-row')).toHaveCount(3);
  await page.getByRole('button',{name:'Free',exact:true}).click();await expect(page.locator('.tool-row')).toHaveCount(1);
  await page.getByRole('searchbox').fill('missing');await expect(page.locator('.tool-row')).toHaveCount(0);
  await page.getByRole('button',{name:'Clear filters',exact:true}).first().click();
  await page.getByRole('tab',{name:/Past/}).click();await expect(page.locator('.tool-row')).toHaveCount(1);
  await page.getByRole('searchbox').fill('missing');await page.getByRole('button',{name:'Clear filters',exact:true}).first().click();
  await expect(page.getByRole('tab',{name:/Past/})).toHaveAttribute('aria-selected','true');
});
for (const width of [1440,1024,390,320]) test(`week, keyboard, themes, sources and detail return at ${width}`, async({page})=>{
  const errors:string[]=[];page.on('pageerror',error=>errors.push(error.message));await setup(page,width);
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
  await page.getByRole('tab',{name:'List',exact:true}).focus();await page.keyboard.press('ArrowRight');
  await expect(page.getByRole('tab',{name:'Week',exact:true})).toBeFocused();await expect(page.locator('.tool-week-day')).toHaveCount(7);
  await page.locator('.tool-week-day').first().click();await expect(page.locator('.tool-row')).toHaveCount(1);
  await page.getByRole('button',{name:'Next week',exact:true}).click();await expect(page.locator('.tool-row')).toHaveCount(1);await expect(page.locator('.tool-row')).toContainText('Next Week');
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
  await page.getByRole('tab',{name:'List',exact:true}).click();await expect(page.locator('.tool-row')).toHaveCount(3);
  const open = page.locator('.tool-row h4 button').first();await open.scrollIntoViewIfNeeded();const before = await page.evaluate(()=>scrollY);await open.click();
  await expect(page.locator('#paper-title')).toBeVisible();await page.getByRole('button',{name:'Back to the board',exact:true}).click();await expect(open).toBeFocused();
  expect(Math.abs(await page.evaluate(()=>scrollY)-before)).toBeLessThan(5);
  await page.locator('.tool-row-source a').first().click();await expect(page.getByRole('heading',{name:'Sources & method'})).toBeVisible();await page.locator('.source-back').first().click();await expect(page.locator('.tool-row-source a').first()).toBeFocused();
  await page.getByRole('button',{name:'Switch to dark mode'}).click();await expect(page.locator('html')).toHaveAttribute('data-theme','dark');
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
  await page.emulateMedia({forcedColors:'active'});await page.getByRole('tab',{name:'Week',exact:true}).click();await expect(page.locator('.tool-week')).toBeVisible();
  expect(errors).toEqual([]);
});
test('loading, error, empty saved board and unavailable direct link remain honest',async({page})=>{
  await page.route('**/api/events',r=>r.fulfill({status:500}));await page.route('**/api/public-sources',r=>r.fulfill({status:500}));
  await page.goto('/prototypes/community-tool.html');await expect(page.getByRole('heading',{name:'Couldn’t open the board'})).toBeVisible();
  await expect(page.locator('.tool-stats strong')).toHaveText(['—','—','—','—']);
  await page.route('**/api/events',r=>r.fulfill({json:{events:[],generated_at:'2035-12-03T00:00:00Z'}}));await page.getByRole('button',{name:'Retry',exact:true}).click();await expect(page.locator('.tool-stats strong')).toHaveText(['0','0','0','—']);
  await page.goto('/prototypes/community-tool.html?event=missing');await expect(page.getByRole('heading',{name:'Event unavailable'})).toBeVisible();
});
