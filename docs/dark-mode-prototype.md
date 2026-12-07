# Light/dark appearance — adopted on main

November 28, 2026 · Asia/Manila

The user approved applying the dark-mode prototype to the main app, with a subtler button and a smooth animated change. Open **http://127.0.0.1:5173/** using the existing isolated Vite/API setup in [RUN_LOCAL.md](../RUN_LOCAL.md). The normal production build includes this appearance. `/prototypes/dark-mode.html` is now a Vite alias to the main entry; the old prototype TSX/CSS have been removed. The external site has not been published by this task.

## Current behavior

A fresh tab starts light, including when the operating system prefers dark. The transparent 44×44px button contains an 18px moon/sun glyph and uses **Switch to dark mode** / **Switch to light mode** as its accessible name and native title. It stays at the top right of the intro, event reading and Sources & method in normal flow. Phone source/time metadata remains stacked below the brand/control row. Focus stays on the button and a polite status announces the chosen appearance.

`sessionStorage` key `communit:theme` remembers the choice within the tab. The shared bootstrap restores it before the app module loads, without an entrance animation; blocked storage leaves switching usable. `communit:prototype:theme` belongs only to the historical prototype.

The adopted dark palette uses navy surfaces, light text, blue accents and dark mint/blue intro planes. Original event posters retain their colors on light backing, including transparent artwork. The directory, filters, event/source reading, native scrolling, Back/history restoration and saved data semantics remain shared.

The native View Transition reveals the new palette in a circle from the pressed button to the farthest viewport corner over **620ms cubic-bezier(.4,0,.2,1)**. The glyph fades for **260ms** and rotates/scales for **380ms**. Posters keep moving continuously through the reveal in a separate live artwork layer; captions recolor with the page. Theme changes do not pause or reset the showcase. Its reading/offscreen/hidden-tab pauses and static reduced-motion state remain. Browsers without View Transitions use a **420ms** color fade. Rapid toggles honor the final input. Reduced motion, forced colors and hidden tabs switch immediately; forced colors keeps the system-color fallback.

## Implementation boundary

- `frontend/src/main.tsx` mounts `AppearanceBoard`, which renders the same SourceSharingBoard/IntroBoard and shared controller.
- `frontend/src/appearance.tsx` and `.css` own the theme control, lifecycle, motion and palette. Theme state lives in a provider around stable board children; only the context-consuming controls and announcement rerender for a theme-only update. All mounted board/reading/source controls share the same state.
- `frontend/public/appearance-init.js` runs before the app module in the main index and all three Vite HTML aliases.
- IntroBoard and SourceSharingBoard retain optional appearance slots without a theme-change pause prop. HeroShowcase remains unchanged, with its reading pause. During the native reveal, `appearance.css` assigns `.intro-artwork` to `showcase-artwork`, hides its old snapshot and keeps its live new view above the root without crossfade or geometry animation.
- `frontend/e2e/appearance.spec.ts` covers the main behavior. Compact/full DESIGN, the sidecar and current surface briefs record the adopted rules.

The existing **5173 → 5002** processes were verified and reused. API 5002 uses `data/event-retention-2026-11-28/preview.sqlite3` with manual collection disabled. No restart, database preparation, collection, backend edit, external deployment, commit or push was performed for this adoption.

## Showcase continuity correction

The user reported that the deliberate pause was visible during theme changes. The separate live artwork transition group replaces that pause without changing the 620ms palette reveal, artwork phase or main showcase implementation. **New verification:** the normal production build and all **23 appearance/showcase checks** passed. Four rendered-pixel regressions cover both directions at 1365×600 and 390×844 while the root reveal is held at 200ms, including caption handoff. Populated reduced-motion evidence remains static with zero animations. Independent motion review returned **ship** for the supplied normal desktop/phone continuity evidence and 1000×760 reduced light-to-dark capture. The helper’s unloaded reduced capture is superseded for artwork checks by `data/showcase-theme-continuity/reduced-root/`. Evidence and exact limits are recorded in `.impeccable/review/showcase-theme-continuity/fresh-review.md` and the latest PROJECT_CONTEXT checkpoint. Evidence: ignored `data/showcase-theme-continuity/` and `.impeccable/review/showcase-theme-continuity/{dark,light,reduced}/`. The earlier adoption checks below apply to the superseded pause behavior.

