import assert from 'node:assert/strict';
import fs from 'node:fs';
import {hasRestrictedAudience as restricted} from './public-audience.ts';
import {chromium} from '../../node_modules/@playwright/test/index.mjs';
const cases=[
 ['For NU Cebu students only',true],['Open to all PUP students, and it is for students only.',true],
 ['Limited to university alumni.',true],['Invitation-only event.',true],
 ['Not limited to university students.',false],['Not only students but everyone is welcome.',false],
 ['For students and aspiring developers.',false],['Public student eligibility is unconfirmed.',false],
 ['Only 50 students can receive free tickets.',false],['Open to everyone, including non-students.',false],
];
for(const [eligibility,expected] of cases)assert.equal(restricted({eligibility}),expected,eligibility);
assert.equal(restricted({eligibility:'Members only.',ticket_options:[{access:'restricted'},{access:'public'}]}),false);
assert.equal(restricted({ticket_options:[{access:'restricted'}]}),true);
assert.equal(restricted({ticket_options:[{access:'restricted'},{access:'unknown'}]}),false);
const saved=JSON.parse(fs.readFileSync('data/about-readable-live-2026-12-10/events-after.json'));
const hidden=saved.events.filter(restricted);assert.equal(hidden.length,2);
const b=await chromium.launch();const p=await b.newPage({reducedMotion:'reduce'});
await p.goto('http://127.0.0.1:5209/#locations');await p.locator('.location-tokens button').first().waitFor();
assert.equal(await p.locator('#results .explore-select').count(),19);
for(const event of hidden)assert.equal(await p.locator(`#results a[href="/?event=${event.id}"]`).count(),0);
assert.equal(await p.getByRole('button',{name:/^Cebu,/}).count(),1);
await p.getByRole('button',{name:/^NCR,/}).click();assert.equal(await p.locator('#results .explore-select').count(),12);
await p.locator('.location-result button').click();assert.equal(await p.locator('#results .explore-select').count(),19);
await p.reload();await p.locator('.location-tokens button').first().waitFor();assert.equal(await p.locator('#results .explore-select').count(),19);
await b.close();
const report={cases:13,hidden:hidden.map(e=>({id:e.id,name:e.name,eligibility:e.eligibility})),defaultCount:19,ncrCount:12,resetAndReload:true};
fs.writeFileSync('data/location-browse-2026-12-11/refinement/audience.json',JSON.stringify(report,null,2));console.log(report);
