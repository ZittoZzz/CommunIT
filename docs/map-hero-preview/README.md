> **Archived November 28, 2026.** The user retired this experiment after unfavorable feedback. Source, backgrounds and checks are preserved in the [dated archive](../../archive/design-experiments/2026-11-28/README.md). Main 5173 keeps the adopted hero; old flags cannot reopen this preview. The narrative and commands below are historical provenance, not current startup instructions. See the [cleanup reminder](../design-cleanup.md).

# CommunIT map-hero preview

Local experiment prepared November 28, 2026 (Asia/Manila). The user requested a Philippine map on the left working with the event-artwork showcase, and confirmed automatic location spotlighting. Open **http://127.0.0.1:5177** while its preview process is running. Main **5173** and production retain the adopted introduction.

## Composition and behavior

The large Philippine land silhouette sits left of the headline and saved event posters. The featured poster drives an approximate area spotlight and connecting line as the shared showcase advances; the user requested a faster preview, now **8 seconds between poster centers**. Main retains its 10.5-second default. Phones place the headline above a compact map and poster pair, with the event caption below. Short desktop windows reduce map/artwork height and surrounding spacing so the area label, full event caption and scroll cue fit; enlarged text can still grow naturally. Native scrolling leads into the same directory, Filters and reading view. Map, posters, captions and scroll invitation have no click controls.

The default preview uses self-hosted Manrope, CommunIT's mark, navy/cobalt and quiet off-white/mint surfaces. It is a code-led extension of the current visual system, with no comp, new font or component library. Image generation was available but unnecessary: the map uses geographic paths and posters use actual saved event artwork. Root [DESIGN.md](../../DESIGN.md) and [.impeccable/design.json](../../.impeccable/design.json) remain the canonical system; this preview is not an adoption decision.

The shared showcase supplies the dominant event through an optional callback. Single-poster and reduced-motion states stay static. Offscreen, hidden-tab and event-reading states pause showcase work. Failed or missing artwork drops out; an empty set preserves the map, headline, native scroll cue and usable directory. The map SVG is decorative and hidden from assistive technology; the area name and uncertainty note remain text. Forced colors removes the decorative backdrop/tint and keeps the land outline and spotlight distinguishable.

## Temporary background comparison

At the user's request, **Backgrounds** in the top-right masthead opens a temporary comparison panel. Phones show the icon with the same accessible name. The choices are:

| Background | `heroBg` value |
| --- | --- |
| Mint planes (current default) | `mint` |
| Coastal light | `cloud` |
| Atlas grid | `atlas` |
| Atlas curves | `atlas-soft` |
| Coastal flow | `flow` |
| Warm paper | `sand` |
| Midnight | `night` |
| Plain canvas | `plain` |

Atlas curves keeps the Atlas palette and adds faint, broad, static cartographic curves behind the map that fade before the copy. It is a separate option; the original Atlas grid and all other backgrounds remain available.

Coastal flow connects the map and artwork with a continuous pale-blue curved field and faint sweeping contours. The decoration stays static, keeps the copy area clear and moves below the copy on phones. Both Atlas variants and all other backgrounds remain available.

Selecting a background closes the panel and returns focus to Backgrounds. Escape also closes and returns focus; outside pointer or focus dismisses it. Buttons retain native Tab and Enter/Space behavior, with arrow keys and Home/End for moving among choices. The selected choice has a checkmark and `aria-pressed` state.

The URL records the choice, for example **http://127.0.0.1:5177/?heroBg=atlas**. `replaceState` preserves existing query parameters, the hash and history state without adding a navigation entry. Reload retains a valid choice; missing or invalid values use Mint planes. Changing backgrounds preserves the eight-second showcase phase, and the map, posters and captions remain noninteractive. This selector exists only in the development map preview. No background has been adopted for main or production; canonical DESIGN.md and its sidecar are unchanged.

## Data and geography

The preview reads the existing board response and cache through `App` and `IntroBoard`. It makes no second event request, collector call, map-service request or geocoding request. Its small showcase favors distinct supported areas and an online event; this only changes the decorative selection, not directory order or filtering.

