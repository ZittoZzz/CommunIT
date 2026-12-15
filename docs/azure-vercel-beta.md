# Azure student + Vercel beta preparation

**December 7 deployment:** the user selected Azure-only hosting. The backend-connected
web app now runs at https://communit-ph-beta.eastasia.cloudapp.azure.com; Vercel
remains a separate unchanged static site. See [current deployment](azure-beta-2026-12-07.md)
for verified behavior, private migration, recovery and remaining collector/mail work.
The two-host instructions below describe the alternative preparation architecture.
Homepage metadata and the branded PNG are now carried into the normal backend build.

This prepares a working beta with Vercel serving the UI and one Azure Linux VM
running the API, daily collector and persistent SQLite storage. Preparation does
not provision resources, deploy, collect, migrate live data or alter installed jobs.
The budget is **no out-of-pocket spending**: use the eligible student allowance and
credit, retain its spending limit, and do not upgrade to pay-as-you-go automatically.

## What is ready in the repository

- `frontend/vercel.json`: Vite deployment, HTTPS backend proxy for `/api/*`,
  event-query HTML routing before filesystem resolution, and static security headers.
- `frontend/scripts/vercel-build.mjs`: rejects missing/insecure origins and proxy loops
  before a Vercel build. Normal local `npm run build` remains unchanged.
- `deploy/azure-vm/`: inert Caddy, Gunicorn, systemd API/collector/timer and environment
  templates. The collector remains separate from web requests and runs at 06:00 Manila.
- `deploy/azure-vm/preflight.py`: checks explicit paths, migration state, disabled
  manual collection, HTTPS origin and installed dependencies without starting the app,
  connecting to SQLite, reading owner secrets or fetching sources.
- `backend.deployment_release`: exports current application source, including needed
  uncommitted files, plus only Vite's approved public assets. Credentials, databases,
  old builds, prototypes' public assets and local environment files are excluded.
- `backend.deployment_snapshot`: backs up and compares explicitly selected served and
  scheduled snapshots and materializes their source profiles. It never merges them
  or makes an automatic publication decision.
- Event HTML uses the explicitly configured public origin for `og:url`, preserving
  the Vercel address even when Caddy/Gunicorn sees an internal backend host. Forwarded
  request headers are not trusted to choose this canonical origin.

