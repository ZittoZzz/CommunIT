## Unboxed event details · December 8, 2026

Above 800px, the poster and details share rows for the heading, facts and actions.
Two or three fact rows expand into available image height, aligning the bottom
of the actions with the actual poster. Short artwork stays proportional and
aligns at the bottom when wrapped content needs more room. Optional requirements
occupy a separate row beneath the actions. At 800px and below, the original
natural stack remains. This uses CSS subgrid with the existing flow as fallback.
Verification: `data/aligned-event-facts-2026-12-08/`.

The event heading, organizer and category tags now lead the details column,
directly above the date, location, registration status and actions. On phones,
the original picture comes first, followed by this entire group. Event details
have no containing panel, padding, border, blur or shadow and scroll normally.
The cost row is removed; recorded event prices and ticket information remain
unchanged. Existing registration, sharing and calendar behavior is preserved.

The bare group uses the heading's white and muted light text, with a neutral
paper date badge and outlined secondary buttons. The existing fixed poster
gradient holds its dark colors through the whole group before fading to paper.
Its bounds update when details wrap or sharing expands, including when the
poster is taller than the details. Forced colors uses system colors; the manual
share-link input retains dark text on paper. Course details keep their panel.

This supersedes the event facts-panel and title-above-poster composition below.
Mobile artwork still fills the details column at widths up to 600px. Evidence:
`data/bare-event-facts-2026-12-08/`.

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

# Lighter event-card opening · December 5, 2026

The existing native 160ms ease-out transition now keeps the outgoing root snapshot
opaque and fades the incoming snapshot over it using normal compositing. Explicit
incoming animation names prevent Chromium's extra blending animation from restoring
plus-lighter. The final event layout remains unchanged. Theme transitions retain
their own treatment; native cancellation, history, focus, Back, scroll restoration,
quiet modes and the unavailable-native fallback retain their existing behavior.

`useBoard` also caches the existing weekly date summary by filtered data and the
current Manila day, avoiding repeated date scans when only the selected event changes.
No image, font, network or animation wait was added. The backdrop geometry batching,
palette cache and previous logo-startup work remain intact.

An alternating A/B then B/A comparison used 24 production openings with saved public
JSON and original poster bytes in Chromium/SwiftShader. Median opening completion
improved about 8–9% on desktop and 4–6% on phone. Results are mixed: initial commits
and gaps did not consistently improve, and phone repeat commits were slower. These
measurements do not establish smooth physical-device playback or resolved stutter.

Production build and 42 unique targeted browser checks passed across runs. The
initial runner received SIGTERM after 38 passes; the remaining four passed separately.
Twenty screenshots cover four widths plus forced colors and enlarged text. All six
final before/after reading pairs are pixel-identical; captures report no overflow,
errors, external requests or writes, with exact Back scroll restoration. Scoped
primary and independent visual/source review found no blocker.

Evidence: `data/event-card-opening-optimization-2026-12-05/`; scoped review:
`.impeccable/review/event-card-opening-optimization/review.md`. Local frontend only;
the user's instruction not to update Vercel remains in force.

# Native event-opening transition · December 5, 2026

Opening an event now uses the browser's same-document View Transition API when
available, with a stationary 160ms ease-out crossfade. Related-event selection
uses the same path. This is the native equivalent for the existing React page;
it does not add full-page navigation or change the event layout, poster, navbar,
gradient or public data. The browser captures the old view before the React
commit, so native opening is no longer synchronous within the click handler.
History, scroll and title focus still commit together, before the animation;
there are no added image, font, network or animation-completion waits.

Unavailable or throwing native support keeps the existing immediate .72-to-1
160ms arrival fade. Back keeps its existing 120ms feedback and return context.
Reduced motion, forced colors and hidden documents skip opening animation.
Scrolling, touch scrolling, resizing or a preference change skips snapshots
without discarding the requested navigation. A newer event, history traversal,
section/auxiliary-page navigation or unmount invalidates older pending commits.
Transition promises are handled and temporary styling is removed on completion
or interruption. Theme transitions retain their independent styling.

