# Warm discovery refinement · December 3, 2026

Preview: http://127.0.0.1:5173/prototypes/warm-discovery.html. The charcoal/apricot design remains a separate prototype; canonical UI defaults are unchanged.

## Browsing and content

Selection continues to use saved event IDs for React keys, row controls, details and URLs. The opt-in split controller now commits its filtered fallback: keep a matching selection, otherwise select the first visible result, or clear the details when empty. Removing filters retains that committed selection instead of resurrecting a previously excluded ID. Filter edits preserve focus on the control and return the URL to the browsing state. Direct links still resolve against the entire public projection; unavailable IDs never select a different event.

Desktop selection preserves page position and brings the new notice title into the adjacent pane. Native buttons retain Enter/Space activation, aria-pressed and a whole-row focus outline. Selected rows keep their full border and tint during hover/focus and use a checkmark in place of the desktop arrow. The arrow now stays near its title. Phones retain dedicated reading, explicit Back, Escape and browser history with query, interest, attendance, selected-card focus and list position restored.

Only the prototype enables `ExploreDays.discovery`. The Philippine scope is already stated above the list, so repeated PH badges are omitted from rows; international badges remain supported and detail geography is retained. Day headings provide the date; fallback thumbnails no longer repeat it. Organizer, location/attendance, topic, result count and secondary date text use 13px. Known price is shown independently of review notes. Long titles and organizers wrap, including long unbroken words. Original bright/dark/text-heavy posters remain contained; existing missing/failed-image fallback stays usable. Unknown facts, Missing wording, organizer links and saved provenance remain unchanged.

Result changes use a stationary 140ms opacity arrival, only when filtering changes the actual IDs. It cancels on another filter edit, visibility or motion-preference change. Reduced motion and forced colors skip it. Existing short selection/detail transitions remain.

## BuildHers investigation

This is present in the current saved dataset, not merely an obsolete screenshot or the same ID rendered twice. Read-only inspection of `data/backend-recovery-2026-12-03/preview.sqlite3` and its public API found:

| Saved ID | Primary URL | Structured schedule in PHT |
| --- | --- | --- |
| `ead271db00b53097d14cc913` | https://www.meetup.com/awsug-buildhers/events/317567798/ | Dec 3, 2026, 5:00–9:00 p.m. |
| `6ce46411bbffd7f07bc05776` | https://luma.com/e7eky9a1 | Dec 3, 2026, 5:30–9:00 p.m. |

Both name AWS User Group BuildHers+ Philippines, describe the same year-end celebration, and identify Arthaland Century Pacific Tower in Taguig/BGC. Both descriptions say 5:30 p.m.; Meetup's structured start says 5:00 p.m. Luma records free admission with approval required; Meetup's projected price/signup remain unknown. The different compact location treatment comes from their retained evidence formats: Meetup's structured venue is supported by the shared venue projection; Luma currently falls back to its saved NCR region.

These strongly suggest cross-posting, but the saved records have distinct platform identities, no retained cross-link and conflicting structured starts. They do not establish a safe canonical equivalence. No merge, deletion, title-based hiding or data rewrite was applied. The existing conservative web-directory-to-Meetup mirror rule is unchanged. Resolve the platform relationship and start discrepancy through normal source verification before changing identity behavior. No fresh collection or external-page verification was run for this UI pass.

Comparison evidence: `data/warm-discovery/refinement/buildhers-investigation.json`.

## Verification

- All 12 prototype Playwright tests passed (10-test pass plus two added direct-link/motion tests), including same-title/different-ID records, filter retention/fallback/empty, mobile filters and Back/Forward, keyboard activation, missing links, appearance, extreme text, failed/missing/bright/dark posters, known/unknown price and reduced motion.
- All 19 existing main-site retention and sharing tests passed.
- TypeScript and main build passed; explicit prototype Vite build passed. Outputs remain under ignored `data/warm-discovery/`.
- Live Chromium checks at 1366, 1024, 390 and 320px passed in dark/light, System, forced colors, search/filter/reset, Sources/Back and selection; no horizontal overflow or runtime exceptions.
- Additional saved-response checks passed for deep/repeated selection, unavailable links, source return, Escape priority, saved-refresh failure, clean failure/Retry, and blocked-clipboard fallback. `data/warm-discovery/refinement/{checks,states}.json` records results.
- Rendered screenshots reviewed under `.impeccable/review/warm-discovery/refinement/`. Impeccable shot also ran; settled-content Playwright captures remain the authoritative review evidence.

Limitations: Chromium automation and emulated phone widths, not physical devices, Safari/Firefox or a screen-reader session. Backend data qualification and deduplication were not changed. No main-database, collector, deployment, service or schedule changes. Ordinary reads use the existing explicitly isolated preview API.

Impeccable triage: fixed prototype selection/metadata/focus presentation as described above. No new suppressions. The existing file-scoped exception for an unused legacy clip-path in the generated main validation bundle remains; its unrelated source rule is unchanged.
