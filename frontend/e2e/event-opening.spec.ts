import {test, expect, type Page} from '@playwright/test';

const event = {id:'opening',name:'Community workshop',organizer:'Community builders',geography:'PH',region:'NCR',status:'scheduled',section:'upcoming',start:{value:'2035-12-01',precision:'date'},end:null,deadline:null,registration_status:'open',notices:[],announcements:[],organizer_event_url:'https://example.org/event',summary:'Learn with the community.',topics:['software_development'],format:'online'};
async function setup(page: Page) {
  await page.addInitScript(() => sessionStorage.setItem('communit:welcome:v2', 'seen'));
  await page.route('**/api/events', route => route.fulfill({json:{events:[event],generated_at:'2035-11-01T00:00:00Z'}}));
  await page.goto('/');
  await page.locator('.explore-select').scrollIntoViewIfNeeded();
  // Let the independent, one-time directory entrance settle before measuring navigation.
  await page.waitForTimeout(700);
}


for (const width of [1360,390]) test(`immediate opening and Escape return at ${width}px preserve focus and history`, async ({page}) => {
  await page.setViewportSize({width,height:844});
  await setup(page);
  const card=page.locator('.explore-select');await card.focus();
  const y=await page.evaluate(()=>scrollY);
  const immediate=await card.evaluate(button=>{(button as HTMLButtonElement).click();return {focus:document.activeElement?.id,title:document.querySelector('#paper-title')?.textContent};});
  expect(immediate).toEqual({focus:'paper-title',title:event.name});
  await expect(page.locator('html')).not.toHaveAttribute('data-event-opening');
  await page.keyboard.press('Escape');await expect(card).toBeFocused();
  expect(Math.abs(await page.evaluate(()=>scrollY)-y)).toBeLessThan(3);
  await page.goForward();await expect(page.locator('#paper-title')).toBeFocused();
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
});

for (const quiet of ['reduce','forced'] as const) test(`${quiet} opens and returns without motion`, async ({page}) => {
  await page.emulateMedia(quiet==='reduce'?{reducedMotion:'reduce'}:{forcedColors:'active'});await setup(page);
  await page.locator('.explore-select').click();await expect(page.locator('#paper-title')).toBeFocused();
  expect(await page.locator('.explore-detail').evaluate(el=>el.getAnimations({subtree:true}).length)).toBe(0);
  await page.locator('.explore-back').click();await expect(page.locator('.explore-select')).toBeFocused();
  expect(await page.locator('.intro-board').evaluate(el=>el.getAnimations().length)).toBe(0);
});

for (const method of ['button','browser'] as const) test(`${method} Back restores filters and position`, async ({page}) => {
  await setup(page);await page.getByRole('button',{name:'Filters',exact:true}).click();await page.getByRole('searchbox').fill('Community');
  const card=page.locator('.explore-select');await card.focus();const y=await page.evaluate(()=>scrollY);
  await card.click();await expect(page.locator('#paper-title')).toBeFocused();
  if(method==='button')await page.locator('.explore-back').click();else await page.goBack();
  await expect(card).toBeFocused();expect(Math.abs(await page.evaluate(()=>scrollY)-y)).toBeLessThan(3);
  await expect(page.getByRole('searchbox')).toHaveValue('Community');await page.goForward();await expect(page.locator('#paper-title')).toBeFocused();
});

test('cold permalink returns without leaving the site',async({page})=>{
  await page.route('**/api/events',r=>r.fulfill({json:{events:[event]}}));await page.goto('/?event=opening');
  await expect(page.locator('#paper-title')).toHaveText(event.name);
  await expect(page.locator('#paper-title')).toBeFocused();await page.keyboard.press('Escape');
  await expect(page.locator('.explore-select')).toBeFocused();await expect(page).toHaveURL(/\/$/);
});

test('repeated Back clicks create only one history traversal',async({page})=>{
  await setup(page);await page.locator('.explore-select').click();await expect(page.locator('#paper-title')).toBeFocused();
  await page.locator('.explore-back').evaluate(button=>{(button as HTMLButtonElement).click();(button as HTMLButtonElement).click();});
  await expect(page.locator('.explore-select')).toBeFocused();await expect(page).toHaveURL(/\/$/);
  await page.goForward();await expect(page.locator('#paper-title')).toBeFocused();
});

test('navigation never waits for browser snapshots or animation support',async({page})=>{
  await page.addInitScript(()=>{document.startViewTransition=()=>{throw new Error('Navigation must not capture snapshots');};Object.defineProperty(Element.prototype,'animate',{value:undefined});});
  await setup(page);await page.locator('.explore-select').click();await expect(page.locator('#paper-title')).toBeFocused();
  await page.keyboard.press('Escape');await expect(page.locator('.explore-select')).toBeFocused();
});

test('arrival is stationary, immediate, cancellable and repeatable',async({page})=>{
  await setup(page);
  const frames=await page.locator('.explore-select').evaluate(button=>{
    (button as HTMLButtonElement).click();const a=document.querySelector('.explore-detail')!.getAnimations()[0];
    return {duration:a.effect!.getTiming().duration,delay:a.effect!.getTiming().delay,frames:(a.effect as KeyframeEffect).getKeyframes()};
  });
  expect(frames.duration).toBe(160);expect(frames.delay).toBe(0);expect(frames.frames.every(f=>!('transform' in f)&&!('clipPath' in f))).toBe(true);
  await page.mouse.wheel(0,10);expect(await page.locator('.explore-detail').evaluate(el=>el.getAnimations().length)).toBe(0);
  await page.keyboard.press('Escape');await expect(page.locator('.explore-select')).toBeFocused();
  await page.locator('.explore-select').click();await expect(page.locator('#paper-title')).toBeFocused();
  await expect.poll(()=>page.locator('.explore-detail').evaluate(el=>el.getAnimations().length)).toBe(0);
});

test('press feedback ends on release without a held navigation highlight',async({page})=>{
  await setup(page);const card=page.locator('.explore-select');const box=await card.boundingBox();
  await page.mouse.move(box!.x+12,box!.y+box!.height/2);await page.mouse.down();
  expect(await card.evaluate(el=>getComputedStyle(el,'::after').borderTopWidth)).toBe('0px');
  await page.mouse.up();await expect(page.locator('#paper-title')).toBeFocused();
  expect(await page.locator('#paper-title').evaluate(el=>getComputedStyle(el).outlineStyle)).toBe('none');await expect(page.locator('[data-navigation-pending]')).toHaveCount(0);
  await page.keyboard.press('Escape');await expect(card).toBeFocused();await expect(page.locator('[data-navigation-pending]')).toHaveCount(0);
  expect(await card.evaluate(el=>getComputedStyle(el,'::after').outlineStyle)).toBe('solid');
});
