# Director’s cut prototype

Open [Director’s cut](http://127.0.0.1:5173/prototypes/directors-cut.html) on the existing local Vite server. The normal-flow comparison bar links back to the earlier remix and the main site. This is an isolated third prototype, not an adopted replacement.

The user liked the remix and then delegated all design choices for a new version. This version replaces the full-screen opening with a short mint introduction, omits the logo animation, opens filters by default, and puts real organizer posters in dated three-column groups (two columns at tablet widths, horizontal entries on phones). Posters fit without cropping. Detail reading has a larger artwork area; facts, uncertainty, organizer/share/correction actions and native Back behavior remain shared.

## Implementation

- New entry: `frontend/prototypes/directors-cut.html`.
- New presentation: `frontend/src/directors-cut.tsx` and scoped `directors-cut.css`.
- `AppearanceBoard` and `SourceSharingBoard` accept an optional `introPresentation`; the default is still the existing `IntroBoard`.
- `ExploreBoard` accepts optional `initialFiltersOpen`; its default remains false.
- No main entry, earlier prototype, data/controller, collector, source profile, service or deployment changes. Existing 5173 proxies to the saved preview API on 5002. No discovery was run.
- Local visual contract and tokens are in `direction.md` and `DESIGN.md`. Root DESIGN and sidecar remain the canonical main system.

## Verification

TypeScript/main build and the explicit prototype-entry build passed; output is under ignored `data/directors-cut/`. Static Impeccable scan reports no findings in the prototype TSX/CSS. The official first-viewport check passed intro visibility and primary-action reachability at 1440×900 and 390×844. Its initial captures show the legitimate API loading state; settled interactive captures are the width-prefixed files below.

Chromium checks at 1440, 1024, 390 and 320px pass visible filters, selecting/resetting interest, empty search/reset, Upcoming/Past, event reading, Back focus and exact scroll restoration, Sources/Back, light/dark/forced-colors and no horizontal overflow or page exceptions. Reduced motion is enabled during settled capture. Captures wait for visible image requests to complete. Scripts/reports: `data/directors-cut/`; captures: `.impeccable/review/directors-cut/`.

The existing main intro/source suite produced 22 passes and one failure: the error/forced-colors test focuses the hidden Sources link before the once-per-session logo opening finishes. A targeted check of the same keyboard Sources/Back flow passes on main after Skip intro and immediately on this prototype. That test was left unchanged; this is not a claim of a fully green legacy suite. Initial prototype test attempts also needed their accessible-name expectation corrected to the existing compound interest label; no product change was needed.

Independent visual review: **ship as an isolated prototype**, with no material visual findings. The reviewer checked settled desktop/tablet/phone intro and directory views, narrow filters, reading, Sources, dark and forced colors. Optional polish: the 320px count wraps to three lines, and dark desktop poster gutters are bright. Neither affects the prototype’s tested operation. Reduced-motion captures do not certify animation quality.
