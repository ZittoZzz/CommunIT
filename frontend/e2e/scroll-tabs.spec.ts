import {test, expect, type Page} from '@playwright/test';

const events = ['upcoming','unconfirmed'].flatMap(section => Array.from({length:16}, (_,i) => ({
  id:`${section}-${i}`, name:`Community workshop ${section} ${i+1}`, organizer:'Community builders',
  region:'NCR', geography:'PH', format:'in_person', topics:['community'], section,
  status:section==='upcoming'?'scheduled':'schedule_tba',
  start:{raw:'2035-12-01',value:'2035-12-01',precision:'date',timezone:null},
  end:null,deadline:null,registration_status:'unknown',price:{kind:'unknown'},
  announcement_url:'https://example.org/event',notices:[],announcements:[],
})));
async function metrics(page: Page) {
  return page.evaluate(() => {
    const rect=(el:Element)=>{const r=el.getBoundingClientRect();return {x:r.x,y:r.y,width:r.width,height:r.height}};
    const list=document.querySelector('.board-list')!.getBoundingClientRect();
    return {
      tabs:[...document.querySelectorAll('[role=tab]')].map(rect),
      row:rect(document.querySelector('.control-top')!),
      cards:[...document.querySelectorAll('.event-card')].map(rect),
      visibleCards:[...document.querySelectorAll('.event-card')].filter(el=>{
        const r=el.getBoundingClientRect();return r.bottom>Math.max(0,list.top)&&r.top<Math.min(innerHeight,list.bottom);
      }).length,
    };
  });
}
for(const viewport of [{width:1366,height:768},{width:390,height:844}]) {
  for(const section of ['upcoming','confirmation']) {
    test(`${viewport.width}px ${section}: pinned scrolling hides only inactive slots and restores them`,async({page},info)=>{
      await page.setViewportSize(viewport);
      await page.route('**/api/events',r=>r.fulfill({json:{events,generated_at:'2035-11-01T00:00:00Z'}}));
      await page.goto('/');await expect(page.locator('.event-card')).toHaveCount(16);
      await page.locator(`[data-section="${section}"][role=tab]`).click();
      await page.getByRole('searchbox').focus();await page.getByRole('searchbox').blur();
      await page.locator('.browse-column').evaluate(el=>Promise.all(el.getAnimations({subtree:true}).map(a=>a.finished)));
      await page.mouse.move(1,1);
      const row=page.locator('.control-top'),tabs=page.locator('[role=tab]');
      const initial=await metrics(page);
      // Sticky/visibility feedback must not alter the first-screen layout.
      const old=await page.addStyleTag({content:'.control-top {position:static !important}'});
      expect(await metrics(page)).toEqual(initial);await old.evaluate(el=>el.remove());
      for(const tab of await tabs.all())await expect(tab).toBeVisible();
      const threshold=initial.row.y;
      await page.evaluate(y=>window.scrollTo(0,y+12),threshold);
      await expect(row).toHaveClass(/scrolling-pinned/);
      const active=page.locator('[role=tab][aria-selected=true]');
      await expect(active).toHaveAttribute('data-section',section);await expect(active.locator('span')).toHaveText('16');
      for(let i=0;i<4;i++){
        const expected=i===(section==='upcoming'?0:2)?'visible':'hidden';
        await expect(tabs.nth(i)).toHaveCSS('visibility',expected);
      }
      const hidden=await metrics(page);
      expect(hidden.row.y).toBe(0);expect(hidden.tabs.map(t=>[t.x,t.width,t.height])).toEqual(initial.tabs.map(t=>[t.x,t.width,t.height]));
      // Hidden slots cannot receive a click; selected count/slot remain unchanged.
      expect(await tabs.nth(section==='upcoming'?2:0).evaluate(el=>{
        const r=el.getBoundingClientRect();return el.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2));
      })).toBe(false);
      for(const delta of [8,8,-8,-8]){
        await page.waitForTimeout(180);await page.evaluate(d=>window.scrollBy(0,d),delta);
        await expect(row).toHaveClass(/scrolling-pinned/);
      }
      await page.waitForTimeout(300);await expect(row).toHaveClass(/scrolling-pinned/);
      await expect(row).not.toHaveClass(/scrolling-pinned/,{timeout:1000});
      expect(await metrics(page)).toEqual(hidden);
      await page.screenshot({path:info.outputPath('pinned-restored.png')});
      // Re-enter with real native list/page scrolling, then return above threshold immediately.
      await page.evaluate(()=>scrollBy(0,8));
      await expect(row).toHaveClass(/scrolling-pinned/);
      await page.screenshot({path:info.outputPath('pinned-scrolling.png')});
      await page.evaluate(()=>scrollTo(0,0));await expect(row).not.toHaveClass(/scrolling-pinned/);
      for(const tab of await tabs.all())await expect(tab).toBeVisible();
      // Focus-visible protects the entire tablist even during pinned scroll.
      await active.focus();await page.keyboard.press('Home');await page.keyboard.press('ArrowRight');await page.keyboard.press('ArrowRight');
      await expect(page.locator('#tab-confirmation')).toBeFocused();
      await page.evaluate(y=>scrollTo(0,y+12),threshold);await expect(row).toHaveClass(/scrolling-pinned/);
      for(const tab of await tabs.all())await expect(tab).toHaveCSS('visibility','visible');
      const focused=page.locator('[role=tab]:focus');await expect(focused).toHaveAttribute('aria-selected','true');
      await expect(focused).toHaveCSS('outline-style','solid');await expect(page.getByRole('tabpanel')).toHaveAttribute('aria-labelledby',await focused.getAttribute('id') || '');
      await page.keyboard.press('Home');await expect(page.locator('#tab-upcoming')).toBeFocused();
      await page.getByRole('searchbox').focus();await page.getByRole('searchbox').blur();
      await page.evaluate(y=>scrollTo(0,y+12),threshold);await expect(row).not.toHaveClass(/scrolling-pinned/,{timeout:1000});
      await page.locator('#tab-confirmation').click();await expect(page.locator('#tab-confirmation')).toHaveAttribute('aria-selected','true');await expect(page.locator('.event-card')).toHaveCount(16);
    });
  }
}
