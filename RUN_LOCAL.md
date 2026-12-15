## Compact mobile location preview · December 11, 2026

Open http://127.0.0.1:5213/#locations. Start with
`python3 data/location-mobile-2026-12-11/serve.py` after the isolated build documented
in `data/location-mobile-2026-12-11/review.md`. Comparison: `?footer=before#locations`.
Saved public data only; writes rejected. Main source updated, production unchanged.

## Location drill-down publication · December 11, 2026

The approved area/city browser is live. Fixture preview5212 remains available;
temporary release candidate5216 is stopped. Startup for5212 is unchanged below.
Release evidence: `data/location-drilldown-live-2026-12-11/review.md`.

## Area-to-city preview · December 11, 2026

Open http://127.0.0.1:5212/#locations. Saved public fixtures only; startup, isolated
build and browser checks: `data/location-drilldown-2026-12-11/review.md`.
Serve with `python3 data/location-drilldown-2026-12-11/serve.py` from repository root.
Stop only that process; earlier previews remain available. Main source updated,
main dist/production unchanged.

## Location browser prototype · December 11, 2026

Open http://127.0.0.1:5209/#locations. Fixture-only saved December10 public events,
local images and advancing snapshot clock; no backend or private data.
Build: `python3 frontend/prototypes/location-browse/build.py`.
Serve: `python3 frontend/prototypes/location-browse/serve.py`.
Uses its own ignored `data/location-browse-2026-12-11/frontend` and `build/`,
existing frontend dependencies and `.tools/node/bin`. Main source/dist unchanged.
Detached PID is in `data/location-browse-2026-12-11/server.json`; verify its command
before stopping only that process. Earlier previews remain untouched.
Details, checks and scope: `frontend/prototypes/location-browse/README.md`.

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

It builds into disposable `data/beta-build/`, starts a production preview on `127.0.0.1:5180`, runs Chromium checks with API fixtures and stops that preview. An occupied port fails the command. It does not overwrite `frontend/dist/` or use an existing API.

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

Contact and correction links open the browser form at `/?view=contact`. Corrections carry the saved event ID. Messages and event suggestions require CAPTCHA for guests and accounts, and use the existing dedicated private submissions store. SMTP alerts share a cap of 3/hour and 10/24 hours; accepted items remain available in the owner dashboard. `VITE_CONTACT_EMAIL` no longer controls these links. See [intake, CAPTCHA and limits](docs/event-submissions.md).

The feature is live at https://communit-ph.tech/?view=contact. The live release was built from current Azure sources with only this feature merged; unrelated local work remains local. For the disposable December 10 preview in this workspace, `http://127.0.0.1:5192/?view=contact` serves a labeled disposable preview with a test CAPTCHA and email disabled. Its ignored script is `data/contact-intake-2026-12-09/preview.py` (the task started December 9); start with `.venv/bin/python data/contact-intake-2026-12-09/preview.py`. Stop only that preview process when done. It uses temporary storage, never the real private databases.

Share links use the current site’s `/?event=<saved-id>` URL. Localhost links remain local. Flask can inject event metadata into its production frontend response; Vite development HTML is generic. The separate [static snapshot build](docs/vercel-static-preview.md) generates homepage and per-event metadata from existing public JSON.

Sources reads the public catalogue on demand without collection. Collection, learning review and deployment are separate operations: consult [source admission](docs/source-index.md), [learning review](docs/learning-auto-review.md), [deployment preparation](deploy/README.md) and [readiness limits](docs/readiness-qualification.md).

Saved history, benchmarks, scheduled stores and private databases are outside routine setup or cleanup. The [project handoff](PROJECT_CONTEXT.md) contains dated workspace checkpoints; this guide describes fresh setup rather than assuming their local state.

## Workspace-only calendar visual preview

The local calendar and navbar search/filter refinement can be viewed at `http://localhost:5186/`
while its local preview process is running. It uses labeled sample events with varied interests and attendance options,
and no backend/private storage. Search and filters affect only these sample events. Its ignored build and fixture script exist only in this
workspace; this is not a fresh-clone setup.

Start with `python3 data/calendar-scroll-2026-12-09/serve.py` and stop with Ctrl+C.
For the background instance started in this session, inspect the PID recorded in
`data/calendar-scroll-2026-12-09/server.pid` before stopping that specific process.
The log is alongside it. This preview does not publish or change the live site.

## Calendar email reminder prototype · December 10, 2026

Open http://127.0.0.1:5198/#events. The lilac reminder is separate below the calendar
and stays visible when the phone calendar is collapsed. This is a saved-public-
fixture build with synthetic accounts and no backend.

```sh
python3 frontend/prototypes/calendar-email-reminder/build.py
python3 frontend/prototypes/calendar-email-reminder/serve.py
```

Server binds loopback5198. Stop with Ctrl+C or terminate only its verified PID
(PID70604 at the current handoff). Other previews remain running. Before comparison,
synthetic account states, verification command and isolation details are in
`frontend/prototypes/calendar-email-reminder/README.md`. Main/live are unchanged;
no real sign-in, account writes or email are available.

## Consistent mobile listing preview · December 10, 2026

Main-source mobile refinement is available on http://127.0.0.1:5204/#events.
See [startup and comparison](frontend/prototypes/mobile-listing/README.md).
This detached server serves an isolated build, saved public events and synthetic
accounts; writes are rejected. It does not use a backend or private stores.

## Account welcome preview · December 10, 2026

Open http://127.0.0.1:5205/?view=account&preview_account=guest . Add
`&layout=before` for the deployed comparison. Build/start/stop instructions:
[account welcome README](frontend/prototypes/account-welcome/README.md).
This loopback fixture server rejects all writes and sign-in; no backend/private
stores or mail are connected. Existing previews5202–5204 stay independent.
