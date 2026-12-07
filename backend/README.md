# CommunIT backend

The Flask API serves saved event, learning-program and public-source projections from SQLite. Source adapters and review commands maintain those records separately from web requests. Reloading the frontend never starts collection.

## Setup and checks

Use Python 3.12+ and follow [RUN_LOCAL.md](../RUN_LOCAL.md) to create an isolated saved-data preview. Always provide an explicit database path; API startup can initialize schema, register sources and prune expired collected events.

For fixture-based checks, see [tests/README.md](../tests/README.md). Tests do not require a populated listing database. Accounts, owner access, submissions and email use separate private configuration/storage; installing dependencies does not activate them. The app reads its process environment and does not automatically load `.env`.

## Main areas

| Area | Entry points |
| --- | --- |
| API and persistence | `app.py`, `db.py`, `public_directory.py`, `public_sources.py` |
| Collection and transport | `collect.py`, source adapters, `public_transport.py`, `browser_isolation.py` |
| Learning review | `learning_discovery.py`, `learning_auto_review.py`, `reviewed_programs.py` |
| Accounts and owner access | `account_routes.py`, `account_store.py`, `owner_access.py` |
| Submissions | `submission_routes.py`, `event_submissions.py`, `submission_publications.py` |
| Operations | `collection_health.py`, `static_freshness.py`, `deployment_release.py`, `deployment_snapshot.py` |

Read [architecture](../docs/architecture.md), [source admission](../docs/source-index.md), [collector health](../docs/collector-health.md) and [browser isolation](../docs/browser-renderer-security.md) before changing collection behavior. Browser-assisted collection must fail closed when its required isolation is unavailable.

The public Vercel site is static and does not run this backend. Deployment preparation is described in [deploy/](../deploy/README.md).
