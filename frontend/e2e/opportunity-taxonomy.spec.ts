import {test, expect} from '@playwright/test';

const taxonomy = {version: 1, type: 'meetup', cost: 'free', subsidized: false, cost_conflict: false, mode: 'online', region: 'Philippines'};
const base = {organizer: 'Community', geography: 'PH', region: 'NCR', section: 'upcoming', status: 'scheduled', start: {value: '2035-12-15', precision: 'date'}, topics: [], format: 'online', notices: [], announcements: [], announcement_url: 'https://example.org/event'};
const events = [{...base, id:'campus', name:'Campus meetup', taxonomy, source_credit:'Meetup'},
  {...base, id:'workshop', name:'Beginner workshop', taxonomy:{...taxonomy,type:'training'}, source_credit:'Luma'},
  {...base, id:'uncertain', name:'Community gathering', taxonomy:{...taxonomy,type:'unknown',cost:'unknown'}}];
const program = {id:'tesda-example',title:'Free ICT courses through TESDA Online Program',publisher:'TESDA',url:'https://e-tesda.gov.ph/course/',
  benefit:'Free online ICT learning.',eligibility:'Check course requirements.',cost_note:'Exam vouchers are not confirmed.',availability_note:'Learn at your own pace.',
  deadline:null,deadline_label:'Self-paced · No published closing date',checked_at:'2035-12-01T00:00:00Z',status:'self_paced',taxonomy:{...taxonomy,type:'training'}};

test.beforeEach(async ({page}) => {
  await page.clock.install({time:new Date('2035-12-02T00:00:00Z')});
  await page.emulateMedia({reducedMotion:'reduce'});
  await page.route('**/api/events', route => route.fulfill({json:{events}}));
  await page.route('**/api/opportunities', route => route.fulfill({json:{opportunities:[program]}}));
});

for(const width of [1366,390,320]) test(`taxonomy filters work across sources and programs at ${width}`,async({page})=>{
  await page.setViewportSize({width,height:844});await page.goto('/');
  await expect(page.locator('.warm-card-frame')).toHaveCount(3);
  await page.locator('.warm-interest-rail').getByLabel('Opportunity type',{exact:true}).click();
  await page.getByRole('group',{name:'Opportunity type options'}).getByRole('button',{name:'Training',exact:true}).click();
  await expect(page.locator('.warm-card-frame')).toHaveCount(1);
  await expect(page.locator('.global-opportunity')).toHaveCount(1);
  await expect(page.locator('.warm-interest-rail').getByLabel('Audience',{exact:true})).toHaveCount(0);
  await page.getByRole('button',{name:'Beginner workshop',exact:true}).click();
  await expect(page.locator('.collected-grid')).toContainText('Training');
  await expect(page.locator('.collected-grid dt').filter({hasText: /^Audience$/})).toHaveCount(0);
  await expect(page.locator('.paper')).toContainText('Source: Luma');
  await page.getByRole('button',{name:'Back to the board',exact:true}).click();
  await expect(page.locator('.warm-card-frame')).toHaveCount(1);
  await page.getByRole('button',{name:'Clear filters',exact:true}).click();
  await expect(page.locator('.warm-card-frame')).toHaveCount(3);
  await expect(page.locator('.global-opportunity')).toHaveCount(1);
  await expect(page.locator('.global-opportunity time')).toHaveCount(0);
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
});

test('unknown cost does not become free and clearing filters keeps campus events',async({page})=>{
  await page.goto('/');await page.locator('.warm-interest-rail').getByLabel('Cost',{exact:true}).click();
  await page.getByRole('group',{name:'Cost options'}).getByRole('button',{name:'Cost unconfirmed',exact:true}).click();
  await expect(page.locator('.warm-card-frame')).toHaveCount(1);
  await expect(page.locator('#notice-uncertain')).toBeVisible();
  await page.getByRole('button',{name:'Clear filters',exact:true}).click();
  await expect(page.locator('#notice-campus')).toBeVisible();await expect(page.locator('.warm-card-frame')).toHaveCount(3);
});

test('search and attendance apply to program entries as well as events',async({page})=>{
  await page.goto('/');
  await page.getByRole('searchbox',{name:'Search events'}).fill('TESDA');
  await expect(page.locator('.warm-card-frame')).toHaveCount(0);
  await expect(page.locator('.global-opportunity')).toHaveCount(1);
  await page.getByLabel('How to attend',{exact:true}).click();
  await page.getByRole('group',{name:'How to attend options'}).getByRole('button',{name:'In person',exact:true}).click();
  await expect(page.locator('.global-opportunity')).toHaveCount(0);
  await page.getByRole('region',{name:'0 upcoming events matching your filters',exact:true}).getByRole('button',{name:'Clear filters',exact:true}).click();
  await expect(page.locator('.global-opportunity')).toHaveCount(1);
  await expect(page.locator('.warm-card-frame')).toHaveCount(3);
});

test('submission prepares an email without sending or accepting publication',async({page})=>{
  await page.goto('/');await page.getByText('Submit an opportunity',{exact:true}).click();
  const form=page.locator('.opportunity-submission form');
  await form.getByLabel('Opportunity name',{exact:true}).fill('Government ICT training');
  await form.getByLabel('Organizer’s public page',{exact:true}).fill('https://example.gov.ph/training');
  await form.getByLabel('Dates, attendance, eligibility and benefits',{exact:true}).fill('Online. Free for accepted applicants; please confirm the dates.');
  await form.getByRole('button',{name:'Prepare email',exact:true}).click();
  const link=form.getByRole('link',{name:'Open email draft'});
  const href=await link.getAttribute('href');expect(href).toMatch(/^mailto:/);
  expect(decodeURIComponent(href!)).toContain('https://example.gov.ph/training');
  await expect(form).toContainText('Nothing is sent or saved here');
  await form.getByLabel('Opportunity name',{exact:true}).fill('Changed title');
  await expect(link).toHaveCount(0);
});
