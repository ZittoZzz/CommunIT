import {test, expect} from '@playwright/test';
const payload={events:[{id:'workshop',name:'Software workshop',organizer:'Community builders',region:'NCR',geography:'philippines',status:'scheduled',section:'upcoming',start:{value:'2035-12-01',precision:'date'},notices:[],announcements:[],announcement_url:'https://example.org/event',topics:['software_development'],format:'online'}]};
const gate=()=>{let release!:()=>void;const promise=new Promise<void>(resolve=>release=resolve);return {promise,release};};

for(const width of [1360,390,320])test(`welcome at ${width}px remains after fast data, then hands off to hero once`,async({page})=>{
 await page.setViewportSize({width,height:768});await page.route('**/api/events',route=>route.fulfill({json:payload}));
 await page.goto('/');await expect(page.locator('.first-open-brand')).toBeVisible();
 await page.waitForTimeout(1300);await expect(page.locator('.first-open-screen')).toBeVisible();await expect(page.locator('.intro-hero')).toBeHidden();
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth && document.documentElement.scrollHeight<=innerHeight+1)).toBe(true);
 await expect(page.locator('.intro-hero')).toBeVisible({timeout:4000});await expect(page.locator('.first-open-screen')).toHaveCount(0);
 await page.locator('.explore-select').click();await expect(page.locator('#paper-title')).toHaveText('Software workshop');
 await page.getByRole('button',{name:'Back to the board',exact:true}).click();await expect(page.locator('.explore-select')).toBeFocused();
 await expect(page.locator('.first-open-screen')).toHaveCount(0);
 await page.reload();await expect(page.locator('.intro-hero')).toBeVisible();await expect(page.locator('.first-open-screen')).toHaveCount(0);
});

test('Skip intro immediately starts the handoff and moves keyboard focus to the hero',async({page})=>{
 await page.route('**/api/events',route=>route.fulfill({json:payload}));await page.goto('/');
 await page.getByRole('button',{name:'Skip intro',exact:true}).focus();await page.keyboard.press('Enter');
 await expect(page.locator('#intro-title')).toBeFocused();await expect(page.locator('.first-open-screen')).toHaveCount(0);
 expect(await page.evaluate(()=>sessionStorage.getItem('communit:welcome:v2'))).toBe('seen');
});

test('welcome completion does not wait for the API and preserves board Retry',async({page})=>{
 const pending=gate();let fail=true;
 await page.route('**/api/events',async route=>{await pending.promise;await route.fulfill(fail?{status:503,body:'unavailable'}:{json:payload});});
 await page.goto('/');await page.getByRole('button',{name:'Skip intro',exact:true}).click();
 await expect(page.locator('.intro-hero')).toBeVisible();await expect(page.locator('.opening-ticket')).toContainText('Loading event listings');
 pending.release();await expect(page.locator('.opening-ticket')).toContainText('Couldn’t open the board');
 fail=false;await page.getByRole('button',{name:'Retry',exact:true}).click();await expect(page.locator('.explore-select')).toHaveCount(1);
 await expect(page.locator('.first-open-screen')).toHaveCount(0);
});

for(const mode of ['reduce','forced'] as const)test(`${mode} keeps a static welcome and immediate Skip intro`,async({page})=>{
 await page.emulateMedia(mode==='reduce'?{reducedMotion:'reduce'}:{forcedColors:'active'});
 await page.route('**/api/events',route=>route.fulfill({json:payload}));await page.goto('/');
 await expect(page.locator('.first-open-screen')).toBeVisible();
 expect(await page.locator('.first-open-screen').evaluate(el=>el.getAnimations({subtree:true}).length)).toBe(0);
 await page.getByRole('button',{name:'Skip intro',exact:true}).click();await expect(page.locator('.first-open-screen')).toHaveCount(0);
 expect(await page.locator('.intro-hero').evaluate(el=>el.getAnimations().length)).toBe(0);
});

for(const url of ['/?event=workshop','/?view=sources'])test(`direct route ${url} bypasses welcome`,async({page})=>{
 await page.route('**/api/events',route=>route.fulfill({json:payload}));await page.route('**/api/sources',route=>route.fulfill({json:{sources:[]}}));
 await page.goto(url);await expect(page.locator('.first-open-screen')).toHaveCount(0);
 if(url.includes('event'))await expect(page.locator('#paper-title')).toHaveText('Software workshop');
 else await expect(page.getByRole('heading',{name:'Sources & method',exact:true})).toBeVisible();
});

