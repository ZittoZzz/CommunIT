# Event submissions and owner review

Updated December 10, 2026; deployed to https://communit-ph.tech at 00:50 PHT. The existing Submit Event invitation opens `/?view=submit-event`. The layout, gradient, navigation and in-memory drafts are preserved. Submission alone stays private and pending. In the owner dashboard, **Approve → Approve and publish** confirms public publication and records a benchmark in one transaction. No submitted link is fetched, and no collection runs.

## Contact and correction intake · December 10 live release

Both Contact us and Report a correction open `/?view=contact`; corrections add `correction=<encoded public event ID>`. The correction field is filled in and read-only. A visitor can switch it to a general message. Draft text and reply details stay in memory, out of URLs, history, analytics and browser storage. Back/Forward and Sources navigation retain the draft and original return position.

The browser uses `GET /api/account/contact-messages/config` and `POST /api/account/contact-messages`; `/api/contact-messages[/config]` are equivalent guest aliases. Mandatory server-verified CAPTCHA, origin/JSON guards, token replay claims and attempt quotas are shared with event intake. Signed-in requests also require CSRF. Allowed fields: `kind` (`contact` or `correction`), `event_id` (corrections only, 1–256 characters), optional `name` (100 characters) and `reply_email` (254 characters), `message` (10–3,000 characters), `captcha_token`, and empty `website`. The body must be smaller than 24 KiB. Multiline Unicode messages are supported; unsupported controls are rejected. IDs resolve against the current permitted public event projection; client-supplied titles and URLs are rejected. Nothing is fetched or automatically corrected/removed.

Accepted messages live in a new `contact_messages` table in the existing private submissions store, bounded to 1,000 unread / 5,000 total records. An identity-scoped HMAC of normalized content prevents duplicate rows for 24 hours and returns the same generic 202 receipt. Owner-only `GET /api/owner/contact-messages?status=unread|resolved[&before=...]` uses 25-row cursor pages; `POST /api/owner/contact-messages/<id>/resolve` requires origin, owner session and CSRF with `{"resolve":true}`. Messages are available under **Messages** in the owner dashboard. Resolution never edits events or deletes messages. Optional reply addresses are displayed only in that private inbox; no automatic reply is sent to them.

**Email flood control:** event and contact alerts share an atomic, persistent quota of **3 attempted alerts per rolling hour and 10 per rolling 24 hours**, across SMTP and webhook delivery. Reservation commits before network I/O; failures, uncertain sends and process restarts cannot reset or refund it. Excess alerts become `suppressed`, but intake remains saved and reviewable. Alerts contain only an ID and trusted owner-dashboard link, never submitted message text or reply addresses. All delivery destinations remain fixed server configuration. Account confirmation/digest mail and its separate controls remain unchanged.

CAPTCHA raises the cost of automated spam; it does not prevent every bot or volumetric attack. Layered attempt limits, replay protection, deduplication, bounded storage and capped alerts provide separate controls. Live Caddy trusts the published Cloudflare address ranges for `CF-Connecting-IP`, overwrites upstream `X-Forwarded-For`, and intake trusts only loopback Caddy. Two empty requests verified that the actual client buckets increased while loopback buckets stayed unchanged. This is a best-effort quota signal, not authenticated Cloudflare zone identity; shared ranges and direct origin access do not establish that boundary. NAT may group visitors. Firewall and Cloudflare dashboard settings are unchanged. See [deployment evidence and recovery](azure-beta-2026-12-07.md).

The schema migration is additive. Before a future deployment, use the existing protected backup/preflight procedure. A source rollback must retain recognition of the new contact table (or explicitly reconcile/export it); the older strict storage allow-list cannot open the expanded schema. Never restore an old private database over newer submissions to roll back UI or styling.

## Confirmed publication, current listings and benchmarks

The owner dashboard has Submissions, Messages, Current listings and Benchmarks views. Approve opens a native confirmation dialog; Cancel or Escape sends no decision. Confirming sends `{"decision":"approved","publish":true}` to the existing review endpoint. Rejection remains private. Earlier approved rows stay unpublished until their **Publish** confirmation; their review timestamps and reviewer are preserved.

