# Backend discovery expansion — November 26, 2026

This is source qualification and a separate known-reference parser regression, **not a blind benchmark or a rescore**. Original benchmark files and scores are unchanged. All collection used new isolated databases under ignored `data/backend-discovery-2026-11-26/`. The preview database was read only for comparison; production defaults, services and schedules were not changed.

## Implemented behavior

| Improvement | Result |
| --- | --- |
| Broader public directories | The community Luma route now includes Manila's AI and Tech category pages alongside Manila city and Cerebras, with a shared 60-page cap. The parser supports the live category list shape and the older entries-object shape. |
| Publisher discovery and qualification | Matched public calendar IDs and actually linked calendar URLs become saved publisher candidates, including when an associated event is rejected. `backend.discovery_trial` tests selected saved candidates through the normal collector and emits disabled monitor proposals. |
| Measured search | Four platform-restricted regional queries, eight results each, a 40-page shared cap and daily Manila-date query rotation. The trial command can test the disabled search route without enabling it in the community profile. |
| Hidden venues | An event's explicit Philippine location statement can establish country scope without inventing an address. An offline event with a hidden venue, a Philippine city and an event-format term in its title can be retained as a reviewed location lead. Its region remains Unspecified and its upcoming listing goes to Needs confirmation. |

Structured foreign-country evidence blocks the location fallback. Organizer addresses, calendar membership, speaker/organizer biographies, audience-country language and search snippets do not establish a Philippine event venue. Conflicting, historical and negated location wording is not resolved by guessing. A later confirmed event-location revision clears the review flag; failed refreshes preserve it and history. Existing CTF verification is unchanged. Ongoing Luma attendance events can qualify through their verified start/end bounds; other platforms retain their existing cutoff gates, including Devpost's separate submission requirement.

Directory pagination, unsupported links and budget deferrals remain explicit partial results. Valid links survive a mixed directory containing unsupported destinations; an unreadable known directory is not a healthy empty check. No private pagination API, authenticated access, guessed publisher slug or event-detail recommendation traversal was added.

## Live qualification

The initial baseline was the saved preview with **42 stored events**. Trials ran on November 26 in Philippine Time. Full timestamps, metrics and preservation checks are in [the results](backend-discovery-2026-11-26-results.json).

| Trial | Observation | Decision |
| --- | --- | --- |
| Expanded Luma directories | 42 shared checks; eight verified Upcoming events; three identities absent from the saved preview; no page-budget deferrals | Keep both new category roots. All three additional identities came through category-only paths in this run. |
| Narrowed search | One of four queries completed, returning eight hits; 30 shared page checks verified three already-covered events. The next query received HTTP 429; the remaining queries were skipped. | Keep disabled pending incremental contribution and permitted provider availability. |
| Eight discovered publisher calendars | Three calendars returned verified Upcoming events already covered by the directory trial; five returned none. One calendar exposed an incomplete public slice. | Keep three disabled proposals; no redundant monitor automatically enabled. |
| Later rotated search trial | After the prior recorded cooldown, the first attempted query was again rate-limited; zero event pages fetched | Retain the new cooldown; do not describe this as zero matching events. |

The three additional directory identities were **The Locked In Residency**, **AIVF Manila Intellectual Salon**, and **Seekers Guild Open Table: Compass & Conversation X**. These are observed additions to a dated saved baseline, not a measurement of complete Luma coverage or guaranteed timely alerts.

The community profile still contains **33 routes: 16 enabled and 17 disabled**. The same enabled Luma source now has four roots. Search templates are ready for bounded requalification, but search remains disabled. Existing `sources.json` and `source-index.json` are byte-identical to the task baseline.

## Supplied missed event

The generic live trials **did not discover Grok Bot Manila: Build Night**. Its title, individual URL and reference-derived publisher were never added to runtime configuration or queries.

A separate replay of the frozen public event/calendar captures now accepts it as a location lead under **Needs confirmation**, with region Unspecified and an explicit hidden-venue review note. This is parser regression evidence only: it supplies neither discovery credit nor a new verification timestamp. Its exact venue and country remain unconfirmed; the separate null-ticket-price/free-text gap remains outside this change.

## Qualification workflow and limits

The new CLI requires a new output directory, bounds a trial to six selected routes, reads its optional baseline with SQLite `mode=ro`, carries saved source cooldowns forward, and reconciles the complete configured profile before running selected routes. Output includes a fresh database, resolved source configuration, normal collection report and qualification summary. It compares stable Luma/Meetup identities against the chosen baseline and separates verified Upcoming events, reviewed leads, deferrals and incomplete directories. It never changes the input database, runtime configuration or schedules. See [RUN_LOCAL](../RUN_LOCAL.md#separate-maintenance-and-historical-evidence) for commands.

Useful traversal is not sufficient for routine admission: proposals remain disabled until the contribution rules in [source-index.md](source-index.md) are met. Public calendar visibility and free search quotas still limit coverage. No full community-profile collection was run, and none of the isolated results were copied into the running preview.

## Verification and retained evidence

- **883 backend tests passed** on the final implementation. Synthetic regressions cover category schema variants, malformed/empty/partial responses, publisher identity mismatches, rejected-event publisher leads, location evidence/negation/biographies, API review placement, revision clearing and failure retention, ongoing Luma events, baseline identity comparison, read-only isolation, cooldowns and query rotation. The full suite preserves the CTF and Devpost gates.
- Normal `/api/events` returned **HTTP 200 with eight saved trial events** against a separate API-validation copy; public diagnostics/manual-collection routes returned 404. No private location marker leaked into public fields.
- Frozen-reference parser replay passed separately, without network or writes to the original artifacts.
- Hash checks preserved the main database's absent state, saved preview, default configuration/index and frozen benchmark reports. `git diff --check` passed.
- No frontend build/browser run was needed for this backend change. UI files and concurrent design work were preserved. No commit, push or deployment was performed.

Evidence: `data/backend-discovery-2026-11-26/{generic-trial,publisher-trial,additional-trial}/` contains reports, resolved inputs and useful isolated databases; `tests-final.log`, `final-verification.json`, `api-response.json`, `reference-regression.json` and their check scripts retain validation details. Public directory shape captures and a mixed-link calendar capture are retained alongside them. The live reports are observations from their recorded code/configuration checkpoints; final tests also cover the subsequent parser hardening. [PROJECT_CONTEXT.md](../PROJECT_CONTEXT.md) records the handoff.
