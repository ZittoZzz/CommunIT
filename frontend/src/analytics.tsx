import {useEffect, useState} from 'react';
import {staticSnapshot} from './public-data';

type Action = 'page_view' | 'event_open' | 'registration_click' | 'course_click' | 'calendar_select' | 'courses_view' | 'sources_view' | 'submission_open';
const visitorKey = 'communit:analytics:visitor', visitKey = 'communit:analytics:visit', optOutKey = 'communit:analytics:disabled';
let enabled = false, ready = false, lastPage = '', lastOpenedEvent = '';
let pageOptedOut = false;
const pending: Array<() => void> = [];
function optedOut() { try { return localStorage.getItem(optOutKey) === '1'; } catch { return true; } }
function identifiers() {
  const now = Date.now();
  const read = (storage: Storage, key: string, ttl: number, sliding: boolean) => {
    let value: {id: string; expires: number} | null = null;
    try { value = JSON.parse(storage.getItem(key) || 'null'); } catch { /* Replace malformed state. */ }
    if (!value || typeof value.id !== 'string' || !Number.isFinite(value.expires) || value.expires <= now) value = {id: crypto.randomUUID(), expires: now + ttl};
    if (sliding) value.expires = now + ttl;
    storage.setItem(key, JSON.stringify(value));
    return value.id;
  };
  return {visitor_id: read(localStorage, visitorKey, 30 * 86400000, false), session_id: read(sessionStorage, visitKey, 30 * 60000, true)};
}
function pageName() {
  const params = new URLSearchParams(location.search);
  return params.has('event') ? 'event' : params.get('view') === 'sources' ? 'sources' : 'home';
}
export function trackAction(event: Action, entityId?: string) {
  if (staticSnapshot) return;
  const send = () => {
    if (!enabled || pageOptedOut || optedOut() || location.pathname !== '/' || new URLSearchParams(location.search).has('owner') || new URLSearchParams(location.search).get('view') === 'account') return;
    try {
      const referrer = document.referrer ? new URL(document.referrer).hostname : '';
      const device = /iPad|Tablet/i.test(navigator.userAgent) ? 'tablet' : /Mobi|Android/i.test(navigator.userAgent) ? 'mobile' : 'desktop';
      void fetch('/api/analytics/events', {method: 'POST', credentials: 'same-origin', keepalive: true,
        headers: {'Content-Type': 'application/json'}, body: JSON.stringify({event_id: crypto.randomUUID(), event,
          ...identifiers(), ...(entityId ? {entity_id: entityId} : {}),
          referrer: referrer === location.hostname ? '' : referrer, device, page: pageName()})}).catch(() => {});
    } catch { /* Analytics never interrupts browsing or requires storage. */ }
  };
  if (ready) send(); else if (pending.length < 20) pending.push(send);
}
export function trackEventOpen(id: string | undefined) {
  if (!id || lastOpenedEvent === id) return;
  lastOpenedEvent = id;
  trackAction('event_open', id);
}
function trackLocation() {
  const params = new URLSearchParams(location.search);
  if (location.pathname !== '/' || params.has('owner') || params.get('view') === 'account') return;
  const page = pageName(), key = page === 'event' ? `event:${params.get('event')}` : page;
  if (key === lastPage) return;
  lastPage = key;
  if (page !== 'event') lastOpenedEvent = '';
  trackAction('page_view');
  if (page === 'sources') trackAction('sources_view');
}
/** Main only; prototypes, automation, owner pages and privacy preferences are excluded. */
export function FirstPartyAnalytics() {
  useEffect(() => {
    if (staticSnapshot) return;
    const controller = new AbortController();
    const privacy = navigator as Navigator & {globalPrivacyControl?: boolean};
    if (navigator.webdriver || navigator.doNotTrack === '1' || privacy.globalPrivacyControl || optedOut()) {
      ready = true; pending.length = 0; return;
    }
    const originalPush = history.pushState, originalReplace = history.replaceState;
    const changed = () => queueMicrotask(trackLocation);
    history.pushState = function(...args) { originalPush.apply(this, args); changed(); };
    history.replaceState = function(...args) { originalReplace.apply(this, args); changed(); };
    const click = (event: MouseEvent) => {
      if (!(event.target instanceof Element) || (event.type === 'auxclick' && event.button !== 1)) return;
      const target = event.target.closest<HTMLElement>('[data-analytics-event]');
      if (target) trackAction(target.dataset.analyticsEvent as Action, target.dataset.analyticsId);
      const link = event.target.closest<HTMLAnchorElement>('a[href]');
      if (link && new URL(link.href).origin === location.origin && ['#courses', '#global-opportunities'].includes(link.hash)) trackAction('courses_view');
    };
    window.addEventListener('popstate', changed);
    document.addEventListener('click', click);
    document.addEventListener('auxclick', click);
    void fetch('/api/analytics/config', {signal: controller.signal, credentials: 'same-origin'})
      .then(response => response.ok ? response.json() : {enabled: false}).then(config => {
        if (controller.signal.aborted) return;
        enabled = !pageOptedOut && config.enabled === true; ready = true;
        trackLocation(); pending.splice(0).forEach(send => send());
      }).catch(() => { if (!controller.signal.aborted) { ready = true; pending.length = 0; } });
    return () => {
      controller.abort(); history.pushState = originalPush; history.replaceState = originalReplace;
      window.removeEventListener('popstate', changed); document.removeEventListener('click', click); document.removeEventListener('auxclick', click);
    };
  }, []);
  return null;
}
export function AnalyticsPrivacy() {
  const [disabled, setDisabled] = useState(optedOut);
  const [preferenceError, setPreferenceError] = useState(false);
  return <details className="analytics-privacy"><summary>Privacy</summary>
    <p>When enabled, CommunIT records visits, listing views and link clicks on its own server. Random browser identifiers estimate visitors for up to 30 days; a visit ends after 30 minutes of inactivity in a tab. Reports are kept for 90 days. We don’t send analytics to another company or record names, email addresses, form text or full referring URLs.</p>
    <p>Do Not Track and Global Privacy Control are respected. Signed-in owner activity is excluded.</p>
    <button type="button" disabled={disabled} onClick={() => {
      pageOptedOut = true; enabled = false; setDisabled(true);
      try { localStorage.setItem(optOutKey, '1'); localStorage.removeItem(visitorKey); sessionStorage.removeItem(visitKey); } catch { setPreferenceError(true); }
    }}>{disabled ? preferenceError ? 'Analytics off for this page' : 'Analytics off for this browser' : 'Turn off analytics for this browser'}</button>
    {preferenceError && <p role="status">Analytics is off on this page. Your browser couldn’t save this preference for future visits.</p>}
  </details>;
}
