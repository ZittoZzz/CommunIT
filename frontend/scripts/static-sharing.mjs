// Build-time metadata only: the browser keeps the existing app and query links.
import {createHash} from 'node:crypto';
import {isIP} from 'node:net';

export const DEFAULT_PUBLIC_ORIGIN = 'https://communit-ph.vercel.app';
const homeDescription = 'Explore tech meetups, competitions, and conferences in the Philippines, plus online events you can join from here.';
const fallbackImage = '/brand/communit-share.png';
const dayFormat = new Intl.DateTimeFormat('en-CA', {timeZone: 'Asia/Manila', year: 'numeric', month: '2-digit', day: '2-digit'});
const displayDate = new Intl.DateTimeFormat('en-US', {timeZone: 'UTC', month: 'short', day: 'numeric', year: 'numeric'});
const escape = value => String(value).replace(/[&<>"']/g, char => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[char]));
const clean = value => typeof value === 'string' ? value.replace(/[\u0000-\u001f\u007f]/g, ' ').replace(/\s+/g, ' ').trim() : '';
const regexEscape = value => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

function publicUrl(value) {
  if (typeof value !== 'string' || /[\u0000-\u0020\u007f\\]/.test(value)) return null;
  try {
    const url = new URL(value);
    if (url.protocol !== 'https:' || url.username || url.password || url.port || url.hash
      || !url.hostname.includes('.') || isIP(url.hostname.replace(/^\[|\]$/g, ''))
      || /(?:^|\.)(?:localhost|local|internal|invalid|test)$/.test(url.hostname)) return null;
    return url.href;
  } catch { return null; }
}

export function publicOrigin(value = DEFAULT_PUBLIC_ORIGIN) {
  const valid = publicUrl(value);
  if (!valid || new URL(valid).origin !== value) throw new Error('Share previews require an explicit public HTTPS origin without a path or credentials.');
  return value;
}

function calendarDay(moment) {
  if (!moment?.value) return null;
  if (moment.precision === 'date' && /^\d{4}-\d{2}-\d{2}$/.test(moment.value)) {
    const date = new Date(moment.value);
    return Number.isFinite(+date) && date.toISOString().slice(0, 10) === moment.value ? moment.value : null;
  }
  if (moment.precision !== 'datetime' || !moment.timezone || !/(Z|[+-]\d{2}:?\d{2})$/i.test(moment.value)) return null;
  const date = new Date(moment.value);
  if (!Number.isFinite(+date)) return null;
  const parts = dayFormat.formatToParts(date);
  return ['year', 'month', 'day'].map(type => parts.find(part => part.type === type).value).join('-');
}

// Match App.tsx publicBoard/eventExpiry at build time. Static metadata is a
// frozen projection, just like snapshot JSON; later changes need a new release.
export function shareableEvent(event, now) {
  if (event.geography === 'international_online' || !['upcoming', 'past', 'finished'].includes(event.section)
    || ['postponed', 'date_conflict'].includes(event.status) || event.lifecycle === 'postponed'
    || event.date_conflicts?.length || !(calendarDay(event.start) || calendarDay(event.competition_date))) return false;
  const saved = event.retention_expires_at;
  const savedExpiry = saved && /(Z|[+-]\d{2}:?\d{2})$/i.test(saved) && Number.isFinite(Date.parse(saved)) ? Date.parse(saved) : null;
  const startDay = calendarDay(event.start || event.competition_date), endDay = calendarDay(event.end);
  let expiry = null;
  if (!event.end) expiry = startDay ? Date.parse(`${startDay}T00:00:00+08:00`) + 3 * 86400000 : null;
  else if (endDay && !(startDay && endDay < startDay)) {
    if (event.end.precision === 'datetime') {
      const end = Date.parse(event.end.value);
      if (!(event.start?.precision === 'datetime' && end < Date.parse(event.start.value))) expiry = end + 2 * 86400000;
    } else expiry = Date.parse(`${endDay}T00:00:00+08:00`) + 3 * 86400000;
  }
  if (savedExpiry !== null) expiry = expiry === null ? savedExpiry : Math.min(savedExpiry, expiry);
  return expiry === null || now < expiry;
}

function description(event) {
  const day = calendarDay(event.start) || calendarDay(event.competition_date);
  const facts = [day && displayDate.format(new Date(`${day}T00:00:00Z`)), clean(event.region), clean(event.organizer)].filter(Boolean).join(' · ');
  const text = clean(event.summary) || clean(event.description);
  const excerpt = text.length > 220 ? text.slice(0, 221).replace(/\s+\S*$/, '') + '…' : text;
  const status = event.status === 'cancelled' || event.lifecycle === 'cancelled' ? 'Cancelled. ' : '';
  return status + [facts, excerpt].filter(Boolean).join('. ');
}

export function sharingHtml(template, {title, description, url, image, imageAlt, imageWidth, imageHeight, unavailable = false, eventPage = false}) {
  if (!/<head\b/i.test(template) || !/<\/head\s*>/i.test(template) || !/<title\b[^>]*>.*?<\/title>/is.test(template)) {
    throw new Error('Share previews require the built app HTML head and title.');
  }
  // Replace existing metadata so a future base template cannot produce duplicate cards.
  const base = template.replace(/<script data-static-event-query>.*?<\/script>/gs, '').replace(/<meta\b[^>]*>/gi, tag => {
    const key = tag.match(/\b(?:name|property)\s*=\s*["']([^"']+)["']/i)?.[1].toLowerCase();
    return key === 'description' || key === 'robots' || key?.startsWith('og:') || key?.startsWith('twitter:') ? '' : tag;
  }).replace(/<link\b[^>]*\brel\s*=\s*["']canonical["'][^>]*>/gi, '')
    .replace(/<title\b[^>]*>.*?<\/title>/is, () => `<title>${escape(title)}</title>`);
  const fields = [
    ['name', 'description', description], ['property', 'og:type', 'website'],
    ['property', 'og:site_name', 'CommunIT'], ['property', 'og:title', title],
    ['property', 'og:description', description], ['property', 'og:image', image],
    ['property', 'og:image:alt', imageAlt], ['name', 'twitter:card', 'summary_large_image'],
    ['name', 'twitter:title', title], ['name', 'twitter:description', description],
    ['name', 'twitter:image', image], ['name', 'twitter:image:alt', imageAlt],
  ];
  if (imageWidth && imageHeight) fields.push(['property', 'og:image:width', imageWidth], ['property', 'og:image:height', imageHeight]);
  if (url) fields.push(['property', 'og:url', url]);
  if (unavailable) fields.push(['name', 'robots', 'noindex']);
  const tags = fields.map(([kind, name, value]) => `<meta ${kind}="${name}" content="${escape(value)}"/>`).join('');
  // Vercel uses the last repeated query value; URLSearchParams.get uses the first.
  // Normalize malformed duplicate-event links before the deferred app module runs.
  // Ordinary single-ID links are untouched; no fetch, extra history entry or delay.
  const normalize = eventPage ? `<script data-static-event-query>(()=>{const u=new URL(location.href),e=u.searchParams.getAll('event');if(e.length>1){u.searchParams.set('event',e[e.length-1]);history.replaceState(history.state,'',u)}})();</script>` : '';
  return base.replace(/<\/head\s*>/i, () => `${tags}${url ? `<link rel="canonical" href="${escape(url)}"/>` : ''}${normalize}</head>`);
}

export function staticSharing(template, events, origin = DEFAULT_PUBLIC_ORIGIN, now = Date.now()) {
  origin = publicOrigin(origin);
  if (!Array.isArray(events) || !Number.isFinite(now)) throw new Error('Invalid public events or build time.');
  const fallback = {image: origin + fallbackImage, imageAlt: 'CommunIT — Find your next community. Tech meetups, workshops and competitions across the Philippines.', imageWidth: 1200, imageHeight: 630};
  const files = new Map();
  files.set('index.html', sharingHtml(template, {title: 'CommunIT', description: homeDescription, url: origin + '/', ...fallback}));
  const unavailableFile = 'share/event-unavailable.html';
  files.set(unavailableFile, sharingHtml(template, {title: 'Event unavailable | CommunIT',
    description: 'This event is no longer available on CommunIT.', unavailable: true, eventPage: true, ...fallback}));
  const routes = [
    {src: '/(.*)', headers: {'X-Content-Type-Options': 'nosniff', 'Referrer-Policy': 'strict-origin-when-cross-origin'}, continue: true},
    {src: '/snapshot/(.*)', headers: {'Cache-Control': 'public, max-age=0, must-revalidate'}, continue: true},
  ];
  const ids = new Set();
  for (const event of events) {
    if (typeof event?.id !== 'string' || !event.id || event.id.length > 512 || /[\u0000-\u001f\u007f]/.test(event.id)
      || ids.has(event.id) || !clean(event.name)) throw new Error('Public event IDs must be unique and titles must be present.');
    ids.add(event.id);
    let file = unavailableFile;
    if (shareableEvent(event, now)) {
      file = `share/events/${createHash('sha256').update(event.id).digest('hex').slice(0, 24)}.html`;
      const image = publicUrl(event.image_url);
      files.set(file, sharingHtml(template, {title: `${clean(event.name)} | CommunIT`, description: description(event),
        url: `${origin}/?${new URLSearchParams({event: event.id})}`, eventPage: true, ...fallback,
        ...(image ? {image, imageAlt: `Event poster: ${clean(event.name)}`, imageWidth: undefined, imageHeight: undefined} : {})}));
    }
    routes.push({src: '/', has: [{type: 'query', key: 'event', value: `^${regexEscape(event.id)}$`}], dest: '/' + file});
  }
  // Low-level routes must run BEFORE filesystem resolution of /index.html.
  // Only root event queries are rewritten; API/private paths keep their 404s.
  routes.push({src: '/', has: [{type: 'query', key: 'event', value: '^.*$'}], dest: '/' + unavailableFile}, {handle: 'filesystem'});
  return {files, config: {$schema: 'https://openapi.vercel.sh/vercel.json', framework: null,
    buildCommand: '', installCommand: '', outputDirectory: '.', routes}};
}