The static Vercel release has a homepage social card and build-time event HTML;
see [Share previews](vercel-static-preview.md#share-previews). The normal backend
now emits homepage/event Open Graph and Twitter tags using
`COMMUNIT_PUBLIC_ORIGIN`, and its asset allowlist includes the same branded PNG.
Vercel's query-routing configuration does not run on Azure: Caddy sends requests
to Flask's dynamic event handler. Raw HTML, public image access, unknown IDs and
canonical origins were verified during the December 7 Azure web activation.
That later deployment is separate from the earlier static preview update.

## Local preparation

Use a new output directory for each export; existing exports are never overwritten.

```bash
cd /home/miguel/Documents/GitHub/CommunIT
.venv/bin/python -m backend.deployment_release --output data/cloud-prep/release-01
```

The release has a file-by-file SHA-256 manifest and records the base Git commit.
That commit alone does not describe this dirty checkout: uncommitted source is
intentionally included. A Git-connected Vercel project must use a reviewed commit
containing these files. A prepared local export is not a commit, push or deployment.

Reverify active process/unit paths before selecting snapshots. The current expected
inputs are the learning-auto-review preview and the separate scheduled snapshot:

```bash
mkdir -p data/cloud-prep
.venv/bin/python -m backend.deployment_snapshot \
  --served-database data/learning-auto-review-2026-12-04/preview.sqlite3 \
  --scheduled-database data/search-motion/local-preview.sqlite3 \
  --served-sources data/learning-auto-review-2026-12-04/sources.json \
  --scheduled-sources data/local-preview-sources.json \
  --output data/cloud-prep/snapshots-01
```

SQLite backup snapshots include committed WAL data and leave the originals intact.
Both copies are retained separately. Profile flattening preserves effective source
membership, overrides and publishing settings; migration cannot use the community
profile alone because the served profile also contains reviewed submissions.

## Data reconciliation before starting the cloud API

The cloud VM templates intend one **new** listing DB shared by the cloud API and
collector. A comparison report is not that reconciled DB. Resolve differences in
IDs, canonical identity, announcements, revisions, retirement records, manual entries,
discovery queue/history and automatic-review approvals/holds before creating it.
Preserve verification timestamps and expiry: migration never counts as verification.
Do not revive expired offers, retirements or manual dismissals.

Preserve the scheduled automatic-learning state before removing the cloud overlay.
The local overlay and served/scheduled boundaries stay unchanged. Create the final
cloud profile from the reconciled source membership, including manual submissions
as `collection_tier: manual`; never promote those URLs into discovery seeds.

Only after reviewing and testing the new cloud data/profile should
`COMMUNIT_MIGRATION_REVIEWED=1` be set in the VM environment. The separate
`COMMUNIT_COLLECTION_APPROVED` switch prevents an accidental first collection;
enabling a persistent systemd timer can immediately catch up a missed run.

## Azure account and VM selection

Activate the full Azure for Students offer and inspect the actual region quotas,
remaining credit, expiry and free-service eligibility. VM compute eligibility does
not establish that disks, public IP, egress, backups or monitoring are free. Record
the complete estimate before creating resources; retain spending protection.
Budget alerts alone do not stop resource consumption.

Public Google accounts and optional Azure email now have a disabled-by-default local
implementation. See [Google accounts](google-accounts.md) for credentials, separate
private storage, consent, worker activation and delivery qualifications. Review email
costs as part of the complete student budget; do not assume email is included for free.

Choose an eligible x86 Linux VM first, preferably near the Philippines if quota and
allowance permit. The smallest size is not yet qualified: Python + Node + Chromium
run during collection. Measure peak memory, runtime and API responsiveness during
an isolated bounded collection before enabling the daily job. Do not silently switch
to a paid size. A source browser crash remains a failed/partial observation.

Use the provider's DNS hostname and the Vercel project hostname initially. No custom
domain purchase is required. SSH should use keys; expose HTTPS through Caddy, while
Gunicorn binds only to loopback. This is a single-VM beta, with OS maintenance and
brief deploy/restart downtime, not a high-availability service.

## VM layout and dependencies

| Location | Contents |
| --- | --- |
| `/srv/communit/app` | Reviewed application release, virtual environment and frontend build |
| `/etc/communit/communit.env` | Explicit runtime settings, mode 0640 root:communit |
| `/etc/communit/accounts.env` | Optional private Google/account/email settings, mode 0640 root:communit; excluded from collector |
| `/var/lib/communit/listings` | Reconciled cloud listing DB, flattened profile and collection report |
| `/var/lib/communit/owner` | Private owner configuration and separate analytics/session DB |
| `/var/lib/communit/accounts` | Separate public-account/session/save/email DB, directory 0700 and DB 0600 |
| `/var/lib/communit/playwright` | Locked Playwright Chromium installation |

Create a dedicated `communit` service user on the VM. Give it writable access only
to its data directories; keep application code outside those directories. Install
Python 3.12+, Node 22.12+ and Caddy using their supported distributions. From the
prepared release on that VM, install dependencies and build:

```bash
python3 -m venv .venv
.venv/bin/python -m pip install -r deploy/requirements.txt
npm --prefix frontend ci
npm --prefix frontend exec -- playwright install-deps chromium
PLAYWRIGHT_BROWSERS_PATH=/var/lib/communit/playwright \
  npm --prefix frontend exec -- playwright install chromium
npm --prefix frontend run build
```

OS dependency installation requires VM administration privileges. Install the browser
as the service user or give that user read/execute access. Keep full locked npm
dependencies: the collector uses Playwright even though Vercel hosts the UI.
Do not execute these VM installation steps against the existing local services.

Provision `zittomiguel` interactively on the VM or securely transfer the existing
private configuration with mode 0600. Its hash and secret can preserve the password;
do not put credentials in the frontend, environment variables prefixed `VITE_`, Git,
release manifests or chat. A new website hostname requires a new sign-in. Analytics
starts disabled for staging, and its database remains separate from listings.

Edit the inert environment and Caddy examples for the actual hosts, then use the
preflight as the service user. Install units only on the intended VM after the
reconciled data is in place. Nothing in the repository installs/enables them for you.

```bash
.venv/bin/python deploy/azure-vm/preflight.py --env-file /etc/communit/communit.env
.venv/bin/python deploy/azure-vm/preflight.py --env-file /etc/communit/communit.env --collector
```

The preflight checks Chromium's presence, not its Linux dependencies or memory fit.
Launch an offline `about:blank` page under the intended service identity first, then
qualify the real bounded collection separately. `systemd-analyze verify` and
`caddy validate` must run on the VM with its actual binaries/configuration.

## Vercel settings and matching releases

Set the Vercel project's **Root Directory to `frontend`**. The committed config
selects Vite, `npm ci`, its guarded build and `dist` output. Set these non-secret
origin variables for the intended deployment environment, with no trailing slash:

| Variable | Example role |
| --- | --- |
| `COMMUNIT_BACKEND_ORIGIN` | HTTPS Azure backend hostname, reachable from Vercel |
| `COMMUNIT_PUBLIC_ORIGIN` | Stable HTTPS Vercel beta hostname |

The VM's `COMMUNIT_PUBLIC_ORIGIN` must match the public UI origin exactly. Preserve
the same-origin API proxy, strict cookies and CSRF checks; random Vercel preview
domains intentionally cannot sign in against a backend configured for another host.
Do not enable CDN caching for owner/analytics endpoints. Both proxy hops need HTTPS.

Event-query HTML is rendered by Flask and references its frontend build. **Both hosts
must use matching source, locked dependencies and public build variables**, especially
`VITE_CONTACT_EMAIL`. Compare the generated index's `/assets/` URLs and byte hashes
between both builds before exposing a release. Keep previous hashed assets available
during a coordinated update or use a staging backend per release. Do not update only
one host and assume event links will load the other host's differently named bundles.

The ordered low-level Vercel event route runs before filesystem matching. The
`filesystem` handle remains supported but is marked deprecated in Vercel's current
reference; replacing it with an ordinary rewrite can let static `index.html` shadow
the event condition. A deployed smoke check is still required: local Vite tests do
not emulate Vercel's query-routing/forwarding behavior.

## Acceptance and rollback

Before beta access, verify saved IDs/permalinks, reviewed manual records, source
membership, expiry/holds, event-specific metadata with the public origin, and all
referenced assets. Test owner sign-in/logout and session revocation through Vercel,
private report access, opt-out, storage persistence after a VM restart, and restoration
from a SQLite backup. Use disposable analytics during qualification.

Then run one bounded cloud collection with concurrency protection. Inspect per-source
health and automatic-review decisions, not only process exit status. Confirm eligible
changes appear in the UI without rebuilding Vercel. Only then enable the daily timer.
Any change to the existing local collector schedule is a separate cutover operation.

Keep consistent DB/config backups and the previous application release. Database
rollback must respect newer review holds, retirements and verification expiry; blindly
restoring an older snapshot can republish stale listings. Watch actual Azure credit
consumption during the first week and plan for expiry rather than assuming perpetual
free hosting.

## Local verification · December 4, 2026

- Full Python suite and VM preflight checks: **1,450 passed, 16 subtests passed**.
- Current production beta browser gate: **56 passed, one intentional contact skip**.
- A source-only export installed locked npm dependencies and built independently;
  every output file matched the tested beta build byte-for-byte.
- Gunicorn 27.0.1 served that export against disposable copies: 41 public event IDs
  and six program IDs, event metadata with the public origin, working hashed assets,
  unconfigured owner status, private-report 401 and disabled manual collection.
  No real owner configuration was read, and the temporary server was stopped.
- Independent security review closed the export/snapshot path findings. Repository
  outputs must stay under ignored `data/`; traversal and symlink checks are covered.

Evidence is under `data/cloud-prep-2026-12-04/`; `release-final/` is the final
source-only export. The snapshot report has **21 unresolved difference categories**
and remains `review_required` / `publish_ready: false`. The served snapshot has six
learning offers and review history absent from the older scheduled schema; the
scheduled snapshot also has newer event/history state. Neither is an adequate blind
replacement for the other. The helper preserves both without deciding authority.

The local owner file now exists with mode 0600; only its existence and permissions
were inspected. Its contents and actual login were not verified during preparation.
Existing local servers, installed services, original snapshots and `frontend/dist`
remain unchanged. No cloud resources, deployment, collection, commit or push occurred.
Actual Vercel forwarding/cookies, Caddy TLS and VM Chromium capacity still require
cloud qualification. The Vercel config was checked against the provider schema's
instance constraints, not a deployed router.

## Provider references checked December 4, 2026

- [Azure student offer](https://azure.microsoft.com/en-us/free/students/)
- [Student credit exhaustion](https://learn.microsoft.com/en-us/azure/cost-management-billing/manage/azurestudents-subscription-disabled)
- [Budgets are notifications, not spending stops](https://learn.microsoft.com/en-us/azure/cost-management-billing/costs/tutorial-acm-create-budgets)
- [Vercel routing and route environment variables](https://vercel.com/docs/project-configuration/vercel-json)
- [Gunicorn 27.0.1](https://pypi.org/project/gunicorn/27.0.1/)

## December 6 readiness preparation

`COMMUNIT_SUBMISSIONS_DATABASE` is now explicit in the VM template at
`/var/lib/communit/owner/event-submissions.sqlite3`. API preflight rejects missing,
checkout/public-storage, symbolic-link and conflicting/hard-linked paths, including
an enabled account database. Existing submission storage must be private SQLite;
its 0700 parent and 0600 file must be writable by the service user. Preflight never
initializes it. Collector checks do not inspect inaccessible private files.

The saved 21-category December 4 comparison now has a separate verified historical
candidate at `data/readiness-improvements-2026-12-06/cutover-rehearsal/`. Its report
records each policy and scheduled numeric-ID mapping. Stable public event IDs,
retirement keys, learning approvals/holds and original verification times survive.
Original snapshots remain the lossless archive. The candidate is **not deployable**:
those snapshots predate the subsequent account, contributor publication and
retention work. Re-run consistent snapshots and reconciliation across all current
stores at the actual cutover; do not set `COMMUNIT_MIGRATION_REVIEWED` from this
historical rehearsal. Current served/scheduled/overlay paths remain unchanged.

Both renderers now require working Linux user, network and PID namespaces. The
browser has no direct IP egress; a private Unix socket reaches an anonymous,
robots-aware Python broker using numeric public-address-pinned TLS connections.
The VM preflight probes namespace creation. Do not disable host protections to
force it through; qualify an appropriate host configuration before activation.
See `docs/browser-renderer-security.md` and `docs/readiness-qualification.md`.
