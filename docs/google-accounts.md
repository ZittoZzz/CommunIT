# Google accounts and optional community email

Public accounts now have a local implementation for the planned Vercel UI + Azure
Linux VM backend. They use **Google only**. Account creation happens on the first
successful Google sign-in; there is no public password, password reset or second
identity provider. Private review/analytics use a separate owner session. An
explicit local grant can link one existing Google account to that session; ordinary
signup does not grant owner access. The existing owner password remains a recovery
option. See [manual owner grants](owner-analytics.md#manually-grant-an-existing-google-account).

The implementation and blank templates are disabled by default. On December 5, the
user authorized local activation using their Google credentials. Main 5173 → 5002
now enables sign-in; the API was restarted with its existing listing/profile/overlay
targets preserved. An existing Google account has since been found in the private
account database and manually granted owner access at the user’s explicit request.
Refresh My account and use Owner dashboard; Google sign-in may need to be repeated.
Public-account email remains disabled; separate direct submission alerts remain configured. No Azure
resource, domain, installed service or timer was provisioned or activated.

## What users can do

- Open `/?view=account` from Sign in; authenticated navigation says My account.
- Review a randomly assigned nickname after first sign-in, then keep or edit it.
  Existing accounts without a username receive a random name and the same prompt.
  Edit or clear it later under Contributor name. It is used on approved, published
  submissions made while signed in; Google name and email never supply the nickname.
- Choose a weekly digest and optionally include current learning opportunities.
  Both choices start off. Email delivery availability is shown honestly.
- Confirm an email subscription and unsubscribe without signing in, using an
  explicit button on a purpose-specific email link. Opening a GET never subscribes
  or unsubscribes anyone.
- Sign out or permanently delete the CommunIT account after recent Google sign-in.
  Deletion removes identity, saves, sessions, preferences and pending delivery rows.
  It does not delete the person's Google account.

The existing paper/cobalt layout, shared masthead, Back/history/Escape handling and
phone navigation remain. Account routes are excluded from first-party analytics.
Public browsing does not require an account. Static snapshots make no account API
calls and explain that sign-in is unavailable. Prototypes keep their prior behavior.

Event saving was removed from the website at the user’s request on December 5,
2026. My account has no saved-event section, event details have no Save or Sign in
to save action, and the client makes no saved-event requests. Legacy private rows
and backend routes remain for compatibility; no account data was deleted. Existing
account deletion still cleans those rows. The dormant mail implementation may
mark legacy saves, so revisit that copy before any future digest activation.

## Private storage and authentication

### Contributor nickname setup and editing

`PATCH /api/account/profile` accepts only `{"username":"..."}` and returns the
updated account session. It reuses exact-origin JSON, authenticated session, CSRF,
body-size and persistent write-limit protections. Usernames are unverified display
names, not unique handles or permission identifiers. After NFKC normalization and
trimming and collapsing spaces, use 3–30 Unicode code points: letters, numbers, combining marks, spaces,
periods, underscores or hyphens, including at least one letter/number. Controls and
invisible formatting characters, markup, contact addresses and common website
patterns are rejected. A bounded local English/Filipino list rejects common
profanity, slurs and staff impersonation, including common case, accent, leetspeak,
repeated-letter and separator evasions. It compares words and contiguous joined
words, not arbitrary substrings of names. This is not comprehensive multilingual
moderation; the reviewed vocabulary lives in `backend/account_profile.py`.
Blank clears the name. Google sign-in preserves any existing nickname or clear.

New Google accounts receive a neutral adjective + noun + four random digits,
generated with `secrets`, never private identity. Labels do not claim uniqueness.
The additive `account_users.username_setup_pending` migration runs once inside
the serialized account transaction. It assigns names to all existing blank or
whitespace-only usernames and marks setup pending, preserving existing nonblank
names, identity, consent, sessions and saves. The column addition and assignments
roll back together on failure. Later explicit clears are never backfilled again.

Authenticated sessions expose the private boolean `username_setup_pending`.
The accessible native dialog prefills the assigned name and explains public credit.
Use nickname saves the edited or unchanged name and clears pending; validation
failures preserve both the stored name and pending flag. Not now, Escape and browser
Back dismiss it for the current page session without a profile write; a reload or
new sign-in can show it again until confirmed. My account can also complete setup.
There is no nickname/token/identity persistence in browser storage. Static exports
never run this flow. Existing nonblank names are not rewritten by the migration;
public credit continues to pass current validation before display.

`backend/submission_contributors.py` adds only `contributors: string[]` to the
published event API. It reads existing private files without creating or migrating
them. Explicit contributor publications use their submission-based event ID. If a
richer collected event replaces that publication, attribution requires an approved,
nonanonymous, retained submission with the same normalized event link and Manila
event date. Ambiguous matches and generic homepages receive no inferred credit.
Unavailable storage, blank usernames and deleted accounts omit credit; recreating
the same Google account cannot inherit the former account's contributions.

Current usernames are read on each public request. The API is `no-store`; the
browser omits contributor names from its saved-board cache. Saving/clearing a
username or deleting an account clears current-page credit and refreshes listings.
Other open pages pick up edits on their next listing reload. Static exports cannot
be edited retroactively. Contributor display does not alter publication decisions,
OAuth, owner grants, CAPTCHA or either email transport.

The form keeps an unsaved draft through ordinary account refreshes, announces
save/errors locally and clears private state on session loss. It uses normalized
server validation rather than UTF-16 HTML length limits. Evidence and isolated
tests: `data/account-nicknames-2026-12-05/`, `data/account-username-2026-12-05/`, `tests/test_account_username.py`,
`tests/test_submission_contributors.py`, `frontend/e2e/account-username.spec.ts`.

### Account database

`COMMUNIT_ACCOUNTS_DATABASE` defaults to ignored `data/accounts/accounts.sqlite3`.
It must be separate from listings, learning overlays, owner configuration, analytics
and submissions. Storage rejects symlinks, aliases to configured protected files,
frontend paths and unrelated schemas. New private directories/files use 0700/0600;
the VM preflight additionally checks existing directory/file permissions,
service-user read/write access and the SQLite header. It rejects configured path
aliases before reading the header and never initializes storage or opens SQLite.

The database stores Google's stable subject ID, current verified email, display name,
saved public IDs, consent time, preferences and delivery state. It does not store
Google authorization codes, ID/access/refresh tokens, Gmail data or calendar data.
The requested scopes are only `openid email profile`. Accounts are keyed by Google
subject, never automatically merged by matching email. An email change revokes other
sessions, turns off the digest and invalidates pending mail and previous email links.

Sign-in uses Google's authorization-code flow with PKCE, browser-bound one-use state,
nonce and a ten-minute flow lifetime. The maintained Google library verifies token
signatures, expiry, audience and issuer; nonce, authorized party, verified email and
bounded identity fields are checked as well. Return destinations are fixed.

Sessions are opaque, hashed in storage, revocable and expire after seven days. Cookies
are host-only, HttpOnly and Secure on HTTPS; account sessions use SameSite=Strict,
and the short-lived Google flow cookie uses Lax for the provider callback. The owner
and public cookies cannot authenticate each other's endpoints. An approved account
can explicitly create a separately bound owner session after recent Google sign-in;
the grant and originating public session are rechecked on every owner request.
Writes require the
exact configured browser origin, bounded JSON and session-bound CSRF. Deletion also
requires sign-in within fifteen minutes. Limits persist across worker restarts:
15 sign-in starts per peer/15 minutes, 300 globally/15 minutes, 120 writes/minute/user,
10 active devices, 500 saves and 10,000 accounts.

The current peer limit deliberately uses the socket peer, not arbitrary forwarding
headers. Behind the planned reverse proxy this can make its 15-start allowance shared
by users. Qualify a trusted-proxy client-IP policy before opening a larger beta; do
not enable broad forwarding-header trust to bypass this limit.

Account API responses and redirects are `no-store` and `no-referrer`; the hybrid
Vercel API route preserves those policies. Keep OAuth callback query strings out of
proxy/provider access logs. Current Caddy/Gunicorn templates do not enable access
logging. The local `python -m backend.app` server uses `PrivateQueryRequestHandler`
to omit query strings from access logs while preserving paths/status and escaping.
Never log request bodies, tokens, provider responses or email contents.

## Configure Google on an isolated backend first

Use a Google Cloud **Web application** OAuth client and a consent screen for the
intended CommunIT project. Configure test users while it remains in testing, then
complete the provider's publishing requirements before wider access. Supply the
actual homepage, contact details and privacy information for that deployment.

The redirect URI must match the public frontend origin exactly:

```text
https://YOUR-PUBLIC-FRONTEND/api/account/google/callback
```

For a separate local preview, register the precise loopback callback instead, for
example `http://127.0.0.1:5173/api/account/google/callback`, using whichever free port
that preview actually serves. HTTP is allowed only on loopback. Avoid a trailing
slash in `COMMUNIT_PUBLIC_ORIGIN`. The frontend's `/api/` proxy reaches the backend;
the Google redirect remains on the browser's frontend host.

Configure these **server-only** values in a private environment, never `VITE_*`,
frontend bundles, Git, release manifests or chat:

For the current local preview, repository-root `.env` contains the Google credentials
and enabled account flag; email stays disabled. It is ignored by Git with mode 0600. This
workspace's separate account secret was generated locally; Google supplies only
the client ID and client secret. Fill only that private file, keeping `.env.example`
blank. The backend does not automatically
read `.env`; [RUN_LOCAL](../RUN_LOCAL.md#optional-local-google-credentials) explains
explicit loading and the local callback. Local activation/restart was authorized
on December 5. The production values below still require separate deployment
authorization; `.env.example` remains blank and disabled.

```text
COMMUNIT_ACCOUNTS_ENABLED=1
COMMUNIT_PUBLIC_ORIGIN=https://YOUR-PUBLIC-FRONTEND
COMMUNIT_ACCOUNTS_DATABASE=/absolute/private/accounts/accounts.sqlite3
COMMUNIT_ACCOUNT_SECRET=<a separate cryptographically random secret, at least 32 characters>
COMMUNIT_GOOGLE_CLIENT_ID=<the web client ID ending .apps.googleusercontent.com>
COMMUNIT_GOOGLE_CLIENT_SECRET=<the web client secret>
```

Keep the account secret stable across API/worker restarts and identical for both.
Rotating it invalidates sessions, ongoing OAuth flows and email links; it is separate
from the Google client secret and owner configuration. Provision secrets directly in
the private runtime environment. Start an isolated saved-data backend as described in
[RUN_LOCAL](../RUN_LOCAL.md); never reuse a protected database for account testing.

## Email behavior and Azure activation

Presentation update (December 10, deployed at 13:41 UTC after user approval):
both confirmation and weekly digest now
use the requested lilac/mint frame, pale inset sheet, plum type and underlined
links. Confirmation has an outlined purple action. The digest's HTML alternative
uses the same selected events, saved markers and optional learning offers as its
unchanged plain text, with readable Philippine dates. Empty sections are omitted.
All content and URL attributes are escaped. No catalogue, consent, token, schedule,
transport or retry behavior changed. The original PNG is optional; solid colors,
inline styling and table layout keep basic email clients readable without the
gradient, translucency, head styles or image. Font and decorative support vary by
client; actual inbox rendering remains untested.

Local previews: `http://127.0.0.1:5218/`; startup and evidence:
`data/lilac-email-2026-12-10/`. Preview data and links are disposable fixtures;
actions do not modify an account or send mail. This release supersedes the
December 9 email styling below. All 227 installed source hashes, 72 frontend hashes,
11 protected hashes and public health/homepage/logo checks passed. Staged and
installed probes each checked four email variants with networking disabled and
in-memory fixtures. The mail timer is active; no test email or manual outbox pass
was invoked. Deployment/rollback evidence: `data/lilac-email-live-2026-12-10/`.

Presentation update (December 9, deployed to Azure at 14:59 UTC after user approval):
confirmation messages include both the
original plain text and branded HTML. The HTML uses the existing CommunIT logo,
paper/pale-blue account colors and a cobalt confirmation link; raw token URLs stay
out of its visible copy. The logo is optional, uses the configured site's existing
public PNG and contains no tracking token. Manrope falls back to standard email
fonts. Subject, 48-hour expiry, confirmation and unsubscribe semantics are unchanged.
SMTP preserves both MIME parts; Azure receives `plainText` and optional `html`.
Digest bodies remain plain text. All 67 isolated account/mail tests and staged and
installed server render/preflight checks passed. The existing mail timer is active;
no test message or manual outbox pass was invoked. Actual inbox-client rendering of
the new HTML remains unverified. Synthetic previews are under
`data/confirmation-email-2026-12-09/`; deployment evidence is under
`data/confirmation-email-live-2026-12-09/`.

The API only records consent and queues work. It never sends email during requests.
Opt-in queues a confirmation message; the link expires in 48 hours and is single-use.
No digest is sent until confirmed. Saving preferences can request a fresh confirmation
at most once per UTC day while the subscription is pending. Opt-out and later re-opt-in
create a new subscription generation. Links carry purpose-specific HMAC tokens in URL
fragments, which the account page removes after loading them into memory.

The worker queues one digest per subscription generation/current **Manila week**.
It sends on the first eligible worker pass that week, including after first confirmation,
rather than at a promised weekday/hour. It never backfills previous weeks. It uses the
current public catalogue at preparation time: up to twelve upcoming events from today
through seven days ahead, with dates converted to Manila, and optionally four learning
offers. Saved events are marked when selected, but this is not yet a personalized
reminder service. Empty digests are skipped. No collection or verification refresh runs.
Public event projections retain the existing normal read-time expiry/pruning behavior.

Azure Communication Services Email and implicit-TLS SMTP are supported transports.
For Azure Email, use a verified sender
and review its availability, subscription eligibility, quotas and complete cost fit
within the user's no-out-of-pocket Azure student plan before provisioning/activation.
Email is consumption-billed; neither this integration nor a daily application cap is
a guarantee of free service or a cloud spending cutoff. Retain Azure spending protection.

`deploy/azure-vm/accounts.env.example` separates account/Google/email secrets from the
collector's shared environment. On the approved VM it belongs at
`/etc/communit/accounts.env`, root:communit 0640. Account storage belongs at
`/var/lib/communit/accounts/`, communit-owned 0700, with SQLite files 0600. The API unit
loads that file optionally. The collector cannot access it or the account directory.

Actual delivery additionally requires:

```text
COMMUNIT_ACCOUNT_EMAIL_TRANSPORT=azure
COMMUNIT_ACCOUNT_EMAIL_SENDER=<verified bare sender email address>
COMMUNIT_ACCOUNT_EMAIL_CONNECTION=<private ACS connection string>
COMMUNIT_ACCOUNT_EMAIL_DAILY_LIMIT=100
COMMUNIT_ACCOUNT_EMAIL_APPROVED=1
```

For Gmail instead, set transport to `smtp`, sender to the authenticated Gmail
mailbox (or a verified alias), and configure `COMMUNIT_ACCOUNT_SMTP_HOST`,
`COMMUNIT_ACCOUNT_SMTP_PORT`, `COMMUNIT_ACCOUNT_SMTP_USERNAME` and
`COMMUNIT_ACCOUNT_SMTP_PASSWORD`. Use `smtp.gmail.com`, port `465`, and an app
password. Retain the same explicit approval and daily cap. SMTP verifies TLS and
sends once; an ambiguous outcome is never automatically retried. Changing
transport does not reset consent, confirmation, outbox state or the daily budget.

The last switch is a deliberate activation gate after the Google, sender, budget and
deployment checks. Until then, use the disabled transport. The templates
`communit-account-mail.service` and `.timer` are inert repository files: the timer
checks every five minutes, is non-persistent, and does not change the collector's
06:00 schedule. The worker retains explicit listing/profile paths for configuration
and storage-separation checks; it reads published event/course projections over
bounded HTTPS from the API. It cannot read owner storage or write listing storage.
`account-preflight.py --mail` validates environment, storage metadata/header bytes and
installed packages without a SQLite connection or provider request. It reads the
process environment; systemd loads the environment files before invoking it.

The outbox records submission intent before transport and checks current consent again
immediately before submission. Overlapping workers cannot claim the same pending row.
SDK submission retries are disabled. Timeouts/provider exceptions and abandoned
submissions become **uncertain**, never automatically resent; inspect provider status
before any operator repair. A persistent global Manila-day counter includes uncertain
attempts and survives deletion/opt-out. Previewing does not consume that counter or mark
mail sent. Once a submission is in flight, later unsubscribe/deletion cannot recall it.

Provider acceptance is not proof of inbox delivery. Production qualification still
needs verified sender DNS where applicable, real delivery/unsubscribe checks,
bounce/complaint handling and suppression, monitoring and backup/restore tests. There
is no automated bounce webhook or suppression-list integration in this first pass.
Keep sending disabled until these operational pieces and the cost review are complete.

Private live account data needs its own controlled backups, retention policy and access
rules. Finished/cancelled outbox rows are pruned after 90 days; uncertain rows are retained
for operator review. Accounts persist until deletion. Account deletion removes active
records; existing backups and provider retention require an operational deletion policy.
Do not publish `.eml` previews: they contain recipient data and usable email-link tokens.

## Local verification and preview

Run from the checkout with its compatible Node runtime on PATH:

```bash
export PATH="$PWD/.tools/node/bin:$PATH"
.venv/bin/python -m pytest -q tests/test_accounts.py tests/test_account_username.py tests/test_account_mail.py
npm --prefix frontend run build
npm --prefix frontend exec -- playwright test --config frontend/playwright.accounts.config.ts
```

The last check serves the current `frontend/dist` build from a disposable loopback Flask server on 5186 with an isolated
temporary account DB and an explicitly mocked Google exchange. It checks the real
browser/callback/cookie/API/database chain and sends no mail. The helper is a test-only
script, excluded from production exports; its fake provider is never installed in the
application. JWT signature/claim tests separately use real signed fixture tokens and
the production Google verifier. These tests do not prove live Google console settings,
Vercel/Azure proxy behavior or real Azure delivery.

To inspect email locally, use an isolated configured account backend with a disposable
opt-in, explicit saved listing/profile paths and disabled delivery:

```bash
CTF_DATABASE=/absolute/path/to/disposable-listings.sqlite3 \
CTF_SOURCES=/absolute/path/to/disposable-sources.json \
CTF_LEARNING_REVIEW_DATABASE= CTF_ENABLE_MANUAL_FETCH=0 \
.venv/bin/python -m backend.account_mail_worker \
  --preview-dir "$PWD/data/private-account-email-preview" --limit 10
```

This inherits the private account environment above. It writes 0600 `.eml` files to a
0700 directory, never calls the provider, and leaves pending delivery state unchanged.
Choose a new private preview directory when inspecting updated content.

## Useful next account benefits

Prioritize saved-event reminders, following organizers/topics/cities, and saved
learning opportunities with deadline reminders. Later additions could include a
personal calendar export and verified changes/cancellation alerts. These should stay
optional and use separate clear email preferences. Google Calendar access is not
needed for a downloadable calendar file. None of these follow-up features is claimed
as implemented here.

## Provider references

Local evidence is under `data/google-accounts-2026-12-04/`: 178 backend checks plus
18 deployment/preflight/release checks (six repeated release checks); production
build; full beta followed by 19 passing account/calendar checks after updating three
old owner-navigation expectations; one disposable full browser/API/DB flow; and seven
static checks with zero API/mutation calls. Responsive captures and inline UI review
are under `.impeccable/review/google-accounts/`. The source-only export includes no
credentials, account databases or test-provider stub.

- [Google OpenID Connect](https://developers.google.com/identity/openid-connect/openid-connect)
- [Google token verifier](https://googleapis.dev/python/google-auth/latest/reference/google.oauth2.id_token.html)
- [Google branding requirements](https://developers.google.com/identity/branding-guidelines)
- [Azure Email Python SDK](https://learn.microsoft.com/en-us/python/api/overview/azure/communication-email-readme?view=azure-python)
- [Azure Email pricing model](https://learn.microsoft.com/en-us/azure/communication-services/concepts/email-pricing)
