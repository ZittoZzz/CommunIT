import {chromium} from '../../node_modules/@playwright/test/index.mjs';
import fs from 'node:fs';
const dir='.impeccable/review/mobile-compact-scroll';fs.mkdirSync(dir,{recursive:true});
const browser=await chromium.launch();const reports=[];
for(const width of [320,390,600,820,1350]) {
 const context=await browser.newContext({viewport:{width,height:844},reducedMotion:'reduce',hasTouch:width<=600});
 const page=await context.newPage();const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto('http://127.0.0.1:5210/');await page.locator('.location-tokens button').first().waitFor();await page.waitForTimeout(600);
 const check=(x,m)=>{if(!x)throw Error(`${width}: ${m}`)};
 check(!await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),'overflow');
 const zoom=await page.locator('#root').evaluate(e=>getComputedStyle(e).zoom);
 check(Number(zoom)===(width>=1100?.9:1),'scale');
 if(width<=600){check(!await page.getByRole('button',{name:'Back to top'}).isVisible(),'up shown at arrival');check(!await page.locator('.mobile-calendar-host summary').isVisible(),'calendar shown at arrival');}
 if(width===390 || width===1350)await page.screenshot({path:`${dir}/home-${width}.png`});
 if(width<=600){
  await page.locator('#events').evaluate(e=>window.scrollTo(0,scrollY+e.getBoundingClientRect().top-90));await page.waitForTimeout(300);
  const top=page.getByRole('button',{name:'Back to top'});check(await top.isVisible(),'up missing');
  const cal=page.locator('.mobile-calendar-host summary');const bounds=await cal.boundingBox();check(bounds.width===48&&bounds.height===48,'calendar target');
  if(width===390)await page.screenshot({path:`${dir}/listing-390.png`});
  await cal.click();await page.locator('.mobile-calendar-host .listing-calendar-content').waitFor({state:'visible'});
  if(width===390)await page.screenshot({path:`${dir}/calendar-390.png`});
  await page.keyboard.press('Escape');check(!await page.locator('.mobile-calendar-host details').getAttribute('open'),'escape');
  await cal.click();await page.locator('.mobile-calendar-host button.has-events').first().click();await page.waitForTimeout(300);
  check(await page.evaluate(()=>document.activeElement.id.startsWith('event-day-')),'date focus');
  await top.click();await page.waitForTimeout(300);check(await page.evaluate(()=>scrollY)<2,'top scrolling');check(!await top.isVisible(),'top remains at top');check(!await cal.isVisible(),'calendar remains at top');
  await page.locator('footer').last().scrollIntoViewIfNeeded();await page.waitForTimeout(200);check(!await cal.isVisible(),'calendar visible outside listings');
 }
 check(!errors.length,errors.join());reports.push({width,zoom,overflow:false,errors,mobileControls:width<=600});await context.close();
}
fs.writeFileSync('data/mobile-compact-scroll-2026-12-11/checks.json',JSON.stringify(reports,null,2));await browser.close();console.log(reports);
