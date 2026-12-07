import {test, expect} from '@playwright/test';
import {chooseFilter, filterTrigger} from './filter-helpers';

const base = {organizer:'Community builders',region:'NCR',status:'scheduled',section:'upcoming',start:{value:'2035-12-01',precision:'date'},end:null,deadline:null,registration_status:'open',notices:[],announcements:[],announcement_url:'https://example.org/event',summary:'A saved community announcement.'};
const events = [
  {...base,id:'software',name:'Software workshop',topics:['software_development'],format:'in_person'},
  {...base,id:'cloud',name:'Cloud stream',topics:['cloud'],format:'online'},
  {...base,id:'unknown',name:'Unconfirmed format meetup',topics:['community'],format:'unknown'},
  {...base,id:'review',name:'A lead to review',section:'watchlist',status:'undated_lead',start:null,format:'unknown',review:{required:true,reasons:['Schedule needs verification.']}},
  {...base,id:'past',name:'Past workshop',section:'finished',format:'online'},
];
const payload = {events,generated_at:'2035-11-01T00:00:00Z'};

for(const width of [1440,1024,390,320]) test(`Explore ${width}px: filters, detail and keyboard section navigation`,async({page})=>{
  await page.setViewportSize({width,height:900});
  await page.route('**/api/events',route=>route.fulfill({json:payload}));
  await page.goto('/');
  await expect(page.locator('.explore-select')).toHaveCount(3);
  await expect(page.getByRole('link',{name:'CommunIT',exact:true})).toHaveCount(1);
  await expect(page.getByRole('button',{name:'Visual',exact:true})).toHaveCount(0);
  await expect(page.getByRole('button',{name:'Agenda',exact:true})).toHaveCount(0);
  await page.getByRole('button',{name:'Filters',exact:true}).click();
  const interest=filterTrigger(page,'interest'), attendance=filterTrigger(page,'attendance');
  await chooseFilter(interest,'cloud'); await chooseFilter(attendance,'online');
  await expect(page.locator('.explore-select')).toHaveText(['Cloud stream']);
  await expect(page.locator('.cover-thumb').first()).toBeVisible();
  const selected=page.locator('.explore-select').first();
  await selected.click(); await expect(page.locator('#paper-title')).toHaveText('Cloud stream');
  await expect(page.locator('#paper-title')).toBeFocused();
  await expect(page.getByRole('link',{name:/View organizer’s page/})).toHaveAttribute('href','https://example.org/event');
  await page.keyboard.press('Escape'); await expect(selected).toBeFocused();
  await expect(page.getByRole('button',{name:'Filters',exact:true})).toHaveAttribute('aria-expanded','true');
  await page.getByRole('searchbox').fill('no such event');
  await expect(page.getByRole('heading',{name:'Nothing here just yet.'})).toBeVisible();
  await page.getByRole('button',{name:'Clear filters',exact:true}).first().click();
  await expect(page.locator('.explore-select')).toHaveCount(3);
  await page.getByRole('tab',{name:/Upcoming/}).focus(); await page.keyboard.press('ArrowRight');
  await expect(page.locator('.explore-select')).toHaveText(['Past workshop']);
  await page.keyboard.press('ArrowRight'); await expect(page.getByRole('tab',{name:/Upcoming/})).toHaveAttribute('aria-selected','true');
  await expect(page.getByRole('tab')).toHaveCount(2);
  await expect(page.getByRole('button',{name:'A lead to review',exact:true})).toHaveCount(0);
  await page.keyboard.press('End'); await expect(page.getByRole('tab',{name:/Past/})).toBeFocused();
  await page.keyboard.press('Home'); await expect(page.getByRole('tab',{name:/Upcoming/})).toBeFocused();
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBeTruthy();
});

