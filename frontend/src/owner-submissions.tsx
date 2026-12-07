import {useEffect, useLayoutEffect, useRef, useState} from 'react';
import {OwnerConfirmation} from './owner-confirmation';

type Status = 'pending' | 'approved' | 'rejected';
type Submission = {id: string; event_name: string; event_start: string; event_link: string; status: Status; created_at: string; reviewed_at: string | null; submitter_user_id?: string | null; is_anonymous?: number; captcha_status?: string; notification_status?: string; published_at?: string | null; public_event_id?: string | null; removed_at?: string | null};
type Queue = {submissions: Submission[]; next_cursor: string | null; capacity?: {full: boolean}};
const dateLabel = (value: string) => new Date(value).toLocaleString('en-PH', {timeZone: 'Asia/Manila', month: 'short', day: 'numeric', year: 'numeric', hour: 'numeric', minute: '2-digit'});
function safeLink(value: string) {
  try { const url = new URL(value); return ['https:', 'http:'].includes(url.protocol) && !url.username && !url.password ? url.href : null; }
  catch { return null; }
}

export function OwnerSubmissions({csrf, onExpired}: {csrf: string; onExpired: () => void}) {
  const [status, setStatus] = useState<Status>('pending'), [attempt, setAttempt] = useState(0);
  const [rows, setRows] = useState<Submission[]>([]), [cursor, setCursor] = useState<string | null>(null);
  const [loading, setLoading] = useState(true), [more, setMore] = useState(false), [error, setError] = useState('');
  const [busy, setBusy] = useState<string | null>(null), [notice, setNotice] = useState('');
  const [confirmation, setConfirmation] = useState<{row: Submission; decision: 'approved' | 'rejected'} | null>(null);
  const [full, setFull] = useState(false);
  const refresh = useRef<HTMLButtonElement>(null), pending = useRef(false), generation = useRef(0);
  const confirmationTrigger = useRef<HTMLButtonElement | null>(null), returnFocus = useRef<HTMLButtonElement | null>(null);
  useLayoutEffect(() => {
    if (!confirmation && returnFocus.current) {
      if (returnFocus.current.isConnected) returnFocus.current.focus({preventScroll: true});
      returnFocus.current = null;
    }
  }, [confirmation]);
  const cancelConfirmation = () => {
    returnFocus.current = confirmationTrigger.current;
    setConfirmation(null); setError('');
  };
  useEffect(() => {
    const controller = new AbortController();
    generation.current += 1;
    setLoading(true); setError(''); setRows([]); setCursor(null); setMore(false);
    fetch(`/api/owner/submissions?status=${status}&limit=25`, {credentials: 'same-origin', cache: 'no-store', signal: controller.signal})
      .then(async response => {
        if (response.status === 401 || response.status === 403) { onExpired(); return; }
        if (!response.ok) throw new Error('Unavailable');
        const data: Queue = await response.json();
        if (!controller.signal.aborted) { setRows(data.submissions); setCursor(data.next_cursor); setFull(Boolean(data.capacity?.full)); }
      }).catch(() => { if (!controller.signal.aborted) setError('Submissions could not be loaded. Use Refresh submissions to try again.'); })
      .finally(() => { if (!controller.signal.aborted) setLoading(false); });
    return () => controller.abort();
  }, [status, attempt, onExpired]);

  async function loadMore() {
    if (!cursor || more || pending.current) return;
    const current = generation.current;
    setMore(true); setError('');
    try {
      const response = await fetch(`/api/owner/submissions?status=${status}&limit=25&before=${encodeURIComponent(cursor)}`, {credentials: 'same-origin', cache: 'no-store'});
      if (current !== generation.current) return;
      if (response.status === 401 || response.status === 403) { onExpired(); return; }
      if (!response.ok) throw new Error();
      const data: Queue = await response.json();
      if (current === generation.current) { setRows(previous => [...previous, ...data.submissions.filter(row => !previous.some(item => item.id === row.id))]); setCursor(data.next_cursor); }
    } catch { if (current === generation.current) setError('More submissions could not be loaded. Please try again.'); }
    finally { if (current === generation.current) setMore(false); }
  }
  async function review(row: Submission, decision: 'approved' | 'rejected') {
    if (pending.current) return;
    pending.current = true; setBusy(row.id); setError(''); setNotice('');
    try {
      const response = await fetch(`/api/owner/submissions/${encodeURIComponent(row.id)}/review`, {method: 'POST', credentials: 'same-origin', cache: 'no-store', headers: {'Content-Type': 'application/json', 'X-CSRF-Token': csrf}, body: JSON.stringify(decision === 'approved' ? {decision, publish: true} : {decision})});
      if (response.status === 401 || response.status === 403) { onExpired(); return; }
      if (response.status === 409) {
        const data = await response.json();
        setConfirmation(null); setNotice(data.message || 'This submission has already been reviewed. The queue has been refreshed.'); setAttempt(value => value + 1); return;
      }
      if (response.status === 400) { const data = await response.json(); setError(data.message || 'Check the event details before publishing.'); return; }
      if (!response.ok) throw new Error();
      setRows(previous => previous.filter(item => item.id !== row.id));
      setConfirmation(null);
      if (status === 'approved') setAttempt(value => value + 1);
      setNotice(decision === 'approved' ? 'Event approved and published. It has also been saved to Benchmarks.' : 'Submission rejected.');
      requestAnimationFrame(() => refresh.current?.focus({preventScroll: true}));
    } catch { setError('The review could not be confirmed. Refresh submissions before trying again.'); }
    finally { pending.current = false; setBusy(null); }
  }

  return <section className="owner-submissions" aria-labelledby="owner-submissions-title">
    <div className="owner-submissions-heading"><div><h2 id="owner-submissions-title">Event submissions</h2><p className="owner-muted">Review suggestions from the community. Confirm approval to publish an event and save it to Benchmarks.</p></div><button ref={refresh} className="owner-text-button" disabled={Boolean(busy) || loading || more} onClick={() => setAttempt(value => value + 1)}>Refresh submissions</button></div>
    <div className="owner-range" role="group" aria-label="Submission status">{(['pending', 'approved', 'rejected'] as const).map(value => <button type="button" key={value} aria-pressed={status === value} disabled={Boolean(busy)} onClick={() => { setStatus(value); setNotice(''); }}>{value === 'pending' ? 'Pending review' : value === 'approved' ? 'Approved' : 'Rejected'}</button>)}</div>
    {notice && <p role="status" className="owner-submission-notice">{notice}</p>}
    {full && <p className="owner-notice" role="status">The submission queue has reached its storage limit. New submissions are paused. Review pending events or archive reviewed records before reopening intake.</p>}
    {error && !confirmation && <p role="alert" className="owner-error">{error}</p>}
    {loading ? <p role="status" className="owner-muted">Loading submissions…</p> : !rows.length && !error ? <p className="owner-submissions-empty">{status === 'pending' ? 'No events waiting for review. New submissions will appear here.' : `No ${status} submissions yet.`}</p>
      : <ul className="owner-submission-list">{rows.map(row => {
        const url = safeLink(row.event_link);
        return <li key={row.id}><div className="owner-submission-details"><h3>{row.event_name}</h3><p><time dateTime={row.event_start}>{dateLabel(row.event_start)}</time> · PHT</p><p className="owner-submission-link">{url ? <a href={url} target="_blank" rel="noopener noreferrer nofollow" referrerPolicy="no-referrer">{row.event_link}<span className="sr-only"> (opens in a new tab)</span></a> : 'Invalid event link'}</p><p className="owner-muted">Submitted <time dateTime={row.created_at}>{dateLabel(row.created_at)}</time> · PHT</p>{<p className="owner-muted">{row.is_anonymous !== 0 ? 'Anonymous submission' : `Account submission · ${row.submitter_user_id}`}</p>}{row.captcha_status === 'unavailable' && <p className="owner-notice">Extra review needed: CAPTCHA service was unavailable.</p>}{row.notification_status && row.notification_status !== 'sent' && <p className="owner-muted">Admin notification: {row.notification_status === 'disabled' ? 'not configured when submitted' : row.notification_status === 'sending' ? 'delivery unconfirmed' : row.notification_status}.</p>}{row.reviewed_at && <p className="owner-muted">{status === 'approved' ? 'Approved' : 'Rejected'} <time dateTime={row.reviewed_at}>{dateLabel(row.reviewed_at)}</time> · PHT</p>}</div>
          {status === 'pending' && <div className="owner-submission-actions"><button type="button" className="owner-button" disabled={Boolean(busy)} aria-label={`Approve ${row.event_name}`} onClick={event => { setError(''); confirmationTrigger.current = event.currentTarget; setConfirmation({row, decision: 'approved'}); }}>Approve</button><button type="button" className="owner-review-reject" disabled={Boolean(busy)} aria-label={`Reject ${row.event_name}`} onClick={event => { setError(''); confirmationTrigger.current = event.currentTarget; setConfirmation({row, decision: 'rejected'}); }}>Reject</button></div>}
          {status === 'approved' && <div className="owner-publication-state">{row.removed_at ? <p>Removed from listings</p> : row.published_at ? <a href={`/?event=${encodeURIComponent(row.public_event_id || '')}`}>View event</a> : <button type="button" className="owner-button" onClick={event => { setError(''); confirmationTrigger.current = event.currentTarget; setConfirmation({row, decision: 'approved'}); }}>Publish</button>}</div>}
        </li>;
      })}</ul>}
    {cursor && <button className="owner-text-button" disabled={more || Boolean(busy)} onClick={() => void loadMore()}>{more ? 'Loading more…' : 'Load more submissions'}</button>}
    {confirmation && <OwnerConfirmation title={confirmation.decision === 'approved' ? 'Publish this event?' : 'Reject this submission?'} action={confirmation.decision === 'approved' ? 'Approve and publish' : 'Reject submission'} busy={Boolean(busy)} error={error}
      onCancel={cancelConfirmation} onConfirm={() => void review(confirmation.row, confirmation.decision)}>
      <p><strong>{confirmation.row.event_name}</strong></p>
      <p>{confirmation.decision === 'approved' ? 'The event name, start time and link will appear in the public listing. This approval will also be saved to Benchmarks.' : 'This suggestion will leave pending review and will not be published. Its record will remain in Rejected, but it cannot be restored from this screen.'}</p>
    </OwnerConfirmation>}
  </section>;
}
