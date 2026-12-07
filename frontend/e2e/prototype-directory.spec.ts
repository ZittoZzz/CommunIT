import {test, expect, type Page} from '@playwright/test';
import {chooseFilter, filterTrigger} from './filter-helpers';
const stamp=(value:string)=>({raw:value,value,precision:'datetime',timezone:'Asia/Manila'});
const base={organizer:'Community builders',section:'upcoming',status:'scheduled',format:'in_person',region:'NCR',topics:['ai_data'],start:stamp('2026-11-25T18:00:00+08:00'),end:null,deadline:null,registration_status:'open',announcements:[{url:'https://organizer.example/event',access:'full',kind:'announcement'}],notices:[],summary:'Build and share a practical community project.',announcement_url:'https://organizer.example/event',registration_url:'https://organizer.example/register',price:{kind:'unknown'}};
const events=Array.from({length:20},(_,i)=>({...base,id:`event-${i}`,name:i===0?'A very long title about building community software and data projects together at a practical workshop':`Community workshop ${i}`,topics:i%2?['cloud']:['ai_data'],format:i%2?'online':'in_person',
 image_url:i===0?'https://images.example/poster.svg':i===1?'https://images.example/broken.jpg':null,
 start:i===2?stamp('2026-11-24T18:00:00Z'):i===3?null:base.start,
 status:i===3?'date_conflict':base.status,
 section:i>15?'unconfirmed':'upcoming',
 deadline:i===0?stamp('2026-11-23T12:00:00+08:00'):null,
 field_evidence:i===0?{format:{url:base.announcement_url,quote:'Schema.org eventAttendanceMode=OfflineEventAttendanceMode; location='+JSON.stringify({'@type':'Place',name:'Community learning hall',address:{addressLocality:'Quezon City',streetAddress:'Third floor, a very long street address in a community building on Example Avenue',addressCountry:'PH'}})}}:{},
}));
async function setup(page:Page,width=1366,mascots=true){
 await page.setViewportSize({width,height:width===1366?768:844});await page.clock.setFixedTime(new Date('2026-11-25T08:00:00Z'));
 if(!mascots)await page.route('http://127.0.0.1:5173/',async route=>{const response=await route.fetch();await route.fulfill({response,body:(await response.text()).replace('<head>','<head><meta name="communit-mascots" content="off">')});});
 await page.route('**/api/events',route=>route.fulfill({json:{events,generated_at:'2026-11-25T08:00:00Z',listings_updated_at:'2026-11-23T12:10:00Z'}}));
 await page.route('https://images.example/poster.svg',route=>route.fulfill({contentType:'image/svg+xml',body:'<svg xmlns="http://www.w3.org/2000/svg" width="240" height="360"><rect width="240" height="360" fill="#254bd6"/><text x="30" y="180" fill="white">EVENT POSTER</text></svg>'}));
 await page.route('https://images.example/broken.jpg',route=>route.fulfill({status:404,body:'missing'}));
 await page.goto('/');await expect(page.locator('.event-card')).toHaveCount(16);
}
for(const width of [1366,390])test(`compact directory and covers at ${width}px`,async({page},info)=>{
 await setup(page,width);
 await expect(page.locator('body')).toHaveCSS('background-image','none');await expect(page.locator('body')).toHaveCSS('background-color','rgb(241, 243, 246)');
 await expect(page.locator('header')).toHaveCSS('background-color','rgb(255, 255, 255)');
 await expect(page.locator('.event-card.is-selected')).toHaveCSS('background-color','rgb(237, 242, 255)');
 await expect(page.locator('.week-strip')).toContainText('Nov 23–Nov 29 · 15 events');
 await expect(page.locator('footer .directory-updated')).toContainText('Nov 23, 2026, 8:10 PM PHT');
 for(const control of [page.getByRole('searchbox'),filterTrigger(page,'interest'),filterTrigger(page,'attendance')])await expect(control).toBeInViewport({ratio:1});
 const tabs=page.getByRole('tablist');await expect(tabs).toBeInViewport({ratio:1});
 await expect(page.locator('#notice-event-0')).toBeInViewport({ratio:1});
 await expect(page.locator('#notice-event-0').locator('..').locator('../..').locator('..').locator('img')).toHaveJSProperty('naturalWidth',240);
 const broken=page.locator('.event-card').filter({has:page.locator('#notice-event-1')});await expect(broken.locator('.cover')).toHaveClass(/generated/);
 const unknown=page.locator('.event-card').filter({has:page.locator('#notice-event-3')});await expect(unknown.locator('.cover-date')).toHaveText('Date TBA');
 if(width>760){
  const list=(await page.locator('.browse-column').boundingBox())!,detail=(await page.locator('.pinned-detail').boundingBox())!;expect(list.width/detail.width).toBeCloseTo(1.48,1);
  await expect(page.locator('#paper-title')).toBeInViewport();await expect(page.locator('.cover-large img')).toHaveCSS('object-fit','contain');
  await expect(page.locator('.cover-large')).toHaveAttribute('href',base.announcement_url);
  await page.screenshot({path:info.outputPath('desktop.png')});
  await page.evaluate(()=>scrollTo(0,320));await expect.poll(async()=>(await page.locator('.pinned-detail').boundingBox())!.y).toBe(10);
  const y=await page.evaluate(()=>scrollY);await page.locator('#notice-event-4').click();expect(await page.evaluate(()=>scrollY)).toBe(y);
 }else{
  await expect(page.locator('.pinned-detail')).not.toBeVisible();await expect(page.locator('.mobile-desk')).toBeVisible();await expect(page.locator('.desk-slot')).not.toBeVisible();
  await page.screenshot({path:info.outputPath('mobile.png')});
  await page.locator('#notice-event-0').click();await expect(page.locator('.cover-large img')).toHaveCSS('object-fit','contain');
  await expect(page.locator('.venue-address')).toContainText('Third floor');
  await expect(page.locator('.deadline-detail')).toContainText('Registration deadline');
  await page.screenshot({path:info.outputPath('mobile-notice.png')});
  await page.getByRole('button',{name:'Back to the board'}).click();await expect(page.locator('#notice-event-0')).toBeFocused();
 }
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
});

