# Retired standalone prototypes · December 7, 2026

The user requested removal of unused prototypes before preparing the repository for GitHub, with local recovery retained. The [manifest](manifest.json) records all 79 removed paths, original sizes and SHA-256 hashes (1,140,003 bytes total).

Removed: 31 unreachable source/style modules, 22 prototype HTML entries, 16 prototype assets/initializers and 10 tests tied to retired designs. The shared app controller, legacy desk dependencies, type-only IntroBoard dependency, original CSS cascade, current main tests, learning artwork and all historical design evidence remain.

The local recovery archive is `data/repo-cleanup-2026-12-07/recovery.tar.gz`, excluded from Git. It includes every removed file and pre-edit versions of the documentation/configuration changed during cleanup. Every removed member was checked against its SHA-256 before deletion. The archive is local to the workspace and is not available from a fresh clone; retain a separate backup if the workspace will be discarded.

For recovery, list the archive and extract selected files into a separate empty directory. Do not extract over active source. Older prototype routes and tests are historical implementations, not supported entry points.

Build and verification results are recorded in [the cleanup report](../../../docs/repository-cleanup-2026-12-07.md).
