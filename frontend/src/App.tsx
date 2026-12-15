import {hasRestrictedAudience} from './public-audience';
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type ReactNode, type ComponentType } from 'react';
import './styles.css';
import {PosterDepth} from './poster-depth';
import {eventExcerpt, EventDescription} from './event-copy';
import {publicDataUrl, snapshotCapturedAt, contributorUpdateEvent} from './public-data';
import {DeskItem, useDeskSlot} from './desk';
import {MASCOT_ENABLED, PeekingCat} from './mascot';
import {TopicArt} from './topic-art';
import {EventCorrection} from './contact';
import {EventUpdatesInvitation} from './accounts';
import './event-updates-invitation.css';
import {useEventTransition} from './use-event-opening';
import {publicReadingView} from './navigation';
import {opportunityTypes, validTaxonomy, type Taxonomy} from './opportunity-taxonomy';
import {calendarPartsFormat, dayKeyFormat, recordedDateFormat, recordedTimeFormat, monthFormat, shortDateFormat, narrowWeekdayFormat, legacyDayFormat, clockFormat} from './date-formats';
import {eventCalendar, downloadCalendar} from './event-calendar';

type Moment = { raw: string; value: string | null; precision: 'datetime' | 'date' | 'text'; timezone: string | null };
type Price = { kind: 'free' | 'paid' | 'unknown'; amount?: number; minimum_amount?: number; currency?: string };
type TicketOption = { name: string; access: 'public' | 'restricted' | 'unknown'; eligibility: string | null; attendance: 'onsite' | 'online' | null; registration_state: string; price: Price; deadline: Moment | null };
type FieldEvidence = Record<string, { url: string; quote: string }>;
type Announcement = { url: string; kind: string; access: 'full' | 'search_only'; first_seen?: string | null };
type Review = { required: boolean; reasons: string[]; expired: boolean; expires_at: string | null };
type Verification = { last_observed_at: string; last_content_fetched_at: string | null; last_event_page_checked_at: string | null; basis: string };
type Competition = { contributors?: string[]; venue?: {name: string; city?: string | null} | null; taxonomy?: Taxonomy; source_credit?: string; retention_expires_at?: string | null; date_conflicts?: unknown[]; image_url?: string | null; image_source_url?: string | null; organizer_event_url?: string | null; lifecycle?: string | null; review?: Review; verification?: Verification; parent_event_start?: Moment | null; parent_event_end?: Moment | null; id: string; name: string; organizer: string; region: string; format: string; eligibility: string | null; announcement_url: string; announcement_label?: string; registration_url: string | null; registration_status: string; status: string; section: 'upcoming' | 'past' | 'finished' | 'unconfirmed' | 'watchlist' | 'archived'; competition_date?: Moment | null; start: Moment | null; end: Moment | null; deadline: Moment | null; registration_opens: Moment | null; posted_at: string | null; first_seen: string; last_checked: string; summary: string | null; description?: string | null; stage: string; edition: string; notices: string[]; announcements: Announcement[]; field_evidence?: FieldEvidence; geography?: string; topic?: string; topics?: string[]; price?: Price; account_required?: boolean | null; submission_deadline?: Moment | null; attendance_options?: string[]; ticket_options?: TicketOption[] };
type Directory = { events: Competition[]; listings_updated_at?: string | null; generated_at: string };

const savedBoardKey = snapshotCapturedAt ? `communit:snapshot:${snapshotCapturedAt}` : 'communit:board:v2';
const isRecord = (value: unknown): value is Record<string, unknown> => !!value && typeof value === 'object' && !Array.isArray(value);
const optionalText = (value: unknown) => value == null || typeof value === 'string';
const textArray = (value: unknown): value is string[] => Array.isArray(value) && value.every(item => typeof item === 'string');
const usableMoment = (value: unknown) => value == null || (isRecord(value) && optionalText(value.raw) && optionalText(value.value) && optionalText(value.timezone) && ['date', 'datetime', 'text'].includes(String(value.precision)));
const usablePrice = (value: unknown) => value == null || (isRecord(value) && ['free', 'paid', 'unknown'].includes(String(value.kind)) && optionalText(value.currency) && ['amount', 'minimum_amount'].every(key => value[key] == null || typeof value[key] === 'number'));
function usableDirectory(value: unknown): value is Directory {
  if (!isRecord(value) || !Array.isArray(value.events) || !optionalText(value.generated_at) || !optionalText(value.listings_updated_at)) return false;
  const ids = new Set<string>();
  return value.events.every(event => {
    if (!isRecord(event) || typeof event.id !== 'string' || !event.id || ids.has(event.id) || typeof event.name !== 'string' || !event.name.trim()) return false;
    ids.add(event.id);
    return ['upcoming', 'past', 'finished', 'unconfirmed', 'watchlist', 'archived'].includes(String(event.section)) &&
      (event.taxonomy == null || validTaxonomy(event.taxonomy)) && optionalText(event.source_credit) && (event.contributors == null || textArray(event.contributors)) &&
      (event.venue == null || (isRecord(event.venue) && typeof event.venue.name === 'string' && optionalText(event.venue.city))) &&
      ['organizer', 'region', 'format', 'status', 'registration_status', 'eligibility', 'summary', 'description', 'posted_at', 'first_seen', 'announcement_url', 'organizer_event_url', 'registration_url', 'image_url', 'image_source_url', 'retention_expires_at'].every(key => optionalText(event[key])) &&
      ['start', 'end', 'competition_date', 'parent_event_start', 'parent_event_end', 'deadline', 'submission_deadline', 'registration_opens'].every(key => usableMoment(event[key])) &&
      textArray(event.notices) && ['topics', 'attendance_options'].every(key => event[key] == null || textArray(event[key])) &&
      Array.isArray(event.announcements) && event.announcements.every(ann => isRecord(ann) && typeof ann.url === 'string' && optionalText(ann.kind) && ['full', 'search_only'].includes(String(ann.access))) &&
      (event.review == null || (isRecord(event.review) && (event.review.reasons == null ? !event.review.required : textArray(event.review.reasons)))) &&
      (event.field_evidence == null || (isRecord(event.field_evidence) && Object.values(event.field_evidence).every(proof => isRecord(proof) && typeof proof.url === 'string' && typeof proof.quote === 'string'))) &&
      usablePrice(event.price) && (event.ticket_options == null || (Array.isArray(event.ticket_options) && event.ticket_options.every(ticket => isRecord(ticket) && ['name', 'eligibility', 'attendance', 'registration_state', 'access'].every(key => optionalText(ticket[key])) && usablePrice(ticket.price) && usableMoment(ticket.deadline))));
  });
}
function readSavedBoard(): Directory | null {
  try {
    const saved: unknown = JSON.parse(sessionStorage.getItem(savedBoardKey) || 'null');
    sessionStorage.removeItem('communit:board:v1');
    if (!isRecord(saved) || saved.version !== 2 || !usableDirectory(saved.data)) return null;
    const current = publicBoard({...saved.data, events: saved.data.events.map(event => ({...event, contributors: []}))});
    if (current !== saved.data) saveBoard(current);
    return current;
  } catch { return null; }
}
function saveBoard(data: Directory) {
  // Persist only the public board, never collection tokens or other API metadata.
  try { sessionStorage.setItem(savedBoardKey, JSON.stringify({version: 2, data: {events: data.events.map(event => ({...event, contributors: []})), generated_at: data.generated_at, listings_updated_at: data.listings_updated_at}})); }
  catch { /* Storage may be blocked or full; the live board still works. */ }
}

function OpeningTicket({error, retry}: {error: string; retry: () => void}) {
  return <div className="opening-space"><section className="opening-ticket" aria-labelledby="opening-title" data-failed={!!error}>
    <span className="opening-stamp">CommunIT</span>
    <h2 id="opening-title">{error ? 'Couldn’t open the board' : 'Opening the board'}</h2>
    <p>{error ? 'Couldn’t load event listings. Please try again.' : 'Loading event listings…'}</p>
    {error && <button className="button primary" onClick={retry}>Retry</button>}
  </section></div>;
}

type RequestState = 'pending' | 'success' | 'error' | 'idle';
function RefreshSlip({state, retry}: {state: RequestState; retry: () => void}) {
  const [leaving, setLeaving] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [focused, setFocused] = useState(false);
  useEffect(() => {
    setLeaving(false); setHidden(false);
    if (state !== 'success' || focused) return;
    const fade = setTimeout(() => setLeaving(true), 1400);
    const hide = setTimeout(() => setHidden(true), 1700);
    return () => { clearTimeout(fade); clearTimeout(hide); };
  }, [state, focused]);
  if (state === 'idle') return null;
  return <div className="refresh-slip" data-state={state} data-leaving={leaving} hidden={hidden && state === 'success'}
    onFocusCapture={() => setFocused(true)} onBlurCapture={e => { if (!e.currentTarget.contains(e.relatedTarget)) setFocused(false); }}>
    {state === 'pending' ? <span className="refresh-stack" aria-hidden="true"><i/><i/><i/></span> : <span className="refresh-seal" aria-hidden="true">{state === 'success' ? '✓' : '!'}</span>}
    <span>{state === 'pending' ? 'Checking listings…' : state === 'success' ? 'Board up to date' : 'Couldn’t refresh · Showing saved listings'}</span>
    {(state === 'error' || focused) && <button className="text-button" aria-disabled={state === 'pending'}
      onClick={() => { if (state === 'error') retry(); else if (state === 'success') setHidden(true); }}>
      {state === 'success' ? 'Dismiss' : 'Retry'}
    </button>}
  </div>;
}

