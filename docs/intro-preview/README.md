# CommunIT intro — adopted design

**November 28 opening adoption:** Main now leads with “Find tech events. Meet your community.”, followed by explicit Philippines/online scope and the plain “Scroll to browse events” cue. [Adoption record](../event-finder-prototype.md). Earlier copy/CTA descriptions below are historical reference, not current behavior.

**Adopted November 26, 2026 (Asia/Manila).** Open **http://127.0.0.1:5173**. The user selected this preview for the main app. Normal production builds include it; the earlier 5176 server now serves the same design.

**Current background · November 28, 2026:** at the user's request, the main hero now uses an off-white canvas with oversized, offset mint/pale-blue rectangular planes, replacing the reference-like concentric rings. The background is static. The adopted left-copy/event-showcase layout, native scroll invitation and directory remain intact. The original observations below are historical; current implementation and visual rules are in `frontend/src/intro-board.*` and root DESIGN.md.

## Direction

The user requested the [FDE Dojo Academy](https://fde-dojo-academy.vercel.app/) as a layout/motion reference: an introductory first screen followed by the event listings through scrolling. The follow-up removes the calendar from this preview.

The first viewport contains the CommunIT identity, a centered two-line invitation, the existing meetups/workshops description, an Explore events action and a scroll cue. Pale blue, navy and cobalt adapt the reference to the existing CommunIT identity. The directory below preserves the shared data controller, illustrated rows, all Filters controls, section tabs and dedicated reading view. No partner logos, affiliation claims or reference-site event data are reused.

## Runtime observations and adaptation

These observations come from direct Chromium inspection and saved public CSS, **not REA Evidence**: this session had the skill but no connected REA tool or installed CLI. Browser captures and the asset inventory are under ignored `data/intro-preview/reference/`.

- Observed: the reference initially runs a navy opening curtain, then a pale hero with concentric linework; settled desktop capture is `reference/settled.png`.
- Observed: its headline uses navy Plus Jakarta Sans (800; approximately 58.4px at 1440px), with blue emphasis and a rolling word. Public CSS declares a 900ms headline rise with 110ms line staggering, blur/translate hero reveals and a 14px content rise.
- Adapted: self-hosted Manrope remains CommunIT’s typeface. The new hero uses 900ms line rises, a finite underline reveal, staggered description/action arrival and a gently traced SVG circle field. Native scroll progress subtly moves/fades the hero; the directory gets a 650ms one-time entrance. The scroll cue runs twice. Reduced motion removes these effects.
- Design choice: the intro is the actual first viewport (`min-height:100svh`), not a blocking curtain or timed loader. Explore events and Scroll to discover focus and scroll directly to the directory. There is no scroll interception, pinned animation timeline, synthetic loading delay or calendar. No infinite animation needs pausing.
- Boundary: this was a bounded home-page/layout/motion inspection. The reference’s private application logic, server implementation and unrelated flows were not analyzed.

## Implementation

`frontend/src/intro-board.tsx` and `.css` provide the canonical intro and directory presentation. Since the November 28 source-page adoption, `main.tsx` mounts SourceSharingBoard, which keeps IntroBoard mounted and supplies its source footer plus `/?view=sources` reading page in normal development and production. Earlier comparisons are archived. The existing ExploreBoard introduction (including calendar) is hidden in the adopted main layout; event data and lifecycle behavior remain shared.

First screen and reading behavior:

- Initial page load starts at the intro through normal browser navigation. Reload/history retain native browser scroll restoration.
- Opening an event hides the intro while reading; Back restores the prior card focus and document scroll position.
- All search, interest, attendance and section controls remain within Filters. Closing retains values.
- The API begins loading normally while the visitor sees the intro. Cold loading, saved data and error states remain available in the directory.

## Preview tokens

| Role | Value |
| --- | --- |
| Intro canvas | `#eef3fa` |
| Directory canvas | `#fbfcfe` |
| Navy text/action | `#0e2c5a` |
| Cobalt emphasis | `#2457d6` |
| Secondary text | `#49607d` / `#526780` |
| Linework | `#cad8ed` |
| Display | Manrope 800, 44–84px desktop; 32–60px mobile |
| Action | 54px minimum height, 30px radius |
| Hero | At least 100svh; native overflow for zoom/short windows |

## Original preview verification

Production TypeScript/Vite build and five targeted Chromium checks passed. Checks cover 1440/1024/390/320px, first-viewport separation, CTA focus/scroll, section and search behavior, reading/Back restoration, reduced motion and native scrolling. Live saved-data captures show 37 upcoming listings with no page errors or horizontal overflow, and no visible calendar. A separate smoke check confirms 5173 has no intro wrapper. The deterministic design detector returned no findings. The skill’s first-viewport check passed at 1440×900 and 390×844 using the existing Playwright Chromium. Independent finish review: **ship**, no material fixes at the requested preview scope. Evidence/logs are in ignored `data/intro-preview/`. Other browser engines and physical devices were not tested.

See `RUN_LOCAL.md` for startup and shutdown. The main root `DESIGN.md` and sidecar now document the adopted system. Current adoption verification is recorded in PROJECT_CONTEXT.md.

## Adoption verification

On November 26, 2026 (Asia/Manila), the main app passed 17 Chromium checks and its production build. Main captures at 1440/1024/390/320px and a separate production-bundle smoke check confirmed the selected intro, shared filters and saved listings with no calendar. Only promotion names changed inside the approved presentation. Evidence: ignored `data/intro-adoption/`; details in PROJECT_CONTEXT.md.
