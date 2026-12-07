## Collector coverage qualification · December 6, 2026

The community profile now includes the **n8n Community Events** public calendar
and its documented calendar subscription. Before reading a community subscription,
the shared Luma adapter checks the publicly accessible, non-personal calendar and
requires its ID to match both configuration and the exact subscription query.
An inaccessible/mismatched calendar fails closed. ICS supplies event links only;
its schedule hints prioritize upcoming entries before unknown dates and history.
No links are discarded on those hints, and all listing facts come from event pages.

Fresh qualification read two discovery pages and 48 detail pages, from 265 unique
links. It verified one new PH event: Meet n8n, Dec 13 at 14:00 PHT, free/waitlisted.
The rendered calendar contained 18 of 40 upcoming events and omitted this meetup.
The 48-detail budget is partial coverage, not an exhaustive calendar; it has no
pagination/resume cursor and can defer later links while earlier ones fill the
budget. This is a user-directed known-reference improvement, not a blind score.
The existing geographic and ordinary-paid-training exclusions remain authoritative.

Three researched recurring roots are saved as **disabled candidates**:

| Candidate | Useful route | Current qualification limit |
| --- | --- | --- |
| Evolve organizer | https://evolveaisummit.com/ → linked programme pages | No supported structured event facts; January 4 online build and January 22 cutoff omit their own year. The January 28, 2027 summit is a separate stage. Needs stage-specific extraction and authoritative date confirmation. |
| ODPP | https://ph.linkedin.com/company/odpp-info | Normal transport is robots-blocked; the advertised website is Facebook. Manual primary confirmation or an accessible official feed is required. |
| Makati Breakfast Club | https://luma.com/user/usr-s7wZNsLpfKtqJA2 | Named public host and recurring roundtables are evidenced, but the profile exposes no event links. Existing Luma search remains its discovery route; no personal-calendar endpoint was guessed. |

Cyber Builders was already collected under its Makati Tech Circle title. The
shared fee parser now recognizes the mandatory `950 PHP` participation fee instead
of trusting a free platform RSVP. A copied-store replay preserved its event ID and
history. n8n/workflow automation, low/no-code development and data privacy/protection
now qualify as community IT topics; host/sponsor mentions alone still do not.

Evidence: `data/collector-coverage-2026-12-06/results.json`. The previous frozen
benchmark and all historical source decisions below retain their original meaning.

> December 4 update: supported learning candidates now have a separate [automatic review and publication stage](learning-auto-review.md). Directory discovery still cannot publish directly; policies, evidence and profile membership gate publication.

## Learning discovery watches · December 4, 2026

The user requested implementation of review-only learning opportunity discovery.
AWS student learning, IBM digital credentials, GitHub Education and Microsoft
credentials are now enabled recurring-directory watches after isolated live
qualification. Cisco's catalog remains disabled after unreadable anonymous
rendering. Existing Microsoft Skills Hub discovery also writes the durable
candidate queue. These watches cannot publish or withdraw listings and never
refresh public benefit verification timestamps. The supplied individual offer
links are not discovery seeds. The next existing 06:00 Manila collector inherits
the profile; service/database targets remain unchanged. See
[workflow, review commands and limits](learning-discovery.md).

## Automatic AWS and city-edition routes · December 4, 2026

The explicit four-reference collector enhancement admits `aws-builder-ph` at the recurring AWS Builder Philippines directory, with anonymous rendering plus primary detail verification, and `ai-build-day-calendar` at its multi-city organizer root. No individual reference URL is a discovery seed. Existing Luma discovery handles the renamed buildathon; Drupal remains outside this work.

Fresh AWS qualification verifies Cebu through directory → canonical detail. Its old manual record is the same UUID, not a novel event; automated refresh preserves its ID/history. Lipa is already past and absent from the current public directory; parser support is not retrospective discovery credit. The AI calendar contributes a detected paid QC workshop for internal policy screening, with zero eligible public contribution under the paid-training exclusion. Its unsupported linked Tokyo page remains a partial outcome. Both recurring sources are enabled at the user's request; original definitions, frozen benchmarks and installed service/database selections remain intact.

Qualification metrics now apply public scope/paid-training exclusions and normalize AWS identity across manual/automatic records. Browser transport stays behind normal robots/access/cooldown checks, has page and time bounds, and fails explicitly without Chromium or readable public content. Earlier manual `reviewed_submission` definitions below still never fetch or refresh themselves. See [qualification and validation](collector-upgrade-2026-12-04.json) and RUN_LOCAL for dependencies and the separate served/scheduled snapshots.

## Explicitly reviewed submissions · December 3, 2026

The two user-requested Ignite/AWS additions are manual records in the preview profile (`data/ignite-aws-additions-2026-12-03/sources.json`). They are not recurring source admissions. `kind: reviewed_submission` requires `collection_tier: manual`; collection skips networking and preserves prior verification timestamps. A user-selected primary URL may identify this manual source, but must never become a runtime discovery seed. Read `docs/ignite-aws-reviewed-additions-2026-12-03.json` for reviewed facts and PROJECT_CONTEXT for remaining automation requirements. The community profile and scheduled configuration are unchanged.

# Publisher source index pilot — 22 November 2026

## Opportunity scope and normalized discovery · December 3, 2026

