import {chromium,expect} from '../../node_modules/@playwright/test/index.mjs';
import {mkdir,writeFile} from 'node:fs/promises';
const browser=await chromium.launch({headless:true});const results=[];
for(const kind of ['new','closing']) for(const reduced of [false,true]) {
 const page=await browser.newPage({viewport:{width:1000,height:760},reducedMotion:reduced?'reduce':'no-preference'});
 const dir=`.impeccable/review/weekly-home/blue-shake-motion/${kind}/${reduced?'reduced':'normal'}/sampled`;await mkdir(dir,{recursive:true});
 await page.goto('http://127.0.0.1:5197/?review=still');await page.locator('.weekly-closing').waitFor();await page.evaluate(()=>scrollTo(0,document.querySelector('.weekly-home').getBoundingClientRect().top+scrollY-150));await page.evaluate(()=>document.fonts.ready);await page.mouse.move(0,0);await page.waitForTimeout(500);
 const wrapper=page.locator(`.weekly-${kind} .weekly-card`),surface=page.locator(`.weekly-${kind}-surface`);const box=await wrapper.boundingBox();const clip={x:box.x-4,y:box.y-4,width:box.width+8,height:box.height+8};
 await page.screenshot({path:`${dir}/before.png`,clip});
 await surface.evaluate(e=>e.addEventListener('animationstart',()=>e.getAnimations().forEach(a=>a.pause()),{once:true}));
 await page.mouse.move(box.x+20,box.y+20);
 const count=await surface.evaluate(e=>e.getAnimations().length);expect(count).toBe(reduced?0:1);
 const frames=[];
 for(const ms of [0,76,152,228,304,380]){
  const transform=await surface.evaluate((e,ms)=>{const a=e.getAnimations()[0];if(a){a.pause();a.currentTime=ms;}return getComputedStyle(e).transform;},ms);
  await page.screenshot({path:`${dir}/at-${ms}.png`,clip});frames.push({ms,transform});
 }
 const after=await wrapper.boundingBox();expect(after).toEqual(box);
 if(!reduced){expect(frames.some(f=>!['none','matrix(1, 0, 0, 1, 0, 0)'].includes(f.transform))).toBe(true);await wrapper.locator('.weekly-slide[aria-hidden="false"] a').focus();expect(await surface.evaluate(e=>e.getAnimations().length)).toBe(0);}
 else for(const frame of frames)expect(frame.transform).toBe('none');
 await page.mouse.move(0,0);await page.mouse.move(box.x+20,box.y+20);await page.waitForTimeout(500);expect(await surface.evaluate(e=>getComputedStyle(e).transform)).toBe('none');
 results.push({kind,reduced,passed:true,frames});await page.close();
}
await browser.close();await writeFile('data/weekly-home-2026-12-10/blue-hover-checks.json',JSON.stringify(results,null,2)+'\n');console.log('Normal and reduced hover checks passed; stationary wrapper, bounded single shake, focus cancellation and settled state.');
