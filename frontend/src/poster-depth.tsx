import {useEffect, useRef, type ReactNode} from 'react';

/** A stationary hit area holds the tilting artwork. No scroll or touch capture. */
export function PosterDepth({children, identity}: {children: ReactNode; identity: string}) {
  const root = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const host = root.current;
    if (!host) return;
    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    const forced = matchMedia('(forced-colors: active)');
    const pointer = matchMedia('(hover: hover) and (pointer: fine)');
    let frame = 0;
    let x = 0, y = 0;
    const allowed = () => !motion.matches && !forced.matches && pointer.matches && !document.hidden;
    const reset = () => {
      cancelAnimationFrame(frame); frame = 0;
      delete host.dataset.tilting;
      for (const property of ['--poster-rx','--poster-ry','--poster-light']) host.style.removeProperty(property);
    };
    const draw = () => {
      frame = 0;
      if (!allowed()) {reset(); return;}
      host.dataset.tilting = 'true';
      host.style.setProperty('--poster-rx', `${(-y * 8).toFixed(2)}deg`);
      host.style.setProperty('--poster-ry', `${(x * 10).toFixed(2)}deg`);
      host.style.setProperty('--poster-light', `${(50 + x * 24).toFixed(1)}%`);
    };
    const move = (event: PointerEvent) => {
      if (!allowed() || event.pointerType !== 'mouse') return;
      const bounds = host.getBoundingClientRect();
      x = Math.max(-1, Math.min(1, (event.clientX - bounds.left) / bounds.width * 2 - 1));
      y = Math.max(-1, Math.min(1, (event.clientY - bounds.top) / bounds.height * 2 - 1));
      if (!frame) frame = requestAnimationFrame(draw);
    };
    host.addEventListener('pointermove', move, {passive: true});
    host.addEventListener('pointerleave', reset);
    host.addEventListener('pointercancel', reset);
    host.addEventListener('focusin', reset);
    window.addEventListener('blur', reset);
    window.addEventListener('resize', reset, {passive: true});
    window.addEventListener('scroll', reset, {passive: true, capture: true});
    document.addEventListener('visibilitychange', reset);
    for (const query of [motion, forced, pointer]) query.addEventListener('change', reset);
    return () => {
      reset();
      host.removeEventListener('pointermove', move);
      host.removeEventListener('pointerleave', reset);
      host.removeEventListener('pointercancel', reset);
      host.removeEventListener('focusin', reset);
      window.removeEventListener('blur', reset);
      window.removeEventListener('resize', reset);
      window.removeEventListener('scroll', reset, true);
      document.removeEventListener('visibilitychange', reset);
      for (const query of [motion, forced, pointer]) query.removeEventListener('change', reset);
    };
  }, [identity]);
  return <div ref={root} className="poster-depth"><div className="poster-depth-face">{children}<span className="poster-depth-light" aria-hidden="true"/></div></div>;
}
