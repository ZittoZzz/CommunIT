# Sources & method · adopted November 28, 2026

Current contact behavior was replaced locally on December 10, 2026: Contact us and Report a correction open an in-site form, with the correction’s event ID attached. The email-link descriptions below record the earlier implementation. See [the current intake contract](event-submissions.md#contact-and-correction-intake--december-10-local-change).

The user confirmed that “sharing sources” means showing where events come from, approved the composition and reusable catalogue, then requested adoption in the live application files. The intro-masthead link and reading page belong to the canonical main app and normal production build. Visitor source submissions remain outside scope; optional contact and correction emails use a separately supplied public inbox.

Open the main local app (startup and shutdown in [RUN_LOCAL](../RUN_LOCAL.md)):

- [Sources & method](http://127.0.0.1:5173/?view=sources)

## Adopted structure

The user removed the **Where these events come from** board section on November 29, 2026. A quiet **Sources & method** link remains at the top right of the intro before Philippine Time, using underlined 12px cobalt text and a 44px target; phones stack it above the timezone. The masthead entry opens the reading page and lazy catalogue request. Keep the full list and methodology off the event-discovery canvas. Per-event attribution continues through **View organizer’s page** and the existing **What we found** note.

`main.tsx` supplies SourceSharingBoard to the shared App controller. It keeps IntroBoard mounted and supplies its masthead navigation while the source reading view is open. Explicit Back, Escape and browser Back/Forward restore in-session filters, the opening link's focus and its original scroll, including zero at the intro. A direct source-page visit or full reload has no saved opening context and falls back to the masthead link at the top of the board. Section links do not add intermediate history entries. Event permalinks take precedence over a combined `view=sources&event=...` URL; returning from event reading clears the source parameter. The CommunIT home link points to `/`, including modified/new-tab clicks. Public source links open in a new tab and say so accessibly. Prototype badges and local-preview copy have been removed. The old `/prototypes/sources.html` is a Vite-only alias to the same main entry, with no duplicated UI implementation.

## Contact and corrections

Using the approved project-default public inbox (or a valid `VITE_CONTACT_EMAIL` override), each event reading view adds a secondary **Report a correction** link after the organizer/share actions and before the description. Its email draft includes the saved event title, same-site root event permalink and freeform correction/supporting-link prompts. **Contact us** appears in the board, event-reading and source-page footers, and after **Coverage & limits** in the source page's section-link row. Each placement reuses the same conditional email link. The links retain 44px targets, wrapping text, cobalt focus and forced-colors support.

The approved public inbox is **communit.philippines@gmail.com**, used by default in normal Vite and production builds. An explicitly blank or invalid `VITE_CONTACT_EMAIL` override hides every contact link and its explanatory copy. See [RUN_LOCAL](../RUN_LOCAL.md#public-contact-inbox) for overrides and Vite restart/build instructions. `frontend/src/contact.tsx` / `.css` supply both links. Activating a link opens an email draft for the visitor to review and send; it does not send a message through CommunIT or automatically edit/remove an event.

## How public to go

| Publish in the visitor-facing page | Keep out of that page |
| --- | --- |
| Selected admitted source names and useful public calendars | Automatic export of runtime configuration or every enabled route |
| Source type and a short factual description | API/ICS extraction endpoints, query templates and traversal rules |
| Separate credit for discovery platforms | Candidate/excluded-source inventories and qualification scores |
| Plain explanation of page checks, unknown facts and coverage gaps | Logs, rate-limit/access reports, collection histories and raw evidence maps |
| Specific original event links in each listing | Private details, credentials, tokens or benchmark inputs |

Credit must not imply a partnership, endorsement, exhaustive coverage, constant monitoring, open signup, free entry or universal eligibility. A platform is a discovery channel, not the organizer. “Last updated” remains the latest successful event-page check among saved listings, not a claim that every source/event was checked. Do not add live-looking source health, “verified” seals or arbitrary update dates.

The list is now a strict projection of explicit public metadata on admitted source records. A provisional monitor without demonstrated contribution can remain unlisted. Source names and public landing links are the useful transparency layer; operational diagnostics stay in maintainer reports.

## Add a source once

During normal source admission, include this block on the source record in `sources.community.json`, using the actual approved name, description and public calendar. This example is documentation only:

```json
"public_listing": {
  "name": "Community name",
  "context": "A short factual description of its public events.",
  "url": "https://community.example/events/",
  "destination": "Community calendar",
  "category": "community"
}
```

Use `platform` for a discovery platform. For inherited records, put the block in `source_overrides["source-id"]`; this keeps public copy profile-local without modifying default CTF/deployment sources. The fields above are exact: extra keys, invalid categories, blank/control text and unsafe destinations fail configuration validation. HTTPS public page URLs only; API/feed endpoints, credentials, private hosts and queries are rejected except Luma's public calendar selector `?k=c`. Validation is syntactic, not a fresh external-page check or admission decision.

The next page opening/reopening or **Refresh sources** reads the current resolved `CTF_SOURCES` profile. Additions, edits, exclusions, disabling and removals require no frontend edit, rebuild or server restart once the updated API is running. Removing `public_listing` or setting it to `null` hides a credit without removing the monitor. Missing metadata, disabled/excluded sources and restricted adapters remain hidden. Historical events and source records are not deleted. There is no idle polling or live push.

`GET /api/public-sources` returns only `{communities: [...], platforms: [...]}` with `name`, `context`, `url` and `destination` on each row. It alphabetizes rows, deduplicates public destinations, reads current inherited/profile/index decisions on every request and uses `Cache-Control: no-store`. It neither reads the database nor runs collection. Raw `/api/sources` stays 404. A broken/missing configuration returns a generic 503, distinct from a successful empty catalogue.

The reusable `usePublicSources` hook fetches only while the source view is active. Loading, retry and empty states leave method/limits readable; a failed refresh retains the last successful list with an honest message. Malformed responses cannot become source links. Inactive requests are cancelled, and the refresh control retains focus while guarding repeated activation. Empty group headings and section links are omitted.

## Prototype content provenance

The initial nine approved links now live as `public_listing` metadata in `sources.community.json`, including an MLH profile override. Their provenance was checked against enabled source records and community calendar roots, not through new collection or external-page verification. The list explicitly says **a selection**. At this checkpoint its six community calendars are:

| Public name | Configuration record | Public destination |
| --- | --- | --- |
| Tutorials Dojo | `tutorialsdojo-luma-calendar` | https://luma.com/tutorialsdojo?k=c |
| AWS Student Builder Group · University of Batangas | `ub-aws-meetup` | https://www.meetup.com/aws-sbg-at-university-of-batangas-batangas-campus/ |
| GDG on Campus USTP | `gdg-ustp` | https://gdg.community.dev/gdg-on-campus-university-of-science-and-technology-of-southern-philippines-cagayan-de-oro-city-philippines/ |
| GDG Cebu | `gdg-cebu` | https://gdg.community.dev/gdg-cebu/ |
| Conf42 | `online-tech-conferences` | https://www.conf42.com/ |
| Major League Hacking | `mlh-global-hack-week` | https://ghw.mlh.com/ |

The separate discovery group links to Luma's public Manila directory, Meetup's Manila technology directory and Devpost's public AI category. No extraction API URL is sent to the browser. The frontend does not import source configuration, source identifiers or maintainer qualification records. Agora's provisional monitor remains without public metadata. No monitor enablement, query, adapter or budget changed.

## Implementation and verification

- Entry: `frontend/src/main.tsx`; canonical view/styles: `frontend/src/source-sharing.tsx` / `.css`.
- Shared integration: the `mastheadNavigation` prop in `intro-board.tsx` is supplied by main. `App.tsx` clears the source parameter during event navigation. `contact.tsx` / `.css` provide the conditional contact/correction email links. Existing hero, directory, event facts and sharing behavior remain intact.
- Reusable client: `frontend/src/use-public-sources.ts`; server projection/validation: `backend/public_sources.py`; endpoint and resolved profile integration: `backend/app.py`, `backend/source_index.py`.
- Tests: `tests/test_public_sources.py`, `tests/test_public_source_api.py`, `frontend/e2e/source-sharing.spec.ts`; design contract: `.impeccable/surfaces/frontend-src-source-sharing-tsx.md`.
- **Earlier adoption verification:** TypeScript/Vite build passed into normal `frontend/dist`; it includes the source page and styles. The real built page was captured through Flask on 5002 at 1440/390/320px. The results below predate the masthead/contact follow-up; its current verification is recorded separately in PROJECT_CONTEXT.md.
- **36 Chromium checks passed:** 13 source-page checks, five main intro checks, nine event-permalink checks and nine native/clipboard-sharing checks. Coverage includes responsive layout, keyboard/forced colors, lazy catalogue loading, additions/removals, retry/empty/retained-data states, cancellation, mixed URLs, and event/source Back–Forward sequences. No failing adoption checks remain.
- Inspected populated desktop/phone page captures and footer/error states. Independent finish review returned **ship**. DESIGN.md and sidecar narrative record adoption; design tokens and supplied raster assets are unchanged.
- Backend/configuration, original saved snapshots, Intro/Explore files and the reusable catalogue hook match the adoption baseline. Main database absence is preserved. `git diff --check` passed.
- **Earlier catalogue verification:** 171 targeted backend checks passed under `data/public-source-catalogue/`; they were not rerun for this frontend-only adoption. Earlier prototype runs and their resolved refresh-focus issue remain historical evidence.

Current adoption evidence lives under ignored `data/source-sharing-adoption/`: baseline/protection/process records, build/browser logs, production page captures, footer/error captures and `finish-review.md`. Earlier catalogue and static-prototype evidence remains in `data/public-source-catalogue/` and `data/source-sharing-prototype/`.

Main Vite on 5173 was restarted with `VITE_API_TARGET=http://127.0.0.1:5002`, pointing to the existing isolated API and `data/public-source-catalogue/preview.sqlite3`. Neither API process was restarted and no database was changed by this adoption. The old 5001 API and original `data/timezone-preview.sqlite3` remain intact. The old 5178 preview, if still running, serves the same main code.

Limits: sources need explicitly approved public metadata; updates occur on open/reopen/refresh, not live push; exact board return coordinates are held in memory and fall back to the masthead link at the top of the board after a full source-page reload. Verification used Chromium/emulated widths, without physical-device or screen-reader audio checks. No fresh external-link verification, collection, installed service/schedule change, external deployment, commit or push.
