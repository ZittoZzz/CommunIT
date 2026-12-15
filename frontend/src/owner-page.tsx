import {useCallback, useEffect, useRef, useState} from 'react';
import {OwnerMessages} from './owner-messages';
import {OwnerSubmissions} from './owner-submissions';
import {OwnerListings} from './owner-listings';
import {mainNavigation} from './navigation';
import {GlassNavigation} from './glass-navigation';

type Session = {configured: boolean; authenticated: boolean; username?: string; csrf_token?: string};
type Totals = {visitors: number; visits: number; pageviews: number; event_opens: number; registration_clicks: number; course_clicks: number};
type Analytics = {
  days: number; timezone: string; tracking_enabled: boolean; totals: Totals;
  daily: {date: string; visitors: number; visits: number; pageviews: number}[];
  events: {id: string; title?: string; opens: number; clicks: number}[];
  courses: {id: string; title?: string; clicks: number}[];
  referrers: {name: string; visits: number}[]; devices: {name: string; visits: number}[]; actions: {name: string; count: number}[];
};
class RequestError extends Error { constructor(public status: number) { super('Request failed'); } }
async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const response = await fetch(path, {...options, credentials: 'same-origin', cache: 'no-store'});
  if (!response.ok) throw new RequestError(response.status);
  return response.json() as Promise<T>;
}
function ownerLocation(view: 'sign-in' | 'analytics') {
  if (view === 'sign-in') window.location.replace(mainNavigation.account);
  else history.replaceState(null, '', mainNavigation.analytics);
}
const number = (value: number) => value.toLocaleString('en-PH');
const dayLabel = (value: string) => new Date(`${value}T12:00:00+08:00`).toLocaleDateString('en-PH', {month: 'short', day: 'numeric', timeZone: 'Asia/Manila'});
const metrics: [keyof Totals, string][] = [
  ['visitors', 'Estimated visitors'], ['visits', 'Visits'], ['pageviews', 'Pageviews'],
  ['event_opens', 'Event opens'], ['registration_clicks', 'Organizer clicks'], ['course_clicks', 'Course clicks'],
];
function Breakdown({title, label, columns, rows}: {title: string; label: string; columns: string[]; rows: {label: string; values: number[]}[]}) {
  return <section className="owner-breakdown"><h2>{title}</h2>
    {rows.length ? <div className="owner-table-wrap"><table>
      <thead><tr><th scope="col">{label}</th>{columns.map(column => <th scope="col" key={column}>{column}</th>)}</tr></thead>
      <tbody>{rows.map((row, index) => <tr key={`${row.label}-${index}`}><th scope="row">{row.label}</th>{row.values.map((value, column) => <td key={column}>{number(value)}</td>)}</tr>)}</tbody>
    </table></div> : <p className="owner-muted">No activity recorded yet.</p>}
  </section>;
}
function Report({report, labels}: {report: Analytics; labels: Record<string, string>}) {
  const empty = Object.values(report.totals).every(value => value === 0);
  return <>
    {!report.tracking_enabled && <p className="owner-notice" role="status">Tracking is paused for this site. Previously recorded activity remains available.</p>}
    <dl className="owner-metrics">{metrics.map(([key, label]) => <div key={key}><dt>{label}</dt><dd>{number(report.totals[key])}</dd></div>)}</dl>
    {empty && <div className="owner-empty"><h2>Your first visits will appear here.</h2><p>There is no recorded activity for this period. Choose a longer period to check earlier visits.</p></div>}
    <section className="owner-breakdown"><h2>Daily activity</h2><p className="owner-muted">Dates follow Philippine Time · Asia/Manila.</p>
      <div className="owner-table-wrap owner-daily" tabIndex={0} role="region" aria-label="Daily activity table, scroll to see more dates">
        <table><thead><tr><th scope="col">Date</th><th scope="col">Visitors</th><th scope="col">Visits</th><th scope="col">Pageviews</th></tr></thead>
          <tbody>{[...report.daily].reverse().map(day => <tr key={day.date}><th scope="row"><time dateTime={day.date}>{dayLabel(day.date)}</time></th><td>{number(day.visitors)}</td><td>{number(day.visits)}</td><td>{number(day.pageviews)}</td></tr>)}</tbody>
        </table>
      </div>
    </section>
    <div className="owner-grid">
      <Breakdown title="Popular events" label="Event" columns={['Opens', 'Outbound clicks']} rows={report.events.map(row => ({label: row.title || labels[`event:${row.id}`] || `Unavailable event · ${row.id}`, values: [row.opens, row.clicks]}))}/>
      <Breakdown title="Popular courses" label="Course" columns={['Clicks']} rows={report.courses.map(row => ({label: row.title || labels[`course:${row.id}`] || `Unavailable course · ${row.id}`, values: [row.clicks]}))}/>
    </div>
    <details className="owner-details"><summary>Traffic sources, devices and actions</summary><div className="owner-grid">
      <Breakdown title="Traffic sources" label="Source" columns={['Visits']} rows={report.referrers.map(row => ({label: row.name || 'Direct / unknown', values: [row.visits]}))}/>
      <Breakdown title="Devices" label="Device" columns={['Visits']} rows={report.devices.map(row => ({label: row.name || 'Unknown', values: [row.visits]}))}/>
      <Breakdown title="Actions" label="Action" columns={['Count']} rows={report.actions.map(row => ({label: row.name.replaceAll('_', ' '), values: [row.count]}))}/>
    </div></details>
    <p className="owner-footnote">Visitors are browser estimates and may be counted again after 30 days or on another device. Visits end after 30 minutes of inactivity in a tab. Daily visitor and visit counts can overlap. Organizer clicks include official event and registration links; they do not confirm completed registrations. Signed-in owner activity is excluded.</p>
  </>;
}
export default function OwnerPage() {
  const [managementView, setManagementView] = useState<'submissions' | 'listings' | 'benchmarks' | 'messages'>(() => new URLSearchParams(location.search).get('inbox') === 'messages' ? 'messages' : 'submissions');
  const [session, setSession] = useState<Session | null>(null);
  const [sessionError, setSessionError] = useState(false), [sessionAttempt, setSessionAttempt] = useState(0);
  const [signingOut, setSigningOut] = useState(false);
  const [logoutError, setLogoutError] = useState('');
  const [days, setDays] = useState(7), [report, setReport] = useState<Analytics | null>(null);
  const [reportError, setReportError] = useState(''), [reportAttempt, setReportAttempt] = useState(0);
  const [labels, setLabels] = useState<Record<string, string>>({});
  const [userCount, setUserCount] = useState<number | null>(null);
  const [userCountError, setUserCountError] = useState(false), [userCountAttempt, setUserCountAttempt] = useState(0);
  const heading = useRef<HTMLHeadingElement>(null);
  const expireSession = useCallback(() => {
    setSession({configured: true, authenticated: false}); setReport(null);
    ownerLocation('sign-in');
  }, []);
  useEffect(() => {
    const controller = new AbortController();
    setSessionError(false);
    request<Session>('/api/owner/session', {signal: controller.signal}).then(value => {
      setSession(value); ownerLocation(value.authenticated ? 'analytics' : 'sign-in');
    }).catch(() => { if (!controller.signal.aborted) setSessionError(true); });
    return () => controller.abort();
  }, [sessionAttempt]);
  useEffect(() => {
    if (session) heading.current?.focus({preventScroll: true});
  }, [session?.authenticated]);
  useEffect(() => {
    if (!session?.authenticated) return;
    const controller = new AbortController();
    setUserCount(null); setUserCountError(false);
    request<{registered_users: number}>('/api/owner/users/count', {signal: controller.signal}).then(value => {
      if (controller.signal.aborted) return;
      if (!Number.isSafeInteger(value.registered_users) || value.registered_users < 0) throw new Error('Invalid user count');
      setUserCount(value.registered_users);
    }).catch(error => {
      if (controller.signal.aborted) return;
      if (error instanceof RequestError && (error.status === 401 || error.status === 403)) expireSession();
      else setUserCountError(true);
    });
    return () => controller.abort();
  }, [session?.authenticated, userCountAttempt, expireSession]);
  useEffect(() => {
    if (!session?.authenticated) return;
    const controller = new AbortController();
    // Titles are presentation only. A catalogue failure never blocks the report.
    void Promise.allSettled([
      request<{events: {id: string; name: string}[]}>('/api/events', {signal: controller.signal}),
      request<{opportunities: {id: string; title: string}[]}>('/api/opportunities', {signal: controller.signal}),
    ]).then(([events, courses]) => {
      if (controller.signal.aborted) return;
      const next: Record<string, string> = {};
      if (events.status === 'fulfilled') for (const row of events.value.events) next[`event:${row.id}`] = row.name;
      if (courses.status === 'fulfilled') for (const row of courses.value.opportunities) next[`course:${row.id}`] = row.title;
      setLabels(next);
    });
    return () => controller.abort();
  }, [session?.authenticated]);
  useEffect(() => {
    if (!session?.authenticated) return;
    const controller = new AbortController();
    setReport(null); setReportError('');
    request<Analytics>(`/api/owner/analytics?days=${days}`, {signal: controller.signal}).then(setReport).catch(error => {
      if (controller.signal.aborted) return;
      if (error instanceof RequestError && (error.status === 401 || error.status === 403)) {
        setSession({configured: true, authenticated: false}); ownerLocation('sign-in');
      } else setReportError('Activity could not be loaded. Please try again.');
    });
    return () => controller.abort();
  }, [session?.authenticated, days, reportAttempt]);
  async function signOut() {
    if (signingOut) return;
    setSigningOut(true); setLogoutError('');
    try {
      await request('/api/owner/sign-out', {method: 'POST', headers: {'Content-Type': 'application/json', 'X-CSRF-Token': session?.csrf_token || ''}, body: '{}'});
      setSession({configured: true, authenticated: false}); setReport(null); ownerLocation('sign-in');
    } catch (error) {
      if (error instanceof RequestError && error.status === 401) { setSession({configured: true, authenticated: false}); setReport(null); ownerLocation('sign-in'); }
      else setLogoutError('Sign-out could not be completed. Use Sign out to try again.');
    } finally { setSigningOut(false); }
  }
  return <div className="owner-page">
    <a className="owner-skip" href="#owner-content">Skip to content</a>
    <header className="warm-masthead owner-masthead">
      <a className="warm-brand" href={mainNavigation.home} aria-label="CommunIT"><img src="/brand/communit-cit.svg" width="36" height="36" alt=""/><span>Commun<strong>IT</strong></span></a>
      <GlassNavigation><a className="intro-sources-link" href={mainNavigation.events}><span className="glass-navigation-label">Events</span></a><a className="intro-sources-link" href={mainNavigation.courses}><span className="glass-navigation-label">Courses</span></a><a className="intro-sources-link" href={mainNavigation.sources}><span className="glass-navigation-label">Sources</span></a>
        {session?.authenticated ? <button className="intro-sources-link owner-nav-button" type="button" onClick={signOut} disabled={signingOut}><span className="glass-navigation-label">{signingOut ? 'Signing out…' : 'Sign out'}</span></button> : <a className="intro-sources-link" href={mainNavigation.signIn} aria-current="page"><span className="glass-navigation-label">Sign in</span></a>}
      </GlassNavigation>
    </header>
    <main className="owner-main" id="owner-content" tabIndex={-1}>
      {!session ? <div className="owner-auth"><h1>Owner access</h1>{sessionError ? <><p role="alert">Owner access could not be loaded.</p><button className="owner-button" onClick={() => setSessionAttempt(value => value + 1)}>Try again</button></> : <p role="status">Checking your session…</p>}</div>
      : !session.authenticated ? <p role="status">Opening your CommunIT account…</p> : <>
        <div className="owner-heading"><div><h1 ref={heading} tabIndex={-1}>Owner dashboard</h1><p className="owner-muted">Review community submissions and website activity.</p></div></div>
        <div className="owner-user-count" aria-live="polite">
          <dl><dt>Registered users</dt><dd>{userCount === null ? '—' : number(userCount)}</dd></dl>
          {userCountError ? <div><p role="alert">User count is unavailable.</p><button type="button" className="owner-text-button" onClick={() => setUserCountAttempt(value => value + 1)}>Retry user count</button></div>
            : <p className="owner-muted">{userCount === null ? 'Loading user count…' : 'Current total'}</p>}
        </div>
        {logoutError && <p className="owner-notice" role="alert">{logoutError}</p>}
        <div className="owner-range owner-management-nav" role="group" aria-label="Manage events">
          {([['submissions', 'Submissions'], ['messages', 'Messages'], ['listings', 'Current listings'], ['benchmarks', 'Benchmarks']] as const).map(([value, label]) => <button type="button" key={value} aria-pressed={managementView === value} onClick={() => setManagementView(value)}>{label}</button>)}
        </div>
        {managementView === 'submissions' ? <OwnerSubmissions csrf={session.csrf_token || ''} onExpired={expireSession}/> : managementView === 'messages' ? <OwnerMessages csrf={session.csrf_token || ''} onExpired={expireSession}/> : <OwnerListings key={managementView} view={managementView} csrf={session.csrf_token || ''} onExpired={expireSession}/>}
        <div className="owner-heading"><div><h2>Website activity</h2><p className="owner-muted">Understand how people find and use CommunIT.</p></div><div className="owner-range" role="group" aria-label="Reporting period">{[7, 30, 90].map(value => <button key={value} type="button" aria-pressed={days === value} onClick={() => setDays(value)}>Last {value} days</button>)}</div></div>
        {reportError && <div className="owner-notice"><p role="alert">{reportError}</p><button className="owner-text-button" onClick={() => setReportAttempt(value => value + 1)}>Reload activity</button></div>}
        {report ? <Report report={report} labels={labels}/> : !reportError && <p className="owner-loading" role="status">Loading activity…</p>}
      </>}
    </main>
  </div>;
}
