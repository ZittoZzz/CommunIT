import {test, expect} from '@playwright/test';
import {chooseFilter, filterTrigger} from './filter-helpers';

const base = {organizer:'Community builders',region:'NCR',status:'scheduled',section:'upcoming',start:{value:'2035-12-01',precision:'date'},end:null,deadline:null,registration_status:'open',notices:[],announcements:[],announcement_url:'https://example.org/event',summary:'A saved community announcement.'};
const events = [
  {...base,id:'cloud-online',name:'Cloud online',topics:['cloud'],format:'online'},
  {...base,id:'cloud-local',name:'Cloud local',topics:['cloud'],format:'in_person'},
  {...base,id:'software',name:'Software local',topics:['software_development'],format:'in_person'},
  {...base,id:'past-cloud',name:'Past cloud',topics:['cloud'],format:'online',section:'finished'},
];

for(const [width,mode] of [[1440,'normal'],[320,'normal'],[390,'reduced'],[390,'forced']] as const) {
  test(`filter motion ${width}px ${mode}: interest, attendance, sections and resets share the search fade`,async({page})=>{
    await page.setViewportSize({width,height:900});
    await page.emulateMedia({reducedMotion:mode==='reduced'?'reduce':'no-preference',forcedColors:mode==='forced'?'active':'none'});
    // Keep a record so a fast completed fade is still observable on a slow test runner.
    await page.addInitScript(()=>{
      const state=window as unknown as {resultFades: number[]};
      state.resultFades=[];
      const animate=Element.prototype.animate;
      Element.prototype.animate=function(...args) {
        const animation=animate.apply(this,args);
        if(this.id==='results')state.resultFades.push(Number(animation.effect?.getTiming().duration));
        return animation;
      };
    });
    await page.route('**/api/events',route=>route.fulfill({json:{events,generated_at:'2035-11-01T00:00:00Z'}}));
    await page.goto('/');
    await expect(page.locator('.explore-select')).toHaveCount(3);
    await page.getByRole('button',{name:'Filters',exact:true}).click();
    const interest=filterTrigger(page,'interest'),attendance=filterTrigger(page,'attendance');
    let changes=0;
    const expectResults=async(names:string[])=>{
      changes++;
      await expect(page.locator('.explore-select')).toHaveText(names);
      expect(await page.evaluate(()=>(window as unknown as {resultFades:number[]}).resultFades)).toEqual(mode==='normal'?Array(changes).fill(160):[]);
      await expect(page.locator('#results')).toHaveCSS('opacity','1');
    };
    await chooseFilter(interest,'cloud');
    await expectResults(['Cloud online','Cloud local']);
    await chooseFilter(attendance,'online');
    await expectResults(['Cloud online']);
    await page.getByRole('tab',{name:/Past/}).click();
    await expectResults(['Past cloud']);
    await page.getByRole('tab',{name:/Past/}).press('ArrowLeft');
    await expect(page.getByRole('tab',{name:/Upcoming/})).toBeFocused();
    await expectResults(['Cloud online']);
    await chooseFilter(attendance,'');
    await expectResults(['Cloud online','Cloud local']);
    await chooseFilter(interest,'');
    await expectResults(['Cloud online','Cloud local','Software local']);
    await chooseFilter(interest,'cybersecurity');
    await expectResults([]);
    await expect(page.locator('.explore-empty')).toBeVisible();
    await chooseFilter(interest,'');
    await expectResults(['Cloud online','Cloud local','Software local']);
    expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
  });
}

for(const reduced of [false,true]) test(`interest selection ${reduced?'reduced':'normal'}: visible exit, label feedback and immediate focus`,async({page})=>{
  await page.setViewportSize({width:320,height:900});
  await page.emulateMedia({reducedMotion:reduced?'reduce':'no-preference'});
  await page.route('**/api/events',route=>route.fulfill({json:{events,generated_at:'2035-11-01T00:00:00Z'}}));
  await page.goto('/');
  await page.getByRole('button',{name:'Filters',exact:true}).click();
  const trigger=filterTrigger(page,'interest');
  await trigger.click();
  const panel=page.locator('#filter-interest-panel');
  await expect(panel).toHaveCSS('opacity','1');
  const closing=await panel.evaluate(async element=>{
    const chip=Array.from(element.querySelectorAll('button')).find(button=>button.textContent==='Cloud')!;
    chip.click();
    await new Promise<void>(resolve=>requestAnimationFrame(()=>resolve()));
    const animations=element.getAnimations();
    animations.forEach(animation=>{animation.pause();animation.currentTime=70;});
    return {animations:animations.length,opacity:Number(getComputedStyle(element).opacity),inert:(element as HTMLElement).inert,
      labelAnimations:document.querySelector('[aria-controls="filter-interest-panel"] span')!.getAnimations().length};
  });
  await expect(trigger).toHaveAttribute('aria-expanded','false');
  await expect(trigger).toBeFocused();
  await expect(page.locator('.explore-select')).toHaveText(['Cloud online','Cloud local']);
  await expect(page.getByRole('group',{name:'Browse by interest',exact:true})).toHaveCount(0);
  expect(closing.inert).toBe(true);
  if(reduced) {
    expect(closing.animations).toBe(0);
    expect(closing.labelAnimations).toBe(0);
    await expect(panel).toBeHidden();
  } else {
    expect(closing.animations).toBeGreaterThan(0);
    expect(closing.opacity).toBeGreaterThan(0);
    expect(closing.opacity).toBeLessThan(1);
    expect(closing.labelAnimations).toBeGreaterThan(0);
  }
  // Reopening supersedes the in-flight close; no stale timeout may hide it.
  await trigger.click();
  await expect(panel).toHaveJSProperty('inert',false);
  await expect(panel).toHaveCSS('opacity','1');
  await expect(panel.getByRole('button',{name:'Cloud',exact:true})).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(panel).toBeHidden();
  await expect(trigger).toBeFocused();
});
