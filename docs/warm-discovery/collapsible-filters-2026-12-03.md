# Collapsible filters · December 3, 2026

The user selected collapsible right-side filters after considering dropdowns, popovers, chips and drawers. This replaces the previous native selects in the adopted main page and shared prototype.

Both sections start closed and open independently using native details/summary. A heading shows the current choice even while collapsed. Expanded single-select buttons apply immediately, retain focus, and keep the section open. Choosing the active option again or choosing All resets only that filter; Clear filters resets the combined search/date/interest/attendance state. Desktop options form vertical lists, while phone options wrap with at least 44px targets. Native disclosure state survives event reading and Back because the refinement area stays mounted.

The existing date chips, two-column same-date listings, time labels, native scrolling and detail restoration remain unchanged. No added animation or overlay; expanded sections occupy normal page flow.

Validation: all 19 relevant date/discovery browser checks pass (18 in the complete run, then the new disclosure check after correcting an ambiguous test locator for the two existing Clear filters buttons). TypeScript/Vite production build passes in `data/listing-pairs/build-dropdowns/` (the reused verification output now contains this latest refinement). Saved-data closed/open screenshots at 1366/1024/390/320px are under `data/collapsible-filters/`, with no horizontal overflow or browser exceptions; phone forced colors was also captured. The layout detector and whitespace checks pass. Chromium's accessibility tree exposes both summaries as focusable DisclosureTriangle controls with the correct expanded state and current-choice descriptions. Playwright tests use the summaries' labels because its role locator does not map this native role to button.

Existing isolated runtime reverified as Vite 5173 → API 5002, `data/backend-recovery-2026-12-03/preview.sqlite3`, manual collection disabled. No collector, database edit command, backend change, installed-service change or deployment.