The private queue migrates additively with publication/removal columns and an `approved_event_benchmarks` table. Approval, publication and the immutable benchmark reference commit together. Repeated/concurrent approval cannot create additional publications or snapshots. Publication validates the stored fields against current date/domain rules and rechecks normalized public URLs; active contributor URLs also have transactional uniqueness. Approval does not fetch or verify the submitted page.

Public events are a read-only merge of the existing listing database and explicitly published contributor rows. Only the event name, submitted Manila start time and validated event URL are known. Organizer, venue, cost, eligibility and registration availability remain unknown. Approval never fabricates primary-page verification timestamps. The two-day event visibility horizon applies, while private approval/benchmark history remains retained. Public listing, direct permalink, account saves/digests and submission duplicate checks share this projection. A collected event with the same normalized URL takes precedence; contributor publication remains stored and can appear again if the collected counterpart disappears while the contributor event is still within its visibility horizon. No benchmark reference becomes a discovery seed.

**Current listings** shows active upcoming and ongoing events in chronological order, excluding past, finished and cancelled events. It marks collected versus contributor listings and offers Remove only for contributor publications. Past public permalinks expire after the two-day retention period; approval and benchmark history remains private and retained. **Remove → Remove from listing** hides that publication, preserving approval, original details and benchmark history. This does not delete collected events or send email. Removed publications cannot be reapproved through the review endpoint. The next public API request reflects publication/removal without a backend restart; an already open visitor page updates on reload.

**Benchmarks** automatically includes all approved submissions, including earlier approvals. Each record freezes the submitted name, start, link and original approval timestamp. Current publication/removal timestamps accompany that reference. Download benchmark JSON exports a versioned object with `kind: approved_contributor_events` and `events`. The owner-only `GET /api/owner/benchmarks[?download=1]` endpoint is no-store; the list/export contains no account IDs, usernames, CAPTCHA details or notification metadata. It is a known-reference dataset for later benchmarking, not a blind-evaluation score or automatic source-admission list.

All management endpoints reuse owner session/grant revalidation. Publication and removal require exact-origin JSON and CSRF. `GET /api/owner/listings` and `POST /api/owner/listings/<event_id>/remove` are owner-only. Public reads never create/migrate the private database. Existing SMTP transport and public-account email settings are unchanged.