for(const width of [1440,390]) test(`Explore ${width}px: restores scroll and retains a saved board on refresh failure`,async({page})=>{
  await page.setViewportSize({width,height:800});
  const many=Array.from({length:16},(_,i)=>({...events[0],id:`event-${i}`,name:`Workshop ${i}`}));
  let fail=false;
  await page.route('**/api/events',route=>fail ? route.fulfill({status:503,body:'Unavailable'}) : route.fulfill({json:{...payload,events:many}}));
  await page.goto('/');await expect(page.locator('.explore-select')).toHaveCount(16);
  const card=page.locator('.explore-select').nth(9); await card.scrollIntoViewIfNeeded();
  // Let the existing directory entrance finish before measuring its scroll position.
  await page.locator('.intro-directory').evaluate(async element => {
    await new Promise<void>(resolve => requestAnimationFrame(() => requestAnimationFrame(() => resolve())));
    await Promise.all(element.getAnimations().map(animation => animation.finished));
  });
  await card.scrollIntoViewIfNeeded();
  const before=await page.evaluate(()=>scrollY);await card.click();await expect(page.locator('#paper-title')).toHaveText('Workshop 9');
  await page.getByRole('button',{name:'Back to the board',exact:true}).click();await expect(card).toBeFocused();
  expect(Math.abs(await page.evaluate(()=>scrollY)-before)).toBeLessThan(2);
  fail=true; await page.reload();await expect(page.locator('.explore-select')).toHaveCount(16);
  await expect(page.getByRole('button',{name:'Retry',exact:true})).toBeVisible();
  fail=false; await page.getByRole('button',{name:'Retry',exact:true}).click();
  await expect(page.locator('.refresh-slip')).toContainText('Board up to date');
  await page.locator('.explore-select').first().click();await expect(page.locator('#paper-title')).toHaveText('Workshop 0');
});

test('Explore: cold error recovery, empty response and reduced motion',async({page})=>{
  await page.emulateMedia({reducedMotion:'reduce'});let fail=true;
  await page.route('**/api/events',route=>fail ? route.fulfill({status:503}) : route.fulfill({json:{...payload,events:[]}}));
  await page.goto('/');await expect(page.getByRole('heading',{name:'Couldn’t open the board'})).toBeVisible();
  fail=false;await page.getByRole('button',{name:'Retry',exact:true}).click();
  await expect(page.getByRole('heading',{name:'No events in this section yet.'})).toBeVisible();
  const saved=await page.evaluate(()=>JSON.parse(sessionStorage.getItem('communit:board:v2')!));expect(saved.data.events).toEqual([]);
  await expect(page.locator('.explore-app')).toHaveCSS('animation-name','none');
});

test('Explore: one Manila chronology preserves Philippine online events and keeps same-day ties stable',async({page})=>{
  await page.route('**/api/events',route=>route.fulfill({json:{...payload,events:[
    {...events[0],id:'later',name:'Later PH date',geography:'PH',start:{value:'2035-12-02',precision:'date'}},
    {...events[0],id:'ph-stream',name:'Philippine stream',geography:'PH',format:'online'},
    {...events[0],id:'rollover',name:'Manila rollover',geography:'PH',start:{value:'2035-11-30T17:00:00Z',precision:'datetime',timezone:'UTC'}},
    {...events[0],id:'conflict',name:'Conflicting schedule',geography:'international_online',status:'date_conflict'},
    {...events[0],id:'undated',name:'Undated PH event',geography:'PH',start:null,deadline:{value:'2035-11-29',precision:'date'}},
  ]}}));
  await page.goto('/');
  await expect(page.locator('.explore-select')).toHaveText(['Philippine stream','Manila rollover','Later PH date']);
  await expect(page.locator('.explore-day > h3')).toHaveText(['Dec 1Saturday · 2035','Dec 2Sunday · 2035']);
  await expect(page.locator('.explore-day').first().locator('.explore-select')).toHaveText(['Philippine stream','Manila rollover']);
  await expect(page.locator('.explore-geography')).toHaveCount(0);
  await expect(page.getByRole('heading',{name:/^(PH opportunities|International online opportunities)$/})).toHaveCount(0);
  await expect(page.locator('.explore-card').first().locator('h4')).toHaveText('Philippine stream');
  await expect(page.locator('.explore-select').first()).toHaveAttribute('aria-pressed','true');

  await page.getByRole('button',{name:'Filters',exact:true}).click();
  await chooseFilter(filterTrigger(page,'attendance'),'online');
  const card=page.locator('.explore-select');
  await expect(card).toHaveText(['Philippine stream']);
  await expect(page.locator('.explore-day > h3')).toHaveCount(1);
  await card.click();await expect(page.locator('#paper-title')).toHaveText('Philippine stream');
  await page.keyboard.press('Escape');await expect(card).toBeFocused();
  await expect(filterTrigger(page,'attendance')).toContainText('Online');
  await expect(page.locator('.explore-location-badge')).toHaveText(['Philippines']);
  await page.getByRole('button',{name:'Clear filters',exact:true}).first().click();
  await expect(page.locator('.explore-select')).toHaveText(['Philippine stream','Manila rollover','Later PH date']);
});

