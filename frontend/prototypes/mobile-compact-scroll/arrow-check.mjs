import {chromium} from '../../node_modules/@playwright/test/index.mjs';
const browser=await chromium.launch();
for(const width of [390,1350]){
 const page=await browser.newPage({viewport:{width,height:844},reducedMotion:'reduce'});
 await page.goto('http://127.0.0.1:5210/');await page.locator('.location-tokens button').first().waitFor();await page.locator('#events').evaluate(e=>scrollTo(0,scrollY+e.getBoundingClientRect().top-90));await page.waitForTimeout(300);
 if(width===390)await page.locator('.mobile-calendar-host summary').click();
 const next=page.getByRole('button',{name:'Next month',exact:true});
 if(await next.getAttribute('data-has-events')===null)throw Error('Expected January saved events to highlight next arrow');
 const style=await next.evaluate(e=>({background:getComputedStyle(e).backgroundColor,color:getComputedStyle(e).color}));
 if(style.background==='rgba(0, 0, 0, 0)')throw Error('Missing highlight');
 await page.screenshot({path:`.impeccable/review/mobile-compact-scroll/calendar-${width}.png`});
 await next.click();await page.waitForTimeout(100);
 if(await next.getAttribute('data-has-events')!==null)throw Error('Empty following month highlighted');
 console.log({width,highlight:style,nextEmptyMonthUnhighlighted:true});await page.close();
}
await browser.close();
