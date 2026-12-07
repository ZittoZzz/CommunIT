# Free search expansion · November 26, 2026 (Asia/Manila)

## Result

Enabled `luma-public-search` in the community profile after independent generic-query qualification. Two bounded runs retained 20 primary-page-verified Upcoming events, including 13 identities absent from the populated preview baseline. These include the Tutorials Dojo Davao meetup and an AI event in Cabadbaran. The second run independently discovered the user's Grok benchmark under its changed title and URL. This is source qualification and a known-reference regression check, not a new blind benchmark score.

The community profile now has 34 routes: 17 request-eligible and 17 disabled. Default CTF/deployment configuration and schedules remain unchanged. The separate keyless web-search candidate remains disabled: all six queries completed in its latest trial, but 48 search hits and 40 primary checks produced zero accepted events.

## Implementation

- `backend/opportunity_queries.py` builds bounded, interleaved regional, nationwide and worldwide-online groups. Manila, Cebu, Davao, Baguio, Iloilo, Bacolod and Cagayan de Oro rotate across seven Manila calendar days. Nationwide and online searches run every day; first-query priority also rotates. Six queries run per source invocation.
- Web queries mix current-window month/year templates with date-free queries. The current 45-day window generates months automatically, including December/January rollover. Native Luma queries are date-free; event-page dates and the existing listing window determine eligibility.
- `backend/luma_search.py` uses the anonymous request observed in Luma's ordinary public category search UI: `https://api.luma.com/discover/get-paginated-events`, with `discover_category_api_id=cat-tech` or `cat-ai`, `pagination_limit=20` and generic query text. No account, API key, paid service, coordinates or access-block bypass is required. Search snippets provide URL/title hints only; existing event-page verifiers supply all event facts.
- `backend/opportunity_search.py` shares the existing primary-page budget, deduplication, scope, ownership, storage and API paths. Native search uses six search requests and at most 60 primary/ownership page checks per run. Full result slices are explicitly incomplete even when the server says `has_more: false`. Malformed, blocked, rate-limited and healthy-empty responses remain distinct.
- `backend/collect.py` resumes up to 80 deferred supported URLs from this source's latest recent report before new results. The report must be within the source's 45-day window. Saved queries and discovery paths survive continuation; saved hints never establish verified facts. Normal cooldown handling also applies to partially successful native searches. Reusing the database is necessary for continuation.
- Config validation covers query groups and supported search providers. Existing default CTF query behavior is preserved.

## Live qualification

Baseline: read-only `data/refreshed-preview.sqlite3`, 52 public comparison identities. Isolated evidence is under ignored `data/search-expansion-2026-11-26/`.

| Run | Successful searches | Primary checks | Accepted Upcoming | New vs baseline | Deferred |
| --- | ---: | ---: | ---: | ---: | ---: |
| Keyless web search | 6 | 40 | 0 | 0 | 59 |
| Native Luma initial | 6 | 60 | 10 | 6 | 37 |
| Native Luma continuation | 6 | 60 | 10 | 7 | 42 |

The continuation resumed all 37 previously deferred URLs. Across both native runs, 20 distinct events were retained, 13 new against the populated baseline. Reports remain partial because search slices and page budgets limit completeness. The first trial preceded the native provider-path prefix fix; its historical report is preserved. The continuation records the correct Luma provenance.

Search groups on this day used Iloilo, Philippines and online, each in Tech and AI. The generic `Philippines` / AI result supplied `https://luma.com/grok-bot-notion-manila-build-night`. It was deferred in the first run and primary-page-verified in the second. Its stable Luma ID, `evt-uz1LZa3qUU9dVkz`, matches the earlier reference `https://luma.com/grok-bot-manila-build-night`. Current title: **Grok Bot x Notion: Manila Build Meetup**. Stored as PH / Upcoming, November 30, 2026, 4:00–9:30 PM PHT, approval required. Structured ticket price remains unknown; the description's free wording does not repair the existing null-ticket-price discrepancy in this task.

Neither reference title, individual URL nor reference-derived calendar was supplied to runtime discovery. The stable ID was compared only after collection. Frozen benchmark artifacts and scores remain unchanged. Evidence: `luma-search-trial/{report,qualification}.json`, `resume/{report,qualification,combined-summary,benchmark-match}.json`, and `web-search-trial/`.

## Verification and limits

935 backend tests passed in isolated fixtures. New tests cover seven-day regional coverage, Manila month/year rollover, query budgets, date-free variants, native search parsing, PH events outside Manila, worldwide online events, foreign in-person rejection, primary-page evidence, duplicate fetching, cooldown persistence, deferred continuation/provenance, stale queue expiry and unsupported-host rejection. No frontend code changed.

After enabling the route, 42 focused configuration/native-search tests passed again. A new copy of the populated preview, `data/search-refreshed-preview.sqlite3`, received two normal partial CLI collections, retaining full source-profile membership and all historical records. The runs reproduced the 10 + 10 accepted events and 37 resumed URLs. Restarted only the identified preview API on 5001 with this snapshot (recorded PID 281283; verify before reuse). Main 5173 now returns 65 public listings, 47 currently Upcoming, with retained-page freshness **November 26, 2026, 9:26 PM PHT**. Counts change with lifecycle timing.

A live Chromium check confirmed HTTP 200 through the frontend proxy, searched for Grok, found one matching card, opened its detail and checked the updated organizer link, with no page errors. Evidence: `preview-run-{1,2}.json`, `preview-check.json`, `grok-board.png`, `grok-detail.png`, `browser-check.log` and `backend.log`. Full browser suite/build were not rerun for this backend-only change. `git diff --check` passed; hashes confirm both earlier preview snapshots, the absent main database, deployment configuration/index and frozen benchmark files are unchanged.

This public Luma endpoint is observed web-UI behavior, not a documented completeness guarantee. Availability, ranking and schema may change. Seven configured cities are an expandable regional sample; nationwide queries help but cannot guarantee every Philippine locality or event. The generic `online` query cannot guarantee all virtual listings. No production collector or schedule was changed; enabling the community profile affects future invocations that use it.