function Icon({ name, size = 18 }: { name: string; size?: number }) {
  const paths: Record<string, ReactNode> = {
    flag: <><path d="M5 21V4"/><path d="M5 4c5-4 9 4 14 0v11c-5 4-9-4-14 0"/></>,
    search: <><circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 4.5 4.5"/></>,
    chevron: <path d="m6 9 6 6 6-6"/>,
    clock: <><circle cx="12" cy="12" r="8.5"/><path d="M12 7v5l3 2"/></>,
    pin: <><path d="M19 10c0 5-7 11-7 11S5 15 5 10a7 7 0 1 1 14 0Z"/><circle cx="12" cy="10" r="2.5"/></>,
    users: <><circle cx="9" cy="8" r="3"/><path d="M3 20v-2a6 6 0 0 1 12 0v2m2-15a3 3 0 0 1 0 6m4 9v-2a6 6 0 0 0-3-5"/></>,
    globe: <><circle cx="12" cy="12" r="9"/><ellipse cx="12" cy="12" rx="4" ry="9"/><path d="M3 12h18"/></>,
    refresh: <><path d="M20 7v5h-5M4 17v-5h5"/><path d="M6.1 6.1A8 8 0 0 1 20 12M4 12a8 8 0 0 0 13.9 5.9"/></>,
    info: <><circle cx="12" cy="12" r="9"/><path d="M12 11v6m0-10h.01"/></>,
    link: <><path d="m10 13 4-4m-5 7-2 2a4 4 0 0 1-6-6l4-4a4 4 0 0 1 6 0m2 0 2-2a4 4 0 0 1 6 6l-4 4a4 4 0 0 1-6 0"/></>,
    share: <><path d="M12 16V3m-4 4 4-4 4 4M7 11H4v10h16V11h-3"/></>,
    calendar: <><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M7 3v4m10-4v4M3 11h18m-9 3v4m-2-2h4"/></>,
    ticket: <><path d="M3 7h18v4a2 2 0 0 0 0 4v4H3v-4a2 2 0 0 0 0-4V7Z"/><path d="M15 7v2m0 3v2m0 3v2"/></>,
  };
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{paths[name] || paths.info}</svg>;
}
const sections = ['upcoming', 'finished'] as const;
type Section = typeof sections[number];
const sectionLabels = { upcoming: 'Upcoming', finished: 'Past' };
function inSection(event: Competition, section: Section) {
  return section === 'finished' ? ['past', 'finished'].includes(event.section) : event.section === section;
}
const states: Record<string, string> = { date_conflict: 'Conflicting dates', scheduled: 'Upcoming', live: 'Live now', finished: 'Finished', cancelled: 'Cancelled', postponed: 'Postponed', schedule_tba: 'Schedule TBA', end_unconfirmed: 'End unconfirmed', past_date: 'Past date · completion unconfirmed', undated_lead: 'Undated search lead' };
const formats: Record<string, string> = { online: 'Online', in_person: 'In person', hybrid: 'Hybrid', unknown: 'Format unconfirmed' };
const topics: Record<string, string> = { cybersecurity: 'Cybersecurity', ai_data: 'AI & Data', cloud: 'Cloud', devops: 'DevOps', software_development: 'Software Development', networking_systems: 'Networking & Systems', community: 'Community', general_it: 'General IT' };
const registrations: Record<string, string> = { open: 'Registration open', approval_required: 'Approval required', waitlisted: 'Waitlisted', closed: 'Registration closed', not_yet_open: 'Not open yet', unknown: 'Registration unconfirmed' };

function Link({ href, children, className = '', analyticsId }: { href?: string | null; children: ReactNode; className?: string; analyticsId?: string }) {
  let safe: URL | null = null;
  try { const url = new URL(href || ''); if (['https:', 'http:'].includes(url.protocol)) safe = url; } catch { /* unsupported link */ }
  return safe ? <a href={safe.href} target="_blank" rel="noopener noreferrer" className={className} data-analytics-event={analyticsId ? 'registration_click' : undefined} data-analytics-id={analyticsId}>{children}<span className="sr-only"> (opens in a new tab)</span></a> : <span className={className}>{children} · unavailable</span>;
}
function recorded(value: string | null, time = false): string {
  if (!value) return 'Unknown';
  const dateOnly = /^\d{4}-\d{2}-\d{2}$/.test(value);
  if (!dateOnly && !/(Z|[+-]\d{2}:?\d{2})$/i.test(value)) return value;
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return value;
  const showTime = time && !dateOnly;
  return (showTime ? recordedTimeFormat : recordedDateFormat).format(d) + (showTime ? ' PHT' : '');
}
function moment(value: Moment | null, fallback = 'Not announced') {
  return value ? value.precision === 'datetime' && value.timezone && value.value ? recorded(value.value, true) : value.raw : fallback;
}
// Omit absent display facts without changing the saved evidence or inferring values.
function detailText(value?: string | null): string | null {
  const text = value?.trim();
  return !text || /^(unknown|unspecified|n\/?a|none|null|tbd|tba|[-–—]|(?:not |un)(?:confirmed|announced|specified|available)|(?:organizer|format|eligibility|description) (?:unknown|unconfirmed|not announced))[.!]?$/i.test(text) ? null : text;
}
function eligibilityText(value?: string | null) {
  const text = detailText(value);
  if (!text || /^(Public ticket options are listed; check their current availability\.|Standard public tickets are available; organizer approval required\.|Public student eligibility is unconfirmed\.|Eligibility not announced\.)/i.test(text)) return null;
  return text;
}
function knownMoment(value?: Moment | null): string | null {
  return value ? detailText(moment(value)) : null;
}
function priceLabel(price?: Price) {
  if (price?.kind === 'free') return 'Free';
  if (price?.kind !== 'paid') return null;
  if (price.amount === 0) return 'Free';
  if (typeof price.minimum_amount === 'number' && price.currency) return `From ${price.currency} ${price.minimum_amount.toLocaleString('en-PH')}`;
  return typeof price.amount === 'number' && price.currency ? `${price.currency} ${price.amount.toLocaleString('en-PH')}` : 'Paid · amount not announced';
}
function communityRegistration(state: string) {
  return state === 'approval_required' ? 'Applications open · approval required' : state !== 'unknown' ? registrations[state] || null : null;
}

