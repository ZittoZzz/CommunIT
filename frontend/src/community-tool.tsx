import React, {isValidElement, useEffect, useMemo, useRef, useState, type ComponentProps, type MouseEventHandler} from 'react';
import ReactDOM from 'react-dom/client';
import App, {BoardFilters, OpeningTicket, RefreshSlip, eventDay, locationLabel, ongoingLabel, priceLabel, recorded, topics, sections, sectionLabels, type BoardViewModel, type Competition} from './App';
import {AppearanceBoard} from './appearance';
import {ExploreBoard} from './explore-board';
import type {IntroBoard} from './intro-board';
import {ContactLink} from './contact';
import {usePublicSources} from './use-public-sources';
import {addDays, isFree, manilaToday, monday, reconcileEvents, sourceLabels} from './community-tool-data';
import './community-tool.css';

const shortDay = new Intl.DateTimeFormat('en-PH', {timeZone: 'Asia/Manila', month: 'short', day: 'numeric'});
const weekday = new Intl.DateTimeFormat('en-PH', {timeZone: 'Asia/Manila', weekday: 'short'});
const dateLabel = (day: string) => shortDay.format(new Date(`${day}T00:00:00+08:00`));
const modeLabel: Record<string, string> = {online: 'Online', in_person: 'In person', hybrid: 'Hybrid'};
function weekLabel(day: string, today: string) {
  const current = monday(today);
  return day === current ? 'This week' : day === addDays(current, 7) ? 'Next week' : `${dateLabel(day)} – ${dateLabel(addDays(day, 6))}`;
}
function Arrow({back = false}: {back?: boolean}) {
  return <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true"><path d={back ? 'M19 12H5m6-6-6 6 6 6' : 'M5 12h14m-6-6 6 6-6 6'}/></svg>;
}
function ToolRow({event, open, onSources}: {event: Competition; open: (id: string) => void; onSources?: MouseEventHandler<HTMLAnchorElement>}) {
  const day = eventDay(event)!;
  const location = locationLabel(event);
  const mode = modeLabel[event.format];
  const needsReview = event.review?.required || event.notices.length > 0;
  const confirmed = !needsReview && event.verification?.basis === 'event_page';
  const labels = sourceLabels(event);
  return <article className="tool-row">
    <div className="tool-row-main">
      <div className="tool-row-context"><time dateTime={day}>{weekday.format(new Date(`${day}T00:00:00+08:00`))} {dateLabel(day)}</time><span>{location || mode}</span></div>
      <h4><button id={`notice-${event.id}`} onClick={() => open(event.id)} aria-controls="pinned-paper">{event.name}<Arrow/></button></h4>
      <p className="tool-organizer">{event.organizer}</p>
      {ongoingLabel(event) && <p className="tool-ongoing">{ongoingLabel(event)}</p>}
      <div className="tool-tags">{event.topics?.filter(topic => topics[topic]).map(topic => <span key={topic}>{topics[topic]}</span>)}{priceLabel(event.price) && <span className="tool-price">{priceLabel(event.price)}</span>}</div>
    </div>
    <div className="tool-row-source"><span className="tool-status" data-review={!confirmed}><span aria-hidden="true"><svg width="12" height="12" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6"><path d={confirmed ? 'm3 8 3 3 7-7' : 'M8 3v6m0 3v1'}/></svg></span>{confirmed ? 'Confirmed' : 'Needs confirmation'}</span>
      {labels.length > 0 && <a href="?view=sources" onClick={onSources}>via {labels.join(' + ')}<span className="sr-only"> · Sources and method</span></a>}
      {event.announcements.length > 1 && <span className="tool-source-count">{new Set(event.announcements.map(source => source.url)).size} source pages</span>}
    </div>
  </article>;
}

