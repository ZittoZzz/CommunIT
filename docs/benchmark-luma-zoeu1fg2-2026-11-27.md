# Luma benchmark: TD Webinars Episode 1 · November 27, 2026

## Outcome

**Not listed: 0/1.** The unchanged backend did not verify or publish the supplied [TD Webinars Episode 1: Agentic Labs](https://luma.com/zoeu1fg2) event. Its URL was present in an independently fetched organizer calendar, but never entered the event-verification queue. A separate direct reference check then exposed an attendance-type parsing bug.

Presented by **Tutorials Dojo**, on **Zoom**, with a confirmed schedule of **November 27, 2026, 10:00–11:30 PM PHT**. Stable Luma identity: `evt-4dWjoCOLH3KlM2h`. Benchmark collection ran **10:36:33–10:38:55 PM PHT**, while the event was already underway. This is a current known-reference regression benchmark, not a blind evaluation or proof that the event was discoverable before it started.

| Check | Result |
| --- | --- |
| Present in the saved preview | 0/1 |
| Link present in independently fetched content | 1/1 |
| Queued as an event or returned as a native search hit | 0/1 |
| Accepted by direct primary-page verification | 0/1 |
| Present in the normal public API | 0/1 |

## Barrier 1: a fetched calendar's event links are not followed

The normal generic Luma search independently found **Tutorials Dojo Community Mini Davao Meetup**, at `https://luma.com/s1gxmioq`. Its existing ownership check fetched `https://luma.com/tutorialsdojo?k=c` at **10:37:43 PM PHT**. That response contained two event links, including the benchmark webinar. The existing `page_event_links` parser extracts the webinar URL successfully from this captured response.

However, this page was used as a `verification_link` to establish the Davao event's presenting calendar. Its other event links were not added to the normal traversal queue. Neither run requested the webinar page, returned it as a native search result, nor recorded it as accepted, rejected or deferred. The continuation mechanism therefore had no queued webinar to resume.

This is more specific than a general indexing failure: the system already fetched content containing an extractable event link. Publisher discovery and verification alone do not imply traversal, and publisher candidates do not automatically become recurring monitors. A possible future change is bounded traversal of newly verified calendar links within the existing run budget, while retaining separate monitor-admission rules. This benchmark does not implement that change.

## Barrier 2: Zoom is not recognized as online attendance

The reference's current primary metadata supplies `event.location_type = "zoom"`, `geo_address_info = null`; its visible page also labels the event Zoom. In `backend/luma.py`, `parse_community_event` recognizes only `online`, `virtual` and `meet` as online location types, both at the scope gate and when deriving attendance format. Consequently, the user-selected `online_scope: public` relaxation does not apply, and the actual direct verifier rejects it with:

> No confirmed Philippine venue; calendar membership alone is insufficient

The online event should not need a Philippine physical venue. The absence of a venue is not evidence that the listing itself is defective; the backend's enum handling is incomplete.

An isolated, offline counterfactual changed only the captured metadata's location type from `zoom` to `online`. The existing community parser then accepted it as `international_online`, with the supported schedule and open registration, retaining a geographic-eligibility review note. This diagnostic is excluded from every score and was never ingested into discovery or the saved preview. No runtime code or source data was changed.

The diagnostic leaves price unknown. Free learning materials and a free Tutorials Dojo portal account are distinct from an explicit event-ticket price; this report does not claim free admission or invent a signup deadline.

## Method and observed run

Started with a fresh isolated discovery database and the unchanged community configuration. Selected all four enabled Luma routes: Safe AI, CyberPH, broad technology calendars and native public search. Preserved their existing limits and complete profile membership, copying only saved cooldown state from the read-only preview snapshot. Predeclared one additional native-search run on the same isolated database to exercise deferred continuation. No event URL/title/ID, reference-derived publisher or expected answer was supplied to either scored run.

| Run / route | Status | Accepted announcements | Detail checks | Deferred |
| --- | --- | ---: | ---: | ---: |
| 1 · Safe AI calendar | ok | 1 | adapter-managed | — |
| 1 · CyberPH calendar | ok | 1 | adapter-managed | — |
| 1 · Luma technology calendars | ok | 7 | 34 | 0 |
| 1 · Native Luma search | partial | 9 | 60 | 37 |
| 2 · Native Luma continuation | partial | 12 | 60 | 40 |

All twelve native search requests completed successfully; six per run. Today's regional queries were Bacolod, alongside Philippines and online queries in Tech and AI. The second run resumed 37 deferred URLs. The final normal `/api/events` response was **HTTP 200**, with **22 unrelated listings and no reference match**. Counts above are per-route accepted announcements, not additive unique-event counts.

The last documented preview snapshot contains 66 stored events / 69 announcements. Neither its announcements nor saved discovery reports contain this reference. No local API was listening on 5001 during the initial check, so saved-state comparison used a read-only backup of `data/deduplicated-preview.sqlite3`. A separate concurrent session subsequently documented local startup; this benchmark did not start/restart the preview. This benchmark covers the configured Luma routes, not all 17 enabled providers.

## Verification and retained evidence

**174 targeted backend tests passed** across Luma, native search, online scope, query generation and discovery expansion. These tests verify unchanged behavior; they do not mean the Zoom gap is fixed. Full backend and frontend suites were not rerun for this report-only task.

Machine-readable result: [benchmark results](benchmark-luma-zoeu1fg2-2026-11-27-results.json). Ignored evidence root: `data/benchmark-luma-zoeu1fg2-2026-11-27/`.

- `discovery/inputs.json`: unchanged selected routes, full profile and backend hashes.
- `discovery/run-{1,2}/`: request logs, successful-response captures, reports and listings.
- `reference/`: separate supplied-page capture, actual rejection and labelled offline counterfactual.
- `saved-preview.sqlite3`, `saved-audit.json`, `saved-discovery-traces.json`: saved-state comparison.
- `evaluate.py`, `evaluation.json`, `discovery/api.json`: post-run scoring and normal API verification.
- `targeted-tests.log`, `protected-before.json`, `preview-logical-comparison.json`: validation and preservation checks.

Backend/configuration hashes and earlier frozen benchmark files are unchanged. The source preview's SQLite file bytes changed during the interval in which separate local startup was recorded. A read-only row-by-row comparison confirmed **all ten tables identical** to the initial backup, including events, announcements, revisions, sources and run reports. The physical change's cause was not independently established. This benchmark opened application snapshots read-only; all collection and API initialization used isolated copies. Other protected snapshots and the absent main database passed hash checks. `git diff --check` passed. Handoff updated; no application fix, source admission, preview refresh, deployment or schedule change by this task.
