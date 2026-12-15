import {createContext, useCallback, useContext, useEffect, useLayoutEffect, useMemo, useRef, useState, type ComponentProps} from 'react';
import {PresentedApp as App, EventPaper, Icon, OpeningTicket, RefreshSlip, recorded, topics, formats, safeEventUrl, type BoardViewModel} from './App';
import {EventBackdrop} from './event-backdrop';
import {EventImagePlaceholder, ExploreDays} from './explore-board';
import './intro-board.css';
import {SourceSharingBoard} from './source-sharing';
import {ContactLink} from './contact';
import {EmailUpdatesFooterLink} from './accounts';
import {EventSubmission} from './event-submissions';
import type {IntroBoard} from './intro-board';
import {dayKeyFormat, recordedDateFormat} from './date-formats';
import {dateChoices, dateWindow, dateWindowLabel, withinDateWindow, type DateChoice} from './warm-date-filter';
import {WarmCardFrame, WarmMotionProvider} from './warm-card-motion';
import {WarmHero} from './warm-hero';
import {WeeklyHome} from './weekly-home';
import {LocationContext, LocationResult, matchesLocation} from './location-browse';
import {GlobalOpportunities} from './global-opportunities';
import {ListingSearch, ListingTools} from './listing-tools';
import {BrandLoading, useBrandDrawing} from './brand-loading';
import {opportunityTypes, opportunityCosts, emptyOpportunityFilters, matchesOpportunity, type OpportunityFilters} from './opportunity-taxonomy';
import './warm-discovery.css';
import './event-reading.css';
import {trackEventOpen, AnalyticsPrivacy} from './analytics';
import {staticSnapshot} from './public-data';
import {mainNavigation, SectionNavigationContext} from './navigation';
import {GlassNavigation} from './glass-navigation';

const OpportunityFilterContext = createContext({filters: emptyOpportunityFilters, change: (_key: keyof OpportunityFilters, _value: string) => {}});
const PrototypeContext = createContext(false);
const RefinedContext = createContext(false);
const NoFiltersContext = createContext(false);
const LearningCardsContext = createContext(false);
const DateFilterContext = createContext({choice: '' as DateChoice, select: (_choice: DateChoice) => {}, label: '', today: ''});

