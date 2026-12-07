## Current automatic learning preview · December 4, 2026

Main **5173 → 5002** serves `data/learning-auto-review-2026-12-04/preview.sqlite3` with its `sources.json` and manual collection disabled. API PID observed **155827**; reverify. Six learning entries and the same 41 event IDs were confirmed at activation. Earlier snapshots remain intact.

This API additionally sets `CTF_LEARNING_REVIEW_DATABASE` to the absolute path of `data/search-motion/local-preview.sqlite3`. This is an explicit **read-only learning review overlay** from the existing daily job, not a new event database or collection trigger. Scheduled review results supersede each preview policy after its first scheduled attempt, including suspension/expiry. Event/manual entries remain in the preview database. Installed service/timer and scheduled DB were not modified. Omit this variable for fully isolated previews. See [automatic review operation](docs/learning-auto-review.md).

## Learning discovery and review · December 4, 2026

Official AWS, IBM, GitHub and Microsoft catalog discovery is wired into the
community profile and the existing daily collector. New entries remain internal
review candidates; no automatic card publication. Cisco remains disabled because
its catalog could not be read through the permitted renderer. Microsoft catalog
rendering uses the same installed Playwright/Chromium prerequisites described
below. Read [learning discovery](docs/learning-discovery.md) for report and review
commands, qualification evidence, budgets and the separate served/scheduled
databases. Initial review data is in `data/learning-discovery-2026-12-04/`.

## Collector browser dependency · December 4, 2026

The admitted AWS Builder directory uses `scripts/read-aws-public.cjs` through the normal Python collector. It needs the existing frontend Playwright package and Chromium binary, both already present in this workspace. A fresh environment needs the normal frontend dependency install plus `npm --prefix frontend exec -- playwright install chromium`. The renderer prefers `.tools/node/bin/node`, then Node on PATH. Missing dependencies, unreadable public pages and access restrictions produce an explicit failed source, never a healthy-empty result. Each rendered page is bounded to 60 seconds and the AWS source to a 150-second rendering budget; normal HTTP checks also consume that budget.

The existing 06:00 Asia/Manila job automatically inherits `aws-builder-ph` and `ai-build-day-calendar`. It still writes `data/search-motion/local-preview.sqlite3`; main 5173 → 5002 still serves the separate Ignite/AWS preview below. The enhancement did not start/reinstall a service, redirect a database or activate the isolated `data/collector-upgrade-2026-12-04/normal-copy.sqlite3` validation copy. Reloading the preview does not collect or synchronize data.

## Current main layout · December 3, 2026

Main http://127.0.0.1:5173/ now uses the approved compact listing/calendar layout without filters, shared with `/prototypes/no-filters.html`. Events / Courses / Sources navigation stays on main. This is a frontend adoption only; the existing 5173 → 5002 saved-data preview and all service/database boundaries below remain unchanged.

## Current reviewed-additions preview · December 3, 2026

Main 5173 → API 5002 serves `data/ignite-aws-additions-2026-12-03/preview.sqlite3` using `data/ignite-aws-additions-2026-12-03/sources.json`. Observed PID 114223 must be reverified before stopping. Manual fetch remains disabled. This snapshot adds the reviewed AWS Cebu event and Microsoft Ignite digital-lab offer. Existing services and scheduled database are unchanged; there is no synchronization. Prior snapshot preserved. See the latest PROJECT_CONTEXT checkpoint for evidence and expiry rules.

<!-- December 3 adoption: main / now uses the complete cobalt refinement, shared with /prototypes/warm-refined.html. /prototypes/warm-discovery.html retains the earlier neutral comparison. Startup and data boundaries below are unchanged. -->

## Current opportunity-discovery preview · December 3, 2026

Main 5173 → API 5002 serves `data/opportunity-normalization-2026-12-03/preview.sqlite3`, observed PID 104277 (reverify first). Sources remain `data/local-preview-sources.json`, manual collection off. 43 public events / 18 Upcoming and two standing programs. Prior snapshot retained; installed services and scheduled DB unchanged and separate. Reload reads saved data only.

Read-only backfill, source-mix and internal confirmation report:

```bash
.venv/bin/python -m backend.opportunity_report \
  --database data/opportunity-normalization-2026-12-03/preview.sqlite3 \
  --config data/local-preview-sources.json \
  --output data/opportunity-normalization-2026-12-03/backfill-and-review.json
```

This uses SQLite read-only mode, makes no network requests and never promotes candidates. Inspect `needs_confirmation` for official article leads and `manual_sources` for blocked/manual routes. Verify identity, PH access, dates or self-paced availability, benefits, costs and eligibility before source/parser admission. Submitted email drafts are not stored by the site; review received suggestions separately. Never fabricate event dates for ongoing programmes or auto-publish a submitted URL.


