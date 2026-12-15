# Desktop density and contextual mobile scroll controls

Local preview: http://127.0.0.1:5210/ . Compare original at `?layout=before`.

Desktop widths from 1100px render the application at 90% scale. Mobile/tablet scale is unchanged. Phones through 600px get 48px circular controls: back to top appears after three quarters of a viewport of scrolling; the calendar appears only when the events heading reaches the upper half of the screen and the event results still occupy the viewport. Calendar remains usable when scrolling stops. It disappears past the listings, and both controls disappear on return to the top. Calendar opens above the buttons, with original date navigation, outside dismissal and Escape. Back to top uses smooth scrolling with instant reduced-motion behavior.

Uses current main source in an isolated copy, saved public December 11 release data and local artwork. No deployment or main-source edits. Synthetic accounts; write endpoints rejected. Existing previews retained.

Build: `python3 frontend/prototypes/mobile-compact-scroll/build.py`
Serve: `python3 frontend/prototypes/mobile-compact-scroll/serve.py`
Check: `.tools/node/bin/node frontend/prototypes/mobile-compact-scroll/check.mjs`

Evidence: `data/mobile-compact-scroll-2026-12-11/checks.json`.
Pictures: `.impeccable/review/mobile-compact-scroll/`.
Physical devices and Safari are untested.

Next-month arrow uses the existing accent fill when the immediately following calendar month has matching listings. Empty months retain the normal arrow; the existing end-of-range disabled state remains. This cue applies to desktop and mobile and responds to listing filters.

Button refinement: removed the inherited `justify-content: space-between` alignment from the floating calendar summary, centered the 22px icon inside the 48px hit target, replaced the add-calendar glyph with a plain calendar, and used a solid accent surface. Open and closed states checked at 320/390/600px.

Approved version deployed in release 20261210T181611Z. Main sources contain the feature; the prototype builder now copies them without reapplying integration patches. The local saved-data preview remains available. Evidence: `data/compact-scroll-live-2026-12-11/review.md`.
