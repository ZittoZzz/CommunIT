import {test, expect} from '@playwright/test';
import {reconcileEvents, normalizeIdentity, monday, addDays, isFree} from '../src/community-tool-data';
import type {Competition} from '../src/App';

// Synthetic browser/unit fixtures only; never runtime discovery inputs.
const date = (value: string) => ({value, raw: value, precision: 'date' as const, timezone: null});
const base = {id:'workshop',name:'Cloud Lab: Build Together!',organizer:'Community Builders',geography:'PH',region:'Cebu City',format:'in_person',section:'upcoming',status:'scheduled',start:date('2035-12-03'),end:null,deadline:null,price:{kind:'unknown'},registration_status:'unknown',registration_url:null,announcement_url:'https://meetup.com/example/events/123',topics:['cloud'],notices:[],announcements:[{url:'https://meetup.com/example/events/123',access:'full',kind:'announcement'}],verification:{basis:'event_page',last_event_page_checked_at:'2035-12-02T00:00:00Z'}} as Competition;
const dayOf = (event: Competition) => event.start?.value?.slice(0,10) || null;

test('identity normalization folds case, punctuation and whitespace, without removing accented letters', () => {
  expect(normalizeIdentity('  BuildHers+ Wrapped: Year-End  2026! ')).toBe('buildhers wrapped yearend 2026');
  expect(normalizeIdentity('Café')).not.toBe(normalizeIdentity('Cafe'));
});
test('dedupe keeps complete record, merges source URLs and does not mutate input', () => {
  const mirror = {...base,id:'mirror',name:'cloud lab build together',organizer:' COMMUNITY BUILDERS ',summary:'Bring a laptop.',price:{kind:'free' as const},announcement_url:'https://luma.com/example',announcements:[{url:'https://luma.com/example',access:'full' as const,kind:'announcement'}]};
  const before = JSON.stringify([base,mirror]);
  for (const input of [[base, mirror], [mirror, base]]) {
    const result = reconcileEvents(input, dayOf);
    expect(result.events).toHaveLength(1);expect(result.events[0].id).toBe('mirror');
    expect(result.events[0].announcements.map(a => a.url).sort()).toEqual([base.announcement_url,mirror.announcement_url].sort());
    expect(result.aliases.get(base.id)).toBe(result.events[0]);
  }
  expect(JSON.stringify([base,mirror])).toBe(before);
});
test('different organizer/day and missing identity remain separate; ties retain input order', () => {
  for (const change of [{organizer:'Another community'},{start:date('2035-12-04')},{organizer:''},{start:null}]) {
    expect(reconcileEvents([base,{...base,...change,id:'other'}], dayOf).events).toHaveLength(2);
  }
  expect(reconcileEvents([base,{...base,id:'other'}],dayOf).events[0].id).toBe(base.id);
});
test('same Manila day with different source times preserves a review warning', () => {
  const time = (value: string) => ({value,raw:value,precision:'datetime' as const,timezone:'Asia/Manila'});
  const result = reconcileEvents([{...base,start:time('2035-12-03T17:00:00+08:00')},{...base,id:'other',start:time('2035-12-03T17:30:00+08:00'),summary:'More facts'}],dayOf);
  expect(result.events).toHaveLength(1);expect(result.events[0].review?.required).toBe(true);
  expect(result.events[0].review?.reasons.join(' ')).toContain('different start times');
  expect(result.events[0].start?.value).toContain('17:30');
});
test('week boundaries span years and free never includes unknown', () => {
  expect(monday('2027-01-01')).toBe('2026-12-28');expect(addDays('2026-12-28',6)).toBe('2027-01-03');
  expect(isFree(base)).toBe(false);expect(isFree({...base,price:{kind:'free'}})).toBe(true);
  expect(isFree({...base,price:{kind:'paid',amount:0}})).toBe(true);
});
