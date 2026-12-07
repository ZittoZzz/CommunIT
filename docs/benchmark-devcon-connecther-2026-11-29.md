# DEVCON ConnectHER benchmark · November 29, 2026

## Result

**Event discovery passes: 1/1 found, accepted and listed by the normal API.** The unchanged collector independently found [Hour of AI: ConnectHER Bridging Generations on Luma](https://luma.com/4ltg7f3a) through generic **Manila** and **Philippines** searches in Luma's AI category. It did not discover or ingest the [supplied DEVCON+ URL](https://devcon.plus/events/hour-of-ai-connecther-bridging-generations-69f808c4).

This is a one-event **known-reference benchmark**, not a blind evaluation, general recall score or complete-field pass. The event-level match is strongly supported by an exact title, identical full description after whitespace normalization, and identical December 5 start. The sources disagree on the end time.

| Measure | Result |
| --- | --- |
| Present in the saved preview | 0/1 |
| Discovered through unchanged runtime inputs | 1/1 |
| Accepted by primary-page verification | 1/1 |
| Listed by the normal public API | 1/1 |
| Exact supplied DEVCON+ URL discovered | 0/1 |
| Separate direct DEVCON+ HTML verification | 0/1; excluded from discovery scoring |

The accepted record is **`4ea971305436488a4a025c04`**, Luma identity **`evt-04PhfWoUDI2QadO`**, under Upcoming, AI/Data, PH/NCR, in person and approval required. The normal `/api/events` response returned HTTP 200 with **38 public events**, including this one. These results are in isolated benchmark storage; the running preview was not refreshed.

## Discovery evidence

The first run began at **4:19:13 PM PHT** and ended at **4:24:02 PM**. Generic native search returned `https://luma.com/4ltg7f3a`; the normal client fetched its primary page at **4:23:51 PM**, and the normal verifier accepted its linked public host and Philippine event location. Neither its URL nor any reference title, ID or expected answer was supplied to the collector.

The predeclared second native-search run ended at **4:25:06 PM**. It resumed **35 deferred URLs** and again returned the reference in generic search. This time its detail was deferred by the page limit; the first run's accepted evidence remained in storage and the public API. It receives no second verification credit.

The saved preview comparison used a read-only SQLite backup of `data/search-motion/local-preview.sqlite3`: **69 events, 72 announcements, 16 runs**, with no matching reference record or trace. The fresh discovery database imported no events, publisher candidates or previous search hints. Only cooldown state was eligible to transfer; none was present.

## Field quality

| Field | Evidence and collected behavior |
| --- | --- |
| Start | Both sources agree: **December 5, 2026, 12:30 PM PHT**. |
| End | **Luma: 4:30 PM; DEVCON+: 5:00 PM.** The collected API follows Luma. This is a publisher discrepancy, not proof of an incorrectly parsed Luma end. No authoritative resolution was established. |
| Price | DEVCON+ supplies `is_free: true` and zero ticket price. Luma independently supplies `ticket_info.is_free: true`, but the current parser leaves price **unknown** with null ticket cents. This is an extraction gap. |
| Organizer | The collected label is **April Laude**, a named, linked Luma host. DEVCON+ presents **DEVCON Manila Chapter**; both descriptions credit **SHE IS DEVCON Manila and DEVCON KIDS Manila**. The roles differ; the host is not fabricated. |
| Audience | The full description retains the invitation to **mothers and daughters (ages 5–18)**. Compact eligibility contains generic approval wording. The invitation is not promoted into a mandatory admission restriction. |
| Location | Luma establishes **Pasig, Philippines**, with the exact address hidden. DEVCON+ names **Amihan Global Strategies**. No restricted address was accessed or copied into the collected record. |
| Registration | Approval required is retained. No signup deadline or account requirement was inferred. |

The normal record has no cross-source date-conflict note because only Luma was ingested. The separate DEVCON+ evidence was used for evaluation, not merged into runtime facts.

## Direct DEVCON+ coverage

The public event HTML is a **3,818-byte JavaScript shell** with preview metadata but no Event JSON-LD or event body. Default verification returns **“Not a supported primary event URL.”** The existing external-page path raises **“Primary Event structured metadata unavailable; page may require JavaScript.”** The recurring `/events` HTML likewise yields zero event links to the existing parser. This is an unreadable discovery surface for the current implementation, not evidence of an empty calendar.

Separate anonymous browser inspection rendered the event and found it in the recurring directory. Requests made by that page exposed a public [upcoming-events endpoint](https://api.devcon.plus/api/events?scope=upcoming&limit=100&offset=0) and a [detail endpoint](https://api.devcon.plus/api/events/slug/hour-of-ai-connecther-bridging-generations-69f808c4). Both were then read successfully through the normal robots-aware client, without credentials. The upcoming response contained **three events**, including this reference.

This provides a concrete candidate for a future DEVCON adapter and source qualification. It is reference-assisted evidence, receives no discovery credit and does not enable a monitor. Direct DEVCON coverage, explicit-free extraction and organizer/audience presentation remain separate follow-up work.

## Scope, validation and artifacts

Used the unchanged **38-source community profile: 21 enabled, 17 disabled**, with complete profile reconciliation and existing page/access limits. First-run outcomes were **17 ok, four partial, 17 disabled**, with no cooldown skips. Partial routes were Meetup (a detail redirect failure), Conf42 (page limit), Devpost (eligibility reads and page limit), and native Luma search (bounded slices and page limit). The continuation was also partial. All **12 native search requests succeeded**; no disabled web search, paid API or logged-in scraping ran.

The two scored runs captured **384 read records, 380 successful responses**. These include robots checks and are not unique event-page counts. The final discovery database contains 41 event rows and 42 announcements; public eligibility reduces that to 38 API records. A single reference success does not establish complete DEVCON, Luma or Philippine-event coverage.

**128 targeted backend tests passed** across opportunity-page parsing, configured directories and discovery expansion. SQLite integrity and foreign keys passed; **55 protected paths** matched their original hashes, including backend code, source configurations, prior benchmark reports and the saved preview. The main database remained absent. No application fix, source admission, preview restart, deployment or schedule change was made; no frontend or full backend-suite claim is made.

Machine-readable result: [benchmark results](benchmark-devcon-connecther-2026-11-29-results.json). Ignored evidence: `data/benchmark-devcon-connecther-2026-11-29/`, including the predeclared protocol, protection hashes, read-only baseline copy, capture/collection/evaluation scripts, both scored runs, normal API output, separate raw/rendered/API reference checks, screenshots and test log. The initial sandbox DNS failure and initial browser-check failure are diagnostic limitations, excluded from scoring. Handoff updated; earlier benchmark scores remain unchanged.
