# Luma missed-event benchmark — November 26, 2026

Reference: [Grok Bot Manila: Build Night](https://luma.com/grok-bot-manila-build-night), supplied by the user; tracking parameters removed. **The miss is reproduced, with two independent barriers: the configured calendars do not expose this event in their fetched pages, and the event verifier rejects its hidden Philippine venue.** Adding the organizer calendar alone does not make it publishable under the current verifier.

This is a **one-event known-reference diagnostic of the enabled Luma routes**, not a blind evaluation, a whole-community run, or a measurement of all Luma events. Earlier frozen benchmarks and their scores are unchanged. Machine-readable evidence: [benchmark results](benchmark-luma-2026-11-26-results.json).

## Results

| Check | Event discovered | Event accepted / visible in normal API |
| --- | ---: | ---: |
| November 23 saved preview | No matching saved announcement or event | 0/1 |
| Fresh run of the three unchanged enabled Luma routes | 0/1 | 0/1 |
| Separate direct supplied-page verification | Supplied reference; no discovery credit | 0/1 |
| Separate reference-assisted organizer-calendar run | 1/1 | 0/1 |

The fresh run completed **November 26 at 00:57:06 PHT**. Safe AI Philippines, CyberPH and `luma-tech-community` all completed with `ok` reports, retaining six other events in a fresh isolated database. Complete membership of the 33-source community profile was reconciled before selecting these three routes. The community route made **27 public-page checks against its 50-page budget**, accepted four events, and reported no deferred pages. Its configured roots were unchanged: `https://luma.com/cerebras` and `https://luma.com/manila`.

## Barrier 1: calendar coverage

The actual collector response from the Manila root contained **four embedded event links**; none was the reference. Cerebras exposed **17 links** without it. The reference slug was absent from all **35 captured responses**, including the other enabled Luma routes and robots checks. It never reached the normal run's event-verification decisions.

The event page links to [SpaceXSI for Manila, Philippines](https://luma.com/spacexai-manila?k=c), whose public calendar exposes the reference. That calendar is not a configured runtime root. Its calendar ID matches the event's presenting-calendar ID. In a separate database, normal calendar traversal discovered the event through that recurring URL; no individual-event seed was used in that run. Because the publisher was obtained from the supplied reference, this remains **assisted**, with no autonomous discovery credit.

Page-budget exhaustion does not explain this run's miss. However, Cerebras reports `has_more=true`, and the collector inspects the public rendered slice without undocumented pagination. This is not proof of absence from every calendar page. The broader `community-opportunity-search` route remains disabled by the November 23 qualification and was not run. The separate CTF-only `luma-manila` route is disabled as redundant; the active community route still fetches Manila.

## Barrier 2: event-location verification

The direct-page diagnostic and assisted calendar run returned the same rejection from `backend/luma.py`, `parse_community_event`:

> No confirmed Philippine venue; calendar membership alone is insufficient

The event has `location_type: "offline"`, `geo_address_visibility: "guests-only"`, and `geo_address_info: {"mode": "obfuscated"}`. It supplies neither `country_code: "PH"` nor `country: "Philippines"`, which the current parser requires for Philippine scope. Its own Schema.org Event also omits `location`.

The title names Manila and the description discusses the Manila community. The verifier does not use that text as a substitute for its country-field gate. The organizer's separate Organization schema has a Manila address, but that is **not event-venue evidence** and was not copied into the event. No restricted address was sought or inferred.

The page supplies **November 28, 2026, 14:00–21:00 PHT**, onsite attendance, free-admission wording and approval-required registration. The schedule is inside the 45-day window; the observed rejection occurs at the earlier location gate. The unmodified ticket helper independently extracts `approval_required` and no deadline, but leaves **price unknown** because ticket `cents` is null. Thus the explicit free-admission text is an additional field-extraction gap, not the cause of this discovery/admission failure. These partial observations are not an accepted listing or complete-field pass. November 25 confirmation/venue notifications were not treated as an application deadline.

## Saved state and historical uncertainty

The available preview has **42 events / 45 announcements**, with its latest saved collection ending **November 23 at 19:14:38 PHT**. Its records and Luma run decisions omit the reference. It was copied through SQLite's read-only backup path before inspection.

This establishes the saved absence and reproduces today's barriers. It does **not** establish publication/indexing time or whether the event was available during the November 23 run. The protected main database is absent in this checkout; no production deployment was queried or changed.

## Verification and evidence

- **218 targeted backend tests passed** across Luma, community Luma, opportunity-page parsing/discovery, source quality and source-index configuration. No application code was changed; passing tests confirm existing behavior, including its limitations.
- Normal `/api/events` returned **HTTP 200** through Flask's test client against both isolated databases: six unrelated events for the unchanged Luma run, zero for the assisted publisher run. Neither response contains the reference.
- Post-run assertions checked discovery/rejection/API outcomes and that reference inputs were absent from the scored runtime profile. Hash checks preserved source configurations, existing benchmark files and original scores. The original preview, services, schedules and unrelated work were not modified by this task. No UI/build or full backend-suite check was run for this report-only change.
- Pinned requirements were installed into a repository virtual environment. Initial sandbox dependency/network failures are retained separately and excluded from scoring. Successful public reads used the normal identified, robots-aware client. No paid API, login, challenge bypass or search provider was used.

Evidence is retained under ignored `data/benchmark-luma-2026-11-26/`:

| Artifact | Purpose |
| --- | --- |
| `saved-preview-copy.sqlite3`, `saved-preview-audit.json`, `saved-preview-report.json` | Read-only saved-state comparison |
| `discovery/{inputs.json,report.json,requests.json,captures/,events.sqlite3,api.json}` | Unchanged profile, normal run, complete returned-response captures and API |
| `reference/{verification.json,requests.json,captures/}` | Direct verification and matching organizer evidence |
| `assisted-publisher/{inputs.json,sources.json,report.json,requests.json,captures/,events.sqlite3,api.json}` | Separate recurring-calendar traversal and rejection |
| `evaluation.json`, `evaluate.py`, `evaluation.log` | Post-run scoring, never collection input |
| `run_discovery.py`, `check_reference.py`, `run_assisted.py` | Capture harness and separate diagnostic entry points |
| `targeted-tests.log`, `protected-before.json`, `discovery-sandbox/` | Tests, preservation checks and excluded network-failure attempt |

## Remaining work

Two improvements are needed: qualify broader recurring publisher discovery, and define evidence-backed handling for explicit Philippine event context with intentionally hidden venue metadata. A geographic fallback or Needs confirmation treatment needs synthetic regressions; organizer addresses and calendar membership alone must not become invented venues. The explicit-free-text extraction gap also remains. This benchmark enables no publisher, relaxes no geography rule, and inserts no event into the public board. `PROJECT_CONTEXT.md` records these gaps.
