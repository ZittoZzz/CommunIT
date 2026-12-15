---
version: 10
slug: weekly-home-prototype
primary_target: frontend/prototypes/weekly-home/weekly-home.tsx
related_targets: [frontend/prototypes/weekly-home/weekly-home.css]
---

# Weekly homepage prototype

Mode: Operate. Local-only refinement. User requests centered slider controls,
removal of Pause/Play, added count and explanatory subtitle; restore a rounded
surface for New this week and reuse normal listing UI. Put Closes text with the
event copy. Latest refinement uses light blue for New this week, puts pagination
outside below both painted surfaces, and gives both the same hover shake. This supersedes
the previous unboxed/pause-control direction. Keep the hero layout and listing;
the latest copy/opening refinement below supersedes the original hero text.

## Direction contract

THESIS: Two compact rounded surfaces beneath the hero. Event previews use the
listing's poster/copy hierarchy, and centered numbered navigation stays secondary.

OWN-WORLD: Existing pale blue #e7eefc with #40526f secondary copy for new events; existing lilac #e1d7ff with
#38235e/#51416d copy for closing. Manrope, larger contained poster, cobalt date,
bold title, organizer and pin/location beneath. One outer surface, no nested card.

STORY: One event at a time, native direct link over poster/copy, exact selected
slide/scroll/focus on Back. No count, freshness explanation, or Pause/Play button.
Deadline remains inside event-copy beside its poster and above its title.
Remove the registration heading’s top-right clock; keep the cutoff’s inline clock.
Full eligibility stays immediately after the title/attendance date, before organizer.
Closing includes the actual event date below its title. Phone metadata is13px;
eligibility has650weight. Keep clock/timezone together on wrap. One deadline has no pagination; multiple entries do.

FIRST VIEWPORT: Full original hero remains. New section has two rounded surfaces
with 18/17px headings and list-like event rows. Desktop posters120×144, tablet96×128,
phone80×112; text wraps fully. Poster and copy top-align; each complete row is
vertically centered within the track height determined by the tallest slide.
Card and external pagination positions stay stable across slide changes. Pagination centered below and outside each painted surface,44px hit targets.
Phones stack. Normal event listing follows.

MOTION: Preserve seven-second untouched advance. Hover suspends it; focus,
touch/wheel/manual navigation stops it for the current result set (no resume UI).
Offscreen/hidden-route/document/quiet-mode guards remain. Each stationary card
wrapper triggers one380ms child-surface shake, max2px and.35deg, ending at rest.
Pointer press/focus cancels it. No touch, reduced-motion or forced-color shake.

FORM: User-pinned code-led extension; no comp or new brand. Reuse saved facts,
posters, icon component. No generated assets/dependency. Carousel uses a named group within the section
to avoid duplicate region landmarks. Freshness/verified-deadline
rules unchanged despite removed explanatory copy.

FINISH: Verify centering, metadata placement, removed elements, restored surface,
all slide interaction/Back behavior, hover/quiet captures, responsive wraps and
protected main files. Independent Impeccable motion + finish reviews. DESIGN.md
unchanged. Snapshot remains December10 public data, no real writes/deployment.

## Paper-white light refinement

User requests white emanating like a sun, attached only to the two notices, then
clarifies the white must match the page background. Use existing paper #faf9f6
in two diffuse outer bloom layers attached to each card. A shared isolated backdrop
keeps both colored surfaces opaque. Bloom shares the current surface shake and scroll; no cursor tracker, pulsing loop, rays or text overlay.
Phone spread is reduced. Forced colors removes bloom; reduced motion retains
static light. No layout size or target changes. References: Aceternity Spotlight
Logo Cloud (ambient light) and Card Spotlight (localized falloff), adapted to
CommunIT's light palette with no added dependency.

## Hero copy and first-visit opening

User moves “Find your next community → communIT” into the first-visit loading
sequence. Keep the existing typing cadence under a smaller logo/wordmark, with
reserved two-line phrase space. Fade the phrase before the identity completes its
600ms navbar handoff. The hero becomes static “What’s on in / Philippine tech.”,
with the second line in existing cobalt. Remove “Tech” from supporting copy.
Preserve artwork, CTA and the notices below. No new brand treatment.

Maintain first-per-session behavior, deep-link exclusions, inert background,
five-second maximum hold, cleanup, and static quiet-mode completion. The local
server now respects natural first visits; intro=preview explicitly replays and
intro=skip bypasses for review. Verify desktop/phone hierarchy, first/repeat visit,
section arrival, bounded loading, preference changes and forced colors.

## Short opening refinement

The approved reference-led direction supersedes full-sentence typing: reveal the
complete invitation in 400ms, then swap only ity → IT at 900ms over 350ms. Keep
commun anchored and reserve suffix width. Hold the final phrase until 1800ms,
then share a 500ms identity-to-navbar/hero reveal. Identity is smaller and stays
still until handoff; remove separate letter/person assembly and the cursor.
No new dependency. Mobile hidden wordmark fades instead of collapsing toward a
zero-size destination. Quiet modes show the final phrase without forced delay.

Focal moment: community becomes communIT. Continuity: that same identity settles
into the existing navigation. Feedback: preserve inertness/scroll release and
existing loading fallback. Budget: one phrase entrance, one suffix replacement,
one bounded handoff using transform/opacity; no loops or additional assets.
References: CodyHouse Animated Headlines (partial-text replacement), Propagande's
Rejouice breakdown (coordinated reveal), Codrops Page Preloading Effect (identity
continuity). Preserve the static hero and all weekly-card behavior.

## Production adoption

Approved design deployed December10,2026 at communit-ph.tech from a fresh live
baseline, preserving newer invitation/account changes. Eight runtime files, two
new; main source now matches release. Production uses current feed and clock;
local prototype5197 remains fixture-only. Evidence: data/weekly-home-live-2026-12-10/review.md.

## New today refinement · December11,2026 (local source)

Operate. Extend the existing green/lilac weekly surface with equal-width title
columns: New today left, a dark green switch centered, New this week right.
Both text buttons select their view; unselected text is gray, selected text is
dark green. The white switch thumb points to the selected period; the track is
dark in both states. Preserve the week default and all other visual treatments.
Use first_seen in Philippine Time for today, with honest loading/empty/retry
states and no dependence on listing filters. Reserve both ellipsis slots for
long pagination sets and preserve positional DOM keys, so target geometry and
keyboard focus remain stable. Evidence: data/new-today-2026-12-11/review.md.

New today switch and fixed pagination approved and deployed December11,10:56PHT.
Main source matches release20261211T025635Z. Evidence and guarded recovery:
data/new-today-live-2026-12-11/review.md. This supersedes local-only status above.
