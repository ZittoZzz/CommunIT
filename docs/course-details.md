## Back animation · December 6, 2026

Back to events and Back to courses now use the same native 120ms ease-out
crossfade: keep the outgoing reading snapshot opaque and fade in the original
listing at its restored scroll position. Button, Escape and browser Back share
the effect; direct links retain their existing in-site fallback. Course opening
is unchanged. This supersedes the prior event Back's fallback-only feedback.

Focus and scroll restoration run inside the snapshot update, before animation
completion. Native scroll-range clamping still applies if a preference change
shrinks the listing. No image, font or network wait is added. Unsupported/throwing native
APIs keep the immediate 120ms opacity fallback. Reduced motion, forced colors and
hidden documents navigate without animation; theme transitions retain their own
styles. Wheel, touchmove, resize and preference changes skip visual feedback
without losing the requested return. Newer navigation invalidates stale updates.
Event and course controllers only clean up their own root snapshot marker.

Implementation: `frontend/src/use-event-opening.ts`, `event-opening.css`, and
`source-sharing.tsx`. Evidence: `data/detail-back-animation-2026-12-06/` and
`.impeccable/review/detail-back/`. Local frontend only; Vercel remains on hold.

# Course details

## Event format adopted · December 5, 2026

The user requested the event-details design format for courses. Main and the
shared no-filters learning comparison now use the event heading/byline, fixed
poster-derived backdrop, artwork-and-glass-facts grid and lower paper reading
area. This replaces the previous artwork/action column beside all course copy.

`frontend/src/learning-program-detail.tsx` composes the shared `EventBackdrop` and
`event-reading.css` classes. `learning-cards.css` retains course-specific text,
artwork sizing, focus and forced-color rules. `learning-program-card.tsx` exposes
the existing artwork lookup for consistent preview/detail/backdrop selection;
preview markup and artwork assets are unchanged. No global tokens or backend
code changed.

The heading leads, followed by Offered by and the existing benefit label. The
facts panel contains the complete availability/deadline, eligibility and costs
and conditions. The existing official action retains its label, URL and analytics
attributes and now sits below these facts. The full benefit, including TESDA's
catalogue, appears under About this program. The adjacent Availability details
note preserves the availability text and Terms checked date. No event schedule,
calendar, Share, contributor or Save behavior is added to courses.

The maximum content width is 1240px with 40/24/16px gutters. Shared event title
sizes are 44/36/30px. The desktop artwork column is at most 380px; the facts panel
stretches to its row or grows for longer terms. At 800px both grids stack, with
320px artwork, reduced to 280px at 600px. Official art remains contained and
uncropped, including landscape art and the TESDA logo. Missing/failed artwork
uses the existing painting. Forced colors hides decoration and collapses the
artwork column. Reduced transparency uses the event format's opaque paper.

The existing program controller still owns catalogue validation, seven-day
verification expiry, Manila deadlines, static snapshots, loading/error/retry,
unknown/expired states, URL precedence and one shared catalogue request. Back,
Escape, browser history and contextual Sources returns preserve focus and scroll.
The backdrop mounts only for an active, available program, keyed by program and
artwork; leaving the page or expiry unmounts its existing observer/cancellation
lifecycle. Navigation adds no image, font or network wait.

Verification and before/after captures are in
`data/course-event-format-2026-12-05/`; the scoped review is in
`.impeccable/review/course-event-format/review.md`. This is local frontend work;
no API restart, real account/submission action, collection, email or deployment.