test('brand focus transfers to the hero brand after the logo animation',async({page})=>{
 await page.route('**/api/events',route=>route.fulfill({json:payload}));await page.goto('/');
 await page.locator('.first-open-brand').focus();
 await expect(page.locator('.intro-masthead .intro-logo')).toBeFocused({timeout:5000});
});

test('hidden tabs pause opening time and the logo',async({page})=>{
 await page.route('**/api/events',route=>route.fulfill({json:payload}));await page.goto('/');
 await expect(page.locator('.first-open-screen')).toBeVisible();
 await page.evaluate(()=>{Object.defineProperty(document,'hidden',{configurable:true,get:()=>true});document.dispatchEvent(new Event('visibilitychange'));});
 await expect(page.locator('.first-open-screen')).toHaveAttribute('data-paused','true');
 await page.waitForTimeout(3400);await expect(page.locator('.intro-hero')).toBeHidden();
 await page.evaluate(()=>{Object.defineProperty(document,'hidden',{configurable:true,get:()=>false});document.dispatchEvent(new Event('visibilitychange'));});
 await expect(page.locator('.intro-hero')).toBeVisible({timeout:5000});
});

test('storage denial still allows Skip intro and does not replay in-session',async({page})=>{
 await page.addInitScript(()=>{Storage.prototype.getItem=()=>{throw Error('blocked');};Storage.prototype.setItem=()=>{throw Error('blocked');};});
 await page.route('**/api/events',route=>route.fulfill({json:payload}));await page.goto('/');await page.getByRole('button',{name:'Skip intro',exact:true}).click();
 await page.locator('.explore-select').click();await page.getByRole('button',{name:'Back to the board',exact:true}).click();
 await expect(page.locator('.explore-select')).toBeFocused();await expect(page.locator('.first-open-screen')).toHaveCount(0);
});

for(const width of [1360,390,320])test(`logo lands on the prepared masthead without a remount at ${width}px`,async({page})=>{
 await page.setViewportSize({width,height:844});
 await page.addInitScript(()=>{const timeout=window.setTimeout;window.setTimeout=((fn:TimerHandler,delay?:number,...args:unknown[])=>timeout(fn,delay===2200||delay===800?60000:delay,...args)) as typeof setTimeout;});
 await page.route('**/api/events',route=>route.fulfill({json:payload}));await page.goto('/');
 await expect(page.locator('.intro-hero')).toBeHidden();
 await page.locator('.intro-hero').evaluate(el=>{(window as any).preparedHero=el;});
 await page.getByRole('button',{name:'Skip intro',exact:true}).click();
 const result=await page.evaluate(()=>{
   const animations=document.getAnimations().filter(a=>a.effect?.getTiming().duration===800);
   animations.forEach(a=>{a.pause();a.currentTime=800;});
   const mark=document.querySelector('.logo-board')!.getBoundingClientRect();
   const target=document.querySelector('.intro-logo img')!.getBoundingClientRect();
   const name=document.querySelector('.first-open-wordmark')!.getBoundingClientRect();
   const targetName=document.querySelector('.intro-logo span')!.getBoundingClientRect();
   return {sameHero:(window as any).preparedHero===document.querySelector('.intro-hero'),markX:Math.abs(mark.x-target.x),markY:Math.abs(mark.y-(target.y+target.height*9/80)),markWidth:Math.abs(mark.width-target.width),nameX:Math.abs(name.x-targetName.x),nameWidth:Math.abs(name.width-targetName.width),opacity:getComputedStyle(document.querySelector('.intro-stage')!).opacity,overflow:document.documentElement.scrollWidth>innerWidth};
 });
 expect(result.sameHero).toBe(true);expect(result.markX).toBeLessThan(1);expect(result.markY).toBeLessThan(1);expect(result.markWidth).toBeLessThan(1);expect(result.nameX).toBeLessThan(1);expect(result.nameWidth).toBeLessThan(1);expect(result.opacity).toBe('1');expect(result.overflow).toBe(false);
});

test('scrolling during the handoff settles the page without blocking navigation',async({page})=>{
 await page.route('**/api/events',route=>route.fulfill({json:payload}));await page.goto('/');
 await page.getByRole('button',{name:'Skip intro',exact:true}).click();
 await page.mouse.wheel(0,180);
 await expect(page.locator('.intro-masthead .intro-logo')).toHaveCSS('opacity','1');
 await expect(page.locator('.intro-stage')).toHaveCSS('opacity','1');
 await expect(page.locator('.first-open-screen')).toHaveCount(0);
 await page.locator('.explore-select').click();await expect(page.locator('#paper-title')).toHaveText('Software workshop');
});
