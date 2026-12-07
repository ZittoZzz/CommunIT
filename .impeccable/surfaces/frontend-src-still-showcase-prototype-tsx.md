---
version: 1
slug: "frontend-src-still-showcase-prototype-tsx"
primary_target: "frontend/src/still-showcase-prototype.tsx"
related_targets: ["frontend/src/hero-showcase.tsx", "frontend/src/hero-showcase.css", "frontend/prototypes/still-showcase.html"]
---

# Adopted labelled moving event previews

Current status: user adopted this into the main site and removed the spiral guide/button. The prototype entry now imports main; hero-showcase.tsx/css own the shared straight-loop implementation and reviewed proportions. The records below describe the earlier experiment and its decisions, not a separate active design.

Mode: Operate. Separate prototype requested November 29, 2026. Visitors in informal observation did not understand what the sliding images represented. This is a comprehension hypothesis, not a validated age-specific requirement. Preserve the canonical main entry and design system.

## Direction contract

THESIS: Explain what the artwork represents, giving each event a fixed poster/caption relationship.

OWN-WORLD: Existing CommunIT Manrope, cobalt/navy typography, off-white canvas and mint/blue planes; inherit the adopted dark palette.

STORY: Read “Upcoming event previews,” recognize two real saved events and understand that details are in the list below. Native scrolling leads to the existing directory and reading flow.

FIRST VIEWPORT: Existing left-hand introduction, with a labelled sliding pair to the right. Heading and one explanatory sentence precede uncropped posters with individually attached date/location/title/organizer captions. Phones show one compact image/text row per moving pitch; reduced-motion and forced-colors modes stack the first two stationary rows. A quiet Pause/Play control lets visitors hold the moving previews; posters themselves remain noninteractive.

FORM: Local extension of the established opening; seed: none (pinned), user request “make a prototype that addresses this issue.” Signature behavior is a stable poster-to-caption association. Each poster and its caption move continuously along one straight horizontal track, at a constant one-poster pass every 10.5 seconds, with seamless wrap and no tilt, vertical arc, scaling or stop/start dwell. Hover/focus, hidden tabs and offscreen states pause autoplay. Reduced motion and forced colors show a stationary pair. Existing opening, theme and directory motion remain shared. Code-first build, no new raster assets or event claims.

FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance

Validation goal: ask a new visitor what the images are and where they would go to read details, without first explaining the page. No adoption until the user chooses it.

Documentation boundary: this ordinary extension reviews and retains the existing DESIGN.md, full guide and token sidecar. It does not regenerate or promote the prototype into those canonical files. Prototype behavior, verification and comprehension check live in docs/still-showcase-prototype.md.

## Motion refinement

The user requested “spin just like the original” with “just a straight line spin.” Focal moment: a continuous horizontal procession of complete poster/caption figures, one poster pitch per 10.5 seconds. Continuity: all figures stay upright and at the same vertical position and scale, heading fixed, identical cloned run supplies the invisible wrap. Playback feedback: Pause/Play; remove the prior paged controls and nine-second holds. Budget: one compositor-friendly linear track transform; hover/focus, hidden tabs, offscreen and logo preparation pause without resetting phase. Reduced motion/forced colors show two static previews. No canonical change or new raster.


## Golden-ratio preview prototype · November 29, 2026, Asia/Manila

The separate **http://127.0.0.1:5173/prototypes/still-showcase.html** now uses 38.1966% / 61.8034% desktop columns and an approximately golden-ratio headline pair. Phones remain stacked. Temporary **Show golden spiral / Hide golden spiral** reveals a uniformly fitted logarithmic spiral and a dashed line at the actual desktop column boundary. The spiral shrinks by φ per quarter turn; it is a composition reference, not an exact alignment claim. The guide starts hidden, does not shift content or intercept input, and remains available with one preview and in quiet modes. Straight continuous motion at one poster pitch per 10.5 seconds is preserved.

Build, retained straight-motion regression and eight overlay layout/theme/preference checks pass, including keyboard Space/Enter, 44px toggle, no overflow/layout shift and absence from the main entry. Evidence: ignored `data/golden-showcase/` and `.impeccable/review/golden-showcase/`. Independent review caught an opaque annotation covering narrow-phone headlines; removed it and recaptured. The button tooltip explains the guide. Final independent layout review returned **ship** after recapture. Documentation review confirms token continuity; canonical design files and main entry are unchanged. This remains a separate, unadopted prototype with no established comprehension improvement. No backend/database/collection, service, deployment, commit or push changes; Vite 5173 remains running. Prior checkpoints below are historical.