// Calendar labels never add a time to date-only evidence. Datetimes must have
// an explicit zone before converting their calendar day to Asia/Manila.
function calendarDay(value?: Moment | null): string | null {
  if (!value?.value) return null;
  if (value.precision === 'date' && /^\d{4}-\d{2}-\d{2}$/.test(value.value)) {
    const parsed = new Date(value.value);
    return !Number.isNaN(parsed.getTime()) && parsed.toISOString().slice(0,10) === value.value ? value.value : null;
  }
  if (value.precision !== 'datetime' || !value.timezone || !/(Z|[+-]\d{2}:?\d{2})$/i.test(value.value)) return null;
  const date = new Date(value.value);
  if (Number.isNaN(date.getTime())) return null;
  const parts = calendarPartsFormat.formatToParts(date);
  const part = (type: string) => parts.find(p => p.type === type)?.value;
  return `${part('year')}-${part('month')}-${part('day')}`;
}
function eventDay(event: Competition): string | null {
  return event.status === 'date_conflict' || event.date_conflicts?.length ? null : calendarDay(event.start) || calendarDay(event.competition_date);
}
function eventStartTime(event: Competition): number | null {
  const start = calendarDay(event.start) ? event.start : event.competition_date;
  return start?.precision === 'datetime' && calendarDay(start) ? Date.parse(start.value!) : null;
}
function eventExpiry(event: Competition): number | null {
  if (event.date_conflicts?.length || event.status === 'date_conflict' || event.lifecycle === 'postponed') return null;
  const saved = event.retention_expires_at;
  const savedExpiry = saved && /(Z|[+-]\d{2}:?\d{2})$/i.test(saved) && !Number.isNaN(Date.parse(saved)) ? Date.parse(saved) : null;
  // Older cached responses may still carry the previous seven-day deadline.
  const bounded = (expiry: number | null) => savedExpiry === null ? expiry : expiry === null ? savedExpiry : Math.min(savedExpiry, expiry);
  const endDay = calendarDay(event.end), startDay = calendarDay(event.start || event.competition_date);
  if (!event.end) return bounded(startDay ? Date.parse(`${startDay}T00:00:00+08:00`) + 3 * 86400000 : null);
  if (!endDay || startDay && endDay < startDay) return bounded(null);
  if (event.end?.precision === 'datetime') {
    const end = Date.parse(event.end.value!);
    if (event.start?.precision === 'datetime' && end < Date.parse(event.start.value!)) return bounded(null);
    return bounded(end + 2 * 86400000);
  }
  return bounded(Date.parse(`${endDay}T00:00:00+08:00`) + 3 * 86400000);
}
function publicBoard(data: Directory, now = Date.now()): Directory {
  const events = data.events.filter(event => {
    const expiry = eventExpiry(event);
    return event.geography !== 'international_online' &&
      ['upcoming', 'past', 'finished'].includes(event.section) && !!eventDay(event) &&
      event.status !== 'postponed' && event.lifecycle !== 'postponed' && (expiry === null || now < expiry);
  });
  if (events.length === data.events.length) return data;
  const verified = events.map(event => event.verification?.last_event_page_checked_at)
    .filter((value): value is string => !!value && /(Z|[+-]\d{2}:?\d{2})$/i.test(value) && !Number.isNaN(Date.parse(value)));
  return {...data, events, listings_updated_at: verified.sort((a,b)=>Date.parse(b)-Date.parse(a))[0] || null};
}
function ongoingLabel(event: Competition): string | null {
  if (event.status !== 'live') return null;
  const endDay = calendarDay(event.end), startDay = calendarDay(event.start);
  // Use the saved event end, never a registration/submission cutoff. Keep
  // date-only precision and omit malformed, ambiguous or reversed endpoints.
  if (!endDay || Number.isNaN(Date.parse(endDay)) || new Date(endDay).toISOString().slice(0,10) !== endDay) return 'Ongoing';
  const reversed = startDay && (endDay < startDay || (event.start?.precision === 'datetime' && event.end?.precision === 'datetime' && new Date(event.end.value!).getTime() < new Date(event.start.value!).getTime()));
  return reversed ? 'Ongoing' : `Ongoing · Ends ${recorded(event.end!.value, event.end!.precision === 'datetime')}`;
}
function DayGroups({events, geography, selectedId, onSelect}: {events: Competition[]; geography: string; selectedId?: string; onSelect: (id: string) => void}) {
  // Input is already filtered and stably sorted by eventDay. Never group by a cutoff.
  const groups = new Map<string | null, Competition[]>();
  for (const event of events) {
    const day = eventDay(event);
    const group = groups.get(day);
    if (group) group.push(event);
    else groups.set(day, [event]);
  }
  return <>{Array.from(groups, ([day, listings]) => {
    const id = `${geography}-day-${day || 'unconfirmed'}`;
    const label = day && legacyDayFormat.format(new Date(`${day}T00:00:00+08:00`));
    return <section className="event-day-group" key={day || 'unconfirmed'} aria-labelledby={id}>
      <h4 className="event-day-heading" id={id}>{day ? <time dateTime={day}>{label}</time> : 'Date to confirm'}</h4>
      <div className="event-grid">{listings.map(event => <EventCard event={event} key={event.id} selected={selectedId === event.id} onSelect={onSelect}/>)}</div>
    </section>;
  })}</>;
}
function clockTime(value?: Moment | null): string | null {
  if (value?.precision !== 'datetime' || !calendarDay(value)) return null;
  return clockFormat.format(new Date(value.value!));
}
function scheduleLabel(start?: Moment | null, end?: Moment | null): string | null {
  const endpoint = (value?: Moment | null) => {
    const day = calendarDay(value), time = clockTime(value);
    return day ? `${recorded(day)}${time ? ` · ${time} PHT` : ''}` : knownMoment(value);
  };
  const from = endpoint(start), to = endpoint(end);
  if (!from) return to ? `Ends ${to}` : null;
  if (!to) return from;
  const day = calendarDay(start), endDay = calendarDay(end);
  if (day && day === endDay) {
    const first = clockTime(start), last = clockTime(end);
    if (first && last) {
      const samePeriod = first.slice(-2) === last.slice(-2);
      return `${recorded(day)} · ${samePeriod ? first.slice(0, -3) : first}–${last} PHT`;
    }
    // A date-only start never acquires an invented time from the end.
    return `${recorded(day)}${first ? ` · ${first} PHT` : last ? ` · ends ${last} PHT` : ''}`;
  }
  return `${from} – ${to}`;
}
function locationLabel(event: Competition, includeAttendance = true): string | null {
  const attendanceKey = (text: string) => /^(onsite|on[- ]site|in[-_ ]person)$/i.test(text) ? 'in_person' : /^(online|virtual)$/i.test(text) ? 'online' : /^hybrid$/i.test(text) ? 'hybrid' : text.toLowerCase();
  const parts = [eventVenue(event)?.city || detailText(event.region), event.format === 'unknown' ? null : formats[event.format], ...(event.attendance_options || []).flatMap(option => option.split(/\s+[·/]\s+/)).map(detailText)].filter((part): part is string => !!part);
  const seen = new Set<string>();
  if (event.format === 'hybrid') { seen.add('online'); seen.add('in_person'); }
  const locationParts = includeAttendance ? parts : parts.filter(part => !['in_person', 'online', 'hybrid'].includes(attendanceKey(part))).map(part => part.replace(/^(?:onsite|on[- ]site|in[- ]person|online|virtual|hybrid)\s*[—–:]\s*/i, ''));
  return locationParts.filter(part => { const key = attendanceKey(part); if (seen.has(key)) return false; seen.add(key); return true; }).map(part => ({in_person:'In person', online:'Online', hybrid:'Hybrid'}[attendanceKey(part)] || part)).join(' · ') || null;
}
function attendanceLabel(event: Competition): string | null {
  if (event.format !== 'unknown' && formats[event.format]) return formats[event.format];
  const labels = (event.attendance_options || []).flatMap(option => option.split(/\s+[·/]\s+/)).map(option => {
    const mode = option.split(/\s*[—–:]\s*/)[0].trim();
    return /^(onsite|on[- ]site|in[-_ ]person)$/i.test(mode) ? 'In person' : /^(online|virtual)$/i.test(mode) ? 'Online' : /^hybrid$/i.test(mode) ? 'Hybrid' : null;
  }).filter(label => label !== null);
  return [...new Set(labels)].join(' · ') || null;
}
function safeEventUrl(value?: string | null): string | null {
  try {
    const url = new URL(value || '');
    return ['https:', 'http:'].includes(url.protocol) && !url.username && !url.password ? url.href : null;
  } catch { return null; }
}
function originalEventUrl(event: Competition): string | null {
  return safeEventUrl(event.organizer_event_url) || safeEventUrl(event.announcement_url);
}
function sameEventPage(first?: string | null, second?: string | null): boolean {
  const key = (value?: string | null) => {
    const safe = safeEventUrl(value);
    if (!safe) return null;
    const url = new URL(safe);
    const host = url.hostname.replace(/^www\./, '').replace(/^lu\.ma$/, 'luma.com');
    const meetupId = host === 'meetup.com' && url.pathname.match(/\/events\/(\d+)(?:\/|$)/)?.[1];
    if (meetupId) return `meetup.com/events/${meetupId}`;
    // Remove only tracking parameters; functional query parameters can identify another event.
    for (const key of [...url.searchParams.keys()]) if (/^(utm_|fbclid$|gclid$)/i.test(key)) url.searchParams.delete(key);
    url.searchParams.sort();
    return `${host}${url.port ? ':' + url.port : ''}${url.pathname.replace(/\/$/, '')}${url.search}`;
  };
  const a = key(first), b = key(second);
  return !!a && a === b;
}
function confirmedProof(event: Competition, field: string) {
  const proof = event.field_evidence?.[field];
  return proof && event.announcements.some(announcement => announcement.access === 'full' && sameEventPage(announcement.url, proof.url)) ? proof : null;
}
function confirmedReschedule(event: Competition): boolean {
  const proof = confirmedProof(event, 'lifecycle');
  return event.lifecycle === 'scheduled' && !!proof && !!eventDay(event) && /\brescheduled\b/i.test(proof.quote) && !/\b(if|unless|not|never|may|might|could|whether)\b/i.test(proof.quote) && event.announcements.some(announcement => announcement.access === 'full' && announcement.kind === 'reschedule' && sameEventPage(announcement.url, proof.url));
}
function eventVenue(event: Competition): {city: string | null; detail: string; address: string | null} | null {
  if (!['in_person', 'hybrid'].includes(event.format)) return null;
  const venueProof = confirmedProof(event, 'venue');
  const namedVenue = detailText(event.venue?.name);
  const venueCity = detailText(event.venue?.city);
  if (namedVenue && venueProof && sameEventPage(venueProof.url, originalEventUrl(event)) &&
      venueProof.quote.includes(namedVenue) && (!venueCity || venueProof.quote.includes(venueCity))) {
    return {city: venueCity || null, detail: [namedVenue, venueCity].filter(Boolean).join(' · '), address: null};
  }
  // Read only the CURRENT Event location retained by opportunity_pages.py.
  // Never mine descriptions, organizer addresses or older announcement revisions.
  const proof = confirmedProof(event, 'format');
  if (!proof || !sameEventPage(proof.url, originalEventUrl(event))) return null;
  const match = proof.quote.match(/^Schema\.org eventAttendanceMode=[^;]+; location=(.+)$/s);
  if (!match) return null;
  let locations: unknown;
  try { locations = JSON.parse(match[1]); } catch { return null; } // truncated evidence stays broad
  const object = (value: unknown): Record<string, unknown> | null => value && typeof value === 'object' && !Array.isArray(value) ? value as Record<string, unknown> : null;
  const text = (value: unknown) => typeof value === 'string' ? detailText(value)?.replace(/\s+([,.;])/g, '$1') || null : null;
  const places = (Array.isArray(locations) ? locations : [locations]).map(object).filter(place => place?.['@type'] === 'Place');
  const venues = places.map(place => {
    const address = object(place!.address);
    const city = text(address?.addressLocality);
    const name = text(place!.name);
    const street = text(address?.streetAddress) || text(place!.address);
    // Split only at the explicitly supplied locality; retain earlier address parts.
    // The final prefix is displayed verbatim, never geocoded or guessed as a city.
    const parts = street?.split(',').map(part => part.trim()).filter(Boolean) || [];
    const cityIndex = city ? parts.findIndex(part => part.toLowerCase() === city.toLowerCase()) : -1;
    const prefix = cityIndex >= 0 ? parts.slice(0, cityIndex) : [];
    const area = prefix.length > 1 ? prefix.pop() : null;
    const locality = [area, city].filter(Boolean).join(', ');
    const detail = [name, locality].filter(Boolean).join(' · ') || street;
    const remaining = cityIndex >= 0 ? prefix.join(', ') : street;
    return detail ? {city, detail, address: remaining && remaining !== detail ? remaining : null} : null;
  }).filter((venue): venue is {city: string | null; detail: string; address: string | null} => !!venue);
  const unique = (values: (string | null)[]) => [...new Set(values.filter((value): value is string => !!value))].join(' / ') || null;
  return venues.length ? {city: unique(venues.map(venue => venue.city)), detail: unique(venues.map(venue => venue.detail))!, address: unique(venues.map(venue => venue.address))} : null;
}
function EventDate({ event }: { event: Competition }) {
  const day = eventDay(event);
  if (!day) return <span className="event-date date-unconfirmed"><Icon name="clock" size={19}/><span>{event.status === 'finished' ? 'Finished · dates unconfirmed' : 'Date unconfirmed'}</span></span>;
  const month = monthFormat.format(new Date(day));
  return <time className="event-date" dateTime={day} aria-label={`${!event.start && !event.competition_date && event.parent_event_start ? 'Parent event date' : 'Starts'} ${recorded(day)} (Asia/Manila)`}>
    {!event.start && !event.competition_date && event.parent_event_start && <span className="date-context">Event date</span>}<span className="date-month">{month}</span><strong className="date-day">{Number(day.slice(8,10))}</strong><span className="date-year">{day.slice(0,4)}</span>
  </time>;
}
const coverIcons: Record<string, string> = {
 cloud:'M22 38h24a9 9 0 0 0 0-18 13 13 0 0 0-25-1 10 10 0 0 0 1 19z',
 ai_data:'M12 37h6V25h-6zm13 0h6V17h-6zm13 0h6V8h-6z',
 cybersecurity:'M30 6 47 13v12q0 13-17 21Q13 38 13 25V13z M23 25l5 5 10-12',
 networking_systems:'M25 7h10v9H25zM8 35h11v9H8zm33 0h11v9H41zM30 16v9H14v10m16-10h16v10',
 software_development:'m20 15-12 11 12 11m19-22 12 11-12 11m-4-29-9 37',
 devops:'M29 26c-8-18-22-14-22-2 0 13 14 19 23 2s23-15 23-2c0 14-15 19-24 2z',
 community:'M12 20a6 6 0 1 0 12 0 6 6 0 1 0-12 0m24 0a6 6 0 1 0 12 0 6 6 0 1 0-12 0M6 40q10-18 24 0m0 0q12-18 24 0',
 general_it:'M9 10h42v26H9zM30 36v7m-10 0h20',
};
function EventCover({event, large=false, art, placeholder}: {event: Competition; large?: boolean; art?: ReactNode; placeholder?: ReactNode}) {
 const [failedUrl, setFailedUrl] = useState<string | null>(null);
 const imageUrl = safeEventUrl(event.image_url);
 const artwork = imageUrl && imageUrl !== failedUrl;
 const topic = event.topics?.find(value => value in topics) || 'general_it';
 const day = eventDay(event);
 const label = day ? shortDateFormat.format(new Date(day)) : 'Date TBA';
 const content = artwork ? <img src={imageUrl} alt={large ? `${event.name} event artwork` : ''} loading="lazy" referrerPolicy="no-referrer" onError={() => setFailedUrl(imageUrl)}/> : placeholder ?? <>{art || <TopicArt/>}<span className="cover-caption"><svg viewBox="0 0 60 52" aria-hidden="true"><path d={coverIcons[topic]}/></svg><span className="cover-date">{label}</span>{large && <strong>{topics[topic]}</strong>}</span></>;
 const className = `cover ${large ? 'cover-large' : 'cover-thumb'} ${artwork ? 'artwork' : 'generated'}`;
 const href = originalEventUrl(event) || safeEventUrl(event.image_source_url);
 return large && href ? <a className={className} data-topic={topic} href={href} target="_blank" rel="noopener noreferrer" aria-label={`View ${event.name} on the organizer’s page (opens in a new tab)`}>{content}</a> : <div className={className} data-topic={topic} aria-hidden="true">{content}</div>;
}
function EventCard({ event, selected, onSelect }: { event: Competition; selected: boolean; onSelect: (id: string) => void }) {
  const supportedTopics = [...new Set(event.topics || [])].filter(topic => topic in topics);
  const location = locationLabel(event);
  const badge = event.review?.required ? 'Flagged for review' : event.notices.length ? 'Notes to check' : priceLabel(event.price) || communityRegistration(event.registration_status);
  return <article className={`event-card event-${event.status}${selected ? ' is-selected' : ''}`}>
    <div className="event-preview"><EventDate event={event}/><div className="event-overview">
      <h3><button className="notice-select" id={`notice-${event.id}`} aria-pressed={selected} aria-controls="pinned-paper" onClick={() => onSelect(event.id)}>{event.name}</button></h3>
      {detailText(event.organizer) && <p className="organizer" title={event.organizer}>{event.organizer}</p>}
      <div className="event-metadata">
        {location && <span className="event-location" title={location}><Icon name={event.format === 'online' ? 'globe' : 'pin'} size={13}/><span>{location}</span></span>}
        {supportedTopics[0] && <span className="topic-tag" data-topic={supportedTopics[0]} title={supportedTopics.map(topic => topics[topic]).join(' · ')}>{topics[supportedTopics[0]]}</span>}
        {badge && <span className="badge" title={badge}>{badge}</span>}
      </div>
    </div></div>
    <EventCover event={event}/>
  </article>;
}