function CommunityTool({mastheadAction, mastheadNavigation, ...board}: ComponentProps<typeof IntroBoard>) {
  const reconciled = useMemo(() => reconcileEvents(board.data?.events || [], eventDay), [board.data]);
  const catalogue = usePublicSources(true);
  const [today, setToday] = useState(manilaToday);
  useEffect(() => { const timer = setInterval(() => setToday(manilaToday()), 60000); return () => clearInterval(timer); }, []);
  const [dateFilter, setDateFilter] = useState<'today' | 'week' | ''>('');
  const [freeOnly, setFreeOnly] = useState(false);
  const [view, setView] = useState<'list' | 'week'>('list');
  const [weekOffset, setWeekOffset] = useState(0);
  const [dayFilter, setDayFilter] = useState('');
  const search = useRef<HTMLInputElement>(null);
  const tabs = useRef<Partial<Record<typeof board.section, HTMLButtonElement | null>>>({});
  const viewTabs = useRef<Partial<Record<typeof view, HTMLButtonElement | null>>>({});
  const thisMonday = monday(today);
  const weekStart = addDays(thisMonday, weekOffset * 7);
  const upcoming = reconciled.events.filter(event => event.section === 'upcoming');
    const matches = reconciled.events.filter(event => (!board.format || board.format === event.format) && (!board.topic || event.topics?.includes(board.topic)) &&
    [event.name, event.organizer, event.eligibility, event.region, event.summary, event.description].join(' ').toLowerCase().includes(board.query.trim().toLowerCase()) &&
    (!freeOnly || isFree(event)) && (!dateFilter || (dateFilter === 'today' ? eventDay(event) === today : eventDay(event)! >= thisMonday && eventDay(event)! <= addDays(thisMonday, 6))));
  // Shared controller supplies the section and stable chronological order. Reconciliation
  // happens first, so a less complete mirror cannot change the winner under a filter.
  const matchingIds = new Set(matches.map(event => event.id));
  const ordered = board.filtered.filter(event => matchingIds.has(event.id)).map(event => reconciled.aliases.get(event.id)!);
  const visible = ordered.filter(event => (!dayFilter || eventDay(event) === dayFilter) && (view !== 'week' || eventDay(event)! >= weekStart && eventDay(event)! <= addDays(weekStart, 6)));
  const groups = new Map<string, Competition[]>();
  for (const event of visible) { const key = monday(eventDay(event)!); groups.set(key, [...(groups.get(key) || []), event]); }
  const counts = {upcoming: matches.filter(event => event.section === 'upcoming').length, finished: matches.filter(event => ['past', 'finished'].includes(event.section)).length};
  const hasFilters = board.hasFilters || !!dateFilter || freeOnly || !!dayFilter;
  const clear = () => { board.clear(); setDateFilter(''); setFreeOnly(false); setDayFilter(''); search.current?.focus(); };
  const quickDate = (value: 'today' | 'week') => { setDateFilter(previous => previous === value ? '' : value); setDayFilter(''); setWeekOffset(0); board.setSection('upcoming'); };
  const onSources = isValidElement<{onClick?: MouseEventHandler<HTMLAnchorElement>}>(mastheadNavigation) ? mastheadNavigation.props.onClick : undefined;
  const selected = board.selected ? reconciled.aliases.get(board.selected.id) || board.selected : undefined;
  const stats = [
    {label: 'upcoming events', count: board.data ? upcoming.length : null},
    {label: 'starting this week', count: board.data ? upcoming.filter(event => eventDay(event)! >= thisMonday && eventDay(event)! <= addDays(thisMonday, 6)).length : null},
    {label: 'upcoming online', count: board.data ? upcoming.filter(event => event.format === 'online').length : null},
    {label: 'public sources', count: catalogue.data ? new Set([...catalogue.data.communities, ...catalogue.data.platforms].map(source => source.url)).size : null},
  ];
  return <div className="tool-app intro-board">
    <div hidden={board.reading}>
      <a className="skip" href="#events">Skip to events</a>
      <header id="top" className="tool-masthead"><a className="tool-brand" href="/prototypes/community-tool.html" aria-label="CommunIT"><img src="/communit.svg" alt="" width="30" height="30"/>CommunIT</a><nav aria-label="Main navigation">{mastheadNavigation}<a href="/">Current site</a>{mastheadAction}</nav></header>
      <main className="tool-main">
        <h1 className="sr-only">Tech events</h1>
        <section className="tool-hero" aria-label="Find tech events">
          <h2>Find tech events.<br/><span>Meet your community.</span></h2>
          <div className="tool-hero-copy"><p>Across the Philippines<br className="tool-desktop-break"/> and online.</p><p>A place for your next workshop,<br className="tool-desktop-break"/> new skill, or community.</p></div>
        </section>
        <div className="tool-stats" aria-label="Saved listings overview">{stats.map(stat => <div key={stat.label}><strong>{stat.count ?? '—'}</strong><span>{stat.label}</span></div>)}</div>
        {catalogue.error && <p className="tool-source-error">Source count unavailable. <button onClick={catalogue.refresh}>Retry sources</button></p>}
        <div className="tool-quick" role="group" aria-label="Quick filters"><span>Make time for</span><button aria-pressed={dateFilter === 'today'} onClick={() => quickDate('today')}>Today</button><button aria-pressed={dateFilter === 'week'} onClick={() => quickDate('week')}>This week</button><button aria-pressed={board.format === 'online'} onClick={() => board.setFormat(board.format === 'online' ? '' : 'online')}>Online only</button><button aria-pressed={freeOnly} onClick={() => setFreeOnly(value => !value)}>Free</button></div>
        <section id="events" className="tool-directory" aria-label="Event board">
          <div className="intro-directory-heading tool-board-heading"><h2 tabIndex={-1}>The event board<span>.</span></h2><div role="tablist" aria-label="Board view">{(['list', 'week'] as const).map(value => <button key={value} ref={el => {viewTabs.current[value] = el;}} id={`view-${value}`} role="tab" aria-controls="tool-board-view" aria-selected={view === value} tabIndex={view === value ? 0 : -1} onClick={() => {setView(value); setDayFilter('');}} onKeyDown={event => {
            if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return;
            event.preventDefault(); const next = event.key === 'Home' ? 'list' : event.key === 'End' ? 'week' : view === 'list' ? 'week' : 'list'; setView(next); setDayFilter(''); viewTabs.current[next]?.focus();
          }}>{value === 'list' ? 'List' : 'Week'}</button>)}</div></div>
          <div className="tool-filters"><label className="tool-search"><span className="sr-only">Search events</span><svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true"><circle cx="10" cy="10" r="6.5"/><path d="m15 15 6 6"/></svg><input ref={search} type="search" placeholder="Try hackathon, seminar or workshop" value={board.query} onChange={event => board.setQuery(event.target.value)}/></label><BoardFilters topic={board.topic} format={board.format} onTopic={board.setTopic} onFormat={board.setFormat}/><button className="tool-clear" disabled={!hasFilters} onClick={clear}>Clear filters</button></div>
          <div className="tool-section-line"><nav role="tablist" aria-label="Event section">{sections.map(section => <button key={section} id={`tab-${section}`} ref={el => {tabs.current[section] = el;}} role="tab" aria-selected={board.section === section} aria-controls="results" tabIndex={board.section === section ? 0 : -1} onClick={() => {board.setSection(section); setDayFilter(''); if (dateFilter) setDateFilter('');}} onKeyDown={event => {
            if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return;
            event.preventDefault(); const next = event.key === 'Home' ? 'upcoming' : event.key === 'End' ? 'finished' : section === 'upcoming' ? 'finished' : 'upcoming'; board.setSection(next); setDayFilter(''); setDateFilter(''); tabs.current[next]?.focus();
          }}>{sectionLabels[section]} <span>{board.data ? counts[section] : '—'}</span></button>)}</nav><p className="tool-result-count" role="status">{board.data ? `${visible.length} ${sectionLabels[board.section].toLowerCase()} ${visible.length === 1 ? 'event' : 'events'}` : 'Loading saved events…'}</p></div>
          <div className="tool-refresh">{board.data && <RefreshSlip state={board.requestState} retry={() => void board.load()}/>}</div>
          <div id="tool-board-view" role="tabpanel" aria-labelledby={`view-${view}`}>
            {view === 'week' && <section className="tool-week" aria-label="Week calendar"><div className="tool-week-nav"><button aria-label="Previous week" onClick={() => {setWeekOffset(offset => offset - 1); setDayFilter('');}}><Arrow back/></button><h3>{dateLabel(weekStart)} – {dateLabel(addDays(weekStart, 6))}, {weekStart.slice(0, 4)}</h3><button aria-label="Next week" onClick={() => {setWeekOffset(offset => offset + 1); setDayFilter('');}}><Arrow/></button><button className="tool-current-week" onClick={() => {setWeekOffset(0); setDayFilter(''); setDateFilter('');}}>This week</button></div><div className="tool-week-grid">{Array.from({length: 7}, (_, index) => {
              const day = addDays(weekStart, index), events = ordered.filter(event => eventDay(event) === day);
              return <button key={day} className="tool-week-day" aria-pressed={dayFilter === day} aria-label={`${weekday.format(new Date(day))} ${dateLabel(day)}: ${events.length} events. Filter this day.`} onClick={() => setDayFilter(previous => previous === day ? '' : day)}><span>{weekday.format(new Date(day))}</span><strong>{Number(day.slice(8))}</strong><span className="tool-day-count">{events.length} <span>events</span></span><span className="tool-day-preview" aria-hidden="true">{events[0]?.name || 'No events'}{events.length > 1 && <small>+{events.length - 1} more</small>}</span></button>;
            })}</div><p>Choose a day to narrow the list. All dates use Philippine Time.{dayFilter && <button onClick={() => setDayFilter('')}>Show the whole week</button>}</p></section>}
            <section id="results" role="tabpanel" aria-labelledby={`tab-${board.section}`}>
              {!board.data ? <OpeningTicket error={board.error} retry={() => void board.load()}/> : visible.length ? [...groups].map(([week, events]) => <section className="tool-week-group" key={week} aria-labelledby={`week-${week}`}><header><h3 id={`week-${week}`}>{weekLabel(week, today)}</h3><span>{dateLabel(week)} – {dateLabel(addDays(week, 6))} · {week.slice(0, 4)}</span></header>{events.map(event => <ToolRow key={event.id} event={event} open={board.selectEvent} onSources={onSources}/>)}</section>) : <div className="tool-empty"><h3>No events in this selection.</h3><p>Try a different week, interest or attendance option.</p>{hasFilters && <button onClick={clear}>Clear filters</button>}</div>}
            </section>
          </div>
        </section>
        <aside className="tool-method"><h2>Public pages.<br/>A clearer picture.</h2><div><p>We collect public event listings and keep their sources attached. <strong>Confirmed</strong> means an event-page check is saved and no review flags are recorded; it does not confirm every detail. Missing costs and entry rules stay unstated.</p><a href="?view=sources" onClick={onSources}>How we check sources <Arrow/></a></div></aside>
      </main>
      <footer className="tool-footer">{board.lastUpdated && <p>Listings last updated <time dateTime={board.lastUpdated}>{recorded(board.lastUpdated, true)}</time></p>}<div><span aria-label="Philippines, Philippine Time">Philippines · PHT</span><span>Community tool · Prototype</span><ContactLink/></div></footer>
    </div>
    {board.reading && <ExploreBoard {...board} selected={selected}/>}
  </div>;
}
function ToolPresentation(board: BoardViewModel) { return <AppearanceBoard {...board} introPresentation={CommunityTool}/>; }
ReactDOM.createRoot(document.getElementById('root')!).render(<React.StrictMode><App presentation={ToolPresentation}/></React.StrictMode>);
