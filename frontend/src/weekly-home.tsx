import {useEffect, useLayoutEffect, useRef, useState, type MouseEvent, type ReactNode} from 'react';
import {calendarDay, clockTime, eventDay, locationLabel, safeEventUrl, detailText, topics, Icon, type BoardViewModel, type Competition} from './App';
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

function Poster({event}: {event: Competition}) {
  const [failed, setFailed] = useState(false);
  const src = safeEventUrl(event.image_url);
  return <img className="weekly-poster" alt="" width="80" height="80" src={!failed && src ? src : '/brand/event-placeholder-painting.webp'} onError={() => setFailed(true)}/>;
}

function EventLink({event, kind, onSelect, label, children}: {event: Competition; kind: string; onSelect: (id: string) => void; label: string; children: ReactNode}) {
  const open = (click: MouseEvent<HTMLAnchorElement>) => {
    if (click.button !== 0 || click.metaKey || click.ctrlKey || click.shiftKey || click.altKey) return;
    click.preventDefault(); click.currentTarget.focus({preventScroll: true}); onSelect(event.id);
  };
  return <a id={`weekly-${kind}-${event.id}`} className="weekly-event-link" href={`/?event=${encodeURIComponent(event.id)}`} onClick={open} aria-label={label}>{children}</a>;
}

function EventPreview({event, kind, onSelect}: {event: Competition; kind: string; onSelect: (id: string) => void}) {
  const organizer = detailText(event.organizer);
  const start = calendarDay(event.start) ? event.start : event.competition_date;
  const startDay = eventDay(event);
  const startDate = startDay ? day.format(dayDate(startDay)) : null;
  const startTime = startDay ? clockTime(start) : null;
  const interest = event.topics?.find(topic => topic in topics);
  const location = event.format === 'online' ? 'Online' : locationLabel(event, false);
  const topic = interest ? topics[interest] : null;
  const spoken = startTime
    ? `Starts ${startDate ? `${startDate} at ` : 'at '}${startTime} Philippine Time`
    : startDate ? `Starts ${startDate}` : null;
  const label = [spoken, event.name, organizer, location, topic].filter(Boolean).join(', ');
  const stamp = startTime && start?.value ? start.value : startDay;
  return <EventLink event={event} kind={kind} onSelect={onSelect} label={label}>
    <Poster event={event}/>
    <div className="weekly-event-copy">
      {(startDate || startTime) && <p className="weekly-event-date"><Icon name="clock" size={14}/><time dateTime={stamp!}>{startDate && <span>{startDate}{startTime ? ' ·' : ''}</span>}{startTime && <span>{startTime}</span>}</time></p>}
      <h3>{event.name}</h3>
      {organizer && <p className="weekly-organizer">{organizer}</p>}
      {(location || interest) && <p className="weekly-event-meta">
        {location && <span className="weekly-location"><Icon name={event.format === 'online' ? 'globe' : 'pin'} size={14}/>{location}</span>}
        {topic && <span className="weekly-topic">{topic}</span>}
      </p>}
    </div>
  </EventLink>;
}

function Arrow({back = false}: {back?: boolean}) {
  return <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" aria-hidden="true"><path d={back ? 'm14 6-6 6 6 6' : 'm10 6 6 6-6 6'}/></svg>;
}

function slideStep(element: HTMLElement) {
  const slide = element.querySelector<HTMLElement>(':scope > .weekly-slide');
  if (!slide || element.childElementCount < 2) return Math.max(1, element.clientWidth);
  const gap = Number.parseFloat(getComputedStyle(element).columnGap) || 12;
  return slide.offsetWidth + gap;
}

