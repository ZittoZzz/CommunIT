/** Quiet calendar footer; shares existing account capability and return handling. */
export function CalendarEmailReminder() {
  const account = useContext(AccountContext);
  const openAccount = useContext(AccountNavigationContext);
  const session = account?.session;
  if (staticSnapshot || !session?.enabled || !session.configured || account?.error) return null;
  if (session.authenticated && session.preferences.weekly_digest && session.email_confirmed) return null;
  const pending = session.authenticated && session.preferences.weekly_digest;
  const available = session.email_delivery_available;
  return <div className="calendar-email-reminder">
    <p>{!available ? 'Weekly emails aren’t available yet.' : pending ? 'Confirm your email for weekly updates.' : 'A weekly heads-up on new events.'}</p>
    <a id="calendar-email-updates-link" href={mainNavigation.account} onClick={openAccount}>
      <span>{!available ? 'Save email preferences' : pending ? 'Email preferences' : 'Get email updates'}</span>
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M4 12h16m-6-6 6 6-6 6"/></svg>
    </a>
  </div>;
}
