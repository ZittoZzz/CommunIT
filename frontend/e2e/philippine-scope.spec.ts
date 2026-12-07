import {test, expect} from '@playwright/test';

const now = new Date('2035-11-28T04:00:00Z');
const date = (value:string) => ({value,precision:'date',timezone:null});
const base = {id:'local',name:'Local workshop',organizer:'Community builders',geography:'PH',region:'Manila',format:'in_person',status:'scheduled',section:'upcoming',start:date('2035-12-01'),end:null,deadline:null,registration_status:'unknown',notices:[],announcements:[],announcement_url:'https://example.org/event',topics:[]};
const payload = {events:[base,
  {...base,id:'ph-online',name:'Philippine online workshop',format:'online',review:{required:true,reasons:['Geographic eligibility is unconfirmed.']}},
  {...base,id:'global',name:'Global hackathon',geography:'international_online',format:'online',image_url:'https://example.org/global-poster.jpg',verification:{last_event_page_checked_at:now.toISOString()}},
  {...base,id:'global-past',name:'Past global hackathon',geography:'international_online',section:'past',start:date('2035-11-27')},
],generated_at:now.toISOString(),listings_updated_at:now.toISOString()};

for(const mode of ['live','cached']) test(`${mode}: international entries cannot appear in cards, counts, showcase or cache`,async({page})=>{
  await page.clock.install({time:now});await page.emulateMedia({reducedMotion:'reduce'});
  if(mode==='cached') await page.addInitScript(data=>sessionStorage.setItem('communit:board:v2',JSON.stringify({version:2,data})),payload);
  await page.route('**/api/events',r=>mode==='live'?r.fulfill({json:payload}):r.fulfill({status:503}));
  await page.goto('/');
  await expect(page.locator('.explore-select')).toHaveText(['Local workshop','Philippine online workshop']);
  await expect(page.locator('img[src="https://example.org/global-poster.jpg"]')).toHaveCount(0);
  await page.getByRole('button',{name:'Filters',exact:true}).click();
  await expect(page.getByRole('tab')).toHaveText(['Upcoming2','Past0']);
  const saved=await page.evaluate(()=>JSON.parse(sessionStorage.getItem('communit:board:v2')!).data);
  expect(saved.events.map((e:{id:string})=>e.id)).toEqual(['local','ph-online']);
  expect(saved.listings_updated_at).toBeNull();
  await page.getByRole('button',{name:'Philippine online workshop',exact:true}).click();
  await expect(page.locator('#paper-title')).toHaveText('Philippine online workshop');
  await expect(page.getByText('Geographic eligibility is unconfirmed.',{exact:true}).first()).toBeVisible();
});

for(const id of ['global','global-past']) for(const fails of [false,true]) test(`${id}: cached permalink never opens excluded data when refresh ${fails?'fails':'succeeds'}`,async({page})=>{
  await page.clock.install({time:now});await page.emulateMedia({reducedMotion:'reduce'});
  await page.addInitScript(data=>sessionStorage.setItem('communit:board:v2',JSON.stringify({version:2,data})),payload);
  await page.route('**/api/events',r=>fails?r.fulfill({status:503}):r.fulfill({json:payload}));
  await page.goto('/?event='+id);
  await expect(page.getByRole('heading',{name:fails?'Couldn’t open this event':'Event unavailable',exact:true})).toBeVisible();
  await expect(page.getByRole('heading',{name:/hackathon|Local workshop|Philippine online workshop/})).toHaveCount(0);
  await expect(page.locator('.event-sharing')).toHaveCount(0);
});
