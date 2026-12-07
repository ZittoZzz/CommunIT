---
version: 1
slug: "frontend-src-dark-mode-prototype-tsx"
primary_target: "frontend/prototypes/dark-mode.html"
related_targets: ["docs/dark-mode-prototype.md", "frontend/src/appearance.tsx"]
---

# Dark-mode prototype — historical; HTML aliases main

The user adopted this appearance on November 28, 2026, with a quieter icon control and animated palette change. The prototype TSX/CSS no longer exist. `frontend/prototypes/dark-mode.html` now loads the canonical main entry; current rules live in the [appearance brief](frontend-src-appearance-tsx.md) and DESIGN. The contract below records the original isolated prototype and is historical, including its storage, immediate-change and main-isolation statements. Do not implement it as a second active surface.

Mode: Operate for browsing; Read for event and source pages. An isolated Vite prototype extends CommunIT's established composition and reuses the normal controller and saved API. User choice: start light, switch using the top-right button. Remember the choice within the tab, only on the prototype.

## Direction contract

THESIS: Give evening event browsing a comfortable dark option through one clear appearance button.

OWN-WORLD: Preserve Manrope, cobalt identity, flat chronology and rectangular planes. Use deep navy, cool pale text, brighter blue links and restrained dark mint/blue planes. Keep event posters faithful.

STORY: Open light, switch to dark, browse/filter, read an event or Sources & method, and return without losing context. Theme changes are immediate and preserve focus/scroll.

FIRST VIEWPORT: Keep the current full-viewport introduction. Add a 44px moon/sun button at the far right of the masthead, beside the timezone/source links; on phones the metadata moves beneath the brand/button row. Retain the poster showcase and scroll cue.

FORM: seed: none (pinned), “make a prototype for implementing dark mode. a button on top right”. Code-led extension; no new visual world or comp. Navy supports use in a dim room without altering supplied poster colors.

FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance

Canonical DESIGN.md and its sidecar remain unchanged because this is an unadopted prototype. No new raster assets. Verify light/dark desktop and phone, filters, reading, source navigation, keyboard, forced colors, storage failure, and main isolation.
