# Readiness qualification

The December 6 work implements the review's concrete UI defects and local backend
preparation. Evidence is retained under `data/readiness-improvements-2026-12-06/`.
It does not establish a new UX score or authorize a production release.

## Repeatable local checks

- Production build and focused browser regressions: cached first rendering, native
  event links and new tabs, Back/Forward/focus/scroll, rapid navigation, date bounds
  across Manila midnight/leap years, capability copy and failure recovery.
- Rendered desktop/tablet/phone views, forced colors and enlarged text. Firefox and
  Playwright WebKit are separate engines; Linux WebKit is not physical Safari.
- Disposable full submission/account/publication flow, concurrency/rollback,
  contributor attribution, expiry and retained benchmarks. All identities are
  synthetic and provider responses are stubs.
- Private VM storage preflight, browser egress enforcement and process cleanup.
- Historical snapshot reconciliation, SQLite-consistent restoration, integrity and
  foreign-key checks, then concurrent application reads against a disposable copy.
  The in-process load report is a smoke check, not production capacity evidence.
- Static artifact hashes, unchanged payload hashes, private/API exclusions and
  browse → details → official action → return. Publishing remains on hold.

## Gates requiring the actual release environment

These remain open because they cannot be established using local fixtures:

Read-only inspection also found an existing local operational issue:
`ctfinder-ph-web.service` repeatedly exits with status 203 while its executable and
working directory still point to `/home/miguel/Documents/GitHub/ctfinder_ph`.
This legacy unit is separate from the observed CommunIT API (PID 3454, port 5002)
and Vite (PID 3483, port 5173). No unit was changed or restarted. Resolve the stale
unit configuration during an authorized service-maintenance pass; do not treat
this local source update as an installed-service repair.

1. Take fresh consistent snapshots of the served, scheduled, learning-overlay,
   account and submission stores. Reconcile current changes using the historical
   report as a rehearsal; preserve private approval/benchmark history and all
   original verification/expiry rules. Test a restore on the target host.
2. Qualify the actual HTTPS domain and proxy: TLS chain, redirects, exact origin,
   forwarded-header trust, Secure/HttpOnly/SameSite/path cookies, CSRF and hostile
   origin rejection. Complete Google sign-in and a human CAPTCHA in that setup.
3. Run the reviewed live sources through the isolated renderer on that host.
   Confirm robots/cooldown behavior, browser OS dependencies, peak memory and
   timeout cleanup. Namespace refusal is a failed source, never permission to
   re-enable unrestricted Chromium networking.
4. Configure the collector health check with the full active source profile and
   agreed monitoring/alert destination. Inject a stale/failed run in a disposable
   environment, observe an alert and its recovery, and confirm the recipient
   receives it. Inactive VM health service/timer templates are provided; no monitoring or alert transport has been installed here.
5. Confirm delivery of one explicitly authorized submission test notification to
   the intended inbox. SMTP authentication and mocks do not prove delivery.
   Public-account digest activation remains on hold.
6. Complete keyboard and native screen-reader tasks, actual browser zoom, physical
   iPhone/Android portrait/landscape and virtual-keyboard checks. Use representative
   phones to measure cold/warm usability, opening/scrolling and field performance.
   Headless/software-rendered timings cannot establish device smoothness.

## First-visit usability protocol

Use representative first-time visitors and observe without coaching. Ask them to
find an event they could attend, explain date/time/location/cost and any uncertainty,
compare another event, open registration and return to the exact browsing position.
Then ask them to find a course they qualify for and explain the footer date, course
terms-check date and static preview availability. Record completion, wrong turns,
assistance and the participant's explanation. Repeat after addressing recurring
confusion. This is a prepared protocol; no participant sessions have been claimed.

The release owner can reassess the original 29/40 UX and 14/20 technical ratings
when this evidence exists. Passing code checks alone does not establish 36–40/40
UX or 18–20/20 technical quality.
