---
version: 1
slug: "course-details"
primary_target: "frontend/src/learning-program-detail.tsx"
related_targets: ["frontend/src/learning-program-card.tsx","frontend/src/learning-cards.css","frontend/src/event-reading.css"]
---

# Course details

Mode: Read. Apply the current event-details format at the user's December 5, 2026
request. Title/publisher/benefit byline, artwork beside glass facts/action panel,
then full benefit beside availability/verification note on warm paper. Reuse the
shared EventBackdrop and event-reading styles; preserve course-owned facts,
validated URLs, catalogue expiry and the existing navigation/focus controller.

Keep the original glass masthead, 1240px alignment and 40/24/16px gutters. Use
44/36/30px titles, 32px grid gaps, 18px corners and 80% paper with 18px blur.
Artwork stays uncropped at up to 380px desktop, 320px stacked and 280px phone.
Stack at 800px, grow for long text, and hide artwork/collapse its column in forced
colors. Reduced transparency uses opaque paper. Course preview cards are unchanged.

Do not convert benefit deadlines into event schedules or add calendar, Share,
contributor or Save actions. The complete TESDA catalogue and all conditions remain.
Back/history/Escape/Sources restore the existing scroll/focus. Mount the keyed
backdrop only while the available course is active; add no navigation readiness wait.

Contract: docs/course-details.md. Verification and SHIP review:
.impeccable/review/course-event-format/review.md. Evidence:
data/course-event-format-2026-12-05/.

## Back animation · December 6, 2026

Back to events and Back to courses now use the same native 120ms ease-out
crossfade: keep the outgoing reading snapshot opaque and fade in the original
listing at its restored scroll position. Button, Escape and browser Back share
the effect; direct links retain their existing in-site fallback. Course opening
is unchanged. This supersedes the prior event Back's fallback-only feedback.

Focus and scroll restoration run inside the snapshot update, before animation
completion. No image, font or network wait is added. Unsupported/throwing native
APIs keep the immediate 120ms opacity fallback. Reduced motion, forced colors and
hidden documents navigate without animation; theme transitions retain their own
styles. Wheel, touchmove, resize and preference changes skip visual feedback
without losing the requested return. Newer navigation invalidates stale updates.
Event and course controllers only clean up their own root snapshot marker.

Implementation: `frontend/src/use-event-opening.ts`, `event-opening.css`, and
`source-sharing.tsx`. Evidence: `data/detail-back-animation-2026-12-06/` and
`.impeccable/review/detail-back/`. Local frontend only; Vercel remains on hold.

