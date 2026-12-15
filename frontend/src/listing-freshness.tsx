import {useEffect, useId, useRef, useState} from 'react';
import {dayKeyFormat, recordedDateFormat, shortDateFormat} from './date-formats';
import {safeEventUrl, type Competition} from './App';

/** Discovery time, independent of the event date and later verification checks. */
export function discoveryTime(value: unknown, now = Date.now()): number | null {
  if (typeof value !== 'string') return null;
  const parts = value.match(/^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2}):(\d{2})(?:\.\d+)?(?:Z|[+-]\d{2}:\d{2})$/i);
  const time = Date.parse(value);
  if (!parts || !Number.isFinite(time) || time > now) return null;
  const [, year, month, day, hour, minute, second] = parts.map(Number);
  const lastDay = new Date(Date.UTC(year, month, 0)).getUTCDate();
  return month >= 1 && month <= 12 && day >= 1 && day <= lastDay && hour < 24 && minute < 60 && second < 60 ? time : null;
}

export function freshnessLabel(time: number, today: string) {
  const day = dayKeyFormat.format(new Date(time));
  const yesterday = dayKeyFormat.format(new Date(Date.parse(`${today}T00:00:00+08:00`) - 86400000));
  if (day === today) return 'Added today';
  if (day === yesterday) return 'Added yesterday';
  const format = day.slice(0, 4) === today.slice(0, 4) ? shortDateFormat : recordedDateFormat;
  return `Added ${format.format(new Date(time))}`;
}

const listedDateFormat = new Intl.DateTimeFormat('en-US', {timeZone: 'Asia/Manila', month: 'long', day: 'numeric', year: 'numeric'});

function FreshnessInfo({event, time}: {event: Competition; time: number}) {
  const id = useId();
  const trigger = useRef<HTMLButtonElement>(null);
  const tip = useRef<HTMLDivElement>(null);
  const pinned = useRef(false);
  const pressedPinned = useRef(false);
  const hoveringTrigger = useRef(false);
  const hoveringTip = useRef(false);
  const timer = useRef(0);
  const [open, setOpen] = useState(false);
  const clearTimer = () => { clearTimeout(timer.current); timer.current = 0; };
  const hide = () => { clearTimer(); pinned.current = false; tip.current?.hidePopover(); };
  const position = () => {
    const button = trigger.current, panel = tip.current;
    if (!button || !panel?.matches(':popover-open')) return;
    const rect = button.getBoundingClientRect();
    const list = button.closest('ul')?.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2, centerY = rect.top + rect.height / 2;
    const clipped = list && (centerX < list.left || centerX > list.right || centerY < list.top || centerY > list.bottom);
    if (!button.getClientRects().length || getComputedStyle(button).visibility !== 'visible' || clipped || rect.bottom <= 0 || rect.top >= innerHeight || rect.right <= 0 || rect.left >= innerWidth) {
      hide(); return;
    }
    const {width, height} = panel.getBoundingClientRect();
    const below = rect.bottom + 8;
    const top = below + height <= innerHeight - 12 ? below : rect.top - height - 8;
    panel.style.left = `${Math.max(12, Math.min(rect.right - width, innerWidth - width - 12))}px`;
    panel.style.top = `${Math.max(12, Math.min(top, innerHeight - height - 12))}px`;
  };
  const show = () => {
    clearTimer();
    const panel = tip.current;
    if (!panel || !trigger.current?.getClientRects().length) return;
    if (!panel.matches(':popover-open')) panel.showPopover();
    position();
  };
  const leave = () => {
    clearTimer();
    timer.current = window.setTimeout(() => {
      if (!pinned.current && !hoveringTrigger.current && !hoveringTip.current && document.activeElement !== trigger.current) hide();
    }, 150);
  };
  useEffect(() => () => { clearTimeout(timer.current); }, []);
  useEffect(() => {
    if (!open) return;
    const reposition = () => position();
    const visibility = () => { if (document.hidden) hide(); };
    const observer = new ResizeObserver(reposition);
    if (trigger.current) observer.observe(trigger.current);
    if (tip.current) observer.observe(tip.current);
    window.addEventListener('resize', reposition);
    window.addEventListener('scroll', reposition, {capture: true, passive: true});
    document.addEventListener('visibilitychange', visibility);
    return () => {
      observer.disconnect();
      window.removeEventListener('resize', reposition);
      window.removeEventListener('scroll', reposition, true);
      document.removeEventListener('visibilitychange', visibility);
    };
  }, [open]);
  return <>
    <button ref={trigger} type="button" className="listing-freshness-info" aria-label={`When was ${event.name} listed?`} aria-describedby={id} aria-controls={id} aria-expanded={open}
      onPointerEnter={event => { if (event.pointerType === 'touch') return; hoveringTrigger.current = true; show(); }}
      onPointerLeave={() => { hoveringTrigger.current = false; leave(); }}
      onFocus={show} onBlur={leave}
      onPointerDown={() => { pressedPinned.current = pinned.current; }}
      onClick={event => {
        const wasPinned = event.detail > 0 ? pressedPinned.current : pinned.current;
        if (wasPinned) hide();
        else { pinned.current = true; show(); }
      }}>
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7h.01"/>
      </svg>
    </button>
    <div ref={tip} id={id} className="listing-freshness-tip" popover="auto" role="tooltip"
      onBeforeToggle={event => {
        const showing = event.newState === 'open';
        setOpen(showing);
        if (!showing) { pinned.current = false; hoveringTip.current = false; clearTimer(); }
      }}
      onPointerEnter={() => { hoveringTip.current = true; clearTimer(); }}
      onPointerLeave={() => { hoveringTip.current = false; leave(); }}>
      This event was listed on <time dateTime={event.first_seen}>{listedDateFormat.format(new Date(time))}</time>.
    </div>
  </>;
}

