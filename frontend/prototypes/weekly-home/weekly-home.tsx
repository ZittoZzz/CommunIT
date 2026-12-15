import {useEffect, useLayoutEffect, useRef, useState, type MouseEvent, type ReactNode} from 'react';
import {calendarDay, locationLabel, safeEventUrl, detailText, Icon, type BoardViewModel, type Competition} from './App';
import {dayKeyFormat} from './date-formats';
import {discoveryTime} from './listing-freshness';
import './weekly-home.css';

const day = new Intl.DateTimeFormat('en-US', {timeZone: 'Asia/Manila', month: 'short', day: 'numeric'});
const weekday = new Intl.DateTimeFormat('en-US', {timeZone: 'Asia/Manila', weekday: 'short', month: 'short', day: 'numeric'});
const time = new Intl.DateTimeFormat('en-US', {timeZone: 'Asia/Manila', hour: 'numeric', minute: '2-digit'});
const shift = (key: string, n: number) => new Date(Date.parse(`${key}T00:00:00Z`) + n * 86400000).toISOString().slice(0, 10);
const dayDate = (key: string) => new Date(`${key}T12:00:00+08:00`);

export function weekBounds(today: string) {
  const monday = shift(today, -((new Date(`${today}T00:00:00Z`).getUTCDay() + 6) % 7));
  return {from: monday, through: shift(monday, 6)};
}

export function closingSoon(event: Competition, now = Date.now()) {
  const deadline = event.deadline;
  const evidence = event.field_evidence?.deadline;
  const checked = Date.parse(event.verification?.last_event_page_checked_at || '');
  if (event.section !== 'upcoming' || !['open', 'approval_required'].includes(event.registration_status)
    || event.review?.required || event.review?.expired || event.date_conflicts?.length
    || !deadline?.value || !evidence?.quote || !safeEventUrl(evidence.url)
    || !/rsvpCloseTime|(?:registration|rsvp|sign.?up).{0,90}(?:clos|deadline)|(?:clos|deadline).{0,90}(?:registration|rsvp|sign.?up)/i.test(evidence.quote)
    || !Number.isFinite(checked) || checked > now || now - checked > 72 * 3600000) return null;
  const today = dayKeyFormat.format(new Date(now));
  if (deadline.precision === 'date') {
    const key = calendarDay(deadline);
    if (!key || key < today || key > shift(today, 7)) return null;
    return {event, cutoff: Date.parse(`${key}T00:00:00+08:00`), label: day.format(dayDate(key)), checked, source: evidence.url};
  }
  if (deadline.precision !== 'datetime' || !/(?:Z|[+-]\d{2}:\d{2})$/i.test(deadline.value)) return null;
  const cutoff = Date.parse(deadline.value);
  if (!Number.isFinite(cutoff) || cutoff <= now || cutoff > now + 7 * 86400000) return null;
  return {event, cutoff, label: `${weekday.format(cutoff)} · ${time.format(cutoff)} PHT`, checked, source: evidence.url};
}

function eventWhen(event: Competition) {
  const start = event.competition_date || event.start;
  const key = calendarDay(start);
  if (!key) return 'Date to be confirmed';
  return weekday.format(dayDate(key)) + (start?.precision === 'datetime' && start.value ? ` · ${time.format(new Date(start.value))}` : '');
}

function DateLabel({label}: {label: string}) {
  const [date, clock] = label.split(' · ');
  return <>{date}{clock && <> · <span className="weekly-time">{clock}</span></>}</>;
}

function eventWhere(event: Competition) {
  return event.format === 'online' ? 'Online' : locationLabel(event, false) || 'Location to be confirmed';
}

function requirement(event: Competition) {
  // These short labels paraphrase explicit eligibility in the saved public records.
  if (event.id === '3488300340840abcf3cf05d2') return 'PUP students only';
  if (event.id === '93ea4e8cc49a4c650896c916') return 'NU Cebu students only';
  if (/public student eligibility is unconfirmed/i.test(event.eligibility || '')) return 'Check who can join';
  if (/organizer approval required/i.test(event.eligibility || '')) return 'Organizer approval required';
  return null;
}

function Poster({event}: {event: Competition}) {
  const [failed, setFailed] = useState(false);
  const src = safeEventUrl(event.image_url);
  return <img className="weekly-poster" alt="" width="80" height="80" src={!failed && src ? src : '/brand/event-placeholder-painting.webp'} onError={() => setFailed(true)}/>;
}

