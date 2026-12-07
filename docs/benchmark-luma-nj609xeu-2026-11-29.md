# Nova’s Launchpad benchmark and backend fix · November 29, 2026

**The existing routes found this event, but verification rejected it. The fix now allows normal discovery to verify, store and list it.**

Reference: [AWSUG e:Novators PH: Nova’s Launchpad 2026](https://luma.com/nj609xeu), published for **November 29, 1–6 PM PHT**, AIM Conference Center, Makati. Registration was closed independently of its running schedule; public ticket metadata supports free admission. The user's ongoing-event description matched the start of this investigation.

| Stage | Before | After |
|---|---:|---:|
| Independently discovered/fetched | 1/1 | 1/1 |
| Verified and stored | 0/1 | 1/1 |
| Public normal API | 0/1 | 1/1 |

The before run fetched the event three times through the existing Manila Tech directory and generic native Luma searches. Every verification rejected it with “No public presenting calendar URL is linked from the Luma event.” This was a verification failure, not missing source coverage, a refresh-interval issue, closed registration, or a listing-window exclusion.

## Root cause and correction

1. The event’s organizer calendar has no slug. Its real public anchor is `/calendar/cal-…`. The verifier recognized slug URLs and `?k=c`, so it skipped the visibly linked calendar despite matching event/calendar IDs.
2. That calendar page uses `/calendar/[...calendarId]` and unwrapped `initialData`, while the parser only accepted `initialData.kind` plus `initialData.data`.

`backend/opportunity_pages.py` now recognizes the actual matching calendar-ID anchor and fetches it normally. `backend/luma.py` accepts the alternate metadata only when the route, query calendar ID and returned calendar ID agree, access is public and `has_access` is true. The existing event/calendar ownership check still runs. `backend/luma_discovery.py` supports the same explicit directory shape and rejects malformed or mismatched ID routes instead of calling them healthy empty results.

No event URL/title, organizer ID, expected date or replay fixture was added to runtime discovery. The **19 enabled / 21 disabled** profile, queries, budgets, source selection and native-search endpoint are unchanged. The newly corroborated publisher is only a candidate; no monitor was admitted. Philippine location/topic/CTF checks, access policy, cooldowns, uncertainty and retention remain intact.

## Timing and evidence

Before: **5:53:52 PM–5:57:48 PM PHT**. After: **5:58:50 PM–6:02:37 PM PHT**. Each predeclared benchmark used a fresh database, the entire unchanged community profile, then one native Luma continuation; only provider cooldowns came from the read-only working-board baseline.

The post-fix normal collector fetched the event at **5:59:52 PM PHT** and its matching public calendar immediately afterward, just before the published 6 PM end. The event was stored through the normal route. By final API evaluation at **6:02:53 PM PHT**, it was correctly **finished / finished** (the UI's Past section). Closed registration was not confused with event completion. Tests separately verify an ongoing event with closed signup remains publicly Upcoming and transitions to Past after its confirmed end.

The after run made **279 public checks**. Its normal API has **24 public events**, with section counts `{"upcoming": 22, "finished": 2}`. Exact requests, decisions, payloads and comparison results are preserved in the [machine-readable results](benchmark-luma-nj609xeu-2026-11-29-results.json) and ignored evidence directory `data/benchmark-nj609xeu-2026-11-29/`. The direct reference checks are diagnostic only and receive no discovery credit. Prior frozen benchmark scores/artifacts are unchanged.

## Validation and activation

**126 targeted tests and all 1,204 backend tests passed**; `git diff --check`, both isolated normal API evaluations, SQLite integrity/foreign keys, unchanged runtime-input comparison and both pre-edit/post-edit protection audits passed. The new synthetic regressions cover matching/mismatched IDs, route/query mismatch, private access, no visible link, foreign hosts/ports/venues, blocked reads, malformed directories, candidate-only publisher handling and ongoing/ended lifecycle with closed signup.

Restarted only local API **5002**, retaining the same database/profile; Vite remains **5173 → 5002**. Observed replacement PID **28897** is a dated checkpoint. API/proxy agree on **47 saved public events**. All operational event/history/discovery/publisher/run table hashes are unchanged and a read-only pre-restart backup is retained. The protected main database remains absent, and installed collection units remain unchanged.

**No working-board collection or manual insertion was performed.** The event is proven in isolated benchmark data, not newly inserted into the user's saved board. The next ordinary collection uses the fixed parser, but continued discovery of this now-ended event depends on what the public directories return. Daily **06:00 Asia/Manila** remains unchanged. No frontend work, deployment, commit or push. Handoff updated.
