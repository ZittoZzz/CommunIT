import {createContext, useContext, useLayoutEffect, useRef} from 'react';
import {eventVenue, detailText, type Competition, type BoardViewModel} from './App';
import './location-browse.css';

export const LocationContext = createContext({location: '', selectLocation: (_value: string) => {}});

export function eventLocation(event: Competition): string | null {
  if (!['in_person', 'hybrid'].includes(event.format)) return null;
  const city = eventVenue(event)?.city;
  const place = detailText(city || event.region)?.trim().replace(/\s+/g, ' ');
  if (!place || /^(?:philippines|online|unknown|international|global|nationwide)$/i.test(place)) return null;
  if (/^(?:NCR|National Capital Region|Metro Manila)$/i.test(place)) return 'NCR';
  // Merge spelling variants only; never infer a city from a venue or organizer.
  return place;
}

function visitResults() {
  const heading = document.getElementById('warm-board-title');
  if (!heading) return;
  heading.focus({preventScroll: true});
  const header = document.querySelector('.warm-masthead')?.getBoundingClientRect().height || 64;
  window.scrollTo({top: Math.max(0, window.scrollY + heading.getBoundingClientRect().top - header - 24),
    behavior: matchMedia('(prefers-reduced-motion: reduce), (forced-colors: active)').matches ? 'instant' : 'smooth'});
}

export function LocationBrowse({board}: {board: BoardViewModel}) {
  const {location, selectLocation} = useContext(LocationContext);
  const pending = useRef(false);
  const counts = new Map<string, number>();
  for (const event of board.data?.events || []) {
    if (event.section !== 'upcoming') continue;
    const place = eventLocation(event);
    if (place) counts.set(place, (counts.get(place) || 0) + 1);
  }
  const places = [...counts].sort(([a], [b]) => a.localeCompare(b));
  useLayoutEffect(() => {
    if (!pending.current || board.reading) return;
    pending.current = false;
    const frame = requestAnimationFrame(visitResults);
    return () => cancelAnimationFrame(frame);
  }, [location, board.reading]);
  const choose = (value: string) => {
    if (location === value) {visitResults(); return;}
    pending.current = true;
    selectLocation(value);
  };
  return <section id="locations" className="location-browse" aria-labelledby="locations-title" hidden={board.reading}>
    <div className="location-surface">
      <div className="location-heading"><h2 id="locations-title">Browse by location</h2></div>
      {!board.data ? <div className="location-status" role="status"><p>{board.error ? 'Locations couldn’t be loaded.' : 'Loading event locations…'}</p>{board.error && <button onClick={() => void board.load()}>Try again</button>}</div>
        : places.length ? <div className="location-tokens" role="group" aria-label="Event locations">
          <button type="button" aria-pressed={!location} onClick={() => choose('')}>All locations</button>
          {places.map(([place, count]) => <button type="button" key={place} aria-pressed={location === place} onClick={() => choose(place)} aria-label={`${place}, ${count} upcoming ${count === 1 ? 'event' : 'events'}`}>
            <span>{place}</span><span className="location-count" aria-hidden="true">{count}</span>
          </button>)}
        </div> : <p className="location-status">No confirmed places to browse yet. Explore all upcoming events below.</p>}
      {places.some(([place]) => place === 'NCR') && <p className="location-note">NCR includes listings without a confirmed city. Counts show all upcoming events in each location.</p>}
    </div>
  </section>;
}

export function LocationResult({board}: {board: BoardViewModel}) {
  const {location, selectLocation} = useContext(LocationContext);
  if (!location) return null;
  return <div className="location-result">
    <span role="status">{board.filtered.length} {board.filtered.length === 1 ? 'event' : 'events'} in <strong>{location}</strong></span>
    <button type="button" onClick={() => {selectLocation(''); requestAnimationFrame(visitResults);}}>All locations<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" aria-hidden="true"><path d="m6 6 12 12M18 6 6 18"/></svg></button>
  </div>;
}
