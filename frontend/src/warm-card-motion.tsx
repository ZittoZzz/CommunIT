import {createContext, useContext, useEffect, useLayoutEffect, useRef, useState, type PointerEvent, type ReactNode} from 'react';

const Motion = createContext({enabled: false, visible: true, mouse: false, revealed: new Set<string>()});
const quietQuery = '(prefers-reduced-motion: reduce), (forced-colors: active)';
const mouseQuery = '(hover: hover) and (pointer: fine)';

export function WarmMotionProvider({children}: {children: ReactNode}) {
  const revealed = useRef(new Set<string>());
  const [preferences, setPreferences] = useState(() => ({enabled: !document.hidden && !matchMedia(quietQuery).matches, visible: !document.hidden, mouse: matchMedia(mouseQuery).matches}));
  useEffect(() => {
    const quiet = matchMedia(quietQuery), mouse = matchMedia(mouseQuery);
    const update = () => setPreferences({enabled: !document.hidden && !quiet.matches, visible: !document.hidden, mouse: mouse.matches});
    const pointer = () => {document.documentElement.dataset.warmInput = 'pointer';};
    const keyboard = (event: KeyboardEvent) => {if (['Tab', 'Enter', ' ', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) document.documentElement.dataset.warmInput = 'keyboard';};
    quiet.addEventListener('change', update); mouse.addEventListener('change', update);
    document.addEventListener('visibilitychange', update);
    document.addEventListener('pointerdown', pointer, true);
    document.addEventListener('keydown', keyboard, true);
    return () => {
      quiet.removeEventListener('change', update); mouse.removeEventListener('change', update);
      document.removeEventListener('visibilitychange', update);
      document.removeEventListener('pointerdown', pointer, true); document.removeEventListener('keydown', keyboard, true);
      delete document.documentElement.dataset.warmInput;
    };
  }, []);
  return <Motion.Provider value={{...preferences, revealed: revealed.current}}>{children}</Motion.Provider>;
}

export function WarmCardFrame({eventId, children}: {eventId: string; children: ReactNode}) {
  return <WarmItemFrame itemId={eventId} kind="event">{children}</WarmItemFrame>;
}

export function WarmProgramFrame({programId, children}: {programId: string; children: ReactNode}) {
  return <WarmItemFrame itemId={programId} kind="program">{children}</WarmItemFrame>;
}

function WarmItemFrame({itemId, kind, children}: {itemId: string; kind: 'event' | 'program'; children: ReactNode}) {
  const revealId = `${kind}:${itemId}`;
  const {enabled, visible, mouse, revealed} = useContext(Motion);
  const frame = useRef<HTMLDivElement>(null);
  const pending = useRef(0);
  const reset = () => {
    cancelAnimationFrame(pending.current); pending.current = 0;
    frame.current?.style.removeProperty('--tilt-x'); frame.current?.style.removeProperty('--tilt-y');
    frame.current?.removeAttribute('data-tilting');
  };
  useLayoutEffect(() => {
    const element = frame.current;
    if (!element || !visible) return;
    let animation: Animation | undefined;
    if (enabled && !revealed.has(revealId)) element.style.opacity = '.08';
    const reveal = () => {
      if (document.hidden) return;
      element.dataset.revealed = 'true';
      if (revealed.has(revealId)) return;
      revealed.add(revealId);
      element.style.removeProperty('opacity');
      if (enabled) animation = element.animate([{opacity: .08}, {opacity: 1}], {duration: 600, easing: 'ease-out'});
    };
    if (revealed.has(revealId)) element.dataset.revealed = 'true';
    // Use the browser's intersection measurement instead of forcing a layout
    // after every card's opacity write during the initial page commit.
    let threshold = .2, measured = false, disposed = false;
    let observer: IntersectionObserver | null = null;
    const options = () => ({threshold, rootMargin: '0px 0px -48px 0px'});
    const observe: IntersectionObserverCallback = entries => {
      if (disposed) return;
      for (const entry of entries) {
        if (!measured && entry.boundingClientRect.height > 0) {
          measured = true;
          const next = Math.min(.2, 80 / entry.boundingClientRect.height);
          if (next !== threshold) {
            threshold = next;
            observer?.disconnect();
            observer = new IntersectionObserver(observe, options());
            observer.observe(element);
          }
        }
        if (entry.isIntersecting && entry.intersectionRatio >= threshold) reveal();
        else if (!entry.isIntersecting) {animation?.cancel(); reset();}
      }
    };
    if (typeof IntersectionObserver !== 'undefined') observer = new IntersectionObserver(observe, options());
    if (observer) observer.observe(element); else reveal();
    return () => {disposed = true; observer?.disconnect(); animation?.cancel(); element.style.removeProperty('opacity');};
  }, [revealId, enabled, visible, revealed]);
  useEffect(() => {
    reset();
    window.addEventListener('scroll', reset, {passive: true});
    window.addEventListener('blur', reset);
    return () => {reset(); window.removeEventListener('scroll', reset); window.removeEventListener('blur', reset);};
  }, [enabled, mouse]);
  const move = (event: PointerEvent<HTMLDivElement>) => {
    if (!enabled || !mouse || event.pointerType !== 'mouse') return;
    const element = frame.current;
    if (!element) return;
    const rect = element.getBoundingClientRect();
    const x = Math.max(-1, Math.min(1, (event.clientX - rect.left) / rect.width * 2 - 1));
    const y = Math.max(-1, Math.min(1, (event.clientY - rect.top) / rect.height * 2 - 1));
    cancelAnimationFrame(pending.current);
    pending.current = requestAnimationFrame(() => {
      element.style.setProperty('--tilt-x', `${-y * 2.5}deg`);
      element.style.setProperty('--tilt-y', `${x * 2.5}deg`);
      element.dataset.tilting = 'true';
      pending.current = 0;
    });
  };
  const showImmediately = () => {
    revealed.add(revealId);
    if (frame.current) {
      frame.current.dataset.revealed = 'true';
      frame.current.style.removeProperty('opacity');
      frame.current.getAnimations().forEach(animation => animation.cancel());
    }
  };
  return <div ref={frame} className={kind === 'event' ? 'warm-card-frame' : 'learning-program-frame'} data-event-id={kind === 'event' ? itemId : undefined} data-program-id={kind === 'program' ? itemId : undefined} onFocusCapture={showImmediately} onPointerMove={move} onPointerLeave={reset} onPointerDown={() => {reset(); showImmediately();}} onPointerCancel={reset}>{children}</div>;
}
