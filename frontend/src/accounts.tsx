import {createContext, useCallback, useContext, useEffect, useRef, useState, type FormEvent, type MouseEvent, type ReactNode, type RefObject} from 'react';
import {staticSnapshot, contributorUpdateEvent} from './public-data';
import {mainNavigation} from './navigation';
import {OwnerNavLink} from './owner';
import {ContactLink} from './contact';
import './accounts.css';

type Preferences = {weekly_digest: boolean; include_learning: boolean};
export type AccountSession = {enabled: boolean; configured: boolean; authenticated: boolean; user?: {id: string; name: string; email: string; username?: string}; csrf_token?: string; username_setup_pending?: boolean; preferences: Preferences; email_delivery_available: boolean; email_confirmed: boolean; owner_access?: boolean; owner_reauth_required?: boolean};
const emptySession: AccountSession = {enabled: false, configured: false, authenticated: false, preferences: {weekly_digest: false, include_learning: false}, email_delivery_available: false, email_confirmed: false};
class AccountError extends Error { constructor(message: string, public status: number) { super(message); } }
async function api<T>(path: string, init: RequestInit = {}): Promise<T> {
  const response = await fetch('/api/account' + path, {credentials: 'same-origin', ...init});
  const value = await response.json().catch(() => ({}));
  if (!response.ok) throw new AccountError(value.message || 'Your account couldn’t be updated. Please try again.', response.status);
  return value as T;
}
type AccountState = {session: AccountSession | null; error: string; refresh: () => Promise<void>; mutate: <T>(path: string, method: string, body?: unknown) => Promise<T>; update: (value: AccountSession) => void; clear: () => void};
const AccountContext = createContext<AccountState | null>(null);
export const AccountNavigationContext = createContext<((event: MouseEvent<HTMLAnchorElement>) => void) | undefined>(undefined);

export function EmailUpdatesFooterLink() {
  const account = useContext(AccountContext);
  const openAccount = useContext(AccountNavigationContext);
  const session = account?.session;
  if (staticSnapshot || !session?.enabled || !session.configured || account?.error) return null;
  const subscribed = session.authenticated && session.preferences.weekly_digest;
  const pending = subscribed && !session.email_confirmed;
  return <section className="footer-community-invitation" aria-labelledby="footer-email-title"><div className="footer-community-glass">
    <h2 id="footer-email-title">{subscribed ? 'Your community, in your inbox.' : 'Want to hear when new events are added?'}</h2>
    <p>{!session.email_delivery_available ? 'Weekly email delivery isn’t available yet. You can save your preferences for later.' : pending ? 'Confirm your email to start receiving your weekly event digest.' : subscribed ? 'You choose what reaches your inbox.' : 'Get a weekly email with upcoming tech events from CommunIT.'}</p>
    <a className="event-updates-link footer-email-updates" href={mainNavigation.account} onClick={openAccount}>
      <span>{subscribed ? 'Manage email updates' : 'Get email updates'}</span>
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M4 12h16m-6-6 6 6-6 6"/></svg>
    </a>
  </div></section>;
}

export function EventUpdatesInvitation() {
  const account = useContext(AccountContext);
  const openAccount = useContext(AccountNavigationContext);
  const session = account?.session;
  if (staticSnapshot || !session?.enabled || !session.configured || account?.error) return null;
  if (session.authenticated && session.preferences.weekly_digest && session.email_confirmed) return null;
  const pending = session.authenticated && session.preferences.weekly_digest && !session.email_confirmed;
  return <section className="event-updates-invitation" aria-labelledby="event-updates-title"><div className="event-updates-glass">
    <h3 id="event-updates-title">{pending ? (session.email_delivery_available ? 'Your weekly roundup is nearly ready.' : 'Your email preferences are saved.') : 'Want to hear when new events are added?'}</h3>
    <p>{!session.email_delivery_available ? 'Weekly email delivery isn’t available yet. You can save your preferences for later.' : pending ? 'Confirm your email to start receiving your weekly event digest.' : 'Get a weekly email with upcoming tech events from CommunIT.'}</p>
    <a className="event-updates-link" href={mainNavigation.account} onClick={openAccount}>
      <span>{pending || session.authenticated ? 'Email preferences' : 'Get event updates'}</span>
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M4 12h16m-6-6 6 6-6 6"/></svg>
    </a>
    <p className="event-updates-note">{session.authenticated ? 'You choose what reaches your inbox.' : 'Sign in to opt in. Unsubscribe anytime.'}</p>
  </div></section>;
}