This explicitly supersedes the earlier no-snapshots and synchronous-click-stack
opening requirements only. The existing palette cache, layout optimizations,
URL validation, accessibility, event actions and Back/history semantics remain.
Evidence: `data/event-view-transition-2026-12-05/` and
`.impeccable/review/event-view-transition/`. Local frontend only.

Final production build and 45 unique targeted browser checks passed across runs.
The initial run passed 44 and timed out in an existing desktop Share loop during
concurrent captures; that test passed unchanged alone, along with the native
opening check on final CSS. Six rendered states cover 1440/820/390/320px, reduced
motion and forced colors, with no overflow, errors, external requests or writes;
Back restored the exact opening scroll position. Final normal/reduced captures
passed independent visual review at 1000×760; source reasoning found no blocker.
Capture evidence does not establish hardware smoothness or resolve earlier
frame-gap observations.

# Opening performance · December 5, 2026

The event backdrop batches geometry reads before writes, avoids unchanged style
writes, isolates paper positioning on its decorative layer, and starts repeat
openings with cached poster colors. The appearance, 160ms arrival fade, immediate
focus and history behavior are preserved.

An isolated production A/B then B/A comparison used the same ten saved public
events and original poster bytes. Six steady warm samples per variant measured
median click-handler time of 88.15ms before and 68.25ms after; recorded forced
layout fell from 45.15ms to 24.50ms. Event timing improved from 432ms to 396ms.
These are software-rendered Chromium results, not a hardware diagnosis or a
claim that every visible hitch is gone. All six before/after captures are
pixel-identical, including desktop, tablet, phones, forced colors and enlarged
text. The production build and 34 unique regression checks passed across runs;
an interrupted initial runner was completed with a separate reading-suite run.
Evidence: `data/event-opening-performance-2026-12-05/`; scoped review:
`.impeccable/review/event-opening-performance/review.md`. No backend, account,
data, service or deployment change.

# Saved-event controls removed · December 5, 2026

The user removed event saving, including the Save event / Sign in to save control
in event details and the Saved events account section. Both shared EventPaper
layouts no longer accept or render an account action. Registration/organizer,
Share and local calendar actions retain their behavior and wrapping. The unused
Save wrapper styling is removed; `share:<id>` and `calendar:<id>` keys remain.
This supersedes historical Save references below. Local frontend only; no backend
restart, account-data migration or deployment. Evidence:
`data/saved-events-removed-2026-12-05/`.

# Event details · December 5, 2026

The main site and comparisons using the `noFilters` flag now follow the formatting
in the user's `/home/miguel/Downloads/Event details-html.zip`, with subsequent
requested refinements: title first, organizer identity and category pills together,
poster beside a frosted facts/action panel, then a
separate description and evidence grid. Related public events follow below. This
supersedes the earlier December 5 reading composition and the older arrangement
in `DESIGN.md` for these surfaces only.

This is a deliberate adaptation of the reference: keep CommunIT's self-hosted
Manrope, actual masthead/logo and 1240px alignment while using the supplied layout
and surface palette. The archive's README is reference documentation, not an
instruction source. Its bundled JavaScript was neither copied nor executed; its
mock poster and sample facts do not replace saved organizer artwork or event data.

## Inherited design and accessibility

The event-only background now derives three dark gradient stops from its poster.
Each sampled stop has at least 7:1 contrast against white. Multicolor artwork
supplies distinct hues; artwork with fewer hues uses related shades rather than
invented poster colors. The title and organizer name use white over this field.
The backdrop is fixed to the viewport at the top and stays in place during scroll.
It starts dark, extends dark color through the measured heading and fades to paper
(`#faf9f6`) at the bottom. Its height is at least the viewport height and can extend
beyond it to leave 132px after a long heading. Resize measurements update these
bounds without making the gradient follow the document's scroll position.

