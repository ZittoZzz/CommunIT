import {test, expect, type Page} from './beta-fixtures';

const base={organizer:'Community builders',region:'NCR',status:'scheduled',section:'upcoming',start:{value:'2035-12-01',precision:'date'},end:null,deadline:null,registration_status:'open',notices:[],announcements:[],organizer_event_url:'https://example.org/event',announcement_url:'https://example.org/announcement',summary:'A saved community announcement.',topics:['software_development'],format:'online'};
const events=[{...base,id:'workshop',name:'Software workshop'},{...base,id:'old event/&',name:'Past meetup',section:'finished',status:'finished'}, {...base,id:'archived',name:'Archived lead',section:'archived',status:'undated_lead',start:null}];
const payload={events,generated_at:'2035-11-01T00:00:00Z'};
const link=(id:string)=>'/?event='+encodeURIComponent(id);
test.beforeEach(async ({context}) => {
  await context.route('**/api/opportunities', route => route.fulfill({json: {opportunities: []}}));
});
async function fixture(page:Page){
  await page.emulateMedia({reducedMotion:'reduce'});
  await page.route('**/api/events',route=>route.fulfill({json:payload}));
}

test('the only share button sends the exact CommunIT event permalink',async({page})=>{
  await fixture(page);await page.addInitScript(()=>{
    Object.assign(window,{shareCalls:[],copies:[]});
    Object.defineProperty(navigator,'share',{value:async(data:ShareData)=>Reflect.get(window,'shareCalls').push(data)});
  });
  await page.goto('/?tracking=discard#top');await page.getByRole('link', {name: 'Software workshop',exact:true}).click();
  await expect(page.locator('.event-share')).toHaveCount(1);
  await expect(page.getByRole('button',{name:'Share organizer link',exact:true})).toHaveCount(0);
  await page.getByRole('button',{name:'Share',exact:true}).click();
  expect(await page.evaluate(()=>Reflect.get(window,'shareCalls'))).toEqual([
    {title:'Software workshop',url:new URL('/?event=workshop',page.url()).href},
  ]);
});

for (const width of [1366, 390, 320]) test(`switching events keeps one current Share action at ${width}px`, async ({page}, testInfo) => {
  const workshops = [events[0], {...base, id: 'second', name: 'Another workshop', registration_url: 'https://example.org/register'}, {...base, id: 'third', name: 'Third workshop'}];
  await page.setViewportSize({width, height: 844});
  await fixture(page);
  await page.route('**/api/events', route => route.fulfill({json: {...payload, events: workshops}}));
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'share', {value: undefined});
    Object.defineProperty(navigator, 'clipboard', {value: {writeText: async (url: string) => Reflect.set(window, 'copied', url)}});
  });
  await page.goto('/');
  for (const index of [0, 1, 2, 0, 1]) {
    const event = workshops[index];
    await page.getByRole('link', {name: event.name, exact: true}).click();
    await expect(page.locator('#paper-title')).toHaveText(event.name);
    const share = page.getByRole('button', {name: 'Share', exact: true});
    await expect(share).toHaveCount(1);
    await expect(share).toHaveText('Share');
    await expect(page.getByRole('link', {name: 'Sign in to save', exact: true})).toHaveCount(0);
    await share.click();
    await expect(share).toHaveText('Link copied');
    expect(await page.evaluate(() => Reflect.get(window, 'copied'))).toBe(new URL(link(event.id), page.url()).href);
    await page.getByRole('button', {name: 'Back to events', exact: true}).click();
  }
  await page.getByRole('link', {name: workshops[2].name, exact: true}).click();
  // Seed consecutive permalink entries so traversal changes the event without
  // an intermediate listing render unmounting the detail actions.
  await page.evaluate(urls => {
    for (const url of urls) history.pushState({communitEvent: true}, '', url);
  }, workshops.map(event => link(event.id)));
  for (const index of [1, 0]) {
    await page.goBack();
    await expect(page.locator('#paper-title')).toHaveText(workshops[index].name);
    const share = page.getByRole('button', {name: 'Share', exact: true});
    await expect(share).toHaveCount(1);
    await expect(share).toHaveText('Share');
    await share.click();
    expect(await page.evaluate(() => Reflect.get(window, 'copied'))).toBe(new URL(link(workshops[index].id), page.url()).href);
  }
  await expect(page.locator('.event-share')).toHaveCount(1);
  await page.locator('.actions').scrollIntoViewIfNeeded();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await page.screenshot({path: testInfo.outputPath(`single-share-${width}.png`)});
});