export function AccountProvider({children}: {children: ReactNode}) {
  const [session, setSession] = useState<AccountSession | null>(staticSnapshot ? emptySession : null);
  const [error, setError] = useState('');
  const epoch = useRef(0);
  const currentSession = useRef(session);
  currentSession.current = session;
  const refresh = useCallback(async () => {
    if (staticSnapshot) return;
    const attempt = ++epoch.current;
    try { const value = await api<AccountSession>('/session'); if (attempt === epoch.current) {setSession(value); setError('');} }
    catch { if (attempt === epoch.current) {setSession(emptySession); setError('Account access couldn’t be loaded. Please try again.');} }
  }, []);
  useEffect(() => {void refresh(); return () => {epoch.current++;};}, [refresh]);
  useEffect(() => {
    if (staticSnapshot) return;
    const focus = () => {if (document.visibilityState === 'visible') void refresh();};
    window.addEventListener('focus', focus);
    return () => window.removeEventListener('focus', focus);
  }, [refresh]);
  const clear = () => {epoch.current++; setSession({...emptySession, enabled: true, configured: true});};
  const mutate = async <T,>(path: string, method: string, body: unknown = {}): Promise<T> => {
    if (staticSnapshot) throw new AccountError('Accounts aren’t available in this saved preview.', 503);
    try { return await api<T>(path, {method, headers: {'Content-Type': 'application/json', 'X-CSRF-Token': session?.csrf_token || ''}, body: JSON.stringify(body)}); }
    catch (error) {
      if (error instanceof AccountError && error.status === 401
          && currentSession.current?.user?.id === session?.user?.id
          && currentSession.current?.csrf_token === session?.csrf_token) clear();
      throw error;
    }
  };
  const update = (value: AccountSession) => {epoch.current++; setSession(current => current?.user?.id === value.user?.id && current?.csrf_token === value.csrf_token ? value : current);};
  const account = {session, error, refresh, mutate, update, clear};
  return <AccountContext.Provider value={account}>{children}
    {!staticSnapshot && session?.authenticated && session.username_setup_pending && session.user &&
      <NicknamePrompt key={session.user.id + ':' + session.csrf_token} account={account}/>}
  </AccountContext.Provider>;
}

