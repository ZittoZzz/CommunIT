import {createPortal} from 'react-dom';
import {useEffect, useMemo, useState} from 'react';
import {eventDay, Icon, type Competition} from './App';
import {trackAction} from './analytics';
import {calendarMonth as monthNumber, useListingCalendar} from './use-listing-calendar';

const monthLabel = new Intl.DateTimeFormat('en-PH', {month: 'long', year: 'numeric', timeZone: 'UTC'});
const dateLabel = new Intl.DateTimeFormat('en-PH', {month: 'long', day: 'numeric', year: 'numeric', timeZone: 'UTC'});
const weekdays = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
const expandedQuery = '(min-width: 1100px) and (min-height: 600px)';

/** Navigation over the same Manila date groups used by the listing, never deadlines. */
export function ListingCalendar({events, today, loaded, hidden, filtered = false, collapse = false, onExpand}: {events: Competition[]; today: string; loaded: boolean; hidden: boolean; filtered?: boolean; collapse?: boolean; onExpand?: () => void}) {
  const [mobile, setMobile] = useState(() => matchMedia('(max-width: 600px)').matches);
  useEffect(() => {
    const media = matchMedia('(max-width: 600px)');
    const update = () => setMobile(media.matches);
    media.addEventListener('change', update);
    return () => media.removeEventListener('change', update);
  }, []);
  const [expanded, setExpanded] = useState(() => window.matchMedia(expandedQuery).matches);
  useEffect(() => {
    if (!mobile || !expanded) return;
    const close = (event: PointerEvent) => {
      const target = event.target as Element;
      if (target.closest('.mobile-location-button, #location-sheet, .location-backdrop')) setExpanded(false);
      else if (!target.closest('.mobile-calendar-host')) setExpanded(false);
    };
    const escape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {setExpanded(false); document.querySelector<HTMLElement>('.mobile-calendar-host summary')?.focus();}
    };
    document.addEventListener('pointerdown', close);
    document.addEventListener('keydown', escape);
    return () => {document.removeEventListener('pointerdown', close); document.removeEventListener('keydown', escape);};
  }, [mobile, expanded]);
  useEffect(() => {
    const media = window.matchMedia(expandedQuery);
    const update = () => setExpanded(media.matches);
    media.addEventListener('change', update);
    return () => media.removeEventListener('change', update);
  }, []);
  useEffect(() => { if (collapse && !matchMedia(expandedQuery).matches) setExpanded(false); }, [collapse]);
  const [showTop, setShowTop] = useState(false);
  const [showCalendar, setShowCalendar] = useState(false);
  useEffect(() => {
    if (!mobile) return;
    const update = () => {
      setShowTop(window.scrollY > window.innerHeight * .75);
      const start = document.getElementById('events');
      const results = document.getElementById('results');
      const visible = !hidden && !!start && !!results && start.getBoundingClientRect().top < window.innerHeight * .5 && results.getBoundingClientRect().bottom > window.innerHeight * .25;
      setShowCalendar(visible);
      if (!visible) setExpanded(false);
    };
    update();
    window.addEventListener('scroll', update, {passive:true});
    window.addEventListener('resize', update);
    const resize = new ResizeObserver(update);
    resize.observe(document.body);
    return () => {window.removeEventListener('scroll', update); window.removeEventListener('resize', update); resize.disconnect();};
  }, [mobile, hidden]);
  const counts = useMemo(() => {
    const result = new Map<string, number>();
    for (const event of events) {
      const day = eventDay(event);
      if (day) result.set(day, (result.get(day) || 0) + 1);
    }
    return result;
  }, [events]);
  const eventDays = useMemo(() => Array.from(counts.keys()).sort(), [counts]);
  const {month, setMonth, viewing, jumping, jump} = useListingCalendar(eventDays, hidden, today);
  const months = [monthNumber(today), ...Array.from(counts.keys(), monthNumber)];
  const first = Math.min(...months), last = Math.max(...months);
  const visibleMonth = Math.max(first, Math.min(last, month));
  const year = Math.floor(visibleMonth / 12), index = visibleMonth % 12;
  const start = new Date(Date.UTC(year, index, 1));
  const offset = (start.getUTCDay() + 6) % 7;
  const days = new Date(Date.UTC(year, index + 1, 0)).getUTCDate();
  const prefix = `${year}-${String(index + 1).padStart(2, '0')}`;
  const hasEvents = Array.from(counts.keys()).some(day => day.startsWith(prefix));
  const calendar = <aside className="listing-calendar" aria-label="Event calendar" hidden={hidden}>
    <details open={expanded} onToggle={event => { setExpanded(event.currentTarget.open); if (event.currentTarget.open) onExpand?.(); }}>
      <summary aria-label={mobile ? "Event calendar" : undefined} aria-expanded={expanded}><span className="listing-calendar-summary-label"><span className="listing-calendar-summary-icon" aria-hidden="true"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect x="4" y="5" width="16" height="16" rx="2"/><path d="M8 3v4m8-4v4M4 10h16m-12 4h2m4 0h2m-8 3h2m4 0h2"/></svg></span>{!mobile && "Event calendar"}</span><Icon name="chevron" size={16}/></summary>
      <div className="listing-calendar-content">
        <div className="listing-calendar-heading">
          <h3 aria-live="polite">{monthLabel.format(start)}</h3>
          <div className="listing-calendar-navigation">
            <button type="button" aria-label="Previous month" disabled={visibleMonth <= first} onClick={() => setMonth(visibleMonth - 1)}><Icon name="chevron" size={16}/></button>
            <button type="button" aria-label="Next month" data-has-events={Array.from(counts.keys()).some(day => monthNumber(day) === visibleMonth + 1) ? "" : undefined} title={Array.from(counts.keys()).some(day => monthNumber(day) === visibleMonth + 1) ? "Next month has event listings" : "Next month"} disabled={visibleMonth >= last} onClick={() => setMonth(visibleMonth + 1)}><Icon name="chevron" size={16}/></button>
          </div>
        </div>
        <div className="listing-calendar-grid">
          {weekdays.map(day => <abbr key={day} title={day}>{day.slice(0, 1)}</abbr>)}
          {Array.from({length: offset}, (_, i) => <span key={`blank-${i}`} aria-hidden="true"/>)}
          {Array.from({length: days}, (_, i) => {
            const day = `${prefix}-${String(i + 1).padStart(2, '0')}`;
            const count = counts.get(day) || 0;
            const label = dateLabel.format(new Date(Date.UTC(year, index, i + 1)));
            const inView = viewing.includes(day);
            return count ? <button type="button" key={day} className="has-events" data-viewing={inView ? '' : undefined} data-jumping={jumping === day ? '' : undefined} aria-current={day === today ? 'date' : undefined} aria-label={`${label}, ${count} ${count === 1 ? 'event' : 'events'}.${inView ? ' In view.' : ''} Jump to listings`} onClick={() => { trackAction('calendar_select'); if (!matchMedia(expandedQuery).matches) setExpanded(false); jump(day); }}><span>{i + 1}</span><i aria-hidden="true"/></button>
              : <span key={day} className="listing-calendar-day" aria-current={day === today ? 'date' : undefined} aria-label={`${label}, no listed events`}><span>{i + 1}</span></span>;
          })}
        </div>
        {(!loaded || !hasEvents) && <p className="listing-calendar-note">{!loaded ? 'Loading event dates…' : filtered ? 'No matching events this month.' : 'No upcoming events listed this month.'}</p>}
      </div>
    </details>
  </aside>;
  return mobile ? createPortal(<div className="mobile-calendar-host" data-no-filters hidden={hidden}>
    <button className="mobile-back-top" hidden={!showTop} type="button" aria-label="Back to top" onClick={() => {
      setExpanded(false);
      window.scrollTo({top: 0, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth'});
      const heading = document.querySelector<HTMLElement>('h1');
      if (heading) {heading.tabIndex = -1; heading.focus({preventScroll:true});}
    }}><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M12 19V5m-6 6 6-6 6 6"/></svg></button>
    <div id="mobile-location-slot"/>
    <div className="listing-tools" hidden={!showCalendar}>{calendar}</div>
  </div>, document.body) : calendar;
}
