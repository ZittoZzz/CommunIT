# Fennec studies

Two independent UI prototypes requested December 2, 2026, following the Amber & Slate color study. The user explicitly granted full UI control and invited bold iterations. Neither is adopted on the main app.

- **Fieldnotes:** http://127.0.0.1:5173/prototypes/fennec-fieldnotes.html — limestone paper, rust accents, expressive serif titles, an interest index and compact dated rows with right-side posters.
- **Gather:** http://127.0.0.1:5173/prototypes/fennec-gather.html — burnt-orange invitation, condensed display type and a wider poster programme. Multiple same-day events form columns; a single event uses a horizontal feature row. Phones use poster-left rows.

Both have a comparison bar linking the other study and Current site. The attached fennec photograph informs ivory, sand, tawny-orange and gray-green stone tones, not a literal animal motif. Colors are interpreted and contrast-adjusted; exact pixel sampling is not claimed. Original event posters retain their colors and remain uncropped in directory slots.

## Direction record

Mode: Operate (event discovery), with an expressive introductory invitation. Build path: code, as recorded by the project and required by the Operate workflow. Selection authority: the user's “you have control on the website ui” and “be bold”; the agent selected and implemented both directions without a separate approval round.

The seven grounded candidates, ordered before the roll, were a community arts programme, campus newspaper, field guide, transit wayfinding, record-sleeve collection, university prospectus and community textile gathering. `seed:181bbd0ca5e19430` assigned candidate 3, implemented as Fieldnotes. Candidate 1 is the additional Gather iteration.

The dealt streaming catalog and departure-board directions were competitive on poster recognition and date clarity respectively, but weaker on keeping event facts visibly available. Warm consumer UI, dance notation, zoo-map and emission-rail directions were declined: their defining treatments either underdelivered the requested contrast between iterations or weakened ordinary event browsing. The selected systems keep the consumer surface's legible controls, notation's alignment discipline, map's complete color commitment and rail's explicit state differentiation, without borrowing their ornament or navigation models.

**THESIS:** Make Philippine community events feel approachable and worth exploring, while making dates, supported facts and organizer destinations easy to find.

**OWN-WORLD:** Fieldnotes derives scale and color from a limestone-and-ink field guide; Gather derives scale and density from a warm community arts programme. Self-hosted DM Serif Display and Barlow Condensed supply distinct voices; shared Manrope keeps controls and metadata clear. No artificial paper texture or faux animal illustration.

**STORY:** Compare the iterations, browse visible search/interest/attendance/section controls, select a saved event, read its evidence and return with context restored. Fieldnotes adds synchronized desktop interest shortcuts. The prototype intro jump transfers focus to the directory heading.

**FIRST VIEWPORT:** Compact comparison and brand navigation, the real scope and purpose, then the start of the directory and its controls. Desktop also reveals the first real event. Phone event content follows the initial filters through native scrolling.

**FORM:** `seed:181bbd0ca5e19430`; new wrapper and scoped stylesheet around App/AppearanceBoard/ExploreBoard. Main root DESIGN, sidecar, main entry, source profiles and API behavior remain intact. Prototype-specific tokens are in [DESIGN.md](DESIGN.md) and [.impeccable/design.json](.impeccable/design.json).

## Implementation and evidence

Entries: `frontend/prototypes/fennec-fieldnotes.html`, `frontend/prototypes/fennec-gather.html`. Shared implementation: `frontend/src/fennec-prototypes.tsx` and `.css`. The prototype preserves native scrolling, real saved data, source reading, event reading, contact/share controls, unknown facts and controller navigation. Light/dark appearance and tab preference reuse the existing provider. The separate logo opening and moving hero showcase are not mounted on these studies. The canonical app is unchanged.

Fonts are self-hosted under `frontend/public/prototypes/fennec/fonts/`. Source: Google Fonts' official DM Serif Display and Barlow Condensed families via the Impeccable font fetcher. OFL licenses are retained alongside them from the official google/fonts repository. No new raster art was produced.

Main TypeScript/build and explicit two-entry build pass. Eight viewport/variant interaction checks (1440/1024/390/320px, both studies) cover controls, empty/reset, source navigation, dark and forced colors, event reading and Back focus/scroll without overflow or runtime exceptions. Thirteen principal light/dark foreground/background pairs pass 4.5:1. Captures: `.impeccable/review/fennec/`; scripts, builds and reports: `data/fennec/`. Initial `1440x900.png`/`390x844.png` captures show loading; settled `light-*`, `board-*`, `dark-*` and `detail-*` files are the review evidence.

The existing 5173 → 5002 preview was verified against explicit `data/amber-slate/preview.sqlite3`, manual fetch disabled. No collection, backend edits, main-database writes, service/schedule changes, deployment, commit or push. Ordinary API reads retain maintenance semantics on the existing isolated copy.
