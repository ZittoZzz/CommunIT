---
version: 1
slug: "frontend-src-explore-board-tsx"
primary_target: "frontend/src/explore-board.tsx"
related_targets: ["frontend/src/explore-board.css", "frontend/src/intro-board.tsx", "frontend/src/intro-board.css", "frontend/src/App.tsx", "frontend/src/main.tsx", "frontend/src/styles.css"]
---

# Explore directory — beneath the introduction

Mode: Operate. ExploreBoard supplies chronological artwork-led rows, Filters and the dedicated reading view inside IntroBoard. Its older wordmark/calendar introduction is hidden by the canonical wrapper. The user selected the finished intro preview with “apply it on main” on November 26, 2026 (Asia/Manila). This explicit adoption replaces the previous main presentation and its weekly calendar; it does not authorize a new aesthetic exploration. The optional 5174 comparison retains the legacy presentation.

Confirmed priority: fast event discovery with expressive details. Keep the real saved-listing pipeline, CommunIT identity, supported facts, accessible controls, native scrolling and exact reading/Back restoration. The result count and Filters toggle remain at the start of the directory. Filters contains search, interest, attendance and two section tabs on one row from 1200px; narrower layouts wrap without overflow. Closing retains values, with the selected section named in the visible result count. Compact rows keep full wrapping titles, 12px metadata and reserved artwork; mobile details pair short facts and preserve long fact rows. Saved description paragraphs and explicit bullets stay intact; short excerpts stop at sentence/word boundaries. Escape dismisses an inner dropdown before the tray.

The user combined PH and international listings on November 28, 2026. Main Explore renders one global Manila-date sequence after filtering, with stable same-day ties and unresolved event dates excluded; Past reverses the date order. Replace geography section headings with prominent per-card Philippines (cobalt/pin) and International (violet/globe) badges. Use saved geography only, full borders, tinted fills, wrapping 12px bold labels and forced-colors support. Keep attendance/eligibility independent. Legacy comparisons retain their geography groups.

Ongoing cards retain their original start-date grouping and explicitly show Ongoing plus their confirmed end in PHT below the organizer. Date-only ends remain dates; invalid/missing ends produce Ongoing alone. This clarifies older start dates without moving live events to Past or treating deadlines as event ends.

The user simplified sharing on November 28, 2026 to one **Share** button beside **View organizer’s page**. Keep the organizer action solid cobalt and the share button pale cobalt with 14px text and at least 48px height. Wrap below the organizer action when needed on phones; do not offer a second organizer-share button. CommunIT permalinks open the exact saved event, hide the intro during reading, support browser history and show a useful unavailable/error state when necessary.

The FDE Dojo Academy reference supplied a pale-blue opening, navy headline, concentric linework and staggered motion. Bounded direct Chromium/CSS observations and the approved predecessor screenshots are retained in data/intro-preview/ and docs/intro-preview/README.md. They are not REA Evidence. The CommunIT implementation keeps self-hosted Manrope, local branding and its existing event artwork, with no copied partner logos or affiliation claims. Earlier Framer, Three.js, Skiper UI and React Bits references continue to inform the underlying directory craft.

## Direction contract

THESIS: Welcome visitors into a community, then let them discover the next real gathering through native scrolling.

OWN-WORLD: Off-white full-viewport invitation, navy Manrope typography, cobalt emphasis, static offset mint/pale-blue color planes and a cool near-white directory. Topic-specific geometric covers remain subordinate to full event titles and dates.

STORY: Arrive at “Find your people. Build what’s next.” Scroll or choose Explore events to reach the directory. Open Filters, scan real listings, read a selected event and return to the same card and page position.

FIRST VIEWPORT: Normal-flow CommunIT/PHT masthead, centered two-line invitation, meetups/workshops description, Explore events pill and scroll cue. At least 100svh, naturally taller for short or zoomed windows. No calendar or blocking loading curtain. The directory begins below the introduction, and the API loads normally in the background.

FORM: Adopt the finished intro artifact without changing its geometry or motion. Finite headline/description/underline/linework reveals lead into a one-time directory entrance. The hero background is static; its former concentric lines and scroll observer were removed at the user's request on November 28, 2026. Native wheel/touch and browser restoration remain intact; reduced motion removes decoration and uses instant action scrolling. The intro hides during event reading and returns on Back. Forced colors remove decorative background planes and retain visible controls.

