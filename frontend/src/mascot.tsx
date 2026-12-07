// Shared by the desk slots and peeking cat; no prototype replay controls.
export const MASCOT_ENABLED = document.querySelector('meta[name="communit-mascots"]')?.getAttribute('content') !== 'off';
export function PeekingCat() {
 return <svg className="peek-cat" viewBox="0 0 48 31" aria-hidden="true" fill="white" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" strokeLinecap="round">
 <path d="m9 24 1-17 9 6q5-2 10 0l9-6 1 17"/><path fill="var(--warm)" d="m12 11 4 4-4 2zm23 0-4 4 4 2z"/><path d="m17 19 2-1m10 0 2 1m-8 2 1 1 1-1M4 24h40"/><rect x="12" y="22" width="7" height="6" rx="3"/><rect x="29" y="22" width="7" height="6" rx="3"/>
 </svg>;
}
