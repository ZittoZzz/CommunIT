# Adopted as main · December 3, 2026

User approved the entire refined design for main `/`. Main uses `WarmApp refined` with this stylesheet, while comparison links retain their own routes. Canonical brand/footer/Sources home links point to `/`; prototype navigation is absent on main. The production build and 44 browser checks pass, including three hero suspension/quiet-mode/persistence checks (one contact configuration check skipped). Four-width saved-data checks and rendered captures: `.impeccable/review/warm-refined/main-adoption/`, `data/warm-refined/main-adoption.json`. No deployment performed. Earlier prototype-only scope statements below describe historical checkpoints.

# Cobalt refinement prototype · December 3, 2026

Open http://127.0.0.1:5173/prototypes/warm-refined.html with the existing saved-preview setup in RUN_LOCAL.md. The main site and original warm-discovery comparison retain their neutral design.

This implements the supplied critique as a separate working comparison: warm paper with Electric Cobalt actions and the original color logo; a shallow moving poster ribbon in its own row above the headline; a shorter responsive hero with footnote and Pause/Play in normal flow; intrinsically proportioned, fully bordered uncropped artwork; and conditional date guidance and Clear filters. Clear filters shares the result-count row to avoid a search-induced vertical jump.

The code-first refinement extends the established composition. It does not replace root DESIGN.md or `.impeccable/design.json`. Prototype tokens: canvas `#f1f0eb`, surface `#faf9f6`, text `#1e252b`, accent `#2454d3`, hover `#1b41a8`, selection `#e7eefc`. Existing Manrope, borders, wrapping titles, chronology, native collapsible facets and event facts remain.

## Implementation

- Entry: `frontend/prototypes/warm-refined.html` and `frontend/src/warm-refined-entry.tsx`.
- Route-local styles: `frontend/src/warm-refined.css`, gated by `data-warm-refined`.
- Shared WarmApp and WarmHero accept opt-in `refined` props, default false. The poster hook uses a shallow path only for that variant.
- Existing controller, saved API, canonical sharing, reading/Back restoration, one-time typing and card motion are reused. Reduced motion and forced colors retain quiet fallbacks; offscreen and hidden views suspend motion.

## Evidence

Rendered screenshots are under `.impeccable/review/warm-refined/`; five-size geometry and canvas checks are in `data/warm-refined/checks.json`. The first-viewport helper passed visibility and action checks but captured loading/typing states; those images were replaced with Playwright captures after real listings, fonts, poster images and typing settled. Animation was paused for final captures. They are visual/layout evidence, not an FPS measurement.

The live preview uses the already-running isolated `data/backend-recovery-2026-12-03/preview.sqlite3` API on port 5002, with manual collection disabled. No discovery, source/data changes, service changes, deployment, commit or push was performed.

Build the comparison explicitly (the default production build includes the main entry):

```bash
export PATH="$PWD/.tools/node/bin:$PATH"
node --input-type=module - <<'JS'
import {build} from './frontend/node_modules/vite/dist/node/index.js';
await build({root:'frontend',build:{outDir:'../data/warm-refined/build',rollupOptions:{input:'frontend/prototypes/warm-refined.html'}}});
JS
```

Browser regression command:

```bash
COMMUNIT_DESIGN_ROUTE=/prototypes/warm-refined.html PLAYWRIGHT_BASE_URL=http://127.0.0.1:5173 \
npm --prefix frontend run test:e2e -- e2e/warm-discovery.spec.ts e2e/warm-dates.spec.ts e2e/warm-hero-motion.spec.ts e2e/warm-hero-typing.spec.ts e2e/warm-listing-pairs.spec.ts e2e/warm-motion.spec.ts
```

## Verification result

- Production TypeScript/main build and explicit prototype build pass.
- All 43 relevant prototype checks passed across the initial and correction runs: 25 date, hero-motion, typing and listing-pair checks; 13 browsing checks rerun after corrections; five card-motion checks. The initial missing theme attribute was corrected. Clear filters was moved into the result row after the initial spacing regression caught a 56px search-induced jump. The spacing test now measures the actual toolbar/list boundary rather than assuming the date-helper row is always visible.
- Main route: 18 relevant browsing/hero checks passed across the main run and targeted retry. One live reduced-motion assertion timed out in the concurrent run; it passed on an isolated retry without code changes. This is recorded as a timing limitation, not evidence of universally flake-free tests.
- Saved-data geometry checks pass at 1440×900, 1366×768, 1280×640, 390×844 and 320×700: no horizontal overflow, posters above the headline, Browse and motion controls within the first viewport, warm canvas retained. Main retains its original slate token and has no refined route marker.
- Active Impeccable hooks reported no deterministic issues on edited targets.
- Independent finish reviewer: **ship**. All 13 provided captures and scoped source/documentation were reviewed; no material fixes. This establishes the sampled visual scope; static screenshots do not measure animation smoothness. No approved comp or separate quality-bar image was used for this specified code-first refinement.

