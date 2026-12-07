import test from 'node:test';
import assert from 'node:assert/strict';
import {staticSharing, shareableEvent, publicOrigin} from './static-sharing.mjs';

const origin = 'https://communit-ph.vercel.app';
const now = Date.parse('2026-12-06T04:00:00Z');
const template = '<!doctype html><html><head><meta name="description" content="old"/><title>CommunIT</title><link rel="preload" href="/fonts/manrope-latin.woff2" as="font"/><script src="/neutral-init.js"></script><script type="module" src="/assets/app.js"></script><link rel="stylesheet" href="/assets/app.css"/></head><body><div id="root"></div></body></html>';
const event = {id: 'workshop', name: 'Building Smart Dev Workspaces', organizer: 'Community builders', region: 'NCR',
  section: 'upcoming', status: 'scheduled', start: {precision: 'datetime', value: '2026-12-14T04:00:00Z', timezone: 'Asia/Manila'},
  end: {precision: 'datetime', value: '2026-12-14T09:00:00Z', timezone: 'Asia/Manila'},
  retention_expires_at: '2026-12-16T09:00:00Z', image_url: 'https://images.example.org/poster.png', description: 'A community workshop.'};
const build = (events = [event], html = template) => staticSharing(html, events, origin, now);
const eventHtml = plan => [...plan.files].find(([path]) => path.startsWith('share/events/'))?.[1];

