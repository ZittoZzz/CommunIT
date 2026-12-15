import {chromium} from '../../node_modules/@playwright/test/index.mjs';
import fs from 'node:fs';
const browser = await chromium.launch({headless:true});
const report=[];
const check=(value,message)=>{if(!value)throw Error(message);};
for(const width of [320,390,820,1440]) {
 const context=await browser.newContext({viewport:{width,height:900},reducedMotion:'reduce',hasTouch:width<600});
 const page=await context.newPage();const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto('http://127.0.0.1:5209/');
 await page.locator('.location-tokens button').first().waitFor();
 const tokens=await page.locator('.location-tokens button').allTextContents();
 console.log(width,tokens);
 check(tokens.some(t=>t.startsWith('NCR')),'NCR fallback missing');
 check(tokens.some(t=>t.startsWith('Taguig')),'Taguig city missing');
 check(!tokens.some(t=>/^Philippines/.test(t)),'Generic country presented as city');
 const all=await page.locator('#results a.explore-event').count();
 console.log('initial event links',all,await page.locator('#results a').count());
 for(const name of ['Taguig','NCR']) {
  const button=page.getByRole('button',{name:new RegExp(`^${name},`)});
  await button.click();await page.waitForTimeout(350);
  check(await button.getAttribute('aria-pressed')==='true','Selection not reflected');
  check(await page.locator('.location-result').innerText().then(t=>t.includes(name)),'Result summary missing');
  check(await page.evaluate(()=>document.activeElement.id==='warm-board-title'),'Heading not focused');
  const y=await page.locator('#warm-board-title').evaluate(e=>e.getBoundingClientRect().top);
  const header=await page.locator('.warm-masthead').evaluate(e=>e.getBoundingClientRect().bottom);
  check(y>=header-1 && y<250,`Heading hidden or not scrolled: ${y}/${header}`);
 }
 await page.locator('.location-result button').click();await page.waitForTimeout(200);
 check(await page.locator('.location-tokens button').first().getAttribute('aria-pressed')==='true','Reset failed');
 check(await page.locator('.location-result').count()===0,'Reset result summary persists');
 const overflow=await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth);
 check(!overflow,'Horizontal overflow');
 check((await page.locator('.location-tokens button').evaluateAll(es=>es.every(e=>e.getBoundingClientRect().height>=44))),'Small targets');
 check(!errors.length,errors.join('\n'));
 report.push({width,tokens,selectionResetScrollFocus:true,overflow:false,errors});await context.close();
}
fs.writeFileSync('data/location-browse-2026-12-11/checks.json',JSON.stringify(report,null,2));
await browser.close();