## Historical adoption verification — before the continuity correction

The normal TypeScript/Vite production build passed with 63 modules. All **16 distinct appearance checks passed** across the initial 15/16 run and a corrected 1/1 fallback-test rerun; its first failure sampled after the 500ms cleanup marker, so only the test timing changed. Four motion checks passed again against the latest source. **32 existing intro/source/share regressions** and **three existing showcase checks** also passed.

Static captures cover 1440/390/320px with five states at each width, without console errors or horizontal overflow. Native motion captures cover both reveal directions at 620ms. The built production assets passed smoke checks on existing isolated Flask 5002: bootstrap JavaScript response, fresh light appearance with a dark OS preference, toggle/theme metadata/storage, dark reload and Sources/Back continuity, without console or page errors. Evidence: `data/dark-mode-adoption/production-smoke.json`.

Compact/full token frontmatter matches, existing tokens/rules/component examples are preserved, component references resolve and schema-version-2 sidecar metadata validates. `git diff --check` passed. Protected controller, showcase, Explore, intro CSS, contact, Vite, backend and source-configuration paths match their baseline. The populated reduced-motion recapture has zero animations/findings and identical post-switch frames. Independent visual/motion review returned **ship**, with no material fixes, for the supplied 1000×760 motion sequence and 1440/390/320px static captures. The earlier incomplete reduced-motion capture is superseded by `.impeccable/review/appearance-motion/reduced-settled/`; the final review is `.impeccable/review/appearance-adoption/fresh-review.md`. No physical-device performance, screen-reader audio, other-browser engine or backend/full-suite checks were run. Earlier prototype results below do not establish verification of the adopted entry or new animation.

Initial adoption evidence paths: ignored `data/dark-mode-adoption/`, `.impeccable/review/appearance-motion/` and `.impeccable/review/appearance-adoption/`. See the newest [PROJECT_CONTEXT.md](../PROJECT_CONTEXT.md) checkpoint for current completed checks and limits.

## Historical prototype verification — before adoption

- **Nine focused Chromium checks passed**, covering 1440/1024/390/320px toggles, keyboard focus, theme reload persistence, main-page isolation, filters/reading/source history, direct event reading, blocked storage, forced colors and empty/error states.
- **23 existing intro/source regression checks passed.**
- TypeScript/Vite production build passed into ignored `data/dark-mode-prototype/build/`; production asset isolation and protected source/design/configuration hashes passed.
- Populated 1440/390/320px captures were inspected with no page errors or horizontal overflow. Eighteen sampled text contrasts passed, with a minimum of **6.16:1**; this is a sampled check, not an exhaustive accessibility audit.
- `git diff --check` passed. Impeccable's hook reported no deterministic findings. Its pre-existing advisory that DESIGN.md is newer than the sidecar was preserved.

The initial empty-state test expected the wrong existing wording; correcting the expectation required no production fix. The first visual review identified transparent-poster legibility and a reading toolbar above the viewport. Prototype-only light mats and scroll margin address those findings. Independent finish review returned **ship as an isolated, unadopted prototype** after reviewing the 15 required viewport captures and supporting code/evidence; no material visual fixes or recaptures were required. Report: `data/dark-mode-prototype/finish-review.md`.

Evidence is under ignored `data/dark-mode-prototype/` and `.impeccable/review/dark-mode-prototype/`. These results cover Chromium and emulated viewports; no physical-device, screen-reader audio or backend/full-suite verification was run for this frontend preview.
