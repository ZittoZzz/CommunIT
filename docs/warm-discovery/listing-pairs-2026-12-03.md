# Listing layout and filter refinement · December 3, 2026

Requested changes apply to the adopted main page and its shared warm-discovery prototype:

- Listing PH badges are replaced by confirmed start times in Asia/Manila, without a repeated PHT suffix. Date-only or unqualified times are omitted. Reading retains geography and its complete schedule.
- Each existing Manila date group has an independent responsive grid. Two cards fit when the group has at least 772px; otherwise it uses one column. Single-event days fill the width, and an odd card never pairs with another date. Same-day stable order is preserved.
- Narrow cards use smaller contained posters and full wrapping titles; pairs stretch to the same row height. Phones retain one-column cards. Existing reveal, tilt and Back restoration remain.
- Explore interests and How to attend now use labeled native dropdowns. Selection applies immediately; each All option resets only its own filter. Date chips still toggle off, and Clear filters clears the combined state. Desktop keeps the refinement rail; phones stack the controls above results.

Validation: production TypeScript/Vite build passes in `data/listing-pairs/build-dropdowns/`. The 19 date/discovery checks completed successfully after the dropdown change; the combined test process ended before the listing-pairs file, which subsequently passed all eight checks in a separate run. The prior complete 32-test run passed all discovery/date/pair/motion checks before the dropdown-only follow-up. The layout detector reports no findings. Live saved listings were visually checked at 1366/1024/390/320px with no horizontal overflow. Content-waiting screenshots are under `data/listing-pairs/` (`desktop.png`, `phone.png`, `final-*.png`); launcher captures are under `dropdowns/`. Native dropdown keyboard reset and combined filters/reading restoration are covered by the updated date/discovery checks.

Runtime reverified as Vite 5173 → API 5002 on the explicit isolated `data/backend-recovery-2026-12-03/preview.sqlite3`, with manual collection disabled. No collection, backend data editing, service/schedule changes, deployment, commit or push. Screenshot data is saved event content; fixture events remain confined to browser tests.