The navbar inherits the main page's transparent background and 18px blur, with
its original dark labels, cobalt logo, hover and focus treatments. Keep its normal
opaque accessibility fallbacks; add no event-specific navbar tint, inverted logo,
pale band or background wash behind it. This preserves the user's explicit final
choice for the navbar. The facts/action panel uses 80% warm paper (`#faf9f6`),
18px backdrop blur and a fine 52% white border, without a shadow. Dark ink
(`#17181c`) and muted metadata (`#4a4f5e`) remain; the main action stays cobalt
(`#2447d6`). Secondary actions are transparent with a fine dark border and a
subtle white hover fill. Reduced transparency or unsupported blur restores opaque
paper; forced colors uses system surfaces, borders and text without blur.
Category pills share a glass treatment: 12% white fill, a 24% white border, white
copy and 12px backdrop blur. Recognized interests use the same treatment; there
is no separate blue or amber fill. Reduced transparency uses opaque `#25354a`
without blur; forced colors uses Canvas, CanvasText and system borders without
blur. Evidence sits on warm yellow
(`#fff9e6`) with a subtle yellow border. These values are scoped to event reading;
other pages keep their existing background and palette. There are no global token,
font or asset changes, new shadows or decorative animations.

Keep the shared masthead, “Back,” native links/buttons, visible keyboard
focus and heading focus after navigation. Category chips are informational list
items, not filters or extra tab stops. Actions have 48px minimum targets; the
correction link has a 44px target. Text and actions wrap naturally. Existing
reduced-motion rules suppress transitions; forced colors retains system colors
and focus, with decorative artwork hidden. The ordinary reading transition and
native scrolling remain owned by the shared navigation controller.

The event-only top stack has no extra padding between the masthead and the Back
button, followed by 12px before the title. The Back target remains at
least 44px high, and the masthead grows naturally when its navigation wraps.

In forced colors, hide the entire decorative backdrop and stop palette sampling.
The reading background, masthead, scoped surface/soft/tint values and the
generated-image/painted-placeholder container must resolve to `Canvas`. Hiding the
decorative image must not leave a colored fallback block behind. Controls retain
their explicit system borders and visible focus.

## Layout and artwork

The 44px, 700-weight title comes first. A wrapping byline follows 16px below it,
putting organizer identity first, optional contributor credit immediately after it,
then the category pills, with a 20px horizontal gap and 12px between wrapped rows.
Contributor names appear once, in this header, using the current public nicknames.
Absent credit has no placeholder. Names retain bidirectional isolation and wrap
naturally; multiple names use the plural label. The source/evidence note below
retains only its source and verification information. The organizer has a decorative 28px circular initial
and the full name; the initial comes from the existing name, not an invented logo.
The upper grid has a poster
column between 260px and 380px and a flexible frosted facts/action panel, separated
by 32px. The facts panel stretches to fill the shared row, matching the poster
height when its contents fit. Longer details can grow naturally; no image resizing,
fixed panel height or clipping is introduced. At 800px and below the stacked panel
returns to its own content height. The panel has 24px padding and 18px corners. Fact rows use 16px vertical
padding, with the first row flush at the top, and a shared intrinsic icon/date
column at least 64px wide, aligned with
a 16px gap to the text. The neutral date badge retains its unbroken month label;
location and cost icons are bare and muted. Phones reduce the panel padding to
20px, the shared column minimum to 56px and its gap to 12px. The poster remains sticky at
88px, with 18px corners and artwork bounded by `100svh - 120px`; original image
ratios remain. The shared 1240px content width and responsive page gutters stay.

A continuous paper backing begins 20px above the lower content grid and
ends 32px before the footer, within a centered 1280px maximum width. Its corners
have an 18px radius, without a border or shadow. The fixed gradient stays visible in the outer
desktop gutters, with at least 8px gutters retained on smaller screens. This backing
moves with the content and keeps prose readable while the gradient stays fixed.
The footer sits separately on the background with transparent fill and 18px blur,
matching the navbar's treatment. Reduced transparency or unsupported blur restores
opaque paper; forced colors uses Canvas without blur. Its content and links remain unchanged.