function EventLink({event, kind, onSelect, children}: {event: Competition; kind: string; onSelect: (id: string) => void; children: ReactNode}) {
  const open = (click: MouseEvent<HTMLAnchorElement>) => {
    if (click.button !== 0 || click.metaKey || click.ctrlKey || click.shiftKey || click.altKey) return;
    click.preventDefault(); click.currentTarget.focus({preventScroll: true}); onSelect(event.id);
  };
  return <a id={`weekly-${kind}-${event.id}`} className="weekly-event-link" href={`/?event=${encodeURIComponent(event.id)}`} onClick={open} aria-label={event.name}>{children}</a>;
}

function EventPreview({event, kind, onSelect, cutoff}: {event: Competition; kind: string; onSelect: (id: string) => void; cutoff?: string}) {
  const organizer = detailText(event.organizer);
  const eligibility = requirement(event);
  return <EventLink event={event} kind={kind} onSelect={onSelect}>
    <Poster event={event}/>
    <div className="weekly-event-copy">
      <p className={cutoff ? 'weekly-cutoff' : 'weekly-event-date'}><Icon name="clock" size={14}/>{cutoff ? <span>Closes <time dateTime={event.deadline!.value!}><DateLabel label={cutoff}/></time></span> : <span><DateLabel label={eventWhen(event)}/></span>}</p>
      <h3>{event.name}</h3>
      {cutoff && <p className="weekly-attendance">Event: <DateLabel label={eventWhen(event)}/></p>}
      {eligibility && <p className="weekly-event-note">{eligibility}</p>}
      {organizer && <p className="weekly-organizer">{organizer}</p>}
      <p className="weekly-event-meta"><Icon name={event.format === 'online' ? 'globe' : 'pin'} size={14}/><span>{eventWhere(event)}</span></p>
    </div>
  </EventLink>;
}

function Arrow({back = false}: {back?: boolean}) {
  return <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" aria-hidden="true"><path d={back ? 'm14 6-6 6 6 6' : 'm10 6 6 6-6 6'}/></svg>;
}

function Slider({id, label, slides, hidden, heading, surfaceClass}: {id: string; label: string; slides: {id: string; content: ReactNode}[]; hidden: boolean; heading: ReactNode; surfaceClass: string}) {
  const root = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const current = useRef(0);
  const settle = useRef<number | undefined>(undefined);
  const [index, setIndex] = useState(0);
  const [stopped, setStopped] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [visible, setVisible] = useState(false);
  const [quiet, setQuiet] = useState(() => matchMedia('(prefers-reduced-motion: reduce), (forced-colors: active)').matches);
  const [pageVisible, setPageVisible] = useState(() => !document.hidden);
  const count = slides.length;
  const autoplay = count > 1 && !stopped && !quiet;
  current.current = index;
  const go = (next: number) => {
    const bounded = (next + count) % count;
    setIndex(bounded);
    track.current?.scrollTo({left: bounded * track.current.clientWidth, behavior: quiet ? 'instant' : 'smooth'});
  };
  useEffect(() => {
    const media = matchMedia('(prefers-reduced-motion: reduce), (forced-colors: active)');
    const update = () => setQuiet(media.matches);
    const visibility = () => setPageVisible(!document.hidden);
    media.addEventListener('change', update);
    document.addEventListener('visibilitychange', visibility);
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.intersectionRatio >= .65), {threshold: [0, .65]});
    if (root.current) observer.observe(root.current);
    return () => {media.removeEventListener('change', update); document.removeEventListener('visibilitychange', visibility); observer.disconnect(); clearTimeout(settle.current);};
  }, []);
  useLayoutEffect(() => {
    const element = track.current;
    if (!element) return;
    const observer = new ResizeObserver(() => {
      if (element.clientWidth) element.scrollTo({left: current.current * element.clientWidth, behavior: 'instant'});
    });
    observer.observe(element);
    return () => observer.disconnect();
  }, []);
  useEffect(() => {
    if (!autoplay || hovered || !visible || !pageVisible || hidden) return;
    const timer = window.setTimeout(() => {
      const next = (index + 1) % count;
      setIndex(next);
      track.current?.scrollTo({left: next * track.current.clientWidth, behavior: 'smooth'});
    }, 7000);
    return () => clearTimeout(timer);
  }, [autoplay, hovered, visible, pageVisible, hidden, index, count]);
  const pages = count <= 3 ? Array.from({length: count}, (_, i) => i) : [0, Math.min(Math.max(index, 1), count - 2), count - 1];
  return <div ref={root} className="weekly-slider" role="group" aria-roledescription="carousel" aria-label={label}
    onPointerEnter={event => {if (event.pointerType === 'mouse') setHovered(true);}}
    onPointerLeave={() => setHovered(false)}
    onFocusCapture={() => setStopped(true)}>
    <div className="weekly-card"><div className={surfaceClass}>
    {heading}
    <div ref={track} id={id} className="weekly-track" onPointerDown={() => setStopped(true)}
      onWheel={() => setStopped(true)} onScroll={() => {
        clearTimeout(settle.current);
        settle.current = window.setTimeout(() => {
          const element = track.current;
          if (element?.clientWidth) setIndex(Math.min(count - 1, Math.round(element.scrollLeft / element.clientWidth)));
        }, 120);
      }}>
      {slides.map((slide, i) => <div className="weekly-slide" key={slide.id} role="group" aria-roledescription="slide" aria-label={`${i + 1} of ${count}`} aria-hidden={i !== index} inert={i !== index}>{slide.content}</div>)}
    </div>
    </div></div>
    {count > 1 && <div className="weekly-slider-footer">
      <nav className="weekly-pagination" aria-label={`${label} pages`}>
        <button type="button" className="weekly-page" aria-label="Previous event" aria-controls={id} onClick={() => {setStopped(true);go(index - 1);}}><Arrow back/></button>
        {pages.map((page, position) => <span className="weekly-page-group" key={page}>
          {position > 0 && page > pages[position - 1] + 1 && <span className="weekly-ellipsis" aria-hidden="true">…</span>}
          <button type="button" className="weekly-page" aria-label={`Show event ${page + 1} of ${count}`} aria-current={index === page ? 'true' : undefined} aria-controls={id} onClick={() => {setStopped(true);go(page);}}><span>{page + 1}</span></button>
        </span>)}
        <button type="button" className="weekly-page" aria-label="Next event" aria-controls={id} onClick={() => {setStopped(true);go(index + 1);}}><Arrow/></button>
      </nav>
      <span className="sr-only" aria-live={autoplay ? 'off' : 'polite'} aria-atomic="true">Event {index + 1} of {count}</span>
    </div>}
  </div>;
}