export function ListingFreshness({events, today}: {events: Competition[]; today: string}) {
  const cleanup = useRef<() => void>(() => {});
  useEffect(() => () => cleanup.current(), [events]);
  const reveal = (id: string) => {
    cleanup.current();
    document.querySelectorAll<HTMLElement>('.listing-freshness-tip:popover-open').forEach(tip => tip.hidePopover());
    const title = document.getElementById(`notice-${id}`);
    const card = title?.closest<HTMLElement>('.warm-card-frame, .explore-card');
    const frame = card?.closest<HTMLElement>('.warm-card-frame') || card;
    if (!title || !frame?.getClientRects().length) return;
    const calendar = document.querySelector<HTMLDetailsElement>('.listing-calendar details');
    if (calendar && !matchMedia('(min-width: 1100px) and (min-height: 600px)').matches) calendar.open = false;
    title.focus({preventScroll: true});
    const top = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--listing-scroll-top')) || 84;
    const destination = Math.max(0, Math.min(scrollY + frame.getBoundingClientRect().top - top, document.documentElement.scrollHeight - innerHeight));
    const quiet = matchMedia('(prefers-reduced-motion: reduce), (forced-colors: active)');
    let raf = 0, timer = 0, moving = true;
    const inputs = ['wheel', 'touchstart', 'pointerdown', 'keydown', 'resize', 'popstate'] as const;
    const stop = () => {
      cancelAnimationFrame(raf); clearTimeout(timer);
      if (moving) window.scrollTo({top: scrollY, behavior: 'instant'});
      moving = false;
      delete frame.dataset.freshnessArrival;
      inputs.forEach(type => window.removeEventListener(type, stop));
      document.removeEventListener('visibilitychange', stop);
      quiet.removeEventListener('change', stop);
    };
    cleanup.current = stop;
    const started = performance.now();
    const settle = () => {
      if (!frame.isConnected || !frame.getClientRects().length || performance.now() - started > 2000) { stop(); return; }
      if (Math.abs(scrollY - destination) < 2) {
        moving = false;
        frame.dataset.freshnessArrival = '';
        timer = window.setTimeout(stop, 1200);
      } else raf = requestAnimationFrame(settle);
    };
    inputs.forEach(type => window.addEventListener(type, stop, {passive: true}));
    document.addEventListener('visibilitychange', stop);
    quiet.addEventListener('change', stop);
    window.scrollTo({top: destination, behavior: quiet.matches ? 'instant' : 'smooth'});
    raf = requestAnimationFrame(settle);
  };
  const now = Date.now();
  const recent = events.flatMap(event => {
    const time = discoveryTime(event.first_seen, now);
    return time === null ? [] : [{event, time}];
  }).sort((a, b) => b.time - a.time).slice(0, 3);
  if (!recent.length) return null;
  const posters = recent.flatMap(({event}) => {
    const src = safeEventUrl(event.image_url);
    return src ? [{id: event.id, src}] : [];
  });
  return <section className="listing-freshness" aria-labelledby="listing-freshness-title">
    <div className="listing-freshness-heading">
      <h3 id="listing-freshness-title">Recently added</h3>
      {posters.length > 0 && <div className="listing-freshness-posters" aria-hidden="true">
        {posters.map(poster => <img key={poster.id} src={poster.src} alt="" width="48" height="58" loading="lazy" onError={event => { event.currentTarget.style.visibility = 'hidden'; }}/>) }
      </div>}
    </div>
    <ul>{recent.map(({event, time}) => <li key={event.id} className="listing-freshness-row">
      <button type="button" className="listing-freshness-jump" onClick={() => reveal(event.id)} aria-label={`Show ${event.name} in event listings. ${freshnessLabel(time, today)}.`}>
        <span className="listing-freshness-name">{event.name}</span>
      </button>
      <FreshnessInfo event={event} time={time}/>
    </li>)}</ul>
  </section>;
}
