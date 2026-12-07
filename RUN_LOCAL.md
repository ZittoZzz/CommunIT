# Run CommunIT locally

Run commands from the repository root. Use Python 3.12+ and Node.js 22.12+ with npm. Routine checks use fixtures or an isolated saved-data copy. They do not require live collection or installed services.

## Install dependencies

```bash
python3 -m venv .venv
.venv/bin/python -m pip install -r requirements.txt
npm --prefix frontend ci
npm --prefix frontend exec -- playwright install chromium
```

On Linux, install Playwright’s browser system dependencies if required. This workspace may have a compatible Node runtime under `.tools/node`; fresh clones need their own runtime. Local environments, dependencies, databases and `data/` are ignored by Git.

## Checks

The maintained frontend gate needs no database or backend:

```bash
npm --prefix frontend run test:beta
```

It builds into disposable `data/beta-build/`, starts a production preview on `127.0.0.1:5180`, runs Chromium checks with API fixtures and stops that preview. An occupied port fails the command. It does not overwrite `frontend/dist/` or use an existing API. The disabled-contact test is skipped when the normal inbox is enabled.

Backend checks use temporary fixtures. An explicit fallback path protects against accidental default connections:

```bash
mkdir -p data/local-checks
CTF_DATABASE="$PWD/data/local-checks/test-default.sqlite3" \
CTF_LEARNING_REVIEW_DATABASE= CTF_ENABLE_MANUAL_FETCH=0 \
.venv/bin/python -m pytest -q
```

For an isolated frontend build:

```bash
npm --prefix frontend run build -- --outDir ../data/local-checks/build
```

A build without `--outDir` writes `frontend/dist/`. Keep installed output intact when testing. Production assets are listed explicitly in `frontend/vite.config.ts`.

`test:e2e` exposes a broader inventory, including historical UI checks and integration suites requiring separate configuration. It is not a current-main release gate. To run a specific supported suite against your own preview:

```bash
PLAYWRIGHT_BASE_URL=http://127.0.0.1:5173 \
npm --prefix frontend run test:e2e -- e2e/listing-calendar.spec.ts
```

Standalone prototype routes and their exclusive tests have been retired. Historical design reports remain; see [cleanup and recovery](docs/design-cleanup.md).

## Prepare saved data for browsing

A fresh clone has no populated event database. Obtain an appropriate saved listing snapshot from the maintainer; account, owner and submission databases are separate private stores and are not needed for a public preview.

```bash
.venv/bin/python -m backend.prepare_preview \
  --source /absolute/path/to/saved-events.sqlite3 \
  --destination "$PWD/data/local-preview.sqlite3"
```

Always supply `--source`; its omitted default is the protected main database. Keep source and destination different. Do not use served, scheduled, production or benchmark originals as the destination. The helper reads its source in SQLite read-only mode and reuses a populated preview. For intentional replacement, stop your own preview backend first and use `--replace`; the helper backs up the destination.

For a new preview, create a profile without overwriting an existing one:

```bash
.venv/bin/python - <<'PYCONFIG'
import json
from pathlib import Path
path = Path('data/local-preview-sources.json')
if path.exists():
    print(f'Keeping existing {path}')
else:
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(json.dumps({
        'extends': '../sources.community.json',
        'sources': [],
        'listing_window_days': 45,
    }, indent=2) + '\n')
PYCONFIG
```

Relative `extends` paths resolve from the profile file. The generic profile does not add preview-only reviewed submissions; use a matching supplied profile when needed. Source registration does not collect.

## Start the API

In one terminal, choose a free port and an isolated database:

```bash
CTF_DATABASE="$PWD/data/local-preview.sqlite3" \
CTF_SOURCES="$PWD/data/local-preview-sources.json" \
CTF_LEARNING_REVIEW_DATABASE= \
CTF_ENABLE_MANUAL_FETCH=0 PORT=5001 \
.venv/bin/python -m backend.app
```

Check `http://127.0.0.1:5001/api/health`. Startup initializes schema, registers sources and prunes expired collected events in that database, so serve a copy. An empty learning-overlay variable isolates the preview from scheduled review results.

## Start the frontend

In another terminal:

```bash
VITE_API_TARGET=http://127.0.0.1:5001 \
npm --prefix frontend run dev -- --port 5173 --strictPort
```

Open `http://127.0.0.1:5173/`. If a port is occupied, choose another and keep the API target and browser URL consistent. Vite updates frontend edits automatically; backend changes require restarting your own backend process.

Stop each server with Ctrl+C in its terminal. Inspect processes before changing an existing workspace; recorded process IDs and ports in historical reports are not live state. Do not stop installed services to free a development port.

## Optional account and owner features

The basic public preview needs no Google credentials. [Google accounts](docs/google-accounts.md), [owner tools](docs/owner-analytics.md) and [event submissions](docs/event-submissions.md) describe their separate configuration and private storage boundaries.

`python -m backend.app` reads its environment; it does not automatically load `.env`. Keep populated settings in an ignored private file, preserve existing secrets and never source a template over a configured instance. Load a trusted private file only in the backend terminal:

```bash
set -a
source ./.env
set +a
```

Set `COMMUNIT_PUBLIC_ORIGIN` to the exact frontend origin when enabling account/submission features. The Google callback is that origin plus `/api/account/google/callback`. Email transports are separate from sign-in. Ordinary Google signup grants no owner access. Do not load backend secrets into frontend builds or collection jobs.

The isolated integration configurations under `frontend/playwright.*.config.ts` use disposable storage and provider mocks. See their feature guides for commands; do not point them at real private stores.

## Contact, sharing and deployment

Contact/correction links default to **communit.philippines@gmail.com**. `VITE_CONTACT_EMAIL` overrides this public build-time address; blank/invalid values hide contact UI. Set `CONTACT_TEST_EMAIL` to match for contact tests. These links open a visitor’s email draft and do not send mail automatically.

Share links use the current site’s `/?event=<saved-id>` URL. Localhost links remain local. Flask can inject event metadata into its production frontend response; Vite development HTML is generic. The separate [static snapshot build](docs/vercel-static-preview.md) generates homepage and per-event metadata from existing public JSON.

Sources reads the public catalogue on demand without collection. Collection, learning review and deployment are separate operations: consult [source admission](docs/source-index.md), [learning review](docs/learning-auto-review.md), [deployment preparation](deploy/README.md) and [readiness limits](docs/readiness-qualification.md).

Saved history, benchmarks, scheduled stores and private databases are outside routine setup or cleanup. The [project handoff](PROJECT_CONTEXT.md) contains dated workspace checkpoints; this guide describes fresh setup rather than assuming their local state.
