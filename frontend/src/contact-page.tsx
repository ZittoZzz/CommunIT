import {useEffect, useRef, useState, type FormEvent, type ReactNode, type RefObject} from 'react';
import {SubmissionCaptcha} from './submission-captcha';
import {staticSnapshot} from './public-data';
import './event-submissions.css';
import './contact.css';

type Settings = {enabled?: boolean; captcha_site_key?: string; csrf_token?: string};

export function ContactPage({active, eventId, onBack, masthead, headingRef}: {
  active: boolean; eventId: string; onBack: () => void; masthead: ReactNode; headingRef: RefObject<HTMLHeadingElement | null>;
}) {
  const [kind, setKind] = useState(eventId ? 'correction' : 'contact');
  const [name, setName] = useState(''), [email, setEmail] = useState(''), [message, setMessage] = useState('');
  const [website, setWebsite] = useState(''), [token, setToken] = useState('');
  const [settings, setSettings] = useState<Settings>({}), [attempt, setAttempt] = useState(0), [reset, setReset] = useState(0);
  const [availability, setAvailability] = useState<'loading' | 'ready' | 'unavailable'>('loading');
  const [sending, setSending] = useState(false), [sent, setSent] = useState(false), [error, setError] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const inFlight = useRef(false), isActive = useRef(active), result = useRef<HTMLDivElement>(null);
  isActive.current = active;
  useEffect(() => {
    isActive.current = active;
    return () => { isActive.current = false; };
  }, [active]);
  const correction = kind === 'correction';
  useEffect(() => {
    if (!active || staticSnapshot) return;
    const controller = new AbortController();
    setAvailability('loading');
    fetch('/api/account/contact-messages/config', {credentials: 'same-origin', cache: 'no-store', signal: controller.signal})
      .then(async response => {
        if (!response.ok) throw new Error();
        const data: Settings = await response.json();
        if (!controller.signal.aborted) {
          setSettings(data);
          setAvailability(data.enabled === true && data.captcha_site_key ? 'ready' : 'unavailable');
        }
      }).catch(() => { if (!controller.signal.aborted) setAvailability('unavailable'); });
    return () => controller.abort();
  }, [active, attempt]);
  useEffect(() => { if (sent && active) result.current?.focus({preventScroll: true}); }, [sent, active]);
  function showErrors(next: Record<string, string>) {
    setErrors(next);
    requestAnimationFrame(() => {
      if (isActive.current) document.getElementById(`contact-${Object.keys(next)[0]}`)?.focus();
    });
  }
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (inFlight.current || availability !== 'ready') return;
    setError(''); setErrors({});
    const next: Record<string, string> = {};
    if (correction && !eventId) next.kind = 'Open the event and choose Report a correction to attach it.';
    if ([...message.trim()].length < 10 || [...message.trim()].length > 3000) next.message = 'Use 10–3,000 characters for your message.';
    if (email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) next.reply_email = 'Enter a valid email address, or leave it blank.';
    if (!token) next.captcha = 'Complete the CAPTCHA before sending.';
    if (Object.keys(next).length) { showErrors(next); return; }
    inFlight.current = true; setSending(true);
    try {
      const response = await fetch('/api/account/contact-messages', {
        method: 'POST', credentials: 'same-origin', cache: 'no-store',
        headers: {'Content-Type': 'application/json', ...(settings.csrf_token ? {'X-CSRF-Token': settings.csrf_token} : {})},
        body: JSON.stringify({kind, event_id: correction ? eventId : null, name: name.trim(), reply_email: email.trim(), message: message.trim(), website, captcha_token: token}),
      });
      if (response.status !== 202) {
        const body = await response.json().catch(() => ({}));
        if (body.code === 'csrf_expired') setAttempt(value => value + 1);
        if (body.code === 'captcha_required' || body.code === 'captcha_unconfigured') setSettings(body);
        const text = [400, 429, 503, 413].includes(response.status) && typeof body.message === 'string'
          ? body.message : 'Your message could not be confirmed. Your details are still here; please try again.';
        if (response.status === 400 && ['kind', 'event_id', 'name', 'reply_email', 'message', 'captcha'].includes(body.field)) showErrors({[body.field]: text});
        else setError(text);
        return;
      }
      setSent(true); setName(''); setEmail(''); setMessage(''); setWebsite('');
    } catch { setError('Your message could not be confirmed. Check your connection and try again. Your details are still here.'); }
    finally { inFlight.current = false; setSending(false); setToken(''); setReset(value => value + 1); }
  }
  const fieldError = (field: string) => errors[field] ? <p className="submission-error" id={`contact-error-${field}`}>{errors[field]}</p> : null;
  return <div className="submission-page contact-page source-surface" hidden={!active}>
    {masthead}
    <main className="submission-main">
      <button className="submission-back" type="button" onClick={onBack}><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true"><path d="M19 12H5m6-6-6 6 6 6"/></svg>Back</button>
      <div className="submission-layout">
        <div className="submission-introduction"><h1 ref={headingRef} tabIndex={-1}>{correction ? 'Report a correction' : 'Contact us'}</h1><p>{correction ? 'Help keep the event details useful and up to date.' : 'Have a question or something to share about CommunIT? Send us a message.'}</p></div>
        <section className="submission-sheet" aria-label="Contact form">
          {staticSnapshot ? <div className="submission-state"><h2>Messages are unavailable</h2><p role="status">Messages can’t be submitted from this saved preview.</p></div>
            : sent ? <div className="submission-success" ref={result} tabIndex={-1} role="status"><h2>Message received.</h2><p>{correction ? 'Your correction is saved for review. Event details stay unchanged until they have been checked.' : 'Your message is saved for the CommunIT team to review.'}</p><div className="submission-actions"><button className="submission-button" type="button" onClick={onBack}>Done</button></div></div>
              : <><div className="submission-form-heading"><h2>Your message</h2><p>Name and reply email are optional.</p></div>
                {availability === 'loading' ? <p className="submission-state" role="status">Opening the contact form…</p>
                  : availability === 'unavailable' ? <div className="submission-state"><p role="status">Messages are temporarily unavailable. Please try again shortly.</p><button className="submission-text-button" type="button" onClick={() => setAttempt(value => value + 1)}>Try again</button></div>
                    : <form className="submission-form" noValidate onSubmit={submit} aria-busy={sending}>
                      <div className="submission-field"><label htmlFor="contact-kind">Message type</label><select id="contact-kind" value={kind} disabled={sending} onChange={event => {setKind(event.target.value); setErrors({});}} aria-invalid={Boolean(errors.kind)} aria-describedby={errors.kind ? 'contact-error-kind' : undefined}><option value="contact">Contact us</option><option value="correction" disabled={!eventId}>Report a correction</option></select>{fieldError('kind')}</div>
                      {correction && <div className="submission-field"><label htmlFor="contact-event_id">Event ID</label><input id="contact-event_id" value={eventId} readOnly aria-describedby={`contact-event-note${errors.event_id ? ' contact-error-event_id' : ''}`}/><p className="submission-note" id="contact-event-note">Attached from the event you selected.</p>{fieldError('event_id')}</div>}
                      <div className="submission-field"><label htmlFor="contact-message">{correction ? 'What needs to change?' : 'Message'}</label><textarea id="contact-message" name="message" rows={6} required maxLength={3000} value={message} disabled={sending} onChange={event => setMessage(event.target.value)} aria-invalid={Boolean(errors.message)} aria-describedby={`contact-message-note${errors.message ? ' contact-error-message' : ''}`}/><p className="submission-note" id="contact-message-note">{correction ? 'Include the updated details and an organizer link, if available. ' : ''}10–3,000 characters.</p>{fieldError('message')}</div>
                      <div className="submission-field"><label htmlFor="contact-name">Name <span className="contact-optional">(optional)</span></label><input id="contact-name" name="name" autoComplete="name" maxLength={100} value={name} disabled={sending} onChange={event => setName(event.target.value)} aria-invalid={Boolean(errors.name)} aria-describedby={errors.name ? 'contact-error-name' : undefined}/>{fieldError('name')}</div>
                      <div className="submission-field"><label htmlFor="contact-reply_email">Reply email <span className="contact-optional">(optional)</span></label><input id="contact-reply_email" name="email" type="email" autoComplete="email" autoCapitalize="none" spellCheck={false} maxLength={254} value={email} disabled={sending} onChange={event => setEmail(event.target.value)} aria-invalid={Boolean(errors.reply_email)} aria-describedby={`contact-email-note${errors.reply_email ? ' contact-error-reply_email' : ''}`}/><p className="submission-note" id="contact-email-note">Leave an address if you’d like a reply.</p>{fieldError('reply_email')}</div>
                      <div hidden aria-hidden="true"><label htmlFor="contact-website">Leave this blank</label><input id="contact-website" tabIndex={-1} autoComplete="off" value={website} onChange={event => setWebsite(event.target.value)}/></div>
                      <div id="contact-captcha" tabIndex={-1}>{active && !sending && settings.captcha_site_key && <SubmissionCaptcha siteKey={settings.captcha_site_key} reset={reset} onToken={setToken}/>}</div>
                      {errors.captcha && <p className="submission-error" role="alert">{errors.captcha}</p>}
                      {error && <p className="submission-error" role="alert">{error}</p>}
                      <div className="submission-form-close"><p className="submission-note">Your message and any contact details are private to the site owner. Don’t include passwords or other sensitive information.</p><div className="submission-actions"><button className="submission-button" type="submit" disabled={sending}>{sending ? 'Sending…' : 'Send message'}</button><button className="submission-text-button" type="button" onClick={onBack}>Cancel</button></div></div>
                    </form>}
              </>}
        </section>
        <aside className="submission-guidance"><h2>A direct line to CommunIT</h2><p>Questions, broken links and correction requests go to the site owner for review.</p><h3>Sharing a new event?</h3><p>Use <a href="/?view=submit-event">Submit an event</a> to suggest an event for the board.</p></aside>
      </div>
    </main>
    <footer className="submission-footer"><span>Built for the Philippine tech community.</span><span aria-label="Philippines, Philippine Time">Philippines · PHT</span></footer>
  </div>;
}
