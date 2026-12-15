import {chromium, expect} from '../../node_modules/@playwright/test/index.mjs';
import {readFile, writeFile} from 'node:fs/promises';
const base = 'http://127.0.0.1:5197';
const out = new URL('../../../data/weekly-home-2026-12-10/', import.meta.url).pathname;
const saved = JSON.parse(await readFile(out + 'events.json', 'utf8'));
const firstId = '28fe7bd09bc7b23b0ff8c687';
const closingId = '3488300340840abcf3cf05d2';
const browser = await chromium.launch({headless: true});
const results = [];
const selected = process.env.WEEKLY_CHECK;
async function run(name, fn) {
  if (selected && !name.includes(selected)) return;
  const context = await browser.newContext({viewport:{width:1440,height:1000},reducedMotion:'reduce'});
  const errors=[],writes=[],external=[];
  await context.route('**/*', route => {
    const req=route.request();
    if(!['GET','HEAD'].includes(req.method())) {writes.push(req.url()); return route.abort();}
    if(new URL(req.url()).origin!==base) {external.push(req.url()); return route.abort();}
    return route.continue();
  });
  const page=await context.newPage(); page.on('pageerror', error=>errors.push(error.message));
  try {
    await fn(page,context);
    expect(errors).toEqual([]);expect(writes).toEqual([]);expect(external).toEqual([]);
    results.push({name,passed:true});
  } catch(error) {results.push({name,passed:false,error:error.message,errors,writes,external});}
  await context.close();
}
async function home(page) {
  await page.goto(base);
  await expect(page.locator('#weekly-new-title')).toBeVisible();
  await expect(page.locator('.weekly-event-list > li')).toHaveCount(1);
  await page.evaluate(()=>document.fonts.ready);
}
function contrast(a,b) {
  const lum=c=>c.match(/[\d.]+/g).slice(0,3).map(Number).map(x=>x/255).map(x=>x<=.04045?x/12.92:((x+.055)/1.055)**2.4).reduce((v,x,i)=>v+x*[.2126,.7152,.0722][i],0);
  const [x,y]=[lum(a),lum(b)].sort((a,b)=>b-a);return (x+.05)/(y+.05);
}
try {
  for(const [width,height] of [[1440,1000],[1100,800],[1099,800],[820,1000],[760,900],[390,844],[320,740]]) {
    await run(`layout-${width}`,async page=>{
      await page.setViewportSize({width,height}); await home(page);
      expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
      await expect(page.locator('.weekly-closing')).toContainText('Sun, Dec 13 · 9:00 AM PHT');
      await expect(page.locator('.weekly-closing')).toContainText('PUP students only');
      await expect(page.locator('.listing-freshness')).toHaveCount(0);
      await expect(page.locator('.warm-hero')).toHaveCount(1);
      const order=await page.evaluate(()=>{const hero=document.querySelector('.warm-hero').getBoundingClientRect();const weekly=document.querySelector('.weekly-home').getBoundingClientRect();const list=document.querySelector('#events').getBoundingClientRect();return {ordered:hero.bottom<=weekly.top&&weekly.bottom<=list.top,height:document.querySelector('.weekly-new').getBoundingClientRect().height};});
      expect(order.ordered).toBe(true);expect(order.height).toBeLessThan(width>760?290:320);
      const targets=await page.locator('.weekly-home a, .weekly-home button, .weekly-home summary').evaluateAll(els=>els.filter(e=>e.getClientRects().length).map(e=>({text:e.textContent,height:e.getBoundingClientRect().height})));
      for(const target of targets) expect(target.height, target.text).toBeGreaterThanOrEqual(44);
      await expect(page.locator('.weekly-email')).toHaveCount(0);
      await expect(page.locator('.weekly-deadline-details')).toBeHidden();
      await page.locator('.weekly-more').click();await expect(page.locator('.weekly-event-list > li')).toHaveCount(7);
      const link=page.locator(`#weekly-new-${firstId}`);
      await link.scrollIntoViewIfNeeded();await link.focus();const scroll=await page.evaluate(()=>scrollY);
      await link.press('Enter');await expect(page.locator('#paper-title')).toHaveText('AWSUG e:Novators PH re>Wind 2026');
      await expect(page.locator('.weekly-home')).toBeHidden();
      await page.locator('.warm-back').click();await expect(link).toBeFocused();
      await expect(page.locator('.weekly-event-list > li')).toHaveCount(7);
      await expect.poll(()=>page.evaluate(()=>scrollY)).toBeCloseTo(scroll,0);
    });
  }
  await run('closing-source-and-back',async page=>{
    await home(page);await page.locator('.weekly-deadline-toggle').click();
    await expect(page.locator('.weekly-source')).toContainText('Dec 10, 2026');
    await expect(page.locator('.weekly-source a')).toHaveAttribute('href',/meetup.com/);
    const link=page.locator(`#weekly-closing-${closingId}`);await link.focus();
    await link.press('Enter');await expect(page.locator('#paper-title')).toHaveText('Career Growth 2026: Unwrap the Future');
    await page.getByRole('button',{name:'See more',exact:true}).click();
    await expect(page.locator('#event-reading-evidence')).toBeVisible();
    await page.goBack();await expect(link).toBeFocused();await expect(page.locator('.weekly-deadline-toggle')).toHaveAttribute('aria-expanded','true');await expect(page.locator('.weekly-deadline-details')).toBeVisible();
  });
  await run('search-calendar-email',async page=>{
    await home(page);
    const search=page.getByRole('searchbox',{name:'Search events'});
    await search.fill('Unwrap the Future');await page.waitForTimeout(450);
    await expect(page.locator('.weekly-event-list > li')).toHaveCount(1);
    await expect(page.locator('.weekly-period')).toContainText('Matching your filters');
    await search.fill('no-such-event');await page.waitForTimeout(450);
    await expect(page.locator('.weekly-closing')).toHaveCount(0);await expect(page.locator('.weekly-status')).toContainText('No newly listed events match');
    await search.fill('');await page.waitForTimeout(450);
    await expect(page.locator('.weekly-event-list > li')).toHaveCount(1);
    const email=page.locator('.warm-footer .footer-email-updates');await email.focus();await email.scrollIntoViewIfNeeded();const scroll=await page.evaluate(()=>scrollY);
    await email.click();await expect(page.getByRole('heading',{name:'Your CommunIT account',exact:true})).toBeVisible();
    await expect(page.getByRole('button',{name:'Sign in with Google',exact:true})).toBeDisabled();
    await expect(page.locator('.account-small').filter({hasText:'Prototype only.'})).toBeVisible();
    await page.getByRole('button',{name:'Back to events',exact:true}).click();await expect(email).toBeFocused();
    await expect.poll(()=>page.evaluate(()=>scrollY)).toBeCloseTo(scroll,0);
    await page.locator('#events').scrollIntoViewIfNeeded();
    await expect(page.locator('.listing-calendar')).toBeVisible();
  });
  await run('contrast-and-keyboard',async page=>{
    await home(page);
    const values=await page.locator('.weekly-new, .weekly-closing').evaluateAll(els=>els.flatMap(el=>{
      const bg=getComputedStyle(el).backgroundColor;
      return [...el.querySelectorAll('h2,p,a,button')].filter(e=>e.getClientRects().length).map(e=>({bg,color:getComputedStyle(e).color,text:e.textContent}));
    }));
    for(const v of values) expect(contrast(v.color,v.bg),v.text).toBeGreaterThanOrEqual(4.5);
    const link=page.locator('.weekly-event-link').first();await link.focus();
    expect(await link.evaluate(e=>getComputedStyle(e).outlineWidth)).toBe('2px');
    const more=page.locator('.weekly-more');await more.focus();await more.press('Space');await expect(more).toHaveAttribute('aria-expanded','true');
    await more.press('Space');await expect(more).toHaveAttribute('aria-expanded','false');await expect(more).toBeFocused();
  });
  await run('forced-colors',async page=>{
    await page.emulateMedia({forcedColors:'active'});await page.setViewportSize({width:320,height:740});await home(page);
    expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
    const link=page.locator('.weekly-event-link').first();await link.focus();await link.press('Enter');await expect(page.locator('#paper-title')).toBeVisible();
    await page.locator('.warm-back').click();await expect(link).toBeFocused();
  });
  const seed=saved.events.find(e=>e.id===closingId);
  await run('compact-multiple-deadlines',async page=>{
    const events=Array.from({length:4},(_,i)=>({...structuredClone(seed),id:`cutoff-${i}`,image_url:null,deadline:{...seed.deadline,value:`2026-12-${13+i}T09:00:00+08:00`}}));
    await page.route('**/api/events',route=>route.fulfill({json:{...saved,events}}));await page.goto(base);
    await expect(page.locator('#weekly-deadlines > li')).toHaveCount(1);
    const toggle=page.locator('.weekly-deadline-toggle');await expect(toggle).toHaveText('View all 4 deadlines');
    await expect(page.locator('.weekly-source a').first()).toBeHidden();
    await toggle.focus();await toggle.press('Space');await expect(page.locator('#weekly-deadlines > li')).toHaveCount(4);
    await expect(page.locator('.weekly-source a')).toHaveCount(4);
    await toggle.press('Space');await expect(page.locator('#weekly-deadlines > li')).toHaveCount(1);await expect(toggle).toBeFocused();
    expect(await toggle.evaluate(e=>{const r=e.getBoundingClientRect();return r.top>=0&&r.bottom<=innerHeight;})).toBe(true);
  });
  await run('compact-phone-collapse',async page=>{
    await page.setViewportSize({width:320,height:740});await home(page);
    const more=page.locator('.weekly-more');await more.click();await expect(page.locator('.weekly-event-list > li')).toHaveCount(7);
    await more.scrollIntoViewIfNeeded();await more.click();await expect(page.locator('.weekly-event-list > li')).toHaveCount(1);await expect(more).toBeFocused();
    expect(await more.evaluate(e=>{const r=e.getBoundingClientRect();return r.top>=0&&r.bottom<=innerHeight;})).toBe(true);
    const toggle=page.locator('.weekly-deadline-toggle');await toggle.click();await expect(page.locator('.weekly-deadline-details')).toBeVisible();await toggle.click();
    await expect(page.locator('.weekly-deadline-details')).toBeHidden();await expect(toggle).toBeFocused();
  });
  const variants=[
    ['missing-deadline',e=>e.deadline=null,false],
    ['missing-evidence',e=>delete e.field_evidence.deadline,false],
    ['event-date-not-deadline',e=>e.field_evidence.deadline.quote='Event starts Sunday December 13',false],
    ['stale-evidence',e=>e.verification.last_event_page_checked_at='2026-12-01T00:00:00Z',false],
    ['future-evidence',e=>e.verification.last_event_page_checked_at='2026-12-11T00:00:00Z',false],
    ['closed-registration',e=>e.registration_status='closed',false],
    ['review-required',e=>e.review.required=true,false],
    ['past-cutoff',e=>e.deadline.value='2026-12-09T09:00:00+08:00',false],
    ['distant-cutoff',e=>e.deadline.value='2026-12-20T09:00:00+08:00',false],
    ['missing-timezone',e=>e.deadline.value='2026-12-13T09:00:00',false],
    ['date-only',e=>{e.deadline.precision='date';e.deadline.value='2026-12-13';},true],
  ];
  for(const [name,mutate,visible] of variants) await run(`evidence-${name}`,async page=>{
    const event=structuredClone(seed);mutate(event);event.image_url=null;
    await page.route('**/api/events',route=>route.fulfill({json:{...saved,events:[event]}}));
    await page.goto(base);await expect(page.locator('.weekly-event-list > li')).toHaveCount(1);
    await expect(page.locator('.weekly-closing')).toHaveCount(visible?1:0);
    if(name==='date-only') {await expect(page.locator('.weekly-cutoff')).toContainText('Dec 13');await expect(page.locator('.weekly-cutoff')).not.toContainText('AM');}
  });
  await run('week-boundaries-and-future',async page=>{
    const events=['2026-12-06T23:59:59+08:00','2026-12-07T00:00:00+08:00','2026-12-11T00:00:00+08:00','invalid'].map((first_seen,i)=>({...structuredClone(seed),id:`boundary-${i}`,first_seen,image_url:null,deadline:null}));
    await page.route('**/api/events',route=>route.fulfill({json:{...saved,events}}));await page.goto(base);
    await expect(page.locator('.weekly-event-list > li')).toHaveCount(1);await expect(page.locator('#weekly-new-boundary-1')).toBeVisible();
  });
  await run('empty',async page=>{
    await page.route('**/api/events',route=>route.fulfill({json:{...saved,events:[]}}));await page.goto(base);
    await expect(page.locator('.weekly-status')).toContainText('No upcoming events were added');await expect(page.locator('.weekly-closing')).toHaveCount(0);
  });
  await run('loading-error-retry',async page=>{
    let fail=true;
    await page.route('**/api/events',async route=>{await new Promise(r=>setTimeout(r,300));if(fail)return route.fulfill({status:503,json:{message:'Fixture unavailable'}});return route.continue();});
    await page.goto(base);await expect(page.locator('.weekly-status')).toContainText('Loading');
    await expect(page.locator('.weekly-status')).toContainText('couldn’t be loaded');fail=false;
    await page.locator('.weekly-status button').click();await expect(page.locator('.weekly-event-list > li')).toHaveCount(1);
  });
  await run('long-copy',async page=>{
    await page.setViewportSize({width:320,height:740});
    const event={...structuredClone(seed),name:'A deliberately long event title with community workshops, career conversations and a practical introduction to building together',image_url:null};
    await page.route('**/api/events',route=>route.fulfill({json:{...saved,events:[event]}}));await page.goto(base);
    await expect(page.locator('.weekly-closing')).toBeVisible();expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
  });
} finally {
  await browser.close();
  await writeFile(out+(selected?`revision-checks-${selected}.json`:'revision-checks.json'),JSON.stringify(results,null,2)+'\n');
}
console.log(JSON.stringify(results,null,2));
if(results.some(r=>!r.passed))process.exitCode=1;