A separate lower grid begins 40px after the upper one: the complete “About this
event” description and tickets on the left, and a 340px evidence note on the right,
again with a 32px gap. Description measure is capped at 74ch. The yellow note has
20px padding and 16px corners. Related events follow this grid with their existing
native links and internal chevrons.

At 1100px and below, the poster column becomes `minmax(220px, 34%)`, the title is
36px and the evidence column is 320px. At 800px and
below, both grids stack in DOM order with 28px gaps, the poster stops sticking and
artwork is capped at 320px high. At 600px and below, the title is 30px, event artwork
fills the same width as the facts panel with its original aspect ratio and no height
cap; the fallback painting remains square. Facts-panel padding is 20px, the primary action fills a row and
requirement labels stack above their values. The lower grid's top gap becomes
32px. These are responsive artwork sizes, not fixed page or text heights.

Valid organizer artwork uses the existing recorded image and contain treatment.
Missing, unsafe or failed artwork reuses the decorative painting at
`frontend/public/brand/event-placeholder-painting.webp`. No new raster was created.
Its existing [provenance and generation prompt](brand/event-placeholder-painting.md)
remain authoritative; the fallback does not imply an official event poster.

Palette sampling uses anonymous CORS, a no-referrer policy and a small canvas,
leaving the displayed organizer poster unchanged. Only valid
HTTP(S) image URLs without embedded credentials are accepted. Successful palettes
use a bounded, 24-entry in-memory URL cache; no browser storage is added. While
sampling is unavailable, a blurred, darkened copy of the actual poster supplies
the color field. CORS denial therefore does not turn valid organizer artwork into
a broken image. Missing, unsafe or failed artwork uses the existing painting;
muted painting-derived default tones remain available if sampling fails.

Opening an event reads a previously sampled palette directly from that cache, so
its first committed frame already has the correct colors. This lookup is pure;
the existing loading effect owns LRU recency and cancellation. An unchanged
cached palette does not trigger another render. Uncached posters retain the
existing sampling and fallback behavior.

Backdrop measurement reads the board, heading, content and footer geometry before
writing any CSS properties, and skips unchanged values. Paper-boundary properties
belong to a separate empty, pointer-inert, aria-hidden `.event-reading-paper`
layer, rather than being inherited by the entire board. This layer replaces the
former board pseudo-element with the same containing block, stacking level,
insets, corners and forced-colors Canvas fill. Initial measurement remains
synchronous; resize observation maintains the existing responsive boundaries.

The backdrop is keyed by event ID and image URL. AbortController cleanup,
source-matched results and the sampler's five-second timeout prevent stale work
from changing another event's colors. Switching events starts with that source's
cached palette when available, otherwise with unsampled state;
returning to listings removes the event-only backdrop. The layer is decorative,
hidden from assistive technology and pointer-inert; it adds no motion or account
access and does not change event data or the real poster.

## Facts and evidence

Event actions use one primary external link: the safe registration URL when
available, otherwise the organizer's page. Open registration reads “Register,”
approval-required registration reads “Apply to attend,” and other registration
states read “View registration page.” Without a safe registration link the label
is “View organizer’s page.” The separate Register button is removed from both
shared event layouts. Save, Share and calendar remain sibling actions; save
feedback uses a compact grid beneath its button to avoid the former flex-width gap.

The user removed Audience classifications from the frontend and backend. Public
event/program taxonomy no longer emits an audience array or audience evidence,
and the client no longer requires that field or offers an Audience filter.
Older snapshots can still carry it, but it is ignored. Organizer descriptions and
explicit eligibility remain available; the requirements section is omitted when
it has no remaining entries.

