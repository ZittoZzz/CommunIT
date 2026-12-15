import {test, expect, type Page} from './beta-fixtures';
import {captchaFixture} from './submission-captcha-fixture';

const event = {id:'saved event /?&=#+%', name:'Cloud & code Workshop / Q&A', organizer:'Community builders', region:'NCR', geography:'PH', status:'scheduled', section:'upcoming', start:{value:'2035-12-01', precision:'date'}, end:null, deadline:null, registration_status:'open', notices:[], announcements:[], organizer_event_url:'https://organizer.example/workshop', announcement_url:'https://organizer.example/announcement', summary:'Bring questions about building software with your community.', topics:['software_development'], format:'online'};
async function fixture(page:Page, signedIn=false) {
  await page.emulateMedia({reducedMotion:'reduce'});
  await page.route('**/api/events', route => route.fulfill({json:{events:[event],generated_at:'2035-11-01T00:00:00Z'}}));
  await page.route('**/api/opportunities', route => route.fulfill({json:{opportunities:[]}}));
  await page.route('**/api/public-sources', route => route.fulfill({json:{communities:[], platforms:[]}}));
  await page.route('**/api/account/contact-messages/config', route => route.fulfill({json:{enabled:true,captcha_required:true,captcha_site_key:'fixture-site-key',csrf_token:signedIn?'fixture-csrf':null}}));
  await captchaFixture(page);
}
const form = (page:Page) => page.getByRole('region',{name:'Contact form'});

test('contact actions open the same browser form without mailto', async ({page}) => {
  await fixture(page);
  await page.goto('/');
  const link=page.locator('.warm-footer').getByRole('link',{name:'Contact us',exact:true});
  await expect(link).toHaveAttribute('href','/?view=contact');
  await link.scrollIntoViewIfNeeded();
  const y=await page.evaluate(()=>scrollY);
  await link.click();
  await expect(page.getByRole('heading',{name:'Contact us',exact:true})).toBeFocused();
  await expect(form(page).getByLabel('Message type')).toHaveValue('contact');
  await expect(page.locator('a[href^="mailto:"]')).toHaveCount(0);
  await page.getByRole('button',{name:'Back',exact:true}).click();
  await expect(link).toBeFocused();
  expect(Math.abs(await page.evaluate(()=>scrollY)-y)).toBeLessThan(3);
  await page.goto('/?view=sources');
  await page.locator('.source-page-footer').getByRole('link',{name:'Contact us',exact:true}).click();
  await expect(form(page).getByLabel('Message type')).toHaveValue('contact');
});

test('correction autofills exact event ID and preserves event return history and draft', async ({page}) => {
  await fixture(page);
  await page.setViewportSize({width:390,height:844});
  await page.goto('/?event='+encodeURIComponent(event.id));
  await page.getByRole('button',{name:'See more',exact:true}).click();
  const link=page.getByRole('link',{name:'Report a correction',exact:true});
  await link.scrollIntoViewIfNeeded();
  const y=await page.evaluate(()=>scrollY);
  await link.click();
  await expect(page.getByRole('heading',{name:'Report a correction',exact:true})).toBeFocused();
  await expect(form(page).getByLabel('Event ID')).toHaveValue(event.id);
  await expect(form(page).getByLabel('Event ID')).toHaveAttribute('readonly','');
  await form(page).getByLabel('What needs to change?').fill('The organizer changed the venue.');
  const browserState=await page.evaluate(()=>JSON.stringify([location.href,history.state,{...localStorage},{...sessionStorage}]));
  expect(browserState).not.toContain('The organizer changed the venue.');
  await page.getByRole('button',{name:'Back',exact:true}).click();
  await expect(link).toBeFocused();
  expect(Math.abs(await page.evaluate(()=>scrollY)-y)).toBeLessThan(3);
  await page.goForward();
  await expect(form(page).getByLabel('What needs to change?')).toHaveValue('The organizer changed the venue.');
  await page.getByRole('navigation',{name:'Main navigation'}).getByRole('link',{name:'Sources',exact:true}).click();
  await page.getByRole('button',{name:'Back to message',exact:true}).first().click();
  await expect(form(page).getByLabel('Event ID')).toHaveValue(event.id);
  await expect(form(page).getByLabel('What needs to change?')).toHaveValue('The organizer changed the venue.');
});

for (const signedIn of [false,true]) test(`contact requires CAPTCHA and sends once, signed in ${signedIn}`,async({page})=>{
  await fixture(page,signedIn);
  const requests:Record<string,unknown>[]=[];
  let release!:()=>void;
  const held=new Promise<void>(resolve=>release=resolve);
  await page.route('**/api/account/contact-messages',async route=>{
    requests.push(route.request().postDataJSON());
    expect(route.request().headers()['x-csrf-token']).toBe(signedIn?'fixture-csrf':undefined);
    await held; await route.fulfill({status:202,json:{status:'received'}});
  });
  await page.goto('/?view=contact');
  await form(page).getByLabel('Message',{exact:true}).fill('A useful question for the site owner.');
  await page.getByRole('button',{name:'Send message',exact:true}).click();
  await expect(page.getByRole('alert')).toContainText('CAPTCHA');
  expect(requests).toHaveLength(0);
  await page.getByRole('button',{name:'Complete test CAPTCHA'}).click();
  await page.getByRole('button',{name:'Send message',exact:true}).click();
  await expect(page.getByRole('button',{name:'Sending…'})).toBeDisabled();
  release();
  await expect(page.getByRole('heading',{name:'Message received.'})).toBeVisible();
  await expect(page.locator('.contact-page .submission-success')).toBeFocused();
  expect(requests).toHaveLength(1);
  expect(requests[0]).toMatchObject({kind:'contact',event_id:null,reply_email:'',message:'A useful question for the site owner.',captcha_token:expect.stringMatching(/^fixture-captcha-/)});
});

