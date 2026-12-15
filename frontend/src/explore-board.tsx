import {memo, useEffect, useLayoutEffect, useRef, useState, type ReactNode, type ComponentType} from 'react';
import {BoardFilters, EventCover, EventDate, EventPaper, OpeningTicket, RefreshSlip, Icon, calendarDay, clockTime, eventDay, ongoingLabel, locationLabel, detailText, priceLabel, communityRegistration, topics, sections, sectionLabels, recorded, type Competition, type BoardViewModel} from './App';
import './explore-board.css';
import {useListingPalette} from './listing-card-palette';
import {ContactLink} from './contact';
import {shortDateFormat, weekdayFormat, narrowWeekdayFormat, recordedDateFormat} from './date-formats';

function SignalArt() {
  return <svg className="signal-art" viewBox="0 0 400 240" fill="none" aria-hidden="true">
    <g className="signal-loops" stroke="currentColor" strokeWidth="16">
      {[0,1,2,3,4,5].map(i => <ellipse key={i} cx={115+i*34} cy="120" rx="74" ry="90"/>)}
    </g>
  </svg>;
}

export function EventImagePlaceholder() {
  return <span className="event-image-placeholder">
    <img src="/brand/event-placeholder-painting.webp" width="640" height="640" alt="" loading="lazy" decoding="async"/>
  </span>;
}

const ExploreCard = memo(function ExploreCard({event, selected, onSelect, index, discovery = false, summaryOnly = false}: {event: Competition; selected: boolean; onSelect: (id:string)=>void; index: number; discovery?: boolean; summaryOnly?: boolean}) {
  const palette = useListingPalette(event.image_url, discovery && summaryOnly);
  const interest = event.topics?.find(topic => topic in topics);
  const location = summaryOnly && event.format === 'online' ? 'Online' : locationLabel(event, !summaryOnly);
  const geography = event.geography === 'PH' ? 'Philippines' : event.geography === 'international_online' ? 'International' : null;
  const start = calendarDay(event.start) ? event.start : event.competition_date;
  const startTime = eventDay(event) ? clockTime(start) : null;
  const ongoing = ongoingLabel(event);
  const price = priceLabel(event.price);
  const badge = event.review?.required ? 'Flagged for review' : event.notices.length ? 'Notes to check' : priceLabel(event.price) || communityRegistration(event.registration_status);
  return <article className={`explore-card${selected ? ' is-selected' : ''}`} data-art={index % 3} ref={palette.ref} style={palette.style} data-listing-palette={palette.sampled}>
    <EventCover event={event} art={<SignalArt/>} placeholder={summaryOnly ? <EventImagePlaceholder/> : undefined}/>
    <div className="explore-card-copy">
      <div className="explore-card-heading">
      {discovery ? startTime && <div className="explore-card-top"><time className="explore-start-time" dateTime={start!.value!} aria-label={`Starts at ${startTime} Philippine Time`}><Icon name="clock" size={14}/>{startTime}</time></div> : <div className="explore-card-top">{geography && <span className="explore-location-badge" data-geography={event.geography}><Icon name={event.geography === 'PH' ? 'pin' : 'globe'} size={14}/>{geography}</span>}<EventDate event={event}/>{interest && <span className="explore-topic">{topics[interest]}</span>}</div>}
      <h4 className="explore-card-title">{summaryOnly ? <a id={`notice-${event.id}`} className="explore-select" href={`/?${new URLSearchParams({event: event.id})}`} onClick={click => {
        if (click.defaultPrevented || click.button !== 0 || click.metaKey || click.ctrlKey || click.shiftKey || click.altKey) return;
        click.preventDefault(); onSelect(event.id);
      }}>{event.name}<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true"><path d="M5 12h14m-6-6 6 6-6 6"/></svg></a> : <button id={`notice-${event.id}`} className="explore-select" aria-pressed={selected} aria-controls="pinned-paper" onClick={() => onSelect(event.id)}>{event.name}<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true"><path d={discovery && selected ? "m5 12 4 4L19 6" : "M5 12h14m-6-6 6 6-6 6"}/></svg></button>}</h4>
      </div>
      {detailText(event.organizer) && <p className="explore-organizer">{event.organizer}</p>}
      {!summaryOnly && ongoing && <p className="explore-ongoing"><Icon name="clock" size={14}/><span>{ongoing}</span></p>}
      <div className="explore-card-meta">{location && <span className="explore-location"><Icon name={event.format === 'online' ? 'globe' : 'pin'} size={14}/>{location}</span>}{!summaryOnly && discovery && price && <span className="explore-price">{price}</span>}{!summaryOnly && badge && (!discovery || badge !== price) && <span className="explore-badge">{badge}</span>}{discovery && interest && <span className="explore-topic">{topics[interest]}</span>}</div>
    </div>
  </article>;
});

