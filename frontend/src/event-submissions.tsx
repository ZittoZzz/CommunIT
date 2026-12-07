import {SubmissionCaptcha} from './submission-captcha';
import {createContext, useContext, useEffect, useRef, useState, type FormEvent, type MouseEvent, type ReactNode, type RefObject} from 'react';
import {staticSnapshot} from './public-data';
import {mainNavigation} from './navigation';
import {dayKeyFormat, recordedDateFormat} from './date-formats';
import './event-submissions.css';

export const SubmissionNavigationContext = createContext<((event: MouseEvent<HTMLAnchorElement>) => void) | undefined>(undefined);

export function submissionDateRange(now = new Date()) {
  const min = dayKeyFormat.format(now);
  const last = new Date(`${min}T00:00:00Z`);
  last.setUTCFullYear(last.getUTCFullYear() + 1);
  if (last.getUTCMonth() !== Number(min.slice(5, 7)) - 1) last.setUTCDate(0);
  return {min, max: last.toISOString().slice(0, 10)};
}

export function EventSubmission({hidden}: {hidden: boolean}) {
  const open = useContext(SubmissionNavigationContext);
  const card = useRef<HTMLDivElement>(null);
  const cardFrame = useRef(0);
  const action = useRef<HTMLAnchorElement>(null);
  const surface = useRef<HTMLSpanElement>(null);
  const figures = useRef<SVGSVGElement>(null);
  const frame = useRef(0);
  const quiet = useRef<MediaQueryList | null>(null);
  const actionBounds = () => {
    const element = action.current, container = card.current;
    if (!element || !container) return null;
    const bounds = container.getBoundingClientRect();
    let x = bounds.left, y = bounds.top;
    // Offset geometry excludes the card's transform and stays steady during return.
    for (let node: HTMLElement | null = element; node && node !== container; node = node.offsetParent as HTMLElement | null) {
      x += node.offsetLeft; y += node.offsetTop;
    }
    return {x, y, width: element.offsetWidth, height: element.offsetHeight};
  };
  const resetButton = () => {
    cancelAnimationFrame(frame.current);
    surface.current?.style.removeProperty('transform');
    surface.current?.removeAttribute('data-magnetized');
  };
  const resetCard = () => {
    cancelAnimationFrame(cardFrame.current);
    card.current?.style.removeProperty('--tilt-x');
    card.current?.style.removeProperty('--tilt-y');
    card.current?.removeAttribute('data-tilting');
  };
  const reset = () => { resetButton(); resetCard(); };
  useEffect(() => {
    reset();
    if (hidden || staticSnapshot) return;
    const query = matchMedia('(prefers-reduced-motion: reduce), (forced-colors: active), (hover: none), (pointer: coarse)');
    quiet.current = query;
    query.addEventListener('change', reset);
    window.addEventListener('scroll', reset, {passive: true});
    window.addEventListener('resize', reset);
    window.addEventListener('blur', reset);
    document.addEventListener('visibilitychange', reset);
    return () => {
      reset();
      query.removeEventListener('change', reset);
      window.removeEventListener('scroll', reset);
      window.removeEventListener('resize', reset);
      window.removeEventListener('blur', reset);
      document.removeEventListener('visibilitychange', reset);
    };
  }, [hidden]);
  useEffect(() => {
    const mark = figures.current;
    if (!mark || hidden || typeof IntersectionObserver === 'undefined') return;
    let visible = false;
    const update = () => { mark.dataset.animating = String(visible && !document.hidden); };
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting && entry.intersectionRatio >= .5;
      update();
    }, {threshold: .5});
    observer.observe(mark);
    document.addEventListener('visibilitychange', update);
    return () => {
      observer.disconnect();
      document.removeEventListener('visibilitychange', update);
      delete mark.dataset.animating;
    };
  }, [hidden]);
  return <section className="event-submission" id="submit-event" aria-labelledby="submission-label" hidden={hidden}>
    <h3 className="submission-timeline-label" id="submission-label">Help us grow</h3>
    <div ref={card} className="submission-card-frame"
    onPointerMove={event => {
      if (event.pointerType !== 'mouse' || event.buttons !== 0 || !quiet.current || quiet.current.matches || hidden || document.hidden || event.currentTarget.querySelector(':focus-visible')) return;
      // Settle before the pointer reaches the action, so the two motions never fight.
      const actionRect = actionBounds();
      if (actionRect && event.clientX >= actionRect.x - 24 && event.clientX <= actionRect.x + actionRect.width + 24 && event.clientY >= actionRect.y - 24 && event.clientY <= actionRect.y + actionRect.height + 24) { resetCard(); return; }
      const rect = event.currentTarget.getBoundingClientRect();
      const x = Math.max(-1, Math.min(1, (event.clientX - rect.left) / rect.width * 2 - 1));
      const y = Math.max(-1, Math.min(1, (event.clientY - rect.top) / rect.height * 2 - 1));
      cancelAnimationFrame(cardFrame.current);
      cardFrame.current = requestAnimationFrame(() => {
        if (!card.current) return;
        card.current.style.setProperty('--tilt-x', `${-y * 4}deg`);
        card.current.style.setProperty('--tilt-y', `${x * 4}deg`);
        card.current.dataset.tilting = 'true';
      });
    }} onPointerLeave={reset} onPointerCancel={reset} onPointerDown={reset} onFocusCapture={reset}>
    <div className="submission-invitation">
      <div className="submission-figure-slot">
      <svg ref={figures} className="submission-community-mark" viewBox="277 181 226 280" width="56" height="70" fill="#0909ae" aria-hidden="true" focusable="false">
        <g className="submission-figure-i"><circle cx="313" cy="269" r="34"/><rect x="283.5" y="315" width="59" height="144" rx="22"/></g>
        <rect x="364" y="290" width="91.5" height="46" rx="23"/>
        <rect className="submission-figure-wave" x="409.5" y="290" width="91.5" height="46" rx="23"/>
        <circle cx="432.5" cy="217" r="34"/><rect x="403" y="263" width="59" height="196" rx="22"/>
      </svg>
      </div>
      <div className="submission-invitation-content">
      <div className="submission-invitation-copy"><h4 id="submission-title">Good events bring us together.</h4><p>{staticSnapshot ? 'Event submissions aren’t available in this saved preview.' : 'Know one we’re missing? Help the community find it.'}</p></div>
      {!staticSnapshot && <a ref={action} className="submission-magnetic" href={mainNavigation.submitEvent} onClick={event => { reset(); open?.(event); }}
        onPointerMove={event => {
          if (event.pointerType !== 'mouse' || event.buttons !== 0 || !quiet.current || quiet.current.matches || hidden || document.hidden || event.currentTarget.matches(':focus-visible')) return;
          // Measure the stationary link; only its inset surface follows the mouse.
          const rect = actionBounds();
          if (!rect) return;
          const x = Math.max(-8, Math.min(8, (event.clientX - rect.x - rect.width / 2) * .18));
          const y = Math.max(-5, Math.min(5, (event.clientY - rect.y - rect.height / 2) * .18));
          cancelAnimationFrame(frame.current);
          frame.current = requestAnimationFrame(() => {
            if (!surface.current) return;
            surface.current.dataset.magnetized = '';
            surface.current.style.transform = `translate(${x}px, ${y}px)`;
          });
        }} onPointerEnter={resetCard} onPointerLeave={resetButton} onPointerCancel={reset} onPointerDown={reset} onFocus={reset} onBlur={reset}>
        <span ref={surface} className="submission-button submission-magnetic-surface">Submit Event<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true"><path d="M4 12h16m-6-6 6 6-6 6"/></svg></span>
      </a>}
      </div>
    </div>
    </div>
  </section>;
}

