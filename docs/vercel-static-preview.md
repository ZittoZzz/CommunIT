# Frontend-only Vercel deployment

Live: https://communit-ph.vercel.app. Published to `zittozzzs-projects` on Hobby
as project `communit`, deployment `dpl_5fk1yVwNSXbWZYAEWzkkXjnhR6xQ`.
The account-owned production deployment is READY and does not need claiming.
The share-preview release adds homepage and per-event metadata to the same public
snapshot. All 34 provider file hashes and 33 served asset hashes match the tested
artifact; 16 raw query checks pass and six API/private/config paths return 404.
Evidence: `data/share-previews-2026-12-06/`. The prior benchmark release
`dpl_3NvEQf6oFhM1PxfF8gEw4X4XGcQa` is the current rollback target.

The December 6, 2026 release uses the unchanged December 5 frozen copy of the three public API responses:
events, learning opportunities and the public Sources catalogue. It has no backend,
collection job, owner sign-in or analytics. The ordinary local/backend build is unchanged.

The earlier benchmark deployment followed the 55/60 reassessment and the user's
conditional high-grade release authorization. It reduces the main JavaScript file
by 13.0% raw / 11.2% modeled gzip compared with the previous live release, preloads
the main font, and improves enlarged-text wrapping and UI recovery. Performance
remains 2/4: matched lab checks do not demonstrate faster overall readiness or
event opening. The thumbnail experiment was rejected because it delayed first
detail opening; original artwork and palette behavior remain.

The current main frontend includes the event-format
course details, native event-opening transition, event artwork/facts treatment and
single primary event link. Account and submission routes explain their unavailability
without calling an API. The project was previously renamed from `communit-preview`;
`communit.vercel.app` belongs to another account, so `communit-ph.vercel.app` is the
public address. The older address remains attached for existing links.

Latest capture and verification: `data/vercel-update-2026-12-05/`, saved at
23:05 PHT (`2026-12-05T15:05:13.426Z`). It contains 10 current public events, six
programs, seven communities and three platforms. Only the three public GET endpoints
were captured; no collection or organizer verification was performed. The current
payload contains no contributor names or private identity/session fields.

Earlier December 6 benchmark release evidence is in `data/benchmark-improvements-2026-12-06/`.
Normal/static builds, 88 unique targeted Chromium checks across local runs,
61 backend/preflight/freshness tests plus 20 subtests passed. The seven static
flows passed again against the public URL; known third-party image responses
were supplied from saved bytes, so provider availability is not qualified by
those checks. All 22 provider file hashes and 21 served asset hashes match the
tested package; six API/private/configuration paths return 404. The connector
uploaded four changed files, reused 18 exact public files and created the READY
production deployment, which automatically retained all three existing aliases.
The prior READY deployment `dpl_5mN2x21D8LXLD8FndtpQUCpkA2Z4` is the rollback target.
No new data capture, Git commit/push, backend restart/activation, real mutation,
collection, mail or installed `frontend/dist` overwrite occurred. API PID 70411
and Vite PID 3483 were preserved; reverify before later process work.

Historical December 5 verification: the production build, 11 deployment-preparation checks and all seven snapshot browser
checks passed; all seven browser checks passed again on the public URL. All 20 served
assets match the local SHA-256 hashes, and six API/private/config paths return 404.
The CLI dry run matched the exact 21-file generated artifact. The authenticated CLI
staged that directory to the explicit existing project; the Vercel connector checked
the protected deployment and promoted the same production build. Its three existing
aliases remain attached. No error/fatal runtime logs were returned; this static app
has no functions or configured log drains.

Both releases contain the local working tree based on `be1fa7b`, not only that commit.
For the December 5 release:
No Git commit/push, backend deployment/restart, email, installed-service change or
installed `frontend/dist` overwrite occurred. API PID 3454 and Vite PID 3483 remained
unchanged; the temporary static test server was stopped. The previous deployment
`dpl_2KFMfruJCKPrbiA6iKdfCyVYGt32` remains available as the rollback reference.

