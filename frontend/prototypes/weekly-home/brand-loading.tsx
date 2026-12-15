import {createContext, useCallback, useContext, useEffect, useLayoutEffect, useMemo, useRef, useState, type ReactNode} from 'react';
import './brand-loading.css';
import {listingSection, publicReadingView} from './navigation';

const sessionKey = 'communit:brand-opening-seen:v2';
export function rememberBrandEntrance() {
  try { sessionStorage.setItem(sessionKey, 'true'); } catch { /* Storage is optional. */ }
}
const OpeningContext = createContext(false);
export const useBrandOpening = () => useContext(OpeningContext);
const DrawingContext = createContext(false);
export const useBrandDrawing = () => useContext(DrawingContext);
const EntranceContext = createContext({firstVisit: false, heroReady: false, finishHero: () => {}});
export const useBrandEntrance = () => useContext(EntranceContext);

function firstEntrance(enabled: boolean) {
  if (!enabled || (location.hash && !listingSection()) || new URLSearchParams(location.search).has('event') || publicReadingView()) return false;
  try { return sessionStorage.getItem(sessionKey) !== 'true'; } catch { return true; }
}

/** A bounded first entrance; the board keeps loading beneath the opening. */
export function BrandLoading({enabled, ready, children}: {enabled: boolean; ready: boolean; children: ReactNode}) {
  const [firstVisit] = useState(() => firstEntrance(enabled));
  const [active, setActive] = useState(firstVisit);
  const [assembled, setAssembled] = useState(() => !firstVisit || matchMedia('(prefers-reduced-motion: reduce), (forced-colors: active)').matches);
  const [heroReady, setHeroReady] = useState(false);
  const finishHero = useCallback(() => setHeroReady(true), []);
  const entrance = useMemo(() => ({firstVisit, heroReady, finishHero}), [firstVisit, heroReady, finishHero]);
  const [minimumElapsed, setMinimumElapsed] = useState(false);
  const [assetsReady, setAssetsReady] = useState(false);
  const [leaving, setLeaving] = useState(false);
  const screen = useRef<HTMLDivElement>(null);
  const content = useRef<HTMLDivElement>(null);
  const [phrasePhase, setPhrasePhase] = useState(() =>
    matchMedia('(prefers-reduced-motion: reduce), (forced-colors: active)').matches ? 'static' : 'community');

  useEffect(() => {
    if (!active) return;
    rememberBrandEntrance();
    const quiet = matchMedia('(prefers-reduced-motion: reduce), (forced-colors: active)');
    const timers: number[] = [];
    const completeQuietly = () => {
      if (!quiet.matches) return;
      timers.forEach(window.clearTimeout);
      setPhrasePhase('static');
      setMinimumElapsed(true);
      setAssembled(true);
    };
    if (quiet.matches) completeQuietly();
    else {
      timers.push(window.setTimeout(() => setAssembled(true), 400));
      timers.push(window.setTimeout(() => setPhrasePhase('swapping'), 900));
      timers.push(window.setTimeout(() => setPhrasePhase('complete'), 1300));
      timers.push(window.setTimeout(() => setMinimumElapsed(true), 1800));
    }
    const maximum = window.setTimeout(() => setLeaving(true), 5000);
    quiet.addEventListener('change', completeQuietly);
    return () => {
      timers.forEach(window.clearTimeout);
      window.clearTimeout(maximum);
      quiet.removeEventListener('change', completeQuietly);
    };
  }, [active]);
  useEffect(() => {
    if (!active || !ready) return;
    let cancelled = false, frame = 0;
    const nextPaint = () => new Promise<void>(resolve => {
      frame = requestAnimationFrame(() => { frame = 0; resolve(); });
    });
    const visibleImages = () => Array.from(content.current?.querySelectorAll<HTMLImageElement>('.warm-brand img, .warm-hero-poster img') ?? [])
      .filter(image => image.getClientRects().length > 0);
    const prepare = async () => {
      await document.fonts.ready;
      while (!cancelled) {
        const images = visibleImages();
        // Decode the first screen, without waiting for lazy images farther down the page.
        await Promise.all(images.map(image => image.decode().catch(() => {})));
        if (cancelled) return;
        // Allow font layout, poster sizing and failed-image replacements to settle.
        await nextPaint();
        if (cancelled) return;
        await nextPaint();
        if (cancelled) return;
        const current = visibleImages();
        if (current.length === images.length && current.every((image, index) => image === images[index])) {
          setAssetsReady(true);
          return;
        }
      }
    };
    void prepare();
    return () => { cancelled = true; cancelAnimationFrame(frame); };
  }, [active, ready]);
  useEffect(() => { if (active && minimumElapsed && ready && assetsReady) setLeaving(true); }, [active, minimumElapsed, ready, assetsReady]);

  useLayoutEffect(() => {
    if (!active) return;
    const overflow = document.documentElement.style.overflow;
    document.documentElement.style.overflow = 'hidden';
    return () => { document.documentElement.style.overflow = overflow; };
  }, [active]);

  useLayoutEffect(() => {
    if (!active || !leaving) return;
    const root = screen.current;
    const brand = content.current?.querySelector<HTMLElement>('.warm-brand');
    const quiet = matchMedia('(prefers-reduced-motion: reduce), (forced-colors: active)');
    if (!root || !brand || quiet.matches) { setActive(false); return; }
    const animations: Animation[] = [];
    const options = {duration: 500, easing: 'cubic-bezier(.16, 1, .3, 1)', fill: 'both' as const};
    // Carry the same identity into the navbar while revealing the homepage.
    root.getAnimations({subtree: true}).forEach(animation => animation.finish());
    for (const [from, to] of [
      [root.querySelector('.brand-loading-logo')!, brand.querySelector('img')!],
      [root.querySelector('.brand-loading-name')!, brand.querySelector('span')!],
    ]) {
      const start = from.getBoundingClientRect(), end = to.getBoundingClientRect();
      if (!end.width || !end.height) {
        animations.push(from.animate([{opacity: 1}, {opacity: 0}], {duration: 140, fill: 'both'}));
        continue;
      }
      animations.push(from.animate([
        {transform: 'none'},
        {transform: `translate(${end.x - start.x}px, ${end.y - start.y}px) scale(${end.width / start.width}, ${end.height / start.height})`},
      ], options));
    }
    const visibility = brand.style.visibility;
    brand.style.visibility = 'hidden';
    animations.push(root.querySelector('.brand-loading-phrase')!.animate([{opacity: 1}, {opacity: 0}], {duration: 140, easing: 'ease-out', fill: 'both'}));
    animations.push(root.querySelector('.brand-loading-backdrop')!.animate([{opacity: 1}, {opacity: 0}], {duration: 360, delay: 140, easing: 'ease-out', fill: 'both'}));
    const finish = () => setActive(false);
    const timer = window.setTimeout(finish, 500);
    window.addEventListener('resize', finish, {once: true});
    quiet.addEventListener('change', finish, {once: true});
    return () => {
      clearTimeout(timer);
      animations.forEach(animation => animation.cancel());
      brand.style.visibility = visibility;
      window.removeEventListener('resize', finish);
      quiet.removeEventListener('change', finish);
    };
  }, [active, leaving]);

  // Data and hero artwork still load immediately. Only the below-fold rendering
  // yields briefly to the phrase entrance, then finishes beneath the opaque hold.
  // Quiet modes and the bounded handoff also release it if animationend is absent.
  return <EntranceContext.Provider value={entrance}><OpeningContext.Provider value={active}><DrawingContext.Provider value={active && !assembled && !leaving}>
    <div ref={content} className="brand-loading-content" inert={active} aria-hidden={active || undefined}>{children}</div>
    {active && <div ref={screen} className="brand-loading" data-leaving={leaving}>
      <div className="brand-loading-backdrop"/>
      <div className="brand-loading-stage" role="status" aria-label="Find your next community. Opening CommunIT.">
      <div className="brand-loading-identity">
        {/* Geometry matches the permanent navbar identity. */}
        <svg className="brand-loading-logo" viewBox="0 27 568 568" aria-hidden="true" focusable="false" fill="currentColor">
          <path className="brand-loading-c" pathLength="1" d="M466 116C426 91 379 77 330 77C203 77 103 182 103 311C103 440 203 546 330 546C379 546 426 531 466 507" fill="none" stroke="currentColor" strokeWidth="75" strokeLinecap="round"/>
          <g className="brand-loading-person brand-loading-junior"><circle cx="313" cy="269" r="34"/><rect x="283.5" y="315" width="59" height="144" rx="22"/></g>
          <g className="brand-loading-person brand-loading-senior"><circle cx="432.5" cy="217" r="34"/><rect x="403" y="263" width="59" height="196" rx="22"/><rect x="364" y="290" width="137" height="46" rx="23"/></g>
        </svg>
        <span className="brand-loading-name" aria-hidden="true"><span className="brand-loading-name-reveal">Commun<strong>IT</strong></span></span>
      </div>
      <h2 className="brand-loading-phrase" data-phrase-phase={phrasePhase} aria-hidden="true">
        <span className="brand-loading-phrase-text">Find your next<br/>
          <span className="brand-loading-phrase-accent"><span className="brand-loading-prefix">commun</span><span className="brand-loading-suffix"><span className="brand-loading-old">ity</span><span className="brand-loading-new">IT</span></span></span>
        </span>
      </h2>
      </div>
    </div>}
  </DrawingContext.Provider></OpeningContext.Provider></EntranceContext.Provider>;
}