## Current paid-training exclusion preview · December 3, 2026

Main 5173 → API 5002 serves `data/paid-training-exclusion-2026-12-03/preview.sqlite3`, with 43 retained public events / 18 Upcoming and one global opportunity. PID 101058 is a direct detached API process; reverify before stopping. Configuration remains `data/local-preview-sources.json`, manual fetch disabled. Five paid training records are hidden; history and the prior snapshot are preserved. Logs, activation and verification are under the same new directory. Installed services and scheduled database remain unchanged and separate. Reload reads saved data only.


## Current global-opportunities preview · December 3, 2026

Main 5173 → API 5002 uses `data/global-opportunities-2026-12-03/final-preview.sqlite3`, a preserved-copy extension of the diversification snapshot below. Observed API PID 100309; reverify before acting. 48 public events / 23 Upcoming remain, plus one separate ISC2 program via `/api/opportunities`. Sources config and manual-fetch-disabled setting unchanged. Reload reads saved offers, never collects. Terms older than seven days or past their deadline hide. Prior snapshots remain intact. Logs and activation metadata: `data/global-opportunities-2026-12-03/`.

The installed 06:00 Manila collector still writes `data/search-motion/local-preview.sqlite3` and now inherits the two approved program/watch definitions. Its database remains distinct from the served preview; no service changes or synchronization were introduced.

# CommunIT: run and stop locally

Run these commands from the **repository root** (the directory containing `backend/`, `frontend/` and this file), regardless of its folder name. Start each terminal there. The preview uses a separate saved database; it does not run discovery or change installed services.

| Process | Default address | Stop |
| --- | --- | --- |
| Flask preview API | http://127.0.0.1:5001/api/events | Ctrl+C in its terminal |
| Vite frontend | http://127.0.0.1:5173 | Ctrl+C in its terminal |

### Current diversified preview · December 3, 2026

Main **5173 → 5002** now serves **`data/source-diversification-2026-12-03/preview.sqlite3`**, a read-only backup of the recovery snapshot below, enriched by normal isolated collection from the newly qualified ISACA Manila recurring calendar. It contains 48 retained public listings, 23 Upcoming at activation. All 46 prior public IDs remain. API observed PID **90063** is detached, not installed as a service; reverify before stopping. Configuration stays `data/local-preview-sources.json` with `CTF_ENABLE_MANUAL_FETCH=0`. Logs, activation and browser checks are in `data/source-diversification-2026-12-03/`.

The daily 06:00 Asia/Manila job still collects into **`data/search-motion/local-preview.sqlite3`** and inherits the updated community profile. Scheduled and served databases remain separate, as before this change; no synchronization or timer redirection was installed. Routine preview setup must not write that scheduled database. See `docs/source-diversification-2026-12-03.json` for source admission and validation.

### Previous local recovery · December 3, 2026

The API process on 5002 had stopped while Vite 5173 remained running, causing `/api/events` proxy failures. Restarted the API on 5002 using **`data/backend-recovery-2026-12-03/preview.sqlite3`**, a fresh read-only backup of the previously served **`data/community-tool/preview.sqlite3`**. Set `CTF_SOURCES` to `data/local-preview-sources.json` and `CTF_ENABLE_MANUAL_FETCH=0`. Vite still targets `http://127.0.0.1:5002`.

This is an isolated preview snapshot; the existing scheduled collection job and its working-board database were not redirected or started. API logs/PID and verification evidence are under `data/backend-recovery-2026-12-03/`. Reverify the PID before acting. Direct API and Vite proxy both returned HTTP 200 and 46 public events at recovery. The process is detached from the command terminal, not installed as a service.

### Adopted neutral main design · December 3, 2026

Open **http://127.0.0.1:5173/** for the adopted neutral event-discovery design. **http://127.0.0.1:5173/prototypes/warm-discovery.html** retains the same presentation as a prototype entry. It uses the existing saved API and requires no collection or additional server. The fixed canvas theme leaves main appearance preferences untouched. Date chips filter saved upcoming listings; visible interest and attendance choices are in the right sidebar. Selected filters toggle off on a second tap. See [scope, design and explicit build instructions](docs/warm-discovery/README.md).

```bash
COMMUNIT_DESIGN_ROUTE=/ PLAYWRIGHT_BASE_URL=http://127.0.0.1:5173 \
npm --prefix frontend run test:e2e -- e2e/warm-discovery.spec.ts
```

## 1. Install dependencies

Use Python 3.12+ and Node 22.12+ with npm available on your PATH.

```bash
python3 -m venv .venv
.venv/bin/python -m pip install -r requirements.txt
npm --prefix frontend ci
```

