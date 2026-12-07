# Owner access and built-in analytics

CommunIT has a private owner dashboard at `/?owner=analytics` for activity reports
and submission review. Public users sign in with Google at `/?view=account`.
One existing Google account can receive owner access through an explicit local
grant; ordinary Google sign-in never grants it automatically. The separately
provisioned owner password remains a recovery option at `/?owner=sign-in`.

The dashboard code loads only when an owner route is opened. Public listings and
account navigation keep the small existing session-aware link without downloading
the dashboard, reports or submission-management code. Owner loading uses the
existing page shell; a failed code download offers Try again (a full reload) and
Back to events. Session checks and all permission/CSRF rules still run inside the
unchanged dashboard. Static snapshots retain their unavailable-owner page.

## Manually grant an existing Google account

The person must first complete Google sign-in on this CommunIT backend. With the
private account database and existing owner configuration available, run locally:

```bash
.venv/bin/python -m backend.owner_google --email 'EXACT_EXISTING_ACCOUNT_EMAIL'
```

This resolves exactly one existing account and writes ignored, mode-0600
`data/owner/google-owner.json`. It binds the grant to the internal account ID,
Google subject and verified email; it does not pre-authorize a future signup.
Repeating the same grant preserves its generation. An intentional reassignment
requires `--replace`. Never copy the grant into a public build or template.

Refresh **My account**, then choose **Owner dashboard**. If the last Google sign-in
was over fifteen minutes ago, choose **Sign in again for owner access**, complete
Google sign-in, then choose **Owner dashboard**. This explicitly creates a separate
owner session using the account CSRF token and exact configured origin. No password
is needed for the granted Google account. The Google callback itself only creates
a public account session.

Every owner request checks the grant, account identity and originating public
session. Public sign-out, account deletion, session expiry/replacement, credential
rotation or grant removal invalidate the linked owner access. Email changes are
detected at the next Google sign-in. Owner sign-out ends only the owner session.
Owner sessions last at most eight hours and cannot outlive their public session.

Revoke the grant locally with:

```bash
.venv/bin/python -m backend.owner_google --revoke
```

The next owner request is denied without a restart. Optional `--accounts-database`,
`--owner-config` and `--grant-config` arguments select private paths for an isolated
environment. Use the same paths as that backend; grants do not transfer to a new
account database by email alone. Local setup does not deploy this to Azure.

## Set the owner's password

From the repository root, use your own terminal:

```bash
.venv/bin/python -m backend.owner_setup --username zittomiguel
```

The command prompts twice without echoing your password; use at least 12 characters.
It stores only a salted Werkzeug scrypt hash, the username and a random server secret
in ignored `data/owner/config.json`, with mode 0600. Nothing goes into the frontend.
There is no default password. Until this step is complete, sign-in is unavailable.
The running backend rereads the file, so provisioning does not require another restart.

To change the password or recover access locally, repeat the command with `--reset`.
This replaces the single owner's credentials and invalidates all existing sessions.
It does not add a second account. Preserve the configuration file when moving servers;
its secret also salts analytics identifiers. Never put it under `frontend/public`.

## Runtime configuration

| Variable | Default / purpose |
| --- | --- |
| `COMMUNIT_OWNER_CONFIG` | `data/owner/config.json`; private owner configuration |
| `COMMUNIT_OWNER_GOOGLE_CONFIG` | `data/owner/google-owner.json`; optional explicit grant for one existing Google account |
| `COMMUNIT_ANALYTICS_DATABASE` | `data/owner/analytics.sqlite3`; separate SQLite analytics/session storage |
| `COMMUNIT_ANALYTICS_ENABLED` | Off unless `1`; explicitly enable visitor collection |
| `COMMUNIT_ANALYTICS_ALLOW_LOCAL` | Off unless `1`; opt into localhost traffic only for an intentional isolated check |
| `COMMUNIT_PUBLIC_ORIGIN` | Exact browser origin, e.g. `https://communit.example`; set this behind a proxy |

For deployment use HTTPS and the exact public origin. The explicit HTTPS origin also
sets Secure cookies behind TLS termination; arbitrary forwarded headers are not trusted.
During development, the origin must match the browser's frontend port, not the API port.
Do not add a path or trailing slash. Standard `CTF_DATABASE`, `CTF_SOURCES` and collection
boundaries still apply. Analytics configuration never selects or redirects event storage.