function FoundNote({event, children, compact = false}: {event: Competition; children?: ReactNode; compact?: boolean}) {
  const excerpt = detailText(event.summary) || detailText(event.description);
  const start = event.start || event.competition_date;
  const venue = eventVenue(event);
  const missing = [
    (!calendarDay(start) || event.status === 'date_conflict') && 'confirmed event date',
    (!clockTime(start) || event.status === 'date_conflict') && 'time',
    ['in_person', 'hybrid'].includes(event.format) && (!venue || (venue.detail === venue.city && !venue.address)) && 'exact venue',
    !attendanceLabel(event) && 'attendance format',
    !priceLabel(event.price) && 'cost',
    !communityRegistration(event.registration_status) && 'signup status',
  ].filter(Boolean);
  return <section className="found-note" aria-labelledby="found-note-title">
    <div className="note-heading"><h3 id="found-note-title">What we found</h3>{missing.length > 0 && <span className="incomplete">Incomplete</span>}</div>
    {children}
    {!compact && excerpt && <p className="excerpt">{eventExcerpt(excerpt)}</p>}
    <p className="missing-fields"><strong>Missing:</strong> {missing.length ? missing.join(', ') : 'None of the tracked fields.'}<span><b>About our data</b> · Based on the saved details; the organizer may have more information.</span></p>
  </section>;
}

function eventLink(id: string) {
  const url = new URL('/', window.location.origin);
  url.searchParams.set('event', id);
  return url.href;
}

function linkedEventId() {
  return new URLSearchParams(window.location.search).get('event');
}

function writeEventLocation(id: string | null, state: Record<string, unknown>, push = false) {
  const url = new URL(window.location.href);
  // Event links take precedence over combined auxiliary-page queries.
  if (['sources', 'submit-event', 'program'].includes(url.searchParams.get('view') || '')) url.searchParams.delete('view');
  url.searchParams.delete('program');
  if (id === null) url.searchParams.delete('event');
  else url.searchParams.set('event', id);
  url.hash = '';
  if (push) window.history.pushState(state, '', url);
  else window.history.replaceState(state, '', url);
}

function EventSharing({event}: {event: Competition}) {
  const [feedback, setFeedback] = useState<'pending' | 'copied' | 'manual' | null>(null);
  const pending = useRef(false);
  const url = eventLink(event.id);
  async function share() {
    if (pending.current) return;
    pending.current = true;
    setFeedback('pending');
    try {
      if (typeof navigator.share === 'function') {
        try {
          await navigator.share({title: event.name, url});
          setFeedback(null);
          return;
        } catch (error) {
          if (isRecord(error) && error.name === 'AbortError') {
            setFeedback(null);
            return;
          }
        }
      }
      if (typeof navigator.clipboard?.writeText !== 'function') {
        setFeedback('manual');
        return;
      }
      await navigator.clipboard.writeText(url);
      setFeedback('copied');
    } catch {
      setFeedback('manual');
    } finally {
      pending.current = false;
    }
  }
  return <div className="event-sharing">
    <button type="button" className="button secondary event-share event-share-communit" aria-label="Share"
      aria-disabled={feedback === 'pending'} aria-busy={feedback === 'pending'} onClick={() => void share()}>
      <Icon name="share" size={16}/><span>{feedback === 'copied' ? 'Link copied' : feedback === 'pending' ? 'Sharing…' : 'Share'}</span>
    </button>
    <span className="sr-only" role="status">{feedback === 'copied' ? 'CommunIT event link copied.' : feedback === 'manual' ? 'Couldn’t copy automatically. Copy the CommunIT event link below.' : ''}</span>
    {feedback === 'manual' && <div className="event-share-fallback">
      <p>Copy this link to share the event.</p>
      <label>CommunIT event link<input type="text" readOnly value={url} onFocus={event => event.currentTarget.select()}/></label>
    </div>}
  </div>;
}

function EventReadingContent({event, description, children}: {event: Competition; description: string | null; children: ReactNode}) {
  const [expanded, setExpanded] = useState(() => window.history.state?.communitEventExpanded === event.id);
  const descriptionSection = useRef<HTMLElement>(null);
  const restoreAfterCollapse = useRef(false);
  useLayoutEffect(() => {
    if (expanded || !restoreAfterCollapse.current) return;
    restoreAfterCollapse.current = false;
    const section = descriptionSection.current;
    if (!section) return;
    section.querySelector<HTMLButtonElement>('.event-description-toggle')?.focus({preventScroll: true});
    const headerBottom = document.querySelector('.warm-masthead')?.getBoundingClientRect().bottom ?? 0;
    const top = section.getBoundingClientRect().top;
    const inset = Math.max(0, headerBottom) + 16;
    if (top < inset || top >= window.innerHeight) {
      window.scrollTo({top: window.scrollY + top - inset, behavior: 'instant'});
    }
  }, [expanded]);
  const toggle = () => {
    // A native history traversal can change the URL before its visual commit.
    if (linkedEventId() !== event.id) return;
    const next = !expanded;
    window.history.replaceState({...window.history.state, communitEventExpanded: next ? event.id : null}, '');
    setExpanded(next);
  };
  return <div className="event-reading-content">
    <div className="event-detail-body">
      <section className="event-description" ref={descriptionSection} onClick={click => {
        // Native clicks exclude touch scrolling; keep selection and nested actions usable.
        if (!expanded || click.defaultPrevented || window.getSelection()?.toString()
          || (click.target instanceof Element && click.target.closest('a, button, input, select, textarea, [role="button"], [contenteditable]'))
          || linkedEventId() !== event.id) return;
        restoreAfterCollapse.current = true;
        toggle();
      }}>
        <h3>About this event</h3>
        <div id="event-description-text">{description && <EventDescription text={description} preview={!expanded}/>}</div>
        <button type="button" className="event-description-toggle" aria-expanded={expanded} aria-controls="event-description-text event-reading-evidence" onClick={toggle}>{expanded ? 'See less' : 'See more'}<Icon name="chevron" size={16}/></button>
      </section>
    </div>
    <div className="event-reading-sidebar">
      <EventUpdatesInvitation/>
      <aside id="event-reading-evidence" className="event-reading-evidence" aria-label="About this listing" hidden={!expanded}>{expanded && children}</aside>
    </div>
  </div>;
}

