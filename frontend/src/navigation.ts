import {createContext, type MouseEvent} from 'react';

// Public navbar destinations shared by the board, Sources and owner pages.
export const mainNavigation = {
  home: '/',
  events: '/#events',
  courses: '/#courses',
  sources: '/?view=sources',
  submitEvent: '/?view=submit-event',
  account: '/?view=account',
  contact: '/?view=contact',
  signIn: '/?view=account',
  analytics: '/?owner=analytics',
} as const;

export const SectionNavigationContext = createContext<((event: MouseEvent<HTMLAnchorElement>) => void) | undefined>(undefined);

export function listingSection(hash = window.location.hash) {
  return ['#locations', '#events', '#courses', '#warm-board-title', '#global-opportunities'].includes(hash) ? hash : null;
}

export type PublicReadingView = 'sources' | 'submit-event' | 'program' | 'account' | 'contact';

export function programHref(id: string) {
  return `/?${new URLSearchParams({view: 'program', program: id})}`;
}

/** Owner and event links take precedence over the auxiliary reading pages. */
export function publicReadingView(search = window.location.search): PublicReadingView | null {
  const params = new URLSearchParams(search);
  if (params.has('owner') || params.has('event')) return null;
  const view = params.get('view');
  if (view === 'account' && window.location.pathname !== '/') return null;
  return view === 'sources' || view === 'submit-event' || view === 'program' || view === 'account' || view === 'contact' ? view : null;
}