test('event metadata is in initial HTML while application assets and body stay exact', () => {
  const html = eventHtml(build());
  for (const text of ['og:title', 'og:description', 'og:image', 'og:url', 'twitter:card', 'summary_large_image',
    'Building Smart Dev Workspaces | CommunIT', 'Dec 14, 2026 · NCR · Community builders',
    'https://images.example.org/poster.png', `${origin}/?event=workshop`]) assert.ok(html.includes(text), text);
  assert.equal(html.slice(html.indexOf('</head>')), template.slice(template.indexOf('</head>')));
  assert.deepEqual(html.match(/<(?:script|link)\b[^>]*(?:src|href)="\/(?:assets|fonts|neutral-init)[^>]*>/g),
    template.match(/<(?:script|link)\b[^>]*(?:src|href)="\/(?:assets|fonts|neutral-init)[^>]*>/g));
});

test('untrusted title, description, image query and opaque ID cannot inject HTML or paths', () => {
  const id = '../a.b+(test)/&"';
  const title = '</title><script>alert("x")</script> & $&';
  const plan = build([{...event, id, name: title, description: '"><img src=x onerror=alert(1)>', image_url: 'https://images.example.org/x?a=1&b=2'}]);
  const html = eventHtml(plan);
  assert.ok(html.includes('&lt;/title&gt;&lt;script&gt;alert(&quot;x&quot;)&lt;/script&gt; &amp; $&amp;'));
  assert.ok(!html.includes('<img'));
  assert.equal((html.match(/<script\b/g) || []).length, 3);
  assert.ok(html.includes('x?a=1&amp;b=2'));
  const canonical = html.match(/rel="canonical" href="([^"]+)"/)[1];
  assert.equal(new URL(canonical.replaceAll('&amp;', '&')).searchParams.get('event'), id);
  const route = plan.config.routes.find(route => route.has?.[0].value !== '^.*$' && route.has);
  assert.ok(/^\/share\/events\/[a-f0-9]{24}\.html$/.test(route.dest));
  assert.ok(new RegExp(route.has[0].value).test(id));
  assert.ok(!new RegExp(route.has[0].value).test(id + 'suffix'));
});

test('homepage and missing poster have public branded fallback artwork', () => {
  const plan = build([{...event, image_url: null}]);
  assert.ok(plan.files.get('index.html').includes(`content="${origin}/brand/communit-share.png"`));
  assert.ok(eventHtml(plan).includes(`content="${origin}/brand/communit-share.png"`));
});

test('unsafe poster URLs fall back without retaining credentials or active schemes', () => {
  for (const image_url of ['javascript:alert(1)', 'data:image/png,x', 'http://images.example.org/x',
    'https://user:secret@images.example.org/x', 'https://127.0.0.1/x', 'https://[::1]/x',
    'https://host.local/x', 'https://localhost/x', '//images.example.org/x', '/x', 'https://images.example.org/\nx']) {
    const html = eventHtml(build([{...event, image_url}]));
    assert.ok(html.includes('content="https://communit-ph.vercel.app/brand/communit-share.png"'), image_url);
    assert.ok(!html.includes('secret'));
  }
});

test('canonical origin validation fails closed', () => {
  assert.equal(publicOrigin(), origin);
  for (const value of [origin + '/', origin + '/path', origin + '?token=secret', 'http://example.org',
    'https://user:secret@example.org', 'https://127.0.0.1', 'https://host.internal']) assert.throws(() => publicOrigin(value));
});

test('expired, conflicting, postponed, archived and out-of-scope events use unavailable metadata', () => {
  for (const changes of [{retention_expires_at: '2026-12-06T04:00:00Z'}, {date_conflicts: ['conflict']},
    {status: 'date_conflict'}, {status: 'postponed'}, {lifecycle: 'postponed'}, {section: 'archived'},
    {geography: 'international_online'}, {start: {precision: 'date', value: '2026-02-30'}}]) {
    const plan = build([{...event, ...changes}]);
    assert.equal(eventHtml(plan), undefined, JSON.stringify(changes));
    assert.ok(plan.files.get('share/event-unavailable.html').includes('name="robots" content="noindex"'));
    assert.ok(!plan.files.get('share/event-unavailable.html').includes(event.name));
  }
});

test('expiry retains the tighter native deadline, including exclusive boundaries', () => {
  const longRetention = {...event, retention_expires_at: '2027-01-01T00:00:00Z'};
  assert.equal(shareableEvent(longRetention, Date.parse('2026-12-16T08:59:59Z')), true);
  assert.equal(shareableEvent(longRetention, Date.parse('2026-12-16T09:00:00Z')), false);
  const dateOnly = {...event, start: {precision: 'date', value: '2026-12-06'}, end: null, retention_expires_at: null};
  assert.equal(shareableEvent(dateOnly, Date.parse('2026-12-08T15:59:59Z')), true);
  assert.equal(shareableEvent(dateOnly, Date.parse('2026-12-08T16:00:00Z')), false);
});

test('datetime description uses the Manila day and cancelled events say cancelled', () => {
  const html = eventHtml(build([{...event, status: 'cancelled', start: {...event.start, value: '2026-12-13T18:00:00Z'}}]));
  assert.ok(html.includes('Cancelled. Dec 14, 2026'));
});

test('event query routes precede filesystem; empty/unknown queries have a fallback; APIs have no rewrite', () => {
  const {routes} = build().config;
  assert.deepEqual(routes.at(-1), {handle: 'filesystem'});
  const eventRoutes = routes.filter(route => route.has);
  assert.ok(eventRoutes.every(route => route.src === '/'));
  assert.equal(eventRoutes[0].has[0].value, '^workshop$');
  assert.ok(new RegExp(eventRoutes.at(-1).has[0].value).test(''));
  assert.ok(new RegExp(eventRoutes.at(-1).has[0].value).test('unknown'));
  assert.ok(!JSON.stringify(routes).includes('api/'));
});

test('existing metadata is replaced once, leaving preload and script order intact', () => {
  const original = eventHtml(build());
  const html = eventHtml(build([event], original));
  assert.equal(html, original);
  assert.equal((html.match(/property="og:title"/g) || []).length, 1);
  assert.equal((html.match(/rel="canonical"/g) || []).length, 1);
});

test('invalid input and duplicate identities abort instead of publishing partial metadata', () => {
  assert.throws(() => build([event, event]));
  assert.throws(() => build([{...event, id: ''}]));
  assert.throws(() => build([{...event, name: ''}]));
  assert.throws(() => build([event], '<html>missing head</html>'));
});
