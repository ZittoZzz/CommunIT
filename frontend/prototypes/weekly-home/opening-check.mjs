import {chromium,expect} from '../../node_modules/@playwright/test/index.mjs';
import {mkdir,writeFile} from 'node:fs/promises';
const base='http://127.0.0.1:5197';
const out='.impeccable/review/weekly-home/short-opening';await mkdir(out,{recursive:true});
const browser=await chromium.launch();const results=[];
async function run(name,fn,options={}){
 const ctx=await browser.newContext({viewport:{width:1440,height:1000},...options});
 const errors=[],requests=[];await ctx.route('**/*',r=>{if(!['GET','HEAD'].includes(r.request().method())||new URL(r.request().url()).origin!==base){requests.push(r.request().url());return r.abort();}return r.continue();});
 const page=await ctx.newPage();page.on('pageerror',e=>errors.push(e.message));
 try{await fn(page,ctx);expect(errors).toEqual([]);expect(requests).toEqual([]);results.push({name,passed:true});}catch(e){results.push({name,passed:false,error:e.message,errors,requests});}
 await ctx.close();
}
try{
 await run('first-visit-sequence-and-repeat',async page=>{
  await page.goto(base,{waitUntil:'domcontentloaded'});await expect(page.locator('.brand-loading')).toBeVisible();
  await expect(page.locator('.brand-loading-content')).toHaveAttribute('inert','');
  await expect(page.locator('.brand-loading-phrase[data-phrase-phase="community"]')).toBeVisible({timeout:5000});
  await expect(page.locator('.brand-loading-old')).toHaveCSS('opacity','1');
  await page.locator('.brand-loading-phrase-text').evaluate(e=>Promise.all(e.getAnimations().map(a=>a.finished)));
  const prefixBefore=await page.locator('.brand-loading-prefix').boundingBox();
  await expect(page.locator('.brand-loading-phrase[data-phrase-phase="complete"]')).toBeVisible({timeout:3000});
  await expect(page.locator('.brand-loading-new')).toHaveCSS('opacity','1');
  const prefixAfter=await page.locator('.brand-loading-prefix').boundingBox();
  expect(Math.abs(prefixAfter.x-prefixBefore.x)).toBeLessThan(1);
  expect(Math.abs(prefixAfter.y-prefixBefore.y)).toBeLessThan(1);
  await expect(page.locator('.brand-loading[data-leaving="true"]')).toBeVisible({timeout:2000});
  await expect(page.locator('.brand-loading')).toHaveCount(0,{timeout:2000});
  await expect(page.locator('#warm-hero-title')).toHaveText('What’s on inPhilippine tech.');
  await expect(page.locator('.warm-hero-copy > p')).not.toContainText(/tech/i);
  expect(await page.evaluate(()=>document.documentElement.style.overflow)).not.toBe('hidden');
  await page.reload();await expect(page.locator('#warm-hero-title')).toBeVisible();await expect(page.locator('.brand-loading')).toHaveCount(0);
 });
 for(const width of [1440,820,390,320])await run(`hero-${width}`,async page=>{
  await page.goto(base+'/?intro=skip');await page.locator('.weekly-new').waitFor();await page.evaluate(()=>document.fonts.ready);
  await expect(page.locator('#warm-hero-title')).toHaveText('What’s on inPhilippine tech.');
  await expect(page.locator('.warm-type-text')).toHaveCount(0);
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
  await page.screenshot({path:`${out}/hero-${width}.png`});
  await page.getByRole('button',{name:'Browse events',exact:true}).click();await expect(page.locator('#warm-board-title')).toBeFocused();
 },{viewport:{width,height:1000},reducedMotion:'reduce'});
 for(const mode of ['normal','reduced','forced'])await run(`phone-opening-${mode}`,async page=>{
  await page.route('**/api/events',async r=>{await new Promise(resolve=>setTimeout(resolve,1000));await r.continue();});
  await page.goto(base);
  const phrase=page.locator('.brand-loading-phrase');
  if(mode==='normal')await expect(phrase).toHaveAttribute('data-phrase-phase','community',{timeout:5000});
  else {await expect(phrase).toHaveAttribute('data-phrase-phase','static');await expect(page.locator('.brand-loading-new')).toHaveCSS('opacity','1');}
  expect(await page.locator('.brand-loading-stage').evaluate(e=>e.scrollWidth<=innerWidth)).toBe(true);
  await page.screenshot({path:`${out}/phone-${mode}.png`});
  await expect(page.locator('.brand-loading')).toHaveCount(0,{timeout:6500});
 },{viewport:{width:320,height:740},reducedMotion:mode==='reduced'?'reduce':'no-preference',forcedColors:mode==='forced'?'active':'none'});
 await run('deep-event-skips-opening',async page=>{await page.goto(base+'/?event=3488300340840abcf3cf05d2');await expect(page.locator('#paper-title')).toBeVisible();await expect(page.locator('.brand-loading')).toHaveCount(0);});
 await run('section-arrival-after-opening',async page=>{await page.goto(base+'/#events');await expect(page.locator('.brand-loading')).toHaveCount(0,{timeout:7000});await expect.poll(()=>page.evaluate(()=>{const e=document.querySelector('#events').getBoundingClientRect();return e.top<innerHeight&&e.bottom>0;})).toBe(true);});
 await run('bounded-slow-data',async page=>{await page.route('**/api/events',r=>new Promise(resolve=>setTimeout(()=>resolve(r.continue()),7000)));await page.goto(base,{waitUntil:'domcontentloaded'});await expect(page.locator('.brand-loading')).toBeVisible();await expect(page.locator('.brand-loading')).toHaveCount(0,{timeout:6500});expect(await page.locator('.brand-loading-content').getAttribute('inert')).toBe(null);});
 await run('preference-change-releases-opening',async page=>{await page.goto(base);await expect(page.locator('.brand-loading')).toBeVisible();await page.emulateMedia({reducedMotion:'reduce'});await expect(page.locator('.brand-loading')).toHaveCount(0,{timeout:2500});});
}finally{await browser.close();await writeFile('data/weekly-home-2026-12-10/short-opening-checks.json',JSON.stringify(results,null,2)+'\n');console.log(JSON.stringify(results,null,2));}
if(results.some(r=>!r.passed))process.exitCode=1;