The initial capture is `data/vercel-static-2026-12-04/`: 41 retained public events
(15 Upcoming), six learning programs, seven community sources and three platforms.
It was saved December 4, 2026 at 03:30 PHT. Original IDs, verification timestamps,
evidence, eligibility and deadlines are preserved. The export uses the currently
served public projection, including the learning overlay; it does not merge databases.

The capture date stays recorded in the export manifest; the requested banner is removed.
Each listing retains its original organizer verification dates and evidence.
Existing browser expiry gates remain active. The JSON files themselves are a frozen
public archive; expiry hides listings in the interface rather than deleting deployed
files. Scheduled holds or new collection results require a new capture and deployment.
External event images still load from their original public image hosts. Local brand,
font and approved learning artwork are included.

## Share previews

The static build now writes Open Graph and Twitter card metadata directly into the
initial HTML. `/` has the CommunIT title, description and a 1200 × 630 PNG using the
existing logo, font and homepage copy. Each public `/?event=<id>` has its own title,
Manila date, region, organizer, short description, original poster URL and canonical
event URL. Missing or unsafe posters use the branded card. No client-side script or
backend request is needed for a sharing crawler to read these tags.

`frontend/scripts/static-sharing.mjs` generates these HTML files from the verified
public snapshot. Event query routes run before filesystem handling in the generated
`vercel.json`; ordinary `rewrites` are insufficient because the root index file can
take precedence. Unknown, empty and unavailable-at-build event IDs get neutral
unavailable metadata with `noindex`. The app bundles, body, query links, navigation
and existing runtime expiry rules are unchanged. Source text is HTML-escaped, image
URLs must be public HTTPS references, and hashed filenames avoid interpreting IDs
as paths. The optional third build argument selects the explicit canonical public
origin; its default is `https://communit-ph.vercel.app`.

Vercel resolves repeated `event` parameters using the last value. Event HTML has a
small inline initializer that collapses malformed duplicate parameters to that same
value before the deferred app runs, preserving other parameters and history state.
Single-ID links and home visits are untouched; no new fetch or history entry occurs.

Metadata is frozen at build time. Existing runtime expiry still hides expired
listings, but crawler metadata must be rebuilt after expiry, corrections or removal.
Continue the daily/prepublication release review below. Publishing is not new
organizer verification. Poster hosts and messaging platforms remain external
dependencies; successful crawler-style image requests do not guarantee every app's
card layout or cache refresh. Facebook's Sharing Debugger can refresh its cached URL.

The homepage image is `frontend/public/brand/communit-share.png`; recreate it with
`node frontend/scripts/render-share-image.mjs` after a brand change. This explicitly
renders the current SVG logo, local Manrope font and homepage copy in Chromium.
Ordinary snapshot builds copy the checked PNG without launching a browser.

For Azure: Open Graph/Twitter metadata and the PNG are hosting-independent. Moving
this exact static output requires equivalent root-query routing on Azure's chosen
server; `vercel.json` is Vercel-specific. The planned Azure API plus Vercel UI uses
the existing backend event-HTML handler and explicit `COMMUNIT_PUBLIC_ORIGIN` instead
of frozen event files. That separate normal build must also receive the homepage
metadata and PNG when migrating; this static release does not activate or change it.
Recheck `/`, event links and the image with JavaScript disabled on the final host.

## Capture and build

Use a compatible Node runtime, and choose **new** output directories:

```bash
export PATH="$PWD/.tools/node/bin:$PATH"
node frontend/scripts/capture-snapshot.mjs http://127.0.0.1:5173 data/new-public-snapshot
node frontend/scripts/build-snapshot.mjs data/new-public-snapshot data/new-public-snapshot/deploy
```

Capture requests only the public GET endpoints. It does not fetch organizer pages,
refresh verification, copy SQLite files or read owner storage. The running API's normal
read-time retention behavior still applies. The build checks the three saved hashes,
requires a new output directory below `data/`, and includes only the explicit production
assets plus those JSON files. It never overwrites installed `frontend/dist`.