Existing environments can reuse installed dependencies when they match the requirements and lockfile. `.venv/`, `.tools/`, `node_modules/`, SQLite files and `data/` are ignored; their presence in another developer's workspace is not part of a fresh clone.

This workspace also has an official, checksum-verified Node 22.23.5 runtime at `.tools/node` (added November 27, 2026). If `node --version` reports the system Node 18, select the local runtime in each frontend/check terminal before running npm:

```bash
export PATH="$PWD/.tools/node/bin:$PATH"
node --version
```

Fresh clones still need their own compatible Node installation.

## 2. Prepare an isolated preview

A fresh clone has **no saved event database**. Obtain a populated SQLite snapshot from a previous CommunIT collection or a maintainer. It must contain this application's `events`, `announcements` and `sources` tables; an empty or unrelated SQLite file will not work. If you do not have a snapshot, stop here: dependency installation alone cannot populate the board. Collection is separate from this quickstart.

Replace the example source path with your saved snapshot. Keep source and destination different:

```bash
.venv/bin/python -m backend.prepare_preview \
  --source /absolute/path/to/saved-events.sqlite3 \
  --destination "$PWD/data/local-preview.sqlite3"
```

The helper reads the source in read-only mode, copies committed records with SQLite's backup API and prints the resulting counts. It repairs a missing/empty preview, reuses an already populated preview, and rejects a missing/empty/invalid source when a copy is needed. For an intentional replacement, stop the preview backend first and repeat the command with `--replace`; the existing destination is backed up under `data/preview-backups/` before replacement.

Always supply `--source` here. Its omitted default is `data/ctfinder.sqlite3`, the main database, which this setup does not use. Never use that main path or an original benchmark snapshot as the preview destination.

Create the local configuration below. Its relative `extends` resolves from the file in `data/`, so it also works if the checkout is moved or renamed. It retains the community profile and a 45-day listing window; loading source metadata does not collect events.

```bash
.venv/bin/python - <<'PY'
import json
from pathlib import Path
path = Path('data/local-preview-sources.json')
path.parent.mkdir(parents=True, exist_ok=True)
path.write_text(json.dumps({
    'extends': '../sources.community.json',
    'sources': [],
    'listing_window_days': 45,
}, indent=2) + '\n')
PY
```

## 3. Start the backend — terminal 1

```bash
CTF_DATABASE="$PWD/data/local-preview.sqlite3" \
CTF_SOURCES="$PWD/data/local-preview-sources.json" \
CTF_ENABLE_MANUAL_FETCH=0 PORT=5001 \
.venv/bin/python -m backend.app
```

Check **http://127.0.0.1:5001/api/health**. Set `CTF_DATABASE` explicitly before every backend launch: startup initializes schema, reconciles source metadata and deletes events whose seven-day retention has elapsed in the selected database. Keep the snapshot original untouched and serve only the preview copy. Restart this process after backend or runtime collection configuration changes. Public source-credit metadata alone is read on each `/api/public-sources` request and needs no restart once this endpoint is available.

### Current restart · November 29, 2026

After the requested laptop restart, main **5173 → 5002** uses **`data/search-motion/local-preview.sqlite3`**, prepared from the previous isolated `data/event-retention-2026-11-28/preview.sqlite3` snapshot (69 saved operational rows before startup maintenance). The original snapshot is preserved. Manual collection remains disabled; no collector or installed service was started. Health and frontend HTTP checks passed. Runtime logs/evidence: `data/search-motion/`. Reverify ports/processes before stopping anything.

The API command for this restart is:

```bash
CTF_DATABASE="$PWD/data/search-motion/local-preview.sqlite3" \
CTF_SOURCES="$PWD/data/local-preview-sources.json" \
CTF_ENABLE_MANUAL_FETCH=0 PORT=5002 \
.venv/bin/python -m backend.app
```

The main frontend command remains `VITE_API_TARGET=http://127.0.0.1:5002 npm --prefix frontend run dev -- --port 5173 --strictPort`, with Node 22.12+ on PATH. Both previews are intentionally left running for the user. The November 28 paths below are prior checkpoints.

### Philippine scope update · November 29, 2026

International listings and broad sources are now disabled for the community profile. The local API was restarted on **5002**, still using `data/search-motion/local-preview.sqlite3` and `data/local-preview-sources.json`; Vite remains on **5173**. Saved public events changed from 57 to 43 (23 Upcoming / 20 Past at verification). Existing event/announcement/revision history is unchanged, with a read-only pre-change backup at `data/ph-only-2026-11-29/before.sqlite3`. The next scheduled job reads the narrowed inherited profile automatically. No live collection or service/schedule change was performed. Evidence and the observed replacement API PID are under `data/ph-only-2026-11-29/`; reverify before stopping it.

