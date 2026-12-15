import {createContext, useContext, useEffect, useLayoutEffect, useRef, useState} from 'react';
import {createPortal} from 'react-dom';
import {eventVenue, detailText, type Competition, type BoardViewModel} from './App';
import './location-browse.css';

export const LocationContext = createContext({location: '', selectLocation: (_value: string) => {}});

const metroCities = ['Manila', 'Quezon City', 'Caloocan', 'Las Piñas', 'Makati', 'Malabon', 'Mandaluyong', 'Marikina', 'Muntinlupa', 'Navotas', 'Parañaque', 'Pasay', 'Pasig', 'San Juan', 'Taguig', 'Valenzuela', 'Pateros'];
const placeKey = (value: string) => value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/^city of /, '').replace(/ city$/, '').trim();
const metroNames = new Map(metroCities.map(city => [placeKey(city), city]));
function cleanPlace(value: string | null | undefined): string | null {
  const place = detailText(value)?.trim().replace(/\s+/g, ' ');
  if (!place || /^(?:philippines|online|unknown|international|global|nationwide)$/i.test(place)) return null;
  if (/^(?:NCR|National Capital Region|Metro Manila)$/i.test(place)) return 'Metro Manila';
  return place.replace(/^Region\s+[IVX\d]+\s*[—–-]\s*/i, '');
}

// Geography classifies an evidenced locality; it never supplies a missing city.
// Membership sources are recorded in data/location-drilldown-2026-12-11/review.md.
function eventArea(event: Competition): {area: string; city: string | null} | null {
  if (!['in_person', 'hybrid'].includes(event.format)) return null;
  const city = cleanPlace(eventVenue(event)?.city);
  const metro = city && metroNames.get(placeKey(city));
  if (metro) return {area: 'Metro Manila', city: metro};
  if (city === 'Metro Manila') return {area: city, city: null};
  if (city && /^(?:cebu|lapu-lapu|mandaue)$/.test(placeKey(city))) return {area: 'Central Visayas', city};
  const region = cleanPlace(event.region);
  const area = region || city;
  return area ? {area, city: city && city !== area ? city : null} : null;
}
const selection = (area: string, city = '') => JSON.stringify([area, city]);
function selectedPlace(value: string): [string, string] {
  if (!value) return ['', ''];
  try { return JSON.parse(value); } catch { return [value, '']; }
}
export function matchesLocation(event: Competition, value: string): boolean {
  if (!value) return true;
  const [area, city] = selectedPlace(value);
  const place = eventArea(event);
  return place?.area === area && (!city || place.city === city);
}

let cancelLocationScroll: (() => void) | undefined;
function visitResults() {
  cancelLocationScroll?.();
  const heading = document.getElementById('warm-board-title');
  if (!heading) return;
  heading.focus({preventScroll: true});
  const header = document.querySelector('.warm-masthead')?.getBoundingClientRect().height || 64;
  const top = Math.min(Math.max(0, window.scrollY + heading.getBoundingClientRect().top - header - 24),
    Math.max(0, document.documentElement.scrollHeight - innerHeight));
  if (matchMedia('(prefers-reduced-motion: reduce), (forced-colors: active)').matches) {
    window.scrollTo({top, behavior: 'instant'});
    return;
  }
  const from = window.scrollY;
  if (Math.abs(top - from) < 1) return;
  // About twice the measured native scroll duration for this location journey.
  const duration = 860;
  const start = performance.now();
  let frame = 0;
  const interruptions = ['wheel', 'touchstart', 'pointerdown', 'keydown', 'popstate', 'pagehide'] as const;
  const stop = () => {
    cancelAnimationFrame(frame);
    interruptions.forEach(type => window.removeEventListener(type, stop));
    if (cancelLocationScroll === stop) cancelLocationScroll = undefined;
  };
  cancelLocationScroll = stop;
  interruptions.forEach(type => window.addEventListener(type, stop, {passive: true}));
  const tick = (now: number) => {
    const progress = Math.min(1, (now - start) / duration);
    const eased = progress * progress * (3 - 2 * progress);
    window.scrollTo({top: from + (top - from) * eased, behavior: 'instant'});
    if (progress < 1) frame = requestAnimationFrame(tick);
    else stop();
  };
  frame = requestAnimationFrame(tick);
}

function Chevron({back = false}: {back?: boolean}) {
  return <svg className={back ? 'location-chevron back' : 'location-chevron'} width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" aria-hidden="true"><path d="m9 5 7 7-7 7"/></svg>;
}

function placeCount(count: number) {
  return `${count} upcoming ${count === 1 ? 'event' : 'events'}`;
}

