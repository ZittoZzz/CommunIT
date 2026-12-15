import {useEffect, useLayoutEffect, useRef, useState, type MouseEvent, type ReactNode} from 'react';
import {type BoardViewModel} from './App';
import type {IntroBoard} from './intro-board';
import {usePublicSources, type PublicSource} from './use-public-sources';
import {ContactLink, ContactNavigationContext} from './contact';
import {ContactPage} from './contact-page';
import './source-sharing.css';
import {AccountNavLink, AccountPage, AccountNavigationContext} from './accounts';
import {staticSnapshot} from './public-data';
import {listingSection, mainNavigation, publicReadingView, SectionNavigationContext, type PublicReadingView} from './navigation';
import {rememberBrandEntrance, useBrandEntrance, useBrandOpening} from './brand-loading';
import {EventSubmissionPage, SubmissionNavigationContext} from './event-submissions';
import {GlassNavigation} from './glass-navigation';
import {OpportunityCatalogContext, useOpportunities} from './global-opportunities';
import {ProgramNavigationContext} from './learning-program-card';
import {LearningProgramDetail} from './learning-program-detail';
import {useEventTransition} from './use-event-opening';

function Arrow({back = false, external = false}: {back?: boolean; external?: boolean}) {
  return <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
    <path d={back ? 'M19 12H5m6-6-6 6 6 6' : external ? 'M6 18 18 6M7 6h11v11' : 'M5 12h14m-6-6 6 6-6 6'}/>
  </svg>;
}

function SourceRows({sources}: {sources: PublicSource[]}) {
  return <ul className="source-rows">{sources.map(source => <li key={source.url}>
    <a href={source.url} target="_blank" rel="noopener noreferrer" aria-label={`${source.name} — ${source.destination} (opens in a new tab)`}>
      <span className="source-row-copy"><strong>{source.name}</strong><span>{source.context}</span></span>
      <span className="source-destination">{source.destination}<Arrow external/></span>
    </a>
  </li>)}</ul>;
}

function ordinaryClick(event: MouseEvent<HTMLAnchorElement>) {
  return event.button === 0 && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey;
}

type ReadingEntry = {key: string; view: PublicReadingView; parentKey: string};
type ReturnContext = {key: string; y: number; trigger: HTMLAnchorElement; view: PublicReadingView | null; via: PublicReadingView};
type SectionPosition = {hash: string; waitForHero: boolean; href: string; suspendedHref?: string; positioned?: boolean};
function readingEntry(): ReadingEntry | null {
  const entry = window.history.state?.communitReadingEntry;
  return entry && typeof entry.key === 'string' && typeof entry.parentKey === 'string'
    && (entry.view === 'sources' || entry.view === 'submit-event' || entry.view === 'program' || entry.view === 'account' || entry.view === 'contact') ? entry : null;
}
let readingSequence = 0;
function nextReadingKey() { return `reading-${Date.now()}-${++readingSequence}`; }