FINISH: Keep root DESIGN.md, .impeccable/design.json and the surface briefs aligned with the adopted source. Preserve historical evidence; report only verification actually run. This adoption introduces no raster assets.

Historical underlying direction: developer-conference identity systems, grounded candidate 4, seed:7baf1983482f0d7a. The earlier candidates and challengers remain in docs/explore-preview/. Their static artwork, date hierarchy and reading transition survive the intro adoption.

Search placeholder: “Try hackathon, seminar or workshop”, approved November 28, 2026. Keep the accessible name “Search events” and existing matching behavior; no persistent helper or suggestion chips.

## Adopted appearance · November 28, 2026

Main now receives the shared light/dark appearance through AppearanceBoard → SourceSharingBoard → IntroBoard. Preserve the existing light tokens; `frontend/src/appearance.css` adds navy surfaces, bright blue focus, palette-matched selected controls and dark generated artwork pairs. Original posters retain their colors on light backing. The quiet control and theme motion are specified in `.impeccable/surfaces/frontend-src-appearance-tsx.md`; appearance changes preserve filters, reading selection, scroll and history.

Search keeps its field and toolbar steady while the tray is open: reserve the Clear filters action and count badge, and bound the result-count width (wrapping on narrow phones). Clear/count visibility fades over 140ms ease-out. Inactive Clear is disabled, removed from tab order and hidden from assistive technology; activating Clear returns focus to Search or Filters. A changed ordered result set from search/filter/section input gets a single 160ms ease-out opacity arrival from 0.65 to 1. Matching stays synchronous; unchanged matches, data-only refresh and reading/Back do not restart it. Rapid input continues from the current opacity without queuing; no list remount, snapshots, layout animation, debounce or extra data request. Reduced motion and forced colors use immediate feedback; hidden tabs cancel result motion.

Interest and attendance now animate the complete selection: the main dropdown fades in over 150ms, fades out over 140ms using a retained discrete-display panel, and the changed control label fades in over 140ms. Selection and focus updates stay immediate. A closing panel is inert, pointer-transparent and hidden from assistive technology at once; rapid reopening reverses the exit without timers. Reduced motion and forced colors switch immediately. Browsers without discrete display transitions close immediately. The existing 160ms result fade remains shared; legacy BoardFilters does not opt into retained panels.

Scope adopted November 29, 2026: international events are excluded from the main public projection and v2 cache before cards, counts, showcase or permalink selection. Keep saved PH online grouping and uncertainty notes; retain legacy badge styling and historical records. Sorting and stable day ties remain unchanged.

## Event reading first viewport · November 29, 2026

Read mode: give the full title 40ch across both columns at 32–44px, with compact 12/16px title/organizer spacing. Desktop artwork scales between 200 and 280px with viewport height; its schedule stays directly beneath it. Facts keep 14px text, 20px panel padding and 16px action spacing. Organizer/Share have 48px minimum targets. The longest current saved title fits its main information and actions at 1360×607. Extra notes/facts or longer future titles expand naturally; never truncate, scale the whole page or fix the reading container height. Phones keep the stacked layout, 32px title and 230px artwork.

## Event opening · November 29, 2026

The event reading surface is Read mode; the directory remains Operate. Event navigation commits synchronously before any animation: no browser snapshots, outgoing page animation, capture delay or held navigation highlight. The incoming reading view appears immediately and settles from .72 to 1 opacity over 160ms ease-out; Back, Escape and browser Back restore the board and use a 120ms opacity arrival. There is no slide, scale, blur, clipping or animation delay. Preserve controller focus, selection, history, filters and exact scroll restoration. Back and Escape can interrupt opening; wheel/touch scrolling, resize, hidden tabs and preference changes cancel visual feedback without discarding navigation. Reduced motion and forced colors bypass animation; missing animation support leaves immediate navigation usable. Direct entry and browser Forward remain immediate. Do not restore the rejected thumbnail expansion or full-page slide/recede effect. Press feedback is a subtle tint and arrow shift only while held, with no blue border or inset outline. The programmatically focused reading title has no outline; interactive controls keep keyboard-only focus indicators, including a single ring around the event card. No added dependency, loading curtain or new data request.

Historical motion reference: `data/event-page-transition/` records the superseded snapshot-based page slide. Current immediate navigation and stationary arrival evidence is in `data/event-dissolve/` and `.impeccable/review/event-arrival/`; no third-party motion library is needed.
