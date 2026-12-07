import {useEffect, useRef, useState, type CSSProperties} from 'react';
import {detailText, eventDay, locationLabel, type BoardViewModel} from './App';
import './hero-showcase.css';

const dayFormat = new Intl.DateTimeFormat('en-PH', {month: 'short', day: 'numeric', timeZone: 'Asia/Manila'});

export function HeroShowcase({events, paused: suspended = false, preparing = false}: {events: BoardViewModel['filtered']; paused?: boolean; preparing?: boolean}) {
  const [failed, setFailed] = useState<string[]>([]);
  const seen = new Set<string>();
  const previews = events.filter(event => {
    if (event.section !== 'upcoming' || !eventDay(event) || !event.image_url || failed.includes(event.image_url) || seen.has(event.image_url)) return false;
    try {
      const url = new URL(event.image_url);
      if (!/^https?:$/.test(url.protocol) || url.username || url.password) return false;
    } catch { return false; }
    seen.add(event.image_url);
    return true;
  }).slice(0, 6);

  return <PreviewSlides key={previews.map(event => `${event.id}:${event.image_url}`).join('|')} previews={previews} suspended={suspended || preparing} onImageError={url => setFailed(previous => [...previous, url])}/>;
}

function PreviewSlides({previews, suspended, onImageError}: {suspended: boolean; previews: BoardViewModel['filtered']; onImageError: (url: string) => void}) {
  const [visible, setVisible] = useState(false);
  const [available, setAvailable] = useState(false);
  const [quiet, setQuiet] = useState(() => matchMedia('(prefers-reduced-motion: reduce), (forced-colors: active)').matches);
  const root = useRef<HTMLElement>(null);
  const multiple = previews.length > 1;
  const shown = quiet ? previews.slice(0, 2) : previews;
  const slides = multiple && !quiet ? [...shown, ...shown] : shown;

  useEffect(() => {
    const preference = matchMedia('(prefers-reduced-motion: reduce), (forced-colors: active)');
    const changed = () => setQuiet(preference.matches);
    const availability = () => setAvailable(!document.hidden && !root.current?.closest('[inert]'));
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting), {threshold: .15});
    if (root.current) observer.observe(root.current);
    const opening = root.current?.closest('.intro-page');
    const mutation = new MutationObserver(availability);
    if (opening) mutation.observe(opening, {attributes: true, attributeFilter: ['inert']});
    preference.addEventListener('change', changed);
    document.addEventListener('visibilitychange', availability);
    availability();
    return () => { observer.disconnect(); mutation.disconnect(); preference.removeEventListener('change', changed); document.removeEventListener('visibilitychange', availability); };
  }, []);

  const running = !suspended && multiple && !quiet && visible && available;
  return <section ref={root} className="hero-preview" aria-labelledby="hero-preview-title" hidden={!previews.length}>
    <header className="hero-preview-heading">
      <h2 id="hero-preview-title">Upcoming event previews</h2>
      <p>See something you like? Find the details in the list below.</p>
    </header>
    <div className="hero-preview-window">
    <div className="hero-preview-track" data-loop={multiple && !quiet || undefined} data-running={running || undefined} data-quiet={quiet || undefined}
      style={{'--preview-count': shown.length, '--preview-duration': `${shown.length * 10.5}s`} as CSSProperties}>
      {slides.map((event, index) => {
        const day = eventDay(event)!;
        const location = locationLabel(event, false);
        const organizer = detailText(event.organizer);
        return <figure className="hero-preview-event" key={`${index}-${event.id}`} aria-hidden={index >= shown.length || undefined}>
          <div className="hero-preview-image"><img src={event.image_url!} alt="" draggable={false} onError={() => onImageError(event.image_url!)}/></div>
          <figcaption>
            <p className="hero-preview-meta"><time dateTime={day}>{dayFormat.format(new Date(`${day}T12:00:00+08:00`))}</time>{location && <> · {location}</>}</p>
            <h3>{event.name}</h3>
            {organizer && <p className="hero-preview-organizer">{organizer}</p>}
          </figcaption>
        </figure>;
      })}
    </div>
    </div>
  </section>;
}