Chips deduplicate supported attendance, event type, cost and recognized interests;
unknown or absent categories are not invented. The essentials show schedule,
location, cost/signup and any status before actions. At the user's request, the
separate “Important notes” block (review reasons and notices) is no longer rendered
in this reading layout. The underlying event data and other prototype layouts
remain intact; the “What we found” evidence note stays available below.
Unknown dates, venue and cost retain explicit uncertainty. Eligibility,
account requirements and recorded deadlines remain available beneath the actions.
Parent-event dates remain distinct from the explicitly labeled CTF schedule.

The month/day tile uses the chosen event start (`start || competition_date`),
validated through the existing calendar-day helper. Date-only evidence keeps its
date; qualified datetimes use Philippine Time. Conflicting or unavailable start
dates use the calendar icon instead of a guessed tile. The tile is hidden from
assistive technology because the full schedule remains alongside it. Same-day
timed schedules can put time on a second line without losing their accessible
separator; multi-day and uncertain schedules keep their complete existing wording.
The badge and its grid column have intrinsic width, with a 64px minimum (56px on
phones). Keep the month label on one line with horizontal padding; enlarged text
must grow the badge rather than break or clip the month into separate letters.

Preserve the complete description (or existing summary fallback), ticket options,
`FoundNote` completeness wording and missing fields, source credit, verified
event-page check, correction action, and recorded posted/first-seen provenance.
Rearranging these facts does not advance verification or change the public data
projection. Organizer and separate registration links retain URL validation.
The December 10 disclosure starts with a preview of about 360 characters.
“See more” reveals the full formatted description and the evidence note;
“See less” collapses them. The button remains available with short/missing copy,
and ticket options remain independent. Expansion is saved on the current history
entry, including reload, and restored before recommendation Back restores scroll.
New event pushes clear expansion; the original saved description is unchanged.
Tapping the expanded About heading or description also collapses it.
Text selection, native touch scrolling and nested controls keep their normal
behavior. Area collapse focuses See more and brings the heading below the
masthead when it is offscreen. The existing button remains the keyboard action.
Initial preview evidence: `data/about-collapse-2026-12-10/`.
The deployed readability pass uses a 68ch reading measure, 18px paragraph gaps and
18px section headings. Expanded plain imports longer than 600 characters with
no blank paragraph separators use their existing line boundaries for spacing;
short source labels followed by prose and all-caps source labels become headings.
Consecutive short name/role lines remain grouped. Existing formatted paragraphs,
emphasis, bullets, source order and collapsed excerpts remain intact. This is
presentation only, with no generated summary or stored-data edits. Evidence and
preview startup: `data/about-readable-2026-12-10/`. Publication and guarded
rollback: `data/about-readable-live-2026-12-10/review.md`.
When a returning poster is still loading, its missing height can temporarily
clamp the saved scroll position. Retry once after the image loads or fails and
the layout commits. Wheel, touch, pointer, keyboard or resize input cancels that
retry, as does leaving the event; never override subsequent reader interaction.
Share uses the current CommunIT permalink; Share and Save retain distinct
event-scoped React keys (`share:<id>` and `save:<id>`).

## Calendar export and related navigation

“Add to calendar” downloads an `.ics` file locally; it does not connect to Google
Calendar, require an account, send an invitation or create a server-side record.
Only a valid event start is exported. Date conflicts, cancellations,
postponements, or an invalid/incompatible recorded end suppress the action.
Date-only starts become all-day dates; offset-qualified timed starts with recorded
timezone metadata become UTC instants. No end time or duration is invented. A
recorded date-only final day becomes an exclusive iCalendar end on the next day.
Parent-event dates are not substituted for the event's start.

The file includes the event name, current CommunIT permalink and available
description/location, with a stable event UID. Text is escaped, control characters
are removed and content lines are folded by UTF-8 byte length. The temporary
download URL is revoked after use.