// The same evidence-backed detail content now lives on one pinned paper.
function EventPaper({ event, art, imagePlaceholder, readingLayout = false, relatedEvents = [], onSelectRelated, contextLabel = 'Pinned notice' }: { event: Competition; art?: ReactNode; imagePlaceholder?: ReactNode; readingLayout?: boolean; relatedEvents?: Competition[]; onSelectRelated?: (id: string) => void; contextLabel?: string | null }) {
  const taxonomy = validTaxonomy(event.taxonomy) ? event.taxonomy : null;
  const interests = [...new Set(event.topics || [])].filter(topic => topic in topics).map(topic => topics[topic]);
  const description = detailText(event.description) || detailText(event.summary);
  const organizer = detailText(event.organizer);
  const conflictingDates = event.status === 'date_conflict' || !!event.date_conflicts?.length;
  const schedule = conflictingDates ? null : scheduleLabel(event.start || event.competition_date, event.end);
  const parentSchedule = conflictingDates ? null : scheduleLabel(event.parent_event_start, event.parent_event_end);
  const location = locationLabel(event, false);
  const attendance = attendanceLabel(event);
  const eligibility = eligibilityText(event.eligibility);
  const price = priceLabel(event.price);
  const account = event.account_required === true ? 'Required to register' : event.account_required === false ? 'Not required' : null;
  const registration = communityRegistration(event.registration_status);
  const deadlines = [
    ['Registration deadline', knownMoment(event.deadline)],
    ['Submission deadline', knownMoment(event.submission_deadline)],
    ['Registration opens', knownMoment(event.registration_opens)],
  ].filter((row): row is [string, string] => !!row[1]);
  const provenance = [['Posted', detailText(event.posted_at)], ['First seen', detailText(event.first_seen)]].filter((row): row is [string, string] => !!row[1]);
  const originalUrl = originalEventUrl(event);
  const registrationUrl = safeEventUrl(event.registration_url);
  const primaryUrl = registrationUrl || originalUrl;
  const primaryLabel = registrationUrl
    ? event.registration_status === 'open' ? 'Register' : event.registration_status === 'approval_required' ? 'Apply to attend' : 'View registration page'
    : 'View organizer’s page';
  const venue = eventVenue(event);
  const status = event.status !== 'scheduled' ? states[event.status] : confirmedReschedule(event) ? 'Rescheduled' : null;
  const hasCollectedDetails = !!(taxonomy || attendance || interests.length || eligibility || price || account || registration || deadlines.length);
  if (readingLayout) {
    const chips = [...new Set([attendance, taxonomy && taxonomy.type !== 'unknown' ? opportunityTypes[taxonomy.type] : null, price, ...interests].filter((value): value is string => !!value))];
    const day = conflictingDates ? null : calendarDay(event.start || event.competition_date);
    const scheduleBreak = schedule && day && (!event.end || calendarDay(event.end) === day) ? schedule.indexOf(' · ') : -1;
    const checked = verifiedTimestamp(event.verification?.last_event_page_checked_at);
    const calendar = eventCalendar(event, eventLink(event.id), venue?.detail || location);
    const related = relatedEvents.filter(item => item.id !== event.id && item.section === 'upcoming' && item.topics?.some(topic => event.topics?.includes(topic) && topic in topics)).slice(0, 3);
    return <article className="paper event-reading" aria-labelledby="paper-title">
      <div className="event-reading-layout">
        <aside className="event-reading-poster" aria-label="Event poster"><PosterDepth key={event.id} identity={event.id}><EventCover event={event} large art={art} placeholder={imagePlaceholder}/></PosterDepth></aside>
          <section className="event-reading-essentials" aria-label="Event details at a glance">
            <header className="event-reading-heading">
              <h2 id="paper-title" tabIndex={-1}>{event.name}</h2>
              {(organizer || chips.length > 0 || (event.contributors?.length ?? 0) > 0) && <div className="event-reading-byline">
                {organizer && <p className="organizer"><span className="event-reading-organizer-mark" aria-hidden="true">{Array.from(organizer)[0]}</span><span>Organized by <strong>{organizer}</strong></span></p>}
                {event.contributors && event.contributors.length > 0 && <p className="event-contributors">{event.contributors.length === 1 ? 'Contributor' : 'Contributors'}: {event.contributors.map((name, index) => <span key={index}>{index > 0 && ", "}<bdi>{name}</bdi></span>)}</p>}
                {chips.length > 0 && <ul className="event-reading-chips" aria-label="Event categories">{chips.map(chip => <li key={chip} className={interests.includes(chip) ? 'event-reading-interest' : undefined}>{chip}</li>)}</ul>}
              </div>}
            </header>
            <dl className="event-reading-facts">
              <div className="schedule-detail"><dt>{day ? <time className="event-reading-date" dateTime={day} aria-hidden="true"><span>{monthFormat.format(new Date(`${day}T00:00:00+08:00`))}</span><strong>{Number(day.slice(8, 10))}</strong></time> : <Icon name="calendar" size={20}/>}<span className="sr-only">When</span></dt><dd><p className="event-schedule">{event.parent_event_start && <span>CTF schedule · </span>}{schedule && scheduleBreak >= 0 ? <><span>{schedule.slice(0, scheduleBreak)}</span><span className="event-reading-time"><span className="sr-only"> · </span>{schedule.slice(scheduleBreak + 3)}</span></> : schedule || 'Date and time to be confirmed'}</p>{status && <p className="paper-status">{status}</p>}{parentSchedule && <div className="parent-schedule"><p>Parent event schedule: {parentSchedule}</p><p className="detail-context">These dates do not establish the complete CTF schedule.</p></div>}</dd></div>
              <div className="location-detail"><dt><Icon name={event.format === 'online' ? 'globe' : 'pin'} size={20}/><span className="sr-only">Where</span></dt><dd><p className="paper-location">{venue?.detail || location || 'Location to be confirmed'}</p>{venue?.address && <p className="venue-address">{venue.address}</p>}<p className="detail-context">{event.geography === 'international_online' ? 'International online' : 'Philippines'}{!venue && ['in_person', 'hybrid'].includes(event.format) ? ' · Exact venue not confirmed' : ''}</p></dd></div>
              {registration && <div className="signup-detail"><dt><Icon name="users" size={20}/><span className="sr-only">Registration</span></dt><dd><p>{registration}</p></dd></div>}
            </dl>
            <div className="actions">
              {primaryUrl && <Link href={primaryUrl} className="button primary" analyticsId={event.id}><span className="organizer-link-label">{primaryLabel}</span><span aria-hidden="true">↗</span></Link>}
              <EventSharing key={`share:${event.id}`} event={event}/>
              {calendar && <button key={`calendar:${event.id}`} type="button" className="button secondary event-calendar" onClick={() => downloadCalendar(calendar, event.id)}><Icon name="calendar" size={16}/>Add to calendar</button>}
            </div>
            {(eligibility || account || deadlines.length > 0) && <dl className="event-reading-requirements">
              {eligibility && <div><dt>Who can join</dt><dd>{eligibility}</dd></div>}
              {account && <div><dt>Account</dt><dd>{account}</dd></div>}
              {deadlines.map(([label, value]) => <div className="deadline-detail" key={label}><dt>{label}</dt><dd>{value}</dd></div>)}
            </dl>}
          </section>
      </div>
      <EventReadingContent key={event.id} event={event} description={description}>
            <FoundNote event={event} compact/>
            {(event.source_credit || checked) && <div className="event-reading-source">{event.source_credit && <p>Source: {event.source_credit}</p>}{checked && <p>Event page checked <time dateTime={checked}>{recorded(checked)}</time></p>}</div>}
            <EventCorrection eventId={event.id}/>
            {provenance.length > 0 && <div className="provenance">{provenance.map(([label, value]) => <span key={label}>{label} <b>{recorded(value)}</b></span>)}</div>}
      </EventReadingContent>
      {related.length > 0 && <section className="event-reading-related" aria-labelledby="related-events-title"><h3 id="related-events-title">More events like this</h3><ul>{related.map(item => <li key={item.id}><a href={eventLink(item.id)} onClick={click => {if (onSelectRelated && click.button === 0 && !click.metaKey && !click.ctrlKey && !click.shiftKey && !click.altKey) {click.preventDefault(); onSelectRelated(item.id);}}}><EventCover event={item} placeholder={<img src="/brand/event-placeholder-painting.webp" alt="" loading="lazy"/>}/><span className="related-event-copy"><span className="related-event-date">{eventDay(item) ? recorded(eventDay(item)!) : 'Date to be confirmed'}</span><strong>{item.name}</strong><span className="related-event-organizer">{detailText(item.organizer)}</span></span><Icon name="chevron" size={18}/></a></li>)}</ul></section>}
    </article>;
  }
  return <article className="paper" aria-labelledby="paper-title">
      {contextLabel && <p className="notice-context"><svg aria-hidden="true" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round"><path d="m15 3 6 6-3 1-4 4v3l-7-7h3l4-4zM10 14l-6 6"/></svg> {contextLabel} <span>{event.geography === 'international_online' ? 'International online' : 'Philippines'}</span></p>}
      <h2 id="paper-title" tabIndex={-1}>{event.name}</h2>
      {organizer && <p className="organizer">{organizer}</p>}
      {(event.review?.required || event.notices.length > 0) && <section className="event-alerts" aria-label="Important event notes"><h3><Icon name="info" size={20}/> Important notes</h3>
        {event.review?.required && <div className="review-note"><p><Icon name="flag" size={16}/><strong>Flagged for review</strong></p>{event.review.reasons.map(reason => <p key={reason}>{reason}</p>)}<p>This listing remains visible while these details are unresolved.</p></div>}
        {event.notices.length > 0 && <div className="notices">{event.notices.map(n => <p key={n}><Icon name="info" size={16}/><span>{n}</span></p>)}</div>}
      </section>}
      <EventCover event={event} large art={art} placeholder={imagePlaceholder}/>
      <div className="notice-lead">
        <EventDate event={event}/>
        <div className="notice-lead-facts">
          {contextLabel === null && <p className="detail-geography"><Icon name="globe" size={14}/>{event.geography === 'international_online' ? 'International online' : 'Philippines'}</p>}
          {status && <p className="paper-status">{status}</p>}
          {(schedule || parentSchedule || venue || location) && <dl>
            {schedule && <div className="schedule-detail"><dt>When</dt><dd className="event-schedule">{event.parent_event_start && <span>CTF schedule · </span>}{schedule}</dd></div>}
            {parentSchedule && <div className="parent-schedule"><dt>Parent event schedule</dt><dd><p>{parentSchedule}</p><p className="detail-context">These dates do not establish the complete CTF schedule.</p></dd></div>}
            {(venue || location) && <div className="location-detail"><dt>Where</dt><dd><p className="paper-location">{venue?.detail || location}</p>{venue?.address && <p className="venue-address">{venue.address}</p>}</dd></div>}
          </dl>}
        </div>
      </div>
      <div className="event-detail-body">
        <FoundNote event={event}>
        {hasCollectedDetails && <section className="collected-details" aria-labelledby="collected-details-title">
        <h3 id="collected-details-title" className="sr-only">Event facts</h3>
        <dl className="collected-grid">
          {taxonomy && taxonomy.type !== 'unknown' && <div><dt>Type</dt><dd>{opportunityTypes[taxonomy.type]}</dd></div>}
          {attendance && <div className="attendance-detail"><dt>How to attend</dt><dd>{attendance}</dd></div>}
          {interests.length > 0 && <div className={`interests-detail${interests.length > 1 ? ' fact-wide' : ''}`}><dt>Interests</dt><dd>{interests.join(' · ')}</dd></div>}
          {price && <div className="fact-extra price-detail"><dt>Price</dt><dd>{price}</dd></div>}
          {registration && <div className="signup-detail"><dt>Signup</dt><dd>{registration}</dd></div>}
          {deadlines.map(([label, value]) => <div className="deadline-detail" key={label}><dt>{label}</dt><dd>{value}</dd></div>)}
          {eligibility && <div className="fact-extra eligibility-detail"><dt>Who can join</dt><dd>{eligibility}</dd></div>}
          {account && <div className="fact-extra account-detail"><dt>Account</dt><dd>{account}</dd></div>}
        </dl>
        </section>}
        </FoundNote>
        <div className="actions">
          {primaryUrl && <Link href={primaryUrl} className="button primary" analyticsId={event.id}><span className="organizer-link-label">{primaryLabel}</span><span aria-hidden="true">↗</span></Link>}
          <EventSharing key={`share:${event.id}`} event={event}/>
        </div>
        {event.source_credit && <p className="detail-context">Source: {event.source_credit}</p>}
        <EventCorrection eventId={event.id}/>
        {description && <section className="event-description"><h4>Description</h4><EventDescription text={description}/></section>}
        {provenance.length > 0 && <div className="provenance">{provenance.map(([label, value]) => <span key={label}>{label} <b>{recorded(value)}</b></span>)}</div>}

      </div>
  </article>;
}
function BoardFilters({topic, format, onTopic, onFormat, animateSelection = false}: {topic: string; format: string; onTopic: (value: string) => void; onFormat: (value: string) => void; animateSelection?: boolean}) {
  type Filter = 'interest' | 'attendance';
  const [open, setOpen] = useState<Filter | null>(null);
  const [lastOpen, setLastOpen] = useState<Filter | null>(null);
  const root = useRef<HTMLDivElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const triggers = useRef<Partial<Record<Filter, HTMLButtonElement | null>>>({});
  const groups = {
    interest: {label: 'Browse by interest', prefix: 'Interest', all: 'All interests', value: topic, options: topics, change: onTopic},
    attendance: {label: 'How to attend', prefix: 'Attend', all: 'All attendance options', value: format, options: formats, change: onFormat},
  };
  const close = () => { if (open) triggers.current[open]?.focus({preventScroll: true}); setOpen(null); };
  useLayoutEffect(() => {
    if (open && animateSelection) setLastOpen(open);
    if (open) panel.current?.querySelector<HTMLButtonElement>('[aria-pressed="true"]')?.focus({preventScroll: true});
  }, [open, animateSelection]);
  useEffect(() => {
    if (!open) return;
    const dismiss = (event: Event) => { if (event.target instanceof Node && !root.current?.contains(event.target)) setOpen(null); };
    document.addEventListener('pointerdown', dismiss);
    document.addEventListener('focusin', dismiss);
    return () => { document.removeEventListener('pointerdown', dismiss); document.removeEventListener('focusin', dismiss); };
  }, [open]);
  // Retain only the last panel for its discrete display/opacity exit. It becomes
  // inert and leaves the accessibility tree immediately; filtering never waits.
  const rendered = open || (animateSelection ? lastOpen : null);
  const group = rendered ? groups[rendered] : null;
  return <div className="filters" ref={root} onKeyDown={event => {
    if (event.key === 'Escape' && open) { event.preventDefault(); event.stopPropagation(); close(); }
  }}>
    {(Object.keys(groups) as Filter[]).map(key => {
      const item = groups[key];
      const text = item.value ? `${item.prefix} · ${item.options[item.value]}` : item.label;
      return <button type="button" key={key} ref={element => { triggers.current[key] = element; }}
        className={`filter-trigger${item.value ? ' is-active' : ''}`} aria-label={item.value ? `${item.label}: ${text}` : item.label}
        aria-expanded={open === key} aria-controls={`filter-${key}-panel`} title={text}
        onClick={() => setOpen(current => current === key ? null : key)}
        onKeyDown={event => { if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
          event.preventDefault();
          if (open === key) panel.current?.querySelector<HTMLButtonElement>('[aria-pressed="true"]')?.focus({preventScroll: true});
          else setOpen(key);
        } }}>
        <span key={animateSelection ? text : key} className={animateSelection ? 'filter-selection-label' : undefined}>{text}</span><Icon name="chevron" size={16}/>
      </button>;
    })}
    {rendered && group && <div key={rendered} id={`filter-${rendered}-panel`} ref={panel} className={`filter-panel filter-panel-${rendered}`} hidden={!open} inert={!open} aria-hidden={!open} role="group" aria-labelledby={`filter-${rendered}-heading`}
      onKeyDown={event => {
        const buttons = Array.from(panel.current?.querySelectorAll<HTMLButtonElement>('.filter-chip') || []);
        const index = buttons.indexOf(event.target as HTMLButtonElement);
        if (index < 0) return;
        const next = event.key === 'Home' ? 0 : event.key === 'End' ? buttons.length - 1
          : ['ArrowRight', 'ArrowDown'].includes(event.key) ? (index + 1) % buttons.length
          : ['ArrowLeft', 'ArrowUp'].includes(event.key) ? (index + buttons.length - 1) % buttons.length : null;
        if (next !== null) { event.preventDefault(); buttons[next]?.focus(); }
      }}>
      <h2 id={`filter-${rendered}-heading`}>{group.label}</h2>
      <div className="filter-chips">{[['', group.all], ...Object.entries(group.options)].map(([value, label]) =>
        <button type="button" className="filter-chip" key={value} aria-pressed={group.value === value}
          onClick={() => { group.change(value); close(); }}>
          {group.value === value && <span aria-hidden="true">✓ </span>}{label}
        </button>
      )}</div>
    </div>}
    <span className="sr-only" role="status" aria-live="polite" aria-atomic="true">{topic ? `Interest: ${topics[topic]}.` : 'All interests.'} {format ? `Attendance: ${formats[format]}.` : 'All attendance options.'}</span>
  </div>;
}

