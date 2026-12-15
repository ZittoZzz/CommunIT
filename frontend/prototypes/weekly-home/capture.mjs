import {chromium} from '../../node_modules/@playwright/test/index.mjs';
import {mkdir, writeFile, readFile} from 'node:fs/promises';
const out = '.impeccable/review/weekly-home/paper-glow';
await mkdir(out,{recursive:true});
const browser=await chromium.launch({headless:true});
const geometry=[];
for (const [width,height] of [[1440,1000],[820,1000],[390,844],[320,740]]) {
  const page=await browser.newPage({viewport:{width,height},reducedMotion:'reduce'});
  await page.goto('http://127.0.0.1:5197/?review=still');
  await page.locator('.weekly-event-link').first().waitFor();
  await page.evaluate(()=>document.fonts.ready);
  await page.waitForTimeout(900);
  await page.screenshot({path:`${out}/opening-${width}.png`});
  await page.evaluate(()=>{const section=document.querySelector('.weekly-home');scrollTo(0,section.getBoundingClientRect().top+scrollY-document.querySelector('.warm-masthead').getBoundingClientRect().height-24);});
  await page.waitForTimeout(200);
  await page.screenshot({path:`${out}/section-${width}.png`});
  geometry.push(await page.evaluate(()=>({width:innerWidth,newHeight:document.querySelector('.weekly-new').getBoundingClientRect().height,closingHeight:document.querySelector('.weekly-closing').getBoundingClientRect().height,overflow:document.documentElement.scrollWidth>innerWidth})));
  if(width===1440||width===390) {
    await page.locator('.weekly-new button[aria-label="Next event"]').click();
    await page.waitForTimeout(200);
    await page.screenshot({path:`${out}/second-${width}.png`});
  }
  for(let step=0;step<7;step++) {
    const active=page.locator('#weekly-new-events .weekly-slide[aria-hidden="false"]');
    const index=await active.getAttribute('aria-label');
    const metrics=await active.evaluate(e=>{const slide=e.getBoundingClientRect(),row=e.querySelector('a').getBoundingClientRect(),poster=e.querySelector('img').getBoundingClientRect(),copy=e.querySelector('.weekly-event-copy').getBoundingClientRect();return {centerError:Math.abs(slide.y+slide.height/2-row.y-row.height/2),posterOffset:Math.abs(poster.y-copy.y),trackHeight:e.parentElement.getBoundingClientRect().height};});
    geometry.push({width,index,...metrics});
    if(index.startsWith('5 ')) await page.screenshot({path:`${out}/short-${width}.png`});
    await page.locator('.weekly-new button[aria-label="Next event"]').click();
    await page.waitForTimeout(150);
  }
  await page.close();
}
await writeFile('data/weekly-home-2026-12-10/glow-card-geometry.json',JSON.stringify(geometry,null,2)+'\n');
for (const width of [1440,320]) {
  const page=await browser.newPage({viewport:{width,height:1000},reducedMotion:'no-preference'});
  await page.goto('http://127.0.0.1:5197/?review=still');
  await page.locator('.weekly-event-link').first().waitFor();
  await page.evaluate(()=>document.fonts.ready);
  await page.evaluate(()=>scrollTo(0,document.querySelector('.weekly-home').getBoundingClientRect().top+scrollY-document.querySelector('.warm-masthead').getBoundingClientRect().height-24));
  await page.locator('.weekly-new').hover();
  await page.waitForTimeout(700);
  await page.screenshot({path:`${out}/normal-${width}.png`});
  const saved=JSON.parse(await readFile('data/weekly-home-2026-12-10/events.json','utf8'));
  const seed=saved.events.find(e=>e.id==='3488300340840abcf3cf05d2');
  const events=Array.from({length:4},(_,i)=>({...structuredClone(seed),id:`fixture-${i}`,image_url:null,deadline:{...seed.deadline,value:`2026-12-${13+i}T09:00:00+08:00`}}));
  await page.route('**/api/events',r=>r.fulfill({json:{...saved,events}}));
  await page.reload();
  await page.locator('.weekly-closing button[aria-label="Next event"]').waitFor();
  await page.evaluate(()=>scrollTo(0,document.querySelector('.weekly-home').getBoundingClientRect().top+scrollY-document.querySelector('.warm-masthead').getBoundingClientRect().height-24));
  await page.locator('.weekly-closing button[aria-label="Next event"]').click();
  await page.waitForTimeout(700);
  await page.screenshot({path:`${out}/multiple-fixture-${width}.png`});
  await page.close();
}
await browser.close();
console.log(JSON.stringify(geometry,null,2));
