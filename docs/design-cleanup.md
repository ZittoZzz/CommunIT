# Repository cleanup

## GitHub preparation · December 7, 2026

The user requested removing unused prototypes while retaining a local recovery archive. Removed 79 standalone implementation, asset and test files after dependency checks and archive-hash verification. The current main app's runtime/type dependencies, legacy desk dependencies, CSS cascade, learning artwork and historical evidence remain. The [cleanup report](repository-cleanup-2026-12-07.md) and [manifest](../archive/design-experiments/2026-12-07/manifest.json) record the scope and verification.

Standalone `/prototypes/*.html` routes are retired. The previous requirement below to keep those development routes and their exclusive tests is superseded. `frontend/public/prototypes/learning-cards/` still contains production artwork and must remain. Historical design documents describe their original checkpoints; they do not imply that removed routes still exist.

Six GitHub-facing README files and a fresh-setup RUN_LOCAL guide now describe the active project. Recovery is local at `data/repo-cleanup-2026-12-07/recovery.tar.gz` and is not included in a fresh clone.

## Earlier beta cleanup · December 4, 2026

The user requested code cleanup and removal of unnecessary files before beta testing. This completes the previous pending review of the November 28 rejected implementation archive.

## Removed after review

Sixteen rejected experiment source/asset/test files listed in the [original manifest](../archive/design-experiments/2026-11-28/manifest.json) were removed from the repository tree. Every file matched its recorded SHA-256 and sat outside active imports, build roots and browser suites. The [decision record](../archive/design-experiments/2026-11-28/README.md) and original manifest remain. Local recovery: `data/beta-prep-2026-12-04/rejected-design-source.tar.gz`; extract into a separate directory, not over active code.

## Build cleanup

`frontend/vite.config.ts` explicitly includes main-app public assets. Production no longer copies unrelated prototype artwork/fonts, historical brand images or appearance initializers. Development still serves all retained prototypes. Approved learning images and provenance remain at their original URLs and byte-for-byte unchanged. The beta build goes to disposable `data/beta-build/`; the normal production destination remains `frontend/dist/`.

## Retained deliberately

- Active Warm/calendar/learning cards, the shared controller, Intro/Explore modules, source page and event reading. Older presentation modules are still dependencies or development prototypes.
- `desk.tsx`, `mascot.tsx` and `desk-items/`: imported by App's optional legacy presentation. Removal needs a separate controller refactor.
- Current `/prototypes/` routes and their source assets, especially `/prototypes/no-filters.html` and `/prototypes/learning-cards.html`.
- `.impeccable` design/review records, brand provenance, historical captures and reports. Folder age alone does not establish that evidence is disposable.
- All databases, snapshots, source research, learning review policies/history, benchmarks and original scores. No data directory was erased.
- Historical browser suites, which remain available through `test:e2e`. The explicit `test:beta` command selects current main-app checks and runs a production build with mocked APIs.

README and RUN_LOCAL now describe the current app and beta gate. The [previous run guide](archive/run-local-before-beta-2026-12-04.md) remains verbatim for historical context; its old commands are not current startup instructions.

No collection, source admission, installed service changes, database redirection or remote publishing accompanied cleanup. No recurring cleanup is scheduled.