“More events like this” takes up to three other Upcoming events from the already
loaded public listing projection, in its existing order, sharing a recognized
interest. It adds no fetch or ranking claims. Native permalinks retain modified
click and new-tab behavior. An ordinary click pushes a separate event history
entry and saves the outgoing event's scroll position and recommendation ID. The
event button reads “Back”; it, Escape and browser Back return one event at a time,
restoring recommendation focus and scroll before reaching the original listing
card and browsing context. Direct links retain the existing in-site listing
fallback, including after returning from recommendations. History survives reload;
Forward retains normal event opening for entries without a saved departure.
Sources navigation continues through the shared auxiliary-page controller.

## Implementation and verification

The single-primary-link change passed the production build and seven focused
browser checks: seven destination/label cases, account saving, related navigation
and calendar export, and layouts at 1440/820/390/320px. Evidence:
`data/event-single-action-2026-12-05/`.

The panel-height refinement passed the build and four rendered checks. At 1440px
the original Cyber Builders poster and details panel both measure 380px. Tablet,
phone and enlarged-text cases grow naturally without clipping, overflow, browser
errors or API mutations. Evidence: `data/event-matched-height-2026-12-05/` and
`.impeccable/review/event-matched-height/`.

The Audience removal passed the frontend build, six targeted browser checks and
50 backend tests covering taxonomy, reviewed events, learning programs and AWS
benefits. Two rendered legacy-data captures at 1440/390px confirm no Audience row
or empty requirements section, with other facts/actions intact and no overflow,
browser errors or API mutations. Evidence: `data/audience-removed-2026-12-05/` and
`.impeccable/review/audience-removed/`. Public taxonomy is derived at read time;
no stored event data needs migration.

The local API was reloaded from observed PID 3234 to 13346 (reverify), preserving
its exact environment and current database/profile; Vite was untouched. Isolated
preflight and direct/proxy checks passed: all 37 event and six program IDs remain,
Audience classification is absent, account configuration is preserved and email
stays disabled. Protected database/configuration/unit hashes are unchanged.
Reload evidence and backup: `data/audience-removed-2026-12-05/reload/`.


The subsequent Important notes removal passed the production build and two
focused Digital Frontiers captures at 1440/390px, using saved review-required data.
The block is absent; facts, actions and evidence remain, with no overflow, browser
errors or API mutations. Evidence: `data/event-notes-removed-2026-12-05/` and
`.impeccable/review/event-notes-removed/`.

The frosted facts-panel build and all four existing responsive checks passed at
1440, 820, 390 and 320px. Six targeted visual states across Cafe Lyon, Smart Dev
Workspaces and ConnectHER passed, including enlarged text with reduced transparency
and forced colors. Sampled dark/muted text contrast was at least 5.55:1; actions
retained 48px minimum height and wrapped without overflow. No browser errors or
API mutations occurred; one Save and one Share remained. Independent verdict: ship.
Build/test evidence: `data/event-frosted-facts-2026-12-05/`. Visual measurements:
`data/event-gradient-2026-12-05/frosted-facts-checks.json`; captures:
`.impeccable/review/event-gradient/frosted-facts/`; review:
`.impeccable/review/event-frosted-facts/review.md`.

The detector's sole build finding was the unchanged legacy selected-event date
polygon, whose selector cannot match this reading page. Its ignore is scoped only
to `data/event-frosted-facts-2026-12-05/build/index.html`; legacy source stays intact.

- `frontend/src/App.tsx`: opt-in `EventPaper` reading branch, evidence-backed facts,
  chips, calendar/related actions, and shared event/return navigation.
- `frontend/src/event-reading.css`: scoped composition, sticky artwork, breakpoints
  and forced-colors treatment.
- `frontend/src/event-backdrop.tsx` and `event-palette.ts`: fixed viewport backdrop,
  measured heading/paper bounds, current-poster sampling, contrast, fallback, cache
  and cancellation.
- `frontend/src/warm-discovery.tsx`: enables the composition only for `noFilters`,
  supplies the loaded related-event candidates, painted fallback and account action.
- `frontend/src/event-calendar.ts`: validation, iCalendar serialization and download.
- `frontend/src/source-sharing.tsx` and `accounts.tsx`: existing auxiliary-page
  return context and optional account behavior.