function NicknamePrompt({account}: {account: AccountState}) {
  const [value, setValue] = useState(account.session?.user?.username || '');
  const [dismissed, setDismissed] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const dialog = useRef<HTMLDialogElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const mounted = useRef(true);
  useEffect(() => {mounted.current = true; return () => {mounted.current = false;};}, []);
  useEffect(() => {
    if (dismissed) return;
    const element = dialog.current;
    element?.showModal();
    const back = () => setDismissed(true);
    window.addEventListener('popstate', back);
    return () => {window.removeEventListener('popstate', back); element?.close();};
  }, [dismissed]);
  const save = async (event: FormEvent) => {
    event.preventDefault();
    if (busy) return;
    if (!value.trim()) {setError('Enter a nickname or keep the suggested name.'); input.current?.focus(); return;}
    setBusy(true); setError('');
    try {
      const result = await account.mutate<AccountSession>('/profile', 'PATCH', {username: value});
      account.update(result);
      window.dispatchEvent(new Event(contributorUpdateEvent));
    } catch (failure) {
      if (mounted.current) {setError((failure as Error).message); input.current?.focus();}
    } finally {if (mounted.current) setBusy(false);}
  };
  if (dismissed) return null;
  return <dialog ref={dialog} className="account-nickname-dialog" aria-labelledby="nickname-title" aria-describedby="nickname-description"
    onKeyDownCapture={event => {
      if (event.key === 'Escape') event.stopPropagation();
      if (event.key === 'Tab') {
        const controls = event.currentTarget.querySelectorAll<HTMLElement>('input, button:not(:disabled)');
        const first = controls[0], last = controls[controls.length - 1];
        if (event.shiftKey && document.activeElement === first) {event.preventDefault(); last?.focus();}
        else if (!event.shiftKey && document.activeElement === last) {event.preventDefault(); first?.focus();}
      }
    }}
    onCancel={event => {event.preventDefault(); if (!busy) setDismissed(true);}}>
    <h2 id="nickname-title">Choose your contributor name</h2>
    <p id="nickname-description">This nickname appears publicly on events you contribute once they’re approved and published.</p>
    <form onSubmit={event => void save(event)}>
      <label htmlFor="nickname-setup">Nickname / username</label>
      <p className="account-small" id="nickname-suggestion">We’ve picked a random name to start. Keep it or make it your own.</p>
      <input ref={input} id="nickname-setup" name="username" type="text" autoFocus autoComplete="nickname" autoCapitalize="none" spellCheck={false}
        value={value} readOnly={busy} aria-busy={busy} aria-invalid={error ? true : undefined}
        aria-describedby={'nickname-suggestion nickname-format' + (error ? ' nickname-error' : '')}
        onChange={event => {setValue(event.target.value); setError('');}}/>
      <p className="account-small" id="nickname-format">3–30 characters. Letters, numbers, spaces, periods, underscores or hyphens. No profanity, slurs or staff impersonation.</p>
      {error && <p className="account-profile-error" id="nickname-error" role="alert">{error}</p>}
      <div className="account-nickname-actions">
        <button className="button" type="submit" disabled={busy}>{busy ? 'Saving…' : 'Use nickname'}</button>
        <button className="account-text-button" type="button" disabled={busy} onClick={() => setDismissed(true)}>Not now</button>
      </div>
    </form>
    <p className="account-small account-nickname-later">Your random name is already assigned. You can change or remove it in My account anytime.</p>
  </dialog>;
}

export function AccountNavLink({onClick}: {onClick?: (event: MouseEvent<HTMLAnchorElement>) => void}) {
  const account = useContext(AccountContext);
  if (staticSnapshot) return null;
  if (!account) return <OwnerNavLink/>;
  return <a className="intro-sources-link owner-nav-link" href={mainNavigation.account} onClick={onClick} aria-current={new URLSearchParams(location.search).get('view') === 'account' ? 'page' : undefined}><span className="glass-navigation-label">{account.session?.authenticated ? 'My account' : 'Sign in'}</span></a>;
}

const authErrors: Record<string, string> = {cancelled: 'Google sign-in was cancelled. You can try again whenever you’re ready.', expired: 'That sign-in attempt expired. Please try again.', invalid: 'That sign-in attempt couldn’t be verified. Please try again.', capacity: 'New accounts are temporarily unavailable. Please try again later.', unavailable: 'Google sign-in couldn’t be completed. Please try again.'};