### Luma calendar-ID fix activation · November 29, 2026

Restarted only the local API on **5002**, retaining `data/search-motion/local-preview.sqlite3` and `data/local-preview-sources.json`, after the requested Luma verification fix. Vite remains **5173 → 5002**; observed PID **28897** must be reverified. API/proxy agree on 47 saved public events. All operational event/history/run tables and installed collection units remain unchanged; no working-board collection or insertion was performed. The next ordinary collection uses the updated parser, with the same daily 06:00 PHT schedule. Backup and activation audit: `data/benchmark-nj609xeu-2026-11-29/activation/`. [Benchmark and timing limits](docs/benchmark-luma-nj609xeu-2026-11-29.md).

### Backend upgrade activation · November 29, 2026

The requested discovery upgrade is active in local API **5002**, still on `data/search-motion/local-preview.sqlite3` and `data/local-preview-sources.json`; Vite remains **5173 → 5002**. Observed replacement API PID **27374** must be reverified before use. The inherited profile now has **19 enabled / 21 disabled** routes, including provisional ICT Davao/AICD monitors. Event/history/run tables are unchanged and a pre-restart backup is retained at `data/backend-upgrade-2026-11-29/activation/before.sqlite3`. The live board was not collected during the upgrade: the next existing **06:00 PHT** job will populate newly discovered events and refresh corrected fields. The local API and proxy agree on 47 saved public events. See [the upgrade report](docs/backend-upgrade-2026-11-29.md) for benchmark results and remaining coverage limits. Installed units and schedule remain unchanged.

### Current daily collection · November 29, 2026

At the user's request, the installed **`ctfinder-ph-collect.timer`** now refreshes this board **daily at 06:00 Asia/Manila**, retaining persistent missed-run catch-up and the 15-minute collection timeout. Its service uses this **CommunIT checkout**, explicitly selects **`data/search-motion/local-preview.sqlite3`**, and loads **`data/local-preview-sources.json`**, which inherits the current community profile (19 enabled routes after the November 29 backend upgrade). This database is now the scheduled working board, not a frozen snapshot. The protected `data/ctfinder.sqlite3` and older snapshot copies remain untouched.

The timer was verified enabled/active/waiting, with its next run **November 30 at 06:00 PHT**. Installation did not trigger a collection; the previous trigger timestamp stayed unchanged. Browser manual collection remains disabled. Reloading the site reads the saved result after a collection completes; it does not start collection or provide live push. The saved run report is **`data/last-community-collection.json`**, created by the manual run below and replaced on subsequent runs.

The collector can be staged for review or explicitly reinstalled with the new helper. First verify the database used by the running API; if that path changes, update the collector target too. Use a new output directory each time:

```bash
.venv/bin/python scripts/install-collection-timer.py \
  --database data/search-motion/local-preview.sqlite3 \
  --config data/local-preview-sources.json \
  --output-dir data/collection-timer-review
```

Add `--install` to an explicitly authorized installation command, using another new output directory. The helper validates the selected existing database read-only, loads the full source profile, checks units with `systemd-analyze`, backs up previous collection units, reloads systemd and restarts only the timer. It refuses the protected main database and a currently running collector. Restarting a persistent timer can trigger a missed run; this installation was verified to leave the next run tomorrow. The helper does not change the web service. Routine preview startup must not invoke either installer. The older `scripts/install-services.sh` installs the legacy web/default-profile setup and is not the installation path for this board.

Read-only status and log checks:

```bash
systemctl --user list-timers ctfinder-ph-collect.timer --no-pager
systemctl --user status ctfinder-ph-collect.service --no-pager
journalctl --user -u ctfinder-ph-collect.service -n 60 --no-pager
```

The collection service is normally inactive between runs. Evidence and previous units: `data/collection-timer-2026-11-29/`. This update did not restart the API/Vite processes or modify the separate legacy web unit. That old web unit was observed failing to execute its old checkout; it remains a separate service-cleanup issue and is not the process serving the current board.

**Manual refresh completed November 29, 4:51 PM PHT:** the user explicitly requested a collection, so the same installed job was started with `systemctl --user start --no-block ctfinder-ph-collect.service`. It succeeded against the current board database. At verification the API and frontend proxy returned **27 Upcoming / 20 Past**, including ConnectHER. The effective Philippine profile had 17 enabled routes, with 15 ok/two partial outcomes, and 21 disabled routes. These are dated observations, not guaranteed future counts. Latest report: `data/last-community-collection.json`; preserved pre-run backup and checks: `data/manual-refresh-2026-11-29/`. The daily schedule remains 06:00 PHT. Starting this service makes public network requests and updates the working database; use it only for an explicitly requested manual collection, not ordinary preview startup or display checks.

