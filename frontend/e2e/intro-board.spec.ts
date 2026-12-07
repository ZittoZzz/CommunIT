import {test,expect} from '@playwright/test';

const base={organizer:'Community builders',region:'NCR',status:'scheduled',section:'upcoming',start:{value:'2035-12-01',precision:'date'},end:null,deadline:null,registration_status:'open',notices:[],announcements:[],announcement_url:'https://example.org/event',summary:'A saved community announcement.',topics:['software_development'],format:'online'};
const payload={events:[{...base,id:'workshop',name:'Software workshop'},{...base,id:'past',name:'Past meetup',section:'finished'}],generated_at:'2035-11-01T00:00:00Z'};

for(const width of [1440,1024,390,320])test(`Intro ${width}px: first viewport, reveal, filters and Back`,async({page})=>{
 await page.setViewportSize({width,height:900});await page.route('**/api/events',route=>route.fulfill({json:payload}));await page.goto('/');
 await expect(page.locator('.intro-hero')).toBeVisible();await expect(page.locator('.explore-select')).toHaveCount(1);
 expect((await page.locator('#directory').boundingBox())!.y).toBeGreaterThanOrEqual(899);
 await expect(page.getByRole('heading',{name:'Happening this week'})).toBeHidden();
 await expect(page.getByRole('link',{name:'CommunIT',exact:true})).toHaveCount(1);
 await expect(page.locator('#intro-title')).toHaveText('Find tech events. Meet your community.');
 await expect(page.locator('.intro-scroll-invitation')).toHaveText('Scroll to browse events');
 await expect(page.getByRole('button',{name:'Explore events',exact:true})).toHaveCount(0);
 await page.evaluate(()=>document.querySelector('#directory')!.scrollIntoView());
 await expect.poll(()=>page.evaluate(()=>scrollY)).toBeGreaterThan(800);
 await page.getByRole('button',{name:'Filters',exact:true}).click();
 await expect(page.getByRole('searchbox',{name:'Search events'})).toBeVisible();
 await page.getByRole('tab',{name:/Past/}).click();await expect(page.locator('.explore-select')).toHaveText(['Past meetup']);
 await page.getByRole('tab',{name:/Upcoming/}).click();
 await page.getByRole('searchbox').fill('Software');
 await page.getByRole('button',{name:'Filters',exact:true}).click();
 const card=page.locator('.explore-select').first();await card.scrollIntoViewIfNeeded();
 const y=await page.evaluate(()=>scrollY);
 await card.click();await expect(page.locator('#paper-title')).toBeFocused();await expect(page.locator('.intro-hero')).toBeHidden();
 await page.getByRole('button',{name:'Back to the board',exact:true}).click();await expect(card).toBeFocused();
 expect(Math.abs(await page.evaluate(()=>scrollY)-y)).toBeLessThan(3);
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
 await page.getByRole('link',{name:'Back to intro'}).click();await expect(page.locator('#intro-title')).toBeFocused();
 await expect.poll(()=>page.evaluate(()=>scrollY)).toBeLessThan(3);
});

test('Intro: reduced motion and native scrolling preserve an immediately usable board',async({page})=>{
 await page.addInitScript(()=>sessionStorage.setItem('communit:welcome:v2','seen'));
 await page.emulateMedia({reducedMotion:'reduce'});await page.route('**/api/events',route=>route.fulfill({json:payload}));await page.goto('/');
 await expect(page.locator('.intro-purpose')).toHaveCSS('animation-name','none');
 await page.mouse.wheel(0,900);await expect.poll(()=>page.evaluate(()=>scrollY)).toBeGreaterThan(400);
 await page.getByRole('button',{name:'Filters',exact:true}).click();await page.getByRole('searchbox').fill('no match');await expect(page.getByRole('heading',{name:'Nothing here just yet.'})).toBeVisible();
 await page.keyboard.press('Escape');await expect(page.getByRole('button',{name:'Filters',exact:true})).toBeFocused();
});
