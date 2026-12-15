# Mobile filter dropdowns

Approved mobile filters, header and blue-gradient calendar deployed to
https://communit-ph.tech on December10 at23:16PHT. Release evidence and rollback:
`data/mobile-ui-live-2026-12-10/review.md`. The saved-fixture preview remains available.

Local preview: http://127.0.0.1:5206/#events
Before: http://127.0.0.1:5206/?layout=before#events

The next mobile pass also moves search into the logo/Sign in row, hides Events,
Courses and Sources through600px, and removes the visible search placeholder
while retaining its accessible name. The calendar disclosure uses a cobalt icon,
tinted surface and outline. Header controls wrap naturally for enlarged text;
normal phone header height is64px. Filters remain available from that search row.
Calendar/header evidence: `data/mobile-navigation-2026-12-10/`.

The user clarified that the dropdown itself should be redesigned. The earlier
chip/bottom-panel approach is superseded. Through600px, Interest and Attendance
remain separate dropdowns inside the existing navbar filter popover. Each opens
a compact vertical list with44px rows, a cobalt selected state/checkmark, a thin
scrollbar and a bounded scroll area. Choosing an option applies immediately and
closes that list. Only one dropdown opens at a time. Keyboard arrows, Home/End,
typeahead and Enter/Space work; Escape closes the inner list before the filter
panel. Close, Clear all, Show results, counts and exact event Back are retained.
Desktop/tablet use their existing native selects.

Runtime: `frontend/src/listing-tools.tsx`, `listing-tools.css`,
`warm-discovery.tsx`, `listing-calendar.tsx` and the visible-focus fallback in
`source-sharing.tsx`.
Build/start from the repository root with Node22+:

```sh
npm --prefix frontend run build -- --outDir ../data/mobile-filters-2026-12-10/build
nohup setsid python3 frontend/prototypes/mobile-filters/serve.py > data/mobile-filters-2026-12-10/server.log 2>&1 < /dev/null &
```

Check port5206 first; preserve other previews. The server serves saved public
fixtures and synthetic accounts, rejects writes/sign-in/mail and needs no backend
or private database. Existing footer release/weekly-home media in data/ is required.

Current evidence: `data/mobile-filters-2026-12-10/compact/`.
The expanded picker is430px tall at390px (previously684px); closed is270px
(previously368px). A156px choice area shows roughly three rows; the rest scroll.
The footer places count, Clear all and Show results on one row at normal text size.
Earlier dropdown evidence: `data/mobile-filters-2026-12-10/dropdown/`. Initial chip evidence
in the parent directory is historical. Chromium viewport and synthesized touch
only; physical devices/Safari remain untested. A pre-existing390px debounced-search
heading geometry assertion also fails on the unchanged deployed baseline;
`data/mobile-filters-2026-12-10/baseline-test.log`. That baseline failure remains documented; the approved UI is now deployed.
