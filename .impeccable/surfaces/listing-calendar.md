---
version: 1
slug: listing-calendar
primary_target: frontend/src/listing-calendar.tsx
related_targets: [frontend/src/use-listing-calendar.ts, frontend/src/no-filters.css, frontend/src/listing-tools.tsx, frontend/src/listing-tools.css, frontend/src/warm-discovery.tsx]
---

# Listing calendar

Mode: Operate. Main `/` calendar refinement, December 9, 2026; combined calendar/search/order release deployed December 10 to https://communit-ph.tech.

Keep the existing glass calendar, cobalt palette, desktop sticky position and
phone disclosure. Pale dates have events; solid dates have groups currently in
view below the sticky masthead and compact controls. Today's underline is independent of the visible range.
Observe whole groups, preserve Manila dates and existing heading focus, and never
filter or change history on a date click. Month browsing stays available and the
calendar follows the listing into another month as visible groups change.

Native smooth scrolling explains the calendar/list relationship. The user rejected
the pale full-row arrival wash. Cobalt date text and a matching timeline dot now
pair with a 3px underline drawing beneath only the date label. Keep the background
clear, text/cards stationary, scroll/input interruption and event Back restoration.
Quiet modes jump immediately and retain a static underline/system outline. Native
capture evidence: `data/calendar-scroll-2026-12-09/arrival-cobalt/`.

## Direction contract

THESIS: Search from the sticky navbar and refine through its attached Filters
button; leave the calendar as a dedicated way to move through matching dates.

OWN-WORLD: Preserve Manrope, paper, cobalt, navigation hover and calendar glass.
Adopt the supplied reference’s rounded search/button group and panel beneath it,
using CommunIT’s colors and existing controls, without new artwork. The search
capsule uses 30% paper with 18px backdrop blur, its normal control border and cobalt
focus. Unsupported blur and reduced transparency use opaque paper; forced colors
uses Canvas without blur.

STORY: Type an event search, open Filters for Interest and Attendance, then view
matching results or jump to a matching day. Within each day, known start times run
earliest first, followed by events with no stated time; ties stay stable. Do not
invent dates/times or broaden public eligibility. Courses remain a separate list.

INTERACTION: Input text responds immediately; apply search after a 350ms typing
pause and after composition ends. Typing and facet changes never request a scroll.
Interest and Attendance apply immediately with the current draft. Enter applies
the draft and reveals results with search focus retained; Show results applies it,
closes the panel and focuses the events heading. Clear all cancels pending work
and resets query/facets immediately. Leaving the search/popover region or navigating
away cancels uncommitted typing; preserve the applied query on event Back. Keep a
filtered list at least one viewport high minus the sticky-control clearance to
limit clamping near the listing top. Do not animate list height or alter card motion.
While focus stays within navbar search/popover, remove root top scroll padding to
prevent native focus/caret scrolling of sticky controls; restore normal anchor
padding on leaving. Keep measured Enter, Show results and calendar offsets.

FIRST VIEWPORT: Keep the hero and listing. Desktop navbar places the brand at left,
search exactly at center and existing navigation at right. Equal side columns flank
a fluid 280–440px central track. Filters remains attached to the capsule's right
edge. Below 1100px, brand and navigation occupy the first row and search fills the
second row in the same sticky masthead. The bounded panel uses two labeled selectors
and Clear all / Show results. The calendar stands alone in its sticky right rail,
or a compact disclosure on narrow/short screens.

FORM: Native search and nonmodal filter popover; seed: none (pinned): “put a search
bar on the navbar … theres a button side for more iflters” with the supplied image.
Keep only Interest and Attendance from the prior request. Live publication was explicitly authorized December 10.
Keyed search/navigation elements follow visual order in the DOM. Breakpoint changes
close the popover and preserve search/navigation focus; focus within the panel
returns to Filters. Keep the existing calendar and event Back contracts.

FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance

Release evidence and limits: `data/listing-release-2026-12-10/review.md`.