The user defined CommunIT around what a Philippine IT student or professional can attend or obtain: community meetups, free or explicitly subsidized training, competitions/CTFs, certification perks, career fairs and major-company programs accessible remotely or redeemable locally. **Verified subsidized programs are now eligible**; this narrowly supersedes the earlier blanket paid-training exclusion. Ordinary paid training stays excluded, and merely possible sponsorship never establishes subsidy. ISACA remains paused and DEVCON is not admitted as a recurring source.

Every public event/program now has a source-independent version-1 `taxonomy`: type, audience array (student/beginner/professional), cost (free/paid/unknown), subsidized and cost-conflict flags, mode (onsite/online/hybrid/unknown), region and supporting evidence. Classification is a deterministic projection from saved event-owned facts, not organizer popularity or platform. Unknown type/audience/cost remain explicit; audience labels never establish entry eligibility. Campus chapters remain eligible under existing event verification/geography rules. Type, audience and cost filters share the existing main rail and apply to dated events plus the separate learning-program section; attendance and search also apply to program entries. Date and interest controls remain scoped to dated events. Back preserves selections; Clear filters clears new choices too. Source credit is a small reading-page line.

Source tiers: automated structured calendars, semi-automated reviewed official programme monitors, manual official/submitted leads. TESDA Online Program is admitted from its recurring catalogue, linked About terms and ICT category. It confirms free self-paced ICT learning, including listed technology-provider subject groups; **no exam voucher, free assessment, guaranteed individual enrollment or dated event is inferred**. ISC2 stays limited to existing valid code holders. DICT is a disabled manual-review source: main-site robots read returned 403; ILCDB DNS lookup failed. Do not bypass access controls, scrape Facebook or turn blocked sources into healthy empty results.

The `Submit an opportunity` form prepares a mailto draft to the existing public CommunIT inbox. Nothing is transmitted/stored until the visitor opens and sends it in their email app; submissions never publish automatically. The internal `backend.opportunity_report` command produces taxonomy backfill, source tiers, a Needs confirmation queue from saved discovery decisions and source-mix metrics. Keep this queue and coverage diagnostics off the public site. No subscription signup or email sending was performed by the agent.

Track unique listings by primary publication platform, separately from acquisition routes. Aim for 40–50% non-Luma coverage without hiding legitimate Luma events or using standing programs to inflate the dated-event percentage. Preserve raw facts/history, existing event retention and profile boundaries. Future source admission still requires evidence, not a quota.


## Paid training excluded · December 3, 2026

The user removed paid training entirely because it differs from the site's goals. This supersedes the earlier instruction to include paid professional training equally. Community profile `exclude_paid_training: true` hides confirmed paid courses, training, bootcamps, workshops and upskilling seminars from public listings and permalinks. Use saved event-owned learning/payment evidence; unknown price is not paid. An explicit positive course fee can exclude a record despite conflicting platform free metadata, without rewriting its facts. Free learning and the separately verified global benefits channel remain eligible. This does not impose a blanket ban on paid conferences or other non-training events.

ISACA Manila is paused at the user's request with `enabled: false` and `hide_saved_events: true`. The latter is an explicit reversible public exclusion, separate from disabling collection alone. Stored events, announcements and revisions remain intact. No new collection was run; no change to installed schedules or protected databases. Future refinements are undecided, so do not infer more exclusions.


## Philippine events first; selected global benefits · December 3, 2026

The user expanded scope to major international learning/certification programs **available remotely or with locally redeemable benefits**. Overseas-travel-only events remain excluded. Preserve the Philippine event board, its counts, dates, filtering, cache and retention gates. Use the separate `global_opportunities` store and `/api/opportunities` projection for verified programs; a voucher redemption cutoff is never an event start. Present this section after PH events with a sidebar jump link. This narrowly supersedes earlier blanket international exclusion for this separate channel only; `listing_scope: philippines` remains unchanged for events. Paid professional training remains equally eligible; DEVCON remains excluded.

Only reviewed official program parsers may publish benefits. Confirm program identity, benefit type, costs/conditions, enrollment state, dates and PH access; distinguish free exams, discounts and prize draws. Current ISC2 admission is strictly for existing unexpired 1MCC exam-code holders, with new enrollment closed. Local appointment availability remains an explicit account check. Microsoft Skills Hub is a bounded recurring discovery watch only: candidates require terms and eligibility review before publication. Do not seed individual events, infer benefits from forum summaries or bypass blocked pages. New publishers require admission and their own verifier.

Offers hide after their date-only cutoff in Manila or seven days without successful verification; failures do not refresh the timestamp. Offer history stays stored separately; existing event seven-day physical retention remains unchanged. No new service, schedule or automatic promotion of leads is authorized by this addition.


## Current source-maintenance rules — 29 November 2026

**Tech-company follow-up, December 3:** user explicitly excluded DEVCON. AWS's public Philippines-filtered directory and fresh primary read reproduce the December 4 Cebu event, but neither static nor rendered HTML passes the current collector: browser transport plus a dedicated detail parser are still required before admission. Rendered Microsoft Catalog/Reactor searches for Philippines and Manila each report zero results (Catalog's default English filter retained); Microsoft remains a viable candidate, not a rejected source. Cisco Connect lists a future Philippine stop on May 5, 2027, outside the 45-day window and without a current detail link. Oracle search returns a technical-error page, NVIDIA's event grid remains unreadable, and IBM's inspected directory supplies no explicit PH match. No source admission or operational insertion. [Evidence, limitations and preserved configuration hashes](tech-giants-qualification-2026-12-03.json).