test('Explore: Past hides international events and sorts newest first and excludes unresolved dates',async({page})=>{
  const past={...events[0],section:'finished',status:'finished'};
  await page.route('**/api/events',route=>route.fulfill({json:{...payload,events:[
    {...past,id:'old',name:'Older PH event',geography:'PH',start:{value:'2035-11-29',precision:'date'}},
    {...past,id:'conflict',name:'Conflicting international event',geography:'international_online',status:'date_conflict'},
    {...past,id:'international',name:'New international event',geography:'international_online',start:{value:'2035-11-30T17:00:00Z',precision:'datetime',timezone:'UTC'}},
    {...past,id:'same-day',name:'New PH event',geography:'PH'},
    {...past,id:'unknown',name:'Undated international event',geography:'international_online',start:null},
  ]}}));
  await page.goto('/');
  await page.getByRole('button',{name:'Filters',exact:true}).click();
  await page.getByRole('tab',{name:/Past/}).click();
  await expect(page.locator('.explore-select')).toHaveText(['New PH event','Older PH event']);
  await expect(page.locator('.explore-day > h3')).toHaveText(['Dec 1Saturday · 2035','Nov 29Thursday · 2035']);
  await expect(page.locator('.explore-day').first().locator('.explore-location-badge')).toHaveText(['Philippines']);
  await page.getByRole('searchbox').fill('international');
  await expect(page.locator('.explore-select')).toHaveCount(0);
  await expect(page.locator('.explore-day > h3')).toHaveCount(0);
});

for(const width of [1440,390,320]) test(`Explore ${width}px: readable geography badges preserve attendance and wrap`,async({page})=>{
  await page.setViewportSize({width,height:900});
  await page.route('**/api/events',route=>route.fulfill({json:{...payload,events:[
    {...events[0],id:'ph-online',name:'Philippine community online software workshop with a full wrapping title',geography:'PH',region:'Philippines',format:'online',review:{required:true,reasons:['Geographic eligibility is unconfirmed.']}},
    {...events[0],id:'international',name:'International software workshop with a full wrapping title',geography:'international_online',region:'International online',format:'online'},
    {...events[0],id:'missing',name:'No saved geography'},
    {...events[0],id:'unknown-geography',name:'Unconfirmed geography',geography:'unknown'},
  ]}}));
  await page.goto('/');await expect(page.locator('.explore-select')).toHaveCount(3);
  const labels=page.locator('.explore-location-badge');
  await expect(labels).toHaveText(['Philippines']);
  await expect(labels.nth(0)).toHaveAttribute('data-geography','PH');
  await expect(labels.locator('svg')).toHaveCount(1);
  await expect(page.locator('.explore-card').nth(0).locator('.explore-card-meta')).toContainText('Online');
  await expect(page.locator('.explore-card').nth(0).locator('.explore-card-meta')).toContainText('Flagged for review');
  await expect(page.locator('.explore-card').nth(2).locator('.explore-location-badge')).toHaveCount(0);
  await expect(page.locator('.explore-card').nth(1).locator('.explore-location-badge')).toHaveCount(0);
  for(const label of await labels.all()) {
    await label.scrollIntoViewIfNeeded();
    await expect(label).toBeVisible();
    const bounds=await label.evaluate(node=>({left:node.getBoundingClientRect().left,right:node.getBoundingClientRect().right,width:node.clientWidth,content:node.scrollWidth,font:parseFloat(getComputedStyle(node).fontSize)}));
    expect(bounds.left).toBeGreaterThanOrEqual(0);expect(bounds.right).toBeLessThanOrEqual(width);
    expect(bounds.content).toBeLessThanOrEqual(bounds.width);expect(bounds.font).toBeGreaterThanOrEqual(12);
  }
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
  await page.emulateMedia({forcedColors:'active'});
  await expect(labels).toHaveText(['Philippines']);
  for(const label of await labels.all()) {
    await label.scrollIntoViewIfNeeded();await expect(label).toBeVisible();
    expect(await label.evaluate(node=>parseFloat(getComputedStyle(node).borderTopWidth))).toBeGreaterThan(0);
  }
});

