# Community programme prototype

Open **http://127.0.0.1:5173/prototypes/community-programme.html** with the existing local Vite/API preview running (see root RUN_LOCAL.md). The separate entry is `frontend/prototypes/community-programme.html`; presentation and scoped styling are `frontend/src/community-programme.tsx` and `.css`. It is not adopted into the main app.

The December 2, 2026 user-approved imagegen concept supplies the ivory/charcoal/chartreuse palette, heavy serif typography, photographic introduction, prominent dates and editorial event rows. Rozha One is self-hosted with its OFL license. The two hero photographs are generated illustrative scenes, labelled accordingly; their exact generation prompts live beside the WebP files as provenance sidecars. They do not represent real events. Original PNGs and working evidence are retained under ignored `data/community-programme/`.

The directory uses actual saved public events, dates, supported metadata and organizer artwork. The mockup’s sample events are not seeds, fixtures or public data. The existing App controller handles search/filter/sections, cache, retention, selection and history; AppearanceBoard/SourceSharingBoard retain themes and Sources & method; ExploreBoard supplies the shared reading view, supported facts, sharing and correction/contact actions. Search and tabs stay visible, with interest and attendance controls behind Filters. Phone layouts reflow the photo strip and date lane.

Prototype-local tokens and component documentation: [DESIGN.md](DESIGN.md) and `.impeccable/design.json`. Root DESIGN.md, root design sidecar, main entry, backend and collection configuration remain unchanged. The serif detector exception is scoped to this prototype stylesheet.

## Validation

- TypeScript and normal main build passed; explicit prototype build passed after the final CSS correction.
- Interaction checks passed at 1440, 1024, 946, 390 and 320px: no horizontal overflow or headline/copy collision, Explore focus, search/filter/empty/reset, keyboard section tabs, About/Back, reading/Back focus and scroll, light/dark, forced colors, and no runtime exceptions. Error/Retry and unavailable direct links also passed.
- Eight body/utility color pairs exceed 4.5:1. Mobile functional labels and image credit are at least 12px.
- Impeccable first-viewport checks passed after supplying the installed Chromium executable through `IMPECCABLE_BROWSER`. Settled manual browser captures are the content evidence; initial tool captures can include asynchronous loading.
- Evidence and scripts: `data/community-programme/`; captures: `.impeccable/review/community-programme/`; direction contract: `.impeccable/surfaces/frontend-src-community-programme-tsx.md`.

The independent finish review found one material issue (11px phone utility labels). Those labels and the advisory image credit were raised to 12px and the responsive interaction matrix/build rerun. The reviewer scored the material fix and advisory resolved, with disposition **ship at fix-scoring scope**; the updated 320px scope label wraps cleanly.

The automated comp-phase workflow is not complete: it remains at the plate gate. Full-image comparison scored 60%, with fixed-coordinate and illustrative-sample-content mismatches; the independent reviewer found no visual rebuild warranted. This is a functioning responsive interpretation with real listings, not a claim of pixel-identical reproduction or a passed automated fidelity gate. Do not record that gate as passed.

Completion audit 1 records disposition **fix**. Initial hero assets failed reference composition checks. Two new built-in imagegen candidates were then generated using the exact comp-spec crop references and prompts; candidates, embedded generation provenance and checks are retained in `data/community-programme/*-reference-*`. The checker rejected these candidates as crop/resample similarity (reported scores .9163 and .8865). No gate was bypassed and no current asset was replaced. The user was asked whether to retain real saved events or use the comp's labelled sample events; that decision and plan/asset review remain pending. Plates, hero, sections, motion, responsive and final review gates remain open/pending even though separate browser functionality checks pass.

Runtime verified against explicit isolated `data/amber-slate/preview.sqlite3`, API 5002, manual collection disabled. Vite 5173 proxies to 5002. No collection, database write commands, installed service/schedule/deployment changes, commit or push.
