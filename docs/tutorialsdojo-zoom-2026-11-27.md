# Tutorials Dojo calendar and Zoom support · November 27, 2026

Added the explicitly requested Tutorials Dojo public Luma calendar to `sources.community.json` and taught the shared Luma parser that `location_type: zoom` means online attendance. The webinar from the preceding benchmark now reaches the normal public API and local board through calendar traversal.

## Source admission

`tutorialsdojo-luma-calendar` uses the existing `opportunity_calendar` adapter, recurring URL `https://luma.com/tutorialsdojo?k=c`, expected calendar identity `cal-5jFFDxA8Fo9JGsC`, 24-page limit and 45-day window. It inherits `online_scope: public`. The community profile now has 35 routes: 18 request-eligible and 17 disabled. Default CTF configuration and deployment schedules are unchanged.

The calendar had already been independently encountered through the Davao event's ownership check in generic public search. The user explicitly requested its admission after the benchmark. It was first added disabled, then qualified in a fresh isolated database before enabling. No individual event URL, title or benchmark ID was added to runtime discovery.

The qualification completed at **10:46 PM PHT**, with status **ok**, three public page checks, two accepted events and no deferred pages:

- **Tutorials Dojo Community Mini Davao Meetup:** PH in-person event already covered by the preview.
- **TD Webinars Episode 1: Agentic Labs:** newly covered live online event, November 27, 10:00–11:30 PM PHT. Geographic eligibility remains unconfirmed, with the existing public review note. Price and deadline remain unknown.

Both records appear under Upcoming at verification. The strict qualification metric excludes any review-required record from `verified_upcoming`, so it reports one verified Upcoming event, one needing review, and zero new fully unflagged Upcoming identities. Admission is supported by the additional primary-page-verified online event and explicit user request; the review note is not hidden or treated as confirmed worldwide eligibility.

## Parser behavior

`backend/luma.py` now shares `ONLINE_LOCATION_TYPES = ('online', 'virtual', 'meet', 'zoom')` across the community scope check and attendance-format extraction. Community format uses the same computed online flag as admission. CTF format extraction also recognizes Zoom, while its separate competition/Philippine-scope admission gates remain unchanged.

No inference comes from the word Zoom in an event description. Unknown location types stay unknown/rejected as applicable. Explicit geographic exclusions still apply; online attendance does not establish worldwide eligibility, ticket price, deadline or registration status. The existing lifecycle keeps a confirmed ongoing webinar in Upcoming and maps it to Past after its confirmed end.

This source addition addresses Tutorials Dojo directly. It does not introduce automatic traversal of every ownership-verification calendar or automatically enable publisher candidates. The original benchmark report and scores remain frozen; this is an assisted source admission and subsequent regression check.

## Verification and preview

**963 backend tests passed.** Coverage includes all supported online types, strict default scope, geographic restrictions, unknown location values despite Zoom wording, normal calendar-to-storage/API behavior, eligibility-note clearing, live-to-finished lifecycle and the unchanged CTF gates. The initial full run had one new-test expectation error (`past` instead of the backend's `finished`, which maps to the public Past tab); corrected the assertion and reran the full suite successfully.

Copied the previous preview to `data/tutorialsdojo-preview.sqlite3`, then ran the normal CLI against only the enabled new source after full-profile reconciliation. The collector accepted both calendar events; the existing Davao identity was retained, and the webinar was added. Restarted only the verified local preview API on 5001 using this copy, the existing local configuration and manual collection off. Recorded PID **12683** must be reverified before reuse; the frontend on 5173 was left running.

The normal API returns **65 public records / 44 Upcoming** at verification, with the webinar **live / online / international_online**. Freshness is **November 27, 10:47 PM PHT**, backed by the new page checks. A live Chromium smoke check searched for the webinar, confirmed one card, opened details and verified the organizer link, with no page errors. No frontend code changed; no build/full browser suite was needed or run.

Evidence: ignored `data/tutorialsdojo-zoom-2026-11-27/` contains isolated qualification reports/database, collection report, final tests log, API result, browser check/screenshot, process record and protected hashes. Earlier preview snapshots, main-database absence, default configuration/index and all frozen benchmarks passed hash checks. `git diff --check` passed. Updated AGENTS, source-index guidance, RUN_LOCAL and PROJECT_CONTEXT. No installed service, schedule, deployment, commit or push changed.
