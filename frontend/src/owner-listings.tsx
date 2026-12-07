import {useEffect, useRef, useState} from 'react';
import {OwnerConfirmation} from './owner-confirmation';

type Listing = {id: string; name: string; start: {value: string | null} | null; section: string; status?: string; removable: boolean};
type Benchmark = {submission_id: string; event_name: string; event_start: string; event_link: string; approved_at: string; published_at: string | null; removed_at: string | null};
const dateLabel = (value: string) => new Date(value).toLocaleString('en-PH', {
  timeZone: 'Asia/Manila', month: 'short', day: 'numeric', year: 'numeric',
  ...(/^\d{4}-\d{2}-\d{2}$/.test(value) ? {} : {hour: 'numeric', minute: '2-digit'} as const),
});

export function OwnerListings({view, csrf, onExpired}: {view: 'listings' | 'benchmarks'; csrf: string; onExpired: () => void}) {
  const [listings, setListings] = useState<Listing[]>([]), [benchmarks, setBenchmarks] = useState<Benchmark[]>([]);
  const [attempt, setAttempt] = useState(0), [loading, setLoading] = useState(true), [error, setError] = useState('');
  const [notice, setNotice] = useState(''), [confirmation, setConfirmation] = useState<Listing | null>(null), [busy, setBusy] = useState(false);
  const [query, setQuery] = useState('');
  const pending = useRef(false), refresh = useRef<HTMLButtonElement>(null);
  const focusRefresh = useRef(false);
  useEffect(() => {
    if (focusRefresh.current && !busy && !confirmation) {
      focusRefresh.current = false;
      refresh.current?.focus({preventScroll: true});
    }
  }, [busy, confirmation]);
  useEffect(() => {
    const controller = new AbortController();
    setLoading(true); setError('');
    fetch(`/api/owner/${view}`, {credentials: 'same-origin', cache: 'no-store', signal: controller.signal})
      .then(async response => {
        if (response.status === 401 || response.status === 403) { onExpired(); return; }
        if (!response.ok) throw new Error();
        const data = await response.json();
        if (!controller.signal.aborted) {
          if (view === 'listings') setListings(data.listings);
          else setBenchmarks(data.events);
        }
      }).catch(() => { if (!controller.signal.aborted) setError('This view could not be loaded. Use Refresh to try again.'); })
      .finally(() => { if (!controller.signal.aborted) setLoading(false); });
    return () => controller.abort();
  }, [view, attempt, onExpired]);
  async function remove(row: Listing) {
    if (pending.current) return;
    pending.current = true; setBusy(true); setError(''); setNotice('');
    try {
      const response = await fetch(`/api/owner/listings/${encodeURIComponent(row.id)}/remove`, {method: 'POST', credentials: 'same-origin', cache: 'no-store',
        headers: {'Content-Type': 'application/json', 'X-CSRF-Token': csrf}, body: JSON.stringify({confirm: true})});
      if (response.status === 401 || response.status === 403) { onExpired(); return; }
      if (!response.ok) throw new Error();
      focusRefresh.current = true;
      setConfirmation(null); setListings(previous => previous.filter(item => item.id !== row.id));
      setNotice('Event removed from the public listing. Its approval and benchmark record have been kept.');
    } catch { setError('Removal could not be confirmed. Cancel and refresh the list before trying again.'); }
    finally { pending.current = false; setBusy(false); }
  }
  const matches = (name: string) => name.toLocaleLowerCase().includes(query.trim().toLocaleLowerCase());
  const visibleListings = listings.filter(row => row.section === 'upcoming' && row.status !== 'cancelled' && matches(row.name));
  const visibleBenchmarks = benchmarks.filter(row => matches(row.event_name));
  return <section className="owner-submissions" aria-labelledby="owner-listings-title">
    <div className="owner-submissions-heading"><div><h2 id="owner-listings-title">{view === 'listings' ? 'Current listings' : 'Approved event benchmarks'}</h2>
      <p className="owner-muted">{view === 'listings' ? 'Upcoming and ongoing events. Past listings expire after two days. Contributor listings can be removed here.' : 'Approved submissions are saved here automatically, including events later removed or expired. Use these references for future benchmark checks.'}</p>
    </div><button ref={refresh} type="button" className="owner-text-button" disabled={loading || busy} onClick={() => setAttempt(value => value + 1)}>Refresh</button></div>
    <div className="owner-listing-tools"><div className="owner-field"><label htmlFor="owner-listing-search">Find an event</label><input id="owner-listing-search" type="search" value={query} onChange={event => setQuery(event.target.value)}/></div>
      {view === 'benchmarks' && <a className="owner-return" href="/api/owner/benchmarks?download=1" download>Download benchmark JSON</a>}</div>
    {notice && <p role="status">{notice}</p>}
    {error && !confirmation && <p className="owner-error" role="alert">{error}</p>}
    {loading ? <p role="status" className="owner-muted">Loading {view === 'listings' ? 'listings' : 'benchmarks'}…</p> : !error && <>
      <p className="owner-muted">{view === 'listings' ? visibleListings.length : visibleBenchmarks.length} {query ? 'matching ' : ''}{view === 'listings' ? 'active listings' : 'benchmark records'}</p>
      {!(view === 'listings' ? visibleListings.length : visibleBenchmarks.length) && <p className="owner-submissions-empty">{query ? 'No events match your search.' : view === 'listings' ? 'There are no active public listings.' : 'Approved events will appear here automatically.'}</p>}
      <ul className="owner-submission-list">{view === 'listings' ? visibleListings.map(row => <li key={row.id}>
        <div className="owner-submission-details"><h3><a href={`/?event=${encodeURIComponent(row.id)}`}>{row.name}</a></h3>
          {row.start?.value && <p>{dateLabel(row.start.value)} · PHT</p>}<p className="owner-muted">{row.removable ? 'Contributor listing' : 'Collected listing'} · {row.status === 'live' ? 'Ongoing' : row.status === 'end_unconfirmed' ? 'End unconfirmed' : 'Upcoming'}</p></div>
        {row.removable && <button type="button" className="owner-review-reject" onClick={() => { setError(''); setConfirmation(row); }} aria-label={`Remove ${row.name}`}>Remove</button>}
      </li>) : visibleBenchmarks.map(row => <li key={row.submission_id}><div className="owner-submission-details">
        <h3>{row.event_name}</h3><p>{dateLabel(row.event_start)} · PHT</p><p className="owner-submission-link">{row.event_link}</p>
        <p className="owner-muted">Approved {dateLabel(row.approved_at)} · PHT{row.removed_at ? ' · Removed from listings' : !row.published_at ? ' · Awaiting publication confirmation' : ''}</p>
      </div></li>)}</ul>
    </>}
    {confirmation && <OwnerConfirmation title="Remove this listing?" action="Remove from listing" busy={busy} error={error}
      onCancel={() => { setConfirmation(null); setError(''); }} onConfirm={() => void remove(confirmation)}>
      <p><strong>{confirmation.name}</strong></p><p>The event will no longer appear in the public listing. Its approval and benchmark record will be kept.</p>
    </OwnerConfirmation>}
  </section>;
}
