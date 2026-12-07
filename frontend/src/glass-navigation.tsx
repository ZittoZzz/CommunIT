import {useCallback, useEffect, useRef, type ReactNode} from 'react';
import {useAnimate} from 'framer-motion/mini';

const quietQuery = '(prefers-reduced-motion: reduce), (forced-colors: active)';

/** A decorative highlight; the original links still own navigation and focus. */
function InteractiveNavigation({children}: {children: ReactNode}) {
  const nav = useRef<HTMLElement>(null);
  const [highlight, animate] = useAnimate<HTMLSpanElement>();
  const current = useRef<HTMLElement | null>(null);
  const animation = useRef<ReturnType<typeof animate> | null>(null);
  const poppedLabel = useRef<HTMLElement | null>(null);
  const labelAnimations = useRef(new Map<HTMLElement, ReturnType<typeof animate>>());
  const surfaceAnimation = useRef<ReturnType<typeof animate> | null>(null);
  const hoveredLink = useRef<HTMLElement | null>(null);

  const settleSurface = useCallback((immediate = false) => {
    const surface = highlight.current?.firstElementChild as HTMLElement | null;
    hoveredLink.current = null;
    const instant = immediate || !surface?.getClientRects().length || window.matchMedia(quietQuery).matches;
    if (instant) surfaceAnimation.current?.cancel();
    else surfaceAnimation.current?.stop();
    if (!surface) return;
    if (instant) surface.style.transform = '';
    else surfaceAnimation.current = animate(surface, {transform: 'none'}, {duration: .12, ease: 'easeOut'});
  }, [animate, highlight]);

  const settleLabel = useCallback((immediate = false) => {
    const label = poppedLabel.current;
    if (!label) return;
    poppedLabel.current = null;
    const instant = immediate || !label.getClientRects().length || window.matchMedia(quietQuery).matches;
    if (instant) labelAnimations.current.get(label)?.cancel();
    else labelAnimations.current.get(label)?.stop();
    if (instant) label.style.transform = '';
    else labelAnimations.current.set(label, animate(label, {transform: 'none'}, {duration: .16, ease: [.22, 1, .36, 1]}));
  }, [animate]);

  const popLabel = (link: HTMLElement) => {
    const label = link.querySelector<HTMLElement>('.glass-navigation-label');
    if (!label || label === poppedLabel.current || window.matchMedia(quietQuery).matches) return;
    settleLabel();
    labelAnimations.current.get(label)?.stop();
    poppedLabel.current = label;
    // A small squash/stretch carries the requested jelly feel. The link never moves.
    labelAnimations.current.set(label, animate(label, {transform: [
      getComputedStyle(label).transform,
      'translateY(1px) scale(1.12, .88)',
      'translateY(-3px) scale(.97, 1.13)',
      'translateY(-1px) scale(1.1, .98)',
      'translateY(-2px) scale(1.08)',
    ]}, {duration: .42, times: [0, .2, .48, .72, 1], ease: 'easeOut'}));
  };

  const popLink = (link: HTMLElement) => {
    if (hoveredLink.current === link || window.matchMedia(quietQuery).matches) return;
    hoveredLink.current = link;
    // Preserve the account action's existing hover; other labels remain still.
    if (link.matches('.owner-nav-link, [href="/?owner=sign-in"]')) { popLabel(link); return; }
    const surface = highlight.current?.firstElementChild as HTMLElement | null;
    if (!surface) return;
    surfaceAnimation.current?.stop();
    surfaceAnimation.current = animate(surface, {transform: [
      getComputedStyle(surface).transform,
      'scale(1.07, .94)',
      'scale(.98, 1.04)',
      'scale(1)',
    ]}, {duration: .28, times: [0, .35, .7, 1], ease: 'easeOut'});
  };

  const linkAt = (target: EventTarget | null) => {
    const link = target instanceof Element ? target.closest<HTMLElement>('.intro-sources-link') : null;
    return link && nav.current?.contains(link) && !link.matches(':disabled') ? link : null;
  };

  const show = useCallback((link: HTMLElement | null) => {
    const surface = highlight.current;
    if (!surface || current.current === link) return;
    settleLabel();
    settleSurface();
    if (!surface.getClientRects().length) {
      animation.current?.cancel();
      current.current = null;
      surface.style.opacity = '0';
      return;
    }
    animation.current?.stop();
    const entering = !current.current;
    current.current = link;
    const quiet = window.matchMedia(quietQuery).matches;
    if (!link || !link.getClientRects().length) {
      animation.current = animate(surface, {opacity: 0}, {duration: quiet ? 0 : .12});
      return;
    }
    // Only the background moves. Measurements are local to the stationary nav.
    const transform = `translate(${link.offsetLeft}px, ${link.offsetTop}px) scaleX(${link.offsetWidth / 100})`;
    if (entering || quiet) surface.style.transform = transform;
    animation.current = animate(surface, {transform, opacity: 1}, {
      duration: quiet ? 0 : .24, ease: [.22, 1, .36, 1],
    });
  }, [animate, highlight, settleLabel, settleSurface]);

  useEffect(() => {
    const resetLabels = () => {
      poppedLabel.current = null;
      labelAnimations.current.forEach((motion, label) => { motion.cancel(); label.style.transform = ''; });
      labelAnimations.current.clear();
    };
    const reset = () => {
      resetLabels();
      settleSurface(true);
      // Also cancel an exit already in progress when a quiet preference changes.
      animation.current?.cancel();
      current.current = null;
      if (highlight.current) highlight.current.style.opacity = '0';
    };
    const quiet = window.matchMedia(quietQuery);
    const resize = new ResizeObserver(reset);
    if (nav.current) resize.observe(nav.current);
    window.addEventListener('blur', reset);
    quiet.addEventListener('change', reset);
    return () => {
      resize.disconnect();
      window.removeEventListener('blur', reset);
      quiet.removeEventListener('change', reset);
      animation.current?.cancel();
      resetLabels();
      settleSurface(true);
    };
  }, [highlight, settleSurface]);

  return <nav ref={nav} className="glass-navigation" aria-label="Main navigation"
    onPointerOver={event => {
      const link = linkAt(event.target);
      if (link && event.pointerType === 'mouse') { show(link); popLink(link); }
    }}
    onPointerOut={event => {
      if (linkAt(event.target) !== linkAt(event.relatedTarget)) { settleLabel(); settleSurface(); }
    }}
    onPointerLeave={() => { settleLabel(); settleSurface(); show(document.activeElement?.matches(':focus-visible') ? linkAt(document.activeElement) : null); }}
    onFocus={event => show(linkAt(event.target))}
    onBlur={event => show(linkAt(event.relatedTarget))}
    onClickCapture={() => { settleLabel(true); settleSurface(true); show(null); }}>
    <span className="glass-navigation-highlight" ref={highlight} aria-hidden="true"><span className="glass-navigation-pop"/></span>
    {children}
  </nav>;
}

export function GlassNavigation({children, enabled = true}: {children: ReactNode; enabled?: boolean}) {
  return enabled ? <InteractiveNavigation>{children}</InteractiveNavigation> : <nav aria-label="Main navigation">{children}</nav>;
}