export const ExploreDays = memo(function ExploreDays({events, selectedId, onSelect, discovery = false, summaryOnly = false, today, cardFrame: Frame}: {events: Competition[]; selectedId?: string; onSelect: (id: string) => void; discovery?: boolean; summaryOnly?: boolean; today?: string; cardFrame?: ComponentType<{eventId: string; children: ReactNode}>}) {
  const groups = new Map<string|null, Competition[]>();
  for (const event of events) { const day = eventDay(event); groups.set(day, [...(groups.get(day) || []), event]); }
  const tomorrow = today ? new Date(Date.parse(`${today}T00:00:00Z`) + 86400000).toISOString().slice(0, 10) : undefined;
  return <>{Array.from(groups, ([day, events]) => {
    const relativeLabel = day === today ? 'Today' : day === tomorrow ? 'Tomorrow' : undefined;
    const fullLabel = day && relativeLabel ? `${relativeLabel}, ${recordedDateFormat.format(new Date(day))}` : undefined;
    return <section className="explore-day" key={day || 'unconfirmed'} aria-labelledby={`event-day-${day || 'unconfirmed'}`}>
    <h3 className="explore-day-heading" id={`event-day-${day || 'unconfirmed'}`}>{day ? <time dateTime={day} aria-label={fullLabel} title={fullLabel}><strong>{relativeLabel || shortDateFormat.format(new Date(day))}</strong><span>{weekdayFormat.format(new Date(day))+' · '+day.slice(0,4)}</span></time> : 'Date to confirm'}</h3>
    <div className="explore-day-events">{events.map((event,index) => {
      const card = <ExploreCard key={event.id} event={event} index={index} discovery={discovery} summaryOnly={summaryOnly} selected={selectedId === event.id} onSelect={onSelect}/>;
      return Frame ? <Frame key={event.id} eventId={event.id}>{card}</Frame> : card;
    })}</div>
  </section>;
  })}</>;
}, (previous, next) => previous.cardFrame === next.cardFrame && previous.discovery === next.discovery && previous.summaryOnly === next.summaryOnly && previous.today === next.today && previous.selectedId === next.selectedId && previous.onSelect === next.onSelect &&
  previous.events.length === next.events.length && previous.events.every((event, index) => event === next.events[index]));

