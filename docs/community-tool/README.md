# CommunIT community tool prototype

Separate prototype requested December 2, 2026. Open `/prototypes/community-tool.html` on the normal Vite preview. Main entry, canonical DESIGN/sidecar and collector are unchanged.

## Design and behavior

The supplied brief defines the composition: compact typography, saved-data stats, quick filters, List/Week and weekly groups. Operate mode; code-first implementation. Navy/cobalt remains the brand, amber identifies quick selections, known prices and review information. Barlow Condensed supplies a characterful heading voice, self-hosted with its OFL license; body text retains Manrope. Tokens are at the start of `frontend/src/community-tool.css`; the prototype-local token map is [DESIGN.md](DESIGN.md), with component previews and extended metadata in [.impeccable/design.json](.impeccable/design.json).

Before: the city-hero prototype is a full-screen photograph with a dark copy gradient; the inherited board uses date lanes and large artwork. After: a short typographic introduction and real counts lead directly into tools and text-led rows. Each row puts a date chip above its title, mode/location together, the organizer underneath, visible topic chips and source/review information beside it. Sticky week headers replace the date lane. List rows have no artwork slots; the shared full event reader retains organizer artwork and its existing fallback behavior.

- Stats use deduplicated saved Upcoming listings and the existing public source catalogue. Source count is unique catalogue URLs, not every configured collector route. Missing loads show an em dash; a successfully loaded empty set shows zero. Counts are independent of browse filters.
- Weeks run Monday–Sunday in Asia/Manila. Today and This week mean **starting** on that day/week, not multi-day overlap. Online only updates the controller's attendance filter. Free uses explicit free/zero-cost metadata. Search, interests and attendance reuse existing controller values/components; date/day/free are prototype-local intersections. Clear preserves Upcoming/Past.
- Week view shows seven selectable days, their counts and a first-event preview on wider screens, then the matching list. Previous/next week and This week are keyboard-operable. List is the default. Native scrolling, sticky headings, reduced motion, forced colors and theme controls are preserved.
- Source credit uses actual saved announcement/original-page hosts. Known platforms are named; other hosts are displayed rather than assuming the host is an organizer. Badges open the existing Sources & method page and restore focus on return.
- Confirmed requires saved `verification.basis === event_page` and no review flags/notices. It is a display label, not a new API status or confirmation of every field; the method note explains this. Other records show Needs confirmation. Only Upcoming/Past are public; old internal sections are not revived.
- No Map: the public event schema has region/venue evidence but no consistent coordinate fields. No geocoding, location inference or new external requests were added.
- No certificate/beginner badges: the public schema has no explicit verified fields for them. Existing topic tags and known price facts are shown; unknown cost is omitted.

## Duplicate diagnosis and boundary

The saved BuildHers+ Wrapped event has two valid platform identities: Meetup `/awsug-buildhers/events/317567798/` (5:00 PM) and Luma `/e7eky9a1` (5:30 PM), both December 3, 2026, with the same title and organizer. This is not a React key issue. `backend/event_duplicates.py` only folds a verified web-directory mirror into a platform record with matching timestamps/description/venue; two different platform identities and start times intentionally do not meet that existing rule.

`community-tool-data.ts` adds **prototype render-projection dedupe**, keyed by normalized title, resolved Manila event day and organizer. Normalization uses Unicode NFKC, lowercase, trimmed/collapsed whitespace and removed punctuation/symbols. Missing organizer/day never qualifies. It retains the record with more useful fact fields (stable input order breaks ties), unions source URL announcements, preserves review notices and maps every original ID to the selected presentation. Conflicting timestamped starts/ends add an existing-format review reason. Other facts remain the chosen record's facts; unsupported information is never filled in from guesses.

This implements the requested behavior in the prototype without modifying ingest, schema, API, stored identities, revisions or the canonical site. A later main-site adoption would need an explicit decision on applying this broader same-day rule, especially for same-title sessions held by the same organizer on one day. The generic rule can fold such sessions, as the requested key specifies. The real duplicate is shown once with both source credits and its time warning; the raw API continues to return both rows.

## Files and verification

- `frontend/prototypes/community-tool.html`: separate entry.
- `frontend/src/community-tool.tsx` / `.css`: presentation and scoped tokens.
- `frontend/src/community-tool-data.ts`: pure reconciliation/date/source helpers.
- `frontend/e2e/community-tool-dedupe.spec.ts`: normalization, completeness, source union, immutable input, false-match guards, time-disagreement and calendar/free checks.
- `frontend/e2e/community-tool.spec.ts`: stats, combined filters, week navigation, empty/error/direct-link states, keyboard, Sources return, detail focus/scroll, light/dark and forced colors at 1440/1024/390/320px.
- `frontend/public/prototypes/community-tool/fonts/`: copied existing licensed Barlow Condensed font and OFL; no new dependency or network font.

Evidence lives under ignored `data/community-tool/` and `.impeccable/review/community-tool/`. The preview uses a new copy of `data/amber-slate/preview.sqlite3` at `data/community-tool/preview.sqlite3`, API 5002, manual collection disabled, Vite 5173. The prior processes had exited during orientation; no installed services or schedule were changed. No discovery, production database write, push or deployment.

Final validation: 11 prototype/helper tests passed; 1,204 backend tests passed; TypeScript plus normal Vite build and explicit prototype-entry build passed. No npm lint script exists; the Impeccable detector returned no findings on the new UI files and `git diff --check` is clean. Twelve primary light/dark text-color pairs meet 4.5:1 (lowest measured 5.80:1). The independent visual reviewer requested 44px touch-tablet filter chips; that fix was measured on a touch-capable 1024px viewport and scored resolved, with ship disposition at fix-scoring scope.

Existing sharing/source regression suites: 26 passed, one failed and reproduced on the unchanged main `/` entry. `source-sharing.spec.ts:179` focuses Sources while the first-open welcome still marks `.intro-page` inert, so focus remains on BODY and Enter does not open the page. Skipping the welcome first makes Sources open and focus its heading normally. This pre-existing test timing issue was not changed as part of the prototype. See `data/community-tool/existing-test-failure.json` and regression logs. The new prototype's Sources keyboard/return tests pass.
