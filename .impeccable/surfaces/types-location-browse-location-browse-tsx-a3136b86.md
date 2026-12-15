---
version: 1
slug: "types-location-browse-location-browse-tsx-a3136b86"
primary_target: "frontend/prototypes/location-browse/location-browse.tsx"
related_targets: ["frontend/prototypes/location-browse/location-browse.css"]
---

# Browse by location prototype
Mode: Operate. Extend the existing homepage, local only. One selected city at a time; include saved broad regions such as NCR when no city is confirmed. Tokens below weekly notices filter upcoming listings and move focus/scroll to their heading. All locations and visible result reset restore browsing. Keep other filters and detail Back.

## Direction contract
THESIS: A compact location chooser makes the next local event one tap away within the incumbent weekly-section composition.
OWN-WORLD: Same Manrope headings, 16px rounded gradient surface, white translucent controls and soft inset lighting as weekly notices. A warm rose/apricot/butter palette with berry text and selected state; no new imagery.
STORY: Scan locations supported by upcoming saved events, select one, arrive at matching listings, open an event and return to the same filtered position. NCR is a broad fallback, never a guessed city.
FIRST VIEWPORT: Original hero and weekly pair remain. Below the weekly pair, a full-width panel contains an 18px heading and wrapping 44px-minimum location tokens that grow evenly to fill each row. No subtitle or corner icon. No horizontal carousel. A compact selected-location reset lives beside Upcoming events. Fine-pointer hover sends one soft light sweep across the token; text lifts 2px inside its stable hit target. Reduced motion, forced colors and touch have no motion. Keyboard focus remains explicit.
FORM: seed: none (pinned). User: “section ... populated by tokens of location”; “Cities, one at a time”; “only shows ncr so show that as well”; “same design ... new this week” with “a unique” color. Code-led extension.
FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance

No new raster assets. Preserve DESIGN.md and existing provenance. Only confirmed current venue city or saved region is used; generic Philippines and online are not physical-place tokens. Unspecified entries remain under All locations. Counts are upcoming snapshot totals, independent of other filters; other filters can yield an honest empty result.

## User refinement
December11: no blue, move above weekly pair, remove tagline and corner pin, fill unused right-hand space and add a cool hover. Rose/cream gradient and berry controls replace the prior aqua treatment.

Audience refinement: discovery omits explicit audience-only restrictions; public ticket alternatives and unknown eligibility remain visible. Location counts and weekly panels use the same projected events.

Latest direction: weekly features use all upcoming data independent of active filters. Always retain closing panel with truthful empty placeholder. Include restricted-event locations; restrictions apply only to normal unfiltered listings, not weekly features or explicit filtered browsing. Supersedes prior audience refinement and above-weekly placement.

Published December11 after user approval. Scoped finish disposition: ship. Production evidence: data/location-browse-live-2026-12-11/review.md. Main source and DESIGN.md now include the approved extension.

December11 local refinement: area-first drill-down replaces sibling umbrella chips
with only evidenced localities in the selected area and All [area]. All areas
resets location. Broader selection keeps focus in-panel; city choices visit results.
Unknown city records stay in area totals. Warm visual identity remains. Main runtime
paths: frontend/src/location-browse.tsx/css and warm-discovery.tsx. Nine browser
groups and build pass; local finish: ready for review. Evidence:
data/location-drilldown-2026-12-11/review.md. Not published.

December11 local refinement supersedes expanding-to-fill tokens and helper notes:
chips fit content, explanatory notes are removed, and the title retains Browse by
location followed by chevrons and selected area/city. Existing sequential fades
and reset controls remain. Build plus nine browser and three motion groups pass.
Evidence: data/location-drilldown-2026-12-11/review.md. Not deployed.

Location drill-down and refinements published December11 after user approval.
Finish: shipped. Main sources match production; nine public browser groups pass.
Evidence/guarded rollback: data/location-drilldown-live-2026-12-11/review.md.
Supersedes the local-only status of these location refinements.

December11 local mobile refinement: through600px, tighten panel/chip spacing and
breadcrumb typography; abbreviate repeated All [area] to All and make Back icon-only
with full accessible names. Keep44px targets and full city names/counts. Root panel
is47% shorter at390px; tablet/desktop unchanged. Evidence and captures:
data/location-mobile-2026-12-11/review.md. Not deployed.
