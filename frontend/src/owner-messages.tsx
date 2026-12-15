import {useEffect, useRef, useState} from 'react';

type Message = {id: string; kind: 'contact' | 'correction'; event_id: string | null; event_name: string | null; name: string; reply_email: string; message: string; created_at: string; status: 'unread' | 'resolved'; notification_status: string};
type Inbox = {messages: Message[]; next_cursor: string | null};

export function OwnerMessages({csrf, onExpired}: {csrf: string; onExpired: () => void}) {
  const [status, setStatus] = useState<'unread' | 'resolved'>('unread'), [attempt, setAttempt] = useState(0);
  const [rows, setRows] = useState<Message[]>([]), [cursor, setCursor] = useState<string | null>(null);
  const [loading, setLoading] = useState(true), [busy, setBusy] = useState(false), [error, setError] = useState(''), [notice, setNotice] = useState('');
  const generation = useRef(0), pending = useRef(false), refresh = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    const controller = new AbortController();
    generation.current += 1;
    setLoading(true); setError(''); setRows([]); setCursor(null); setBusy(false);
    fetch(`/api/owner/contact-messages?status=${status}`, {credentials: 'same-origin', cache: 'no-store', signal: controller.signal})
      .then(async response => {
        if (response.status === 401 || response.status === 403) { onExpired(); return; }
        if (!response.ok) throw new Error();
        const data: Inbox = await response.json();
        if (!controller.signal.aborted) { setRows(data.messages); setCursor(data.next_cursor); }
      }).catch(() => { if (!controller.signal.aborted) setError('Messages could not be loaded. Use Refresh messages to try again.'); })
      .finally(() => { if (!controller.signal.aborted) setLoading(false); });
    return () => { controller.abort(); generation.current += 1; };
  }, [status, attempt, onExpired]);
  async function act(identifier?: string) {
    if (pending.current || (!identifier && !cursor)) return;
    pending.current = true; setBusy(true); setError('');
    const current = generation.current;
    try {
      const response = await fetch(identifier ? `/api/owner/contact-messages/${encodeURIComponent(identifier)}/resolve` : `/api/owner/contact-messages?status=${status}&before=${encodeURIComponent(cursor!)}`, {
        credentials: 'same-origin', cache: 'no-store', ...(identifier ? {method: 'POST', headers: {'Content-Type': 'application/json', 'X-CSRF-Token': csrf}, body: JSON.stringify({resolve: true})} : {}),
      });
      if (current !== generation.current) return;
      if (response.status === 401 || response.status === 403) { onExpired(); return; }
      if (!response.ok) throw new Error();
      if (identifier) {
        setRows(previous => previous.filter(row => row.id !== identifier)); setNotice('Message marked as resolved.');
        requestAnimationFrame(() => refresh.current?.focus());
      } else {
        const data: Inbox = await response.json();
        if (current === generation.current) { setRows(previous => [...previous, ...data.messages.filter(row => !previous.some(item => item.id === row.id))]); setCursor(data.next_cursor); }
      }
    } catch { if (current === generation.current) setError('The action could not be confirmed. Refresh messages before trying again.'); }
    finally { pending.current = false; if (current === generation.current) setBusy(false); }
  }
  return <section className="owner-submissions" aria-labelledby="owner-messages-title">
    <div className="owner-submissions-heading"><div><h2 id="owner-messages-title">Contact &amp; corrections</h2><p className="owner-muted">All accepted messages appear here. Email alerts share a limit with event submissions: 3 per hour and 10 per 24 hours.</p></div><button ref={refresh} className="owner-text-button" disabled={busy || loading} onClick={() => setAttempt(value => value + 1)}>Refresh messages</button></div>
    <div className="owner-range" role="group" aria-label="Message status">{(['unread', 'resolved'] as const).map(value => <button key={value} type="button" aria-pressed={status === value} disabled={busy} onClick={() => {setStatus(value); setNotice('');}}>{value === 'unread' ? 'Needs review' : 'Resolved'}</button>)}</div>
    {notice && <p role="status" className="owner-submission-notice">{notice}</p>}
    {error && <p role="alert" className="owner-error">{error}</p>}
    {loading ? <p role="status" className="owner-muted">Loading messages…</p> : !rows.length && !error ? <p className="owner-submissions-empty">{status === 'unread' ? 'No messages waiting for review.' : 'No resolved messages yet.'}</p>
      : <ul className="owner-submission-list">{rows.map(row => <li key={row.id}><div className="owner-submission-details"><h3>{row.kind === 'correction' ? 'Correction: ' + row.event_name : 'Contact message'}</h3>
        {row.event_id && <p className="owner-submission-link"><a href={`/?event=${encodeURIComponent(row.event_id)}`}>Event ID: {row.event_id}</a></p>}
        <p className="owner-message-body">{row.message}</p>
        <p className="owner-muted">From: {row.name || 'Name not provided'}</p><p className="owner-submission-link">Reply email: {row.reply_email || 'Not provided'}</p>
        <p className="owner-muted"><time dateTime={row.created_at}>{new Date(row.created_at).toLocaleString('en-PH', {timeZone: 'Asia/Manila'})}</time> · PHT</p>
        <p className="owner-muted">Email alert: {row.notification_status === 'suppressed' ? 'not sent — shared limit reached' : row.notification_status === 'sending' ? 'delivery unconfirmed' : row.notification_status}.</p>
      </div>{status === 'unread' && <div className="owner-submission-actions"><button type="button" className="owner-button" disabled={busy} onClick={() => void act(row.id)}>Mark resolved</button></div>}</li>)}</ul>}
    {cursor && <button type="button" className="owner-text-button" disabled={busy} onClick={() => void act()}>{busy ? 'Loading…' : 'Load more messages'}</button>}
  </section>;
}