type AccountPageProps = {active: boolean; onBack: () => void; masthead: ReactNode; headingRef: RefObject<HTMLHeadingElement | null>};
function UsernameForm({account}: {account: AccountState}) {
  const stored = account.session?.user?.username || '';
  const [value, setValue] = useState(stored);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const previous = useRef(stored);
  const preview = value.normalize('NFKC').trim().replace(/\s+/gu, ' ');
  const input = useRef<HTMLInputElement>(null);
  const mounted = useRef(true);
  useEffect(() => {mounted.current = true; return () => {mounted.current = false;};}, []);
  useEffect(() => {
    const before = previous.current;
    previous.current = stored;
    setValue(current => current === before ? stored : current);
  }, [stored]);
  const save = async (event: FormEvent) => {
    event.preventDefault();
    if (busy) return;
    setBusy(true); setError(''); setMessage('');
    try {
      const result = await account.mutate<AccountSession>('/profile', 'PATCH', {username: value});
      account.update(result);
      window.dispatchEvent(new Event(contributorUpdateEvent));
      if (!mounted.current) return;
      const name = result.user?.username || '';
      setValue(name);
      setMessage(name ? 'Username saved.' : 'Username removed.');
    } catch (failure) {
      if (!mounted.current) return;
      setError((failure as Error).message);
      input.current?.focus();
    } finally {if (mounted.current) setBusy(false);}
  };
  return <section className="account-profile account-setting" aria-labelledby="account-profile-title">
    <div className="account-setting-heading"><h2 id="account-profile-title">Contributor name</h2><p id="account-username-help">Shown on events you submit while signed in, once approved and published.</p></div>
    <form onSubmit={event => void save(event)}>
      <label htmlFor="account-username">Username</label>
      <div className="account-username-row">
      <input ref={input} id="account-username" name="username" type="text" autoComplete="nickname" autoCapitalize="none" spellCheck={false} value={value} readOnly={busy} aria-busy={busy} aria-invalid={error ? true : undefined} aria-describedby={'account-username-help account-username-format' + (error ? ' account-username-error' : '')} onChange={event => {setValue(event.target.value); setError(''); setMessage('');}}/>
      <button className="button secondary" type="button" disabled={busy} onClick={() => {input.current?.focus(); input.current?.select();}}>Change</button>
      <button className="button account-primary" type="submit" disabled={busy || value === stored}>{busy ? 'Saving…' : 'Save username'}</button>
      </div>
      <p className="account-small" id="account-username-format">3–30 characters. Use letters, numbers, spaces, periods, underscores or hyphens. No profanity, slurs or staff impersonation. Leave it blank to remove your credit.</p>
      {error && <p className="account-profile-error" id="account-username-error" role="alert">{error}</p>}
      <div className="account-credit-preview"><span>Credit preview</span><p>{preview ? <>Submitted by <strong><bdi>{preview}</bdi></strong></> : 'No username: your contributions will show without credit.'}</p></div>
      <p className={message ? 'account-profile-status' : 'sr-only'} role="status">{message}</p>
    </form>
  </section>;
}
export function AccountPage(props: AccountPageProps) {
  const account = useContext(AccountContext);
  return account ? <AccountContent {...props} account={account}/> : null;
}
function EmailDigestPreview() {
  const [includeLearning, setIncludeLearning] = useState(false);
  return <section className="account-email-preview" aria-label="Weekly email preview">
    <div className="account-mail-sheet">
      <div className="account-mail-sender"><span><img src="/brand/communit-cit.svg" width="24" height="24" alt=""/>CommunIT</span><span>Illustrative preview</span></div>
      <h2>Your week in the CommunIT community</h2>
      <p className="account-mail-opening">A few reasons to meet your community this week.</p>
      <div className="account-mail-content">
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" aria-hidden="true"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M7 3v4m10-4v4M3 11h18M7 15h3m4 0h3"/></svg>
        <div><h3>Upcoming community events</h3><p>Event names, Philippine dates and links to the full details.</p></div>
      </div>
      <div id="account-mail-learning-preview" className="account-mail-content" hidden={!includeLearning}>
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" aria-hidden="true"><path d="M12 6c-3-2-6-2-9-1v15c3-1 6-1 9 1 3-2 6-2 9-1V5c-3-1-6-1-9 1Zm0 0v15"/></svg>
        <div><h3>Learning &amp; certification</h3><p>Courses and certification opportunities, in the same email.</p></div>
      </div>
      <p className="account-mail-footer">Your preferences. Your choice to unsubscribe.</p>
    </div>
    <label className="account-email-option"><input type="checkbox" checked={includeLearning} onChange={event => setIncludeLearning(event.target.checked)} aria-controls="account-mail-learning-preview" aria-describedby="account-email-preview-help"/><span>Preview learning opportunities too</span></label>
    <p id="account-email-preview-help">Preview only. Nothing is saved or sent.</p>
  </section>;
}
function AccountContent({active, onBack, masthead, headingRef, account}: AccountPageProps & {account: AccountState}) {
  const {session} = account;
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const [failure, setFailure] = useState('');
  const [preferences, setPreferences] = useState<Preferences>(session?.preferences || emptySession.preferences);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const deleteButton = useRef<HTMLButtonElement>(null);
  const keepButton = useRef<HTMLButtonElement>(null);
  const googleButton = useRef<HTMLButtonElement>(null);
  const previousDelete = useRef(false);
  const [emailLink] = useState(() => {const params = new URLSearchParams(location.search); return {action: params.get('mail'), token: new URLSearchParams(location.hash.slice(1)).get('token') || ''};});
  const [authError] = useState(() => authErrors[new URLSearchParams(location.search).get('auth_error') || ''] || '');
  useEffect(() => {
    // Session arrival replaces the loading heading. Restore arrival focus only
    // if that replacement left focus on the document, never over a user control.
    if (active && document.activeElement === document.body) headingRef.current?.focus({preventScroll: true});
  }, [active, session?.authenticated, headingRef]);
  useEffect(() => {
    const url = new URL(location.href);
    if (url.searchParams.get('view') === 'account' && (url.searchParams.has('auth_error') || url.hash.startsWith('#token='))) {
      url.searchParams.delete('auth_error'); url.hash = '';
      history.replaceState(history.state, '', url);
    }
  }, []);
  useEffect(() => {setPreferences(session?.preferences || emptySession.preferences);}, [session?.preferences]);
  useEffect(() => {if (!session?.authenticated) setConfirmDelete(false);}, [session?.authenticated]);
  useEffect(() => {
    if (confirmDelete) keepButton.current?.focus();
    else if (previousDelete.current) deleteButton.current?.focus();
    previousDelete.current = confirmDelete;
  }, [confirmDelete]);
  const perform = async (task: () => Promise<void>) => {
    if (busy) return;
    setBusy(true); setFailure(''); setMessage('');
    try {await task();} catch (error) {setFailure((error as Error).message);} finally {setBusy(false);}
  };
  const retryAccess = (trigger: HTMLButtonElement) => {
    void account.refresh().then(() => requestAnimationFrame(() => {
      if (trigger.isConnected || document.activeElement !== document.body) return;
      const target = googleButton.current?.disabled ? headingRef.current : googleButton.current || headingRef.current;
      if (target?.getClientRects().length) target.focus({preventScroll: true});
    }));
  };
  const signIn = () => perform(async () => {
    const result = await account.mutate<{authorization_url: string}>('/google/start', 'POST');
    const url = new URL(result.authorization_url);
    if (url.origin !== 'https://accounts.google.com' || url.pathname !== '/o/oauth2/v2/auth') throw new Error('Google sign-in couldn’t be opened. Please try again.');
    location.assign(url.href);
  });
  const openOwner = () => perform(async () => {
    try {
      const result = await account.mutate<{redirect_url: string}>('/owner-session', 'POST');
      if (result.redirect_url !== mainNavigation.analytics) throw new Error('Owner access could not be opened. Please try again.');
      location.assign(mainNavigation.analytics);
    } catch (error) {
      await account.refresh();
      throw error;
    }
  });
  const savePreferences = (event: FormEvent) => {event.preventDefault(); void perform(async () => {
    const value = await account.mutate<AccountSession>('/preferences', 'PATCH', preferences); account.update(value);
    setMessage(!value.preferences.weekly_digest ? 'Preferences saved. Weekly emails are off.' : value.email_confirmed ? 'Preferences saved.' : value.email_delivery_available ? 'Preferences saved. Check your email to confirm your subscription.' : 'Preferences saved. Email delivery isn’t available yet; no digest will be sent until you confirm your email.');
  });};
  const mailAction = emailLink.action === 'confirm' || emailLink.action === 'unsubscribe' ? emailLink.action : null;
  const initials = (session?.user?.name || '').trim().split(/\s+/u).filter(Boolean).slice(0, 2).map(part => Array.from(part)[0]).join('').toLocaleUpperCase();
  return <div className={'source-page source-surface account-page' + (session?.authenticated ? ' account-page-signed-in' : ' account-page-signed-out')} hidden={!active}>
    {masthead}
    <main className="account-main">
      <button className="source-back" onClick={onBack}><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" aria-hidden="true"><path d="m12 5-7 7 7 7M5 12h14"/></svg>Back</button>
      {(!session || session.authenticated) && <div className="account-introduction"><div className="account-heading"><h1 ref={headingRef} tabIndex={-1}>{session?.authenticated ? 'Your CommunIT' : 'Your CommunIT account'}</h1><p>{session?.authenticated ? 'How you’re credited and what we email you.' : 'Choose your contributor name and manage your email preferences.'}</p></div>
        {session?.authenticated && <div className="account-identity">
          <div className="account-avatar" aria-hidden="true">{initials || <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75"><circle cx="12" cy="8" r="3.5"/><path d="M5 21v-2a7 7 0 0 1 14 0v2"/></svg>}</div>
          <div className="account-identity-details"><p><bdi>{session.user?.name || 'Your account'}</bdi></p><span><bdi>{session.user?.email}</bdi></span><span className="account-provider">Signed in with Google</span></div>
          <div className="account-identity-actions">{session.owner_access && <button className="account-text-button account-owner-button" disabled={busy} onClick={() => void (session.owner_reauth_required ? signIn() : openOwner())}>{session.owner_reauth_required ? 'Sign in again for owner access' : 'Owner dashboard'}</button>}<button className="account-text-button" disabled={busy} onClick={() => void perform(async () => {await account.mutate('/sign-out', 'POST'); account.clear(); setMessage('You’re signed out.');})}>Sign out</button></div>
        </div>}
      </div>}
      {authError && !session?.authenticated && <p className="account-notice" role="status">{authError}</p>}
      {failure && <p className="account-notice" role="alert">{failure}</p>}
      <p className={message ? 'account-notice' : 'sr-only'} role="status">{message}</p>
      {mailAction && <section className="account-email-link" aria-labelledby="account-email-title"><h2 id="account-email-title">{mailAction === 'confirm' ? 'Confirm your weekly digest' : 'Stop weekly emails'}</h2><p>{mailAction === 'confirm' ? 'Confirm this email address to receive your CommunIT digest. You can unsubscribe at any time.' : 'Unsubscribe from the digest. Your account will stay available.'}</p><button className="button primary" disabled={busy || !emailLink.token || staticSnapshot || !!message} onClick={() => void perform(async () => {const result = await account.mutate<{message: string}>('/email/' + mailAction, 'POST', {token: emailLink.token}); setMessage(mailAction === 'unsubscribe' ? 'You’re unsubscribed. Your account is still available.' : result.message); await account.refresh();})}>{mailAction === 'confirm' ? 'Confirm email subscription' : 'Unsubscribe'}</button>{!emailLink.token && <p>This link is missing its confirmation code. Use the complete link from your email.</p>}</section>}
      {!session ? <p role="status">Checking your account…</p> : !session.authenticated ? <div className="account-welcome">
        <section className="account-sign-in" aria-labelledby="account-sign-in-title">
          <div className="account-heading"><h1 id="account-sign-in-title" ref={headingRef} tabIndex={-1}><span>Community,</span>{' '}<span className="account-invitation-accent">in your inbox.</span></h1></div>
          <p className="account-welcome-lead">Tech events, new connections and a little inspiration for your week.</p>
          <button ref={googleButton} className="account-google" type="button" aria-label="Sign in with Google" disabled={busy || !session.configured || staticSnapshot} onClick={() => void signIn()}><img src="/brand/google-sign-in.svg" alt="" width="180" height="40"/><span>Sign in with Google</span></button>
          <p className="account-google-help">Create your account. No new password to remember.</p>
          <p className="account-email-availability"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 11v6m0-10v1"/></svg><span>{session.email_delivery_available ? 'Emails are optional. Confirm your email before delivery begins; unsubscribe whenever you like.' : 'Email delivery isn’t available yet. Save your preferences after signing in; confirmation is required before any digest is sent.'}</span></p>
          {busy && <p role="status">Opening Google…</p>}
          {(staticSnapshot || (!account.error && !session.configured)) && <p className="account-muted">{staticSnapshot ? 'Accounts aren’t available in this saved preview. You can still browse every public listing.' : 'Sign-in isn’t available on this site yet. You can still browse every public listing.'}</p>}
          {account.error && <><p role="alert">{account.error}</p><button className="account-text-button" onClick={event => retryAccess(event.currentTarget)}>Try again</button></>}
          <div className="account-invitation-privacy"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" aria-hidden="true"><path d="m12 3 8 3v6c0 5-8 9-8 9s-8-4-8-9V6l8-3Z"/><path d="m8 12 3 3 5-6"/></svg><p className="account-small">We use your Google name, email and account ID. No access to your Gmail or Google Calendar. Emails are optional.</p></div>
          <p className="account-contributor-extra">Choose a nickname for published contributions. Delete your account anytime.</p>
        </section>
        <EmailDigestPreview/>
      </div> : <div className="account-workspace">
        {typeof session.user?.username === 'string' && <UsernameForm key={session.user.id} account={account}/>}
        <section className="account-preferences account-setting" aria-labelledby="account-preferences-title"><div className="account-setting-heading"><h2 id="account-preferences-title">Email preferences</h2><p>{session.email_delivery_available ? 'One weekly email, after you confirm your subscription. Turn it off whenever you like.' : 'Save your preferences for when email delivery is available.'}</p></div><form onSubmit={savePreferences}>
          {!session.email_delivery_available && <div className="account-delivery-note"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7v1"/></svg><p>Email delivery isn’t available yet. You can save your preferences now.</p></div>}
          <label className="account-checkbox"><span><strong>Weekly event digest</strong><span>Upcoming events from the CommunIT board.</span></span><input type="checkbox" checked={preferences.weekly_digest} onChange={event => setPreferences(value => ({...value, weekly_digest: event.target.checked}))} disabled={busy}/></label>
          <label className="account-checkbox"><span><strong>Include learning opportunities</strong><span>Courses and certification benefits in the same email.{!preferences.weekly_digest && ' Turn on the digest first.'}</span></span><input type="checkbox" checked={preferences.include_learning} onChange={event => setPreferences(value => ({...value, include_learning: event.target.checked}))} disabled={busy || !preferences.weekly_digest}/></label>
          {session.preferences.weekly_digest && !session.email_confirmed && <p className="account-small">Your subscription needs email confirmation before any digest is sent.{session.email_delivery_available ? ' Check your inbox, or save your preferences again to request a new link.' : ''}</p>}
          <button className="button account-primary" disabled={busy}>Save preferences</button>
        </form></section>
        <section className="account-data account-setting" aria-labelledby="account-data-title"><div className="account-setting-heading"><h2 id="account-data-title">Your account data</h2><p>What we keep and what’s public.</p></div><div className="account-data-content">
          <dl className="account-data-list"><div><dt>Private</dt><dd>Your Google identity and email preferences.</dd></div><div><dt>Public</dt><dd>Your chosen username, on approved, published contributions only.</dd></div></dl>
          <p>Your account details aren’t added to website analytics.</p>
        </div></section>
        <section className="account-danger account-setting" aria-labelledby="account-delete-title"><div className="account-setting-heading"><h2 id="account-delete-title">Delete account</h2><p>Removes your records, contributor credit and pending emails. This can’t be undone.</p></div>
          {!confirmDelete ? <button ref={deleteButton} className="button secondary account-delete-button" onClick={() => setConfirmDelete(true)}>Delete my account</button> : <div className="account-delete-confirm"><p>Delete your CommunIT account and its data? This cannot be undone. Your Google account will stay unchanged.</p><button ref={keepButton} className="button secondary" disabled={busy} onClick={() => setConfirmDelete(false)}>Keep my account</button><button className="button account-delete-permanent" disabled={busy} onClick={() => void perform(async () => {await account.mutate('', 'DELETE', {confirm: true}); account.clear(); window.dispatchEvent(new Event(contributorUpdateEvent)); setMessage('Your CommunIT account has been deleted.');})}>Delete account permanently</button><button className="account-text-button" disabled={busy} onClick={() => void signIn()}>Sign in again if requested</button></div>}
        </section>
      </div>}
    </main>
    <footer className="source-page-footer"><span aria-label="Philippines, Philippine Time">Philippines · PHT</span><ContactLink/></footer>
  </div>;
}
