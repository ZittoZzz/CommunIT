## Stable weekly features and full location coverage · December11,2026

Latest user direction supersedes the earlier exclusion/position behavior: New this week and Registration closing soon use all upcoming events independent of listing filters (while retaining their original week/deadline criteria). Explicit audience restrictions hide events only from the unfiltered normal listing. Any active listing filter can reveal them. Weekly features and location tokens include those events; detail eligibility remains. Registration closing soon always renders, with an honest no-confirmed-deadlines placeholder if empty, and loading/error recovery. Location panel now follows both weekly sections.

Local preview: http://127.0.0.1:5209/#locations.19 default events; Cebu and Taguig restored to tokens. Three-width browser checks verify fixed weekly event IDs during search/location filtering, Cebu-only restricted result/detail/Back, reset19, order and overflow; no-deadline fixture verifies placeholder.13 audience-rule cases pass. Main94 source hashes unchanged; no deployment/backend/private data/mail/commit/push. Captures: .impeccable/review/location-browse/weekly-stable/. Evidence: data/location-browse-2026-12-11/refinement/weekly-stable.json.

# Browse by location · local prototype

Open http://127.0.0.1:5209/#locations (or `/` for the full homepage).

A rose/apricot/cream gradient panel above the weekly notices reuses their typography,
rounded surface, white translucency and inset lighting. Berry controls replace blue;
the tagline and corner icon are removed. Tokens grow to fill each row. Fine-pointer
hover runs one 650ms glint and lifts text 2px inside a stationary target; touch,
reduced motion and forced colors remain still. Location tokens select
one place, filter the existing upcoming board, and scroll/focus its heading.
All locations resets the place; Clear filters resets all controls. Existing
search/interest/attendance filters compose with location. Event Back keeps the
selection, focused card and exact scroll position.

Locations use the existing verified eventVenue city extraction, then the saved
region when a city is absent (including NCR). No inference from descriptions,
organizers, venue names or title. NCR is the broad-only bucket, not a union of
all Metro Manila cities. Generic Philippines and online are not place tokens;
those events remain available through All locations. Counts show all upcoming
snapshot events per place, independent of other filters. Empty/error/loading
states, keyboard operation, 44px targets, forced colors and reduced motion exist.

The clock starts at December 10, 2026, 23:30 PHT and advances during the visit.
Data is the saved public release JSON from
`data/about-readable-live-2026-12-10/events-after.json`; original organizer artwork
and provenance are reused from `data/weekly-home-2026-12-10/media.json`.
This is not a live feed. The preview shows a visible dated label. No eligibility
exclusion rule from the earlier discussion is implemented.

## Build and serve

From repository root:

```sh
python3 frontend/prototypes/location-browse/build.py
python3 frontend/prototypes/location-browse/serve.py
```

Node 22 from `.tools/node/bin` and existing frontend dependencies are used.
The builder copies current main source into ignored
`data/location-browse-2026-12-11/frontend`, adds the three prototype files, exports
existing eventVenue only within the copy, and patches WarmApp's existing
extraFilter/context plus local #locations navigation. It builds to its own
`build/` directory and verifies main-source hashes afterward.

Server binds 127.0.0.1 only. Public saved fixtures, local artwork and synthetic
sessions; mutations, mail, sign-in and other API operations are rejected.
No backend, SQLite access, collection or deployment. Do not stop other previews.
The detached preview PID is recorded in the evidence directory's `server.json`;
verify that command before stopping it. A normal foreground start needs no PID file.

```sh
.tools/node/bin/node frontend/prototypes/location-browse/check.mjs
.tools/node/bin/node frontend/prototypes/location-browse/interactions.mjs
```

Refinement checks: `.tools/node/bin/node frontend/prototypes/location-browse/refinement-check.mjs`.

Current refinement evidence: `data/location-browse-2026-12-11/refinement/review.md`.
Initial functionality evidence: `data/location-browse-2026-12-11/review.md`.

## Explicit audience restriction rule
The local public-board projection now omits explicit student/member/alumni/staff/invitation-only eligibility and restricted-only ticket sets. Public tickets preserve visibility; intended audiences, organizer affiliation and unknown eligibility alone do not exclude. Applied consistently before listing, weekly panels and location counts. This is conservative text matching, not a complete eligibility classifier. Main/backend sources remain unchanged.

Saved snapshot hides Career Growth 2026: Unwrap the Future (PUP students only) and AWS SBG – NU Cebu: Year-End & Christmas Team Building (NU Cebu students only). Default upcoming count21→19; NCR remains12. Thirteen classifier cases and browser default/reset/reload/count checks pass; six interaction groups pass with updated counts. Evidence: refinement/audience.json.

Approved version deployed December11. Production evidence: `data/location-browse-live-2026-12-11/review.md`. Main source now includes the feature; prototype builder skips already-applied integration patches and keeps its saved-data server local.