### Prior adopted preview · November 28, 2026

The current retention preview uses **`data/event-retention-2026-11-28/preview.sqlite3`**, copied read-only from the preserved `data/public-source-catalogue/preview.sqlite3`, on API **5002**. It preserves the saved timezone-grouping, provincial and duplicate-reconciliation work; no new collection was run. Main Vite **5173** now targets this updated API. The older API on 5001 and its original snapshot were left untouched. To restart the current API, use:

```bash
CTF_DATABASE="$PWD/data/event-retention-2026-11-28/preview.sqlite3" \
CTF_SOURCES="$PWD/data/local-preview-sources.json" \
CTF_ENABLE_MANUAL_FETCH=0 PORT=5002 \
.venv/bin/python -m backend.app
```

Use `VITE_API_TARGET=http://127.0.0.1:5002` for the current main frontend instead of the default 5001 in step 4. Reload reads the saved event projection without collection. Current frontend process/evidence records are in `data/source-sharing-adoption/`; the current API log, copy/retention record and checks are in `data/event-retention-2026-11-28/`. Always inspect the current process before stopping a recorded PID. A fresh clone still needs the explicitly supplied populated snapshot from step 2. Installed services and schedules remain unchanged.

### Event retention and public dates

The board has **Upcoming** and **Past** only. Listings require their own resolved start/event date; deadlines and parent-event dates do not qualify. Undated/unresolved leads remain internal and have no public permalink or archive tab. Dated listings keep useful venue/eligibility review notes.

Cleanup physically deletes expired event rows and attached announcements, revisions, discovery links and publisher relationships. A precise end expires seven days after that instant. A date-only end keeps its whole Manila day plus seven full following days. **If no end exists, use the start’s Manila calendar day** in the same way: a November 1 start without an end expires November 9 at 00:00 PHT. Contradictory/malformed ends remain unresolved rather than being replaced. Opaque retirement hashes prevent collection from restoring the deleted records; source/publisher records remain.

Maintenance runs at API startup, listing/permalink requests and before/after collection. Deletion executes on the next trigger after expiry; an idle/offline process is not a timer. Browser cache version 2 also removes expired listings while open or when the page regains focus; version 1 is discarded. No service or schedule was installed. For cloud hosting, scheduled maintenance must be part of deployment if expiry must run while the app receives no traffic or collections.

Always copy a useful saved snapshot before startup: the new retention policy can delete records from the selected working database. Historical snapshots, benchmark artifacts and run-report JSON remain unchanged. SQLite can reuse freed pages; event deletion does not guarantee a smaller database file. `data/event-retention-2026-11-28/preview-retention.json` records the current isolated copy’s deletion and integrity checks.

## 4. Start the frontend — terminal 2

```bash
VITE_API_TARGET=http://127.0.0.1:5001 \
npm --prefix frontend run dev -- --port 5173 --strictPort
```

Open **http://127.0.0.1:5173** for the user-selected Explore design with the full-screen intro, native scroll to listings and the Filters reveal (search, interest, attendance and section tabs) beside the event count. The calendar is omitted. Vite proxies `/api` to the preview backend and updates frontend edits without a build. Reload the page to check saved records; the Directory updates section and its refresh button were removed at the user's request. Loading failures still offer **Retry**; there is no public collection button or source-health panel.

**Event sharing:** the single **Share** button copies/shares `/?event=<saved event id>` on the current origin. **View organizer’s page** remains the separate outbound link. Localhost links are for local checks. Direct links and reloads work in Vite; event-specific social preview metadata is injected by Flask when it serves a production build, so Vite's initial HTML remains generic. No additional API route, collection or startup variable is required.

### Public contact inbox

**Report a correction** in event reading and **Contact us** in the board, event-reading and source-page footers default to the user-approved public inbox **communit.philippines@gmail.com**. The default is in `frontend/src/contact.tsx` and works in normal Vite sessions and production builds without another environment variable.

For a different approved public inbox, set `VITE_CONTACT_EMAIL` when starting Vite or building. An explicitly empty or invalid override hides all contact links and explanatory copy; leaving the variable unset uses the project default. This value is compiled into the public frontend, so never use a private address or secret. Restart your own Vite process after changing an environment override, or rebuild and serve the new assets for production. The normal default build is:

```bash
npm --prefix frontend run build
```

The contact browser suite expects the approved project default unless `CONTACT_TEST_EMAIL` is set to match a custom preview inbox. To check the disabled state, explicitly set both the frontend's `VITE_CONTACT_EMAIL` and the test runner's `CONTACT_TEST_EMAIL` to empty strings.