The form explains that contributor credit requires submitting while signed in and
setting a username in My account. Approved, published events use the account's
current chosen username; Google name and email stay private. Clearing the username
or deleting the account removes the credit on the next listing read. See
[editable contributor usernames](google-accounts.md#editable-contributor-username).
The former signed-in CAPTCHA exemption copy has been removed, without replacement account-specific copy.

## Rules and API

The browser uses `GET /api/account/event-submissions/config` and `POST /api/account/event-submissions`. These aliases are within the existing public account cookie's `/api/account` path. The original `/api/event-submissions[/config]` routes remain available with the same server rules, but ordinary browsers do not attach account cookies there. Cookie scope and Google OAuth are unchanged.

The POST JSON contains `event_name`, `event_start`, `event_link`, an optional empty `website` honeypot, and `captcha_token` for every request, including signed-in accounts. Date and time remain one timestamp on the wire (`YYYY-MM-DDTHH:MM:SS+08:00`). Unknown fields and duplicate JSON keys are rejected. Requests require the configured exact Origin, JSON content type, compatible Fetch Metadata and a body smaller than 8 KiB. Authenticated requests also require the session's `X-CSRF-Token`; config provides it without exposing account details. Responses are never cached.

Server rules:

- Trim and NFC-normalize names; require 3–150 Unicode characters and reject control characters.
- Require a real calendar date and time in UTC+8. The Manila calendar date must be today through the same calendar day next year, inclusive. February 29's next-year boundary is February 28. Today's earlier times remain valid because the requirement is date-based.
- Require a complete HTTPS URL of at most 2,048 characters. Existing protections against credentials, control/ambiguous encoding, local hostnames, private IP literals and nonstandard ports remain. Submitted URLs are never resolved or fetched.
- Reject blocked domains and their subdomains on label boundaries. `COMMUNIT_SUBMISSION_BLOCKED_DOMAINS` is a comma-separated configuration value; the default blocks common URL shorteners. Set the full list to add a known-bad domain, retaining desired default entries.
- Normalize comparison URLs: lowercase/IDNA hostname, default ports, HTTP/HTTPS equivalence for legacy listing links, no fragments or trailing slash, sorted query parameters, and no `utm_*`, `fbclid`, `gclid`, `dclid`, `msclkid`, `mc_cid`, `mc_eid`, `_ga` or `igshid`. Preserve meaningful query parameters, path case and encoded path separators.
- Compare organizer, registration and announcement URLs from the public event projection through a read-only database connection, plus all retained private queue records. Return `409` and “This event is already on the board or in review.” No private identity or review decision is disclosed. Retaining rejected rows in this comparison preserves the previous rule that submissions never reopen a reviewed row.
- After successful CAPTCHA verification, a populated honeypot returns the normal `202 {"status":"pending"}` receipt without inserting a submission or notifying the owner. Abuse counters/token hashes may still be consumed.
- Insert with `status=pending`, a UTC submission timestamp, the verified account ID or an explicit anonymous flag, CAPTCHA review status, and notification delivery status. SQL values are parameterized. React renders submitted text as escaped text, never HTML.

A successful receipt clears the form. Validation errors are associated with fields and focus the first affected field; failed attempts retain input. Session expiry preserves the draft; every attempt still requires a fresh CAPTCHA. CAPTCHA tokens reset after submission attempts. Static snapshots do not load CAPTCHA or call account/submission APIs.

## Google Cloud CAPTCHA setup

Google Cloud reCAPTCHA Enterprise checkbox integration was selected by the user instead of Turnstile. `backend/submission_security.py:verify_captcha` is the provider boundary.

1. In the same Google Cloud project, enable the reCAPTCHA Enterprise API.
2. In [reCAPTCHA → Keys](https://console.cloud.google.com/security/recaptcha), create a Web key. Under Additional settings, enable **Will you use challenges?** to create a checkbox key. Keep domain verification enabled. Register exact development hostnames (`localhost` and the local `127.0.0.1` address if used), without scheme/port/path. Use a separate production key restricted to the production hostname.
3. Copy the checkbox key ID/site key from the Keys list. Copy the Project ID from the Cloud project dashboard.
4. In [APIs & Services → Credentials](https://console.cloud.google.com/apis/credentials), create a backend API key in that project and restrict its API access to reCAPTCHA Enterprise API. Do not apply browser/referrer restrictions to this server key. For deployed servers with known egress addresses, apply matching IP restrictions.
5. Add these to the existing private, ignored root `.env`, preserving Google OAuth and account/owner secrets:

```dotenv
COMMUNIT_RECAPTCHA_SITE_KEY=
COMMUNIT_RECAPTCHA_PROJECT_ID=
COMMUNIT_RECAPTCHA_API_KEY=
COMMUNIT_SUBMISSION_WEBHOOK_URL=
```

The site key is public and returned by config. Project/API credentials remain server-side. Google sign-in's client ID/secret are separate. The API key is sent to Google in `X-Goog-Api-Key`, never in a browser bundle, query string or log. The backend loads process environment, so values require explicit environment loading and an API reload before taking effect; saving `.env` alone does not activate them. Keep the existing `COMMUNIT_PUBLIC_ORIGIN` consistent with the browser origin and Google hostname. For Azure, use backend App Settings or Key Vault references; never frontend `VITE_*` secrets. No Azure resource or installed service was changed.

Every request needs a nonempty token. The server calls Google’s assessment endpoint and checks `tokenProperties.valid`, hostname and a timezone-aware creation timestamp within 120 seconds. A persistent SHA-256 token claim prevents concurrent/repeated use across event and contact endpoints; claims expire after 24 hours and are bounded. Missing configuration pauses intake for everyone. Invalid/expired/replayed tokens, malformed responses and provider errors reject. Transport failures/timeouts and provider 5xx return 503 without saving a submission or sending an alert. The browser retains details and offers CAPTCHA retry. Historical rows marked `captcha_status=unavailable` remain readable; no new row uses that status.

Explicitly rendered checkbox widgets do not support actions; this implementation does not require a score-widget action or risk threshold. Use a dedicated checkbox site key. References: [key creation](https://cloud.google.com/recaptcha/docs/create-key-website), [checkbox rendering](https://cloud.google.com/recaptcha/docs/instrument-web-pages-with-checkbox), [backend assessment and explicit-checkbox action limitation](https://cloud.google.com/recaptcha/docs/create-assessment-website).

## Authorized local integration · December 5, 2026

After the user saved the three CAPTCHA settings in private `.env` and requested integration, the local API was reloaded from observed PID 19924 to 26692, preserving all existing environment values and adding only the CAPTCHA values. Frontend PID 3261 was untouched. A copied-database preflight passed. Existing queue rows, all 37 public event IDs and six learning-program IDs, protected database/WAL/configuration/service hashes and `.env` were preserved. Private backups precede the queue's additive migration.

A real Google assessment authenticated successfully and rejected a deliberately invalid probe token. Both direct/proxied configuration endpoints advertise CAPTCHA and reject token-less requests. No real submission or user session was used. The user saved both `localhost` and `127.0.0.1` in the checkbox key's allowed domains. After domain propagation, fresh browsers display the real checkbox at both `localhost` and the configured `127.0.0.1` origin. Google API authentication and widget loading are qualified; a human-completed challenge and real event submission remain untested. The webhook is not configured and account email remains disabled. Evidence: `data/submission-rules-2026-12-05/activation/`.

## Storage, quotas and deployment

`COMMUNIT_SUBMISSIONS_DATABASE` selects the private SQLite queue (default ignored `data/owner/event-submissions.sqlite3`). Existing ownership, 0700 parent/0600 file, no symlink/hardlink, and separate-database checks remain; account storage is also protected. New columns and a token-claim table migrate additively only when this queue is opened. Existing decisions, timestamps and old fingerprints remain intact; legacy URL comparison keys are backfilled. No listing database migration is performed.

Persistent atomic fixed UTC-window **attempt** limits are five/hour per anonymous IP; five/hour and twenty/day per account; thirty/hour and one hundred/day per network address across accounts and guests, with global caps of 100/hour and 500/day. Contact, correction and event attempts share all these buckets. Failed CAPTCHA/validation and duplicate attempts count, limiting provider calls as well as stored spam. Requests rejected for Origin/CSRF or malformed non-object JSON do not count. A throttled identity cannot continue spending global quota. Identity keys use HMAC-SHA256 with the existing owner secret; raw addresses are not stored in submission data or counters. `429` responses include a clear message and the actual remaining-window `Retry-After` seconds. Network calls occur outside database write transactions.

Forwarded IPs are ignored by default. `COMMUNIT_SUBMISSION_TRUSTED_PROXIES` can explicitly list trusted peer CIDRs. Only behind those peers does the server parse `X-Forwarded-For`, walking from right to left past trusted hops. Invalid chains fall back to the peer. Configure only real proxy networks, require the edge to overwrite/append trustworthy addresses and prevent direct backend bypass before public activation. Do not set all-address CIDRs. No paid WAF or API Management is required or provisioned.

Capacity remains 1,000 pending / 5,000 total rows. Queue overflow pauses distinct inserts. Review releases pending capacity; total-capacity recovery remains deliberate protected backup/export/offline maintenance, never a public purge endpoint. Duplicate checks and insertion share one queue transaction. Listing reads use a separate read-only snapshot; a simultaneous publication still requires the existing owner publication checks.

## Admin notifications

The user selected direct email to `communit.philippines@gmail.com`. Admin alerts use their own SMTP credentials and fixed sender/recipient. Public-account confirmation/digest email stays disabled and its consent, outbox, worker and Google login credentials are unchanged. No Make account or webhook is needed for SMTP delivery.

A pending delivery state is inserted atomically with an accepted submission. After commit, the server atomically reserves the shared alert quota and claims it as `sending`, then sends one message over verified implicit TLS. Both the SQLite write transaction and connection are closed before network activity. The message contains only a generic subject/body, server submission ID and trusted owner dashboard URL; no submitted name/link, user account ID, IP or CAPTCHA token. Recipient and sender are single bare ASCII mailboxes from backend configuration, never user input. SMTP debug logging is not enabled.

Successful SMTP acceptance marks `sent`; this does not certify inbox delivery. Connection/authentication failures and definite SMTP rejections mark `failed`. A timeout/disconnect while sending or an interrupted process remains `sending` (delivery unconfirmed). A QUIT failure after acceptance does not undo `sent`. Neither failure reverses intake, triggers a webhook fallback or causes an automatic retry. Duplicate/replayed submissions and filled honeypots never send notifications. The owner queue displays disabled/pending/failed/unconfirmed/suppressed states; disabled means **not configured when submitted**. Old disabled rows are not emailed retroactively.

### Direct Gmail setup

Local activation completed on December 5, 2026 after the user supplied the private app password. Gmail certificate validation, authentication and NOOP passed without sending email. A copied-database preflight preceded the API reload from observed PID 26692 to 31373 (reverify); frontend PID 3261 stayed unchanged. All 36 then-current public event IDs, six program IDs, existing queue rows, protected files and prior environment settings were preserved. Direct submission alerts are enabled locally; inbox delivery remains unverified. Evidence: `data/submission-direct-email-2026-12-05/activation/`. The following steps document setup for future environments; the password is intentionally omitted below.

1. Sign into the CommunIT Google account and enable 2-Step Verification if needed.
2. Open [Google App Passwords](https://myaccount.google.com/apppasswords), name the app `CommunIT event alerts`, and create a password. Some organization/Advanced Protection accounts do not support app passwords; use a supported sender provider if unavailable. This adapter uses SMTP credentials separately from public Google sign-in.
3. The private, ignored mode-0600 root `.env` has been prepared with the values below. Add the app password without the display spaces to `COMMUNIT_SUBMISSION_SMTP_PASSWORD`. Never use the regular Google account password or paste it into a template, chat or frontend configuration.

```dotenv
COMMUNIT_SUBMISSION_NOTIFICATION_TRANSPORT=smtp
COMMUNIT_SUBMISSION_SMTP_HOST=smtp.gmail.com
COMMUNIT_SUBMISSION_SMTP_PORT=465
COMMUNIT_SUBMISSION_SMTP_USERNAME=communit.philippines@gmail.com
COMMUNIT_SUBMISSION_SMTP_PASSWORD=
COMMUNIT_SUBMISSION_SMTP_FROM=communit.philippines@gmail.com
COMMUNIT_SUBMISSION_SMTP_TO=communit.philippines@gmail.com
```

4. Reload the local API with only these added settings while preserving its existing environment and database/profile. The backend does not automatically read `.env`. Loading incomplete configuration does not enable delivery; intake continues with disabled notification status.
5. Qualify credentials and an explicitly requested test email, then check the inbox and spam folder. Do not create fake events in the live queue for delivery testing. A real user submission should remain pending and create one admin alert.

SMTP uses certificate/hostname verification, a five-second timeout per blocking operation, and implicit TLS on the configured port (465 for Gmail); port 587/STARTTLS and plaintext fallback are not supported. Provider sending limits still apply. `COMMUNIT_SUBMISSION_NOTIFICATION_TRANSPORT=disabled` disables alerts. Templates keep this disabled and all credentials blank. No new dependency is needed. Contact intake adds a table and indexes to the existing dedicated submissions database when opened.

For existing installations, the omitted transport setting retains the old webhook behavior when `COMMUNIT_SUBMISSION_WEBHOOK_URL` is populated. Explicit `webhook` sends the existing generic JSON once over HTTPS with no redirects. SMTP mode never calls it. No real email or webhook was sent in the automated checks.

References: [Google app password requirements](https://support.google.com/accounts/answer/185833), [Gmail SMTP host and ports](https://developers.google.com/workspace/gmail/imap/imap-smtp), [Python SMTP/TLS behavior](https://docs.python.org/3/library/smtplib.html).

## Assumptions and differences from the former implementation

- User selected Google Cloud reCAPTCHA; no Turnstile credentials are needed.
- Name limit, date horizon and HTTPS-only links intentionally replace former 1–180 character, yesterday-to-two-years, HTTP(S) rules.
- Duplicate responses now reject instead of returning a success receipt. Comparison includes retained reviewed rows to prevent reopening them.
- Limits apply to attempts in fixed UTC windows, with existing global caps retained. The optional anonymous follow-up email field was omitted, so all four visible event fields remain required.
- Direct admin notifications are enabled locally using the private SMTP app password; inbox delivery remains unverified. Public-account email and Azure deployment remain on hold. The later December 10 local change requires CAPTCHA for everyone and pauses all intake if configuration is missing.

## Implementation map

- `backend/event_submissions.py`: validation, normalized duplicate keys, private schema migration, quotas and replay claims.
- `backend/submission_security.py`: Google assessment adapter, configurable blocklist and trusted-proxy address extraction.
- `backend/submission_routes.py` / `backend/submission_notifications.py`: session-aware intake, pending-only insert, queue metadata and direct SMTP/optional webhook delivery.
- `backend/account_routes.py` / `backend/app.py`: reuse the current session lookup and provide the read-only public duplicate projection.
- `frontend/src/event-submissions.tsx`, `submission-captcha.tsx`, `owner-submissions.tsx` and scoped submission CSS: checkbox lifecycle, errors, retained input and owner review flags.
- `.env.example` / `deploy/azure-vm/communit.env.example`: blank backend credential/configuration templates.

## Manual verification

Use a disposable environment/queue and test event links. For real Google verification, configure a domain-restricted development checkbox key and backend API key first. Do not test against the live owner queue with synthetic events.

1. **Anonymous, valid CAPTCHA:** sign out, open Submit Event, fill four valid fields, complete the checkbox and submit. Expect a receipt and cleared fields. Owner queue shows one anonymous pending row and verified CAPTCHA; configured admin email receives one notification. No public event appears.
2. **Anonymous, no CAPTCHA:** submit without solving. Expect a form message. POST the same JSON without `captcha_token` directly with the correct Origin: expect `400`, not a queued row. An invalid, expired or reused token also rejects.
3. **Logged in:** sign in through Google, submit a distinct valid link. Complete the CAPTCHA; the request goes to the account-scoped submission alias with CSRF and the token. Owner row has the server account ID and stays pending. Expire the fixture session mid-form: values remain, and CAPTCHA is still required.
4. **Duplicate URL:** resubmit a pending/public URL using a changed title, host capitalization, trailing slash and `utm_source` parameter. Complete a fresh CAPTCHA. Expect `409` and a link-level message; no second row or notification.
5. **Bad scheme/blocklist:** enter `http://example.org/event`, `javascript:alert(1)`, or `https://bit.ly/example`. Client rejects unsafe schemes; direct authenticated/valid-CAPTCHA requests also receive a server field error. Values remain editable.
6. **Honeypot:** in a disposable test, set hidden `website` to nonempty before sending an otherwise authorized request. Expect normal `202`; queue count and notification count do not increase.
7. **Rate limit:** make five anonymous attempts from one test IP, then a sixth with a fresh token. Expect `429` and Retry-After. A signed-in test account gets five/hour and twenty/day, shared across both forms. Spoofed forwarded headers from an untrusted peer cannot bypass limits.
8. **Outage/review:** mock the Google request timeout or 503, send a nonempty unused token and valid fields. Expect 503, no new row or alert, retained form details and a fresh CAPTCHA on retry. Missing credentials, invalid tokens and Google 4xx must also reject. Mock SMTP rejection: acceptance remains successful with delivery failure visible to the owner. Mock a connection loss during send: delivery stays unconfirmed and is not retried.
9. **Navigation/accessibility:** draft survives Back/Forward, Escape, Cancel and Sources. Check field errors with a keyboard, 320px viewport and enlarged text. Static snapshots issue no CAPTCHA/submission requests.

Automated verification uses `tests/test_event_submissions.py`, `tests/test_submission_rules.py`, account/owner suites, `frontend/e2e/submission-rules.spec.ts` and existing submission checks. `playwright.submissions.config.ts` starts a disposable Flask/SQLite server; only the external Google widget/provider are mocked. Production contains no CAPTCHA test bypass. Existing live databases, private credentials and running services are not test fixtures.

## Submit page consistency · December 5, 2026

The form page now uses the shared 1240px content width and responsive 40/24/16px gutters. Its 44px “Back to events” control starts immediately below the masthead, with 12px before the content. The form, title and footer stay aligned at the 800px stacking breakpoint.

A fixed 100svh background fades from CommunIT’s cobalt-tinted blue (#b7c9f4) through the invitation’s pale blue (#e7effa at 45%) to paper (#faf9f6 at 85%). Muted copy is #40526f, with at least 4.77:1 contrast across all stops. The existing paper form remains opaque; navbar styling and 18px blur are unchanged. Forced colors replaces the gradient with Canvas.

The final production build and six existing browser checks passed for submission, direct return, history/Escape/Cancel, retained drafts through Sources, delayed results and error recovery. A separate capture script checked six viewport widths, forced colors, enlarged text, success and unavailable intake; no overflow or browser errors were observed. All submission writes were mocked. Source changes are limited to page CSS and two Back labels, with existing test selectors updated. Captures and geometry: `.impeccable/review/submission-gradient/final/` and `data/submission-gradient-2026-12-05/visual-checks.json`. No backend restart, service/data change or deployment.

Historical December 5 copy follow-up (removed December 10): the review reminder included “Signed-in users can submit without completing a CAPTCHA.” directly above the Submit action, with an accessible description on the button. The user is implementing CAPTCHA separately; this change is wording only and does not verify or implement a bypass. Responsive captures at 1440/390/320px fit without overflow. Evidence: `data/submission-captcha-note-2026-12-05/`.

## Publication verification and local activation

December 5, 2026: production build, 284 backend checks and 13 browser checks passed. Tests cover explicit confirmation/cancellation, atomic rollback, concurrent approvals and normalized duplicate URLs, collected-ID collision protection, authentication/CSRF/origin guards, legacy approval backfill, removal, expiry, benchmark retention/export and public API/account/permalink consistency. Browser tests use mocks or a disposable API/SQLite server, never real owner credentials. The first full-flow attempt used a link selector for the existing listing button; correcting the selector completed the flow without a product change. Seventeen captures span 1440/820/390/320px and forced colors. Primary-agent rendered review: ship; delegated review lacked tools and supplied architecture reasoning only.

The local API was reloaded from observed PID 31373 to 38403 (reverify) after private backups and copied-database preflight. Its complete environment and Vite PID 3261 were preserved. All 36 existing event IDs, six program IDs, prior queue fields, account fields/saves, private configuration and protected file/unit hashes were preserved. Additive publication/benchmark migration backfilled one historical approved reference without publishing it. No real submission was approved/removed, no email sent and no cloud change made. Evidence and private backups: `data/submission-publication-2026-12-05/activation/`; checks: `data/submission-publication-2026-12-05/verification.json`; rendered review: `.impeccable/review/submission-publication/review.md`.
