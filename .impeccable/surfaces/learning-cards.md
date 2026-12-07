---
version: 1
slug: learning-cards
primary_target: frontend/src/learning-cards-entry.tsx
related_targets: [frontend/prototypes/learning-cards.html, frontend/src/learning-cards.css, frontend/src/learning-program-card.tsx, frontend/src/global-opportunities.tsx, frontend/src/warm-discovery.tsx]
---

# Learning & certification cards

## December 4 compact previews and program reading pages

The user now requests the existing painted fallback for missing/broken artwork,
and compact clickable cards that open a dedicated detail page. This supersedes
the inline eligibility disclosure, availability, official action and checked date
described below. Previews retain the 128px image, title, publisher/benefit label
and benefit introduction; the full details and official link move to reading.
All preview cards now share the tallest card's natural height through equal grid
rows, including on phones; retain complete wrapping, with no line clamping or
fixed total height. Preserve the 128px artwork headers and equal column widths.

Direction: extend the existing paper/Manrope/cobalt world. Each full-card native
link opens `/?view=program&program=<id>`. The reading page shares the masthead and
Back behavior, with artwork beside a clear title, benefit, eligibility, costs,
availability; narrow screens stack naturally.
The official action and checked date sit directly below the artwork. Back,
artwork/action and footer use the same 1240px container and 40/24/16px responsive
gutters as the navbar logo; do not restore the narrower 1120px reading container.
Preserve all verified copy, expiry rules and decorative/forced-colors artwork behavior. Back,
history and Escape restore the clicked card and scroll; direct links have a
Courses fallback. No new claims, data collection or deployment. Code-led local
extension; no new visual-world or image-generation work.

Independent finish review: ship, with no material findings across 320–1440px.
Report: `.impeccable/review/learning-details/review.md`.

December 4 navigation correction supersedes the prototype-local navigation described below: its logo and all navbar links now use the main-site destinations from `navigation.ts`, including `/#events` and `/#courses`. The comparison remains directly accessible; navigating from it loads the actual main entry.

Mode: Read / Operate. Separate prototype requested and then explicitly adopted into main December 4, 2026. Main uses the same cards with root links and no prototype footer. Route: `/prototypes/learning-cards.html#global-opportunities`.

Help visitors compare saved learning benefits, understand their restrictions and reach the official terms. Preserve the incumbent paper/Manrope/cobalt system and event-list column alignment. The user’s follow-up requests images and clearer card separation, superseding the initial borderless/text-only prototype direction. Use two equal outlined cards when space permits and one on narrow views; a third card retains its column width. Reserve the desktop calendar's 252px plus 108px gap, then use full content width below 1100px. Two columns apply at ≥1212px and 820–1099px. Card titles are 16px, supporting copy 13px, body padding 16px and corners 12px. Separate cards with a full 1px `--discovery-control-line` outline and grid gaps of 20px vertically / 16px horizontally. Each has a 128px official-image header: ISC2 CC badge on pale green, TESDA logo on white or Ignite artwork.

Keep title, publisher/eligibility status, benefit, availability, disclosure, official action and checked date together in each card. Move TESDA's long catalogue verbatim into its native disclosure, retaining the first sentence above it. Preserve existing-holder restrictions, digital-registration requirements, uncertain cutoff wording and separate costs. Do not introduce event dates, calendar entries, invented artwork or new program claims.

December 4 follow-up: the user requested motion consistent with event cards. Share their 600ms first-view fade and mouse-only tilt bounded to 2.5 degrees, with the same 220ms ease-out return. Keep the wrapper stationary, reveal immediately on keyboard focus and retain once-per-program state across navigation. Reduced motion and forced colors are static; touch never tilts. Event and program reveal identities remain separate. Evidence: `.impeccable/review/courses-motion/`.

Retain 44px disclosure and 48px official-action targets, visible cobalt focus, system colors and visible outlines with decorative artwork hidden in forced colors and static reduced-motion feedback. Keep current validation, loading/error/empty states and expiry gates. Home/section/Sources navigation stays on the prototype route; the labeled current-site footer is the deliberate exit. Main now selects the shared learning-card renderer; all backend/service/data choices remain unchanged.

Official images are self-hosted in `frontend/public/prototypes/learning-cards/`; `provenance.json` records their source URLs and embedded metadata retains origin. The scan found three raster assets and no missing provenance. TESDA's public agency page supplied its logo after the Online site returned 403; no access restriction was bypassed. Image retrieval does not refresh program verification or change benefit claims.

Evidence and validation: [prototype record](../../docs/learning-cards-prototype.md). Historical image-prototype captures are `.impeccable/review/learning-cards-images/desktop.png` (1440 × 1200), `mobile.png` (390 × 844) and `narrow.png` (320 × 844). The build and checks at 1440, 1184, 390 and 320px passed: three loaded images, solid outlines, keyboard disclosures and no horizontal overflow. Forced colors retained content/actions while hiding artwork; main retained its original rows without added images. No runtime errors were observed, and final captures were visually inspected. Earlier `.impeccable/review/learning-cards/` captures and reported 13 browser checks document the historical text-only version. Preexisting PRODUCT.md copy/filter drift remains recorded without repair. Canonical DESIGN.md and its sidecar remain authoritative for the shared world.

Main adoption uses `WarmApp refined noFilters learningCards`, `data-learning-cards` and the existing stylesheet after `no-filters.css`. Shared official assets stay at their original static paths; no new asset fetch or verification refresh. Main evidence is `.impeccable/review/learning-cards-main/{desktop,mobile,narrow}.png`; the production build and all 20 global-opportunities/calendar/brand-loading tests passed. All three built images match approved assets byte-for-byte; main captures at 1440, 390 and 320px match the approved prototype. Live main navigation, image loading, keyboard disclosures and overflow checks at 1440, 390 and 320px passed, along with forced colors and runtime checks.
