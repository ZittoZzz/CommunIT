import {useEffect, useRef, useState} from 'react';

export const calendarMonth = (day: string) => Number(day.slice(0, 4)) * 12 + Number(day.slice(5, 7)) - 1;
const quietQuery = '(prefers-reduced-motion: reduce), (forced-colors: active)';

/** Observe whole groups so a date stays marked while its later rows are in view. */
export function useListingCalendar(days: string[], hidden: boolean, today: string) {
  const [month, setMonth] = useState(() => calendarMonth(today));
  const [viewing, setViewing] = useState<string[]>([]);
  const [jumping, setJumping] = useState<string>();
  const moving = useRef(false);
  const cleanup = useRef<() => void>(() => {});

  useEffect(() => {
    if (hidden) return;
    const groups = days.flatMap(day => {
      const group = document.getElementById(`event-day-${day}`)?.closest<HTMLElement>('.explore-day');
      return group ? [{day, group}] : [];
    });
    const masthead = document.querySelector('.warm-masthead');
    let observer: IntersectionObserver;
    let observedTop: number | undefined;
    const observe = () => {
      const tools = document.querySelector('.listing-side-rail, .listing-tools');
      const headerHeight = (masthead?.getBoundingClientRect().height || 0) + (tools && matchMedia('(max-width: 1099px)').matches ? tools.getBoundingClientRect().height + 12 : 0);
      // Changing calendar rows on desktop does not change what covers the list.
      // Reobserving then would override the user's manually browsed month.
      if (observer && observedTop === headerHeight) return;
      observedTop = headerHeight;
      observer?.disconnect();
      const visible = new Set<string>();
      observer = new IntersectionObserver(entries => {
        for (const entry of entries) {
          const day = groups.find(item => item.group === entry.target)?.day;
          if (!day) continue;
          if (entry.isIntersecting && entry.intersectionRect.height > 0) visible.add(day);
          else visible.delete(day);
        }
        const next = days.filter(day => visible.has(day));
        setViewing(previous => previous.join() === next.join() ? previous : next);
        // A manually browsed month stays put until the visible groups change.
        if (next.length && !moving.current) setMonth(current => next.some(day => calendarMonth(day) === current) ? current : calendarMonth(next[0]));
      }, {rootMargin: `-${headerHeight}px 0px 0px 0px`});
      groups.forEach(({group}) => observer.observe(group));
    };
    observe();
    const resize = new ResizeObserver(observe);
    if (masthead) resize.observe(masthead);
    const tools = document.querySelector('.listing-side-rail, .listing-tools');
    if (tools) resize.observe(tools);
    return () => { observer.disconnect(); resize.disconnect(); };
  }, [days, hidden]);

  useEffect(() => {
    if (hidden) cleanup.current();
    return () => cleanup.current();
  }, [hidden, days]);

  const jump = (day: string) => {
    const heading = document.getElementById(`event-day-${day}`);
    if (!heading || hidden) return;
    cleanup.current();
    const quiet = matchMedia(quietQuery);
    let frame = 0;
    let timer = 0;
    let finished = false;
    const stop = () => {
      cancelAnimationFrame(frame);
      clearTimeout(timer);
      if (moving.current) window.scrollTo({top: window.scrollY, behavior: 'instant'});
      moving.current = false;
      setJumping(undefined);
      delete heading.dataset.calendarArrival;
      window.removeEventListener('wheel', stop);
      window.removeEventListener('touchstart', stop);
      window.removeEventListener('pointerdown', stop);
      window.removeEventListener('keydown', stop);
      window.removeEventListener('resize', stop);
      window.removeEventListener('popstate', stop);
      document.removeEventListener('visibilitychange', stop);
      quiet.removeEventListener('change', stop);
    };
    cleanup.current = stop;
    const arrive = () => {
      if (finished) return;
      finished = true;
      moving.current = false;
      setJumping(undefined);
      heading.dataset.calendarArrival = '';
      timer = window.setTimeout(stop, 1200);
    };
    moving.current = true;
    setJumping(day);
    setMonth(calendarMonth(day));
    heading.tabIndex = -1;
    heading.focus({preventScroll: true});
    const margin = parseFloat(getComputedStyle(heading).scrollMarginTop) || 0;
    const destination = Math.max(0, Math.min(window.scrollY + heading.getBoundingClientRect().top - margin, document.documentElement.scrollHeight - window.innerHeight));
    const started = performance.now();
    const settle = () => {
      if (Math.abs(window.scrollY - destination) < 2) arrive();
      else if (performance.now() - started > 2000) stop();
      else frame = requestAnimationFrame(settle);
    };
    window.addEventListener('wheel', stop, {passive: true});
    window.addEventListener('touchstart', stop, {passive: true});
    window.addEventListener('pointerdown', stop, {passive: true});
    window.addEventListener('keydown', stop);
    window.addEventListener('resize', stop);
    window.addEventListener('popstate', stop);
    document.addEventListener('visibilitychange', stop);
    quiet.addEventListener('change', stop);
    window.scrollTo({top: destination, behavior: quiet.matches ? 'instant' : 'smooth'});
    frame = requestAnimationFrame(settle);
  };

  return {month, setMonth, viewing, jumping, jump};
}
