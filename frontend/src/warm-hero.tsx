import {useEffect, useRef, useState, type CSSProperties, type RefObject} from 'react';
import type {BoardViewModel} from './App';
import {usePosterMotion} from './warm-poster-motion';
import {useHeroTyping} from './warm-hero-typing';
import {useBrandEntrance, useBrandOpening} from './brand-loading';

/** A stationary hit target lets the button surface follow the pointer safely. */
export function WarmHero({events, typingProgress, refined = false, interactive = false}: {events: BoardViewModel['filtered']; typingProgress: RefObject<number>; refined?: boolean; interactive?: boolean}) {
  const [failed, setFailed] = useState<string[]>([]);
  const seen = new Set<string>();
  const posters = events.filter(event => {
    if (event.section !== 'upcoming' || !event.image_url || failed.includes(event.image_url) || seen.has(event.image_url)) return false;
    try {
      const url = new URL(event.image_url);
      if (!/^https?:$/.test(url.protocol) || url.username || url.password) return false;
    } catch { return false; }
    seen.add(event.image_url);
    return true;
  }).slice(0, 7);
  const slots = [3, 1, 5, 0, 6, 2, 4];
  const [paused, setPaused] = useState(() => {
    try { return sessionStorage.getItem('communit:poster-motion-paused') === 'true'; } catch { return false; }
  });
  const opening = useBrandOpening();
  const stage = usePosterMotion(posters.map(event => event.image_url).join('|'), paused || opening, refined, interactive);
  const typing = useHeroTyping(typingProgress, paused, opening);
  const {finishHero} = useBrandEntrance();
  useEffect(() => {
    if (opening) return;
    if (typing.phase === 'static') { finishHero(); return; }
    if (typing.phase !== 'complete') return;
    // Let the completed brand phrase be read before a fresh section-link arrival.
    const timer = window.setTimeout(finishHero, 300);
    return () => window.clearTimeout(timer);
  }, [opening, typing.phase, finishHero]);
  const [typedLead, typedWord] = typing.text.split('\n');
  const toggleMotion = () => setPaused(previous => {
    try { sessionStorage.setItem('communit:poster-motion-paused', String(!previous)); } catch { /* Optional preference storage. */ }
    return !previous;
  });
  const surface = useRef<HTMLSpanElement>(null);
  const frame = useRef(0);
  const quiet = useRef<MediaQueryList | null>(null);
  const reset = () => {
    cancelAnimationFrame(frame.current);
    surface.current?.style.removeProperty('transform');
  };
  useEffect(() => {
    const query = matchMedia('(prefers-reduced-motion: reduce), (forced-colors: active), (hover: none), (pointer: coarse)');
    quiet.current = query;
    query.addEventListener('change', reset);
    window.addEventListener('scroll', reset, {passive: true});
    window.addEventListener('blur', reset);
    window.addEventListener('resize', reset);
    document.addEventListener('visibilitychange', reset);
    return () => {
      reset();
      query.removeEventListener('change', reset);
      window.removeEventListener('scroll', reset);
      window.removeEventListener('blur', reset);
      window.removeEventListener('resize', reset);
      document.removeEventListener('visibilitychange', reset);
    };
  }, []);
  const browse = () => {
    reset();
    const heading = document.querySelector<HTMLElement>('#warm-board-title');
    heading?.focus({preventScroll: true});
    heading?.scrollIntoView({block: 'start', behavior: quiet.current?.matches ? 'instant' : 'smooth'});
  };
  return <section className="warm-hero" aria-labelledby="warm-hero-title" data-poster-interactive={interactive && !paused && !opening || undefined}>
    <div ref={stage} className="warm-hero-posters" aria-hidden="true">
      {posters.map((event, index) => <div className="warm-hero-poster" key={event.image_url} data-slot={slots[index]}
        style={{'--poster-slot': slots[index]} as CSSProperties}>
        <div className="warm-hero-poster-surface"><img src={event.image_url!} alt="" draggable={false} decoding="async" referrerPolicy="no-referrer"
          onLoad={event => {event.currentTarget.style.opacity = '1';}}
          onError={() => setFailed(previous => previous.includes(event.image_url!) ? previous : [...previous, event.image_url!])}/></div>
      </div>)}
    </div>
    <div className="warm-hero-copy">
      <h2 id="warm-hero-title" ref={typing.heading} className="warm-type-heading" aria-label="Find your next community" data-typing-phase={typing.phase}>
        <span className="warm-type-reserve" aria-hidden="true">Find your next<br/><span>community</span></span>
        <span className="warm-type-text" aria-hidden="true">{typedLead}{typedWord !== undefined && <><br/><span className="warm-type-accent">{typedWord}</span></>}</span>
      </h2>
      <p>{refined ? 'Tech meetups, workshops and competitions across the Philippines.' : <>Something to learn. People to meet.<br/>Tech events across the Philippines and online.</>}</p>
      <button className="warm-magnetic" onClick={browse}
        onPointerMove={event => {
          if (event.pointerType !== 'mouse' || quiet.current?.matches || document.hidden) return;
          const rect = event.currentTarget.getBoundingClientRect();
          const x = Math.max(-10, Math.min(10, (event.clientX - rect.left - rect.width / 2) * .16));
          const y = Math.max(-6, Math.min(6, (event.clientY - rect.top - rect.height / 2) * .16));
          cancelAnimationFrame(frame.current);
          frame.current = requestAnimationFrame(() => {
            if (surface.current) surface.current.style.transform = `translate(${x}px, ${y}px)`;
          });
        }} onPointerLeave={reset} onPointerCancel={reset} onPointerDown={reset} onBlur={reset}>
        <span ref={surface} className="warm-magnetic-surface">Browse events<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true"><path d="M12 4v16m-6-6 6 6 6-6"/></svg></span>
      </button>
    </div>
    {!refined && (posters.length > 1 || !['complete', 'static'].includes(typing.phase)) && <button className="warm-poster-toggle" onClick={toggleMotion} aria-label={paused ? 'Play hero motion' : 'Pause hero motion'}>
      <svg width="14" height="14" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">{paused ? <path d="m6 3 10 7-10 7Z"/> : <path d="M6 3v14M14 3v14"/>}</svg>
      {paused ? 'Play motion' : 'Pause motion'}
    </button>}
    {!refined && <p className="warm-hero-footnote">Meetups, workshops & competitions</p>}
  </section>;
}