export function SourceSharingBoard({appearanceControl, showcase, sectionNavigation, introPresentation: Presentation, restoreReadingPosition = false, canonicalNavigation = false, learningPrograms = false, ...board}: BoardViewModel & {appearanceControl?: ReactNode; showcase?: ReactNode; sectionNavigation?: ReactNode; introPresentation: typeof IntroBoard; restoreReadingPosition?: boolean; canonicalNavigation?: boolean; learningPrograms?: boolean}) {
  const transitionProgram = useEventTransition(learningPrograms);
  const sourceHref = canonicalNavigation ? mainNavigation.sources : '?view=sources';
  const showOwnerLink = canonicalNavigation || location.pathname === '/';
  const [navigation, setNavigation] = useState(() => ({view: publicReadingView(), programId: new URLSearchParams(location.search).get('program'), revision: 0}));
  const {view} = navigation;
  const opening = useBrandOpening();
  const entrance = useBrandEntrance();
  const [initialSection] = useState(() => {
    if (!canonicalNavigation || location.pathname !== '/' || view || board.reading) return null;
    const hash = listingSection() || listingSection(window.history.state?.communitPendingSection || '');
    if (!hash) return null;
    const url = new URL(location.href); url.hash = hash;
    return {hash, waitForHero: entrance.firstVisit, href: url.href, ...(location.hash ? {} : {suspendedHref: location.href})};
  });
  const pendingSection = useRef<SectionPosition | null>(initialSection ? {...initialSection} : null);
  const [fontsReady, setFontsReady] = useState(document.fonts.status === 'loaded');
  useEffect(() => { let live = true; void document.fonts.ready.then(() => { if (live) setFontsReady(true); }); return () => { live = false; }; }, []);
  const catalog = useOpportunities(learningPrograms && !board.reading);
  const program = catalog.items.find(item => item.id === navigation.programId);
  const currentView = useRef(view);
  currentView.current = view;
  const currentEventReading = useRef(board.reading);
  currentEventReading.current = board.reading;
  const sourcesOpen = view === 'sources';
  const [submissionVisited, setSubmissionVisited] = useState(view === 'submit-event');
  const [programVisited, setProgramVisited] = useState(view === 'program');
  const [accountVisited, setAccountVisited] = useState(view === 'account');
  const [contactVisited, setContactVisited] = useState(view === 'contact');
  const [contactId, setContactId] = useState(() => new URLSearchParams(location.search).get('correction') || '');
  const contactHeading = useRef<HTMLHeadingElement>(null);
  const sources = usePublicSources(sourcesOpen);
  const communities = sources.data?.communities || [];
  const platforms = sources.data?.platforms || [];
  const sourceLink = useRef<HTMLAnchorElement>(null);
  const sourceHeading = useRef<HTMLHeadingElement>(null);
  const submissionHeading = useRef<HTMLHeadingElement>(null);
  const programHeading = useRef<HTMLHeadingElement>(null);
  const accountHeading = useRef<HTMLHeadingElement>(null);
  const returns = useRef(new Map<string, ReturnContext>());
  const currentEntry = useRef(readingEntry());
  const pendingPosition = useRef<{kind: 'open' | 'return' | 'direct' | 'section'; context?: ReturnContext; from?: PublicReadingView}>({kind: pendingSection.current ? 'section' : 'open'});
  const returnRequested = useRef(false);
  const initialScrollRestoration = useRef(window.history.scrollRestoration);

  const restoreSectionHash = (position: SectionPosition) => {
    if (position.suspendedHref === location.href) window.history.replaceState({...window.history.state, communitPendingSection: null}, '', position.href);
  };
  const cancelSection = () => {
    if (pendingSection.current) restoreSectionHash(pendingSection.current);
    pendingSection.current = null;
  };

  useLayoutEffect(() => {
    const position = pendingSection.current;
    if (!position || view || board.reading) return;
    window.history.scrollRestoration = 'manual';
    if (position.waitForHero && (opening || !entrance.heroReady)) {
      // Suppress the browser's initial fragment jump until the visible intro ends.
      // replaceState preserves the entry and does not cause another native jump.
      if (!position.suspendedHref) {
        const url = new URL(position.href);
        url.hash = '';
        position.suspendedHref = url.href;
        window.history.replaceState({...window.history.state, communitPendingSection: position.hash}, '', url);
        window.scrollTo({top: 0, behavior: 'instant'});
      }
      return;
    }
    if (location.href !== (position.suspendedHref || position.href)) { pendingSection.current = null; return; }
    const target = document.getElementById(position.hash.slice(1));
    if (!target?.getClientRects().length) return;
    restoreSectionHash(position);
    delete position.suspendedHref;
    // Show the requested section immediately even while its data is loading.
    // Correct its position once layout settles, unless the visitor has moved on.
    if (fontsReady && (board.data || board.requestState === 'error')) pendingSection.current = null;
    target.tabIndex = -1;
    if (!position.positioned) target.focus({preventScroll: true});
    target.scrollIntoView({block: 'start', behavior: 'instant'});
    position.positioned = true;
  }, [navigation, view, board.reading, board.data, board.requestState, fontsReady, opening, entrance.heroReady]);

  useEffect(() => {
    if (opening) return;
    // A deliberate action supersedes a deferred arrival; late responses must not
    // pull visitors away from a route, control or scroll position they chose.
    const cancel = () => cancelSection();
    for (const name of ['wheel', 'touchstart', 'pointerdown', 'keydown']) window.addEventListener(name, cancel, {passive: true});
    return () => { for (const name of ['wheel', 'touchstart', 'pointerdown', 'keydown']) window.removeEventListener(name, cancel); };
  }, [opening]);

  const openSection = (event: MouseEvent<HTMLAnchorElement>) => {
    const url = new URL(event.currentTarget.href);
    const hash = listingSection(url.hash);
    if (!ordinaryClick(event) || !canonicalNavigation || !hash || url.origin !== location.origin || url.pathname !== location.pathname) return;
    event.preventDefault();
    transitionProgram(() => {}, null);
    cancelSection();
    rememberBrandEntrance();
    if (url.href !== location.href) {
      const key = nextReadingKey();
      window.history.pushState({...window.history.state, communitReadingEntry: null, communitEvent: false,
        communitReturn: null, communitSectionHref: url.href,
        communitSources: false, communitPageKey: key, communitPageHref: url.href}, '', url);
    }
    currentEntry.current = null;
    pendingSection.current = {hash, waitForHero: false, href: url.href};
    pendingPosition.current = {kind: 'section'};
    returnRequested.current = false;
    board.leaveEventReading();
    setNavigation(current => ({view: null, programId: null, revision: current.revision + 1}));
  };

  const openReading = (event: MouseEvent<HTMLAnchorElement>, nextView: PublicReadingView) => {
    if (!ordinaryClick(event)) return;
    const url = new URL(event.currentTarget.href);
    // Comparison pages use the real main entry; do not change their address
    // while leaving the prototype component mounted underneath it.
    if (url.pathname !== window.location.pathname) return;
    event.preventDefault();
    transitionProgram(() => {}, null);
    cancelSection();
    if (publicReadingView() === nextView && (nextView !== 'program' || url.searchParams.get('program') === navigation.programId)) return;
    const state = window.history.state || {};
    const parentKey = state.communitPageHref === location.href && typeof state.communitPageKey === 'string'
      ? state.communitPageKey : nextReadingKey();
    const key = nextReadingKey();
    returns.current.set(key, {key: parentKey, y: window.scrollY, trigger: event.currentTarget, view: publicReadingView(), via: nextView});
    // Each reading entry owns its return context. Opening Sources from a draft
    // must not overwrite that draft's original position on the event board.
    window.history.replaceState({...state, communitPageKey: parentKey, communitPageHref: location.href}, '');
    url.searchParams.delete('event');
    url.searchParams.delete('mail');
    url.searchParams.delete('auth_error');
    if (nextView !== 'program') url.searchParams.delete('program');
    url.searchParams.set('view', nextView);
    url.hash = '';
    const entry = {key, view: nextView, parentKey};
    window.history.scrollRestoration = 'manual';
    window.history.pushState({...window.history.state, communitEvent: false, communitSources: false,
      communitReadingEntry: entry, communitPageKey: key, communitPageHref: url.href}, '', url);
    currentEntry.current = entry;
    returnRequested.current = false;
    pendingPosition.current = {kind: 'open'};
    if (nextView === 'submit-event') setSubmissionVisited(true);
    if (nextView === 'program') setProgramVisited(true);
    if (nextView === 'account') setAccountVisited(true);
    if (nextView === 'contact') { setContactVisited(true); setContactId(new URLSearchParams(location.search).get('correction') || ''); }
    setNavigation(current => ({view: nextView, programId: url.searchParams.get('program'), revision: current.revision + 1}));
  };
  const openSources = (event: MouseEvent<HTMLAnchorElement>) => openReading(event, 'sources');
  const openSubmission = (event: MouseEvent<HTMLAnchorElement>) => openReading(event, 'submit-event');
  const openProgram = (event: MouseEvent<HTMLAnchorElement>) => openReading(event, 'program');
  const openContact = (event: MouseEvent<HTMLAnchorElement>) => openReading(event, 'contact');
  const openAccount = (event: MouseEvent<HTMLAnchorElement>) => openReading(event, 'account');

  const backToBoard = () => {
    const currentView = publicReadingView();
    if (!currentView || returnRequested.current) return;
    returnRequested.current = true;
    const entry = readingEntry();
    if (entry?.view === currentView && entry.key === window.history.state?.communitPageKey) {
      window.history.back();
      return;
    }
    transitionProgram(() => {
      const url = new URL(window.location.href);
      url.searchParams.delete('view');
      url.searchParams.delete('program');
      url.searchParams.delete('mail');
      url.searchParams.delete('auth_error');
      url.searchParams.delete('correction');
      url.hash = '';
      window.history.replaceState({...window.history.state, communitReadingEntry: null,
        communitSources: false, communitPageHref: url.href}, '', url);
      currentEntry.current = null;
      pendingPosition.current = {kind: 'direct', from: currentView};
      setNavigation(current => ({view: null, programId: null, revision: current.revision + 1}));
    }, currentView === 'program' ? 'back' : null);
  };

  const jumpToSection = (event: MouseEvent<HTMLElement>) => {
    const link = (event.target as HTMLElement).closest('a');
    if (!link || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const section = document.getElementById(link.hash.slice(1));
    if (!section) return;
    event.preventDefault();
    window.history.replaceState(window.history.state, '', link.href);
    section.scrollIntoView({behavior: 'instant'});
    section.focus({preventScroll: true});
  };

  useEffect(() => {
    const pop = () => {
      const returningFromProgram = currentView.current === 'program' && !publicReadingView()
        && !new URLSearchParams(location.search).has('event');
      returnRequested.current = returningFromProgram;
      transitionProgram(() => {
        // The browser has already changed entries. Never rewrite the entry we
        // just returned to with a deferred fragment from the page we left.
        pendingSection.current = null;
        const nextView = publicReadingView();
        const deferredHash = listingSection(window.history.state?.communitPendingSection || '');
        if (deferredHash && !location.hash && !nextView && !new URLSearchParams(location.search).has('event')) {
          const url = new URL(location.href); url.hash = deferredHash;
          window.history.replaceState({...window.history.state, communitPendingSection: null}, '', url);
        }
        const context = currentEntry.current ? returns.current.get(currentEntry.current.key) : undefined;
        const returningToEventCard = currentEventReading.current && window.history.state?.communitSectionHref !== location.href;
        const hash = canonicalNavigation && location.pathname === '/' && !nextView && !returningToEventCard && !new URLSearchParams(location.search).has('event') ? listingSection() : null;
        pendingPosition.current = context?.key === window.history.state?.communitPageKey
          ? {kind: 'return', context}
          : hash ? {kind: 'section'}
          : currentView.current && !nextView && !new URLSearchParams(location.search).has('event')
            ? {kind: 'direct', from: currentView.current} : {kind: 'open'};
        if (hash && pendingPosition.current.kind === 'section') pendingSection.current = {hash, waitForHero: false, href: location.href};
        currentEntry.current = readingEntry();
        returnRequested.current = false;
        if (nextView === 'submit-event') setSubmissionVisited(true);
        if (nextView === 'program') setProgramVisited(true);
        if (nextView === 'account') setAccountVisited(true);
        if (nextView === 'contact') { setContactVisited(true); setContactId(new URLSearchParams(location.search).get('correction') || ''); }
        setNavigation(current => ({view: nextView, programId: new URLSearchParams(location.search).get('program'), revision: current.revision + 1}));
      }, returningFromProgram ? 'back' : null);
    };
    const escape = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && publicReadingView()) {
        event.preventDefault();
        backToBoard();
      }
    };
    window.addEventListener('popstate', pop);
    window.addEventListener('keydown', escape);
    return () => {
      window.removeEventListener('popstate', pop);
      window.removeEventListener('keydown', escape);
      window.history.scrollRestoration = initialScrollRestoration.current;
    };
  }, [transitionProgram]);

  useLayoutEffect(() => {
    returnRequested.current = false;
    if (view) window.history.scrollRestoration = 'manual';
    const position = pendingPosition.current;
    if (position.kind === 'section') return;
    if (position.kind === 'return' && position.context && (view || !board.reading || restoreReadingPosition)) {
      const context = position.context;
      const restore = () => {
        // Event data can settle in the same commit. Recheck visibility before
        // restoring focus so a hidden page can never capture the keyboard.
        if (context.trigger.isConnected && context.trigger.getClientRects().length) {
          context.trigger.focus({preventScroll: true});
          window.scrollTo({top: context.y, behavior: 'instant'});
        } else if (!view && context.via === 'program') {
          // Expiry can remove the original preview while its reading page is open.
          const courses = document.getElementById('courses');
          courses?.focus({preventScroll: true});
          courses?.scrollIntoView({block: 'start', behavior: 'instant'});
        } else {
          document.querySelector<HTMLInputElement>('.warm-masthead input[type="search"]')?.focus({preventScroll: true});
          window.scrollTo({top: context.y, behavior: 'instant'});
        }
      };
      restore();
      const frame = window.requestAnimationFrame(restore);
      return () => window.cancelAnimationFrame(frame);
    }
    if (view) {
      window.scrollTo({top: 0, behavior: 'instant'});
      (view === 'sources' ? sourceHeading : view === 'program' ? programHeading : view === 'account' ? accountHeading : view === 'contact' ? contactHeading : submissionHeading).current?.focus({preventScroll: true});
    } else if (position.kind === 'direct') {
      const trigger = position.from === 'submit-event'
        ? document.querySelector<HTMLElement>('#submit-event a') : position.from === 'account' ? document.querySelector<HTMLElement>('a[href="/?view=account"]') : position.from === 'program'
          ? document.getElementById('courses') : sourceLink.current;
      const visibleTrigger = trigger?.getClientRects().length ? trigger
        : document.querySelector<HTMLInputElement>('.warm-masthead input[type="search"]');
      visibleTrigger?.focus({preventScroll: true});
      if (position.from === 'submit-event' || position.from === 'program') trigger?.scrollIntoView({block: 'center', behavior: 'instant'});
      else window.scrollTo({top: 0, behavior: 'instant'});
    }
  }, [navigation]);

  useEffect(() => {
    document.title = view === 'contact' ? 'Contact us | CommunIT' : view === 'account' ? 'Your account | CommunIT' : view === 'program' ? `${program?.title || 'Learning program'} | CommunIT` : view === 'submit-event' ? 'Submit an event | CommunIT' : view === 'sources' ? 'Sources & method | CommunIT'
      : board.reading && board.selected ? `${board.selected.name} | CommunIT` : 'CommunIT';
  }, [view, program?.title, board.reading, board.selected?.name]);

  const readingMasthead = (sourcesCurrent = false) => <header className="source-masthead">
    <a className="source-brand" href={mainNavigation.home} aria-label="CommunIT" onClick={canonicalNavigation ? undefined : event => {if (ordinaryClick(event)) {event.preventDefault(); backToBoard();}}}><img src="/brand/communit-cit.svg" alt="" width="36" height="36"/>Commun<strong>IT</strong></a>
    {sectionNavigation && <GlassNavigation enabled={canonicalNavigation}>{sectionNavigation}<a className="intro-sources-link" href={sourceHref} aria-current={sourcesCurrent ? 'page' : undefined} onClick={sourcesCurrent ? undefined : openSources}><span className="glass-navigation-label">Sources</span></a>{showOwnerLink && <AccountNavLink onClick={openAccount}/>}</GlassNavigation>}
    {appearanceControl}
  </header>;
  const sourceReturnView = currentEntry.current && returns.current.get(currentEntry.current.key)?.view;
  const sourceBackLabel = sourceReturnView === 'submit-event' ? 'Back to submission'
    : sourceReturnView === 'program' ? 'Back to program' : sourceReturnView === 'account' ? 'Back to account' : sourceReturnView === 'contact' ? 'Back to message' : 'Back to events';

  return <AccountNavigationContext.Provider value={openAccount}><SectionNavigationContext.Provider value={openSection}><OpportunityCatalogContext.Provider value={catalog}><ProgramNavigationContext.Provider value={openProgram}><SubmissionNavigationContext.Provider value={openSubmission}><ContactNavigationContext.Provider value={openContact}>
    <div className="source-board" hidden={view !== null}>
      <Presentation {...board} showcase={showcase} mastheadAction={appearanceControl}
      mastheadNavigation={<>{sectionNavigation}<a className="intro-sources-link" ref={sourceLink} href={sourceHref} onClick={openSources}><span className="glass-navigation-label">Sources</span></a>{showOwnerLink && <AccountNavLink onClick={openAccount}/>}</>}/></div>
    {sourcesOpen && <div className="source-page source-surface">
      {readingMasthead(true)}
      <main className="source-content">
        <button className="source-back" onClick={backToBoard}><Arrow back/>{sourceBackLabel}</button>
        <div className="source-introduction">
          <div><h1 ref={sourceHeading} tabIndex={-1}>Sources &amp; method</h1>
            <p>Real communities make the events.<br/>We help you find your way to them.</p></div>
          <aside className="source-organizer-note"><h2>The event page comes first.</h2><p>Each listing links to its organizer’s page. Check there for the latest details before making plans.</p></aside>
        </div>
        <nav className="source-contents" aria-label="On this page" onClick={jumpToSection}>
          {communities.length > 0 && <a href="#community-sources">Community sources</a>}{platforms.length > 0 && <a href="#discovery-platforms">Discovery platforms</a>}<a href="#how-we-check">How we check</a><a href="#coverage-limits">Coverage &amp; limits</a><ContactLink/>
        </nav>
        <div className="source-catalogue-feedback">
          <p role="status" className={!sources.loading && !sources.error && (communities.length + platforms.length > 0) ? 'sr-only' : undefined}>{sources.loading ? (sources.data ? 'Checking for source updates…' : 'Loading public sources…') : sources.error ? (sources.data ? 'Couldn’t update sources. Showing the last loaded list.' : 'Couldn’t load the source list. Please try again.') : communities.length + platforms.length === 0 ? 'No public sources are listed yet. Each event still links to its organizer.' : 'Source list loaded.'}</p>
          <button className="source-back" aria-disabled={sources.loading} aria-controls="public-source-list" onClick={() => {if (!sources.loading) sources.refresh();}}>{sources.loading ? 'Checking sources…' : sources.error ? 'Retry sources' : staticSnapshot ? 'Reload saved sources' : 'Refresh sources'}</button>
        </div>
        <div id="public-source-list" aria-busy={sources.loading}>
        {communities.length > 0 && <section className="source-section" id="community-sources" tabIndex={-1} aria-labelledby="community-sources-title">
          <div className="source-section-intro"><h2 id="community-sources-title">Community sources</h2><p>A selection of the public calendars behind our event discovery.</p><p className="source-small">Links open in a new tab. Inclusion is source credit, not a partnership or endorsement.</p></div>
          <SourceRows sources={communities}/>
        </section>}
        {platforms.length > 0 && <section className="source-section" id="discovery-platforms" tabIndex={-1} aria-labelledby="discovery-platforms-title">
          <div className="source-section-intro"><h2 id="discovery-platforms-title">A wider search</h2><p>These platforms help us find announcements from more communities.</p><p className="source-small">A search result is a lead. Its event details still need checking.</p></div>
          <SourceRows sources={platforms}/>
        </section>}
        </div>
        <section className="source-section source-method" id="how-we-check" tabIndex={-1} aria-labelledby="how-we-check-title">
          <div className="source-section-intro"><h2 id="how-we-check-title">How we check</h2><p>Follow the announcement.<br/>Keep the uncertainty.</p></div>
          <div className="source-prose"><h3>Read the event’s own page</h3><p>We use accessible event pages to check the schedule, attendance format and other details the organizer provides. Finding an announcement does not confirm every fact.</p>
            <h3>Show what is supported</h3><p>The event’s <strong>What we found</strong> section brings the saved details together. Missing prices, eligibility rules or registration details stay unconfirmed. Conflicting dates get a review note.</p>
            <h3>Keep the original within reach</h3><p><strong>View organizer’s page</strong> takes you to the event’s original destination. It is the place to confirm changes, read the full terms and decide whether to attend.</p></div>
        </section>
        <section className="source-section source-limits" id="coverage-limits" tabIndex={-1} aria-labelledby="coverage-limits-title">
          <div className="source-section-intro"><h2 id="coverage-limits-title">A useful view.<br/>An incomplete one.</h2></div>
          <div className="source-prose"><p>CommunIT focuses on Philippine tech communities, with in-person events and Philippine community online events. Broad international listings are outside our coverage. An online listing does not automatically mean everyone is eligible to join.</p>
            <p>Public pages can change, be unavailable or leave details out. Our coverage is partial, and a source may have events that do not appear in the listings.</p>
            <p><strong>The footer’s check date</strong> refers to the most recent successful event-page check among saved listings. Individual listings have different check dates. Capturing a preview does not recheck an organizer’s page.</p></div>
        </section>
        <div className="source-close"><p>Found something worth showing up for?</p><button className="source-primary-link" onClick={backToBoard}>{sourceBackLabel}<Arrow/></button></div>
      </main>
      <footer className="source-page-footer"><span>Selected public sources</span><ContactLink/><span aria-label="Philippines, Philippine Time">Philippines · PHT</span></footer>
    </div>}
    {submissionVisited && <EventSubmissionPage active={view === 'submit-event'} onBack={backToBoard} masthead={readingMasthead()} headingRef={submissionHeading}/>}
    {programVisited && <LearningProgramDetail active={view === 'program'} item={program} catalog={catalog} onBack={backToBoard} masthead={readingMasthead()} headingRef={programHeading}/>}
    {contactVisited && <ContactPage key={contactId} eventId={contactId} active={view === 'contact'} onBack={backToBoard} masthead={readingMasthead()} headingRef={contactHeading}/>}
    {accountVisited && <AccountPage active={view === 'account'} onBack={backToBoard} masthead={readingMasthead()} headingRef={accountHeading}/>}
  </ContactNavigationContext.Provider></SubmissionNavigationContext.Provider></ProgramNavigationContext.Provider></OpportunityCatalogContext.Provider></SectionNavigationContext.Provider></AccountNavigationContext.Provider>;
}