function verifiedTimestamp(value?: string | null): string | null {
  if (typeof value !== 'string') return null;
  const parts = value.match(/^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2}):(\d{2})(?:\.\d+)?(?:Z|[+-]\d{2}:\d{2})$/i);
  if (!parts || !Number.isFinite(Date.parse(value))) return null;
  const [, year, month, day, hour, minute, second] = parts.map(Number);
  const lastDay = new Date(Date.UTC(year, month, 0)).getUTCDate();
  return month >= 1 && month <= 12 && day >= 1 && day <= lastDay && hour < 24 && minute < 60 && second < 60 ? value : null;
}

function useActivityScrollbar() {
  const [active, setActive] = useState(false);
  const idleTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const reveal = useCallback(() => {
    setActive(true);
    if (idleTimer.current) clearTimeout(idleTimer.current);
    idleTimer.current = setTimeout(() => setActive(false), 1000);
  }, []);
  useEffect(() => () => { if (idleTimer.current) clearTimeout(idleTimer.current); }, []);
  return { 'data-scrolling': active, onPointerEnter: reveal, onPointerMove: reveal, onPointerDown: reveal, onPointerUp: reveal,
    onTouchStart: reveal, onTouchMove: reveal, onKeyDown: reveal, onFocus: reveal, onWheel: reveal, onScroll: reveal };
}

function StickyTabs({children}: {children: ReactNode}) {
  const rowRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const row = rowRef.current;
    if (!row) return;
    let idleTimer: number | undefined;
    const reveal = () => row.classList.remove('scrolling-pinned');
    const onScroll = () => {
      window.clearTimeout(idleTimer);
      const bounds = row.getBoundingClientRect();
      const pinned = window.scrollY > 0 && bounds.top <= 0 && bounds.bottom > 0
        && getComputedStyle(row).position === 'sticky';
      row.classList.toggle('is-pinned', pinned);
      row.classList.toggle('scrolling-pinned', pinned);
      if (pinned) idleTimer = window.setTimeout(reveal, 450);
    };
    const onResize = () => { window.clearTimeout(idleTimer); reveal(); };
    // Capture also hears native list scrolling when the row is already pinned.
    // DOM-only feedback avoids rerendering the events on each scroll event.
    window.addEventListener('scroll', onScroll, {passive: true, capture: true});
    window.addEventListener('resize', onResize);
    return () => {
      window.removeEventListener('scroll', onScroll, true);
      window.removeEventListener('resize', onResize);
      window.clearTimeout(idleTimer);
    };
  }, []);
  return <div ref={rowRef} className="control-top" onKeyDownCapture={event => {
    // Reveal before the tab's key handler focuses another tab, including the
    // first keyboard action after a pointer selection.
    if ((event.target as HTMLElement).closest('[role="tab"]')) event.currentTarget.classList.add('keyboard-tabs');
  }} onBlurCapture={event => {
    if (!event.currentTarget.contains(event.relatedTarget as Node | null)) event.currentTarget.classList.remove('keyboard-tabs');
  }}>{children}</div>;
}

export type ExtraBoardFilter = {key: string; matches: (event: Competition) => boolean; clear: () => void};

