# Philippine map prototypes · December 3, 2026

Two local comparisons requested by the user; neither replaces the canonical app.

- Quiet: http://127.0.0.1:5173/prototypes/ph-map-quiet.html
- Interactive: http://127.0.0.1:5173/prototypes/ph-map-explore.html

Both keep the existing invitation with lighter Manrope typography and put the Philippine archipelago in the hero. The chronological directory follows the project's Luma reference presentation: day rail, full wrapping titles, quiet bordered cards and authentic right-side event posters. Reference: https://luma.com/manila (inspected December 3, 2026).

The interactive version selects Luzon, Visayas, Mindanao or Online. All Philippines resets the area. The prototype groups only supported location/region text supplied by the shared location helper, and handles online format independently. Unknown areas remain in All Philippines. This is a deliberately bounded place-name mapping, not administrative geocoding. Pins are island-group controls, never venue coordinates. Section counts combine area, search, interest and attendance. Clear filters resets area too. Detail links resolve through the full shared public projection; region state survives reading/Back.

`frontend/src/ph-map-prototypes.tsx` supplies a presentation over App/AppearanceBoard/SourceSharingBoard/IntroBoard. The two HTML entries import their scoped stylesheet plus the existing Luma comparison stylesheet. IntroBoard gains one optional directoryToolbar slot used only by this prototype, so regional controls remain beside the directory. Its existing callers keep the same output. No backend, collector, main entry or canonical design change.

The map geometry is an explicitly requested reuse of the archived Natural Earth asset, not restoration of the rejected archived UI. See [map provenance](../map-hero-preview/map-source.md): public-domain Natural Earth v5.1.2, 97 generalized polygons, no runtime map provider or maritime boundaries. No new raster assets.

Preview uses the existing 5173 → 5002 processes. The API was verified against explicit `data/backend-recovery-2026-12-03/preview.sqlite3`; no collection or service changes. Validation outputs live under `data/ph-map-prototypes/` and `.impeccable/review/ph-map-prototypes/`.

## Validation

TypeScript/main and explicit two-entry prototype builds pass. Both variants pass at 1440/1024/390/320px for overflow, filters, empty/reset, tabs, Sources/Back, event reading, Back focus/scroll, dark and forced colors. The interactive variant additionally verifies island-group/online selection, consistent counts and region retention. Error/Retry, unavailable direct links, scroll-cue reset and keyboard region activation pass. Eight principal text contrast pairs exceed 4.5:1.

Initial interaction checks used the live isolated API. Final post-fix captures use that saved response as a browser-only fixture; it is never a discovery seed. Settled captures in `quiet/` and `explore/` are the review evidence. `viewport-*` command captures may show transient loading. The quiet first-viewport click heuristic flags the intentionally noninteractive scroll invitation; this is preserved by design. Interactive first-viewport checks pass. Detector returned no findings before the review fix batch; no second detector run.

Independent review requested three fixes: area context inside the directory, phone keyboard order, and quiet map-label contrast. All were implemented and recaptured; final fix-scoring verdict recorded below.

Final independent verdict: **ship at fix-scoring scope**. All three material fixes scored resolved; no introduced visual regression was identified in the twelve refreshed captures.
