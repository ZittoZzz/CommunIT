import {Component, Suspense, lazy, useEffect, useState, type ReactNode} from 'react';
import {staticSnapshot} from './public-data';
import {mainNavigation} from './navigation';
import {GlassNavigation} from './glass-navigation';

type Session = {configured: boolean; authenticated: boolean; username?: string; csrf_token?: string};
class RequestError extends Error { constructor(public status: number) { super('Request failed'); } }
async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const response = await fetch(path, {...options, credentials: 'same-origin', cache: 'no-store'});
  if (!response.ok) throw new RequestError(response.status);
  return response.json() as Promise<T>;
}

export function OwnerNavLink() {
  const [authenticated, setAuthenticated] = useState(false);
  useEffect(() => {
    if (staticSnapshot) return;
    const controller = new AbortController();
    request<Session>('/api/owner/session', {signal: controller.signal}).then(value => setAuthenticated(value.authenticated)).catch(() => {});
    return () => controller.abort();
  }, []);
  return staticSnapshot ? null : <a className="intro-sources-link owner-nav-link" href={authenticated ? mainNavigation.analytics : mainNavigation.signIn}><span className="glass-navigation-label">{authenticated ? 'Analytics' : 'Sign in'}</span></a>;
}

// Public navigation needs only the small session link. Load dashboard code when
// the owner page itself renders; static snapshots use their separate notice.
const LazyOwnerPage = lazy(() => import('./owner-page'));

function OwnerAccessShell({failed = false}: {failed?: boolean}) {
  return <div className="owner-page">
    <a className="owner-skip" href="#owner-content">Skip to content</a>
    <header className="warm-masthead owner-masthead">
      <a className="warm-brand" href={mainNavigation.home} aria-label="CommunIT"><img src="/brand/communit-cit.svg" width="36" height="36" alt=""/><span>Commun<strong>IT</strong></span></a>
      <GlassNavigation><a className="intro-sources-link" href={mainNavigation.events}><span className="glass-navigation-label">Events</span></a><a className="intro-sources-link" href={mainNavigation.courses}><span className="glass-navigation-label">Courses</span></a><a className="intro-sources-link" href={mainNavigation.sources}><span className="glass-navigation-label">Sources</span></a>
        <a className="intro-sources-link" href={mainNavigation.signIn} aria-current="page"><span className="glass-navigation-label">Sign in</span></a>
      </GlassNavigation>
    </header>
    <main className="owner-main" id="owner-content" tabIndex={-1}>
      <div className="owner-auth"><h1>Owner access</h1>
        {failed ? <><p role="alert">Owner access could not be loaded.</p><div><button type="button" className="owner-button" onClick={() => window.location.reload()}>Try again</button></div><a className="owner-return" href={mainNavigation.events}>Back to events</a></> : <p role="status">Loading owner access…</p>}
      </div>
    </main>
  </div>;
}

class OwnerPageBoundary extends Component<{children: ReactNode}, {failed: boolean}> {
  state = {failed: false};
  static getDerivedStateFromError() { return {failed: true}; }
  render() { return this.state.failed ? <OwnerAccessShell failed/> : this.props.children; }
}

export function OwnerPage() {
  return <OwnerPageBoundary><Suspense fallback={<OwnerAccessShell/>}><LazyOwnerPage/></Suspense></OwnerPageBoundary>;
}
