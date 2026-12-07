# City-title location change and Grok check

Verified November 26, 2026, Asia/Manila. This is a known-reference regression and a separate bounded discovery check, not a new blind benchmark. Original benchmark artifacts and scores are unchanged.

An offline community Luma event with a Philippine city and event format in its own title now qualifies for PH scope unless explicit conflicting location evidence overrides it. The exact venue remains unconfirmed, with a public note, and does not demote a confirmed upcoming schedule. Organizer locations and calendar membership are not venue evidence. CTF verification is unchanged.

| Check | Result |
| --- | --- |
| Live supplied Grok page and calendar | Accepted: PH, Upcoming; exact venue unconfirmed |
| Normal public API on isolated reference copy | HTTP 200; same PH Upcoming result |
| Generic Luma discovery | 42 page checks, eight accepted events, Grok absent |
| Generic keyless search | First query HTTP 429, retry after 842 seconds; remaining five skipped |
| Backend regression suite | 907 passed |
| Protected files | Saved preview, absent main database, deployment configs and frozen benchmark reports unchanged |

The generic trial used only existing community roots and query templates. Its read-only baseline was the latest prior isolated trial, carrying cooldowns but zero events; its novelty counts are not relative to the populated preview. The direct Grok check ran separately and earns no automatic discovery credit. Neither the event nor its reference-derived calendar was added to runtime discovery.

Evidence is retained under ignored `data/title-location-2026-11-26/`: `generic-trial/{events.sqlite3,report.json,qualification.json,sources.json}`, `reference/{requests.json,result.json,page-*.html,events.sqlite3}`, `api-response.json`, `verification.json` and `tests-full.log`.

The saved board was not refreshed and no service was restarted. Automatic discovery remains unresolved; broad search was unavailable in this run. The exact venue and the existing free-description/null-ticket price discrepancy remain unresolved. No frontend change, deployment, commit or push.
