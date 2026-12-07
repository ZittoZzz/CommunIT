# Luma-reference comparisons

Two local, code-first prototypes requested November 29, 2026. Neither is adopted as the main design.

- [Luma reference](http://127.0.0.1:5173/prototypes/luma-reference.html): neutral introduction, narrow date rail, bordered event rows and square right-hand posters.
- [CommunIT remix](http://127.0.0.1:5173/prototypes/luma-communit.html): the mint/blue introduction, cobalt date headings and two-column poster/copy pairs on desktop; one column on phones.

Both keep the full-screen introduction, logo opening, supported event content, Sources page, appearance switch, filters, Upcoming/Past, detail reading, sharing, contact and native Back behavior. The top comparison navigation switches prototype documents; it is development-only UI. Brand home and shared event permalinks still lead to the canonical root site.

## Implementation and boundary

`frontend/src/luma-prototypes.tsx` mounts the existing `App` with `AppearanceBoard`. The two HTML entries import the same module; their path selects the wrapper class. `luma-prototypes.css` applies only within that wrapper. The canonical `main.tsx`, components, CSS and Vite configuration are unchanged. Normal production builds do not include these HTML entries.

Use the existing local Vite server and saved-events API from RUN_LOCAL.md. At verification, 5173 proxies to 5002, explicitly using `data/search-motion/local-preview.sqlite3`. No collection, database edit, source change, service change or deployment belongs to this prototype task.

## Local visual rules

Root DESIGN.md and `.impeccable/design.json` remain the main site's system. These comparison-specific rules are an exception local to these entries, not a proposed canonical replacement.

| Role | Luma reference | CommunIT remix |
| --- | --- | --- |
| Canvas | `#f8f9fb` | `#edf2f8` |
| Main ink | `#20252d` | existing navy `#0e2c5a` |
| Accent | existing cobalt `#2457d6` | existing cobalt `#2457d6` |
| Surface / divider | `#fff` / `#dce2e9` | flat canvas / `#cedaea` |
| Width | 1080px including 32px gutters | inherited 1400px directory |
| Rows | 140px date column; 136px right poster | two columns; 160×180px left posters |
| Font | existing self-hosted Manrope | existing self-hosted Manrope |
| Mobile | single chronological stack, right poster | single chronological stack, left poster |

Both reuse the navy night palette, existing reduced-motion behavior and system colors in forced-colors mode. Titles and metadata wrap fully. The comparison links and event targets retain 44px minimum height. No new imagery, icons, fonts or dependencies were fetched into the implementation. Event artwork remains sourced from existing saved event records; fallback geometry is inherited.

## Reference and validation

Observed [Luma Discover](https://luma.com/discover), [Tech](https://luma.com/tech) and [Manila](https://luma.com/manila). The reference informed the restrained canvas, chronological rail and poster placement; Luma's imagery, subscriber metrics, subscriptions and accounts were not added.

Reference captures: `.impeccable/reference/luma-tech/`, `.impeccable/reference/luma-manila/`. Final visual evidence: `.impeccable/review/luma-prototypes/`. Initial `shot`/`first-viewport` captures caught the logo sequence and are not evidence of the settled introduction; Playwright captures wait for the welcome to finish or establish its existing session flag, and the final desktop hero captures wait for actual artwork decoding.

TypeScript and canonical Vite build passed. A separate two-entry Vite build passed under `data/luma-prototypes/prototype-build/`. Six Chromium checks (both variants at 1440, 390 and 320px) passed: intro, listing, filter panels, empty search, clear, section tabs, event reading, Back focus/scroll, dark appearance, no horizontal overflow or runtime exceptions. Sources/Back and forced-colors checks also passed. Records and scripts: `data/luma-prototypes/`. Static Impeccable detector: no findings in the new TSX/CSS. These are prototype checks, not a full backend/browser regression suite.

Independent visual review: **ship as local comparison prototypes**. The reviewer inspected all 18 requested settled captures plus desktop filters, narrow-phone detail and Sources views, and found no material regressions. Nonblocking observation: the remix crops square posters more in its portrait thumbnail slots; complete artwork remains available in the reading view. This verdict does not adopt either version as the main design.