function CarouselFoot({id, index, count, onPrevious, onNext}: {id: string; index: number; count: number; onPrevious: () => void; onNext: () => void}) {
  const known = count > 0;
  return <div className="weekly-carousel-foot">
    <button type="button" className="weekly-carousel-arrow" aria-label="Previous event" aria-controls={id} disabled={!known || index <= 0} onClick={onPrevious}><span className="weekly-carousel-glyph"><Arrow back/></span></button>
    <div className="weekly-progress" aria-hidden="true"><i style={{width: known ? `${((index + 1) / count) * 100}%` : '0%'}}/></div>
    <div className="weekly-count" aria-hidden="true">{known ? `${index + 1} / ${count}` : ''}</div>
    <button type="button" className="weekly-carousel-arrow" aria-label="Next event" aria-controls={id} disabled={!known || index >= count - 1} onClick={onNext}><span className="weekly-carousel-glyph"><Arrow/></span></button>
  </div>;
}

function Slider({id, label, slides, hidden, heading, surfaceClass, numbered = true}: {id: string; label: string; slides: {id: string; content: ReactNode}[]; hidden: boolean; heading: ReactNode; surfaceClass: string; numbered?: boolean}) {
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
  const slideKey = slides.map(slide => slide.id).join(',');
  const autoplay = count > 1 && !stopped && !quiet;
  current.current = index;
  const go = (next: number, wrap = false) => {
    const bounded = wrap ? (next % count + count) % count : Math.max(0, Math.min(count - 1, next));
    current.current = bounded;
    setIndex(bounded);
    const element = track.current;
    element?.scrollTo({left: bounded * slideStep(element), behavior: quiet ? 'instant' : 'smooth'});
  };
  useLayoutEffect(() => {
    clearTimeout(settle.current);
    current.current = 0;
    setIndex(0);
    track.current?.scrollTo({left: 0, behavior: 'instant'});
  }, [slideKey]);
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
      if (element.clientWidth) element.scrollTo({left: current.current * slideStep(element), behavior: 'instant'});
    });
    observer.observe(element);
    return () => observer.disconnect();
  }, []);
  useEffect(() => {
    if (!autoplay || hovered || !visible || !pageVisible || hidden) return;
    const timer = window.setTimeout(() => go((index + 1) % count, true), 7000);
    return () => clearTimeout(timer);
  }, [autoplay, hovered, visible, pageVisible, hidden, index, count, quiet]);
  return <div ref={root} className="weekly-slider" role="group" aria-roledescription="carousel" aria-label={label}
    onPointerEnter={event => {if (event.pointerType === 'mouse') setHovered(true);}}
    onPointerLeave={() => setHovered(false)}
    onPointerDown={() => setStopped(true)}
    onFocusCapture={() => setStopped(true)}>
    <div className="weekly-card"><div className={surfaceClass}>
    {heading}
    <div ref={track} id={id} className="weekly-track" tabIndex={0} aria-label={label} onPointerDown={() => setStopped(true)}
      onKeyDown={event => {
        if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
        event.preventDefault();
        setStopped(true);
        go(index + (event.key === 'ArrowRight' ? 1 : -1));
      }}
      onWheel={() => setStopped(true)} onScroll={() => {
        clearTimeout(settle.current);
        settle.current = window.setTimeout(() => {
          const element = track.current;
          if (!element) return;
          const step = slideStep(element);
          const atEnd = element.scrollLeft + element.clientWidth >= element.scrollWidth - 3;
          const next = atEnd ? count - 1 : Math.min(count - 1, Math.max(0, Math.round(element.scrollLeft / step)));
          current.current = next;
          setIndex(next);
        }, 120);
      }}>
      {slides.map((slide, i) => <div className="weekly-slide" key={slide.id} role="group" aria-roledescription="slide" aria-label={`${i + 1} of ${count}`} aria-hidden={i !== index} inert={i !== index}>{slide.content}</div>)}
    </div>
    <CarouselFoot id={id} index={index} count={numbered ? count : 0} onPrevious={() => {setStopped(true); go(index - 1);}} onNext={() => {setStopped(true); go(index + 1);}}/>
    {count > 1 && <span className="sr-only" aria-live={autoplay ? 'off' : 'polite'} aria-atomic="true">Event {index + 1} of {count}</span>}
    </div></div>
  </div>;
}