Owner sessions use random opaque HttpOnly, SameSite=Strict cookies, expire after eight
hours and are revoked server-side on logout or credential changes. Writes require JSON
and an exact Origin match; logout also requires a CSRF token. Login limits persist in
SQLite (10 attempts per peer address and 60 across the owner account per 15 minutes).
The actual connection address is hashed, and untrusted forwarded IP headers are ignored.
Behind a reverse proxy, its shared peer address can therefore share a rate limit.
Owner responses are not cached. Password recovery is local administration only.

## What is recorded

The frontend sends allowlisted activity to `/api/analytics/events`: pageviews, event
opens, organizer/registration clicks, course clicks, calendar selections, Courses/Sources
navigation and opening a submission email draft. A click never implies that someone
registered, attended, enrolled or actually sent an email.

The private report supports the last 7, 30 or 90 Manila calendar days, including zero
days, with estimated visitors, visits, pageviews, top events/courses, referring hostnames
and coarse device classes. Available listing titles are resolved from the existing public
APIs; retired listings retain an ID fallback rather than inventing a title.

Visitors use random localStorage identifiers with a fixed 30-day lifetime; each tab's
sessionStorage visit identifier renews after 30 minutes without tracked activity. The
server stores keyed hashes of these identifiers. Browser/device changes, blocked storage
and deleted browser data affect counts. Daily distinct counts can overlap and must not
be summed to infer the period's distinct total. Attribution uses the first recorded
activity for a visit in the selected report period.

No names, email addresses, form contents, raw IP addresses, raw user-agent strings,
full URLs, query strings or session recordings are stored. No external analytics service
receives data. Referrers are hostname-only. Counts are directional and do not attempt
to authenticate visitors or prevent all deliberate traffic spoofing.

Localhost is excluded by default. Prototypes, owner pages, normal automated browsers,
signed-in owners, Do Not Track and Global Privacy Control are excluded. The public
footer's collapsed **Privacy** disclosure explains collection and offers a persistent browser
opt-out. The opt-out stops new collection and clears this browser's local identifiers;
it does not erase previously aggregated reports.

Analytics events are retained for 90 Manila calendar days. Cleanup runs on analytics
storage access, at most once an hour per process; it is not a new scheduled job. Expired
sessions and rate-limit entries are also pruned. Analytics refuses configured event,
overlay and protected database paths (including links), or a database with unrelated
tables. Storage/configuration failures fail closed and do not fall back to another DB.

## Verification

The December 5 manual Google-owner implementation passed 202 backend, deployment
and query-log checks, including 34 new grant/authorization cases. Mocked account,
owner and submission UI checks cover the owner entry and stale-auth recovery;
the disposable real browser/API fixture covers ordinary-user denial, both sign-out
paths, deletion and recreated-account denial. It substitutes Google only and never
uses the real private account or owner stores. Independent security review approved.
Evidence: `data/google-owner-2026-12-05/`. The local reload preserved all 37 public
event and six program IDs, configuration and protected storage. The real owner must
complete their own dashboard entry; production and email activation remain on hold.


`tests/test_owner_analytics.py` uses temporary storage for credential, origin, CSRF,
rate-limit, expiry, revocation, ingestion, idempotency, aggregation and separation tests.
`frontend/e2e/owner-analytics.spec.ts` is part of `test:beta` and exercises sign-in,
reporting, empty/error/expired states, logout, private navigation, tracking and opt-out.
Beta fixtures cover new tabs too; production browser tests require no owner account.

Screenshots under `.impeccable/review/owner-analytics/` show synthetic report fixtures
for readability checks at 1440/390/320px. The isolated real-API check and its test-only
storage are under `data/owner-analytics-2026-12-04/`; they are not real visitor statistics.

Implementation follows Flask's [web security guidance](https://flask.palletsprojects.com/en/stable/web-security/)
and Werkzeug's [password hashing utilities](https://werkzeug.palletsprojects.com/en/stable/utils/#werkzeug.security.generate_password_hash).

The owner route also contains the private [event submissions](event-submissions.md) queue above Website activity. Its review controls and storage are separate from analytics; reporting periods apply only to activity.