The snapshot timestamp becomes a build-time flag. It selects `/snapshot/*.json`,
isolates the board cache by capture, suppresses owner session and analytics calls,
removes Sign in, and explains unavailable access on direct owner links. Do not set
this flag on the normal backend build. The generated deployment has its own
`vercel.json`, with no API proxy, functions, schedules or backend environment variables.
The existing `frontend/vercel.json` remains the separate backend-connected configuration.

## Check

Serve only the output, then run the dedicated browser checks:

```bash
node frontend/scripts/serve-snapshot.mjs data/new-public-snapshot/deploy 5182
```

In another terminal:

```bash
export PATH="$PWD/.tools/node/bin:$PATH"
COMMUNIT_SNAPSHOT_DIRECTORY="$PWD/data/new-public-snapshot" \
  frontend/node_modules/.bin/playwright test --config frontend/playwright.snapshot.config.ts
```

The original seven tests cover 1440/390/320px layouts, saved payload identity, event reading and
reload, Sources/Back, course details, owner/account/submission unavailability, expiry, and zero
API/analytics requests even with browser automation detection disabled. Use
`COMMUNIT_SNAPSHOT_URL` to run against a deployed public URL. Snapshot test artifacts
have their own output directory to avoid collisions with the ordinary beta gate.
Additional sharing checks cover crawler HTML without JavaScript, the home PNG,
every event's metadata, query fallbacks, Share/focus/scroll and the closed paths.
`COMMUNIT_SNAPSHOT_POSTERS` can point to saved `<event-id>.webp` originals for isolated
browser checks; same-origin app/JSON/metadata/image responses are still served real.
Use `node --test frontend/scripts/static-sharing.test.mjs` for metadata injection,
URL validation, route ordering and expiry-boundary checks. Local routing is a fixture;
verify the staged deployment's actual routing before promotion.

## Publish

Deploy **only the generated output directory**, never the repository or snapshot's
parent directory. Use the account-connected Vercel tool/CLI when available. If no
account connection is available, Vercel CLI supports `deploy --temporary`: it produces
a live URL and an expiring claim link. The owner must claim that project to keep it.
Do not put the claim token in tracked files. No Git commit/push or cloud backend is
needed for this static artifact deployment.

For this existing project, deploy a newly built artifact from its own directory with:

```bash
vercel deploy --prod --yes --project prj_fgWn1y2GhFNwHYpnfcCtAXENMWxs --scope zittozzzs-projects
```

The initial temporary attempt was declined with `login_required`; authenticated CLI
login succeeded and the normal account-owned deployment completed. The Vercel plugin
was installed but its account tools were not exposed to that session, so CLI was used.

## Release freshness

Review a static release daily at 09:00 Asia/Manila and before publication. This is
an operator cadence, not an installed schedule. Produce a read-only report with:

```sh
.venv/bin/python -m backend.static_freshness SNAPSHOT_DIRECTORY --artifact ARTIFACT_DIRECTORY
```

The report verifies payload hashes, separates capture from original individual
checks, applies the existing seven-day/course deadline/review-before boundaries,
flags courses due within 72 hours and hashes the isolated artifact. Its
`release_review_required` indicator flags a future capture, capture age over
24 hours, or expired/future course evidence; these conditions cause a nonzero exit.
Invalid or missing evidence also fails the report. This age/evidence indicator does
not track whether the separate daily 09:00 operator review has been completed.
A zero exit is not publication approval or confirmation of that review. Review
organizer terms through the normal approved workflow before recapture; never alter
check dates to keep offers visible.

The earlier prepared December 6 artifact lives in
`data/readiness-improvements-2026-12-06/static-artifact/` (final artifact location is
recorded in that task's report). It uses the December 5 public-only snapshot and
retains its December 10–12 course expiry boundaries. It was held at the time;
the later authorized benchmark release supersedes that static deployment hold.
That benchmark artifact is `data/benchmark-improvements-2026-12-06/builds/static-final/`.
The current sharing artifact is `data/share-previews-2026-12-06/artifact-release/`;
rollback is `dpl_3NvEQf6oFhM1PxfF8gEw4X4XGcQa`. The invitation explains unavailable submissions
and has no active Submit Event link; direct submission URLs still explain status.
