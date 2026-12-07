import {test, expect} from '@playwright/test';
import {chooseFilter, filterTrigger} from './filter-helpers';

const description = 'A community workshop for people building their first project. Bring your questions and learn from each other. Everyone can follow along at their own pace.\n\nWhat to bring:\n- Your laptop\n- Your questions\n\nSaved text stays literal: <script>alert(1)</script>';
const base = {organizer:'Community builders',region:'NCR',status:'scheduled',section:'upcoming',start:{value:'2035-12-01',precision:'date'},end:null,deadline:null,registration_status:'open',notices:[],announcements:[],announcement_url:'https://example.org/event',description,topics:['software_development'],format:'online',price:{kind:'free'}};
const payload = {events:[{...base,id:'workshop',name:'Software workshop'},{...base,id:'past',name:'Past workshop',section:'finished'},{...base,id:'review',name:'Workshop to confirm',section:'watchlist',status:'undated_lead',start:null},{...base,id:'archive',name:'Archived workshop',section:'archived'}],generated_at:'2035-11-01T00:00:00Z'};

for (const width of [1366,1200,1024,390,320]) test(`directory polish ${width}px: context survives closed filters and reading`,async({page})=>{
  await page.setViewportSize({width,height:844}); await page.emulateMedia({reducedMotion:'reduce'});
  await page.route('**/api/events',r=>r.fulfill({json:payload})); await page.goto('/');
  const count=page.locator('.explore-result-count'), toggle=page.getByRole('button',{name:'Filters',exact:true});
  await expect(count).toHaveText('1 upcoming event');
  for(const [section,label] of [['Past','1 past event'],['Upcoming','1 upcoming event']]){
    await toggle.click();await page.getByRole('tab',{name:new RegExp(section)}).click();
    expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
    await toggle.click();await expect(count).toHaveText(label);await expect(page.getByRole('tablist')).toBeHidden();
  }
  await toggle.click();await chooseFilter(filterTrigger(page,'interest'),'software_development');
  await chooseFilter(filterTrigger(page,'attendance'),'online');await page.getByRole('searchbox').fill('workshop');
  if(width>=1200){
    const row=await page.locator('.explore-result-tools').boundingBox();
    const tabs=await page.locator('.explore-sections').boundingBox();
    expect(Math.abs((tabs!.y+tabs!.height/2)-(row!.y+row!.height/2))).toBeLessThan(2);
  }
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
  await toggle.click();await expect(count).toHaveText('1 upcoming event matching your filters');
  for(const selector of ['.explore-card .date-day','.explore-topic','.explore-day time > span','.explore-card-meta','.explore-footer']){
    expect(await page.locator(selector).first().evaluate(e=>parseFloat(getComputedStyle(e).fontSize))).toBeGreaterThanOrEqual(12);
  }
  await page.locator('.explore-select').click();
  await expect(page.locator('.excerpt')).toHaveText('A community workshop for people building their first project.');
  await expect(page.locator('.event-description ul li')).toHaveText(['Your laptop','Your questions']);
  await expect(page.locator('.event-description p')).toHaveCount(3);
  await expect(page.locator('.event-description')).toContainText('<script>alert(1)</script>');
  await expect(page.locator('.event-description script')).toHaveCount(0);
  await expect(page.getByRole('link',{name:/View organizer’s page/})).toHaveAttribute('href','https://example.org/event');
  const note=await page.locator('.found-note').boundingBox(), action=await page.locator('.actions').boundingBox();
  expect(action!.y).toBeGreaterThanOrEqual(note!.y+note!.height);
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
  await page.keyboard.press('Escape');await expect(page.locator('.explore-select')).toBeFocused();
  await expect(count).toHaveText('1 upcoming event matching your filters');
  await toggle.click();await page.getByRole('searchbox').fill('no match');await toggle.click();
  await expect(count).toHaveText('0 upcoming events matching your filters');
});

for(const width of [390,320]) test(`detail ${width}px: long facts, larger text and missing copy remain readable`,async({page},testInfo)=>{
  await page.setViewportSize({width,height:844});await page.emulateMedia({reducedMotion:'reduce'});
  const summary='Join community builders for a practical workshop with enough room to share questions and work together on interesting software projects throughout the afternoon';
  const rich={...base,id:'rich',name:'Workshop with extended saved details',summary,eligibility:'Students and community members bringing their own equipment',topics:['networking_systems','software_development'],account_required:true,review:{required:true,reasons:['The venue and registration schedule still need confirmation.']}};
  await page.route('**/api/events',r=>r.fulfill({json:{...payload,events:[rich,{...base,id:'sparse',name:'Sparse workshop',summary:' ',description:'Unknown'}]}}));await page.goto('/');
  await page.getByRole('button',{name:rich.name,exact:true}).click();
  const excerpt=await page.locator('.excerpt').innerText();
  expect(summary.startsWith(excerpt.replace(/…$/,''))).toBe(true);
  expect(excerpt).toMatch(/\S…$/);expect(summary.charAt(excerpt.length-1)).toBe(' ');
  await expect(page.locator('.eligibility-detail')).toContainText(rich.eligibility);
  await expect(page.getByRole('region',{name:'Important event notes'})).toContainText(rich.review.reasons[0]);
  await page.addStyleTag({content:'.explore-detail #paper-title{font-size:64px}.explore-detail dd,.explore-detail .excerpt,.explore-detail .event-description p,.explore-detail .event-description li{font-size:28px}'});
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
  await page.screenshot({path:testInfo.outputPath(`larger-text-${width}.png`),fullPage:true});
  await page.getByRole('button',{name:'Back to the board',exact:true}).click();
  await page.getByRole('button',{name:'Sparse workshop',exact:true}).click();
  await expect(page.locator('.excerpt,.event-description')).toHaveCount(0);
  await expect(page.getByRole('link',{name:/View organizer’s page/})).toBeVisible();
});