function useBoard(immersive = false, retainFilteredSelection = false, extraFilter?: ExtraBoardFilter, fixedSection?: Section) {
  const transitionEvent = useEventTransition(immersive);
  // Synchronous hydration chooses the first rendered screen, including on Reload.
  const [data, setData] = useState<Directory | null>(readSavedBoard);
  const hasBoard = useRef(data !== null);
  const activeRequest = useRef<AbortController | null>(null);
  const [requestState, setRequestState] = useState<RequestState>('pending');
  const loading = requestState === 'pending';
  const [error, setError] = useState('');
  const [chosenSection, setSection] = useState<Section>('upcoming');
  const section = fixedSection ?? chosenSection;
  const [query, setQuery] = useState('');
  const [topic, setTopic] = useState('');
  const [format, setFormat] = useState('');
  const load = useCallback(async () => {
    activeRequest.current?.abort();
    const controller = new AbortController();
    activeRequest.current = controller;
    const refreshing = hasBoard.current;
    setRequestState('pending'); setError('');
    try {
      const response = await fetch(publicDataUrl('events'), {signal: controller.signal});
      if (!response.ok) throw new Error(`Server returned ${response.status}.`);
      const next: unknown = await response.json();
      if (!usableDirectory(next)) throw new Error('Unexpected server response.');
      if (controller.signal.aborted || activeRequest.current !== controller) return;
      const current = publicBoard(next);
      saveBoard(current);
      hasBoard.current = true;
      setData(current);
      setRequestState(refreshing ? 'success' : 'idle');
    } catch (e) {
      if (!controller.signal.aborted && activeRequest.current === controller) {
        setError(e instanceof Error ? e.message : 'Could not load listings.');
        setRequestState('error');
      }
    }
  }, []);
  useEffect(() => { void load(); return () => activeRequest.current?.abort(); }, [load]);
  useEffect(() => {
    if (snapshotCapturedAt) return;
    const refreshCredits = () => {
      setData(current => current ? {...current, events: current.events.map(event => ({...event, contributors: []}))} : current);
      void load();
    };
    window.addEventListener(contributorUpdateEvent, refreshCredits);
    return () => window.removeEventListener(contributorUpdateEvent, refreshCredits);
  }, [load]);
  useEffect(() => {
    if (!data) return;
    let timer: ReturnType<typeof setTimeout>;
    const expire = () => {
      setData(previous => {
        if (!previous) return previous;
        const current = publicBoard(previous);
        if (current !== previous) saveBoard(current);
        return current;
      });
      const future = data.events.map(eventExpiry).filter((value): value is number => value !== null && value > Date.now());
      timer = setTimeout(expire, Math.min(60000, Math.max(1, Math.min(...future) - Date.now())));
    };
    const resume = () => { clearTimeout(timer); expire(); };
    expire();
    document.addEventListener('visibilitychange', resume);
    window.addEventListener('focus', resume);
    return () => { clearTimeout(timer); document.removeEventListener('visibilitychange', resume); window.removeEventListener('focus', resume); };
  }, [data]);
  const lastUpdated = verifiedTimestamp(data?.listings_updated_at);
  // Only public browse controls affect visibility. Legacy URL/storage registration
  // values are not read or applied; signup facts remain part of each notice.
  const hasFilters = !!(query.trim() || topic || format || extraFilter);
  const clear = () => { setQuery(''); setTopic(''); setFormat(''); extraFilter?.clear(); };
  const browseable = useMemo(() => (data?.events || []).filter(e =>
    (hasFilters || !hasRestrictedAudience(e)) && (!format || e.format === format) &&
    [e.name, e.organizer, e.eligibility, e.region, e.summary, e.description].join(' ').toLowerCase().includes(query.trim().toLowerCase())
  ), [data, format, query, hasFilters]);
  const matching = useMemo(() => browseable.filter(event => (!topic || event.topics?.includes(topic)) && (!extraFilter || extraFilter.matches(event))), [browseable, topic, extraFilter]);
  const counts = Object.fromEntries(sections.map(key => [key, matching.filter(event => inSection(event, key)).length]));
  const filtered = useMemo(() => matching.filter(e => inSection(e, section)).sort((a, b) => {
    const aDay = eventDay(a), bDay = eventDay(b);
    // Unresolved dates stay last in either direction.
    if (!aDay) return bDay ? 1 : 0;
    if (!bDay) return -1;
    const dayOrder = section === 'finished' ? bDay.localeCompare(aDay) : aDay.localeCompare(bDay);
    if (dayOrder) return dayOrder;
    const aTime = eventStartTime(a), bTime = eventStartTime(b);
    if (aTime === null) return bTime === null ? 0 : 1;
    if (bTime === null) return -1;
    return aTime - bTime;
  }), [matching, section]);
  // Match the Manila calendar date shown on each card; undated cards come last.
  // Same-day starts run earliest first; missing times and equal-time ties stay stable.
  // Legacy presentations retain geography subsets; the main board uses filtered.
  const international = filtered.filter(event => event.geography === 'international_online');
  const local = filtered.filter(event => event.geography !== 'international_online');
  const [selectedId, setSelectedId] = useState<string | null>(linkedEventId);
  const [reading, setReading] = useState(() => linkedEventId() !== null);
  const readingState = useRef(reading);
  const readingId = useRef(selectedId);
  const returnRequested = useRef(false);
  useLayoutEffect(() => {
    readingState.current = reading;
    readingId.current = selectedId;
    returnRequested.current = false;
  }, [reading, selectedId]);
  useEffect(() => {
    if (!immersive || !reading) return;
    // Keep browser traversal from moving the outgoing page before its snapshot.
    // The existing controller restores the board position in the update callback.
    const previous = window.history.scrollRestoration;
    window.history.scrollRestoration = 'manual';
    return () => { window.history.scrollRestoration = previous; };
  }, [immersive, reading]);
  const paperRef = useRef<HTMLDivElement>(null);
  const scrollbar = useActivityScrollbar();
  type ReturnPosition = { y: number; id: string; focusId?: string; direct?: boolean };
  type EventPosition = { y: number; id: string; relatedId: string };
  const eventReturnPosition = useRef<EventPosition | null>(null);
  const savedReturn = window.history.state?.communitReturn;
  const returnPosition = useRef<ReturnPosition | null>(isRecord(savedReturn) && typeof savedReturn.y === 'number' && typeof savedReturn.id === 'string' ? {y: savedReturn.y, id: savedReturn.id, focusId: typeof savedReturn.focusId === 'string' ? savedReturn.focusId : undefined} : null);
  // A shared link selects from the whole public board, regardless of the tab.
  // Never substitute an unrelated first card when a linked event is missing.
  const selected = reading ? data?.events.find(event => event.id === selectedId)
    : filtered.find(event => event.id === selectedId) || (immersive ? filtered[0] : local[0] || international[0]);
  const selectEvent = useCallback((id: string) => {
    if (linkedEventId() === id) return;
    transitionEvent(() => {
      eventReturnPosition.current = null;
      setSelectedId(id);
      if (readingState.current) {
        // Each recommendation gets its own entry. Keep the original listing
        // return separate from the event and recommendation we are leaving.
        window.history.replaceState({...window.history.state,
          communitEventPosition: {id: linkedEventId(), y: window.scrollY, relatedId: id}}, '');
        writeEventLocation(id, {...window.history.state, communitEvent: true, communitEventPosition: null, communitEventExpanded: null}, true);
        return;
      }
      if (immersive || window.matchMedia('(max-width: 760px)').matches) {
        // Scroll restoration belongs to each history entry; mark the board before
        // pushing so traversal cannot scroll the outgoing reading snapshot.
        if (immersive) window.history.scrollRestoration = 'manual';
        returnPosition.current = { y: window.scrollY, id, focusId: document.activeElement instanceof HTMLElement ? document.activeElement.id : undefined };
        const state = {...window.history.state, communitSectionHref: null, communitReturn: returnPosition.current, communitEventPosition: null};
        window.history.replaceState({...state, communitEvent: false}, '');
        writeEventLocation(id, {...state, communitEvent: true, communitEventExpanded: null}, true);
        setReading(true);
      }
    }, 'open');
  }, [immersive, transitionEvent]);
  const backToBoard = useCallback(() => {
    if (returnRequested.current) return;
    returnRequested.current = true;
    if (window.history.state?.communitEvent) {
      window.history.back();
      return;
    }
    transitionEvent(() => {
      // A first-time recipient has no board history to go back to.
      if (selected) setSection(selected.section === 'past' || selected.section === 'finished' ? 'finished' : 'upcoming');
      returnPosition.current = {y: 0, id: selected?.id || '', direct: true};
      writeEventLocation(null, {...window.history.state, communitEvent: false});
      setReading(false);
    }, 'back');
  }, [selected, transitionEvent]);
  // Explicit section navigation owns its destination instead of restoring a card.
  const leaveEventReading = useCallback(() => {
    transitionEvent(() => {
      returnPosition.current = null;
      returnRequested.current = false;
      setReading(false);
    }, null);
  }, [transitionEvent]);
  useEffect(() => {
    const onPop = () => {
      const id = linkedEventId();
      const returning = readingState.current && id === null && !publicReadingView();
      const savedEvent = window.history.state?.communitEventPosition;
      const eventPosition = id !== null && id !== readingId.current && isRecord(savedEvent) && savedEvent.id === id
        && typeof savedEvent.y === 'number' && Number.isFinite(savedEvent.y) && savedEvent.y >= 0
        && typeof savedEvent.relatedId === 'string'
        ? {id, y: savedEvent.y, relatedId: savedEvent.relatedId} : null;
      returnRequested.current = returning || !!eventPosition;
      const position = window.history.state?.communitReturn;
      transitionEvent(() => {
        eventReturnPosition.current = eventPosition;
        if (window.history.state?.communitSectionHref === location.href) returnPosition.current = null;
        if (id !== null) setSelectedId(id);
        if (isRecord(position) && typeof position.y === 'number' && typeof position.id === 'string') returnPosition.current = {y: position.y, id: position.id, focusId: typeof position.focusId === 'string' ? position.focusId : undefined};
        setReading(id !== null);
      }, returning || eventPosition ? 'back' : null);
    };
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, [transitionEvent]);
  useEffect(() => {
    if (publicReadingView()) return;
    document.title = reading && selected ? `${selected.name} | CommunIT` : 'CommunIT';
  }, [reading, selected?.name]);
  const wasReading = useRef(false);
  useLayoutEffect(() => {
    const returning = wasReading.current;
    wasReading.current = reading;
    // The auxiliary-page controller owns focus and scroll while its view is open.
    if (publicReadingView()) return;
    if (reading) {
      const position = eventReturnPosition.current;
      if (position && selected?.id === position.id) {
        eventReturnPosition.current = null;
        const trigger = Array.from(paperRef.current?.querySelectorAll<HTMLAnchorElement>('.event-reading-related a') || [])
          .find(link => new URL(link.href).searchParams.get('event') === position.relatedId);
        (trigger || document.getElementById('paper-title'))?.focus({preventScroll: true});
        window.scrollTo({top: position.y, behavior: 'instant'});
        // A returning poster can load after this commit and initially make the
        // page too short for the saved position. Retry once its layout is ready,
        // unless the reader has already interacted or left this event.
        const poster = paperRef.current?.querySelector<HTMLImageElement>('.event-reading-poster .artwork img');
        if (poster && !poster.complete) {
          let frame = 0;
          const inputs = ['wheel', 'touchstart', 'pointerdown', 'keydown', 'resize'] as const;
          const cancel = () => {
            cancelAnimationFrame(frame);
            poster.removeEventListener('load', loaded);
            poster.removeEventListener('error', loaded);
            inputs.forEach(type => window.removeEventListener(type, cancel, true));
          };
          const loaded = () => {
            frame = requestAnimationFrame(() => {
              if (linkedEventId() === position.id) window.scrollTo({top: position.y, behavior: 'instant'});
              cancel();
            });
          };
          poster.addEventListener('load', loaded, {once: true});
          poster.addEventListener('error', loaded, {once: true});
          inputs.forEach(type => window.addEventListener(type, cancel, {capture: true, passive: true}));
          return cancel;
        }
      } else {
        document.getElementById('paper-title')?.focus({ preventScroll: true });
        paperRef.current?.closest('.pinned-detail')?.scrollIntoView({ block: 'start', behavior: 'instant' });
      }
    } else if (returning && returnPosition.current) {
      const { y, id, direct, focusId } = returnPosition.current;
      const card = (focusId ? document.getElementById(focusId) : null) || document.getElementById(`notice-${id}`);
      const target = card || document.querySelector<HTMLElement>('.intro-directory-heading h2');
      target?.focus({ preventScroll: true });
      if (direct) target?.scrollIntoView({block: 'center', behavior: 'instant'});
      else window.scrollTo({ top: y, behavior: 'instant' });
    }
  }, [reading, selected?.id]);
  const previousFilters = useRef([query, topic, format, section, extraFilter?.key]);
  useLayoutEffect(() => {
    // A filter edit returns to results without stealing focus from the filter.
    // Explicit Back/Escape, in contrast, restores the captured card and scroll.
    const next = [query, topic, format, section, extraFilter?.key];
    if (next.every((value, index) => value === previousFilters.current[index])) return;
    previousFilters.current = next;
    returnPosition.current = null;
    // The opt-in prototype commits the visible fallback. Clearing a filter
    // must not resurrect an older, excluded selection.
    if (retainFilteredSelection) setSelectedId(current => filtered.some(event => event.id === current) ? current : filtered[0]?.id ?? null);
    if (linkedEventId() !== null) writeEventLocation(null, {...window.history.state, communitEvent: false});
    setReading(false);
  }, [query, topic, format, section, retainFilteredSelection, filtered, extraFilter?.key]);
  useEffect(() => {
    const media = window.matchMedia('(max-width: 760px)');
    const resize = () => { if (!immersive) setReading(false); };
    media.addEventListener('change', resize);
    return () => media.removeEventListener('change', resize);
  }, [immersive]);
  useEffect(() => {
    if (!reading) return;
    const escape = (event: KeyboardEvent) => { if (event.key === 'Escape' && linkedEventId() !== null) backToBoard(); };
    document.addEventListener('keydown', escape);
    return () => document.removeEventListener('keydown', escape);
  }, [reading, backToBoard]);
  // Only the paper scroll resets on desktop selection. The list DOM and page stay put.
  useLayoutEffect(() => { if (paperRef.current) paperRef.current.scrollTop = 0; }, [selected?.id]);
  const today = dayKeyFormat.format(new Date());
  // Opening a card does not change its listing dates. Keep the legacy weekly
  // summary out of that commit, while still refreshing for filters/data/midnight.
  const {weekStart, weekEnd, weekCount, weekDays} = useMemo(() => {
    const weekStart = new Date(`${today}T00:00:00+08:00`);
    const weekday = new Date(`${today}T00:00:00Z`).getUTCDay();
    weekStart.setUTCDate(weekStart.getUTCDate() - (weekday + 6) % 7);
    const weekEnd = new Date(weekStart.getTime() + 6 * 86400000);
    const dayKey = (date: Date) => dayKeyFormat.format(date);
    const weekCount = filtered.filter(event => { const day = eventDay(event); return day && day >= dayKey(weekStart) && day <= dayKey(weekEnd); }).length;
    const weekDays = Array.from({length: 7}, (_, index) => {
      const date = new Date(weekStart.getTime() + index * 86400000);
      const key = dayKey(date);
      return {date, key, count: filtered.filter(event => eventDay(event) === key).length};
    });
    return {weekStart, weekEnd, weekCount, weekDays};
  }, [filtered, today]);
  const weekFormat = shortDateFormat;
  const announcement = loading ? data ? 'Checking listings…' : 'Loading event listings…'
    : error ? data ? 'Couldn’t refresh · Showing saved listings' : 'Couldn’t load event listings. Please try again.'
    : requestState === 'success' ? 'Board up to date' : 'Event board ready.';
  return {data, requestState, loading, error, section, setSection, query, setQuery, topic, setTopic, format, setFormat, load, lastUpdated, hasFilters, clear, counts, filtered, international, local, selected, reading, paperRef, scrollbar, selectEvent, backToBoard, leaveEventReading, weekStart, weekEnd, weekCount, weekDays, weekFormat, announcement};
}

export type BoardViewModel = ReturnType<typeof useBoard>;
export type { Competition };
export { eventVenue, BoardFilters, EventCover, EventDate, EventPaper, OpeningTicket, RefreshSlip, Icon, StickyTabs, calendarDay, clockTime, eventDay, ongoingLabel, locationLabel, detailText, priceLabel, communityRegistration, topics, formats, sections, sectionLabels, recorded, safeEventUrl };

// The public presentation does not need the legacy board's renderer. Keep that
// renderer available to prototypes without bundling it into the main entry.
export function PresentedApp({presentation: Presentation, retainFilteredSelection = false, extraFilter, fixedSection}: {presentation: ComponentType<BoardViewModel>; retainFilteredSelection?: boolean; extraFilter?: ExtraBoardFilter; fixedSection?: Section}) {
  const board = useBoard(true, retainFilteredSelection, extraFilter, fixedSection);
  return <Presentation {...board}/>;
}

export default function App({presentation: Presentation, retainFilteredSelection = false, extraFilter, fixedSection}: {presentation?: ComponentType<BoardViewModel>; retainFilteredSelection?: boolean; extraFilter?: ExtraBoardFilter; fixedSection?: Section}) {
  const desk = useDeskSlot();
  const board = useBoard(!!Presentation, retainFilteredSelection, extraFilter, fixedSection);
  const {data, requestState, loading, error, section, setSection, query, setQuery, topic, setTopic, format, setFormat, load, lastUpdated, hasFilters, clear, counts, filtered, international, local, selected, reading, paperRef, scrollbar, selectEvent, backToBoard, weekStart, weekEnd, weekCount, weekDays, weekFormat, announcement} = board;
  if (Presentation) return <Presentation {...board}/>;
  return <><a href="#events" className="skip">Skip to events</a>
    <header id="top"><nav className="shell topbar" aria-label="Main navigation">
      <div className="brand-block"><a className="brand" href="#top" aria-label="CommunIT">
        <svg className="board-logo" width="28" height="24" viewBox="0 0 80 64" aria-hidden="true" focusable="false"><rect x="0" y="1" width="80" height="62" rx="10" fill="var(--accent)"/><rect x="7.5" y="8" width="65" height="48" rx="3.5" fill="var(--accent)"/><rect x="17.6" y="18.5" width="21" height="27" rx="1.4" fill="white"/><rect x="46.4" y="29" width="17" height="16" rx="1.4" fill="var(--tint)"/><circle cx="28" cy="23" r="2" fill="var(--tint)"/><path d="M22 32h12m-12 5h9" stroke="var(--accent)" strokeWidth="1.8" strokeLinecap="round"/></svg>
        <span>Commun<strong>IT</strong></span>
      </a><p className="brand-tagline">Find your next PH tech event.</p></div>
      <div className="browse-tools"><label className="nav-search"><span className="sr-only">Search events</span><span className="search-wrap"><Icon name="search"/><input type="search" placeholder="Try hackathon, seminar or workshop" value={query} onChange={e => setQuery(e.target.value)}/></span></label>{data && <BoardFilters topic={topic} format={format} onTopic={setTopic} onFormat={setFormat}/>}</div>
      <div className="nav-links"><a href="#events">Events</a><span className="country" role="img" aria-label="Philippines, Philippine Time" title="All dates and times use Asia/Manila (Philippine Time)"><Icon name="globe" size={15}/><span aria-hidden="true">Philippines · PHT</span></span></div>
    </nav></header>
    <div className="refresh-rail shell">{data && <RefreshSlip state={requestState} retry={() => void load()}/>}</div>
    <p className="sr-only" role="status" aria-live="polite" aria-atomic="true">{announcement}</p>
    <main id="events" className="shell">
      <h1 className="sr-only">Tech events</h1>
      {!data ? <OpeningTicket error={error} retry={() => void load()}/> : <>
      <div className={`board-split${reading && selected ? ' is-reading' : ''}`}>
        <div className="browse-column">
          {MASCOT_ENABLED && <div className="mobile-desk-row"><span className="mobile-desk"><DeskItem {...desk}/></span></div>}
          <section className="controls" aria-label="Find events">

            {hasFilters && <div className="filter-footer"><button className="text-button" onClick={clear}>Clear filters</button></div>}
          </section>
          <div className="board-section" data-section={section}>
            <StickyTabs>
              <div className="tabs" role="tablist" aria-label="Event section">{sections.map(tab => <button key={tab} data-section={tab} id={`tab-${tab}`} role="tab" aria-selected={section === tab} aria-controls="results" tabIndex={section === tab ? 0 : -1} className={section === tab ? 'active' : ''} onClick={() => setSection(tab)} onKeyDown={e => {
                if (['ArrowLeft','ArrowRight','Home','End'].includes(e.key)) {
                  e.preventDefault();
                  const next = e.key === 'Home' ? sections[0] : e.key === 'End' ? sections[sections.length - 1] : sections[(sections.indexOf(tab) + (e.key === 'ArrowRight' ? 1 : sections.length - 1)) % sections.length];
                  setSection(next); document.getElementById(`tab-${next}`)?.focus();
                }
              }}>{sectionLabels[tab]}{<span>{data ? counts[tab] : '—'}</span>}</button>)}</div>
              {MASCOT_ENABLED && <div className="desk-slot"><PeekingCat/><DeskItem {...desk}/></div>}
            </StickyTabs>
            <section id="results" className="board" role="tabpanel" aria-labelledby={`tab-${section}`}>
              <p className="results-count sr-only" aria-live="polite">{data ? `${filtered.length} ${filtered.length === 1 ? 'event' : 'events'}${hasFilters ? ' matching your filters' : ''}` : loading ? 'Checking the directory…' : 'Listings unavailable'}</p>
              {filtered.length ?
                <div className="board-list" key={section} role="region" aria-label="Event listings" tabIndex={0}>
                  {section === 'upcoming' && <div className="week-strip"><div className="week-summary"><span>Happening this week</span><span>{weekFormat.format(weekStart)}–{weekFormat.format(weekEnd)} · {weekCount} {weekCount === 1 ? 'event' : 'events'}</span></div><ol className="week-days" aria-label="Events this week by Manila date">{weekDays.map(({date, key, count}) => <li key={key} className={count ? 'has-events' : ''} aria-label={`${weekFormat.format(date)}: ${count} ${count === 1 ? 'event' : 'events'}`}><span aria-hidden="true">{narrowWeekdayFormat.format(date)}</span><strong aria-hidden="true">{Number(key.slice(8,10))}</strong><i aria-hidden="true"/></li>)}</ol></div>}
                  {local.length > 0 && <section className="opportunity-group" aria-labelledby="ph-opportunities-title"><h3 id="ph-opportunities-title">PH opportunities</h3><DayGroups events={local} geography="ph" selectedId={selected?.id} onSelect={selectEvent}/></section>}
                  {international.length > 0 && <section className="opportunity-group" aria-labelledby="international-online-title"><h3 id="international-online-title">International online opportunities</h3><DayGroups events={international} geography="international" selectedId={selected?.id} onSelect={selectEvent}/></section>}
                </div> : data ? <div className="empty" key={section}><span className="empty-icon"><Icon name={hasFilters ? 'search' : 'flag'} size={30}/></span><h3>{hasFilters ? 'No matches for these filters.' : `No ${section === 'finished' ? 'past' : 'upcoming'} events recorded yet.`}</h3><p>{hasFilters ? 'Try another interest, attendance option, or search term.' : 'Only collected announcements appear here. Check back later for more events.'}</p>{hasFilters && <button onClick={clear} className="button primary">Clear filters</button>}</div> : null}
            </section>
          </div>
        </div>
        {selected && <aside className="pinned-detail" aria-label="Pinned event details">
          <button className="back-to-board" onClick={backToBoard}>← Back to the board</button>
          <div id="pinned-paper" ref={paperRef} className="paper-scroll activity-scroll" role="region" aria-label="Selected event notice" tabIndex={0} {...scrollbar}>
            <EventPaper event={selected} key={selected.id}/>
          </div>
        </aside>}
      </div>
      <p className="date-note"><Icon name="clock" size={16}/> Confirmed times use Manila time. Ambiguous dates stay as the organizer wrote them.</p>
    <section className="directory-tools" aria-labelledby="directory-tools-title">
      <div className="directory-tools-heading"><div><h2 id="directory-tools-title">Directory updates</h2><p>Reload the saved event list.</p></div><div className="result-tools"><button className="button secondary refresh" aria-label="Refresh saved listings" title="Refresh saved listings" disabled={loading} onClick={() => void load()}><Icon name="refresh"/>Refresh saved listings</button></div></div>
      <p className="directory-time">{data && `Directory loaded ${recorded(data.generated_at, true)}.`}</p>
    </section>
    </>}
    </main><footer className="shell">{lastUpdated && <p className="directory-updated" role="status"><Icon name="clock" size={16}/><span><strong>Listings last updated: </strong><time dateTime={lastUpdated} title="Latest verified event-page check among saved listings; not every listing was checked at this time.">{recorded(lastUpdated, true)}</time></span></p>}<span><Icon name="flag" size={19}/> Built for the Philippine tech community.</span><a href="#top">Back to top</a></footer></>;
}
