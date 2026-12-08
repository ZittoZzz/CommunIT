import {test, expect, type Page} from '@playwright/test';

const event = {id:'share-workshop',name:'Community software workshop',organizer:'Community builders',region:'NCR',status:'scheduled',section:'upcoming',start:{value:'2035-12-01',precision:'date'},end:null,deadline:null,registration_status:'open',notices:[],announcements:[],announcement_url:'https://example.org/announcement',organizer_event_url:'https://example.org/workshop',registration_url:'https://example.org/register',summary:'Bring your questions to a community software workshop.',topics:['software_development'],format:'online'};
const payload = {events:[event],generated_at:'2035-11-01T00:00:00Z'};
const permalink=(page:Page,id=event.id)=>new URL('/?'+new URLSearchParams({event:id}),page.url()).href;

async function openEvent(page: Page, events = payload.events) {
  await page.emulateMedia({reducedMotion:'reduce'});
  await page.route('**/api/events',r=>r.fulfill({json:{...payload,events}}));
  await page.goto('/');
  await page.getByRole('link',{name:event.name,exact:true}).click();
}

async function mockSharing(page: Page, native: 'success' | 'cancel' | 'failure' | 'pending' | 'absent', clipboard: 'success' | 'failure' | 'absent' = 'success') {
  await page.addInitScript(({native,clipboard})=>{
    const calls: ShareData[] = [], copies: string[] = [];
    Object.assign(window,{shareCalls:calls,copyCalls:copies});
    Object.defineProperty(navigator,'share',{configurable:true,value:native==='absent' ? undefined : async (data: ShareData)=>{
      calls.push(data);
      if(native==='cancel') throw new DOMException('Cancelled','AbortError');
      if(native==='failure') throw new DOMException('Blocked','NotAllowedError');
      if(native==='pending') await new Promise<void>(resolve=>Object.assign(window,{finishShare:resolve}));
    }});
    Object.defineProperty(navigator,'clipboard',{configurable:true,value:clipboard==='absent' ? undefined : {writeText:async (text: string)=>{
      if(clipboard==='failure') throw new DOMException('Blocked','NotAllowedError');
      copies.push(text);
    }}});
  },{native,clipboard});
}

test('native sharing uses the specific CommunIT URL and leaves reading and focus intact',async({page})=>{
  await mockSharing(page,'success'); await openEvent(page);
  const share=page.getByRole('button',{name:'Share',exact:true});
  await share.focus(); await page.keyboard.press('Enter');
  expect(await page.evaluate(()=>Reflect.get(window,'shareCalls'))).toEqual([{title:event.name,url:permalink(page)}]);
  expect(await page.evaluate(()=>Reflect.get(window,'copyCalls'))).toEqual([]);
  await expect(share).toBeFocused(); await expect(share).toHaveText('Share');
  await expect(page.locator('#paper-title')).toHaveText(event.name);
  await expect(page.getByRole('link',{name:/^Register/})).toHaveAttribute('href',event.registration_url);
});

test('cancelling native sharing does not copy or report a failure',async({page})=>{
  await mockSharing(page,'cancel'); await openEvent(page);
  const share=page.getByRole('button',{name:'Share',exact:true});await share.click();
  await expect(share).toHaveAttribute('aria-busy','false');await expect(share).toHaveText('Share');
  expect(await page.evaluate(()=>Reflect.get(window,'copyCalls'))).toEqual([]);
  await expect(page.locator('.actions [role=status]')).toBeEmpty();
  await expect(page.getByRole('textbox',{name:'CommunIT event link'})).toHaveCount(0);
});

test('pending sharing ignores repeated activation without losing keyboard focus',async({page})=>{
  await mockSharing(page,'pending'); await openEvent(page);
  const share=page.getByRole('button',{name:'Share',exact:true});await share.focus();await page.keyboard.press('Enter');
  await expect(share).toHaveAttribute('aria-disabled','true');await page.keyboard.press('Enter');
  expect(await page.evaluate(()=>Reflect.get(window,'shareCalls').length)).toBe(1);
  await page.evaluate(()=>Reflect.get(window,'finishShare')());
  await expect(share).toHaveAttribute('aria-disabled','false');await expect(share).toBeFocused();
});