for(const width of [1440,390,320]) test(`Explore ${width}px: ongoing cards explain their confirmed end without changing dates or facts`,async({page})=>{
  await page.setViewportSize({width,height:900});
  const live={...events[0],status:'live',geography:'PH',start:{value:'2035-11-01T01:00:00Z',precision:'datetime',timezone:'UTC'}};
  const confirmedEnd={value:'2035-12-02T17:00:00Z',precision:'datetime',timezone:'UTC'};
  await page.route('**/api/events',route=>route.fulfill({json:{...payload,events:[
    {...live,id:'timed-live',name:'Ongoing workshop with a confirmed finish',end:confirmedEnd,price:{kind:'free'}},
    {...live,id:'date-live',name:'Ongoing stream with a date-only finish',geography:'PH',format:'online',end:{value:'2035-11-30',precision:'date'},review:{required:true,reasons:['Geographic eligibility is unconfirmed.']}},
    {...live,id:'no-end',name:'Ongoing event without a saved end',end:null},
    {...live,id:'invalid-end',name:'Ongoing event with a malformed end',end:{value:'not-a-date',precision:'datetime',timezone:'UTC'}},
    {...live,id:'ambiguous-end',name:'Ongoing event without an end timezone',end:{value:'2035-12-02T17:00:00',precision:'datetime',timezone:null}},
    {...live,id:'reversed-end',name:'Ongoing event with reversed bounds',end:{value:'2035-11-01T00:00:00Z',precision:'datetime',timezone:'UTC'}},
    {...live,id:'scheduled',name:'Scheduled workshop',status:'scheduled',end:confirmedEnd},
    {...live,id:'conflicting',name:'Conflicting workshop',status:'date_conflict',end:confirmedEnd},
    {...live,id:'finished',name:'Finished workshop',section:'finished',status:'finished',end:confirmedEnd},
  ]}}));
  await page.goto('/');
  await expect(page.locator('.explore-select')).toHaveText([
    'Ongoing workshop with a confirmed finish','Ongoing stream with a date-only finish',
    'Ongoing event without a saved end','Ongoing event with a malformed end',
    'Ongoing event without an end timezone','Ongoing event with reversed bounds',
    'Scheduled workshop',
  ]);
  await expect(page.locator('.explore-day > h3')).toHaveText(['Nov 1Thursday · 2035']);
  const card=(id:string)=>page.locator('.explore-card').filter({has:page.locator(`#notice-${id}`)});
  await expect(card('timed-live').locator('.explore-ongoing')).toHaveText('Ongoing · Ends Dec 3, 2035, 1:00 AM PHT');
  await expect(card('date-live').locator('.explore-ongoing')).toHaveText('Ongoing · Ends Nov 30, 2035');
  await expect(card('timed-live').locator('.explore-location-badge')).toHaveText('Philippines');
  await expect(card('timed-live').locator('.explore-badge')).toHaveText('Free');
  await expect(card('date-live').locator('.explore-location-badge')).toHaveText('Philippines');
  await expect(card('date-live').locator('.explore-card-meta')).toContainText('Online');
  await expect(card('date-live').locator('.explore-badge')).toHaveText('Flagged for review');
  for(const id of ['no-end','invalid-end','ambiguous-end','reversed-end']) await expect(card(id).locator('.explore-ongoing')).toHaveText('Ongoing');
  for(const id of ['scheduled','conflicting']) await expect(card(id).locator('.explore-ongoing')).toHaveCount(0);
  for(const marker of await page.locator('.explore-ongoing').all()) {
    await marker.scrollIntoViewIfNeeded();await expect(marker).toBeVisible();
    expect(await marker.ariaSnapshot()).toContain('Ongoing');
    const bounds=await marker.evaluate(node=>({left:node.getBoundingClientRect().left,right:node.getBoundingClientRect().right,width:node.clientWidth,content:node.scrollWidth,font:parseFloat(getComputedStyle(node).fontSize)}));
    expect(bounds.left).toBeGreaterThanOrEqual(0);expect(bounds.right).toBeLessThanOrEqual(width);
    expect(bounds.content).toBeLessThanOrEqual(bounds.width);expect(bounds.font).toBeGreaterThanOrEqual(12);
  }
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
  await card('timed-live').locator('.explore-select').click();
  await expect(page.locator('#paper-title')).toHaveText('Ongoing workshop with a confirmed finish');
  await page.getByRole('button',{name:'Back to the board',exact:true}).click();
  await expect(card('timed-live').locator('.explore-select')).toBeFocused();
  await expect(card('timed-live').locator('.explore-ongoing')).toHaveText('Ongoing · Ends Dec 3, 2035, 1:00 AM PHT');
  await page.getByRole('button',{name:'Filters',exact:true}).click();
  await page.getByRole('tab',{name:/Past/}).click();
  await expect(page.locator('.explore-select')).toHaveText(['Finished workshop']);
  await expect(page.locator('.explore-ongoing')).toHaveCount(0);
});