## Poster padding correction · December 3, 2026

The user’s screenshots identified white bands inside the fixed hero and listing poster frames. The prototype now keeps its reserved layout slots transparent and applies the border directly to each image at its natural proportions, bounded by the existing slot dimensions. Hero, listing and reading artwork remain uncropped; the shared/main styles are unchanged. All 26 loaded hero/list images matched their natural aspect ratios in the saved-data check. Five-size geometry checks and the explicit prototype build passed again; screenshots in the review directory were refreshed.

Fresh independent visual review after the user's screenshot correction returned **ship** for the eight supplied updated captures. The review caught detail-image clipping during the correction; explicit bounded grid tracks fixed it, and both desktop and phone detail captures were rechecked. The final square detail image measures 358×358 within its 360px slot, preserving the 675×675 source. No material fixes remain within this poster-padding scope.

## Subsequent prototype refinements · December 3, 2026

At the user's request, the hero support copy is now exactly “Tech events across Philippines”, the Pause/Play control is omitted in this prototype, and listing cards have no outline. The page canvas fades vertically from the original warm `#f1f0eb` at the top into the cards' near-white `#faf9f6`, over half the viewport height, fixed to the screen while content scrolls. The near-white surface continues through the listings; forced colors omits the gradient. Desktop/phone browser checks confirmed the gradient and no horizontal overflow. The canonical main retains its prior copy, motion control, card borders and canvas.


## Compact glass navigation · December 3, 2026

The user requested a shorter, pinned transparent navigation bar. Prototype board/reading and Sources headers now use a 56px sticky bar, 24px mark, 20px brand and compact navigation text, with 44px interaction targets. The header has a fully transparent background with 18px backdrop blur on scrolling content. The user removed the initial near-white tint because it formed a visible color band against the gradient. Unsupported blur, reduced transparency and forced colors use an opaque fallback. Scroll offsets keep Browse, detail and source targets below the bar; the skip link stays above it. Desktop/390px/320px checks confirmed sticky position, height, no horizontal overflow and visible navigation targets. Explicit prototype build passes.

## Hero boundary and upcoming heading · December 3, 2026

The prototype listing heading is now “Upcoming events”. Its hero occupies at least the viewport height minus the 56px pinned header, with its content centered in natural grid rows, so the listing heading no longer peeks into the first screen. Four viewport checks (1366×620, 1366×768, 390×844, 320×700) confirm the listing heading starts below the fold and Browse lands at 72px beneath the header. The user subsequently approved trying a wider poster arc framing the headline; see the update below.


## Side-framing poster arc · December 3, 2026

The user approved widening the existing arc to use the hero’s empty sides. At 1000px and wider, the decorative ribbon spans the hero width, posters grow to 112px (78px on short laptops), and outer posters dip beside the headline. The moving path measures the copy and poster width on resize; posters descend only after clearing the text corridor. Smaller layouts retain the compact overhead ribbon. The existing 52-second circuit, edge fades, hidden/offscreen suspension, image proportions, static reduced-motion fallback and full-viewport hero remain. Main’s path is unchanged. Evidence: `.impeccable/review/warm-refined/side-arc/` and `data/warm-refined/side-arc-checks.json`; main and explicit prototype builds pass.

The actual moving path was sampled every 250ms across 53 seconds with Playwright's clock at 1366px and 1024px: 212 samples per width, zero intersections with the copy rectangle. Existing offscreen/hidden and live reduced/forced-color checks pass. The older phone motion test still expects the Pause button that the user explicitly removed earlier, so that assertion does not describe this prototype and was not represented as a pass. No production data or services were changed.
# Compact cards follow-up

The requested smaller listings use 16px titles, 12px desktop padding, 80 × 96px reserved poster slots, and reduced time/title/organizer gaps. Phones retain 16px titles and 13px metadata with 10px padding and 64 × 80px slots (56 × 72px at 360px and below). Titles and facts wrap without truncation; date grouping, ordering, click targets and reading behavior are unchanged.

Saved-data browser geometry passes at 1366, 1024, 390 and 320px without page/card horizontal overflow. Desktop first-card height is 147px; cards grow for wrapped content. Desktop and 320px renders visually inspected; layout detector reports no findings. Evidence: `.impeccable/review/warm-refined/compact-cards/` and `data/warm-refined/compact-cards.json`. CSS-only comparison change; no canonical style or data changes.


## First-visit typing correction

The shared hook now advances one scheduled step per callback instead of catching up to wall-clock time, preserving letters when the browser is busy. First render begins at the saved typing position, avoiding a flash of the finished headline. No loading buffer added. Eight relevant typing/pause/quiet-mode/return checks and the production build pass. Controlled-clock sequence captures are in `.impeccable/review/warm-refined/typing-fix/`; the standard motion helper missed JavaScript timer progression, so its zero duration is not typing-performance evidence. This fixes skipping, without claiming universal FPS smoothness.