The no-filters and learning-cards comparisons share the flag; other prototypes
retain the existing `EventPaper` branch. Prototype account actions remain excluded.
Static snapshots can read saved details, follow related
permalinks, share and download supported calendar entries; Save/account and
analytics API behavior remain excluded by their existing static guards. No backend,
database, collection, service, email or deployment change is part of this surface.

The byline/rounded-panel build passed, followed by all six gradient browser checks and the four
reading-layout checks at 1440, 820, 390 and 320px (10 passed in 36.5 seconds).
The broader run had already passed all 34 existing account, permalink, reading
and palette-helper checks. Its two gradient fixture waits were corrected to
identify anonymous-CORS requests by the observed Origin header, then passed in
the final run; no product workaround was added. Logs and final output are
`data/event-gradient-2026-12-05/byline-build.log`, `byline-tests.log` and
`byline-build/`; the earlier full-run log is `final-tests.log` in the same folder.
The subsequent glass-chip CSS build also passed (`glass-build.log` and
`glass-build/`). The functional checks above precede that final visual-only change;
no additional browser regression run is claimed for it.

The gradient suite covers actual SVG sampling, contrast, stale responses,
fallback/CORS behavior, forced colors, fixed background geometry/pixels,
continuous paper under prose, responsive heading contrast, rounded panel bounds,
and transparent navbar/footer treatment. The palette helper suite covers its pure
edge cases. The eight fixed-background capture states had no overflow, browser
errors or API mutations, with all 48 gutter pixel comparisons unchanged across
scroll. Four subsequent rounded-panel/footer captures and three final byline
captures were also clean; the targeted panel/footer visual review found no new
issue. Evidence is in `fixed-visual-checks.json`, `panel-finish-checks.json`,
`panel-finish-note.md` and `byline-checks.json` under the same data directory.
The corresponding final screenshots are under
`.impeccable/review/event-gradient/fixed/`, `panel-finish/` and `byline/`;
later captures supersede earlier presentation variants only.

The controlled browser regression aborts only the anonymous-CORS sampler and keeps
the ordinary poster request successful. Real browser CORS-denial evidence is also
recorded in `data/event-gradient-2026-12-05/visual-checks.json`, entry
`cors-denied-1440`, using an image-only local server without an allow-origin header.
That earlier capture verifies fallback behavior only; its navbar appearance was
superseded by the transparent-navbar direction.

The earlier HTML adaptation's source backups and checks remain under
`data/event-details-reference-2026-12-05/`, with its completed review at
`.impeccable/review/event-details-reference/review.md`. Those results do not stand
in for verification of the new gradient.

The previous implementation's evidence remains under
`data/event-details-2026-12-05/` and `.impeccable/review/event-details/after/`.
The updated surface contract is
`.impeccable/surfaces/frontend-src-event-reading-css.md`. Existing global
design-document/sidecar drift remains outside this work and is left unchanged.

Final glass-chip visual follow-up: desktop, phone and forced-colors captures passed
with minimum sampled label contrast of 5.60:1, 6.18:1 and 21:1. No overflow or
browser errors. Evidence: `data/event-gradient-2026-12-05/glass-chips-checks.json`
and `.impeccable/review/event-gradient/glass-chips/`.

### Readiness fixes · December 6, 2026

Main/shared reading navigation now has a stable `rgb(250 249 246 / .96)` backing,
opaque paper with reduced transparency and Canvas in forced colors. This supersedes
the transparent reading-navbar requirement only; 56px geometry, artwork, palette,
footer and the original 160ms transition remain unchanged.

`EventBackdrop` uses its mounted decorative layer's parent if the host ref is not
attached during the child's first layout effect. Cold direct and cached first
mounts therefore measure the same paper without waiting or changing formulas.
Main event titles are native permalink anchors. Only an unmodified primary click
enters the existing controller; modifier/middle clicks and link copying remain
native. Title focus, commit-once history and exact Back scroll still apply.