function WarmDiscovery({mastheadNavigation, mastheadAction, ...board}: ComponentProps<typeof IntroBoard>) {
  const drawing = useBrandDrawing();
  const dateFilter = useContext(DateFilterContext);
  const opportunityFilter = useContext(OpportunityFilterContext);
  const prototype = useContext(PrototypeContext);
  const refined = useContext(RefinedContext);
  const noFilters = useContext(NoFiltersContext);
  const learningCards = useContext(LearningCardsContext);
  const home = !prototype || noFilters ? mainNavigation.home : refined ? '/prototypes/warm-refined.html' : '/prototypes/warm-discovery.html';
  const search = useRef<HTMLInputElement>(null);
  const [calendarCollapsed, setCalendarCollapsed] = useState(false);
  const [searchFirst, setSearchFirst] = useState(() => matchMedia('(min-width: 1100px), (max-width: 600px)').matches);
  const headerFocus = useRef<HTMLElement | null>(null);
  const heroTypingProgress = useRef(0);
  const readingOnly = board.reading;
  const showDetails = board.reading;
  const readingHost = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!noFilters) return;
    const media = matchMedia('(min-width: 1100px)');
    const mobile = matchMedia('(max-width: 600px)');
    const reorder = () => {
      const header = readingHost.current?.querySelector('.warm-masthead');
      const focused = document.activeElement;
      if (focused instanceof HTMLElement && header?.contains(focused)) {
        headerFocus.current = focused.closest('.listing-filter-panel') || !focused.getClientRects().length
          ? header.querySelector<HTMLElement>('.listing-filter-toggle') : focused;
        headerFocus.current?.focus({preventScroll: true});
      }
      header?.querySelector<HTMLElement>('.listing-filter-panel:popover-open')?.hidePopover();
      setSearchFirst(media.matches || mobile.matches);
    };
    media.addEventListener('change', reorder);
    mobile.addEventListener('change', reorder);
    return () => { media.removeEventListener('change', reorder); mobile.removeEventListener('change', reorder); };
  }, [noFilters]);
  useLayoutEffect(() => {
    const focused = headerFocus.current;
    headerFocus.current = null;
    if (focused?.isConnected) focused.focus({preventScroll: true});
  }, [searchFirst]);
  const colorEvent = noFilters && readingOnly ? board.selected : null;
  const colorImage = colorEvent ? safeEventUrl(colorEvent.image_url) : null;
  useEffect(() => { if (!prototype && readingOnly) trackEventOpen(board.selected?.id); }, [prototype, readingOnly, board.selected?.id]);
  const opened = useRef(new URLSearchParams(location.search).get('event'));
  const selectEvent = useCallback((id: string) => { opened.current = id; board.selectEvent(id); }, [board.selectEvent]);
  const clear = () => {board.clear(); search.current?.focus({preventScroll: true});};
  const navigation = <GlassNavigation key="navigation" enabled={noFilters}>{mastheadNavigation}{mastheadAction}</GlassNavigation>;
  const listingSearch = noFilters ? <ListingSearch key="search" board={board} inputRef={search} onInteract={() => setCalendarCollapsed(true)}/> : null;
  return <div ref={readingHost} className={`warm-board intro-board${readingOnly ? ' warm-reading' : ''}`} data-event-colors={colorEvent ? '' : undefined}>
    {colorEvent && <EventBackdrop key={`backdrop:${colorEvent.id}:${colorImage || ''}`} imageUrl={colorImage} host={readingHost}/>}
    <header className={`warm-masthead${noFilters && !readingOnly ? ' warm-has-search' : ''}`} id="top">
      <a className="warm-brand" href={home} aria-label="CommunIT"><img src="/brand/communit-cit.svg" width="36" height="36" alt=""/><span>Commun<strong>IT</strong></span></a>

      {searchFirst ? [listingSearch, navigation] : [navigation, listingSearch]}
    </header>
    <main className="warm-main">
      <h1 className="sr-only">Tech events</h1>
      {!readingOnly && <WarmHero events={board.data?.events ?? []} typingProgress={heroTypingProgress} refined={refined} interactive={noFilters}/>}
      <WeeklyHome board={board} today={dateFilter.today} onSelect={selectEvent}/>
      <div className="warm-introduction intro-directory-heading" id="events" tabIndex={-1} hidden={readingOnly}>
        <div><h2 id="warm-board-title" tabIndex={-1}>{refined ? 'Upcoming events' : 'The event board.'}</h2>{!noFilters && <p>Tech meetups, workshops and competitions. Across the Philippines and online.</p>}</div>
        <LocationResult board={board}/>
        {!noFilters && <span className="warm-timezone">Today · <time dateTime={dateFilter.today}>{recordedDateFormat.format(new Date(`${dateFilter.today}T00:00:00+08:00`))}</time> · PHT</span>}
      </div>
      <div className="warm-feedback"><RefreshSlip state={board.data ? board.requestState : 'idle'} retry={() => void board.load()}/></div>
      <p className="sr-only" role="status">{board.announcement}</p>
      {!drawing && <><div className="warm-browse">
      {noFilters && <ListingTools board={board} today={dateFilter.today} collapse={calendarCollapsed} onExpand={() => setCalendarCollapsed(false)}/>}
      {!noFilters && <div className="warm-toolbar" hidden={readingOnly}>
        <div className="warm-result-summary"><p className="warm-result-count" id="warm-results-label" aria-live="polite">{board.data ? board.filtered.length : "—"} upcoming {board.filtered.length === 1 ? "event" : "events"}{board.hasFilters ? " matching your filters" : ""}</p>{refined && board.hasFilters && <button className="warm-clear text-button" onClick={clear}>Clear filters</button>}</div>
        <div className="warm-filter-row"><label className="warm-search"><span className="sr-only">Search events</span><span className="search-wrap"><Icon name="search" size={18}/><input ref={search} type="search" placeholder="Try hackathon, seminar or workshop" value={board.query} onChange={e => board.setQuery(e.target.value)}/></span></label><div className="warm-date-chips" role="group" aria-label="Event dates" aria-describedby="warm-date-range">{Object.entries(dateChoices).map(([value, label]) => <button key={value} aria-pressed={dateFilter.choice === value} onClick={() => dateFilter.select(value as DateChoice)}>{label}</button>)}</div></div>
        <div className="warm-date-tools"><p className="warm-date-range" id="warm-date-range" hidden={refined && !dateFilter.choice}>{dateFilter.label}</p>{!refined && <button className="warm-clear text-button" disabled={!board.hasFilters} onClick={clear}>Clear filters</button>}</div>
      </div>}
      {!noFilters && <aside className="warm-interest-rail" aria-label="Refine events" hidden={readingOnly}>
        {[{id: 'interest', title: 'Explore interests', reset: 'All interests', options: topics, value: board.topic, change: board.setTopic}, {id: 'attendance', title: 'How to attend', reset: 'All attendance options', options: formats, value: board.format, change: board.setFormat}, ...(!prototype ? [{id: 'type', title: 'Opportunity type', reset: 'All types', options: opportunityTypes, value: opportunityFilter.filters.type, change: (value: string) => opportunityFilter.change('type', value)}, {id: 'cost', title: 'Cost', reset: 'All costs', options: opportunityCosts, value: opportunityFilter.filters.cost, change: (value: string) => opportunityFilter.change('cost', value)}] : [])].map(group => <details className="warm-facet" key={group.id}>
          <summary aria-label={group.title} aria-describedby={`warm-${group.id}-value`}><span><strong className="warm-facet-label">{group.title}</strong><span className="warm-facet-value" id={`warm-${group.id}-value`}>{group.options[group.value] || group.reset}</span></span><Icon name="chevron" size={16}/></summary>
          <div className="warm-facet-options" role="group" aria-label={`${group.title} options`}>
            {Object.entries({'': group.reset, ...group.options}).map(([value, label]) => <button type="button" key={value} aria-pressed={group.value === value} onClick={() => group.change(group.value === value ? '' : value)}><span>{label}</span>{group.value === value && <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true"><path d="m5 12 4 4L19 6"/></svg>}</button>)}
          </div>
        </details>)}
        <p className="warm-rail-note">Check the organizer’s page for the latest details before you go.</p>
        {!prototype && <a className="global-opportunities-jump" href="#courses">Explore learning opportunities</a>}
      </aside>}
      <div className={`warm-columns${showDetails ? ' has-detail' : ''}`}>
        <section className="warm-list" id="results" data-filtered={noFilters && board.hasFilters ? '' : undefined} aria-labelledby={noFilters ? "warm-board-title" : "warm-results-label"} hidden={readingOnly}>

          {!board.data ? <OpeningTicket error={board.error} retry={() => void board.load()}/> : board.filtered.length ? <div role="region" aria-label="Event listings"><ExploreDays discovery summaryOnly={noFilters} today={noFilters ? dateFilter.today : undefined} cardFrame={WarmCardFrame} events={board.filtered} selectedId={opened.current ? board.selected?.id : undefined} onSelect={selectEvent}/></div> : <div className="warm-empty"><Icon name="search" size={28}/><h3>{board.hasFilters ? 'No matching events.' : 'No events here just yet.'}</h3><p>{board.hasFilters ? noFilters ? 'Try another search or change your filters.' : 'Try different dates, a search, interest or way to attend.' : 'Come back for more community events.'}</p>{board.hasFilters && <button className="button primary" onClick={clear}>Clear filters</button>}</div>}
          {(!prototype || noFilters) && <EventSubmission hidden={readingOnly}/>}
        </section>
        {showDetails && <section className="warm-detail explore-detail pinned-detail" aria-label="Event details">
          {board.reading && <button className="warm-back" onClick={board.backToBoard}><Icon name="chevron" size={16}/>Back</button>}
          <div id="pinned-paper" ref={board.paperRef}>{board.selected ? <EventPaper event={board.selected} contextLabel={null} readingLayout={noFilters} relatedEvents={board.filtered} onSelectRelated={selectEvent} imagePlaceholder={noFilters ? <EventImagePlaceholder/> : undefined}/> : <div className="event-link-state"><h2 id="paper-title" tabIndex={-1}>{board.loading ? 'Opening event' : board.error ? 'Couldn’t open this event' : 'Event unavailable'}</h2><p role="status">{board.loading ? 'Loading the saved event details…' : board.error ? 'Couldn’t load event listings. Please try again.' : 'This event is no longer available on CommunIT.'}</p>{board.error && !board.loading && <button className="button primary" onClick={() => void board.load()}>Retry</button>}</div>}</div>
        </section>}
      </div>

      </div>
      {(!prototype || noFilters) && <GlobalOpportunities hidden={readingOnly} filters={noFilters ? emptyOpportunityFilters : opportunityFilter.filters} format={noFilters ? '' : board.format} query={noFilters ? '' : board.query} compact={learningCards}/>}
      </>}
    </main>
    <footer id="footer" className={`warm-footer${!prototype ? ' warm-footer-main' : ''}${readingOnly ? ' warm-footer-compact' : ''}`}>
      {!readingOnly && <div className="warm-footer-identity">
        <a className="warm-footer-brand" href={home}>{!prototype && <img src="/brand/communit-cit.svg" width="24" height="24" alt=""/>}<span>CommunIT</span></a>
        <p>Built for the Philippine tech community.</p>
      </div>}
      {noFilters && !readingOnly && <EmailUpdatesFooterLink/>}
      <div className="warm-footer-meta">
        {board.lastUpdated && <><p className="warm-footer-updated">{prototype ? 'Listings last updated' : 'Last listing check'} <time dateTime={board.lastUpdated} title="Latest verified event-page check among saved listings; not every listing was checked at this time.">{recorded(board.lastUpdated, true)}</time></p>{!prototype && <p className="warm-footer-check-note">Each listing shows its own check date.</p>}</>}
        {prototype ? <p aria-label="Philippines, Philippine Time">Philippines · PHT</p> : <div className="warm-footer-links">
          <ContactLink/>
          {!readingOnly && !staticSnapshot && <AnalyticsPrivacy/>}
        </div>}
      </div>
      {prototype ? <ContactLink/> : <div className="warm-footer-copyright"><p>© {dateFilter.today.slice(0, 4)} CommunIT</p><p aria-label="Philippines, Philippine Time">Philippines · PHT</p></div>}
    </footer>
    {prototype && <aside className="warm-prototype-note" aria-label="Prototype navigation"><span>{learningCards ? 'Learning cards' : noFilters ? 'Without filters' : refined ? 'Cobalt refinement' : 'Neutral discovery'} · Prototype</span><a href="/">View current site<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true"><path d="M6 18 18 6M7 6h11v11"/></svg></a></aside>}
  </div>;
}

function SectionNavigation() {
  const openSection = useContext(SectionNavigationContext);
  return <>
    <a className="intro-sources-link" href={mainNavigation.events} onClick={openSection}><span className="glass-navigation-label">Events</span></a>
    <a className="intro-sources-link" href={mainNavigation.courses} onClick={openSection}><span className="glass-navigation-label">Courses</span></a>
  </>;
}

function WarmPresentation(board: BoardViewModel) {
  const noFilters = useContext(NoFiltersContext);
  const prototype = useContext(PrototypeContext);
  const sectionNavigation = noFilters ? <SectionNavigation/> : undefined;
  return <BrandLoading enabled={!prototype} ready={!!board.data || board.requestState === 'error'}><SourceSharingBoard {...board} introPresentation={WarmDiscovery} restoreReadingPosition sectionNavigation={sectionNavigation} canonicalNavigation={noFilters} learningPrograms={!prototype || noFilters}/></BrandLoading>;
}
export function WarmApp({prototype = false, refined = false, noFilters = false, learningCards = false}: {prototype?: boolean; refined?: boolean; noFilters?: boolean; learningCards?: boolean}) {
  const [location, selectLocation] = useState('');
  const [filters, setFilters] = useState<OpportunityFilters>(emptyOpportunityFilters);
  const change = (key: keyof OpportunityFilters, value: string) => setFilters(current => ({...current, [key]: value}));
  const [choice, setChoice] = useState<DateChoice>('');
  const select = (next: DateChoice) => setChoice(current => current === next ? '' : next);
  const [today, setToday] = useState(() => dayKeyFormat.format(new Date()));
  useEffect(() => {
    const update = () => setToday(dayKeyFormat.format(new Date()));
    const midnight = Date.parse(`${today}T00:00:00+08:00`) + 86400000;
    const timer = setTimeout(update, Math.max(1, midnight - Date.now()));
    window.addEventListener('focus', update);
    document.addEventListener('visibilitychange', update);
    return () => { clearTimeout(timer); window.removeEventListener('focus', update); document.removeEventListener('visibilitychange', update); };
  }, [today]);
  const range = useMemo(() => dateWindow(choice, today), [choice, today]);
  const extraFilter = useMemo(() => location || range || Object.values(filters).some(Boolean) ? {key: JSON.stringify([choice, filters, location]), matches: (event: BoardViewModel['filtered'][number]) => (!range || withinDateWindow(event, range)) && matchesOpportunity(event, filters) && matchesLocation(event, location), clear: () => {selectLocation(''); setChoice(''); setFilters(emptyOpportunityFilters);}} : undefined, [choice, range, filters, location]);
  return <LocationContext.Provider value={{location, selectLocation}}><LearningCardsContext.Provider value={learningCards}><NoFiltersContext.Provider value={noFilters}><OpportunityFilterContext.Provider value={{filters, change}}><RefinedContext.Provider value={refined}><PrototypeContext.Provider value={prototype}><WarmMotionProvider><DateFilterContext.Provider value={{choice, select, label: dateWindowLabel(range), today}}><App presentation={WarmPresentation} retainFilteredSelection extraFilter={extraFilter} fixedSection="upcoming"/></DateFilterContext.Provider></WarmMotionProvider></PrototypeContext.Provider></RefinedContext.Provider></OpportunityFilterContext.Provider></NoFiltersContext.Provider></LearningCardsContext.Provider></LocationContext.Provider>;
}