export function WeeklyHome({board, today, onSelect}: {board: BoardViewModel; today: string; onSelect: (id: string) => void}) {
  const [period, setPeriod] = useState<'today' | 'week'>('week');
  const bounds = weekBounds(today);
  const fresh = (board.data?.events || []).filter(event => event.section === 'upcoming').flatMap(event => {
    const found = discoveryTime(event.first_seen);
    const key = found === null ? '' : dayKeyFormat.format(new Date(found));
    return found !== null && key >= bounds.from && key <= bounds.through ? [{event, found}] : [];
  }).sort((a, b) => b.found - a.found);
  const displayed = period === 'today' ? fresh.filter(({found}) => dayKeyFormat.format(new Date(found)) === today) : fresh;
  const label = period === 'today' ? 'New today' : 'New this week';
  const heading = <div className="weekly-section-heading weekly-period-heading">
    <h2 id="weekly-new-title" className="sr-only">{label}</h2>
    <button type="button" className="weekly-period-name" aria-pressed={period === 'today'} aria-controls="weekly-new-events" onClick={() => setPeriod('today')}>New today</button>
    <button type="button" className="weekly-period-switch" role="switch" aria-label="Show new this week" aria-checked={period === 'week'} aria-controls="weekly-new-events" onClick={() => setPeriod(value => value === 'week' ? 'today' : 'week')}>
      <span className="weekly-switch-track" aria-hidden="true"><span/></span>
    </button>
    <button type="button" className="weekly-period-name" aria-pressed={period === 'week'} aria-controls="weekly-new-events" onClick={() => setPeriod('week')}>New this week</button>
  </div>;
  const empty = <div className="weekly-status" role="status"><p>{!board.data
    ? (board.error ? 'New events couldn’t be loaded.' : 'Loading new events…')
    : `No upcoming events were found ${period === 'today' ? 'today' : 'this week'}. You can still explore the calendar below.`}</p>
    {!board.data && board.error && <button type="button" onClick={() => void board.load()}>Try again</button>}
  </div>;
  const deadlines = (board.data?.events || []).filter(event => event.section === 'upcoming').flatMap(event => {const closing = closingSoon(event); return closing ? [closing] : [];}).sort((a,b) => a.cutoff - b.cutoff);
  return <section className="weekly-home" aria-label="This week on CommunIT" hidden={board.reading}>
    <div className="weekly-overview" data-has-deadlines={true}>
      <section className="weekly-new" aria-labelledby="weekly-new-title">
        <Slider id="weekly-new-events" label={label} hidden={board.reading}
          surfaceClass="weekly-new-surface" heading={heading} numbered={displayed.length > 0}
          slides={displayed.length ? displayed.map(({event}) => ({id: event.id, content: <EventPreview event={event} kind="new" onSelect={onSelect}/>})) : [{id: `empty-${period}`, content: empty}]}/>
      </section>
      <section className="weekly-closing" aria-labelledby="weekly-closing-title">
        {deadlines.length ? <Slider key={deadlines.map(({event}) => event.id).join(',')} id="weekly-deadlines" label="Registration closing soon" hidden={board.reading}
          surfaceClass="weekly-closing-surface" heading={<div className="weekly-section-heading"><h2 id="weekly-closing-title">Registration closing soon</h2></div>}
          slides={deadlines.map(({event}) => ({id: event.id, content: <EventPreview event={event} kind="closing" onSelect={onSelect}/>}))}/>
          : <div className="weekly-card"><div className="weekly-closing-surface">
            <div className="weekly-section-heading"><h2 id="weekly-closing-title">Registration closing soon</h2></div>
            <div className="weekly-track"><div className="weekly-slide"><div className="weekly-status" role="status"><p>{!board.data ? (board.error ? 'Registration deadlines couldn’t be loaded.' : 'Loading registration deadlines…') : 'No confirmed registration deadlines in the next 7 days. Check back soon.'}</p>{!board.data && board.error && <button type="button" onClick={() => void board.load()}>Try again</button>}</div></div></div>
            <CarouselFoot id="weekly-deadlines" index={0} count={0} onPrevious={() => undefined} onNext={() => undefined}/>
          </div></div>}
      </section>
    </div>
  </section>;
}