test('correction payload retains identity; errors and quota retain draft and require a fresh CAPTCHA',async({page})=>{
  await fixture(page);
  await page.goto('/?view=contact&correction='+encodeURIComponent(event.id));
  await form(page).getByLabel('What needs to change?').fill('Please update the event venue.');
  for(const status of [400,429,503]) {
    await page.route('**/api/account/contact-messages',route=>{
      expect(route.request().postDataJSON()).toMatchObject({kind:'correction',event_id:event.id});
      return route.fulfill({status,json:{message:'Please try again later. Your details are still here.'}});
    });
    await page.getByRole('button',{name:'Complete test CAPTCHA'}).click();
    await page.getByRole('button',{name:'Send message'}).click();
    await expect(page.getByRole('alert')).toContainText('Your details are still here');
    await expect(form(page).getByLabel('What needs to change?')).toHaveValue('Please update the event venue.');
  }
  await page.getByRole('button',{name:'Send message'}).click();
  await expect(page.getByRole('alert')).toContainText('CAPTCHA');
});

test('unavailable forms retry and missing events do not offer a correction',async({page})=>{
  await fixture(page);
  await page.route('**/api/account/contact-messages/config',route=>route.fulfill({status:503,json:{}}));
  await page.goto('/?view=contact');
  await expect(page.getByText('Messages are temporarily unavailable.',{exact:false})).toBeVisible();
  await fixture(page);
  await page.getByRole('button',{name:'Try again',exact:true}).click();
  await expect(form(page).getByLabel('Message',{exact:true})).toBeVisible();
  await page.goto('/?event=missing-event');
  await expect(page.getByRole('heading',{name:'Event unavailable',exact:true})).toBeVisible();
  await expect(page.getByRole('link',{name:'Report a correction'})).toHaveCount(0);
});

test('a delayed correction error does not interrupt a new contact draft',async({page})=>{
  await fixture(page);
  let release!:()=>void;
  const held=new Promise<void>(resolve=>release=resolve);
  await page.route('**/api/account/contact-messages',async route=>{
    await held;
    await route.fulfill({status:400,json:{field:'message',message:'Please clarify the correction.'}});
  });
  await page.goto('/?event='+encodeURIComponent(event.id));
  await page.getByRole('button',{name:'See more',exact:true}).click();
  await page.getByRole('link',{name:'Report a correction',exact:true}).click();
  await form(page).getByLabel('What needs to change?').fill('Please update the event venue.');
  await page.getByRole('button',{name:'Complete test CAPTCHA'}).click();
  await page.getByRole('button',{name:'Send message'}).click();
  await expect(page.getByRole('button',{name:'Sending…'})).toBeVisible();
  await page.getByRole('button',{name:'Back',exact:true}).click();
  await page.getByRole('link',{name:'Contact us',exact:true}).click();
  await form(page).getByLabel('Message',{exact:true}).fill('A separate question about the site.');
  await form(page).getByLabel('Name (optional)',{exact:true}).focus();
  const response=page.waitForResponse('**/api/account/contact-messages');
  release();
  await response;
  await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));
  await expect(form(page).getByLabel('Name (optional)',{exact:true})).toBeFocused();
  await expect(form(page).getByLabel('Message',{exact:true})).toHaveValue('A separate question about the site.');
  await expect(page.getByText('Please clarify the correction.',{exact:true})).toHaveCount(0);
});

for(const width of [1440,820,390,320]) test(`contact form fits ${width}px with keyboard and forced colors`,async({page})=>{
  await fixture(page);
  await page.setViewportSize({width,height:900});
  const errors:string[]=[];page.on('pageerror',error=>errors.push(error.message));
  await page.goto('/?view=contact&correction='+encodeURIComponent(event.id));
  await expect(form(page).getByLabel('Event ID')).toHaveValue(event.id);
  await form(page).getByLabel('What needs to change?').fill('The event details have changed. '.repeat(30));
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
  await form(page).getByLabel('What needs to change?').focus();
  await page.keyboard.press('Tab');
  await expect(form(page).getByLabel('Name (optional)',{exact:true})).toBeFocused();
  await page.emulateMedia({forcedColors:'active'});
  await form(page).getByLabel('What needs to change?').focus();
  expect(await form(page).getByLabel('What needs to change?').evaluate(node=>parseFloat(getComputedStyle(node).outlineWidth))).toBeGreaterThan(0);
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
  expect(errors).toEqual([]);
});
