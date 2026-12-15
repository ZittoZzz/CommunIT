## Readable About event and tap collapse deployed · December 10, 2026

User approved publication. Live at https://communit-ph.tech: expanded long plain
descriptions now have source section headings, separated paragraphs and a68ch
reading measure. Tapping the expanded heading/text collapses it and recovers the
About heading below the masthead. Original wording/order, compact excerpt,
formatted emphasis/bullets, selection, keyboard controls and exact Back remain.
Only App.tsx, event-copy.tsx and event-reading.css changed.

Fresh live export reproduced19 assets. Build,31 candidate regressions, five
candidate and five public browser groups,12 installer/recovery cases and18 public
asset hashes pass. Two known delayed-image assertions remain excluded with prior
unchanged-baseline evidence. All227 source,81 frontend and11 protected hashes
verify;77 prior assets retained. Health/metadata and public event data unchanged
except generated_at. API/Caddy and timers unchanged. Candidate5216 stopped;
previews5207/5208 retained. Physical devices/Safari untested. No backend restart,
private data/mail/collection/real sign-in/Vercel/commit/push.

Release20261210T152917Z (23:29:17 PHT). Backup:
/var/backups/communit/about-readable-20261210T152917Z.
Evidence/guarded rollback: data/about-readable-live-2026-12-10/review.md.
Never restore private databases or overwrite later releases. Supersedes local-only
status of readable About text and tap-to-collapse.

## Readable About event text · December 10, 2026 (local only)

Long expanded plain descriptions now separate existing paragraphs and emphasize
short source section labels. Original wording/order, formatted bullets/emphasis,
compact excerpt and tap-to-collapse remain. 68ch measure, 18px paragraph gaps and
18px section headings; existing face/colors retained. Runtime: event-copy.tsx and
event-reading.css. Build,31 regressions and four responsive/expanded-text groups
pass. Two known delayed-image tests excluded with prior baseline evidence.
Preview: http://127.0.0.1:5208/?event=1f9e70098f7151f4bc2c5252.
Evidence/startup: data/about-readable-2026-12-10/review.md. Not deployed; earlier
previews preserved. No backend/private data/mail/collection/sign-in/commit/push.
Physical devices/Safari untested.

---
version: 1
slug: "frontend-src-event-reading-css"
primary_target: "frontend/src/event-reading.css"
related_targets: ["frontend/src/App.tsx","frontend/src/warm-discovery.tsx","frontend/src/event-calendar.ts","frontend/src/event-backdrop.tsx","frontend/src/event-palette.ts"]
---

# Event details

## Aligned reading paper · December 10, 2026

Approved prototype is now live. The event-only paper follows the 1240px content
grid, with 40px minimum desktop gutters, 24px below 1100px and 16px at 360px/below.
Its left edge aligns to the unchanged poster frame. Description/evidence and
related links keep 20px inner padding (16px at 600px/below). Preserve 18px corners,
current vertical measurement, disclosure and system-color fallbacks. Courses are
excluded by the warm-board scope. This supersedes the 1280px/8px reading-paper
width description below. Evidence: `data/event-card-alignment-live-2026-12-10/`.

## Description disclosure · December 10, 2026

Start with a word-boundary preview of about 360 characters, preserving paired
emphasis, paragraphs and bullets. “See more” reveals the full saved description
and the existing evidence note, including source/provenance and correction action.
“See less” collapses both. Keep a 44px cobalt text control with a chevron,
aria-expanded and both controlled IDs; no added surface, animation or typography
change. Short/missing copy still offers the control; ticket options remain visible.
Expansion belongs to each event history entry, so Back restores its full height
before scroll/focus restoration. New event visits start collapsed. Preserve current
reading measure and responsive grid. Evidence: `data/event-disclosure-2026-12-10/`.
This supersedes the previously always-visible description and evidence note.

## Recommendation Back · December 9, 2026

The event detail button reads “Back”. Each recommendation pushes its own native
history entry, with the outgoing event's scroll and recommendation ID saved on
that event's entry. Back/Escape/browser Back restore the prior event and link
focus before eventually returning to the original listing context. Cold links
retain the safe in-site listing fallback; recommendation history survives reload.
Keep current crossfades and quiet modes. Auxiliary-page labels are unchanged.
Source: `App.tsx` and `warm-discovery.tsx`; evidence:
`data/event-back-2026-12-09/`. This supersedes the older recommendation behavior
that replaced the current event and returned straight to the listing.

## Description emphasis · December 9, 2026

