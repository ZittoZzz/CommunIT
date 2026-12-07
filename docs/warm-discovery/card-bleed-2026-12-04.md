# Event-card artwork bleed · December 4, 2026

The main/no-filters listing cards extend each loaded poster's colors from the left
into the original paper white (`#faf9f6`) at the right edge. This follows the user's
clarification after the initial full-color treatment. The final captures are
`white-right-*.png`; earlier `after/1440.png`, `390.png` and `320.png` show the
superseded full-color treatment.

## Rendering and contrast

`frontend/src/event-card-palette.ts` samples a 32×32 canvas after the existing cover
image loads. Dominant color and upper/lower averages create the artwork-side
colors. By the copy's left edge, the gradient is an opaque pale wash, fading to
paper across the rest of the row. The wash-to-paper ramp is checked at 33 points
for at least 7:1 primary and 4.7:1 secondary contrast. Dark primary text and
palette-tinted secondary type change together; color changes are immediate while
existing hover transforms retain their timing.

`explore-board.tsx` applies the hook only to summary-only cards. `no-filters.css`
keeps stronger color and a clipped, masked, blurred poster copy before the text.
The 194/138/118px copy-start positions match current poster width, card padding
and gaps. The bleed ends 4px before those positions. Preserve that relationship
if the card geometry changes. Artwork remains decorative, with the existing
single button, native focus/navigation and unchanged image proportions.

The original image never receives a new CORS setting. An anonymous, no-referrer
sampling image is used for external artwork, with a five-second limit and an
80-entry memory cache. Failed pixel access preserves the displayed artwork and
uses a 14%-opacity pale wash fading to paper; fixed darker text remains readable.
Missing/unsafe/failed poster URLs use the existing painting and sample its colors.
Late sampling results are discarded after source changes, image failure or
unmount. Nothing is persisted to storage or sent to a service.

Hover underlines the title; it does not switch to cobalt on the gradient. Keyboard
focus retains its cobalt outer outline and adds a dark inner edge. Selection uses
paper on dark ink. Forced colors removes gradients/spill and uses Canvas,
CanvasText, LinkText and Highlight. Reduced motion and touch retain the existing
static behavior. Learning cards, event details and hero artwork remain unchanged.

## Verification

- Isolated TypeScript/Vite production build passed in
  `data/card-bleed-2026-12-04/build/`; installed `frontend/dist` was not touched.
- 26 targeted browser checks passed across the final two runs: four asset/detail
  checks, four new palette/fallback/interaction checks, nine learning checks and
  nine calendar/navigation checks. The combined run was terminated with exit 143
  after 24 passes and no assertion failures; the remaining two navigation checks
  passed separately. Logs: `verified-tests-part1.log`, `verified-tests-part2.log`.
- The initial suite exposed two test-fixture errors: Playwright supplies CORS when
  omitted, so the denial fixture now explicitly returns a mismatched origin;
  the preserved tilt attribute is `true`, not empty. Those tests pass in the final
  run. No application failure was hidden by those corrections.
- Live saved-data views at 1440, 820, 390 and 320px have no horizontal overflow or
  browser page errors. Screenshots:
  `.impeccable/review/card-bleed/after/white-right-*.png`.
- Actual Buildathon, ConnectHER and CloudDex ramps have minimum primary ratios
  of 10.51, 12.22 and 14.31, and secondary ratios of 6.61, 7.35 and 8.15. Evidence:
  `white-right-live.json`, `live-contrast.json`.
- Visual review: the colors connect to their poster, reach paper white at the
  right, and preserve readable text and the existing layout at all four sizes.
  Independent logic review found no remaining contrast defect in the final
  composition, provided the clip/copy geometry remains aligned.

Impeccable's initial URL captures happened before saved events had rendered;
settled Playwright captures are the visual evidence for the actual cards.
The design hook reported no deterministic CSS issues. Its existing stale
DESIGN.md/design.json notice remains outside this refinement; no unrelated
sidecar regeneration was performed.

No new assets/dependencies, backend restart, collection, database/service change,
remote deployment, commit or push. Project handoff and current design rules updated.
