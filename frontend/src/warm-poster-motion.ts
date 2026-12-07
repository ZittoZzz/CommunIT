import {useEffect, useRef} from 'react';

/** One bounded ribbon, painted only while the hero is visible and motion is allowed. */
export function usePosterMotion(key: string, paused: boolean, refined = false, interactive = false) {
  const stage = useRef<HTMLDivElement>(null);
  const phase = useRef(0);
  const position = useRef({x: 0, y: 0});
  useEffect(() => {
    const node = stage.current;
    const hero = node?.closest<HTMLElement>('.warm-hero');
    if (!node || !hero) return;
    const cards = Array.from(node.querySelectorAll<HTMLElement>('.warm-hero-poster'));
    const quiet = matchMedia('(prefers-reduced-motion: reduce), (forced-colors: active)');
    const fine = matchMedia('(hover: hover) and (pointer: fine)');
    let frame = 0, last = 0, visible = false, width = 0, small = false;
    let sideDrop = 0, safeHalfWidth = 0;
    let active: HTMLElement[] = [];
    let hovered: HTMLElement | null = null;
    let targetX = 0, targetY = 0, pointerX = position.current.x, pointerY = position.current.y;
    const clear = () => {
      cards.forEach(card => {card.style.removeProperty('transform'); card.style.removeProperty('opacity'); card.style.removeProperty('left'); card.style.removeProperty('top'); card.style.removeProperty('--poster-unrotate');});
    };
    const paint = () => {
      active.forEach((card, index) => {
        const u = ((index + .5) / active.length + phase.current) % 1;
        const edge = Math.min(1, u / .09, (1 - u) / .09);
        const depth = .5 + Math.abs(u - .5);
        const x = width * (.04 + .92 * u) + pointerX * depth;
        // Keep the moving ribbon above the copy until a poster clears its sides.
        const sideProgress = Math.min(1, Math.max(0,
          (Math.abs(x - width / 2) - safeHalfWidth) / Math.max(1, width / 2 - safeHalfWidth)));
        const sideCurve = sideProgress * sideProgress * (3 - 2 * sideProgress);
        const y = refined
          ? 16 + (sideDrop ? sideDrop * sideCurve : (small ? 70 : 120) * (u - .5) ** 2) + pointerY * depth
          : (small ? 26 : 10) + (small ? 350 : 710) * (u - .5) ** 2 + pointerY * depth;
        const rotation = (u - .5) * 48;
        card.style.left = '0'; card.style.top = '0';
        card.style.transform = `translate3d(${x}px, ${y}px, 0) translateX(-50%) rotate(${rotation}deg)`;
        card.style.opacity = String((interactive && fine.matches ? 1 : small ? .22 : .24) * edge);
        card.style.setProperty('--poster-unrotate', `${-rotation}deg`);
      });
      position.current = {x: pointerX, y: pointerY};
    };
    const available = () => visible && !document.hidden && !quiet.matches && !paused;
    const allowed = () => available() && !hovered && active.length > 1;
    const tick = (now: number) => {
      if (!allowed()) {frame = 0; return;}
      const elapsed = last ? Math.min(now - last, 50) : 0;
      last = now;
      phase.current = (phase.current + elapsed / 52000) % 1;
      const settle = 1 - Math.exp(-elapsed / 160);
      pointerX += (targetX - pointerX) * settle;
      pointerY += (targetY - pointerY) * settle;
      paint();
      frame = requestAnimationFrame(tick);
    };
    const sync = () => {
      cancelAnimationFrame(frame); frame = 0; last = 0;
      node.dataset.running = String(allowed());
      if (quiet.matches) clear();
      else if (allowed()) frame = requestAnimationFrame(tick);
    };
    const resize = () => {
      reset();
      width = node.clientWidth;
      small = matchMedia('(max-width: 600px)').matches;
      active = cards.filter(card => !small || !['0','6'].includes(card.dataset.slot ?? ''))
        .sort((a,b) => Number(a.dataset.slot) - Number(b.dataset.slot));
      sideDrop = refined ? Number(getComputedStyle(node).getPropertyValue('--hero-side-drop')) || 0 : 0;
      const copyWidth = hero.querySelector<HTMLElement>('.warm-hero-copy')?.getBoundingClientRect().width ?? 0;
      const posterWidth = Math.max(0, ...active.map(card => card.offsetWidth));
      safeHalfWidth = copyWidth / 2 + posterWidth * .8 + 18;
      // Establish the same ribbon pose beneath the opening, before motion starts.
      if (!quiet.matches) paint();
      sync();
    };
    const pointer = (event: PointerEvent) => {
      if (event.pointerType !== 'mouse' || !fine.matches || !available()) { reset(); return; }
      const poster = interactive && event.target instanceof Element ? event.target.closest<HTMLElement>('.warm-hero-poster') : null;
      if (poster !== hovered) {
        clearHover();
        if (poster && node.contains(poster)) {
          hovered = poster;
          poster.dataset.hovered = '';
          node.dataset.exploring = 'true';
        }
        sync();
      }
      if (hovered) {
        // The outer pose freezes; only the picture inside this hit area moves.
        const bounds = hovered.getBoundingClientRect();
        const x = Math.max(-1, Math.min(1, (event.clientX - bounds.left) / bounds.width * 2 - 1));
        const y = Math.max(-1, Math.min(1, (event.clientY - bounds.top) / bounds.height * 2 - 1));
        hovered.style.setProperty('--poster-tilt-x', `${-y * 4}deg`);
        hovered.style.setProperty('--poster-tilt-y', `${x * 4}deg`);
        return;
      }
      const rect = hero.getBoundingClientRect();
      const reach = interactive ? 44 : 20;
      targetX = Math.max(-reach / 2, Math.min(reach / 2, (event.clientX - rect.left - rect.width / 2) / rect.width * reach));
      targetY = Math.max(-reach / 4, Math.min(reach / 4, (event.clientY - rect.top - rect.height / 2) / rect.height * reach / 2));
    };
    const clearHover = () => {
      if (hovered) {
        delete hovered.dataset.hovered;
        hovered.style.removeProperty('--poster-tilt-x');
        hovered.style.removeProperty('--poster-tilt-y');
        hovered = null;
      }
      delete node.dataset.exploring;
    };
    const reset = () => {clearHover(); targetX = 0; targetY = 0; sync();};
    const preference = () => {reset(); resize();};
    const visibility = () => {reset();};
    const observer = new IntersectionObserver(([entry]) => {visible = entry.isIntersecting; if (!visible) reset(); sync();}, {threshold: 0});
    const sizing = new ResizeObserver(resize);
    observer.observe(hero); sizing.observe(node); resize();
    quiet.addEventListener('change', preference);
    fine.addEventListener('change', preference);
    document.addEventListener('visibilitychange', visibility);
    window.addEventListener('blur', reset);
    window.addEventListener('resize', reset);
    window.addEventListener('scroll', reset, {passive: true});
    hero.addEventListener('pointermove', pointer, {passive: true});
    hero.addEventListener('pointerleave', reset);
    hero.addEventListener('pointercancel', reset);
    hero.addEventListener('pointerdown', reset);
    hero.addEventListener('focusin', reset);
    return () => {
      cancelAnimationFrame(frame); observer.disconnect(); sizing.disconnect();
      clearHover();
      quiet.removeEventListener('change', preference); fine.removeEventListener('change', preference);
      document.removeEventListener('visibilitychange', visibility); window.removeEventListener('blur', reset);
      window.removeEventListener('resize', reset);
      window.removeEventListener('scroll', reset);
      hero.removeEventListener('pointermove', pointer); hero.removeEventListener('pointerleave', reset); hero.removeEventListener('pointercancel', reset);
      hero.removeEventListener('pointerdown', reset); hero.removeEventListener('focusin', reset);
      node.dataset.running = 'false';
    };
  }, [key, paused, refined, interactive]);
  return stage;
}