test('CommunIT clipboard link opens the same event in a fresh tab and survives reload',async({page,context})=>{
  await fixture(page);await page.addInitScript(()=>{
    Object.defineProperty(navigator,'share',{value:undefined});
    Object.defineProperty(navigator,'clipboard',{value:{writeText:async(url:string)=>Reflect.set(window,'copied',url)}});
  });
  await page.goto('/');await page.getByRole('link', {name: 'Software workshop',exact:true}).click();
  await page.getByRole('button',{name:'Share',exact:true}).click();
  await expect(page.locator('.event-sharing [role=status]')).toHaveText('CommunIT event link copied.');
  const url=await page.evaluate(()=>Reflect.get(window,'copied'));
  const recipient=await context.newPage();await fixture(recipient);await recipient.goto(url);
  await expect(recipient.locator('#paper-title')).toHaveText('Software workshop');await expect(recipient.locator('.warm-hero')).toBeHidden();
  await expect(recipient).toHaveTitle('Software workshop | CommunIT');
  await recipient.reload();await expect(recipient.locator('#paper-title')).toHaveText('Software workshop');
  await recipient.getByRole('button',{name:'Back to events',exact:true}).click();
  await expect(recipient).not.toHaveURL(/event=/);await expect(recipient.getByRole('link', {name: 'Software workshop',exact:true})).toBeFocused();
});

for(const item of events.slice(1,2)) test(`cold link opens ${item.section} event outside Upcoming`,async({page})=>{
  await fixture(page);await page.goto(link(item.id));
  await expect(page.locator('#paper-title')).toHaveText(item.name);
  await expect(page.locator('#paper-title')).toBeFocused();
  await page.getByRole('button',{name:'Back to events',exact:true}).click();
  await expect(page.locator('#warm-board-title')).toBeFocused();
  await expect(page.locator('#warm-board-title')).toHaveText('Upcoming events');
  await expect(page.getByRole('link', {name: item.name,exact:true})).toHaveCount(0);
});

test('browser Back and Forward preserve the selected card and scroll',async({page})=>{
  await fixture(page);await page.goto('/');
  
  const card=page.getByRole('link', {name: 'Software workshop',exact:true});await card.scrollIntoViewIfNeeded();
  const y=await page.evaluate(()=>scrollY);await card.click();await expect(page).toHaveURL(/event=workshop/);
  await page.goBack();await expect(card).toBeFocused();
  expect(Math.abs(await page.evaluate(()=>scrollY)-y)).toBeLessThan(3);
  await page.goForward();await expect(page.locator('#paper-title')).toHaveText('Software workshop');
  await page.keyboard.press('Escape');await expect(card).toBeFocused();
  expect(Math.abs(await page.evaluate(()=>scrollY)-y)).toBeLessThan(3);
  await expect(page.getByRole('searchbox')).toHaveCount(0);
});

test('missing and empty event IDs never substitute another event',async({page})=>{
  await fixture(page);
  for(const id of ['missing','']){
    await page.goto(link(id));await expect(page.getByRole('heading',{name:'Event unavailable',exact:true})).toBeVisible();
    await expect(page.getByText('This event is no longer available on CommunIT.',{exact:true})).toBeVisible();
    await expect(page.locator('.warm-hero')).toBeHidden();await expect(page.locator('.event-sharing')).toHaveCount(0);
  }
});

test('a failed first request keeps the link and Retry opens its event',async({page})=>{
  await page.emulateMedia({reducedMotion:'reduce'});let failing=true;
  await page.route('**/api/events',r=>failing?r.fulfill({status:503,json:{}}):r.fulfill({json:payload}));
  await page.goto(link('workshop'));await expect(page.getByRole('heading',{name:'Couldn’t open this event',exact:true})).toBeVisible();
  failing=false;
  await page.getByRole('button',{name:'Retry',exact:true}).click();await expect(page.locator('#paper-title')).toHaveText('Software workshop');
});

test('late refresh cannot reopen a shared event after returning to the board',async({page})=>{
  await page.emulateMedia({reducedMotion:'reduce'});
  await page.addInitScript(data=>sessionStorage.setItem('communit:board:v2',JSON.stringify({version:2,data})),payload);
  let release!:()=>void;const held=new Promise<void>(resolve=>release=resolve);
  await page.route('**/api/events',async r=>{await held;await r.fulfill({json:payload});});
  await page.goto(link('workshop'));await expect(page.locator('#paper-title')).toHaveText('Software workshop');
  await page.getByRole('button',{name:'Back to events',exact:true}).click();
  const card=page.getByRole('link', {name: 'Software workshop',exact:true});
  await expect(card).toBeFocused();
  const refreshed=page.waitForResponse('**/api/events');
  release();await refreshed;
  await expect(card).toBeFocused();
  await expect(page).not.toHaveURL(/event=/);await expect(page.locator('.explore-detail')).toHaveCount(0);
});

test('CommunIT manual-copy fallback has its own labeled URL',async({page})=>{
  await fixture(page);await page.addInitScript(()=>{
    Object.defineProperty(navigator,'share',{value:undefined});Object.defineProperty(navigator,'clipboard',{value:undefined});
  });
  await page.goto(link('workshop'));const share=page.getByRole('button',{name:'Share',exact:true});await share.click();
  await expect(page.getByRole('textbox',{name:'CommunIT event link'})).toHaveValue(new URL('/?event=workshop',page.url()).href);
  await expect(share).toBeFocused();
});

test('archived undated links are unavailable rather than selecting another event',async({page})=>{
  await fixture(page);await page.goto(link('archived'));
  await expect(page.getByRole('heading',{name:'Event unavailable',exact:true})).toBeVisible();
  await expect(page.locator('.event-sharing')).toHaveCount(0);
});