export function WeeklyHome({board, today, onSelect}: {board: BoardViewModel; today: string; onSelect: (id: string) => void}) {
  const bounds = weekBounds(today);
  const fresh = board.filtered.flatMap(event => {
    const found = discoveryTime(event.first_seen);
    const key = found === null ? '' : dayKeyFormat.format(new Date(found));
    return found !== null && key >= bounds.from && key <= bounds.through ? [{event, found}] : [];
  }).sort((a, b) => b.found - a.found);
  const deadlines = board.filtered.flatMap(event => {const closing = closingSoon(event); return closing ? [closing] : [];}).sort((a,b) => a.cutoff - b.cutoff);
  return <section className="weekly-home" aria-label="This week on CommunIT" hidden={board.reading}>
    <div className="weekly-overview" data-has-deadlines={deadlines.length > 0}>
      <section className="weekly-new" aria-labelledby="weekly-new-title">
        {fresh.length ? <Slider key={fresh.map(({event}) => event.id).join(',')} id="weekly-new-events" label="New this week" hidden={board.reading}
          surfaceClass="weekly-new-surface" heading={<div className="weekly-section-heading"><h2 id="weekly-new-title">New this week</h2></div>}
          slides={fresh.map(({event}) => ({id: event.id, content: <EventPreview event={event} kind="new" onSelect={onSelect}/>}))}/>
          : <div className="weekly-card"><div className="weekly-new-surface">
            <div className="weekly-section-heading"><h2 id="weekly-new-title">New this week</h2></div>
            {!board.data ? <div className="weekly-status" role="status"><p>{board.error ? 'This week’s events couldn’t be loaded.' : 'Loading this week’s events…'}</p>{board.error && <button type="button" onClick={() => void board.load()}>Try again</button>}</div>
              : <p className="weekly-status">{board.hasFilters ? 'No newly listed events match these filters. Try another interest or browse the upcoming events below.' : 'No upcoming events were added this week. You can still explore the calendar below.'}</p>}
          </div></div>}
      </section>
      {deadlines.length > 0 && <section className="weekly-closing" aria-labelledby="weekly-closing-title">
        <Slider key={deadlines.map(({event}) => event.id).join(',')} id="weekly-deadlines" label="Registration closing soon" hidden={board.reading}
          surfaceClass="weekly-closing-surface" heading={<div className="weekly-section-heading"><h2 id="weekly-closing-title">Registration closing soon</h2></div>}
          slides={deadlines.map(({event, label}) => ({id: event.id, content: <EventPreview event={event} kind="closing" onSelect={onSelect} cutoff={label}/>}))}/>
      </section>}
    </div>
  </section>;
}
