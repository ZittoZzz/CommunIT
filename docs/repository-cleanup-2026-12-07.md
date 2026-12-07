# Repository cleanup · December 7, 2026

The user requested removal of unused prototypes and README files for GitHub, then selected a local recovery archive. No commit, push or deployment is part of this cleanup.

## Scope

Removed 79 files totaling 1,140,003 bytes:

| Category | Files |
| --- | ---: |
| Source and CSS outside the current app's dependency closure | 31 |
| Standalone prototype HTML entries | 22 |
| Exclusive prototype artwork, fonts and initializers | 16 |
| Tests tied to retired prototype routes/designs | 10 |

The [manifest](../archive/design-experiments/2026-12-07/manifest.json) records every original path, size and SHA-256. The recovery archive at `data/repo-cleanup-2026-12-07/recovery.tar.gz` also includes pre-edit versions of existing documentation/configuration. Each removed file was matched to its archive member before deletion. Recover into a separate empty directory; never extract over current source. This ignored archive must be backed up separately before discarding the workspace.

Dependency inspection followed local imports, dynamic imports, type imports and CSS imports from `main.tsx` and `App.tsx`, then checked retained imports, asset references, HTML, build scripts and test configurations. No removed file is required by the current production entry.

## Preserved

- Public `PresentedApp`, shared controller, legacy renderer/desk dependencies and type-only `IntroBoard` dependency.
- Original runtime source, CSS order, font preload, artwork, palette code, logo timing and navigation contracts.
- Production learning images at their existing `/prototypes/learning-cards/` URLs and the share-preview PNG.
- Maintained main-app/browser checks, backend code/tests, source profiles, design history, evidence, snapshots and private stores.

Some historical tests still remain in the broad `test:e2e` inventory. Use the explicit beta configuration for the current main-app gate. Archived prototype tests are no longer a runnable suite in this checkout.

## Documentation

Updated the root README and added READMEs for frontend, backend, tests, deployment and documentation. RUN_LOCAL now gives fresh-clone instructions instead of assuming this workstation's private configuration and recorded process IDs. Added ignores for local Vercel links, editor files and coverage output. No package name or license was changed.

The beta run exposed two pre-existing test selectors that expected event-title buttons. Both failures were reproduced against the pre-cleanup build. Those selectors in `beta-assets.spec.ts` and `global-opportunities.spec.ts` changed to the existing link role; all artwork, navigation, focus and expiry assertions remain. The brand-loading and glass-navigation fixtures also used an old submission-config URL and now mock the actual `/api/account/event-submissions/config` request. Original versions of all four test files are retained in the local `tests-before.tar.gz` beside the recovery archive.

With the fixtures corrected, the navbar test exposed a race between measuring links and replacement of the lazy owner loading shell. It now waits for the loaded Sign in heading before measuring that route; every original geometry assertion remains. The contact-layout test timed out during concurrent testing and passed unchanged when rerun alone.

## Verification

- Normal and static TypeScript/Vite builds passed before and after cleanup. All 18 normal output files and all 34 static output files match their respective baseline SHA-256 hashes exactly. The same saved public snapshot and build environment were used.
- All 26 targeted backend/deployment tests and 11 metadata tests passed.
- All 14 static browser flows passed against the cleaned local artifact. Application, JSON, metadata and PNG responses were real; third-party poster requests used saved original bytes. These checks do not establish current image-provider availability.
- The maintained beta inventory finished with 177 unique passes across split runs and one expected disabled-inbox skip. The initial broad run was stopped after the stale selector failures; corrected cases and all remaining cases passed in subsequent runs. This is not a single uninterrupted green run. The contact timeout passed unchanged alone, and all four navbar widths passed after waiting for the loaded owner page. Final fixture rechecks produced no API proxy errors.
- New/updated README links resolve. Recovery, local credentials, deployment links and installed output remain ignored. Sensitive environment-template fields are blank. A bounded scan of current Git-visible paths and four credential patterns found no candidates; this is not a complete historical secret audit.

Local logs, original workspace hashes and before/after build artifacts are under `data/repo-cleanup-2026-12-07/`.

The final workspace comparison preserves 606 original Git-visible files unchanged, with no edits outside the declared scope. Existing installed dependencies were used; a fresh-clone installation was not performed. AGENTS.md and PROJECT_CONTEXT.md were updated. Existing API/Vite processes were preserved; temporary test previews were stopped. No Git commit/push, deployment, collection, real private mutation, mail or installed dist/unit change occurred.

Two delegated reviews could not access filesystem tools. Their advice was reasoning-only; file inspection, dependency checks and executable verification were performed by the primary agent.
