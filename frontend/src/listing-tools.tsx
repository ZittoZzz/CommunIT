import {useCallback, useId, useEffect, useLayoutEffect, useRef, useState, type RefObject} from 'react';
import {Icon, topics, formats, type BoardViewModel} from './App';
import {ListingCalendar} from './listing-calendar';
import {LocationBrowse} from './location-browse';

import './listing-tools.css';

function revealResults(focusHeading = false) {
  const results = document.getElementById(focusHeading ? 'events' : 'results');
  if (!results || !results.getClientRects().length) return;
  const margin = parseFloat(getComputedStyle(document.documentElement).getPropertyValue(focusHeading ? '--listing-header-top' : '--listing-scroll-top')) || 80;
  if (focusHeading) document.getElementById('warm-board-title')?.focus({preventScroll: true});
  window.scrollTo({top: Math.max(0, scrollY + results.getBoundingClientRect().top - margin), behavior: 'instant'});
}

type FilterGroup = {label: string; reset: string; options: Record<string, string>; value: string; change: (value: string) => void};

/** A select-style mobile dropdown; focus stays on its combobox while browsing. */
function MobileFilterDropdown({group, expanded, onExpand}: {group: FilterGroup; expanded: boolean; onExpand: (open: boolean) => void}) {
  const id = useId();
  const root = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const list = useRef<HTMLDivElement>(null);
  const entries = Object.entries({'': group.reset, ...group.options});
  const selected = Math.max(0, entries.findIndex(([value]) => value === group.value));
  const [active, setActive] = useState(selected);
  const typeahead = useRef({text: '', at: 0});
  const open = () => { setActive(selected); onExpand(true); };
  const choose = (index: number) => {
    group.change(entries[index][0]); onExpand(false);
    trigger.current?.focus({preventScroll: true});
  };
  useEffect(() => {
    if (!expanded) return;
    const dismiss = (event: PointerEvent) => { if (event.target instanceof Node && !root.current?.contains(event.target)) onExpand(false); };
    document.addEventListener('pointerdown', dismiss);
    return () => document.removeEventListener('pointerdown', dismiss);
  }, [expanded, onExpand]);
  useLayoutEffect(() => {
    if (!expanded || !list.current) return;
    const option = list.current.children[active] as HTMLElement | undefined;
    if (!option) return;
    const container = list.current.getBoundingClientRect();
    const bounds = option.getBoundingClientRect();
    if (bounds.top < container.top) list.current.scrollTop -= container.top - bounds.top;
    else if (bounds.bottom > container.bottom) list.current.scrollTop += bounds.bottom - container.bottom;
  }, [expanded, active]);
  return <div ref={root} className="listing-mobile-dropdown">
    <span id={`${id}-label`} className="listing-dropdown-label">{group.label}</span>
    <button ref={trigger} type="button" role="combobox" aria-labelledby={`${id}-label`} aria-describedby={`${id}-value`} aria-haspopup="listbox" aria-expanded={expanded} aria-controls={`${id}-options`} aria-activedescendant={expanded ? `${id}-option-${active}` : undefined} className="listing-dropdown-trigger" data-active={group.value ? '' : undefined}
      onClick={() => expanded ? onExpand(false) : open()}
      onBlur={event => { if (event.relatedTarget && !root.current?.contains(event.relatedTarget)) onExpand(false); }}
      onKeyDown={event => {
        if (event.key === 'Escape' && expanded) { event.preventDefault(); event.stopPropagation(); onExpand(false); return; }
        if (event.key === 'Tab') { onExpand(false); return; }
        if (['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(event.key)) {
          event.preventDefault();
          if (!expanded) { open(); return; }
          setActive(index => event.key === 'Home' ? 0 : event.key === 'End' ? entries.length - 1 : (index + (event.key === 'ArrowDown' ? 1 : -1) + entries.length) % entries.length);
        } else if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault(); if (expanded) choose(active); else open();
        } else if (event.key.length === 1 && !event.ctrlKey && !event.metaKey && !event.altKey) {
          event.preventDefault();
          const now = performance.now();
          const text = (now - typeahead.current.at < 700 ? typeahead.current.text : '') + event.key.toLowerCase();
          typeahead.current = {text, at: now};
          const match = entries.findIndex(([, label]) => label.toLowerCase().startsWith(text));
          if (match >= 0) { onExpand(true); setActive(match); }
        }
      }}><span id={`${id}-value`}>{group.options[group.value] || group.reset}</span><Icon name="chevron" size={18}/></button>
    <div ref={list} id={`${id}-options`} role="listbox" aria-labelledby={`${id}-label`} className="listing-dropdown-options" hidden={!expanded}>
      {entries.map(([value, label], index) => <button key={value} type="button" id={`${id}-option-${index}`} role="option" tabIndex={-1} aria-selected={group.value === value} data-focused={active === index ? '' : undefined} onPointerDown={event => { if (event.pointerType === 'mouse') event.preventDefault(); }} onClick={() => choose(index)}>
        <span>{label}</span><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m5 12 4 4L19 6"/></svg>
      </button>)}
    </div>
  </div>;
}

