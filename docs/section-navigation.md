# Events and Courses navigation

December 5, 2026. Local frontend change.

Fresh `/#events` and `/#courses` links use the existing once-per-tab logo opening,
then finish the actual hero typing sequence. The completed phrase rests for 300ms
before the destination receives focus and scroll. Legacy `#warm-board-title` and
`#global-opportunities` links follow the same flow. Reduced motion, forced colors
and the saved pause preference show the complete static phrase without the typing
delay. Direct event and auxiliary reading links keep their existing bypass.

Ordinary Events/Courses clicks within the main app switch the mounted view and
position the section during layout, without a document reload or an intermediate
hero frame. This covers Sources, Sign in/My account, submission, program and event
reading. The native URLs and modified-click/new-tab behavior remain available.
An in-tab section navigation records the existing opening-session marker, so a
later reload also goes straight to the section even if the tab began on Sources.

The initial browser fragment is deferred in the current history entry while the
introduction runs, then restored with `replaceState`. Back/Forward and reload can
recover a deferred fragment. Explicit section navigation creates its own history
entry; returning from an event still restores the original card and position.
Public reading return contexts and submission drafts remain in memory.

Loading sections are reachable immediately. If event data or fonts later move
their position, the pending arrival corrects it once layout settles. Pointer,
keyboard, touch, wheel input or another route cancels that pending correction,
preventing a delayed response from taking focus or moving the visitor back.

Implementation: `navigation.ts`, `brand-loading.tsx`, `warm-hero.tsx`,
`warm-discovery.tsx`, `source-sharing.tsx` and the event controller in `App.tsx`.

Evidence is in `data/section-navigation-2026-12-05/` and
`.impeccable/review/section-navigation/`. The build passed, along with 80 regression
checks and 27 final focused checks after the session-marker adjustment. The new fixture suite covers all four
fragments, the four responsive widths, public account states, browser history,
event-card return, quiet modes, manual interruption, failed/slow requests, reload
and native new tabs. Live screenshots cover normal/reduced Sources-to-Courses
navigation and fresh Courses arrivals at 1440/820/390/320px. The live captures
record no JavaScript errors or mutation requests. Independent motion review: ship.

The skill's automatic motion capture rejected the existing long-running decorative
loops. Bounded Playwright screenshots and 45 consecutive animation-frame samples
were used instead; these document transition continuity, not device frame-rate
performance. Fresh captures include both the first arrival and fully settled cards.

No backend, service, database, credential or deployment changes were made.