for(const width of [1440,1024,390,320]) test(`Explore ${width}px: filter reveal, nested Escape and retained choices`,async({page})=>{
  await page.setViewportSize({width,height:900});
  await page.route('**/api/events',route=>route.fulfill({json:payload}));
  await page.goto('/');await expect(page.locator('.explore-select')).toHaveCount(3);
  const toggle=page.getByRole('button',{name:'Filters',exact:true});
  await expect(page.locator('.explore-rail')).toHaveCount(0);
  await expect(page.locator('.explore-navbar')).toHaveCount(0);
  await expect(page.locator('.explore-brand')).toContainText('CommunIT');
  await expect(page.getByRole('tablist',{name:'Event section'})).toBeHidden();
  await expect(page.locator('#explore-filter-drawer [role=tablist]')).toHaveAttribute('aria-orientation','horizontal');
  await expect(toggle).toHaveAttribute('aria-expanded','false');
  await expect(filterTrigger(page,'interest')).toHaveCount(0);
  await expect(page.getByRole('searchbox')).toHaveCount(0);
  await toggle.focus();await page.keyboard.press('Enter');
  await expect(page.locator('#explore-filter-drawer')).toBeVisible();
  await expect(page.locator('#explore-filter-drawer')).toHaveCSS('animation-name','filters-slide-right');
  await expect(page.getByRole('tablist',{name:'Event section'})).toBeVisible();
  const search=page.getByRole('searchbox',{name:'Search events'});
  await expect(page.locator('#explore-filter-drawer').getByRole('searchbox')).toBeVisible();
  await search.fill('Software');
  await toggle.click();
  await expect(page.locator('.explore-select')).toHaveText(['Software workshop']);
  await expect(toggle.locator('.explore-filter-count')).toHaveText('1');
  await toggle.click();
  await expect(search).toHaveValue('Software');
  await search.fill('');
  const interest=filterTrigger(page,'interest');
  await interest.click();await expect(page.getByRole('button',{name:'All interests',exact:true})).toBeFocused();
  await page.keyboard.press('Escape');await expect(interest).toBeFocused();
  await expect(toggle).toHaveAttribute('aria-expanded','true');
  await page.keyboard.press('Escape');await expect(toggle).toBeFocused();
  await expect(toggle).toHaveAttribute('aria-expanded','false');
  await toggle.click();await chooseFilter(filterTrigger(page,'interest'),'software_development');
  await toggle.click();await expect(page.locator('.explore-select')).toHaveText(['Software workshop']);
  await toggle.click();await expect(filterTrigger(page,'interest')).toContainText('Software Development');
  const firstBefore=await page.locator('.explore-card').first().evaluate(el=>el.getBoundingClientRect().top+window.scrollY);
  await filterTrigger(page,'attendance').click();
  const firstAfter=await page.locator('.explore-card').first().evaluate(el=>el.getBoundingClientRect().top+window.scrollY);
  expect(firstAfter).toBeCloseTo(firstBefore,1);
  const panel=page.getByRole('group',{name:'How to attend',exact:true});
  const box=(await panel.boundingBox())!;expect(box.x).toBeGreaterThanOrEqual(0);expect(box.x+box.width).toBeLessThanOrEqual(width);
  await panel.getByRole('button',{name:'In person',exact:true}).click();
  await expect(filterTrigger(page,'attendance')).toBeFocused();
  await toggle.click();await page.getByRole('button',{name:'Clear filters',exact:true}).first().click();
  await expect(page.locator('.explore-select')).toHaveCount(3);
  await page.emulateMedia({reducedMotion:'reduce'});await toggle.click();
  await expect(page.locator('#explore-filter-drawer')).toHaveCSS('animation-name','none');
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
});
