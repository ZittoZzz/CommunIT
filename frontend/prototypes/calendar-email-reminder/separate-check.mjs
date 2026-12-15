import {chromium, expect} from '../../node_modules/@playwright/test/index.mjs';
import {writeFile, mkdir} from 'node:fs/promises';
const base='http://127.0.0.1:5198';
const out=new URL('../../../data/calendar-email-reminder-2026-12-10/',import.meta.url).pathname;
const shots=new URL('../../../.impeccable/review/calendar-email-reminder/separate/',import.meta.url).pathname;
await mkdir(shots,{recursive:true});
const browser=await chromium.launch({headless:true});const results=[];
async function run(name,fn,options={}){
 if(process.env.CALENDAR_CHECK && !name.includes(process.env.CALENDAR_CHECK))return;
 const context=await browser.newContext({viewport:{width:1440,height:900},reducedMotion:process.env.CALENDAR_MOTION==='normal'?'no-preference':'reduce',...options});
 const page=await context.newPage(); const errors=[],writes=[],external=[];
 page.on('pageerror',e=>errors.push(e.message));
 await context.route('**/*',r=>{if(!['GET','HEAD'].includes(r.request().method())){writes.push(r.request().url());return r.abort();}if(new URL(r.request().url()).origin!==base){external.push(r.request().url());return r.abort();}return r.continue();});
 try{await fn(page);expect(errors).toEqual([]);expect(writes).toEqual([]);expect(external).toEqual([]);results.push({name,passed:true});}
 catch(e){results.push({name,passed:false,error:e.message,errors,writes,external});}
 await context.close();
}
async function home(page,query=''){
 await page.goto(base+'/?'+query+'#events');
 await expect(page.locator('.listing-calendar-heading h3')).toHaveText('December 2026');
 await page.evaluate(()=>document.fonts.ready);
 await page.locator('#warm-board-title').evaluate(e=>e.scrollIntoView({block:'start'}));
 await page.waitForTimeout(100);
}
async function expand(page){const details=page.locator('.listing-calendar details');if(!await details.evaluate(e=>e.open))await page.locator('.listing-calendar summary').click();}
const reminder=page=>page.locator('.calendar-email-reminder');
const link=page=>page.locator('#calendar-email-updates-link');
function contrast(a,b){const lum=c=>c.match(/[\d.]+/g).slice(0,3).map(Number).map(x=>x/255).map(x=>x<=.04045?x/12.92:((x+.055)/1.055)**2.4).reduce((v,x,i)=>v+x*[.2126,.7152,.0722][i],0);const[x,y]=[lum(a),lum(b)].sort((a,b)=>b-a);return(x+.05)/(y+.05);}
try{
 for(const[width,height,label]of[[1440,900,'desktop'],[1365,768,'user-1365'],[1100,800,'edge-desktop'],[1099,800,'edge-tablet'],[820,1000,'tablet'],[390,844,'mobile'],[320,740,'small-phone'],[390,568,'short-phone'],[1440,500,'short-desktop'],[844,390,'landscape']])await run('layout-'+label,async page=>{
  await home(page); await expect(reminder(page)).toBeVisible();expect(await reminder(page).evaluate(e=>e.parentElement.classList.contains('listing-side-rail'))).toBe(true);await expand(page);await expect(page.locator('.listing-calendar-heading h3')).toBeInViewport();
  await link(page).scrollIntoViewIfNeeded();await expect(link(page)).toBeInViewport();
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
  const metrics=await reminder(page).evaluate(e=>{const r=e.getBoundingClientRect(),g=e.previousElementSibling.getBoundingClientRect(),a=e.querySelector('a'),cs=getComputedStyle(e);return{gap:r.top-g.bottom,alignment:Math.abs(r.left-g.left)+Math.abs(r.right-g.right),width:r.width,height:a.getBoundingClientRect().height,bg:cs.backgroundColor,fg:getComputedStyle(e.querySelector('p')).color,action:getComputedStyle(a).color,overflow:e.scrollWidth>e.clientWidth};});
  expect(metrics.gap).toBeCloseTo(12,0);expect(metrics.alignment).toBeLessThan(1);expect(metrics.height).toBeGreaterThanOrEqual(44);expect(metrics.bg).toBe('rgb(225, 215, 255)');expect(metrics.overflow).toBe(false);expect(contrast(metrics.fg,metrics.bg)).toBeGreaterThan(4.5);expect(contrast(metrics.action,metrics.bg)).toBeGreaterThan(4.5);
  await page.screenshot({path:shots+label+'.png'});
  await link(page).focus();const y=await page.evaluate(()=>scrollY);const inner=await page.locator('.listing-tools').evaluate(e=>e.scrollTop);const month=await page.locator('.listing-calendar-heading h3').innerText();
  await link(page).press('Enter');await expect(page.locator('.account-heading h1')).toBeVisible();await expect(page.getByRole('button',{name:'Sign in with Google'})).toBeDisabled();await page.goBack();
  await expect(link(page)).toBeFocused();await expect.poll(()=>page.evaluate(()=>scrollY)).toBeCloseTo(y,0);await expect(page.locator('.listing-calendar-heading h3')).toHaveText(month);expect(await page.locator('.listing-calendar details').evaluate(e=>e.open)).toBe(true);expect(await page.locator('.listing-tools').evaluate(e=>e.scrollTop)).toBeCloseTo(inner,0);
 },{viewport:{width,height},...(width<500?{isMobile:true,hasTouch:true}:{})});
 for(const state of ['subscribed','pending','unsubscribed','unavailable','disabled','unconfigured','error'])await run('account-'+state,async page=>{
  await home(page,'preview_account='+state);await expand(page);
  if(['subscribed','disabled','unconfigured','error'].includes(state)){await expect(reminder(page)).toHaveCount(0);return;}
  await expect(reminder(page)).toBeVisible();
  if(state==='pending'){await expect(reminder(page)).toContainText('Confirm your email');await expect(link(page)).toHaveText('Email preferences');}
  if(state==='unavailable'){await expect(reminder(page)).toContainText('aren’t available yet');await expect(link(page)).toHaveText('Save email preferences');}
  if(state==='unsubscribed')await expect(link(page)).toHaveText('Get email updates');
 });
 await run('forced-colors-keyboard',async page=>{await home(page);await expand(page);await page.keyboard.press('Tab');await link(page).focus();expect(await link(page).evaluate(e=>getComputedStyle(e).outlineStyle)).toBe('solid');expect(await reminder(page).evaluate(e=>getComputedStyle(e).borderTopStyle)).toBe('solid');await page.screenshot({path:shots+'forced-colors.png'});},{viewport:{width:390,height:844},forcedColors:'active'});
 await run('date-jump-and-empty-search',async page=>{
  await home(page);await expand(page);const date=page.locator('.listing-calendar-grid button').nth(1);const label=await date.getAttribute('aria-label');await date.click();await expect(page.locator('.listing-calendar details')).not.toHaveAttribute('open');
  await expect.poll(()=>page.evaluate(()=>{const e=document.querySelector('[data-calendar-arrival]');return !!e && Math.abs(e.getBoundingClientRect().top-parseFloat(getComputedStyle(e).scrollMarginTop))<2 && e.getBoundingClientRect().top>=document.querySelector('.listing-side-rail').getBoundingClientRect().bottom-2;})).toBe(true);
  const search=page.getByRole('searchbox',{name:'Search events'});await search.fill('zznoeventmatches');await page.waitForTimeout(450);await expand(page);await expect(page.locator('.listing-calendar-note')).toHaveText('No matching events this month.');await expect(link(page)).toBeVisible();expect(label).toContain('Jump to listings');
 },{viewport:{width:390,height:844},isMobile:true,hasTouch:true});
 await run('short-calendar-scroll-and-collapsed-return',async page=>{
  await home(page);await expect(reminder(page)).toBeVisible();await expand(page);
  const tools=page.locator('.listing-tools');expect(await tools.evaluate(e=>e.scrollHeight>e.clientHeight)).toBe(true);
  const last=page.locator('.listing-calendar-grid button').last();await last.scrollIntoViewIfNeeded();await expect(last).toBeInViewport();
  await page.locator('.listing-calendar summary').click();await expect(reminder(page)).toBeVisible();
  await link(page).focus();const y=await page.evaluate(()=>scrollY);await link(page).press('Enter');await expect(page.locator('.account-heading h1')).toBeVisible();await page.goBack();await expect(link(page)).toBeFocused();await expect(page.locator('.listing-calendar details')).not.toHaveAttribute('open');await expect.poll(()=>page.evaluate(()=>scrollY)).toBeCloseTo(y,0);
  await page.screenshot({path:shots+'mobile-collapsed.png'});
 },{viewport:{width:390,height:568},isMobile:true,hasTouch:true});
 await run('before-comparison',async page=>{await home(page,'reminder=before');await expect(reminder(page)).toHaveCount(0);});
 await run('enlarged-text',async page=>{await home(page);await page.addStyleTag({content:'.calendar-email-reminder p,.calendar-email-reminder a{font-size:26px!important}'});await expand(page);await link(page).scrollIntoViewIfNeeded();expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);await expect(link(page)).toBeInViewport();await page.screenshot({path:shots+'enlarged-text.png'});},{viewport:{width:320,height:568}});
}finally{await browser.close();await writeFile(out+(process.env.CALENDAR_CHECK ? 'separate-checks-'+process.env.CALENDAR_CHECK : 'separate-checks')+(process.env.CALENDAR_MOTION==='normal'?'-normal':'')+'.json',JSON.stringify(results,null,2)+'\n');}
console.log(JSON.stringify(results,null,2));if(results.some(r=>!r.passed))process.exitCode=1;
