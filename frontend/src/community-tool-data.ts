import type {Competition} from './App';
import {dayKeyFormat} from './date-formats';

export function normalizeIdentity(value: string) {
  return value.normalize('NFKC').toLocaleLowerCase('en').replace(/[\p{P}\p{S}]/gu, '').trim().replace(/\s+/g, ' ');
}
function meaningful(value: unknown): boolean {
  if (value === null || value === undefined || value === '') return false;
  if (typeof value === 'string') return !/^(unknown|unconfirmed|unspecified|tba|tbd)$/i.test(value.trim());
  if (Array.isArray(value)) return value.length > 0;
  if (typeof value === 'object') return Object.values(value).some(meaningful);
  return true;
}
function completeness(event: Competition) {
  // Count useful facts, never description length, timestamps, IDs or route metadata.
  return [event.summary, event.description, event.eligibility, event.end?.value,
    event.image_url, event.registration_url, event.price?.kind === 'unknown' ? null : event.price,
    event.format, event.registration_status, event.topics, event.ticket_options,
    event.account_required, event.deadline?.value, event.submission_deadline?.value]
    .filter(meaningful).length;
}

/** Prototype projection only: preserve every stored identity and original source fact. */
export function reconcileEvents(events: Competition[], dayOf: (event: Competition) => string | null) {
  const groups = new Map<string, Competition[]>();
  for (const event of events) {
    const day = dayOf(event), title = normalizeIdentity(event.name), organizer = normalizeIdentity(event.organizer || '');
    const key = day && title && organizer && meaningful(event.organizer)
      ? JSON.stringify([title, day, organizer]) : `id:${event.id}`;
    groups.set(key, [...(groups.get(key) || []), event]);
  }
  const aliases = new Map<string, Competition>();
  const result = [...groups.values()].map(group => {
    const winner = group.reduce((best, event) => completeness(event) > completeness(best) ? event : best);
    if (group.length === 1) { aliases.set(winner.id, winner); return winner; }
    const announcements = new Map<string, Competition['announcements'][number]>();
    for (const event of [winner, ...group.filter(event => event !== winner)]) {
      for (const source of event.announcements) {
        const previous = announcements.get(source.url);
        if (!previous || previous.access !== 'full' && source.access === 'full') announcements.set(source.url, source);
      }
      for (const url of [event.announcement_url, event.organizer_event_url]) {
        if (url && !announcements.has(url)) announcements.set(url, {url, access: 'search_only', kind: 'announcement'});
      }
    }
    const notices = [...new Set(group.flatMap(event => event.notices))];
    const reasons = [...new Set(group.flatMap(event => event.review?.reasons || []))];
    for (const field of ['start', 'end'] as const) {
      const values = new Set(group.map(event => event[field]).filter(value => value?.precision === 'datetime')
        .map(value => Date.parse(value!.value || '')).filter(Number.isFinite));
      if (values.size > 1) {
        const note = `Source pages list different ${field} times. Check the organizer’s page before making plans.`;
        reasons.push(note);
      }
    }
    const required = reasons.length > 0 || group.some(event => event.review?.required);
    const merged: Competition = {...winner, announcements: [...announcements.values()], notices: [...new Set(notices)],
      review: {...winner.review, required, reasons, expired: group.some(event => event.review?.expired), expires_at: winner.review?.expires_at || null}};
    for (const event of group) aliases.set(event.id, merged);
    return merged;
  });
  return {events: result, aliases};
}
export function addDays(day: string, offset: number) {
  return new Date(Date.parse(`${day}T00:00:00Z`) + offset * 86400000).toISOString().slice(0, 10);
}
export function monday(day: string) {
  return addDays(day, -(new Date(`${day}T00:00:00Z`).getUTCDay() + 6) % 7);
}
export function manilaToday() { return dayKeyFormat.format(new Date()); }
export function isFree(event: Competition) {
  return event.price?.kind === 'free' || event.price?.kind === 'paid' && event.price.amount === 0;
}
export function sourceLabels(event: Competition) {
  const labels = new Set<string>();
  for (const url of [event.organizer_event_url, event.announcement_url, ...event.announcements.map(source => source.url)]) {
    try {
      const host = new URL(url || '').hostname.toLowerCase();
      if (host === 'meetup.com' || host.endsWith('.meetup.com')) labels.add('Meetup');
      else if (['luma.com', 'lu.ma'].includes(host) || host.endsWith('.luma.com')) labels.add('Luma');
      else if (host === 'eventbrite.com' || host.endsWith('.eventbrite.com')) labels.add('Eventbrite');
      else if (host) labels.add(host.replace(/^www\./, ''));
    } catch { /* Missing sources do not become invented attribution. */ }
  }
  return [...labels];
}
