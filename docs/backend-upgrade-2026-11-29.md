# Backend discovery upgrade · November 29, 2026

Implemented the requested upgrade. The final fresh run detected and stored **5/6 references**, up from 3/6. **4/6 are public**, or **4/5 of references whose event starts fall inside the 45-day window**. AICD is a correctly retained internal lead; Evolve remains a discovery/extraction gap. This is a known-reference regression after targeted development, not a blind evaluation or proof of comprehensive coverage.

| Reference | Result after upgrade | Supported facts and limits |
|---|---|---|
| AIVF Manila Intellectual Salon | Found and public | December 3, 2–5 PM PHT; explicit free public ticket metadata now retained; host approval still required. |
| Digital Frontiers 2026 | Newly found and public | December 10, date-only; Davao City. Exact venue TBA. Fee and signup remain unknown because the organizer’s actual linked Odoo ticket host denies robots access. |
| From Copilot to Coding Agent | Found and public | December 12, 8–11 PM PHT, hybrid. Matching ACTIVE event and enabled Attend action establish open signup; fee remains unknown. |
| WRITEATHON Season 2 | Found and public | December 13, 9 AM–6 PM PHT; paid admission and December 7 booking cutoff. Promotional/regular amounts and extra software/domain costs remain in the description; no single amount is selected. Approval remains required. |
| Evolve Online AI Hackathon | Still missed | Tested recurring discovery/search did not find it. Its readable fragment also lacks the supported canonical identity and explicit year for the online build. The Manila finalist stage does not establish those missing build facts. |
| AICD Philippines | Newly found, internal only | Applications December 1, 2026–January 5, 2027; not yet open at verification. February 8–21 describes an unresolved choice of country demo day. No event start is invented and January 5 does not become its competition date. |

## Backend changes

- Added conservative parsing of self-canonical primary pages with explicit event fact lists or country-round programme sections. Event dates, application windows and unresolved demo-day choices remain separate, with citations and date-only precision.
- Extended recurring directory traversal to follow supplied same-host featured-event canonicals, actual event/calendar navigation and explicit PH country links. ICT Davao’s homepage/calendar and AICD’s scoped upcoming directory are provisionally enabled; no individual event URL/title is seeded.
- Added event-level payment and booking extraction for community Luma pages. Free RSVP metadata cannot override a supported manual payment requirement. Multiple ticket routes and conflicting cutoffs retain uncertainty.
- Corrected Meetup’s zero-capacity interpretation and recognition of its event sidebar, requiring the matching heading, attendee link, event identity, ACTIVE state and enabled Attend control. Unrelated sidebars, hidden/disabled controls and other event IDs do not qualify.
- Preserved linked-ticket failures as public review notes without discarding independently verified dates. Ticket extraction requires matching event title/day and does not infer inventory or signup.

## Source decisions

The community profile is now **19 enabled / 21 disabled**. Both new monitors demonstrated unique PH primary facts, but their strict unflagged Upcoming qualification metrics remain **not_established**: ICT Davao carries venue/ticket review notes and AICD is undated. They are provisional, with manual contribution review due **December 29, 2026** and no automatic expiry. ICT Davao receives public source credit; AICD remains unlisted. [Admission evidence](backend-upgrade-source-admission-2026-11-29.json).

A generic free web-search trial was initially rate-limited. Its permitted retry after cooldown completed two queries and 30 public checks without accepted additions, so the provider stays disabled. Evolve was not added through a reference URL, replay queue or guessed recurring route. ICT Davao’s calendar detail redirect remains HTTP 303/partial; its recurring homepage independently supplies the featured event’s canonical page. The ticket destination actually linked by that page is robots-blocked; the benchmark’s alternative ticket URL was not substituted.

## Verification and activation

The final full-profile run plus one predeclared Luma continuation ran **5:46:39 PM–5:50:27 PM PHT**, with **276 public-page checks**. The fresh normal API returns **23 Upcoming events** from 27 stored events / 28 announcements; internal leads are excluded from public cards/permalinks. Original benchmark artifacts and scores remain frozen. All 62 protected hashes matched at scoring, source references were absent from the discovery profile, and SQLite integrity/foreign-key checks passed.

**1,189 backend tests passed** and `git diff --check` passed. The first completed upgrade run exposed two extraction gaps: sentence-wide negation suppressed a booking cutoff, and the generic sidebar exclusion hid Meetup’s event action. Synthetic regressions were added and the final live run confirms both fixes. One intermediate run was stopped unscored to add a null-URL guard; its evidence is retained. No frontend build/browser claim is made for this backend-only change.

Restarted only the verified local API on **5002**, using the same working database and profile; replacement PID **27374** is a dated observation. The 5173 proxy and normal API agree on **47 saved public events**. All operational event, announcement, revision, discovery, publisher and run tables are unchanged; startup only reconciled source metadata. The pre-restart database backup is retained. The protected main database remains absent and installed collection units are unchanged.

No live-board collection was run during this upgrade. New event discoveries and corrected saved facts will reach the working board through the next existing collection: **November 30, 2026 at 06:00 Asia/Manila**. Reload reads saved listings; it does not collect. No deployment, commit, push or schedule change.

[Machine-readable results](backend-upgrade-2026-11-29-results.json). Ignored evidence: `data/backend-upgrade-2026-11-29/`, including isolated qualifications, initial/final benchmarks, captures, test logs, before files, source decisions and activation audit.