/** One navbar search with native, nonmodal refinements beneath its trigger. */
export function ListingSearch({board, inputRef, onInteract}: {
  board: BoardViewModel; inputRef: RefObject<HTMLInputElement | null>; onInteract: () => void;
}) {
  const search = useRef<HTMLFormElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  const [expandedFilter, setExpandedFilter] = useState('');
  const [draft, setDraft] = useState(board.query);
  const pending = useRef<ReturnType<typeof setTimeout> | null>(null);
  const composing = useRef(false);
  const pendingReveal = useRef<boolean | null>(null);
  const cancelPending = useCallback(() => {
    if (pending.current !== null) clearTimeout(pending.current);
    pending.current = null;
  }, []);
  const count = [board.topic, board.format].filter(Boolean).length;
  const close = () => panel.current?.hidePopover();
  const closeToTrigger = () => {
    close();
    search.current?.querySelector<HTMLButtonElement>('.listing-filter-toggle')?.focus({preventScroll: true});
  };
  const applyQuery = (value: string, reveal?: boolean) => {
    cancelPending();
    if (reveal !== undefined) {
      if (value === board.query) revealResults(reveal);
      else pendingReveal.current = reveal;
    }
    board.setQuery(value);
  };
  const editQuery = (value: string) => {
    cancelPending();
    setDraft(value);
    if (composing.current) return;
    pending.current = setTimeout(() => {
      pending.current = null;
      // A pending search must never undo event/auxiliary navigation.
      if (!search.current?.getClientRects().length || !search.current.parentElement?.contains(document.activeElement) || new URLSearchParams(location.search).has('event')) return;
      board.setQuery(value);
    }, 350);
  };
  const clear = () => {
    cancelPending(); pendingReveal.current = null; setDraft('');
    board.clear(); close(); inputRef.current?.focus({preventScroll: true});
  };
  const positionPanel = () => {
    const rect = search.current?.getBoundingClientRect();
    if (!rect || !panel.current) return;
    const mobile = matchMedia('(max-width: 600px)').matches;
    const width = Math.min(mobile ? innerWidth - 24 : rect.width, 520, innerWidth - 24);
    panel.current.style.setProperty('--filter-width', `${width}px`);
    panel.current.style.setProperty('--filter-left', `${mobile ? (innerWidth - width) / 2 : Math.max(12, Math.min(rect.right - width, innerWidth - width - 12))}px`);
    panel.current.style.setProperty('--filter-top', `${rect.bottom + 8}px`);
  };

  useLayoutEffect(() => {
    cancelPending();
    setDraft(board.query);
    const reveal = pendingReveal.current;
    pendingReveal.current = null;
    if (reveal !== null) revealResults(reveal);
  }, [board.query, cancelPending]);
  useEffect(() => cancelPending, [cancelPending]);
  useEffect(() => {
    const mobile = matchMedia('(max-width: 600px)');
    const changeLayout = () => {
      const focusedInside = panel.current?.contains(document.activeElement);
      panel.current?.hidePopover();
      if (focusedInside) search.current?.querySelector<HTMLButtonElement>('.listing-filter-toggle')?.focus({preventScroll: true});
    };
    mobile.addEventListener('change', changeLayout);
    return () => mobile.removeEventListener('change', changeLayout);
  }, []);
  useLayoutEffect(() => {
    if (!board.reading) return;
    cancelPending(); pendingReveal.current = null; setDraft(board.query);
    panel.current?.hidePopover();
  }, [board.reading, board.query, cancelPending]);
  useLayoutEffect(() => {
    const measure = () => {
      // Auxiliary routes hide the mounted board without changing reading state.
      if (!search.current?.getClientRects().length) { cancelPending(); panel.current?.hidePopover(); }
      else positionPanel();
    };
    const observer = new ResizeObserver(measure);
    if (search.current) observer.observe(search.current);
    const masthead = search.current?.closest('.warm-masthead');
    if (masthead) observer.observe(masthead);
    return () => observer.disconnect();
  }, [cancelPending]);
  useEffect(() => {
    if (!open) return;
    window.addEventListener('resize', positionPanel);
    window.addEventListener('scroll', positionPanel, {passive: true});
    return () => {
      window.removeEventListener('resize', positionPanel);
      window.removeEventListener('scroll', positionPanel);
    };
  }, [open]);

  const groups = [
    {label: 'Interest', reset: 'All interests', options: topics, value: board.topic, change: board.setTopic},
    {label: 'Attendance', reset: 'Any attendance', options: formats, value: board.format, change: board.setFormat},
  ];
  return <div className="listing-navbar-search" hidden={board.reading} onBlurCapture={event => {
    if (event.relatedTarget instanceof Node && event.currentTarget.contains(event.relatedTarget)) return;
    // Do not filter the row a visitor is about to click, or carry a delayed
    // update into another page. A committed query remains available on Back.
    cancelPending(); composing.current = false; setDraft(board.query);
  }}>
    <form ref={search} className="listing-search-bar" role="search" aria-label="Search events" onSubmit={event => {
      event.preventDefault();
      if (composing.current) return;
      close(); applyQuery(draft, false);
    }}>
      <label className="listing-search">
        <span className="sr-only">Search events</span><Icon name="search" size={18}/>
        <input ref={inputRef} type="search" placeholder="Search events" value={draft} onFocus={onInteract}
          onChange={event => editQuery(event.target.value)}
          onCompositionStart={() => { composing.current = true; cancelPending(); }}
          onCompositionEnd={event => { composing.current = false; editQuery(event.currentTarget.value); }}/>
      </label>
      <button type="button" className="listing-filter-toggle" aria-label={`Filters${count ? `, ${count} active` : ''}`} popoverTarget="listing-filter-panel" aria-expanded={open} aria-controls="listing-filter-panel" data-active={count ? '' : undefined}>
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" aria-hidden="true"><path d="M4 7h5m4 0h7M4 17h9m4 0h3"/><circle cx="11" cy="7" r="2"/><circle cx="15" cy="17" r="2"/></svg>
        <span>Filters{count > 0 && <span className="listing-filter-count"> {count}</span>}</span><Icon name="chevron" size={12}/>
      </button>
    </form>
    <p className="sr-only" role="status">{board.data ? `${board.filtered.length} upcoming ${board.filtered.length === 1 ? 'event' : 'events'}${board.hasFilters ? ` ${board.filtered.length === 1 ? 'matches' : 'match'} your search and filters` : ''}.` : ''}</p>
    <div ref={panel} id="listing-filter-panel" className="listing-filter-panel" popover="auto" role="region" aria-label="Event filters" onBeforeToggle={event => { if (event.newState === 'open') { onInteract(); positionPanel(); } }} onToggle={event => { setOpen(event.newState === 'open'); if (event.newState === 'closed') setExpandedFilter(''); }}>
      <div className="listing-filter-mobile-heading">
        <h2>Filters</h2>
        <button type="button" aria-label="Close filters" onClick={closeToTrigger}><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" aria-hidden="true"><path d="m6 6 12 12M6 18 18 6"/></svg></button>
      </div>
      <div className="listing-filter-fields">
        {groups.map(group => <label className="listing-filter-field" key={group.label}>
          <span>{group.label}</span>
          <select value={group.value} data-active={group.value ? '' : undefined} onChange={event => { applyQuery(draft); group.change(event.target.value); }}>
            {Object.entries({'': group.reset, ...group.options}).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
          </select>
        </label>)}
        {groups.map(group => <MobileFilterDropdown key={group.label} group={{...group, change: value => { applyQuery(draft); group.change(value); }}} expanded={expandedFilter === group.label} onExpand={value => setExpandedFilter(value ? group.label : '')}/>)}
      </div>
      <div className="listing-filter-footer">
        <p>{board.data ? `${board.filtered.length} ${board.filtered.length === 1 ? 'event' : 'events'}` : 'Loading events…'}</p>
        <button type="button" className="listing-reset" disabled={!board.hasFilters && !draft.trim()} onClick={clear}>Clear all</button>
        <button type="button" className="listing-show-results" onClick={() => { applyQuery(draft, true); close(); }}>Show results</button>
      </div>
    </div>
  </div>;
}

/** Calendar and recent discoveries share one bounded sticky rail. */
export function ListingTools({board, today, collapse, onExpand}: {
  board: BoardViewModel; today: string; collapse: boolean; onExpand: () => void;
}) {
  const rail = useRef<HTMLDivElement>(null);
  const sideRail = useRef<HTMLDivElement>(null);
  const measure = useCallback(() => {
    const masthead = document.querySelector('.warm-masthead');
    // Preserve the last real dimensions while an auxiliary route hides the board.
    if (!masthead?.getClientRects().length || !rail.current?.getClientRects().length) return;
    const header = masthead.getBoundingClientRect().height;
    const railHeight = rail.current.getBoundingClientRect().height;
    const root = document.documentElement;
    root.style.setProperty('--listing-header-top', `${header + 24}px`);
    root.style.setProperty('--listing-tools-top', `${header + 12}px`);
    // Updating the header variables first lets viewport bounds settle before
    // measuring the combined phone rail used for unobscured date/card landings.
    const height = matchMedia('(max-width: 1099px)').matches ? sideRail.current?.getBoundingClientRect().height || railHeight : 0;
    root.style.setProperty('--listing-scroll-top', `${header + height + 24}px`);
    rail.current.style.setProperty('--listing-panel-top', `${header + railHeight + 24}px`);
  }, []);
  // Run before the parent restores a section, including a resize while hidden.
  useLayoutEffect(() => { measure(); });
  useLayoutEffect(() => {
    const masthead = document.querySelector('.warm-masthead');
    const observer = new ResizeObserver(measure);
    if (masthead) observer.observe(masthead);
    if (rail.current) observer.observe(rail.current);
    if (sideRail.current) observer.observe(sideRail.current);
    window.addEventListener('resize', measure);
    return () => {
      observer.disconnect();
      window.removeEventListener('resize', measure);
      document.documentElement.style.removeProperty('--listing-header-top');
      document.documentElement.style.removeProperty('--listing-tools-top');
      document.documentElement.style.removeProperty('--listing-scroll-top');
    };
  }, [measure]);
  const expand = () => {
    onExpand();
    if (matchMedia('(min-width: 1100px) and (min-height: 600px)').matches) return;
    const rect = rail.current?.getBoundingClientRect();
    const top = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--listing-tools-top')) || 68;
    if (rect && rect.top > top + 1) window.scrollBy({top: rect.top - top, behavior: 'instant'});
  };
  return <div className="listing-side-rail" ref={sideRail} hidden={board.reading}>
    <LocationBrowse board={board}/>
    <div className="listing-tools" ref={rail}>
      <ListingCalendar events={board.filtered} today={today} loaded={!!board.data} hidden={board.reading} filtered={board.hasFilters} collapse={collapse} onExpand={expand}/>
    </div>
    
  </div>;
}
