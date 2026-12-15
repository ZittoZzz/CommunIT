import {test, expect, type Page} from './beta-fixtures';

test.beforeEach(async ({page}) => {
  await page.route('**/api/opportunities', route => route.fulfill({json: {opportunities: []}}));
});

const now = new Date('2035-11-28T04:00:00Z');
const date = (value:string) => ({value,precision:value.includes('T')?'datetime':'date',timezone:value.includes('T')?'UTC':null});
const base = {id:'upcoming',name:'Dated workshop',organizer:'Community builders',region:'NCR',format:'online',status:'scheduled',section:'upcoming',start:date('2035-12-01'),end:null,deadline:null,registration_status:'unknown',notices:[],announcements:[],announcement_url:'https://example.org/event',topics:[],review:{required:true,reasons:['Exact venue unconfirmed.']}};
const expired = {...base,id:'expired',name:'Expired workshop',section:'past',start:date('2035-11-19'),end:date('2035-11-26T04:00:00Z'),retention_expires_at:'2035-12-03T04:00:00Z'};
const past = {...base,id:'past',name:'Recent meetup',section:'past',start:date('2035-11-26')};
const undated = {...base,id:'undated',name:'Undated lead',start:null,deadline:date('2035-12-01')};
const payload = {events:[base,past,expired,undated,{...undated,id:'archived',section:'archived'},{...base,id:'conflict',status:'date_conflict',date_conflicts:[{}]}],generated_at:now.toISOString()};
async function setup(page:Page){
  await page.clock.install({time:now});
  await page.emulateMedia({reducedMotion:'reduce'});
}

test('upcoming browse and retained Past permalinks contain only dated events; unknown facts remain',async({page})=>{
  await setup(page);await page.route('**/api/events',r=>r.fulfill({json:payload}));await page.goto('/');
  await expect(page.locator('.explore-select')).toHaveText(['Dated workshop']);
  await expect(page.getByRole('tab')).toHaveCount(0);
  await page.goto('/?event=past');await expect(page.locator('#paper-title')).toHaveText('Recent meetup');
  await page.getByRole('button',{name:'Back',exact:true}).click();
  await expect(page.locator('.explore-select')).toHaveText(['Dated workshop']);
  await expect(page.getByRole('button',{name:'Undated lead',exact:true})).toHaveCount(0);
  await page.goto('/?event=upcoming');await expect(page.locator('#paper-title')).toHaveText('Dated workshop');
  await page.getByRole('button', {name:'See more', exact:true}).click();
  await expect(page.getByText('What we found', {exact: true})).toBeVisible();
  await expect(page.locator('.event-reading-facts .price-detail')).toHaveCount(0);
  await expect(page.getByText('Cost not confirmed', {exact: true})).toHaveCount(0);
});

test('v2 cache is sanitized before a failed refresh, including its freshness',async({page})=>{
  await setup(page);
  await page.addInitScript(data=>sessionStorage.setItem('communit:board:v2',JSON.stringify({version:2,data})),payload);
  await page.route('**/api/events',r=>r.fulfill({status:503}));await page.goto('/');
  await expect(page.locator('.explore-select')).toHaveText(['Dated workshop']);
  await expect(page.getByRole('button',{name:'Retry',exact:true})).toBeVisible();
  const cached=await page.evaluate(()=>JSON.parse(sessionStorage.getItem('communit:board:v2')!));
  expect(cached.data.events.map((e:{id:string})=>e.id)).toEqual(['upcoming','past']);
  expect(cached.data.listings_updated_at).toBeNull();
});

test('legacy cache is discarded so hidden leads cannot flash on startup',async({page})=>{
  await setup(page);
  await page.addInitScript(data=>sessionStorage.setItem('communit:board:v1',JSON.stringify({version:1,data})),payload);
  await page.route('**/api/events',r=>r.fulfill({status:503}));await page.goto('/');
  await expect(page.locator('.explore-select')).toHaveCount(0);
  expect(await page.evaluate(()=>sessionStorage.getItem('communit:board:v1'))).toBeNull();
});

for(const variant of ['exact end','date-only end','start fallback']) test(`${variant}: open detail expires at the boundary without a reload`,async({page})=>{
  const boundary = new Date('2035-11-28T16:00:00Z');
  await page.clock.install({time:new Date(boundary.getTime()-2000)});
  await page.clock.pauseAt(new Date(boundary.getTime()-1000));await page.emulateMedia({reducedMotion:'reduce'});
  const item={...past,id:'expiring',name:'Expiring event',start:date('2035-11-26'),end:variant==='exact end'?date('2035-11-26T16:00:00Z'):variant==='date-only end'?date('2035-11-26'):null};
  await page.route('**/api/events',r=>r.fulfill({json:{events:[item,base],generated_at:now.toISOString()}}));
  await page.goto('/?event=expiring');await expect(page.locator('#paper-title')).toHaveText('Expiring event');
  await page.clock.runFor(1100);
  await expect(page.getByRole('heading',{name:'Event unavailable',exact:true})).toBeVisible();
  await expect(page.locator('.event-sharing')).toHaveCount(0);
  const cached=await page.evaluate(()=>JSON.parse(sessionStorage.getItem('communit:board:v2')!));
  expect(cached.data.events.map((e:{id:string})=>e.id)).toEqual(['upcoming']);
});

for(const id of ['expired','undated','conflict','archived']) test(`${id} permalink cannot select another record`,async({page})=>{
  await setup(page);await page.route('**/api/events',r=>r.fulfill({json:payload}));await page.goto('/?event='+id);
  await expect(page.getByRole('heading',{name:'Event unavailable',exact:true})).toBeVisible();
  await expect(page.locator('.event-sharing')).toHaveCount(0);
});
