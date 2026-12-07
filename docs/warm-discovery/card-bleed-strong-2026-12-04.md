# Prominent card colors with a white edge · December 4, 2026

The user requested roughly 80% prominent artwork color, retaining white only at
the edge. Main/no-filters rows now hold their strong sampled palette through 80%
of desktop/tablet width and fade over the final 20% to original paper white. At
600px and below, a 24px fade preserves a useful text column. This supersedes the
pale wash behind all copy in the earlier card-bleed report.

## Implementation

`event-card-palette.ts` selects light text for dark palettes and dark text for
light ones. The full strong-color ramp is checked for at least 7:1 primary and
4.7:1 secondary contrast. Color and foreground update in one state change.
Fallback state explicitly resets all foreground/background tokens, and a version
check rejects obsolete hot-reload state. The user's screenshot showed white text
on the earlier pale treatment; its precise in-tab cause was not reproduced in a
fresh browser, but obsolete palette state cannot now survive a palette revision.

`no-filters.css` uses `--card-edge-width` for both the fade and right padding.
Copy ends 8px before the white transition, including wrapped titles and metadata.
The artwork-side blurred image remains clipped before copy. External row width,
poster sizes/proportions, typography, chronology, native button, hover shift/tilt,
focus and Back behavior remain. Cards grow naturally when text wraps. Selection
and forced colors retain readable combinations. CORS-denied pixel sampling keeps
the original image and a pale fallback; missing/unsafe/failed posters use the
existing painting. No new assets, dependencies or persistent storage.

## Verification

- Isolated TypeScript/Vite build passed (`build.log`), without changing installed
  `frontend/dist`.
- All 10 targeted browser checks passed (`tests.log`): four production-asset/detail
  checks and six palette/fallback/interaction checks. The palette checks cover
  1440/820/390/320px, contrast over 65 points, all text roles, exact edge width,
  text ending before the fade, clipped decoration and no horizontal overflow.
- Hover, keyboard reading/Back, reduced motion, forced colors and denied/broken/
  missing images passed in that same run.
- Live saved-data screenshots at 1440/820/390/320px have no overflow or page errors
  (`live.json`). Settled captures: `.impeccable/review/card-bleed/strong/{width}.png`.
  Measured actual poster contrast: `live-contrast.json`.
- Visual review: strong navy, pink and green dominate their rows, with a white
  right edge and readable adaptive text. No text extends into the pale fade.

The first compile caught a nullable-state guard, corrected before the successful
build and browser run. AGENTS, PROJECT_CONTEXT, DESIGN and the main surface brief
record the final behavior. The existing design sidecar drift was not regenerated.
No backend/service/database/collection changes, remote deployment, commit or push.