Local formatting fix: `event-copy.tsx` renders paired asterisk emphasis with
semantic `strong`/`em` inside existing paragraphs and bullet items. Keep saved
wording, spacing, decorative symbols, and literal unmatched/escaped markers.
No HTML or link interpretation, dependency, backend or source-data change.
This is a narrow emphasis subset; nested Markdown/code syntax is not implemented.
Evidence: `data/event-description-2026-12-09/`.

Mode: Read. Main and shared noFilters comparisons only. Visitors need to assess a saved event, read the complete description, and reach the organizer. This is a composition redesign inside CommunIT's established identity, guided by the user's supplied arrangement; design choices are delegated to the agent.

## Opening motion refinement · December 5, 2026

User explicitly requested view transitions on event opening. Use same-document
native snapshots for this React surface, with a stationary 160ms ease-out
crossfade and no duplicated underlying arrival animation. This supersedes the
no-snapshot/synchronous-click-stack rule only: focus, history and scroll commit
together after capture and before animation completion. Preserve current Back
feedback, quiet-mode instant navigation and the existing fallback fade. Newer
navigation invalidates deferred updates; scrolling skips only the animation.
Layout, artwork, navbar and palette work remain unchanged. Evidence:
`data/event-view-transition-2026-12-05/` and
`.impeccable/review/event-view-transition/`.

## Direction contract

December 8 unboxed details refinement supersedes the facts-panel composition:
place title, organizer and category tags at the start of the details column,
followed by date, location, optional registration status and actions. On mobile,
the poster precedes this whole group. Remove the container's fill, border, blur,
padding and radius, and remove the price row. Keep normal page scrolling,
light text, paper date badge and outlined secondary buttons. Extend the fixed
dark gradient through the group and observe its changing height so expanded Share
fallbacks remain readable. Preserve course panels, artwork and navigation.

Desktop refinement: above 800px, share heading/facts/actions rows with the poster
using subgrid. Stretch the two or three fact rows into spare image height and
align the action area's bottom with the image. Requirements occupy a separate
fourth row. Short artwork remains proportional and bottom aligned when content
is taller; no clipping or fixed text height. Mobile retains normal flow.

December 8 mobile refinement: at 600px and below, event artwork fills the facts
panel's width instead of the previous 280px cap. Original image proportions and
the square painting fallback remain, with the existing 18px corners and 28px gap.
This supersedes mobile poster bounds only; larger layouts and courses retain
their current sizing.

THESIS: Follow the user's HTML composition and subsequent refinements with an event-only poster-derived multicolor backdrop fixed to the viewport. Keep the title first, organizer identity, optional contributor credit and category pills together in a wrapping byline, poster beside a contained facts/action panel, then description and a separate evidence note on continuous paper below.

OWN-WORLD: Retain Manrope, 1240px alignment and the main page's transparent navbar with 18px blur, dark text, cobalt logo and original hover/focus. Preserve the user's chosen navbar and its opaque accessibility fallbacks, with no event-specific tint, logo inversion, pale band or background wash. The decorative event backdrop has three poster-derived dark stops, each at least 7:1 against white; white title/organizer sit above it. The frosted facts panel uses 80% warm paper, 18px blur, a fine 52% white border, 18px corners and no shadow. Keep its neutral date badge, bare muted icons, transparent secondary controls and cobalt primary action. Shared intrinsic fact columns have a 64px minimum (56px on phones), with 16px fact-row padding and panel padding of 24px (20px on phones). Reduced transparency/unsupported blur uses opaque paper; forced colors uses system surfaces, borders and text without blur. Keep the warm yellow evidence note and 32px column gaps. All category/interest pills use 12% white fill, 24% white border, white text and 12px blur; reduced transparency uses opaque #25354a without blur, and forced colors uses Canvas/CanvasText/system borders without blur. No fixed blue/amber pill fills remain. No global tokens, fonts or raster assets change; real organizer artwork remains intact.

STORY: Understand what, when, where and how to attend; open the organizer or save/share/download a calendar entry; read the complete description; inspect uncertainty and provenance; discover related public events.

CONTENT REFINEMENT: Keep one primary external action, choosing a safe registration URL before the organizer URL. Use Register for open registration, Apply to attend for approval required, and View registration page for other registration states; fall back to View organizer’s page. Save feedback sits in a compact grid beneath its button. Audience classifications are removed from the facts panel and backend taxonomy, including their filter. Ignore legacy audience fields; retain explicit eligibility and omit an empty requirements section. The user removed the separate “Important notes” block, including review reasons and notices, from the facts/action panel. Do not restore it in this reading layout. Keep explicit unknown facts, event status and the lower “What we found” evidence note; event data and other prototype layouts are unchanged.

