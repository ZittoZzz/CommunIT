import {chromium} from '../../node_modules/@playwright/test/index.mjs';
import fs from 'node:fs';
const b=await chromium.launch();const reports=[];const ok=(v,m)=>{if(!v)throw Error(m);};
for(const [name,width,quiet,touch,forced] of [['desktop',1440,false,false,false],['reference',824,false,false,false],['mobile',390,false,true,false],['small',320,true,true,false],['forced',390,true,false,true]]) {
 const p=await b.newPage({viewport:{width,height:900},reducedMotion:quiet?'reduce':'no-preference',hasTouch:touch,forcedColors:forced?'active':'none'});
 await p.goto('http://127.0.0.1:5209/#locations');await p.locator('.location-tokens button').first().waitFor();await p.evaluate(()=>document.fonts.ready);await p.waitForTimeout(1200);
 const geometry=await p.evaluate(()=>{
  const section=document.querySelector('#locations'),weekly=document.querySelector('.weekly-home'),tokens=document.querySelector('.location-tokens');
  const rect=tokens.getBoundingClientRect();const rows=new Map();
  for(const button of tokens.children){const r=button.getBoundingClientRect();const y=Math.round(r.top);if(!rows.has(y))rows.set(y,[]);rows.get(y).push(r);}
  return {before:!!(weekly.compareDocumentPosition(section)&Node.DOCUMENT_POSITION_FOLLOWING),overflow:document.documentElement.scrollWidth>innerWidth,rows:[...rows.values()].map(rs=>({left:rs[0].left-rect.left,right:rect.right-rs.at(-1).right,minHeight:Math.min(...rs.map(r=>r.height))}))};
 });ok(geometry.before,'Location must follow weekly pair');ok(!geometry.overflow,'Overflow');ok(geometry.rows.every(r=>Math.abs(r.right)<2&&r.minHeight>=44),'Unbalanced or undersized token row');
 ok(await p.locator('.location-help,.location-heading svg').count()===0,'Removed copy/icon remains');
 await p.evaluate(()=>{const el=document.querySelector('#locations');const header=document.querySelector('.warm-masthead').getBoundingClientRect().height;scrollTo(0,scrollY+el.getBoundingClientRect().top-header-24);});
 await p.screenshot({path:'.impeccable/review/location-browse/refinement/'+name+'.png'});
 const token=p.getByRole('button',{name:/^NCR,/});const before=await token.boundingBox();await token.hover();await p.waitForTimeout(150);
 const hover=await token.evaluate(e=>({animation:getComputedStyle(e,'::after').animationName,child:getComputedStyle(e.firstElementChild).transform}));
 if(quiet||touch||forced)ok(hover.animation==='none'&&hover.child==='none','Quiet/touch hover animated');
 else {ok(hover.animation==='location-glint','Glint missing');ok(hover.child!=='none','Hover lift missing');}
 const after=await token.boundingBox();ok(Math.abs(before.y-after.y)<1,'Hover moved target');
 if(name==='desktop')await p.screenshot({path:'.impeccable/review/location-browse/refinement/hover.png'});
 await token.click();await p.waitForTimeout(1000);ok(await token.getAttribute('aria-pressed')==='true','Select failed');
 const heading=await p.locator('#warm-board-title').boundingBox();ok(heading.y>=64&&heading.y<250,'Arrival offscreen');
 reports.push({name,width,geometry,hover,selection:true});await p.close();
}
fs.writeFileSync('data/location-browse-2026-12-11/refinement/checks.json',JSON.stringify(reports,null,2));console.log(reports);await b.close();
