import {chromium} from '../frontend/node_modules/playwright/index.mjs';
import fs from 'node:fs/promises';
const out = new URL('./composition/assets/', import.meta.url).pathname;
const browser = await chromium.launch({headless:true});
const context = await browser.newContext({viewport:{width:1440,height:900},deviceScaleFactor:1.5,reducedMotion:'reduce',locale:'en-PH',timezoneId:'Asia/Manila'});
const blocked=[]; const errors=[];
await context.addInitScript(()=>{localStorage.setItem('communit:analytics:disabled','1');sessionStorage.setItem('communit:brand-opening-seen:v2','true');});
await context.route('**/*',async route=>{
 const req=route.request();
 if (!['GET','HEAD'].includes(req.method()) || req.url().includes('/cdn-cgi/rum')) {blocked.push({method:req.method(),url:new URL(req.url()).pathname});return route.fulfill({status:204,body:''});}
 return route.continue();
});
const page=await context.newPage(); page.on('pageerror',e=>errors.push(e.message));
async function settle(){await page.evaluate(()=>document.fonts.ready); await page.evaluate(async()=>{await Promise.all([...document.images].filter(i=>i.getBoundingClientRect().top<innerHeight).map(i=>i.decode().catch(()=>{})));}); await page.waitForTimeout(500);}
await page.goto('https://communit-ph.tech/',{waitUntil:'networkidle'});
await page.locator('#warm-hero-title').waitFor(); await settle();
await page.screenshot({path:out+'home.png'});
await page.getByRole('link',{name:'Events',exact:true}).click(); await settle();
await page.screenshot({path:out+'events.png'});
const target=page.getByRole('link',{name:'Meet n8n: Discover the Power of Automation',exact:true});
await target.scrollIntoViewIfNeeded(); await target.evaluate(el=>scrollBy(0,el.getBoundingClientRect().top-240));await settle();
await page.screenshot({path:out+'event-selected.png'});
const linkBox=await target.boundingBox();
await target.click();await page.locator('#paper-title').waitFor();await settle();
await page.screenshot({path:out+'event-detail.png'});
await page.getByRole('link',{name:'Courses',exact:true}).click(); await settle();
await page.screenshot({path:out+'courses.png'});
await fs.writeFile(new URL('./capture-evidence.json',import.meta.url),JSON.stringify({capturedAt:new Date().toISOString(),source:'https://communit-ph.tech',viewport:{width:1440,height:900},scale:1.5,selectedTitle:'Meet n8n: Discover the Power of Automation',linkBox,blocked,errors},null,2));
await browser.close();
console.log(JSON.stringify({screenshots:5,blocked:blocked.length,errors}));
