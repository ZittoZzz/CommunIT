import {chromium} from '../../node_modules/@playwright/test/index.mjs';
import fs from 'node:fs';
const browser=await chromium.launch({headless:true});const results=[];
const ok=(v,m)=>{if(!v)throw Error(m);};
for(const config of [{name:'desktop',width:1440},{name:'touch',width:390,touch:true},{name:'forced',width:390,forced:true},{name:'text',width:320,text:true}]) {
 const context=await browser.newContext({viewport:{width:config.width,height:844},hasTouch:!!config.touch,reducedMotion:config.touch?'no-preference':'reduce',forcedColors:config.forced?'active':'none'});
 const page=await context.newPage();await page.goto('http://127.0.0.1:5209/#locations');await page.locator('.location-tokens button').first().waitFor();
 if(config.text)await page.addStyleTag({content:'.location-browse h2{font-size:34px!important}.location-browse button,.location-help,.location-note,.location-result{font-size:28px!important}'});
 const total=await page.locator('#results .explore-select').count();ok(total>0,'No saved listings');
 const ncr=page.getByRole('button',{name:/^NCR,/});await ncr.focus();await page.keyboard.press('Enter');await page.waitForTimeout(config.touch?1200:250);
 const shown=await page.locator('#results .explore-select').count();
 ok(shown>0&&shown<total,'NCR did not filter');
 const locations=await page.locator('#results .explore-location').allTextContents();ok(locations.every(x=>x.includes('NCR')),'Non-NCR event included');
 const card=page.locator('#results .explore-select').first();await card.scrollIntoViewIfNeeded();await page.waitForTimeout(150);
 const id=await card.getAttribute('id');const before=await page.evaluate(()=>scrollY);await card.click();await page.locator('#paper-title').waitFor();
 ok(!await page.locator('#locations').isVisible(),'Tokens visible in reading');
 await page.locator('.warm-back').click();await page.waitForTimeout(300);
 ok(await ncr.getAttribute('aria-pressed')==='true','Location lost on Back');
 ok(await page.evaluate(()=>document.activeElement.id)===id,'Card focus not restored');
 ok(Math.abs(await page.evaluate(()=>scrollY)-before)<3,'Back scroll drift');
 const search=page.getByRole('searchbox',{name:'Search events'});await search.fill('zz-no-such-event-zz');await page.waitForTimeout(650);
 ok(await page.locator('.warm-empty').isVisible(),'Empty state missing');
 ok(await page.locator('.location-result').innerText().then(t=>t.includes('0 events in NCR')),'Empty result location missing');
 await page.locator('.warm-empty button').click();await page.waitForTimeout(350);
 ok(await page.locator('#results .explore-select').count()===total,'Clear filters did not reset location');
 ok(await search.inputValue()==='','Search not cleared');
 ok(!await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),'Overflow');
 results.push({...config,total,ncr:shown,keyboard:true,backScroll:true,backFocus:true,emptyAndClear:true});await context.close();
}
// Data failure and genuine empty-location states.
for(const failure of [true,false]) {
 const page=await browser.newPage();await page.route('**/api/events',r=>failure?r.fulfill({status:503,body:'unavailable'}):r.fulfill({contentType:'application/json',body:JSON.stringify({events:[],timezone:'Asia/Manila',generated_at:'2026-12-10T15:30:00Z'})}));
 await page.goto('http://127.0.0.1:5209/');
 await page.getByText(failure?'Locations couldn’t be loaded.':'No confirmed places to browse yet. Explore all upcoming events below.',{exact:true}).waitFor();
 if(failure)ok(await page.locator('#locations').getByRole('button',{name:'Try again'}).isVisible(),'Retry missing');
 results.push({state:failure?'error':'empty',pass:true});await page.close();
}
fs.writeFileSync('data/location-browse-2026-12-11/interactions.json',JSON.stringify(results,null,2));console.log(results);await browser.close();
