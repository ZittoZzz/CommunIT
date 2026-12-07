import {useEffect, useMemo, useState} from 'react';
import {eventDay, Icon, type Competition} from './App';
import {trackAction} from './analytics';

const monthLabel = new Intl.DateTimeFormat('en-PH', {month: 'long', year: 'numeric', timeZone: 'UTC'});
const dateLabel = new Intl.DateTimeFormat('en-PH', {month: 'long', day: 'numeric', year: 'numeric', timeZone: 'UTC'});
const weekdays = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
const monthNumber = (day: string) => Number(day.slice(0, 4)) * 12 + Number(day.slice(5, 7)) - 1;

/** Navigation over the same Manila date groups used by the listing, never deadlines. */
export function ListingCalendar({events, today, loaded, hidden}: {events: Competition[]; today: string; loaded: boolean; hidden: boolean}) {
  const [month, setMonth] = useState(() => monthNumber(today));
  const [expanded, setExpanded] = useState(() => window.matchMedia('(min-width: 1100px)').matches);
  useEffect(() => {
    const media = window.matchMedia('(min-width: 1100px)');
    const update = () => setExpanded(media.matches);
    media.addEventListener('change', update);
    return () => media.removeEventListener('change', update);
  }, []);
  const counts = useMemo(() => {
    const result = new Map<string, number>();
    for (const event of events) {
      const day = eventDay(event);
      if (day) result.set(day, (result.get(day) || 0) + 1);
    }
    return result;
  }, [events]);
  const months = [monthNumber(today), ...Array.from(counts.keys(), monthNumber)];
  const first = Math.min(...months), last = Math.max(...months);
  const visibleMonth = Math.max(first, Math.min(last, month));
  const year = Math.floor(visibleMonth / 12), index = visibleMonth % 12;
  const start = new Date(Date.UTC(year, index, 1));
  const offset = (start.getUTCDay() + 6) % 7;
  const days = new Date(Date.UTC(year, index + 1, 0)).getUTCDate();
  const prefix = `${year}-${String(index + 1).padStart(2, '0')}`;
  const hasEvents = Array.from(counts.keys()).some(day => day.startsWith(prefix));
  const jump = (day: string) => {
    const heading = document.getElementById(`event-day-${day}`);
    if (!heading) return;
    trackAction('calendar_select');
    heading.tabIndex = -1;
    heading.focus({preventScroll: true});
    heading.scrollIntoView({block: 'start'});
  };
  return <aside className="listing-calendar" aria-label="Event calendar" hidden={hidden}>
    <details open={expanded} onToggle={event => setExpanded(event.currentTarget.open)}>
      <summary><span>Event calendar</span><Icon name="chevron" size={16}/></summary>
      <div className="listing-calendar-content">
        <div className="listing-calendar-heading">
          <h3 aria-live="polite">{monthLabel.format(start)}</h3>
          <div className="listing-calendar-navigation">
            <button type="button" aria-label="Previous month" disabled={visibleMonth <= first} onClick={() => setMonth(visibleMonth - 1)}><Icon name="chevron" size={16}/></button>
            <button type="button" aria-label="Next month" disabled={visibleMonth >= last} onClick={() => setMonth(visibleMonth + 1)}><Icon name="chevron" size={16}/></button>
          </div>
        </div>
        <div className="listing-calendar-grid">
          {weekdays.map(day => <abbr key={day} title={day}>{day.slice(0, 1)}</abbr>)}
          {Array.from({length: offset}, (_, i) => <span key={`blank-${i}`} aria-hidden="true"/>)}
          {Array.from({length: days}, (_, i) => {
            const day = `${prefix}-${String(i + 1).padStart(2, '0')}`;
            const count = counts.get(day) || 0;
            const label = dateLabel.format(new Date(Date.UTC(year, index, i + 1)));
            return count ? <button type="button" key={day} className="has-events" aria-current={day === today ? 'date' : undefined} aria-label={`${label}, ${count} ${count === 1 ? 'event' : 'events'}. Jump to listings`} onClick={() => jump(day)}><span>{i + 1}</span><i aria-hidden="true"/></button>
              : <span key={day} className="listing-calendar-day" aria-current={day === today ? 'date' : undefined} aria-label={`${label}, no listed events`}>{i + 1}</span>;
          })}
        </div>
        {(!loaded || !hasEvents) && <p className="listing-calendar-note">{!loaded ? 'Loading event dates…' : 'No upcoming events listed this month.'}</p>}
      </div>
    </details>
  </aside>;
}
