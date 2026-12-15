import {chromium,expect} from '../../node_modules/@playwright/test/index.mjs';
import {execFileSync} from 'node:child_process';
import {mkdir,writeFile} from 'node:fs/promises';
const base='http://127.0.0.1:5197',out='.impeccable/review/weekly-home/short-opening/motion-final';
await mkdir(out,{recursive:true});const browser=await chromium.launch();const results=[];
for(const [label,viewport] of [['desktop',{width:1440,height:1000}],['phone',{width:320,height:740}]])for(const reducedMotion of ['no-preference','reduce']){
 const name=`${label}-${reducedMotion}`,ctx=await browser.newContext({viewport,reducedMotion,recordVideo:{dir:`${out}/${name}`,size:viewport}});
 await ctx.route('**/*',r=>new URL(r.request().url()).origin===base&&r.request().method()==='GET'?r.continue():r.abort());
 const page=await ctx.newPage();const frames=[];
 await page.route('**/api/events',async r=>{await new Promise(resolve=>setTimeout(resolve,1000));await r.continue();});
 await page.goto(base+'/?intro=preview',{waitUntil:'domcontentloaded'});await page.locator('.brand-loading').waitFor();
 const start=Date.now();
 for(const ms of [0,200,600,950,1150,1400,1850,2050,2250,2800]){
  await page.waitForTimeout(Math.max(0,start+ms-Date.now()));
  const state=await page.evaluate(()=>({phase:document.querySelector('.brand-loading-phrase')?.getAttribute('data-phrase-phase'),leaving:document.querySelector('.brand-loading')?.getAttribute('data-leaving'),locked:document.documentElement.style.overflow==='hidden',brandVisible:getComputedStyle(document.querySelector('.warm-brand')).visibility}));
  const elapsed=Date.now()-start;frames.push({ms,elapsed,...state});
 }
 await expect(page.locator('.brand-loading')).toHaveCount(0);await expect(page.locator('.warm-brand')).toBeVisible();
 const video=page.video();await ctx.close();
 const videoPath=await video.path();
 execFileSync('ffmpeg',['-y','-i',videoPath,'-vf','fps=5,scale=480:-1,tile=4x4','-frames:v','1',`${out}/${name}-filmstrip.png`],{stdio:'ignore'});
 results.push({name,videoPath,frames});
}
await browser.close();await writeFile(`${out}/frames.json`,JSON.stringify(results,null,2)+'\n');
