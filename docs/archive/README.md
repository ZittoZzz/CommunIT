# Historical documentation and verification

These artifacts describe earlier implementations and observations, not the current UI, running services or live-source availability. Use the [current handoff](../../PROJECT_CONTEXT.md) and [RUN_LOCAL](../../RUN_LOCAL.md) for current behavior and commands.

## Archived on December 7, 2026 (Asia/Manila)

The [standalone prototype manifest and recovery record](../../archive/design-experiments/2026-12-07/README.md) records 79 removed source, page, asset and test files. Prototype design reports remain historical evidence; the old HTML routes are no longer supported.

## Archived on November 28, 2026 (Asia/Manila)

The [rejected design record](../../archive/design-experiments/2026-11-28/README.md) retains original paths/hashes for the map hero, eight backgrounds, Minimal/Expressive/Compact comparisons, unused cork asset, experiment checks and entry-point snapshot. Those 16 implementation files were removed after hash verification during the user-requested December 4 beta cleanup; a local recovery bundle is recorded there. Historical screenshots, databases and benchmarks remain. See the [cleanup scope](../design-cleanup.md).

## Beta setup cleanup · December 4, 2026

The [previous run guide](run-local-before-beta-2026-12-04.md) is preserved verbatim, including superseded process/database checkpoints. Relative paths in it refer to its original location at the repository root. Use the current RUN_LOCAL for commands.

## Archived on November 26, 2026 (Asia/Manila)

The [November 24–25 UI checkpoints](project-context-2026-11-25.md) preserve the superseded cork-layout iterations and their actual verification. Relative Markdown links were rebased; evidence and benchmark artifacts remain at their original paths. The current whole-page cobalt design is recorded in the root handoff.

## Archived on November 24, 2026 (Asia/Manila)

| Previous location | Archived location | Preservation |
| --- | --- | --- |
| Superseded checkpoints in root `PROJECT_CONTEXT.md` | [November 23–24 handoff](project-context-2026-11-24.md) | Checkpoint prose and evidence paths retained; Markdown links rebased to the repository root. Includes the preceding uncommitted interest-label checkpoint. |
| `docs/verification.json` | [Initial verification](initial-verification-2026-11-21/verification.json) | Byte-identical November 21 run/verification dump. |
| `docs/desktop.png` | [Initial desktop screenshot](initial-verification-2026-11-21/desktop.png) | Byte-identical; kept beside its verification JSON. |
| `docs/mobile.png` | [Initial mobile screenshot](initial-verification-2026-11-21/mobile.png) | Byte-identical; kept beside its verification JSON. |

The JSON's relative screenshot filenames still resolve within its bundle. The [dated coverage report](../coverage.md) links to the relocated verification dump. Counts, source outcomes and screenshots have not been updated to resemble later UI results.

## Kept in place

- Frozen [November 22 prototype results](../prototype-iteration-2026-11-22.md), [November 23 benchmark report](../benchmark-2026-11-23.md), [benchmark traces](../benchmark-2026-11-23-results.json) and all other benchmark files keep their original paths, contents and scores. Existing historical references and hash comparisons depend on them.
- [Classification verification](../classification-verification.json) embeds the LearnPossible screenshot filenames; [UI verification](../learnpossible-ui-verification.json) repeats those relative names. The three `docs/learnpossible-ui-*.png` files and their reports remain together at their original locations rather than editing raw evidence to follow moves.
- Other discovery/source verification and research JSON remains in `docs/`. For example, [workflow source research](../workflow-source-research.json) records `docs/luma-verification.json` as an evidence path. Moving these files independently would break recorded provenance or require rewriting original evidence.
- Ignored `data/` snapshots/logs and absolute `/tmp` references were not moved, regenerated or added to Git. They may be missing in another checkout; historical reports do not guarantee their availability. No benchmark replay or source revalidation accompanied this cleanup.

Archived setup commands and machine-specific paths are retained only as historical provenance. Never start a backend or collector against an original benchmark database; use an isolated copy and inspect its configuration separately.