These are ordinary email links. The correction draft includes the saved event title, its current-site `/?event=<saved event id>` link and prompts for a correction and supporting link; the visitor reviews and sends it through their email app. No mail server, automatic send, removal automation, backend restart or collection is involved.

**Shutdown:** press Ctrl+C in each preview terminal. Stop only processes you started. Do not rely on historical PID files or stop an installed service to free a development port. If ports are occupied, choose unused ports and keep `PORT`, `VITE_API_TARGET`, the Vite `--port` and the browser-test URL consistent.

### Intro design adopted on the main app

No `VITE_INTRO_PREVIEW` flag is required. Main 5173 and normal production builds include the adopted intro. If the earlier 5176 Vite process is still running, it serves the same main design; stop only its terminal with Ctrl+C when no longer needed. Reference and adoption notes: [intro design](docs/intro-preview/README.md).

### Sources & method in the main app

The approved reading page ships through the main entry and normal production build. Open [Sources & method](http://127.0.0.1:5173/?view=sources) from the intro's top-right link beside Philippine Time. The masthead link precedes Philippine Time on desktop and stacks above it on phones. Back/Escape/history restore the opening link and original scroll; direct visits and full source-page reloads fall back to the masthead link at the top of the board. Source code is `frontend/src/source-sharing.tsx/.css`; the former prototype HTML is only a Vite alias to `main.tsx`. No preview flag is needed. [Metadata workflow, disclosure boundary and verification](docs/source-sharing-prototype.md).

Prepare its database once using an explicitly supplied populated snapshot, following step 2. In this workspace the source used was `data/timezone-preview.sqlite3`; a fresh clone needs its own snapshot. Keep source and destination different, and reuse `data/local-preview-sources.json` from step 2:

```bash
.venv/bin/python -m backend.prepare_preview \
  --source /absolute/path/to/saved-events.sqlite3 \
  --destination "$PWD/data/public-source-catalogue/preview.sqlite3"
```

The current API is already running on 5002. After stopping only your own instance, its restart command is:

```bash
CTF_DATABASE="$PWD/data/event-retention-2026-11-28/preview.sqlite3" \
CTF_SOURCES="$PWD/data/local-preview-sources.json" \
CTF_ENABLE_MANUAL_FETCH=0 PORT=5002 \
.venv/bin/python -m backend.app
```

Vite terminal, with Node 22.12+ on PATH:

```bash
VITE_API_TARGET=http://127.0.0.1:5002 \
npm --prefix frontend run dev -- --port 5173 --strictPort
```

The catalogue uses the resolved `CTF_SOURCES` profile. Add approved `public_listing` metadata during source admission; the next opening/reopening or **Refresh sources** reads additions, edits and removals without collection, rebuilding or restarting. There is no automatic polling while idle. No source submissions are enabled. Stop only your own terminals with Ctrl+C when done; current process records are under ignored `data/source-sharing-adoption/` and must be reverified before stopping a PID. Port 5178, if still running from the prototype, serves the same adopted main app and is no longer required.

```bash
PLAYWRIGHT_BASE_URL=http://127.0.0.1:5173 \
npm --prefix frontend run test:e2e -- e2e/source-sharing.spec.ts
```

### Event-finding opening adopted on main

Open **http://127.0.0.1:5173/** for the adopted “Find tech events. Meet your community.” opening. It ships through the existing IntroBoard and normal production build, retaining Sources & method and the shared directory. The former `/prototypes/event-finder.html` URL is a Vite alias to this same main entry. No extra server, flag, database or collection is needed. [Scope and adoption record](docs/event-finder-prototype.md).

### Light/dark appearance adopted on main

Open **http://127.0.0.1:5173/** on the existing Vite process and isolated API. The main entry and normal production build now include the approved light/dark appearance; `/prototypes/dark-mode.html` is a Vite alias to the same entry. No extra server, flag, database preparation or collection is needed. The current setup remains **5173 → 5002** with `data/event-retention-2026-11-28/preview.sqlite3` and manual collection disabled.

A fresh tab starts light even when the operating system uses dark mode. The quiet sun/moon button at the top right of the intro, event reading or Sources & method switches appearance. Its accessible name and native tooltip say **Switch to dark mode** or **Switch to light mode**. `communit:theme` in `sessionStorage` remembers the choice in that tab; `frontend/public/appearance-init.js` restores it before the app module loads. Blocked storage leaves switching usable. The old prototype storage key is no longer read.

The 620ms circular reveal preserves page position, filters and reading context; the posters keep moving continuously through the native reveal. Theme changes do not pause or reset the showcase; its usual reading/offscreen/hidden-tab pauses and static reduced-motion state remain. Older browsers use a 420ms color fade. Reduced motion, forced colors and hidden tabs switch immediately; restoring a preference does not animate. Original poster colors remain on light backing. [Implementation and adoption evidence](docs/dark-mode-prototype.md).

Run the focused main-app checks against the existing Vite process:

```bash
PLAYWRIGHT_BASE_URL=http://127.0.0.1:5173 \
npm --prefix frontend run test:e2e -- e2e/appearance.spec.ts
```

### Archived design alternatives

The Minimal/Expressive/Compact comparison and the map/showcase experiment (including all eight backgrounds) were retired on November 28, 2026. Their exclusive source, assets and browser checks are preserved in the [dated design archive](archive/design-experiments/2026-11-28/README.md). The [cleanup reminder](docs/design-cleanup.md) lists candidates for later deletion and records older evidence retained in place.

Use **5173** for the adopted app. `VITE_DESIGN_PREVIEWS` and `VITE_MAP_HERO_PREVIEW` no longer activate alternatives, and `design`/`heroBg` query parameters do not change the opening. Do not start an extra server with the old flags expecting an archived design. Revisiting one requires deliberate restoration in a separate checkout, as described in the archive, plus fresh checks against the existing isolated API. No separate backend, collection or database is required.

### Main intro and directory checks

No intro or Explore preview flag is needed. The normal 5173 command above serves IntroBoard with the shared Explore directory, and production builds include it. If the earlier 5175 process remains running, it serves the same main design; stop only its own terminal with Ctrl+C when no longer needed.

Run the current main-board checks:

```bash
PLAYWRIGHT_BASE_URL=http://127.0.0.1:5173 \
npm --prefix frontend run test:e2e -- e2e/intro-board.spec.ts e2e/explore-board.spec.ts e2e/event-retention.spec.ts
```

The five intro and 19 Explore checks are part of the ordinary suite, with no opt-in test flag. Older Compact-specific tests retain historical selectors and are not a main-app gate; full historical suite migration remains separate. The three experiment-only comparison/map/background specs are archived outside the normal test directory. The same isolated API on 5001 supplies saved listings; no database preparation or collection is needed for the visual switch.

## Checks

Backend tests do not require running preview servers or a saved snapshot: they use temporary fixtures and fake source transports, not live discovery. An explicit fallback database keeps accidental default connections away from the main database:

```bash
mkdir -p data/local-checks
CTF_DATABASE="$PWD/data/local-checks/test-default.sqlite3" \
CTF_ENABLE_MANUAL_FETCH=0 \
.venv/bin/python -m pytest -q
```

Build into ignored verification output, leaving any installed `frontend/dist` alone:

```bash
npm --prefix frontend run build -- --outDir ../data/local-checks/build
```

With the preview servers above running and a compatible Playwright Chromium browser installed:

```bash
PLAYWRIGHT_BASE_URL=http://127.0.0.1:5173 \
npm --prefix frontend run test:e2e -- e2e/intro-board.spec.ts e2e/explore-board.spec.ts e2e/event-retention.spec.ts
```

Set `PLAYWRIGHT_BASE_URL` to the **frontend actually running**. For example, use `http://127.0.0.1:5174` if Vite was started on 5174. The repository's Playwright default is 5000; omitting the override can hit an unrelated service. Some browser checks use the normal API and need populated saved listings; route fixtures alone do not cover the entire suite. If Chromium is missing, install the version expected by the locked Playwright dependency with `npm --prefix frontend exec -- playwright install chromium`.

## Separate maintenance and historical evidence

Collection is not required to start or verify the frontend. When explicitly collecting community events, follow [source-admission rules](docs/source-index.md) and use the community profile with a separate database:

```bash
CTF_DATABASE="$PWD/data/community-check.sqlite3" \
.venv/bin/python -m backend.collect \
  --config sources.community.json \
  --report data/community-check-report.json
```

This command makes public network requests. Use a new path for a fresh evaluation; reuse retains discoveries, first-seen timestamps and cooldowns. Inspect the saved report for blocked sources, rate limits and partial results. It does not modify deployment defaults or schedules.

The community profile uses `listing_scope: philippines`: Philippine community events, in person and online. Saved `international_online` records are hidden from listings/permalinks and rejected from new admission; stored history is retained. Devpost, Conf42, Global Hack Week and Agora are disabled, Cerebras and worldwide search groups removed. `online_scope: public` remains for otherwise eligible PH-grouped online events, with unconfirmed geographic eligibility shown as a review note. It does not require a literal worldwide-access statement or invent one. The inherited default CTF configuration keeps its stricter scope. Loading this configuration alone does not add or reverify saved events.

The qualified `luma-public-search` route is enabled and free-only: four anonymous Tech/AI searches, rotating across seven PH cities plus nationwide queries, with at most 60 primary/ownership page checks per run. Dates are checked on event pages; the separate disabled web-search candidate also generates current month/year templates automatically. No API key is needed. To collect only this route into an explicitly chosen isolated database:

```bash
CTF_DATABASE="$PWD/data/community-check.sqlite3" \
.venv/bin/python -m backend.collect \
  --config sources.community.json --source luma-public-search \
  --report data/community-search-report.json
```

The CLI reconciles full profile membership before the partial collection. Reuse that database on later runs to resume recent deferred URLs and retain cooldowns; use distinct report filenames to preserve evidence. Check `discovery_metrics.resumed_deferred`, `deferred`, search status and `next_retry_at`. Partial results are useful but do not prove complete coverage. Reload reads this data only if the running API points at that database; restart the preview with its explicit `CTF_DATABASE` when changing snapshots. See [search qualification](docs/search-discovery-2026-11-26.md).

For a bounded qualification of selected public directory/search routes, use a **new** output directory. The optional baseline is read-only and supplies comparison identities, publisher candidates and saved cooldowns:

```bash
.venv/bin/python -m backend.discovery_trial \
  --config sources.community.json \
  --baseline data/local-preview.sqlite3 \
  --source luma-tech-community \
  --source community-opportunity-search \
  --max-pages 40 \
  --output-dir data/discovery-trial-01
```

This explicitly runs selected disabled candidates for the trial only. It writes `events.sqlite3`, `sources.json`, `report.json` and `qualification.json` inside that new directory. It refuses existing output directories, limits each trial to six selected routes, reconciles full profile membership and shares the per-route page budget with ownership checks. It does not change the baseline, community profile or scheduled defaults. Respect the report's `next_retry_at`; supply the latest trial database as the baseline for subsequent checks so its cooldowns carry forward.

To qualify a discovered Luma publisher, select its candidate `id` from the report's `publisher_candidates` and pass `--publisher` instead of `--source`, using that report's database as `--baseline`. Only candidates with retained matching public-calendar identity evidence are accepted. The resulting `monitor_proposals` are disabled review artifacts; apply [source-admission rules](docs/source-index.md) before adding any monitor. No individual event URL is a trial publisher input. Background collection still uses only the explicitly enabled community routes.

Frozen benchmark reports and inputs remain at their original paths; see the [November 23 report](docs/benchmark-2026-11-23.md). Its ignored database and saved input files are not included in a fresh clone. This guide does not provide a benchmark replay recipe: a saved report/`inputs.json` is not automatically a valid `CTF_SOURCES` configuration. Inspect its actual structure and resolve referenced config paths before any separate reproduction task. For display inspection, copy a populated saved snapshot with the helper above and use the preview configuration; this is not a benchmark rerun. Never launch the backend or collector against original benchmark artifacts.

## Troubleshooting

- **No snapshot:** obtain a populated saved database before startup; do not silently create an empty preview or use the main database as a shortcut.
- **Empty board:** check the helper's counts, selected section and filters. Old saved dates may be past or outside the preview window; an empty Upcoming section does not prove the database is empty.
- **API error:** confirm the backend health URL and the Vite proxy target; restart Vite after changing `VITE_API_TARGET`.
- **Old interface:** use the Vite address. Flask's `/` serves an existing `frontend/dist` build, which may be stale or absent.
- **Saved board on reload:** the current tab stores the last successful public response in `sessionStorage` under `communit:board:v2`, including an empty event list. Reload shows it immediately while checking the API; a failed check keeps it visible with Retry. A new tab session shows the CommunIT logo animation for 2.2 seconds plus an 800ms logo-to-masthead handoff, with Skip intro available; this runs independently of the listings request. Clear `communit:welcome:v2` in sessionStorage and reload to replay onboarding. To test a clean first visit, run `sessionStorage.removeItem('communit:board:v2')` in that preview tab's browser console, then reload. Storage is specific to the origin and tab; it does not replace the isolated backend snapshot or verify stale listings. Blocked/unavailable storage may replay onboarding on the next reload; the directory still uses its normal loading/error ticket until data is available.
- **Port occupied:** select another port or stop your own earlier preview in its terminal; leave unrelated services and schedules alone.

### Neutral refinement of warm discovery

The existing `/prototypes/warm-discovery.html` now uses a fixed stone-gray theme and full-page event reading at all widths. It remains isolated from the canonical site. Current design and validation: `docs/warm-discovery/neutral-2026-12-03.md`. Earlier charcoal/apricot and split-panel notes are historical.

The latest canvas correction supersedes the stone-gray styling: see `docs/warm-discovery/canvas-2026-12-03.md`. The same prototype URL now follows the supplied bordered-card reference with permanent search/filter controls.