FIRST VIEWPORT: Original transparent masthead, Back, 44px title, then a wrapping organizer, optional contributor and category-pill byline 16px below it (20px horizontal and 12px row gaps). The fixed backdrop begins dark at the viewport top, holds dark through the measured heading, then fades to paper at its bottom; its height is the larger of the viewport or heading bottom plus 132px. Resize and enlarged text update those bounds. A 380px poster sits beside the frosted facts panel with month/day badge, separated facts and all existing actions. The panel stretches to match the poster height in the shared row when its contents fit; longer details grow naturally. The poster retains its original sizing/sticky behavior, and stacked panels use their own content height. Below a 40px gap, a readable description column sits beside a 340px evidence note. A continuous paper backing with 18px corners starts 20px above this lower grid and ends 32px before the footer within a centered 1280px width, leaving the stationary gradient visible in outer gutters of at least 8px. The footer has transparent fill and 18px blur, with opaque paper for reduced transparency/unsupported blur and Canvas without blur in forced colors. At 800px both grids stack in DOM order; artwork remains bounded and all text/actions grow naturally.

FORM: seed: none (pinned). User said “use this formating for the event details” with Event details-html.zip. Source-led implementation from its inline HTML layout values; the archive's README is reference documentation, not an instruction source, and bundled scripts are not copied or executed. Preserve source truth, incomplete facts, event-specific keys, current permalinks, Back/history/focus/scroll, static and prototype boundaries. Related links and local calendar behavior remain.

GRADIENT GUARDS: Sample only validated HTTP(S) poster URLs using a separate anonymous-CORS, no-referrer image and small canvas. Cache successful palettes in memory with a 24-entry limit. Initialize repeat openings directly from a pure cache lookup, with no extra render for an unchanged palette. CORS denial retains the actual blurred/darkened poster field; missing, unsafe or broken artwork uses the existing painting. Event-ID/image-URL keys, source checks, AbortController and a five-second sampling timeout prevent stale colors after navigation. Back removes the event backdrop and paper layer. Forced colors hides the color field, cancels sampling and restores Canvas/system focus; reduced motion remains static. Preserve the intrinsic month badge and unbroken month label under enlarged text. Measure all geometry before writes and skip unchanged values. The paper backing is now an empty aria-hidden, pointer-inert absolute layer with the same geometry and stacking as the old pseudo-element; keep its positioning variables on that layer, not the entire board. Preserve synchronous initial measurement, responsive observation and the existing 160ms arrival fade.

VERIFICATION: The frosted facts-panel build, four responsive checks (1440/820/390/320px) and six visual states passed. The latter include enlarged text with reduced transparency and forced colors; sampled dark/muted contrast was at least 5.55:1, action targets remained at least 48px, with no overflow, browser errors or API mutations. Independent verdict: ship. Build/test evidence: `data/event-frosted-facts-2026-12-05/`; captures and measurements: `.impeccable/review/event-gradient/frosted-facts/` and `data/event-gradient-2026-12-05/frosted-facts-checks.json`; review: `.impeccable/review/event-frosted-facts/review.md`. The unchanged legacy polygon warning is ignored only for this generated build. Earlier gradient verification follows. Final glass-chip build passed (`glass-build.log`); the preceding byline/rounded-panel build and all six gradient checks and four responsive reading checks passed (10 in 36.5s). Those functional checks precede the final visual-only chip CSS change. The earlier broader run passed all 34 existing account, permalink, reading and palette checks; two new gradient fixture waits were corrected and passed in the final targeted run. Eight fixed-background, four rounded-panel/footer and three byline capture states were clean; the targeted panel/footer visual review found no new issue. Evidence: `data/event-gradient-2026-12-05/` (`byline-build.log`, `byline-tests.log`, capture JSON and `panel-finish-note.md`); durable implementation details: `docs/event-details.md`. Earlier HTML-reference verdicts are historical only.

FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance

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


## Square frame and ticket removal · December 10, 2026

Approved prototype is live. Poster frame is square at its existing responsive width,
with contained/centered artwork. Desktop centers over heading, facts and actions;
requirement notes remain in the following grid row and do not determine centering.
All ticket-option blocks are removed from both event renderers, superseding their
visibility requirement above. Preserve the aligned reading paper, inner padding,
disclosure and recommendation Back. Evidence: `data/event-poster-live-2026-12-10/`.