export function ExploreBoard(board: BoardViewModel & {directoryFooter?: ReactNode; initialFiltersOpen?: boolean}) {
  const {data,section,setSection,query,setQuery,topic,setTopic,format,setFormat,counts,reading,selected} = board;
  const openEvent = board.selectEvent;
  const [filtersOpen, setFiltersOpen] = useState(board.initialFiltersOpen ?? false);
  const filterButton = useRef<HTMLButtonElement>(null);
  const searchInput = useRef<HTMLInputElement>(null);
  const results = useRef<HTMLElement>(null);
  const resultMotion = useRef<Animation | null>(null);
  const resultKey = JSON.stringify(board.filtered.map(event => event.id));
  const filterKey = JSON.stringify([query.trim().toLowerCase(), topic, format, section]);
  const previousResults = useRef({resultKey, filterKey});
  useLayoutEffect(() => {
    const previous = previousResults.current;
    previousResults.current = {resultKey, filterKey};
    const element = results.current;
    const quiet = window.matchMedia('(prefers-reduced-motion: reduce), (forced-colors: active)').matches;
    if (reading || quiet || document.hidden) {
      resultMotion.current?.cancel();
      resultMotion.current = null;
      return;
    }
    // Keep unchanged matches still, including case/space edits and saved-data refreshes.
    if (!element || previous.resultKey === resultKey || previous.filterKey === filterKey) return;
    // Continue an interrupted fade from its current opacity; never queue keystrokes.
    const opacity = resultMotion.current?.playState === 'running' ? getComputedStyle(element).opacity : '0.65';
    resultMotion.current?.cancel();
    resultMotion.current = element.animate([{opacity}, {opacity: 1}], {duration: 160, easing: 'ease-out'});
  }, [resultKey, filterKey, reading]);
  useEffect(() => {
    const preference = window.matchMedia('(prefers-reduced-motion: reduce), (forced-colors: active)');
    const stop = () => { resultMotion.current?.cancel(); resultMotion.current = null; };
    const visibility = () => { if (document.hidden) stop(); };
    preference.addEventListener('change', stop);
    document.addEventListener('visibilitychange', visibility);
    return () => {
      stop();
      preference.removeEventListener('change', stop);
      document.removeEventListener('visibilitychange', visibility);
    };
  }, []);
  const clearFilters = () => {
    board.clear();
    // Clear becomes inactive immediately, so leave keyboard focus on a usable control.
    (searchInput.current || filterButton.current)?.focus({preventScroll: true});
  };
  const activeFilters = Number(!!query.trim()) + Number(!!topic) + Number(!!format);
  const eventNoun = board.filtered.length === 1 ? 'event' : 'events';
  const resultLabel = `${section === 'finished' ? 'past' : 'upcoming'} ${eventNoun}`;
  const sectionRefs = useRef<Partial<Record<typeof section, HTMLButtonElement|null>>>({});
  return <div id="top" className={`explore-app${reading ? ' explore-reading' : ''}`}>
    <a className="skip" href="#events">Skip to events</a>
    <div className="explore-workspace">
      <div className="explore-refresh">{data && <RefreshSlip state={board.requestState} retry={()=>void board.load()}/>}</div>
      <p className="sr-only" role="status" aria-live="polite">{board.announcement}</p>
      <main id="events" className="explore-main"><h1 className="sr-only">Tech events</h1>
        {!data && !reading ? <OpeningTicket error={board.error} retry={()=>void board.load()}/> : <>
          <div className="explore-browse" hidden={reading || !data}>
            <div className="explore-intro"><div><h2 className="explore-brand"><a href="#top" aria-label="CommunIT"><img src="/communit.svg" width="48" height="48" alt=""/><span>Commun<strong>IT</strong></span></a></h2><p>Meetups, workshops and competitions.<br/>Across the Philippines, and online.</p></div>
              {section==='upcoming' ? <section className="explore-week" aria-label="Happening this week"><div className="explore-week-heading"><h3>Happening this week</h3><span>{board.weekCount} {board.weekCount===1?'event':'events'}</span></div><p>{board.weekFormat.format(board.weekStart)} – {board.weekFormat.format(board.weekEnd)}</p><ol>{board.weekDays.map(({date,key,count}) => <li key={key} className={count ? 'has-events' : ''} aria-label={`${board.weekFormat.format(date)}: ${count} events`}><span aria-hidden="true">{narrowWeekdayFormat.format(date)}</span><strong aria-hidden="true">{Number(key.slice(8,10))}</strong><small aria-hidden="true">{count || '—'}</small></li>)}</ol><span className="explore-week-note">Based on your current filters · PHT</span></section> : <div className="explore-section-note"><Icon name="clock" size={30}/><p>Recently finished events from the community.</p></div>}
            </div>
            <div className="explore-results-bar">
              <div className="explore-result-tools" onKeyDown={event => {
                if (event.key === 'Escape' && filtersOpen) {
                  event.preventDefault(); setFiltersOpen(false); filterButton.current?.focus({preventScroll:true});
                }
              }}>
                <p className="explore-result-count" aria-live="polite"><strong>{board.filtered.length}</strong> {resultLabel}<span className="sr-only">{board.hasFilters?' matching your filters':''}</span></p>
                <button ref={filterButton} className="explore-filter-toggle" aria-label="Filters" aria-expanded={filtersOpen} aria-controls="explore-filter-drawer" onClick={()=>setFiltersOpen(open=>!open)}>
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" aria-hidden="true"><path d="M4 7h7m4 0h5M4 17h3m4 0h9"/><circle cx="13" cy="7" r="2"/><circle cx="9" cy="17" r="2"/></svg>
                  Filters<span className="explore-filter-count" aria-hidden={!activeFilters} aria-label={activeFilters ? `${activeFilters} active` : undefined} data-active={!!activeFilters}>{activeFilters || '\u00a0'}</span>
                  <Icon name="chevron" size={13}/>
                </button>
                <button className="text-button explore-clear" data-active={board.hasFilters} disabled={!board.hasFilters} aria-hidden={!board.hasFilters} tabIndex={board.hasFilters ? 0 : -1} onClick={clearFilters}>Clear filters</button>
                <div id="explore-filter-drawer" className="explore-filter-drawer" hidden={!filtersOpen}>
                  {filtersOpen && <>
                  <label className="explore-search"><span className="sr-only">Search events</span><span className="search-wrap"><Icon name="search"/><input ref={searchInput} type="search" placeholder="Try hackathon, seminar or workshop" value={query} onChange={e=>setQuery(e.target.value)}/></span></label>
                  <BoardFilters topic={topic} format={format} onTopic={setTopic} onFormat={setFormat} animateSelection/></>}
              <nav aria-label="Event section" className="explore-sections" role="tablist" aria-orientation="horizontal">{sections.map(tab => <button key={tab} ref={el => {sectionRefs.current[tab] = el;}} id={`tab-${tab}`} role="tab" aria-selected={section === tab} aria-controls="results" tabIndex={section===tab ? 0 : -1} onClick={()=>setSection(tab)} onKeyDown={e => {
        if (!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Home','End'].includes(e.key)) return;
        e.preventDefault();
        const next = e.key === 'Home' ? sections[0] : e.key === 'End' ? sections[sections.length-1] : sections[(sections.indexOf(tab)+(['ArrowRight','ArrowDown'].includes(e.key) ? 1 : sections.length-1))%sections.length];
        setSection(next); sectionRefs.current[next]?.focus();
      }}><span>{sectionLabels[tab]}</span><span className="explore-count">{data ? counts[tab] : '—'}</span></button>)}</nav>
                </div>
              </div>

            </div>
            <section ref={results} id="results" role="tabpanel" aria-labelledby={`tab-${section}`} className="explore-results">
              {board.filtered.length ? <div role="region" aria-label="Event listings"><ExploreDays events={board.filtered} selectedId={board.selected?.id} onSelect={openEvent}/></div> : <div className="explore-empty"><Icon name="search" size={36}/><h3>{board.hasFilters?'Nothing here just yet.':'No events in this section yet.'}</h3><p>{board.hasFilters?'Try another interest, attendance option, or search term.':'Saved listings will appear here when available.'}</p>{board.hasFilters && <button className="button primary" onClick={clearFilters}>Clear filters</button>}</div>}
            </section>
          </div>
          {reading && <section className="explore-detail pinned-detail" aria-label="Event details"><button className="explore-back" onClick={board.backToBoard}><svg width="20" height="20" viewBox="0 0 24 24" stroke="currentColor" fill="none" strokeWidth="1.5" aria-hidden="true"><path d="M19 12H5m6-6-6 6 6 6"/></svg>Back to the board</button><div ref={board.paperRef} id="pinned-paper">{selected ? <EventPaper event={selected} art={<SignalArt/>} contextLabel={null}/> : <div className="event-link-state">
            <h2 id="paper-title" tabIndex={-1}>{board.loading ? 'Opening event' : board.error ? 'Couldn’t open this event' : 'Event unavailable'}</h2>
            <p role="status">{board.loading ? 'Loading the saved event details…' : board.error ? 'Couldn’t load event listings. Please try again.' : 'This event is no longer available on CommunIT.'}</p>
            {board.error && !board.loading && <button className="button secondary" onClick={()=>void board.load()}>Retry</button>}
          </div>}</div></section>}
        </>}
        {!reading && board.directoryFooter}
      </main>
      <footer className="explore-footer">{board.lastUpdated && <p><strong>Listings last updated: </strong><time dateTime={board.lastUpdated} title="Latest verified event-page check among saved listings; not every listing was checked at this time.">{recorded(board.lastUpdated,true)}</time></p>}<div><span>Built for the Philippine tech community.</span><div className="explore-footer-links"><ContactLink/><a href="#top">Back to top</a></div></div><p><span role="img" aria-label="Philippines, Philippine Time">Philippines · PHT</span> · Dates use Manila time. Unconfirmed details stay unconfirmed.</p></footer>
    </div>
  </div>;
}
