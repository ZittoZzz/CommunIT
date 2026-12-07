# Six-event benchmark · November 29, 2026

**The unchanged backend independently discovered, accepted and publicly listed 3/6 supplied events: AIVF, Copilot and WRITEATHON.** The same three were already present in the saved board. Digital Frontiers, Evolve and AICD had no matching discovery trace, request or captured content in this run.

Among the five references whose event starts fall inside the current 45-day window, public listing is **3/5**. AICD remains a discovery miss in the six-event score, but its January 5 application cutoff must not qualify it as a January event. Its country demo is in February, outside this window, with the exact Philippine date unresolved.

This is a **known-reference benchmark**, not a blind evaluation, general recall estimate or complete-field pass. Direct checks of supplied URLs receive no discovery credit. The running board was not updated by this benchmark.

| Reference | Fresh discovery / public API | Field-level result |
| --- | --- | --- |
| [AIVF Manila Intellectual Salon](https://luma.com/o2uts6mi) | Found / listed | December 3, 2–5 PM PHT; PH, in person, named organizer and approval required all match. Price remains unknown despite Luma free metadata. |
| [Digital Frontiers 2026](https://www.ictdavao.ph/digital-frontiers-2026) | Missed / absent | Separate official-page checks confirm December 10, Davao and venue TBA. Current verifier cannot parse either official page. |
| [From Copilot to Coding Agent](https://www.meetup.com/cloud-experts-group/events/316869618/) | Found / listed | December 12, 8–11 PM PHT, Cloud Experts Group and hybrid format match. Fee and structured signup status remain unknown. |
| [WRITEATHON Season 2](https://luma.com/w1awqjpe) | Found / listed | Correct December 13 workshop, 9 AM–6 PM PHT, in person and approval required. Paid fees and December 7 booking cutoff remain in the description, absent from structured price/deadline fields. |
| [Evolve Online AI Hackathon](https://evolveaisummit.com/hackathon) | Missed / absent | Readable reference, unsupported parser. January 4 online build and December 1 signup opening must remain distinct from the January 28 Manila finalist stage. |
| [AICD App + Agent: Philippines](https://aicommunitydays.ai/hackathon/philippines) | Missed / absent | Readable reference, unsupported parser. Applications December 1–January 5; country demo between February 8–21. January 5 has no stated cutoff time and is not the competition start. |

## Discovery evidence

The fresh full-profile collection ran **5:04:00–5:06:26 PM PHT**. AIVF and WRITEATHON came from the recurring Luma Manila AI directory and generic native AI searches for Manila/Philippines. Copilot came from Meetup's recurring Manila technology directory, using stable event ID `316869618`. All three passed normal primary-page verification in the first run.

The predeclared native Luma continuation ran **5:06:26–5:07:13 PM**. It reverified the two Luma references without adding another benchmark match. It resumed zero deferred URLs; it was not a target-specific retry. Saved IDs are:

- AIVF: `0293a0d1aed9cef8ffce59bd`
- Copilot: `412479fb706bf8ceeb6e0348`
- WRITEATHON: `e582b200366bd7c82d42a4a4`

The isolated normal API returned **22 Upcoming events**, from 25 stored event rows and 26 announcements. The read-only saved-board comparison returned **47 public events: 24 Upcoming / 23 Past** at evaluation time. Its 72 event rows, 75 announcements and 169 revisions remain unchanged. The section split differs from the earlier refresh checkpoint because lifecycle classification advances with time; these counts were recomputed on copies, not written to the running database.

## Extraction limitations and reference checks

**AIVF:** the primary schedule agrees with the supplied [StartupJobs cross-check](https://www.startupjobs.ph/events/6380-aivf-manila-intellectual-salon). The primary page establishes The Picasso in Makati. The backend retains PH/NCR geography evidence and the decision-maker audience in its description; it does not convert the audience into a mandatory admission restriction. Luma supplies `ticket_info.is_free=true` and a free ticket type with null cents, while the parser leaves price unknown. This is an extraction gap, subject to the payment-conflict caveat below.

**WRITEATHON:** the retained description distinguishes the main workshop from the free December 5 preview. It includes the ₱5,160 regular fee, ₱4,490 advertised promotion, December 7 booking cutoff, later balance-payment date, and separate Claude/domain costs. Structured price is unknown and deadline is null. Crucially, Luma also marks this ticket free while the event text and location description require manual payment. A blanket conversion of Luma's free flag into a Free workshop label would be wrong. Any future extraction fix must reconcile manual charges, promotions, deposits and booking/payment deadlines without treating the free preview as the main event.

**Copilot:** the public page displays an Attend action, but the backend returns `registration_state: unknown` and no separate registration URL. The organizer event link remains available. The physical venue is unspecified and the online link is attendee-only; neither was invented or accessed. This passes event discovery and schedule/format extraction, not verified-signup extraction.

**Digital Frontiers:** unlike the earlier reported timeout, both official URLs loaded successfully through the normal public client in this check. The [ticket page](https://www.ictdavao.ph/event/digital-frontiers-14/register) advertises ₱1,800 and a registration control. This establishes a current public offer, not completed checkout, available inventory or backend-verified signup. The landing page includes an evening programme while the ticket page gives an 8 AM–5 PM schedule; no authoritative combined end time was selected.

**Standalone pages:** Digital Frontiers, Evolve and AICD are not enabled recurring monitors in the current profile and were not reached indirectly in the scored collection. Separate direct diagnostics return an unsupported URL under the default verifier and unavailable primary Event metadata under its existing external-page fallback. Their captured HTML contains readable event text; the generic error's suggestion that JavaScript may be required is not a diagnosis of these pages. They need supported extraction and qualified recurring discovery routes. Supplying a reference URL alone does not establish automatic discovery.

**AICD's absence is not a date-parser pass.** The current parser never accepted its page. The reference establishes a date-only January 5 application cutoff and a February 8–21 demo window, not an exact country competition day. A future implementation must preserve those distinctions rather than forcing it onto the present board.

## Method and validation

Used the unchanged Philippine community profile: **38 routes, 17 enabled / 21 disabled**, with full membership reconciliation, existing access/page limits and a 45-day listing window. The fresh database imported no events, publisher candidates or historical search hints. Only cooldown transfer was permitted by the predeclared protocol; the baseline contained none. All reference URLs, titles and expected fields stayed outside runtime discovery inputs.

First-run outcomes were **15 ok / two partial / 21 disabled**. Meetup reported a detail HTTP 308 failure unrelated to Copilot; native Luma reported a bounded result slice. The continuation was also partial for bounded search coverage. All eight native search queries succeeded. Across both runs there were **237 read records, 233 successful responses**, including robots checks; these are not unique event-page counts. Missing matches do not establish complete source coverage or healthy empty calendars.

**149 targeted tests passed** across opportunity-page parsing, configured directories, discovery expansion, listing scope and Meetup dates. Both databases passed SQLite integrity and foreign-key checks. **58 protected paths were unchanged**, including runtime code, source configurations, previous benchmark reports, the working board and the absent main database. The normal API was tested on separate copies because startup/listing maintenance can write. No application fix, source admission, live-board collection, service/schedule change, frontend validation, full-suite run, deployment, commit or push was performed.

Machine results: [benchmark-six-events-2026-11-29-results.json](benchmark-six-events-2026-11-29-results.json). Ignored evidence: `data/benchmark-six-events-2026-11-29/`, containing the protocol, read-only baseline, scripts, captures, both scored runs, separate reference checks, API copies/output, evaluation and test log. Earlier benchmark scores remain unchanged. Handoff updated.