export function EventSubmissionPage({active, onBack, masthead, headingRef}: {active: boolean; onBack: () => void; masthead: ReactNode; headingRef: RefObject<HTMLHeadingElement | null>}) {
  const [availability, setAvailability] = useState<'loading' | 'ready' | 'unavailable'>('loading');
  const [attempt, setAttempt] = useState(0), [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false), [error, setError] = useState('');
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [captchaRequired, setCaptchaRequired] = useState(true), [siteKey, setSiteKey] = useState('');
  const [csrf, setCsrf] = useState(''), [token, setToken] = useState(''), [captchaReset, setCaptchaReset] = useState(0);
  const [website, setWebsite] = useState('');
  function settings(value: {captcha_required?: boolean; captcha_site_key?: string; csrf_token?: string}) {
    setCaptchaRequired(value.captcha_required !== false);
    setSiteKey(value.captcha_site_key || ''); setCsrf(value.csrf_token || '');
  }
  const fieldError = (field: string) => fieldErrors[field] ? <p className="submission-error" id={`error-${field}`}>{fieldErrors[field]}</p> : null;
  function showFields(errors: Record<string, string>) {
    setFieldErrors(errors);
    requestAnimationFrame(() => {
      if (!isActive.current) return;
      const field = Object.keys(errors)[0];
      const id = ({event_name: 'name', event_date: 'date', event_time: 'time', event_link: 'link'} as Record<string, string>)[field];
      if (id) document.getElementById(`submission-${id}`)?.focus();
    });
  }
  const [name, setName] = useState(''), [date, setDate] = useState(''), [time, setTime] = useState(''), [link, setLink] = useState('');
  const [dateBounds, setDateBounds] = useState(submissionDateRange);
  useEffect(() => {
    if (!active || staticSnapshot) return;
    let timer: ReturnType<typeof setTimeout>;
    const update = () => {
      const next = submissionDateRange();
      setDateBounds(current => current.min === next.min ? current : next);
      clearTimeout(timer);
      const midnight = Date.parse(`${next.min}T00:00:00+08:00`) + 86400000;
      timer = setTimeout(update, Math.max(1, midnight - Date.now()));
    };
    const visible = () => { if (!document.hidden) update(); };
    update();
    window.addEventListener('focus', update);
    document.addEventListener('visibilitychange', visible);
    return () => { clearTimeout(timer); window.removeEventListener('focus', update); document.removeEventListener('visibilitychange', visible); };
  }, [active]);
  const nameInput = useRef<HTMLInputElement>(null), result = useRef<HTMLDivElement>(null);
  const inFlight = useRef(false), wasSent = useRef(false), isActive = useRef(active);
  isActive.current = active;
  useEffect(() => {
    if (!active || staticSnapshot) return;
    const controller = new AbortController();
    setAvailability('loading');
    fetch('/api/account/event-submissions/config', {credentials: 'same-origin', cache: 'no-store', signal: controller.signal})
      .then(async response => {
        if (!response.ok) throw new Error('Unavailable');
        const value = await response.json();
        if (!controller.signal.aborted) { settings(value); setAvailability(value.enabled === true ? 'ready' : 'unavailable'); }
      }).catch(() => { if (!controller.signal.aborted) setAvailability('unavailable'); });
    return () => controller.abort();
  }, [active, attempt]);
  useEffect(() => {
    if (sent && !wasSent.current && active) result.current?.focus({preventScroll: true});
    wasSent.current = sent;
  }, [sent, active]);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (inFlight.current || availability !== 'ready') return;
    setError(''); setFieldErrors({});
    const errors: Record<string, string> = {};
    const trimmedName = name.normalize('NFC').trim();
    if ([...trimmedName].length < 3 || [...trimmedName].length > 150) errors.event_name = 'Use an event name of 3–150 characters.';
    const bounds = submissionDateRange();
    const parsed = new Date(`${date}T00:00:00Z`);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || Number.isNaN(parsed.valueOf()) || parsed.toISOString().slice(0, 10) !== date || date < bounds.min || date > bounds.max) errors.event_date = 'Choose today or a date within the next year.';
    if (!/^(?:[01]\d|2[0-3]):[0-5]\d$/.test(time)) errors.event_time = 'Enter a valid start time.';
    try {
      const url = new URL(link.trim());
      if (url.protocol !== 'https:' || url.username || url.password || link.trim().length > 2048) throw new Error();
    } catch { errors.event_link = 'Enter a public event link starting with https://.'; }
    if (captchaRequired && !token) errors.captcha = 'Complete the CAPTCHA before submitting.';
    if (Object.keys(errors).length) { showFields(errors); return; }
    inFlight.current = true; setSending(true);
    try {
      const response = await fetch('/api/account/event-submissions', {
        method: 'POST', credentials: 'same-origin', cache: 'no-store',
        headers: {'Content-Type': 'application/json', ...(csrf ? {'X-CSRF-Token': csrf} : {})},
        body: JSON.stringify({event_name: trimmedName, event_start: `${date}T${time}:00+08:00`, event_link: link.trim(), website, ...(captchaRequired ? {captcha_token: token} : {})}),
      });
      if (response.status !== 202) {
        const body = await response.json().catch(() => ({}));
        if (body.code === 'captcha_required' || body.code === 'captcha_unconfigured') settings(body);
        if (body.code === 'csrf_expired') setAttempt(value => value + 1);
        const message = [400, 409, 429].includes(response.status) && typeof body.message === 'string' ? body.message
          : 'Your submission could not be confirmed. Your details are still here; please try again.';
        if ([400, 409].includes(response.status) && ['event_name', 'event_start', 'event_date', 'event_time', 'event_link', 'captcha'].includes(body.field)) {
          showFields({[body.field === 'event_start' ? 'event_date' : body.field]: message});
        } else setError(message);
        return;
      }
      setSent(true); setName(''); setDate(''); setTime(''); setLink(''); setWebsite('');
    } catch { setError('Your submission could not be confirmed. Check your connection and try again. Your details are still here.'); }
    finally { inFlight.current = false; setSending(false); setToken(''); setCaptchaReset(value => value + 1); }
  }

  return <div className="submission-page source-surface" id="submission-page" hidden={!active}>
    {masthead}
    <main className="submission-main">
      <button className="submission-back" type="button" onClick={onBack}><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true"><path d="M19 12H5m6-6-6 6 6 6"/></svg>Back to events</button>
      <div className="submission-layout">
        <div className="submission-introduction"><h1 ref={headingRef} tabIndex={-1}>Submit an event</h1><p>Help the Philippine tech community find its next meetup, workshop or competition.</p></div>
        <section className="submission-sheet" aria-label="Event submission">
          {staticSnapshot ? <div className="submission-state"><h2>Submissions are unavailable</h2><p role="status">Event submissions aren’t available in this saved preview.</p><button className="submission-text-button" type="button" onClick={onBack}>Return to events</button></div>
            : sent ? <div ref={result} tabIndex={-1} className="submission-success" role="status"><svg className="submission-receipt-mark" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true"><path d="m5 12 4 4L19 6"/></svg><h2>Thanks for sharing.</h2><p>Your event has been submitted for approval. It will be reviewed before it can appear in the listings.</p><div className="submission-actions"><button className="submission-button" type="button" onClick={onBack}>Back to events</button><button className="submission-text-button" type="button" onClick={() => { setSent(false); requestAnimationFrame(() => {if (isActive.current) nameInput.current?.focus();}); }}>Submit another event</button></div></div>
            : <><div className="submission-form-heading"><h2>Event details</h2><p>All fields are required.</p></div>
              {availability === 'loading' ? <p className="submission-state" role="status">Opening the submission form…</p>
                : availability === 'unavailable' ? <div className="submission-state"><p role="status">Event submissions are temporarily unavailable. Please try again shortly.</p><button className="submission-text-button" type="button" onClick={() => setAttempt(value => value + 1)}>Try again</button></div>
                : <form noValidate onSubmit={submit} className="submission-form" aria-busy={sending}>
                  <div className="submission-field"><label htmlFor="submission-name">Event name</label><input ref={nameInput} id="submission-name" name="event_name" autoComplete="off" required aria-invalid={Boolean(fieldErrors.event_name)} aria-describedby={fieldErrors.event_name ? "error-event_name" : undefined} value={name} onChange={event => setName(event.target.value)} disabled={sending}/>{fieldError("event_name")}</div>
                  <div className="submission-schedule"><div className="submission-date-time"><div className="submission-field"><label htmlFor="submission-date">Event date</label><input id="submission-date" name="event_date" type="date" required min={dateBounds.min} max={dateBounds.max} value={date} onChange={event => setDate(event.target.value)} disabled={sending} aria-invalid={Boolean(fieldErrors.event_date)} aria-describedby={`submission-timezone submission-date-range${fieldErrors.event_date ? " error-event_date" : ""}`}/>{fieldError("event_date")}</div><div className="submission-field"><label htmlFor="submission-time">Start time</label><input id="submission-time" name="event_time" type="time" required value={time} onChange={event => setTime(event.target.value)} disabled={sending} aria-invalid={Boolean(fieldErrors.event_time)} aria-describedby={`submission-timezone${fieldErrors.event_time ? " error-event_time" : ""}`}/>{fieldError("event_time")}</div></div><p className="submission-note" id="submission-timezone">Philippine Time (UTC+8)</p><p className="submission-note" id="submission-date-range">Choose today through {recordedDateFormat.format(new Date(`${dateBounds.max}T00:00:00+08:00`))}, inclusive.</p></div>
                  <div className="submission-field"><label htmlFor="submission-link">Event link</label><input id="submission-link" name="event_link" type="url" inputMode="url" autoCapitalize="none" autoComplete="off" spellCheck={false} required maxLength={2048} placeholder="https://" value={link} onChange={event => setLink(event.target.value)} disabled={sending} aria-invalid={Boolean(fieldErrors.event_link)} aria-describedby={`submission-link-note${fieldErrors.event_link ? " error-event_link" : ""}`}/><p className="submission-note" id="submission-link-note">Use the organizer’s public event page.</p>{fieldError("event_link")}</div>
                  <div hidden aria-hidden="true"><label htmlFor="submission-website">Leave this blank</label><input id="submission-website" name="website" tabIndex={-1} autoComplete="off" value={website} onChange={event => setWebsite(event.target.value)}/></div>
                  {captchaRequired && active && !sending && siteKey && <SubmissionCaptcha siteKey={siteKey} reset={captchaReset} onToken={setToken}/>}
                  {fieldErrors.captcha && <p className="submission-error" role="alert">{fieldErrors.captcha}</p>}
                  {error && <p className="submission-error" role="alert">{error}</p>}
                  <div className="submission-form-close">
                    <div><p className="submission-note">To receive contributor credit if your event is approved and published, submit while signed in and set a username in My account.</p><p className="submission-note" id="submission-captcha-note">Signed-in users can submit without completing a CAPTCHA.</p></div>
                    <div className="submission-actions"><button className="submission-button" type="submit" disabled={sending} aria-describedby="submission-captcha-note">{sending ? 'Submitting…' : 'Submit for approval'}</button><button type="button" className="submission-text-button" onClick={onBack}>Cancel</button></div>
                  </div>
                </form>}
            </>}
        </section>
        <aside className="submission-guidance" aria-labelledby="submission-review-title"><h2 id="submission-review-title">Before it reaches the board</h2><p>Every submission goes to the site owner for review. Sending an event does not publish it.</p><h3>Start with the original</h3><p>Share the organizer’s public event page so the details can be checked.</p></aside>
      </div>
    </main>
    <footer className="submission-footer"><span>Built for the Philippine tech community.</span><span aria-label="Philippines, Philippine Time">Philippines · PHT</span></footer>
  </div>;
}