for(const native of ['absent','failure'] as const) test(`${native} native share copies the CommunIT link and resets for another event`,async({page})=>{
  await mockSharing(page,native);await openEvent(page,[event,{...event,id:'second',name:'Another workshop',organizer_event_url:'https://example.org/second'}]);
  const share=page.getByRole('button',{name:'Share',exact:true});
  await share.click();
  await expect(share).toHaveText('Link copied');await expect(page.locator('.actions [role=status]')).toHaveText('CommunIT event link copied.');
  // The adopted reading layout gives each label its intrinsic width and wraps actions.
  // Feedback must retain keyboard focus and fit the panel at a usable target size.
  await expect(share).toBeFocused();
  const box=(await share.boundingBox())!,panel=(await page.locator('.event-reading-essentials').boundingBox())!;
  expect(box.height).toBeGreaterThanOrEqual(44);
  expect(box.x).toBeGreaterThanOrEqual(panel.x);
  expect(box.x+box.width).toBeLessThanOrEqual(panel.x+panel.width);
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
  expect(await page.evaluate(()=>Reflect.get(window,'copyCalls'))).toEqual([permalink(page)]);
  await page.keyboard.press('Escape');await expect(page.getByRole('link',{name:event.name,exact:true})).toBeFocused();
  await page.getByRole('link',{name:'Another workshop',exact:true}).click();await expect(share).toHaveText('Share');await share.click();
  expect(await page.evaluate(()=>Reflect.get(window,'copyCalls'))).toEqual([permalink(page),permalink(page,'second')]);
});

for(const width of [1366,390,320]) test(`share actions ${width}px: adjacent, touch sized, and manually copyable when clipboard is blocked`,async({page},testInfo)=>{
  await page.setViewportSize({width,height:844});await mockSharing(page,'absent','failure');await openEvent(page);
  const share=page.getByRole('button',{name:'Share',exact:true}),organizer=page.getByRole('link',{name:/^Register/});
  await share.scrollIntoViewIfNeeded();
  await expect(page.locator('.event-share')).toHaveCount(1);
  const b=(await share.boundingBox())!,a=(await organizer.boundingBox())!;
  if(width===1366) expect(b.y).toBeCloseTo(a.y,0);
  await expect(organizer).toBeVisible();
  expect(b.height).toBeGreaterThanOrEqual(44);
  await page.screenshot({path:testInfo.outputPath(`actions-${width}.png`)});
  await share.focus();await page.keyboard.press('Space');await expect(share).toBeFocused();
  const input=page.getByRole('textbox',{name:'CommunIT event link'});await expect(input).toHaveValue(permalink(page));
  await expect(input).toHaveCSS('color','rgb(23, 24, 28)');
  await expect.poll(()=>page.evaluate(()=>{
    const board=document.querySelector('.warm-board')!.getBoundingClientRect();
    const facts=document.querySelector('.event-reading-essentials')!.getBoundingClientRect();
    const backdrop=getComputedStyle(document.querySelector('.event-color-backdrop')!);
    return parseFloat(backdrop.getPropertyValue('--event-color-hold'))>=facts.bottom-board.top;
  })).toBe(true);
  await expect(page.locator('.actions [role=status]')).toContainText('Couldn’t copy automatically');
  await page.keyboard.press('Tab');await expect(input).toBeFocused();
  expect(await input.evaluate((e:HTMLInputElement)=>e.selectionEnd!-e.selectionStart!)).toBe(permalink(page).length);
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
  await page.screenshot({path:testInfo.outputPath(`manual-${width}.png`)});
  await page.emulateMedia({forcedColors:'active'});await share.focus();
  expect(await share.evaluate(e=>parseFloat(getComputedStyle(e).outlineWidth))).toBeGreaterThan(0);
});

test('absent clipboard offers manual copying and unsafe URLs are never shared',async({page})=>{
  await mockSharing(page,'absent','absent');
  await openEvent(page,[{...event,organizer_event_url:'javascript:alert(1)'},{...event,id:'unsafe',name:'No usable link',organizer_event_url:'javascript:alert(1)',announcement_url:'data:text/plain,invalid',registration_url:'https://user:pass@example.org/private'}]);
  await page.getByRole('button',{name:'Share',exact:true}).click();
  await expect(page.getByRole('textbox',{name:'CommunIT event link'})).toHaveValue(permalink(page));
  await page.getByRole('button',{name:'Back to events',exact:true}).click();
  await page.getByRole('link',{name:'No usable link',exact:true}).click();
  const share=page.getByRole('button',{name:'Share',exact:true});
  await expect(share).toBeVisible();await share.click();
  await expect(page.getByRole('textbox',{name:'CommunIT event link'})).toHaveValue(permalink(page,'unsafe'));
  await expect(page.getByRole('link',{name:/^View organizer’s page/})).toHaveCount(0);
});