**Source diversification, December 3:** user requested broader coverage and explicitly included paid professional training equally. Admitted `isaca-manila`, the recurring [ISACA Manila chapter calendar](https://engage.isaca.org/manilachapter/events/calendar), after a fresh trial demonstrated two new verified Upcoming in-person AI courses in 13 public checks. The normal collector reproduced both into an isolated board copy, now served locally: 23 Upcoming, Luma share 65.2% versus 71.4% previously, all existing public listing IDs retained. Profile: **20 enabled / 21 disabled**. The scoped parser corroborates event identity, visible/embedded schedule and event-owned Makati venue; it preserves online-geography, supported-topic and separate cybersecurity gates. Both courses are paid; original tiers/VAT retained, signup availability unknown. No individual event seed. Public credit added. The unchanged scheduled collector inherits the source but still targets its existing database, separate from the local preview. [Implementation, admission, checks and limits](source-diversification-2026-12-03.json).

**Deeper AWS/Google test, December 3:** AWS's public browser Events directory with its Philippines filter yields the December 4 Cebu Watch & Build Party, manually verified on its matching primary detail (9 AM–7 PM GMT+8, DICT Mandaue, free, registration closed). This establishes a useful future-event discovery path, but static and rendered HTML both fail the existing structured-event verifier; automated admission still needs bounded JavaScript discovery and an AWS detail parser. Five more GDG chapters made 26 normal page checks with zero accepted events. The combined public directory also surfaced an ongoing USLS Bacolod Gemini contest through December 31; its actual recurring chapter reproduces discovery, but current Philippine-only geographic gates exclude the online record. No scope relaxation or runtime admission. [Evidence and bounded conclusions](aws-google-deeper-qualification-2026-12-03.json).

**AWS/Google qualification, December 3:** isolated tests of AWS Builder Center home/events, GDG Manila, Cloud Manila and Davao, plus existing USTP as a comparison, made 27 route page checks and accepted no qualifying new events. AWS's fetched Loading shell needs extraction support; aggregate `ok` is not a healthy-empty claim. The three new GDG chapters explicitly showed no upcoming events, with visible historical detail links checked normally. USTP yielded no current eligible contribution under unchanged scope/topic gates. No new monitor was admitted or existing source disabled. [Qualification evidence and limits](aws-google-source-qualification-2026-12-03.json).

**Microsoft qualification, December 3:** Microsoft Developer events, the Events Search Catalog and the Reactor root were publicly readable but yielded no accepted events through the current collector; their directory formats need parser support. The Developer root exposes 84 embedded records, with no explicit Philippine match in the inspected directory text; this is not primary-page verification or proof of absent coverage. A separate Global AI Manila Meetup trial verified one Upcoming event already covered by `meetup-tech-ph`, adding no new event versus the saved baseline. All candidates remain outside runtime configuration. AWS Builder Center and further Philippine GDG chapters are research leads only. [Qualification evidence and limits](microsoft-source-qualification-2026-12-03.json).

**Backend upgrade, November 29:** the current community profile has **19 enabled / 21 disabled routes**. ICT Davao’s recurring homepage/calendar and AICD’s scoped upcoming directory are provisionally admitted following isolated qualification and the requested upgrade. ICT Davao adds a dated Philippine conference with venue/ticket review notes; AICD adds an internal Philippine country-round lead with a separate application window and unresolved competition day. Both strict unflagged Upcoming contribution metrics remain `not_established`; manual contribution review is due **December 29, 2026**, with no automatic expiry or schedule change. The AICD country index follows its actual PH-tagged link; no individual event is a runtime seed. ICT Davao receives public credit; AICD stays unlisted while its only contribution is internal. The generic web-search retry found no accepted additions and remains disabled. Evolve still lacks a demonstrated recurring discovery route. [Admission evidence](backend-upgrade-source-admission-2026-11-29.json). Earlier counts below are historical.

**Philippine community scope, November 29:** the user removed broad international listings and sources. The community profile now uses `listing_scope: philippines` with **17 enabled / 21 disabled routes**. Devpost, Conf42, Global Hack Week and Agora are disabled; Cerebras is removed from the mixed Luma calendar route, which now starts at Manila. Both search providers retain only Philippine regional/nationwide groups. Deferred hints from older worldwide-scope reports cannot resume. Existing sources, announcements and revisions remain stored; no exclusion deletes history. The public API, event preview metadata and main frontend/cache omit saved `international_online` events. Preserve PH online grouping, review notes and legacy CTF admission; do not reclassify a saved international event just because its calendar is local. `online_scope: public` still permits otherwise eligible PH-grouped online events without a worldwide-entry claim. Default CTF configuration remains separate. Earlier admissions and counts below are historical evidence.

**Public source credit:** during admission, add a reviewed `public_listing` block to the admitted source (or its profile-local `source_overrides` entry) when its name and public landing page should appear in Sources & method. The exact fields are `name`, `context`, `url`, `destination` and `category` (`community` or `platform`). Use a factual description and human-facing HTTPS calendar/directory, not extraction endpoints or private/query URLs; only the Luma calendar selector `?k=c` is permitted. Missing or explicit `null` metadata keeps a source unlisted. Public credit does not establish admission, useful coverage, partnership or event verification. Provisional sources can remain unlisted.

`/api/public-sources` resolves the selected profile afresh, omits disabled/excluded/restricted records, deduplicates destinations and returns only the four public display fields in community/platform groups. The main app's footer and `/?view=sources` page use this projection. Adding, editing or removing approved metadata updates the next page opening/reopening or Refresh sources without a frontend edit, rebuild, server restart or collection. Disabling/excluding a monitor also removes its credit; preserve historical events/sources as usual. Default CTF configuration remains separate. This endpoint is public credit, never the raw `/api/sources` inventory. [Schema example, boundary and adoption verification](source-sharing-prototype.md).

**November 28 Agora admission (superseded by the scope decision above):** the community profile then had **21 request-eligible routes / 17 disabled candidates**. At the user's explicit request, enabled `agora-events` provisionally from `https://www.agora.io/en/events/`, with manual contribution review due **December 28, 2026** (no automatic expiry or new scheduler). Its reviewed `directory_links` selectors scope discovery to the official upcoming cards, then the normal external-page path follows details to linked Luma pages. A fresh isolated trial and normal collection each completed eight public checks; all three current events were excluded for foreign physical venues. **Current useful contribution remains unestablished**, and the strict trial result remains `not_established`. Historical PH coverage supports this time-bound provisional keep, not a new benchmark score. No host profile or individual event is a runtime seed. [Admission evidence](agora-source-admission-2026-11-28.json).

Configured HTML section selectors apply only to the reviewed recurring roots, never to their event details or unrelated sources. Container/card/link failures and unexplained zero-card pages are errors, not successful empty calendars. Card text/dates supply no event facts; the linked primary-page verifier, scope gates and request budgets remain authoritative. This bounded current section does not backfill the archive or establish completeness.

**Timezone grouping:** at the user's request, already-admitted community Luma online events with their own original `event.timezone: Asia/Manila` can appear under PH. The fallback requires no onsite ticket or nonempty physical address/coordinates; it preserves online attendance and unknown geographic eligibility. The event-page citation explains the scheduling basis. Admission, event identity and source membership are unchanged; normalized display times and host/calendar zones do not qualify. Existing saved listings update through successful normal re-verification. The Tutorials Dojo webinar was reverified in an isolated preview and moved to PH within Past, with the same ID and retained review note. Evidence: `data/luma-timezone-ph-2026-11-28/`.

**November 28 update:** the community profile has **20 request-eligible routes / 17 disabled candidates** after the user approved the useful provincial leads. Added `ub-aws-meetup` (AWS Student Builder Group at University of Batangas) and `gdg-ustp` (GDG on Campus USTP, Cagayan de Oro), using their tested recurring roots, the existing `opportunity_calendar` adapter, 24-page budgets and 45-day windows. A fresh normal collection into a copy of the saved preview verified three new Upcoming events in 13 page checks: two PH in-person events from UB and one online event from USTP. USTP is explicitly admitted under `online_scope: public` with geographic eligibility still reviewed; its strict trial metric remains zero unflagged verified Upcoming events. This does not override the frozen qualification result. Baguio, Holy Angel University, Bicol University and Bacolod remain research leads outside runtime configuration. Calendar traversal is bounded; this is not an exhaustive provincial census. [Admission results](provincial-source-admission-2026-11-28.json), [unchanged trial](provincial-lead-trial-2026-11-27.json). Default CTF configuration and installed schedules are unchanged.

**November 27 checkpoint:** the community profile had **18 request-eligible routes / 17 disabled candidates**. At the user's explicit request, added `tutorialsdojo-luma-calendar` through the existing `opportunity_calendar` adapter: `https://luma.com/tutorialsdojo?k=c`, matched to `cal-5jFFDxA8Fo9JGsC`, with 24 page checks and the 45-day window. Isolated qualification returned two accepted events in three checks: the already-covered Davao meetup and a newly covered live Zoom webinar. The webinar retains an eligibility review note, so the strict qualification metric counts one verified Upcoming event and one review-required event even though both belong to public Upcoming. The shared Luma parser now recognizes explicit `zoom` attendance. This is user-directed publisher admission plus a known-reference regression, not a blind discovery gain. Evidence: `data/tutorialsdojo-zoom-2026-11-27/qualification/`; [implementation results](tutorialsdojo-zoom-2026-11-27.md). The historical November 26 checkpoint below and frozen benchmark remain unchanged.

The community profile's decisions are in [the cleanup report](source-quality-2026-11-23.md), [measured comparison](source-quality-qualification-2026-11-23.json), [November 26 discovery expansion](backend-discovery-2026-11-26.md) and [free search qualification](search-discovery-2026-11-26.md). At the November 26 checkpoint, it had 17 request-eligible routes and 17 disabled candidates. Native anonymous Luma Tech/AI search is enabled after two bounded runs verified 20 Upcoming events, 13 beyond the populated baseline. The Luma community calendar route also includes Manila AI and Tech roots. The separate keyless web search remains disabled: its latest six completed queries and 40 primary checks added no accepted events. Eight harvested calendars were previously tested; three produced only already-covered events, so their proposals remain disabled. The separate default CTF profile/index is unchanged. Counts and active labels below are historical default-profile checkpoints, not current community scheduling decisions.

1. Discover recurring publishers/directories with generic region, topic and publisher-type research: campus groups, professional associations, local communities and regional chapters. Follow organizer/partner links to actual announcement channels. A partner mention or historical event is a lead worth investigating. Never feed benchmark titles or individual event URLs into routine discovery.
2. Prefer public RSS, Atom, iCal, documented APIs and stable calendars linking to details. For HTML directories, qualify the normal collector's traversal and primary-page verification inside existing access rules and page budgets. HTTP success alone proves neither useful coverage nor a healthy parser.
3. Start a candidate record with its recurring URL (or unknown until found), discovery path, publisher role, geographic/topic scope, recurrence evidence and test outcome. Store leads and qualification evidence internally; do not automatically enable harvested partners. DEVCON remains a lead pending adapter support and normal qualification. The [November 29 known-reference benchmark](benchmark-devcon-connecther-2026-11-29.md) demonstrated a readable anonymous upcoming-events API used by its public directory, with three rows including the reference; the existing HTML traversal/verifier cannot ingest that surface. This reference-assisted observation does not admit a source or receive discovery credit.
4. Enable routes with advance invitation capability and demonstrated contribution: unique identities, earlier discovery, stronger primary facts or underserved regional/topic coverage. Small chapters and CTF feeds can qualify. Distinguish publication-before-event, collector discovery-before-event and verified open signup. Accepted announcements may be retained history; inspect identity and first-seen/revisions before counting new events.
5. Remove individual event seeds, recap-only and single-answer routes from routine discovery, preserving event citations/history. Pause redundant or consistently unproductive routes when evidence supports it. One quiet run is insufficient; explicitly time-bound provisional keeps and state unknown contribution instead of inventing success. Disabled candidates remain available for later qualification.
6. Record healthy empty calendars, parser failures, temporary 429/cooldown, budget-limited partial results, persistent access blocks and policy restrictions separately. Partial runs may contribute useful verified pages; deferred is not rejected. Re-enable blocked routes only after permitted access qualifies, never by alternate-access bypass.
7. Preserve host delays, robots/terms restrictions, cooldowns and budgets. Reuse permitted page fetches where practical; no paid services or logged-in Facebook. Qualify changes in isolated databases and compare canonical identities with retained history. Preserve frozen benchmark scores; label these exercises source qualification.

Profile scheduling overrides support only `enabled` and `reason`, by known source ID. They do not mutate the inherited default profile. Complete profile membership is stored separately from historical source rows; partial `--source` runs must not retire unrelated routes. Public responses carry visitor evidence only. Use CLI reports and local SQLite for source health, discovery paths and queries; no public inventory or admin dashboard is needed.

Use `backend.discovery_trial` for bounded requalification of configured public routes or saved, identity-matched Luma publisher candidates. It reads the selected baseline without writes and produces fresh isolated reports and disabled proposals. Event rejection does not erase a verified publisher lead, and publisher identity does not imply event geography or topic. A useful trial is evidence for review, not automatic source admission. Search groups rotate regional cities and first-query priority by Manila date, alongside nationwide and online searches. Reusing a collection database resumes recent deferred URLs before new results, preserving host checks, page budgets and original discovery provenance. Fresh trials do not inherit the baseline's pending queue.

The community profile uses `online_scope: public`, following the user's selection of worldwide online plus PH in-person events. Supported community verifiers may retain primary-page-confirmed online events without explicit worldwide eligibility wording, with an eligibility review note and no invented entry permission. Known exclusions and foreign physical venues remain subject to their existing gates. Default CTF sources retain their separate scope. Each community search plan runs two regional, two nationwide and two online queries. Native Luma search is enabled with a 60-primary-page cap; web search retains its 40-page cap and stays disabled. Web month/year templates advance automatically, while date-free queries always use event-page dates for listing eligibility.

## Historical default configuration checkpoint

The index now contains **17 records: twelve enabled monitors and five disabled candidates**. The public site remains an event directory; MLH adds one international online general IT source through the existing collector, storage and listing paths. The [publisher and registration-opportunity report](publisher-opportunity-report.md) records the latest verification. The original pilot measurements below remain a historical checkpoint, and the existing benchmark is unchanged.

The five original active monitors below are joined by:

| Added monitor | Recurring source | Qualification and limits |
|---|---|---|
| Safe AI Philippines | [Public organizer calendar](https://luma.com/safeaiph?k=c), shared `luma` adapter | Calendar → public event page. Opt-in AI scope, verified PH venue, 45-day Manila window; hybrid attendance and public versus restricted tickets stay distinct. No individual event seed or organizer-specific adapter. |
| MLH Global Hack Week | [Organizer calendar](https://ghw.mlh.com/), `mlh` adapter | Calendar → edition → organizer-designated signup. A 45-day start/cutoff window; price, eligibility, account requirement and signup state have separate evidence. Existing CTF filters are unchanged. |
| Luma Manila | [Public city calendar](https://luma.com/manila), documented city iCal then public-page fallback | Initial check exposed six links while the page advertised seven, with no qualifying CTF. The city calendar excludes online/private events. |
| KakaComputer | [CTF RSS](https://kakacomputer.com/tag/ctf/feed/) | Historical recap can corroborate a competition and identify publishers; it cannot establish open registration. |
| Cyber404 | [Blog RSS](https://cyber404.net/blog/feed.xml) | Partnership news yields publisher leads; a competition requires its own announcement. |
| CyberPH | [Public publisher iCal](https://api.luma.com/ics/get?entity=calendar&id=cal-ZW4YOEwv4lmL66C) | Publisher-name research → non-CTF public event → owning public calendar/account → documented subscription. Includes online events and historical CTF evidence; no timely discovery is implied. |
| Cisco NetConnect | [Public publisher iCal](https://api.luma.com/ics/get?entity=calendar&id=cal-eaknIQWG6bEHiP7) | Independently qualified through the same public route. Includes online events; readable training/community entries do not yet demonstrate CTF discovery. |

The two publisher calendars use the existing Luma adapter with `page_fallback: false`. Their verified Luma account identities do not merge same-name Facebook candidates. A calendar's ownership or timezone does not by itself establish Philippine scope for every online event. WorkFlow PH remains unenabled because a qualifying recurring route with CTF invitation evidence was not established. No individual competition URL is a runtime seed, and the next scheduled job reads these recurring monitors from the index.

Reports now distinguish the existing deadline-backed `verified_timely_count` from `live_open_observation_count`: a current registration control must be observed open with supported future/live competition timing, even if no deadline is published. `first_seen_live_open_count` records which such observations coincide with discovery. Static invitations, stale controls, approval requirements, and waitlists do not qualify. The original benchmark and its historical measurements are not rewritten.

## Original pilot checkpoint

The original pilot had **10 publisher records: five active monitors and five disabled candidates**. Four direct monitors were new; ROOTCON's existing Bluesky integration was reused. No event-submission form, Facebook login, paid fallback, or competition URL seed was added.

**Acceptance outcomes:** normal collection did not establish discovery of RAIJIN from any source, and did not find its original Facebook post. The frozen benchmark has **2/10 competitions found, versus 1/10 in the prior measurement; zero verified timely discoveries**. This pilot improves historical coverage and recurring monitoring, but is **not yet dependable as a comprehensive upcoming-event alert**, especially for personal-profile Facebook announcements.

## What changed

`source-index.json`, loaded through `sources.json`, describes publisher role, coverage, recurring endpoint, adapter, enabled status, and candidate blockers. Daily collection reads it automatically. Direct sources run before the unchanged three free keyless Tavily searches. Brave is disabled in the default zero-fee configuration; local credentials and storage settings were not changed.

The RSS/HTML adapters read relevant article bodies, including complete WordPress content and Meetup Markdown. An invitation can identify a CTF without “CTF” in its title. Recognition still requires an actual competition, an evidenced edition, and Philippine scope. Configured article selectors exclude unrelated widgets; calendar dates are not mistaken for publication dates. Resharers stay publishers, while organizer attribution requires evidence. Specific Facebook post embeds and invitation PDFs are retained as supporting links without pretending their contents were fetched.

Provenance records the recurring endpoint → announcement → event, plus publisher and source. Shared announcement/registration links can merge supporting evidence only within compatible editions, stages and regions. CREST's verified trailing-slash redirect is normalized on its event paths. Qualifiers remain separate from finals. First-seen and revision timestamps reflect completed source responses, and retained revision evidence supports conservative future registration-window measurements. Recognized winner/recap titles are marked closed despite registration wording in the body.

## Pilot index

Historical example URLs below are research evidence, not inputs to the collector.

| Publisher / role / coverage | Recurring source and adapter | Advance evidence and live result |
|---|---|---|
| **UP Manila**, resharer; NCR/national university invitations | [Generic WordPress feed](https://www.upm.edu.ph/feed/?post_type=cpt_announcements&s=capture+the+flag), RSS + article body | **Active.** One invitation, one new competition. [LearnPossible invitation](https://www.upm.edu.ph/cpt_announcements/learnpossible-the-hexcore-labs-ph-university-challenge/) published 2 September 2025, before its October program. UP Manila is publisher; Hexcore Labs PH is organizer. Historical coverage. |
| **ROOTCON**, organizer; Luzon/national/online | [Official Bluesky publisher](https://bsky.app/profile/rootcon.bsky.social), documented public author-feed API | **Active; existing integration.** 146 posts checked, three announcements, two event records. Advance [main CTF post](https://bsky.app/profile/did:plc:ydimusmod455q2xhqngepksy/post/3mvccs3acfk2z) and subsequent completion evidence; qualifier stays separate. |
| **Hack The Box Meetup Manila**, both; NCR/community | [Recurring event RSS](https://www.meetup.com/hack-the-box-meetup-ph/events/rss/), RSS complete body | **Active.** One invitation, one new competition: [Meetup #11 / CyberSecureU](https://www.meetup.com/hack-the-box-meetup-ph/events/317031526/), published 18 October 2026. Body credits AWS SBG–QCU/JPCS–QCU and restricts entrants to current QCU students. Body/calendar dates conflict; CTF schedule and registration window remain unconfirmed. |
| **AWS student communities in Mindanao**, organizer; Davao/Mindanao | [Annual publisher root](https://awsscd-mindanao.org/), HTML CTF track | **Active.** One new competition announced before the parent conference's 28 November date. A previous-year gallery and [organizer's prior recap](https://builder.aws.com/content/31yj3GtlcDPWCT8UyJwtz9EJmsn/aws-student-community-day-davao-2025-bloom-in-the-cloud) establish recurrence. Conference tickets do not establish CTF registration. CTF-specific schedule, eligibility and registration are unconfirmed. |
| **CREST**, partner resharer; Philippine events in Asia calendar | [Asia list](https://www.crest-approved.org/events/category/asia-events/list/) and its `?eventDisplay=past` view, HTML archive → article | **Active.** Three pages checked, one [ROOTCON partner announcement](https://www.crest-approved.org/event/rootcon-20-philippines-2026/), merged with the main ROOTCON event. Research found WebPage publication metadata dated 19 June 2026, before the conference. CTF times are not inferred from conference JSON-LD; Posted remains unknown because the current adapter does not extract WebPage publication metadata. This monitor currently follows the verified recurring ROOTCON partnership, not every Asia event. |
| **FEU Tech Eventually**, resharer; NCR/campus | [Campus calendar](https://paraverse.feutech.edu.ph/eventually/discover/), HTML candidate | **Disabled.** Readable recent calendar: 11 event links, no current CTF. A [historical invitation](https://paraverse.feutech.edu.ph/eventually/event/cyberxplore-xplore-xecute-xcel-1760501867) needs structured date/venue extraction outside its body; advance publication timing is unknown. Other renditions include cancellation and draft notices. |
| **UM Student Developers Community**, organizer; Davao/Mindanao | [Recurring Luma host profile](https://luma.com/user/usr-8iOKid6iGmryO2o), HTML candidate | **Disabled.** [Historical CTF registration page](https://luma.com/rqk7jyvp) exists, but the recurring profile returned no event links. Individual event URL was not seeded. |
| **OWASP Cebu**, organizer; Cebu/Visayas | [CTF index](https://www.owasp-cebu.org/ctfs), HTML candidate | **Disabled.** Redirects to login. Public advance invitation plus readable recurring CTF endpoint not established. No active Visayas publisher is claimed. |
| **Philippine Information Agency**, resharer; nationwide | [Generic CTF feed](https://pia.gov.ph/feed/?s=capture+the+flag), RSS candidate | **Disabled.** [April 2025 invitation](https://pia.gov.ph/news/dict-calls-for-participants-in-hackforgov-cybersecurity-skills-bout/) gives an advance registration window, but backend robots verification returns HTTP 403. Search-index visibility is insufficient. |
| **VEKTR Security**, sponsor/resharer; Philippine community | [Publisher website](https://vektrsec.com/), HTML candidate | **Disabled.** Website readable but no recurring news/feed/archive found. An indexed social sponsor reshare is a research lead, not a working integration. |

The index monitors future posts from configured publishers. It does not automatically trust or enable an unknown organizer. Generic search may reveal new publishers for one-time qualification. UP Manila was prioritized because the user supplied that publisher gap; its event was rediscovered from the generic feed. Other publishers were investigated independently. No acceptance-case title, author, post ID, dates or supplied URL entered runtime queries or seeds.

## A reproduced discovery path

1. Start at `https://www.upm.edu.ph/feed/?post_type=cpt_announcements&s=capture+the+flag` with no event-specific query.
2. The feed returns `https://www.upm.edu.ph/cpt_announcements/learnpossible-the-hexcore-labs-ph-university-challenge/`.
3. Read the body: it identifies a CTF tournament, a Philippine venue, the organizer, and the event edition. The title alone would have failed the old recognition gate.
4. The normal collector creates event **`9ce2881dabb3fb36b01fa057`**, displayed as **“LearnPossible – The Hexcore Labs PH University Challenge · CTF 2025.”** Its announcement links back to UP Manila. Its supporting [invitation PDF](https://www.upm.edu.ph/wp-content/uploads/2025/09/5555_1756429668_EXPERTSPRIME_HEXCORE_UNIVERSITY_INVITATION_V1_UP.pdf) is preserved as a link; the collector did not read the PDF.

The source's October 6 event-date wording is retained as context. Registration status/deadline and CTF clock times remain unknown. Neither earlier workshop dates nor parent-program hours become invented CTF bounds. This is a historical invitation discovered today, not a timely registration alert.

Other new listings are **“Hack The Box Meetup #11 · CTF 2026”** (`a6f4e09e73b9a682104e0b25`) and **“AWS Student Community Day Mindanao · CTF 2026”** (`a2ca2700df968f8eb6fd19d6`). CREST adds supporting evidence to an existing ROOTCON competition rather than creating another one.

## Live verification

Two normal default-configuration runs on the same fresh database completed at **00:59:22 and 01:00:44 Asia/Manila on 22 November 2026**. Each retained **10 events / 12 announcements**. The second run added **zero events and zero announcements**, and preserved all event and announcement first-seen timestamps. CREST's slash/no-slash URLs now produce one announcement; ROOTCON's qualifier remains separate from the main event.

| Monitor | Run 1 / run 2 | Accepted per run | Meaning |
|---|---|---:|---|
| ROOTCON Bluesky | ok / ok | 3 | Existing two competitions |
| UP Manila | ok / ok | 1 | New historical invitation |
| HTB Meetup Manila | ok / ok | 1 | New campus competition reshare |
| AWS Mindanao | ok / ok | 1 | New advance CTF track; registration unconfirmed |
| CREST Asia | ok / ok | 1 | Direct partner evidence for existing ROOTCON event |
| Tavily keyless | ok / ok | 6 | 60 raw results per run; five regional HackForGov leads plus the existing CREST URL |
| HackTheNorth, UP ACM, PUP announcements, PUP news, CTFtime | ok / ok | 0 | Sources checked, no accepted competition from those checks |
| DICT, NCERT | error / error | 0 | Robots verification HTTP 403; prior data preserved |
| ROOTCON website | policy_restricted / policy_restricted | 0 | No extraction attempted |
| Five publisher candidates; Brave | disabled / disabled | 0 | No requests made |

The direct sources contributed five distinct competitions / seven announcements. Tavily added five regional search-only leads; its overlapping CREST result retained the fetched article's fuller evidence. Compared with the baseline, **three competitions are genuinely newly covered**: LearnPossible, the QCU competition, and the Mindanao CTF track. CREST's direct route is new, but its competition was already covered; search-result fluctuations are not counted as an index improvement.

**207 backend tests passed.** Regression coverage includes titleless body recognition, revisions, reshares, cancellation/drafts, exact-link deduplication, separate event boundaries, source failure preservation, and a response arriving after a registration deadline. The temporary application's `/`, `/api/events`, `/api/sources`, and `/api/health` all returned HTTP 200 using Flask's test client. No browser/UI changes were made.

Full per-source results, raw search URL/title audits, rejection decisions, actual discovery paths, displayed API records, benchmark hashes and comparison checks are in [source-index-verification.json](source-index-verification.json). The verified database is `/tmp/ctfinder-index-verified-cifqvzty/events.sqlite3`. Earlier intermediate runs included a duplicate CREST URL alias; these final runs supersede those counts after the scoped redirect fix.

Existing monitors remain enabled: HackTheNorth, UP ACM, PUP announcements/news, DICT, NCERT, CTFtime, and ROOTCON Bluesky. Successful checks with no accepted competition are reported as such. DICT/NCERT stop at robots HTTP 403; ROOTCON's website remains policy-restricted with its public Bluesky feed used instead. Five index candidates and Brave report `disabled`, not successful requests.

Tavily's unchanged production queries are:

- `site:facebook.com Philippines cybersecurity CTF competition registration`
- `Philippines capture the flag CTF competition registration`
- `Philippines cybersecurity community CTF events calendar registration`

Earlier exploratory full runs checked these successfully and found regional HackForGov leads. A later attempt returned HTTP 429 / Retry-After 404 seconds; its remaining two queries were skipped, not successful zero-match searches. The pending second attempt was stopped before making another search request, and the cooldown was honored. Search availability is a material limitation of free keyless monitoring.

One generic research query, `Philippines "CTF" "register" community website event -site:facebook.com -site:instagram.com`, surfaced an indexed [LinkedIn profile](https://ph.linkedin.com/in/c-revillosa/tl) containing a sponsor reshare relevant to the acceptance case. This was a separate research-tool result, **not normal collector discovery**. The same direct keyless diagnostic was rate-limited, and the sponsor website had no repeatable announcement endpoint. That is the last successful research step; neither normal competition discovery nor original-post identity was established. Opaque Facebook URLs are not treated as equivalent without evidence. These observations do not prove that a search provider never indexed the post.

## Benchmark and usefulness

The original ten-event research and measurement files are frozen and hash-checked. The new measurement is separate: [source-index-benchmark-results.json](source-index-benchmark-results.json). ROOTCON was already covered; LearnPossible is the newly covered benchmark event. The other eight were not published as identifiable benchmark matches; Packet Capture had ambiguous raw search leads. Original Facebook identity is unestablished for all ten. RAIJIN is evaluated separately, outside that denominator.

**Verified timely discovery: 0.** First-seen timestamps are actual collector observations, not backdated publication dates. `registration_observations` stores reasons for unknown availability, and verified observations require contemporaneous source evidence, explicit open registration and a confirmed timed/timezoned deadline. Date-only or ambiguous windows stay unverified. The AWS competition is an advance discovery, but its conference ticket CTA does not verify CTF registration availability. Feed/body date conflicts and missing CTF boundaries remain explicit limitations.

This is useful as an additional discovery directory. It should not yet be presented as a reliable alert covering all joinable Philippine community CTFs. The next practical work is to qualify more accessible community feeds, especially Visayas and personal-profile resharing communities, then accumulate genuine daily first-seen/registration evidence. Do not fill gaps with manually inserted events or target-specific queries.

## Reproduce and next scheduled run

```bash
cd /home/miguel/Documents/GitHub/ctfinder_ph
pilot_dir="$(mktemp -d /tmp/ctfinder-source-index-XXXXXX)"
.venv/bin/python -m backend.collect --database "$pilot_dir/events.sqlite3" --report "$pilot_dir/run-1.json"
# If a report returns Retry-After, wait that many seconds before the next run.
.venv/bin/python -m backend.collect --database "$pilot_dir/events.sqlite3" --report "$pilot_dir/run-2.json"
.venv/bin/python -m pytest -q
# Inspect this temporary result in the existing site:
CTF_DATABASE="$pilot_dir/events.sqlite3" PORT=5001 .venv/bin/python -m backend.app
```

Open `http://127.0.0.1:5001`. These are the normal collection entry point and default source configuration; only database/report destinations differ from the timer. Search ranking can change; a genuinely new URL is not automatically a duplicate.

The existing timer is still scheduled for **06:00 Asia/Manila on 22 November 2026**. Its next process will load `sources.json` plus the five enabled publishers in `source-index.json`, run direct monitors first, and use free keyless Tavily second. Production SQLite, running services and timer were left untouched. No frontend change or restart was performed.

Research artifacts: [publisher audit](source-index-publisher-research.json), [regional audit](source-index-regional-research.json), [FEU extraction check](source-index-feu-historical-probe.json), [CREST redirect/publication proof](source-index-canonical-probe.json), [keyless diagnostic](source-index-search-probe.json). Earlier probe artifacts describe their own intermediate configuration, not the final enabled set.