export function LocationBrowse({board}: {board: BoardViewModel}) {
  const {location, selectLocation} = useContext(LocationContext);
  const pending = useRef<'results' | 'back' | 'list' | null>(null);
  const viewRef = useRef<HTMLDivElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const motionRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const animation = useRef<Animation | null>(null);
  const transition = useRef(0);
  const entering = useRef(false);
  const direction = useRef<'forward' | 'back'>('forward');
  const resetScroll = useRef(false);
  const [mobile, setMobile] = useState(() => matchMedia('(max-width: 600px)').matches);
  const [slot, setSlot] = useState<HTMLElement | null>(null);
  const [open, setOpen] = useState(false);
  const [visible, setVisible] = useState(false);
  const [view, setView] = useState('');
  const [area, city] = selectedPlace(location);
  const drilled = area ? view : '';
  useEffect(() => () => {transition.current++; animation.current?.cancel(); cancelLocationScroll?.();}, []);
  useEffect(() => {
    const media = matchMedia('(max-width: 600px)');
    const update = () => setMobile(media.matches);
    media.addEventListener('change', update);
    return () => media.removeEventListener('change', update);
  }, []);
  useLayoutEffect(() => {
    if (!mobile) {setSlot(null); return;}
    setSlot(document.getElementById('mobile-location-slot'));
  }, [mobile]);
  useEffect(() => {
    if (area || !view) return;
    resetScroll.current = true;
    setView('');
  }, [area, view]);
  useEffect(() => {
    if (!mobile) return;
    const update = () => {
      const start = document.getElementById('events');
      const results = document.getElementById('results');
      const showing = !board.reading && !!start && !!results && start.getBoundingClientRect().top < innerHeight * .5 && results.getBoundingClientRect().bottom > innerHeight * .25;
      setVisible(showing);
      if (!showing) setOpen(false);
    };
    update();
    window.addEventListener('scroll', update, {passive: true});
    window.addEventListener('resize', update);
    const resize = new ResizeObserver(update);
    resize.observe(document.body);
    return () => {window.removeEventListener('scroll', update); window.removeEventListener('resize', update); resize.disconnect();};
  }, [mobile, board.reading]);
  useEffect(() => {
    if (!mobile) return;
    const sync = () => { if (window.location.hash === '#locations') setOpen(true); };
    sync();
    window.addEventListener('hashchange', sync);
    return () => window.removeEventListener('hashchange', sync);
  }, [mobile]);
  useEffect(() => {
    if (!open) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    document.getElementById('location-sheet')?.querySelector<HTMLElement>('button')?.focus({preventScroll: true});
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      setOpen(false);
      buttonRef.current?.focus({preventScroll: true});
    };
    document.addEventListener('keydown', onKey);
    return () => {document.body.style.overflow = previous; document.removeEventListener('keydown', onKey);};
  }, [open]);
  const groups = new Map<string, {count: number; cities: Map<string, number>}>();
  const seen = new Set<string>();
  for (const event of board.data?.events || []) {
    if (event.section !== 'upcoming' || seen.has(event.id)) continue;
    seen.add(event.id);
    const place = eventArea(event);
    if (!place) continue;
    const group = groups.get(place.area) || {count: 0, cities: new Map<string, number>()};
    group.count++;
    if (place.city) group.cities.set(place.city, (group.cities.get(place.city) || 0) + 1);
    groups.set(place.area, group);
  }
  const current = groups.get(drilled || area);
  const places = [...(drilled ? current?.cities || new Map<string, number>() : groups)].map(([name, value]) => [name, typeof value === 'number' ? value : value.count] as const).sort(([a, aCount], [b, bCount]) => bCount - aCount || a.localeCompare(b));
  const total = [...groups.values()].reduce((sum, group) => sum + group.count, 0);
  const updateFade = () => {
    const scroller = scrollRef.current;
    if (!scroller) return;
    scroller.parentElement?.classList.toggle('has-more', scroller.scrollHeight - scroller.clientHeight - scroller.scrollTop > 4);
  };
  useLayoutEffect(() => {
    cancelLocationScroll?.();
    const scroller = scrollRef.current;
    const motion = motionRef.current;
    if (resetScroll.current && scroller) {scroller.scrollTop = 0; resetScroll.current = false;}
    if (entering.current && motion) {
      entering.current = false;
      animation.current?.cancel();
      const enter = direction.current === 'back' ? '-24px' : '24px';
      animation.current = motion.animate(
        [{opacity: 0, transform: `translateX(${enter})`}, {opacity: 1, transform: 'none'}],
        {duration: 220, easing: 'cubic-bezier(.16, 1, .3, 1)'},
      );
    }
    updateFade();
    if (!pending.current || board.reading) return;
    const destination = pending.current;
    pending.current = null;
    if (destination === 'results') {
      const frame = requestAnimationFrame(visitResults);
      return () => cancelAnimationFrame(frame);
    }
    const focusTarget = destination === 'back'
      ? viewRef.current?.querySelector<HTMLButtonElement>('.location-back')
      : viewRef.current?.querySelector<HTMLButtonElement>('[aria-pressed="true"]');
    focusTarget?.focus({preventScroll: true});
  }, [location, view, board.reading, board.data]);
  const shift = async (next: string) => {
    if (next === view) return true;
    const sequence = ++transition.current;
    animation.current?.cancel();
    entering.current = false;
    const quiet = matchMedia('(prefers-reduced-motion: reduce), (forced-colors: active)').matches;
    if (!quiet && motionRef.current) {
      animation.current = motionRef.current.animate(
        [{opacity: 1, transform: 'none'}, {opacity: 0, transform: `translateX(${next ? '-24px' : '24px'})`}],
        {duration: 140, easing: 'ease-in', fill: 'forwards'},
      );
      await animation.current.finished.catch(() => {});
      if (sequence !== transition.current) return false;
      entering.current = true;
      direction.current = next ? 'forward' : 'back';
    }
    resetScroll.current = true;
    pending.current = next ? 'back' : 'list';
    setView(next);
    return true;
  };
  const openArea = async (place: string) => {
    if (!await shift(place)) return;
    selectLocation(selection(place));
  };
  const pick = (value: string) => {
    if (mobile) setOpen(false);
    if (location === value) {visitResults(); return;}
    pending.current = 'results';
    selectLocation(value);
  };
  const clearLocation = async () => {
    if (drilled && !await shift('')) return;
    if (!location) return;
    pending.current = 'list';
    selectLocation('');
  };
  const rows = !board.data ? <div className="location-status" role="status"><p>{board.error ? 'Locations couldn’t be loaded.' : 'Loading event locations…'}</p>{board.error && <button type="button" onClick={() => void board.load()}>Try again</button>}</div>
    : groups.size || drilled ? <div role="group" aria-label={drilled ? `Locations in ${drilled}` : 'Event areas'}>
      {drilled && <div className="location-drill-head"><button type="button" className="location-back" aria-label={`Back to all areas from ${drilled}`} onClick={() => void shift('')}><Chevron back/><span>{drilled}</span></button></div>}
      {drilled
        ? <button type="button" className="location-row" aria-pressed={!city} aria-label={`All ${drilled}, ${placeCount(current?.count || 0)}`} onClick={() => pick(selection(drilled))}><span>All {drilled}</span><span className="location-row-meta" aria-hidden="true">{current?.count || 0}</span></button>
        : <button type="button" className="location-row" aria-pressed={!area} aria-label={`All locations, ${placeCount(total)}`} onClick={() => void clearLocation()}><span>All locations</span><span className="location-row-meta" aria-hidden="true">{total}</span></button>}
      {places.map(([place, count]) => <button type="button" className="location-row" key={`${drilled}:${place}`} aria-pressed={drilled ? city === place : area === place} aria-label={`${place}, ${placeCount(count)}`} onClick={() => drilled ? pick(selection(drilled, place)) : void openArea(place)}>
        <span>{place}</span><span className="location-row-meta" aria-hidden="true">{count}{!drilled && <Chevron/>}</span>
      </button>)}
    </div> : <p className="location-status">No locations available yet.</p>;
  const card = <div className="location-rail-card">
    <div className="location-rail-heading"><h2 id="locations-title">Location</h2>{(area || city) && <button type="button" className="location-rail-clear" onClick={() => void clearLocation()}>Clear</button>}</div>
    <div className="location-view" ref={viewRef}><div className="location-scroll" ref={scrollRef} onScroll={updateFade}><div className="location-motion" ref={motionRef}>{rows}</div></div></div>
  </div>;
  if (mobile) {
    const button = <button ref={buttonRef} id="locations" type="button" className="mobile-location-button" hidden={board.reading || !visible} data-active={area ? '' : undefined} aria-expanded={open} aria-controls="location-sheet" aria-label={area ? `Locations, ${city || area} selected` : 'Locations'} onClick={() => setOpen(value => !value)}>
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M12 21s7-5.4 7-11a7 7 0 1 0-14 0c0 5.6 7 11 7 11z"/><circle cx="12" cy="10" r="2.2"/></svg>
    </button>;
    return createPortal(<>
      {slot && createPortal(button, slot)}
      <div className="location-backdrop" hidden={!open} onClick={() => {setOpen(false); buttonRef.current?.focus({preventScroll: true});}}/>
      <div className="location-sheet" id="location-sheet" role="dialog" aria-modal="true" aria-labelledby="locations-title" hidden={!open}>{card}</div>
    </>, document.body);
  }
  return <section id="locations" className="location-rail" aria-labelledby="locations-title">{card}</section>;
}

export function LocationResult({board}: {board: BoardViewModel}) {
  const {location} = useContext(LocationContext);
  if (!location) return null;
  return <p className="location-result" role="status">{board.filtered.length} {board.filtered.length === 1 ? 'event' : 'events'} in <strong>{selectedPlace(location)[1] || selectedPlace(location)[0]}</strong></p>;
}
