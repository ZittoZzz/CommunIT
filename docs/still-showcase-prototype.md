# Adopted labelled event previews

November 29, 2026 · Asia/Manila. **Adopted into the main site at http://127.0.0.1:5173/** at the user’s request. The spiral overlay and button are removed. The reviewed layout, labelled straight-moving posters and attached captions are now the default `HeroShowcase` in the normal production build. `hero-showcase.tsx`/`.css` own the implementation; the old prototype entry imports main to avoid a divergent copy.

The original prototype URL remains an alias:

**http://127.0.0.1:5173/prototypes/still-showcase.html**

Use the normal Vite preview and saved-events API. No new server, database, collection or flag is required. Current adoption evidence is under ignored `data/adopted-showcase/` and `.impeccable/review/adopted-showcase/`.

Adoption validation: production build, 44 distinct relevant browser checks across the initial run and targeted rechecks, seven responsive/theme/preference captures, and straight-loop geometry checks pass. Independent finish/motion review returned **ship**. See PROJECT_CONTEXT.md for test-harness corrections and evidence limits. Canonical design documentation now describes the adopted presentation.

The following prototype checkpoints are historical; guide availability and main-entry isolation no longer describe the adopted version.

## Current scroll-cue refinement

The Pause button and hover pause remain removed. Masthead and headline now share the same 1440px maximum container and side padding. The scroll cue is a transparent 13px/600 text row with an 18px arrow: below the desktop previews, between intro copy and previews on phones. It occupies its own grid row instead of a sticky overlay, so it does not cover content. After 48px of native scrolling it fades and moves downward 6px over 180ms ease-out, then hides while reserving layout space. It returns near the top; reduced/forced modes switch immediately. Evidence: `data/subtle-scroll-cue/` and `.impeccable/review/subtle-scroll-cue/`. Earlier large-sticky-cue evidence remains under `data/scroll-cue/`.

## Golden-ratio preview prototype · November 29, 2026, Asia/Manila

The separate **http://127.0.0.1:5173/prototypes/still-showcase.html** now uses 38.1966% / 61.8034% desktop columns and an approximately golden-ratio headline pair. Phones remain stacked. Temporary **Show golden spiral / Hide golden spiral** reveals a uniformly fitted logarithmic spiral and a dashed line at the actual desktop column boundary. The spiral shrinks by φ per quarter turn; it is a composition reference, not an exact alignment claim. The guide starts hidden, does not shift content or intercept input, and remains available with one preview and in quiet modes. Straight continuous motion at one poster pitch per 10.5 seconds is preserved.

Build, retained straight-motion regression and eight overlay layout/theme/preference checks pass, including keyboard Space/Enter, 44px toggle, no overflow/layout shift and absence from the main entry. Evidence: ignored `data/golden-showcase/` and `.impeccable/review/golden-showcase/`. Independent review caught an opaque annotation covering narrow-phone headlines; removed it and recaptured. The button tooltip explains the guide. Final independent layout review returned **ship** after recapture. Documentation review confirms token continuity; canonical design files and main entry are unchanged. This remains a separate, unadopted prototype with no established comprehension improvement. No backend/database/collection, service, deployment, commit or push changes; Vite 5173 remains running. Prior checkpoints below are historical.

## Retained motion design

The user liked the clearer “Upcoming event previews” label but requested the original continuous movement, with a straight path. This supersedes both the stationary version and the paged nine-second-hold version.

- The heading and explanatory sentence stay fixed.
- Up to six distinct saved posters travel continuously right to left, one poster pitch every **10.5 seconds**, matching the original pace.
- Each caption moves with its poster. There is no vertical curve, tilt, scale change, stop/start dwell or paged transition.
- An identical repeated run supplies the invisible loop join; duplicate figures are hidden from assistive technology.
- Pause/Play remains. Previous/Next and the page-range counter are removed.
- Hover/focus, offscreen, hidden-tab and logo-preparation states pause without resetting the phase.
- Reduced motion and forced colors show the first two previews as a stationary pair. A single preview stays static without playback controls; its guide toggle remains.
- Desktop shows a two-poster-wide strip; phones show one complete compact image/text row per pitch. All titles wrap, artwork stays uncropped, and transparent dark posters retain the intrinsic light mat.

Implementation remains in `frontend/src/still-showcase-prototype.tsx`/`.css`, loaded only by `frontend/prototypes/still-showcase.html`. The prototype adds scoped intro layout overrides; the shared optional showcase slot, normal data/controller, canonical intro, logo, appearance and directory remain unchanged. No dependency or raster asset was added. Invalid/failed image URLs are excluded normally.

## Evidence and limits

The earlier straight-loop build, functional/geometry checks and captures are recorded in ignored `data/straight-showcase/` and `.impeccable/review/straight-showcase/`. Geometry sampling checks constant horizontal velocity, zero vertical displacement, unchanged scale and matching original/clone positions across the loop boundary. Real-time checks cover advance, Pause/Play phase continuity, offscreen and hidden-tab pause. Responsive/theme/preference captures cover desktop, supplied screenshot dimensions, 390/320 phones, dark, reduced motion and forced colors.

The standard motion-capture attempts reported “Page did not reach rest before the interaction” in both normal and reduced runs; neither is counted as a successful capture. Controlled samples seek the actual CSS animation at quarter-pitch positions and immediately before/at wrap; reduced-motion captures remain static. These are visual and geometry evidence, not device FPS measurements. Visitor comprehension remains unvalidated.

Historical stationary evidence is under `data/still-showcase/`; historical paged motion evidence is under `data/labelled-showcase-motion/`. Earlier implementations are preserved in `data/straight-showcase/paged-before.*` and `data/labelled-showcase-motion/stationary-before.*`. Earlier checks are not claims of newly rerun behavior.

Independent motion review returned **ship** for the supplied motion/layout evidence with no material fixes. The documentation review confirmed token continuity; phone-mode wording in the local surface brief was corrected. Canonical DESIGN.md, full guide and token sidecar remain intact. Existing public poster URLs retain their source provenance. The local surface brief records this prototype's motion exception.

## Comprehension check

Show the page without explaining it. Ask “What are these images showing?” and “Where would you go to read about one of these events?” Check that the fixed label and attached captions remain understandable while moving, and that Pause gives visitors enough reading time. Adoption remains a separate user decision.
