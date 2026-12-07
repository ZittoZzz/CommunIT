# Luma discovery prototype

Open **http://127.0.0.1:5173/prototypes/luma-discovery.html** on the existing development server. This fourth comparison uses Luma as a reference with full design control. It is not the adopted production design.

The short introduction opens directly onto discovery, without the logo sequence. Warm neutral surfaces, dated timeline entries, right-hand uncropped posters and an interest sidebar echo Luma's browsing structure while preserving CommunIT's cobalt identity and saved event content. Phones use one column and the existing interest filter instead of the sidebar. The reading page places the artwork beside the title, schedule and facts on desktop, stacking them on phones. Prototype comparison links are in the footer.

References: [Luma Manila](https://luma.com/manila) and [Discover](https://luma.com/discover). Local reference captures are under `.impeccable/reference/luma-manila/` and `luma-tech/`. No Luma brand, scenic image, event fixture, subscription, account feature or attendance claim was copied.

## Implementation boundary

- New entry: `frontend/prototypes/luma-discovery.html`.
- New presentation: `frontend/src/luma-discovery.tsx` and wrapper-scoped CSS.
- Existing App, AppearanceBoard, SourceSharingBoard, ExploreBoard, event paper, filters and controller supply data and behavior. This version uses the optional presentation/filter defaults introduced by the earlier Director's cut; it adds no shared-component changes.
- Sidebar buttons update the same interest value as the shared filter. Counts, search, attendance and Upcoming/Past continue to combine normally.
- Main entry, earlier prototypes, canonical DESIGN and sidecar remain intact. No collection, database edits, deployment, installed service or source-profile changes.

## Verification

Main TypeScript/build and the explicit prototype-entry build pass. Browser checks pass at 1440, 1024, 390 and 320px: filters, sidebar synchronization where visible, empty/reset, tabs, detail, Back focus/scroll, Sources, dark appearance and forced colors. Checks cover document overflow, toolbar containment and runtime exceptions. Additional desktop/phone checks pass for API-error Retry, keyboard Sources/Back, direct event links, and search/first-event visibility in the settled first viewport. Dark reading is captured after setting the app's explicit session preference, not the OS color preference.

Official `shot` captures are under `official/`. The standard first-viewport helper captured the cold loading state before API data and reported the search action missing; those captures are not settled-discovery evidence. Explicit Playwright readiness and geometry checks supply that evidence at 1440×900 and 390×844. No real-device performance claim. New files have no deterministic detector findings.

Evidence: `.impeccable/review/luma-discovery/` (screenshots), `data/luma-discovery/` (scripts, reports and isolated build outputs). Direction contract: `.impeccable/surfaces/frontend-src-luma-discovery-tsx.md`. Shared source and data semantics are unchanged; this is a frontend prototype, not a collector evaluation.

Independent review: **ship as the fourth isolated prototype**, after the reviewer scored its one material finding resolved. The correction hides the inherited redundant brand stamp above loading/error headings, using scoped CSS; heading, status and Retry remain. Desktop/phone error captures and state checks were rerun, and the prototype rebuilt successfully. Optional dark poster-mat and desktop detail-spacing polish remain nonblocking. This final verdict scores the bounded correction; the earlier full review found no other material visual defects. Prototype tokens and component metadata live in `DESIGN.md` and `.impeccable/design.json` here.