Area matching uses the shared saved-location display helper for in-person/hybrid events. The current lookup covers Metro Manila, Batangas, Cebu/Central Visayas, Iloilo/Western Visayas, Davao, Caraga and Cagayan de Oro. Anchors represent approximate areas, never exact event venues. The caption explicitly says **Area spotlight · not an exact venue**. Titles, organizer names and descriptions do not establish a location for the map. Unsupported or unconfirmed locations show **Location to confirm** with no invented pin. Online events show **Online** and a globe off the land, including online events grouped under PH by their saved timezone; they receive no Philippine area pin. This is a bounded display lookup, not complete geographic coverage.

The local map derives from Natural Earth's public-domain country geometry and retains its 97 source island polygons. It is a generalized land silhouette, not navigation or a statement of maritime boundaries. See [map-source.md](map-source.md) for versioned sources, hashes, conversion, projection and area-anchor provenance.

## Implementation

| Path | Responsibility |
| --- | --- |
| `frontend/src/map-hero-preview.tsx` / `.css` | Map/poster composition and responsive presentation |
| `frontend/src/map-background-picker.tsx` | Temporary background choices, keyboard behavior and URL selection |
| `frontend/src/map-backgrounds.css` | Preview-only backgrounds, matching foreground colors and picker styles |
| `frontend/src/map-event-location.ts` | Evidence-preserving area lookup and decorative poster selection |
| `frontend/src/ph-map-geometry.ts` | Local land paths and shared coordinate projection |
| `frontend/src/hero-showcase.tsx` | Optional featured-event callback and pass duration; default motion remains unchanged |
| `frontend/src/intro-board.tsx` | Optional opening slot; default introduction remains intact |
| `frontend/src/main.tsx` | Development-only `VITE_MAP_HERO_PREVIEW=1` import guard |
| `frontend/e2e/map-hero-preview.spec.ts` | Opt-in browser checks |
| `frontend/e2e/map-backgrounds.spec.ts` | Opt-in background comparison checks |

## Run, stop and check

Follow [RUN_LOCAL.md](../../RUN_LOCAL.md#optional-map-hero-experiment--port-5177) from the repository root. Reuse the already running isolated preview API on **5001**. If it is absent, prepare and start the explicit preview database using that guide first; do not launch a backend against the main database or collect events for a visual check.

```bash
PATH="$PWD/.tools/node/bin:$PATH" \
VITE_MAP_HERO_PREVIEW=1 VITE_API_TARGET=http://127.0.0.1:5001 \
npm --prefix frontend run dev -- --port 5177 --strictPort
```

The flag requires development mode. Stop a foreground preview with Ctrl+C in its terminal. For the detached preview, inspect `data/map-hero-preview/vite.pid`, the current command line and the process serving 5177 before stopping that specific process; saved PIDs are not authority to stop an unrelated process. No separate map backend or database is needed.

```bash
PATH="$PWD/.tools/node/bin:$PATH" \
TEST_MAP_HERO_PREVIEW=1 PLAYWRIGHT_BASE_URL=http://127.0.0.1:5177 \
npm --prefix frontend run test:e2e -- e2e/map-hero-preview.spec.ts e2e/map-backgrounds.spec.ts
```

These checks skip unless `TEST_MAP_HERO_PREVIEW=1` is set. Keep the existing main intro/showcase checks pointed at **5173**. Build verification uses the normal production command and an ignored or disposable output directory; the map preview must be absent from that bundle even if the preview flag is supplied.

## Evidence and limits

The design-documentation review checked PRODUCT.md, DESIGN.md, its sidecar, the [map surface brief](../../archive/design-experiments/2026-11-28/.impeccable/surfaces/frontend-src-map-hero-preview-tsx.md), current hero/showcase/preview code and the map provenance. Existing drift remains recorded rather than repaired: PRODUCT.md still names the former tagline, while DESIGN.md retains unused `intro-action` tokens despite its current no-CTA guidance. Neither changes this experiment's copy or canonical design authority.

Verification results and capture paths are recorded in the current [PROJECT_CONTEXT.md](../../PROJECT_CONTEXT.md) checkpoint. The local preview has not been published or adopted as the main app.