test('desk changes, caption expires, hint persists, cat and tab slots stay put',async({page})=>{
 await setup(page);const desk=page.locator('.desk-slot .desk-item');const title=await desk.getAttribute('title');
 await expect(desk.locator('.desk-hint')).toBeVisible();await desk.focus();await page.keyboard.press('Enter');await expect(desk).not.toHaveAttribute('title',title!);
 await expect(page.locator('.desk-slot .desk-bubble')).toHaveClass(/visible/);await expect(desk.locator('.desk-hint')).toHaveCount(0);
 await expect(page.locator('.desk-slot .desk-bubble')).not.toHaveClass(/visible/,{timeout:4000});
 const next=await desk.getAttribute('title');await page.keyboard.press('Space');await expect(desk).not.toHaveAttribute('title',next!);
 await page.reload();await expect(desk.locator('.desk-hint')).toHaveCount(0);
 await page.evaluate(()=>scrollTo(0,350));await expect(page.locator('.control-top')).toHaveClass(/is-pinned/);await expect(page.locator('.peek-cat')).toHaveCSS('opacity','1');
});

test('mascots off still pins and hides tabs; reduced motion disables animation',async({page})=>{
 await page.emulateMedia({reducedMotion:'reduce'});await setup(page,390,false);
 await expect(page.locator('.mascot,.desk-slot,.mobile-desk,.peek-cat')).toHaveCount(0);
 await page.evaluate(()=>scrollTo(0,400));await expect(page.locator('.control-top')).toHaveClass(/scrolling-pinned/);
 await expect(page.locator('#tab-confirmation')).toHaveCSS('visibility','hidden');await expect(page.locator('#tab-upcoming')).toBeVisible();
 await expect(page.locator('#tab-confirmation')).toHaveCSS('visibility','visible',{timeout:1000});
 await page.locator('#tab-confirmation').click();await expect(page.locator('.event-card')).toHaveCount(4);
 await page.locator('#tab-confirmation').focus();await page.keyboard.press('Home');await expect(page.locator('#tab-upcoming')).toBeFocused();
 await page.getByRole('searchbox').focus();await filterTrigger(page,'interest').click();await expect(page.locator('.filter-panel')).toHaveCSS('animation-name','none');
});

test('filters, empty results, poster fallback and mobile Back preserve real state',async({page})=>{
 await setup(page,390);await chooseFilter(filterTrigger(page,'interest'),'cloud');await chooseFilter(filterTrigger(page,'attendance'),'in_person');
 await expect(page.getByRole('heading',{name:'No matches for these filters.'})).toBeVisible();await chooseFilter(filterTrigger(page,'attendance'),'');
 await expect(page.locator('.event-card')).toHaveCount(8);await page.getByRole('searchbox').fill('workshop');
 const card=page.locator('#notice-event-9');await card.scrollIntoViewIfNeeded();
 await card.evaluate(el=>el.addEventListener('pointerdown',()=>{(el as HTMLElement).dataset.y=String(scrollY);},{once:true}));await card.click();
 const y=Number(await card.getAttribute('data-y'));await expect(page.locator('#paper-title')).toHaveText('Community workshop 9');
 await expect(page.locator('.found-note')).toContainText('About our data');await expect(page.locator('.found-note')).toContainText('Incomplete');await expect(page.locator('.excerpt')).toHaveText(base.summary);
 await page.getByRole('link',{name:/View organizer’s page/}).scrollIntoViewIfNeeded();await expect(page.getByRole('link',{name:/View organizer’s page/})).toBeInViewport();
 await page.getByRole('button',{name:'Back to the board'}).click();await expect(card).toBeFocused();expect(await page.evaluate(()=>scrollY)).toBe(y);
 await expect(page.getByRole('searchbox')).toHaveValue('workshop');await expect(filterTrigger(page,'interest')).toContainText('Cloud');
});
