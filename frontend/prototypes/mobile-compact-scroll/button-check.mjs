import {chromium} from '../../node_modules/@playwright/test/index.mjs';
const b=await chromium.launch();
for(const width of [320,390,600]){
 const p=await b.newPage({viewport:{width,height:844},reducedMotion:'reduce'});await p.goto('http://127.0.0.1:5210/');await p.locator('.location-tokens button').first().waitFor();await p.locator('#events').evaluate(e=>scrollTo(0,scrollY+e.getBoundingClientRect().top-90));await p.waitForTimeout(250);
 const cal=p.locator('.mobile-calendar-host summary');
 for(const open of [false,true]){
  if(open)await cal.click();
  const r=await cal.evaluate(e=>{const a=e.getBoundingClientRect(),i=e.querySelector('.listing-calendar-summary-icon svg').getBoundingClientRect();return {dx:i.x+i.width/2-a.x-a.width/2,dy:i.y+i.height/2-a.y-a.height/2,w:a.width,h:a.height};});
  if(Math.abs(r.dx)>.5||Math.abs(r.dy)>.5||r.w!==48||r.h!==48)throw Error(JSON.stringify({width,open,...r}));
  if(width===390)await p.screenshot({path:`.impeccable/review/mobile-compact-scroll/${open?'calendar':'listing'}-390.png`});
 }
 console.log(`${width}px: calendar centered open/closed, 48px target`);await p.close();
}
await b.close();
