## Location rail and weekly card dates deployed · December 13, 2026

User approved publication. Live at https://communit-ph.tech: Browse by location
sits in the sticky listing side rail above the calendar. Desktop uses the
calendar’s frosted paper glass, and a selected row uses the calendar blue
highlight. The heading All locations chip is gone; the count stays, and Clear
still resets. Through 600px the location button stacks directly above the
calendar button. Weekly cards show the Manila date and start time. Fixed
carousel height, peek, progress footer, today/week switch, and exact Back
remain. Eight runtime files changed: location-browse.tsx/css, listing-tools.tsx,
warm-discovery.tsx, listing-calendar.tsx, compact-scroll.css, and
weekly-home.tsx/css.

Fresh live export reproduced 19 baseline build files. Seven candidate groups,
ten Back/filter regressions, and 12 installer/recovery cases pass. Four public
widths pass, including card dates, equal height, the today/week switch, exact
event Back, desktop glass above the calendar, and the phone button stacked on
the calendar. All 18 public asset hashes, health, and unchanged events except
generated_at pass. All 231 source, 105 frontend, and 11 protected hashes
verify; 101 prior assets retained. Assets 102→105. API 85084 and Caddy 3676
unchanged. Collector remains failed/static. Temporary candidate 5222 stopped;
preview 5220 remains. Physical devices/Safari untested. No backend restart,
private data, mail, collection, real sign-in, Vercel change, commit, or push.

Release 20261213T122213Z (20:22:13 PHT). Backup:
/var/backups/communit/location-rail-dates-20261213T122213Z.
Evidence/guarded rollback: data/location-rail-dates-live-2026-12-13/review.md.
Never restore private databases or overwrite later releases. Supersedes the
weekly carousel release 20261213T113536Z.

## Fixed-height weekly carousel deployed · December 13, 2026

User approved publication. Live at https://communit-ph.tech: New today / New this
week and Registration closing soon stay a fixed height, with one event visible and
the next peeking. The footer is previous, a progress bar, “n / total”, and next.
Numbered pagination is removed. Arrows stop at the ends; a single event is 1/1
with a full bar, and an empty New today keeps the same height. Week stays the
default. Listing facts, the switch, event open, and exact Back remain. Through
760px the panels stack at the same fixed height. Only weekly-home.tsx and
weekly-home.css changed.

Fresh live export reproduced 19 baseline build files. Ten candidate groups, a
12-slide walk, ten Back/filter regressions, and 12 installer/recovery cases pass.
Four public widths pass, including equal height, peek and count, listing facts,
the today/week switch, and exact event Back. All 18 public asset hashes, health,
and unchanged events except generated_at pass. All 231 source, 102 frontend, and
11 protected hashes verify; 98 prior assets retained. Assets 99→102. API 85084
and Caddy 3676 unchanged. Collector remains failed/static. Temporary candidate
5219 stopped; preview 5220 remains. Physical devices/Safari untested. No backend
restart, private data, mail, collection, real sign-in, Vercel change, commit, or
push.

Release 20261213T113536Z (19:35:36 PHT). Backup:
/var/backups/communit/weekly-carousel-20261213T113536Z.
Evidence/guarded rollback: data/weekly-carousel-live-2026-12-13/review.md.
Never restore private databases or overwrite later releases.

## Weekly card facts and equal panels deployed · December 13, 2026

User approved publication. Live at https://communit-ph.tech: New today / New this
week and Registration closing soon rows show the same facts as a listing card:
start time, title, organizer, location, and topic when the event has one. Deadline,
weekday, and eligibility lines are no longer on the row. Side-by-side panels match
height on every slide, including an empty New today and when only one carousel has
pagination. Through 760px the panels stack and each stays content-sized. Switch,
pagination, event open, and exact Back remain. Only weekly-home.tsx and
weekly-home.css changed.

Fresh live export reproduced 19 baseline build files. Ten candidate groups, a
12-slide pagination walk, ten Back/filter regressions, and 12 installer/recovery
cases pass. Four public widths pass, including equal desktop/tablet height, stacked
phones, listing facts, today/week switch, and exact event Back. All 18 public asset
hashes, health, and unchanged events except generated_at pass. All 231 source, 99
frontend, and 11 protected hashes verify; 95 prior assets retained. API 85084 and
Caddy 3676 unchanged. Collector remains failed/static. No backend restart, private
data, mail, collection, real sign-in, Vercel change, commit, or push. Physical
devices/Safari untested. Candidate server 5219 stopped; preview 5220 remains.

Release 20261213T110925Z (19:09:25 PHT). Backup:
/var/backups/communit/weekly-card-parity-20261213T110925Z.
Evidence/guarded rollback: data/weekly-card-parity-live-2026-12-13/review.md.
Never restore private databases or overwrite later releases.

## Event actions and About card deployed · December 13, 2026

User approved publication. Live at https://communit-ph.tech/?event=6bd31249b69fe8ba454bb77c:
Share and Add to calendar use a solid paper face on the event hero. The About card
is measured in CSS pixels inside the 90% desktop zoom, so it sits below the poster
and the action buttons. Phone and tablet gaps were already correct. Forced colors
keep system button colors. Only event-reading.css and event-backdrop.tsx changed.

Fresh live export reproduced 19 baseline build files. Twelve installer/recovery
cases and three candidate plus three public viewport checks pass. Public JS/CSS
hashes, health, and unchanged units pass. Assets 93→96; 92 prior assets retained.
API 85084 and Caddy 3676 unchanged. Collector remains failed/static. No backend
restart, private data, mail, collection, real sign-in, Vercel change, commit, or
push. Physical devices/Safari untested.

Release 20261213T104501Z (18:45:01 PHT). Backup:
/var/backups/communit/event-actions-20261213T104501Z.
Evidence/guarded rollback: data/event-actions-live-2026-12-13/review.md.
Never restore private databases or overwrite later releases.

## Compact mobile locations · December 11, 2026 (local only)

Through600px, location panel uses12px padding,8px heading gap,14px breadcrumbs,
13px chips,8px chip padding and4px gaps. Repeated All [area] becomes All, back is
icon-only and decorative chip chevrons hide; full accessible labels and44px tap
targets remain. Counts/sort/full city names, fades, slow scroll and Back remain.
At390px, root271→144px (47% shorter), Metro219→144px; at320px root323→192px and
Metro300→144px. Tablet/desktop geometry unchanged. Only location-browse.tsx/css.
Build, nine interaction/state groups and five before/after layout groups pass.
Mobile captures inspected, including320px and390px. Physical devices/Safari untested.
Preview: http://127.0.0.1:5213/#locations. Evidence/startup/screenshots:
data/location-mobile-2026-12-11/review.md. Not deployed; earlier previews preserved.
No backend/private data/mail/collection/sign-in/commit/push.

## Location drill-down deployed · December 11, 2026

User approved publication. Live at https://communit-ph.tech/#locations: area-to-city
browsing, Metro Manila/NCR grouping, breadcrumb title, content-width chips sorted
by event count, consistent chip-row Back, no helper explanations, sequential fades
and slower cancellable 860ms results scrolling. Reduced motion/forced colors remain
instant. Existing filters, eligibility, exact event Back and weekly features remain.
Only location-browse.tsx/css and warm-discovery.tsx predicate/import changed.

Fresh production export reproduced 19 baseline build files; approved main sources
match production. Nine candidate and nine public Chromium groups, three fade and
three scroll groups, and 12 installer/recovery cases pass. All 18 public asset hashes,
health, metadata and unchanged event data except generated_at pass. All 231 source,
93 frontend and 11 protected hashes verify; 89 prior assets retained. API52704/Caddy3676
and timers unchanged. Temporary 5216 stopped; preview 5212 and prior previews retained.
Physical devices/Safari untested. No backend restart/private data/mail/collection/
real sign-in/Vercel/commit/push.

Release 20261211T032808Z (11:28:08 PHT). Backup:
/var/backups/communit/location-drilldown-20261211T032808Z.
Evidence and guarded rollback: data/location-drilldown-live-2026-12-11/review.md.
Never restore private databases or overwrite later releases. Supersedes the local-
only status of the location drill-down and its refinements below.

## Locations ordered by event count · December 11, 2026 (local only)

Area and city chips sort by upcoming event count descending, then alphabetically
for ties. All/reset controls retain their positions. Only runtime
frontend/src/location-browse.tsx comparator changed. Build passes; targeted
Chromium check confirms root 15/2/2/1 order and alphabetical city ties. Evidence:
data/location-drilldown-2026-12-11/order-check.json and count-order.png.
Preview5212 updated; not deployed. Handoff updated. Safari/physical devices
untested. No backend/private data/mail/collection/commit/push.

## Slower location-results scroll · December 11, 2026 (local only)

Location result navigation uses an 860ms eased scroll, about twice the previous
native duration measured at 428ms on the 390px saved-fixture journey (578px travel).
Native duration varies by browser/distance, so half speed is approximate. Reduced
motion/forced colors remain instant. Wheel, touch, pointer, keyboard, history,
pagehide, another selection and component cleanup cancel active movement.
Only runtime frontend/src/location-browse.tsx changed. Preview5212 updated.
Production build, three targeted scroll groups (duration/landing, interruption,
reduced motion/focus) and nine existing browser groups pass. Evidence:
data/location-drilldown-2026-12-11/scroll-checks.json and review.md. Not deployed;
Safari/physical devices untested. No backend/private data/mail/collection/commit/push.

## Consistent location spacing · December 11, 2026 (local only)

All areas now sits in the chip row instead of making the selected-view header
44px tall. Breadcrumb title and chips retain the same vertical gap in both views;
content-width buttons, no helper notes and fades remain. Runtime changes:
frontend/src/location-browse.tsx/css. Build, nine browser groups and three motion
groups pass. Added measured gap checks at five widths and matching total panel
height for root/Western Visayas at1440px. Natural content wrapping remains on
small screens. Desktop selected-area capture inspected.
Preview: http://127.0.0.1:5212/#locations. Evidence:
data/location-drilldown-2026-12-11/review.md. Not deployed; Safari/physical devices
untested. No backend/private data/mail/collection/commit/push.

## Compact location chips and breadcrumb title · December 11, 2026 (local only)

User requested content-width buttons, no explanatory notes and a persistent title.
Location chips no longer stretch to fill rows. All helper explanations are removed;
necessary loading/error/empty status remains concise. Heading now reads Browse by
location › [area] › [city], wrapping naturally. All areas, filters, focus/Back and
prior sequential fades remain. Runtime: frontend/src/location-browse.tsx/css.

Production build, nine updated browser groups and three motion groups pass. Checks
now verify breadcrumb selections and absent notes; prior explanation assertions
were replaced to match the new requested UI. Desktop/mobile captures inspected.
Preview: http://127.0.0.1:5212/#locations. Evidence:
data/location-drilldown-2026-12-11/review.md. Not deployed; physical devices/Safari
untested. No backend/private data/mail/collection/commit/push.

## Location drill-down fades · December 11, 2026 (local only)

Area navigation now fades outgoing panel content for 140ms, then fades incoming
content in over 220ms. The warm surface stays visible. Latest rapid selection wins;
unmount/external selection cancels stale animations. Reduced motion and forced
colors switch instantly. Runtime change: frontend/src/location-browse.tsx only.
Preview remains http://127.0.0.1:5212/#locations. Production build and three motion
checks plus all nine existing browser groups pass (actual intermediate exit/entry opacity, reverse navigation, focus,
rapid selection, reduced motion and forced colors). See
data/location-drilldown-2026-12-11/motion-checks.json. Not deployed; physical devices
and Safari untested.

## Area-to-city location browsing · December 11, 2026 (local only)

Main location browser now starts with broader areas. Choosing one replaces the
umbrella chips with its available evidenced cities and All [area]; focus stays in
the panel. City/All [area] selections visit results. All areas clears location and
returns to the umbrella choices. NCR is displayed as Metro Manila, including its
recognized cities and records without a confirmed city. Counts deduplicate IDs
and remain independent of filters; unknown cities stay in the area total. Saved
regions supply other groups, with verified Cebu/Lapu-Lapu/Mandaue membership.
No title/organizer-based inference. Exact event Back and prior weekly work remain.

Runtime: frontend/src/location-browse.tsx/css and warm-discovery.tsx predicate.
Build and nine Chromium groups pass (five widths, counts/drill-down/reset, keyboard,
forced colors/doubled text, touch/event Back focus, empty/error recovery).
Preview: http://127.0.0.1:5212/#locations. Evidence/startup and limitations:
data/location-drilldown-2026-12-11/review.md. Physical devices/Safari untested;
not a complete national city gazetteer. No deployment/backend/private data/mail/
collection/real sign-in/commit/push. Earlier previews preserved.

## New today switch and stable pagination deployed · December 11, 2026

User approved publication. Live at https://communit-ph.tech: tappable New today
and New this week titles around a centered always-dark switch; inactive title is
gray. Today uses valid first_seen in Philippine Time across upcoming records,
independent of listing filters. Week remains default. Both carousels reserve
pagination gaps and stable target positions. Pointer interaction stops rotation.
Only weekly-home.tsx/css changed; main sources match production.

Fresh baseline reproduced19 assets. Eleven candidate groups,11-event touch check,
10 existing regressions,12 installer/recovery cases and four public viewport
journeys pass.18 public asset hashes, health/metadata and unchanged events except
generated_at verify. All231 source,90 frontend and11 protected hashes verify;
86 old assets retained. API52704/Caddy3676 and timers unchanged. Candidate5212
stopped; preview5211 retained. Physical devices/Safari untested. No backend restart,
private data/mail/collection/real sign-in/Vercel changes/commit/push.

Release20261211T025635Z (10:56:35 PHT). Backup:
/var/backups/communit/new-today-20261211T025635Z.
Evidence/guarded rollback: data/new-today-live-2026-12-11/review.md.
Never restore private databases or overwrite later releases. Supersedes local-only
status of the New today switch and pagination fix.

## New today switch and stable pagination · December 11, 2026 (local only)

User requested New today / New this week labels around a centered always-dark
switch. Both labels are tappable; inactive text is gray. New today uses valid
first_seen dates in Asia/Manila, independently of listing filters, preserving the
upcoming-event scope and existing week rules. Week remains the default. Empty,
loading and retry states remain usable; switching retains control focus. New and
closing pagination reserve ellipsis slots and use stable DOM positions so arrows
and number targets do not move. Pointer interaction stops automatic rotation.

Runtime changes: frontend/src/weekly-home.tsx and weekly-home.css only. Isolated
build and Chromium checks cover five widths, date boundaries, touch/keyboard,
error recovery, exact selected-view/event Back, forced colors and doubled text.
Preview: http://127.0.0.1:5211/ (saved public fixture, December11 PHT clock).
Evidence/startup: data/new-today-2026-12-11/review.md. Not deployed; no backend,
private data, real account/mail operation, collection, commit or push.
Physical devices/Safari untested.

## Desktop density and contextual mobile controls deployed · December 11, 2026

User approved publication. Live at https://communit-ph.tech: desktop widths from
1100px render at 90%; phone/tablet sizing stays unchanged. Phones through 600px
show a 48px up-arrow after scrolling down and a centered circular calendar only
in event listings. Calendar is below the arrow; date jumps, smooth return,
reduced motion, Escape/outside dismissal and exact Back remain. Next-month arrow
highlights when that month has matching events. Only main.tsx, listing-calendar.tsx
and new compact-scroll.css changed; main approved sources match production.

Fresh live export reproduced 19 baseline files. Five candidate and five public
viewport groups, 64 navigation/filter/calendar regressions and 16 installer/
recovery cases pass. Eight original tests were adapted locally for the
approved floating 48px controls and CSS zoom subpixel rounding; original tests
remain unchanged. Additional touch, forced-color, short-height, empty-filter and
icon-centering checks pass. All 18 public asset hashes, health/metadata and event
data excluding generated_at pass. All 231 source, 87 frontend and 11 protected
hashes verify; 83 prior assets retained. API52704/Caddy3676 and timers unchanged.
Temporary candidate5216 stopped; prototype5210 and prior previews retained.
Physical devices/Safari untested. No backend restart, private data, collection,
mail, real sign-in, Vercel change, commit or push.

Release 20261210T181611Z (December 11, 02:16 PHT). Backup:
/var/backups/communit/compact-scroll-20261210T181611Z.
Evidence/guarded rollback: data/compact-scroll-live-2026-12-11/review.md.
Never restore private databases or overwrite later releases. Supersedes local-only
status of desktop density and contextual mobile scroll controls.

## Location browser and stable weekly features deployed · December11,2026

User approved publication. Live at https://communit-ph.tech: rose/apricot location
tokens follow New this week and Registration closing soon. Weekly features use
all upcoming records independently of filters, retaining their date rules. Closing
panel persists with a truthful empty/loading/error state. Tokens include restricted
events' locations and NCR fallback; choosing a location filters and scrolls to
Upcoming events. Explicit audience-only events hide only in unfiltered listings;
filtered browsing/features retain access and eligibility labels. Reset and Back stay.

Fresh live export reproduced19 assets; seven runtime files changed (three new).
Four candidate and four public browser groups,65 applicable regressions and16
installer/recovery cases pass.11 obsolete hero-typing/hidden-mobile-link assertions
are documented with unchanged-baseline evidence.18 public asset hashes, health,
metadata and unchanged public events except generated_at pass. All230 source,84
frontend and11 protected hashes verify;80 prior assets retained. Main sources match
production. API52704/Caddy3676 and timers unchanged. Temporary5216/5217 stopped;
preview5209 and older previews retained. No backend restart/private data/mail/
collection/real sign-in/Vercel change/commit/push. Physical devices/Safari untested.

Release20261210T174638Z (December11,01:46PHT). Backup:
/var/backups/communit/location-browse-20261210T174638Z.
Evidence/guarded rollback: data/location-browse-live-2026-12-11/review.md.
Never restore private databases or overwrite later releases. Supersedes local-only
location/weekly refinements; current snapshot has18 default upcoming events.

## Stable weekly features and full location coverage · December11,2026

Latest user direction supersedes the earlier exclusion/position behavior: New this week and Registration closing soon use all upcoming events independent of listing filters (while retaining their original week/deadline criteria). Explicit audience restrictions hide events only from the unfiltered normal listing. Any active listing filter can reveal them. Weekly features and location tokens include those events; detail eligibility remains. Registration closing soon always renders, with an honest no-confirmed-deadlines placeholder if empty, and loading/error recovery. Location panel now follows both weekly sections.

Local preview: http://127.0.0.1:5209/#locations.19 default events; Cebu and Taguig restored to tokens. Three-width browser checks verify fixed weekly event IDs during search/location filtering, Cebu-only restricted result/detail/Back, reset19, order and overflow; no-deadline fixture verifies placeholder.13 audience-rule cases pass. Main94 source hashes unchanged; no deployment/backend/private data/mail/commit/push. Captures: .impeccable/review/location-browse/weekly-stable/. Evidence: data/location-browse-2026-12-11/refinement/weekly-stable.json.

## Local audience visibility prototype · December11,2026

Location preview5209 now excludes explicit audience-only events from discovery,
weekly notices and location counts. Public-ticket alternatives and unknown access
remain. Saved PUP-only and NU Cebu-only events hidden;19 upcoming remain.13 rule
cases plus browser reset/reload and six interaction groups pass. Prototype-only
public-audience.ts/build.py; no main/backend/deployment changes. Evidence:
data/location-browse-2026-12-11/refinement/review.md.

## Warm location prototype refinement · December11,2026 (local only)

User replaced blue with colors matching the weekly panels, moved location above
both notices, removed tagline/pin and requested balanced rows plus hover. Local
5209 now uses rose/apricot/cream with berry controls; tokens fill each row. A
650ms glint and2px text lift run on fine-pointer hover only, inside stable targets.
Touch/reduced/forced stay still. Filtering/NCR fallback/reset/Back remain.
Source/startup: `frontend/prototypes/location-browse/README.md`. Preview:
http://127.0.0.1:5209/#locations. Build, five viewport/hover groups and six existing
interaction/state groups pass; note contrast≥5.25:1. Evidence/finish verdict:
`data/location-browse-2026-12-11/refinement/review.md`.94 recursive main source
hashes unchanged. Saved public data only; no deployment/backend/private data/
collection/mail/real sign-in/commit/push. Physical devices/Safari untested.
Supersedes the blue panel and below-notices placement in the initial prototype.

## Location browsing prototype · December 11, 2026 (local only)

User requested location tokens below the weekly notices, confirmed single-city
selection with NCR/broad-region fallback, and the same section design with a
unique color. Isolated prototype5209 adds a blue/aqua rounded panel, upcoming
location counts, filtering and heading scroll/focus. All locations and Clear
filters reset appropriately; exact event Back retains selection/scroll/focus.
Uses existing verified city extraction, otherwise saved region; no geocoding or
inference from organizer/title. NCR is a broad-only bucket. Generic country and
online records remain in All locations. Counts are independent of other filters.

Source/startup: `frontend/prototypes/location-browse/README.md`. Preview:
http://127.0.0.1:5209/#locations. Saved December10 public JSON/clock/artwork;
synthetic accounts, writes rejected. Main src/dist and production unchanged.
Isolated build, four width groups and six interaction/state groups pass; contrast
≥5.26:1 for secondary copy.94 recursive main-source hashes unchanged. Evidence:
`data/location-browse-2026-12-11/review.md`. Independent finish review: ship for the local prototype. Physical devices/Safari/live feed untested. No backend,
private data, collection, mail, sign-in, deployment, commit or push. The earlier
audience-restriction discussion remains a proposal, not an implemented rule.

## Readable About event and tap collapse deployed · December 10, 2026

User approved publication. Live at https://communit-ph.tech: expanded long plain
descriptions now have source section headings, separated paragraphs and a68ch
reading measure. Tapping the expanded heading/text collapses it and recovers the
About heading below the masthead. Original wording/order, compact excerpt,
formatted emphasis/bullets, selection, keyboard controls and exact Back remain.
Only App.tsx, event-copy.tsx and event-reading.css changed.

Fresh live export reproduced19 assets. Build,31 candidate regressions, five
candidate and five public browser groups,12 installer/recovery cases and18 public
asset hashes pass. Two known delayed-image assertions remain excluded with prior
unchanged-baseline evidence. All227 source,81 frontend and11 protected hashes
verify;77 prior assets retained. Health/metadata and public event data unchanged
except generated_at. API/Caddy and timers unchanged. Candidate5216 stopped;
previews5207/5208 retained. Physical devices/Safari untested. No backend restart,
private data/mail/collection/real sign-in/Vercel/commit/push.

Release20261210T152917Z (23:29:17 PHT). Backup:
/var/backups/communit/about-readable-20261210T152917Z.
Evidence/guarded rollback: data/about-readable-live-2026-12-10/review.md.
Never restore private databases or overwrite later releases. Supersedes local-only
status of readable About text and tap-to-collapse.

## Readable About event text · December 10, 2026 (local only)

Long expanded plain descriptions now separate existing paragraphs and emphasize
short source section labels. Original wording/order, formatted bullets/emphasis,
compact excerpt and tap-to-collapse remain. 68ch measure, 18px paragraph gaps and
18px section headings; existing face/colors retained. Runtime: event-copy.tsx and
event-reading.css. Build,31 regressions and four responsive/expanded-text groups
pass. Two known delayed-image tests excluded with prior baseline evidence.
Preview: http://127.0.0.1:5208/?event=1f9e70098f7151f4bc2c5252.
Evidence/startup: data/about-readable-2026-12-10/review.md. Not deployed; earlier
previews preserved. No backend/private data/mail/collection/sign-in/commit/push.
Physical devices/Safari untested.

## Compact mobile UI and blue calendar deployed · December10,2026

User approved publication. Live at https://communit-ph.tech: compact44px mobile
filter dropdown rows with bounded scrolling; logo/search/Sign in in a64px header;
Events/Courses/Sources hidden through600px; no visible search placeholder;56px
blue-gradient calendar disclosure. Accessible labels, selection/reset, keyboard,
Back/focus and tablet/desktop behavior remain. Only five runtime files changed.

Fresh live export reproduced all19 assets.41 candidate regressions pass (39 initial,
two timing-sensitive tests passed after controlling their clock without weakening
assertions), five candidate and five public journeys pass, as do12 installer/
recovery cases and18 public asset hashes. One pre-existing390px debounce-geometry
assertion remains excluded with baseline evidence. All227 source,78 frontend and11
protected hashes verify;74 prior assets retained. Public health/metadata/events
unchanged except generated_at. API52704/Caddy3676 and timer/known collector states
unchanged. Main approved sources match production; temporary5216 stopped,5206 and
other previews retained. No backend restart/private data/mail/collection/real
sign-in/Vercel change/commit/push. Physical devices/Safari untested.

Release20261210T151600Z (23:16PHT). Backup:
/var/backups/communit/mobile-ui-20261210T151600Z.
Evidence/guarded rollback: data/mobile-ui-live-2026-12-10/review.md.
Never restore private databases or overwrite later releases. Supersedes local-only
status of compact dropdown, mobile navbar and blue-gradient calendar below.

## About event tap to collapse · December 10, 2026 (local only)

Expanded About heading/description taps now collapse the disclosure and recover
an offscreen heading below the masthead. See more receives focus; normal button,
text selection, nested actions, touch scrolling and history remain. Only runtime
App.tsx changed. Isolated build and four touch/layout groups (320/390/820/1440px)
pass. 31 existing regressions pass; two delayed-image assertions reproduce on
unchanged preview5206. Evidence: data/about-collapse-2026-12-10/review.md.
Preview: http://127.0.0.1:5207/?event=1f9e70098f7151f4bc2c5252.
Prior previews preserved; not deployed. Physical devices/Safari untested.
No backend/private data/mail/collection/sign-in/commit/push.

## Blue gradient mobile calendar · December10,2026 (local only)

User requested blue gradient. Mobile calendar disclosure now fades deep blue to
cobalt to brighter blue with light text/icons. Only two listing-tools.css rules
changed. Build and four rendered checks pass:320/390/820px, forced colors,
open/close and no overflow. Text contrast≥5.08:1; icon contrast≥3.60:1. Evidence:
data/mobile-navigation-2026-12-10/blue-gradient/. Preview5206 updated; not deployed.

## Compact mobile navbar and visible calendar · December10,2026 (local only)

User requested hiding Events/Courses/Sources on mobile while keeping Sign in,
search in the top row without placeholder text, and a more noticeable calendar.
Through600px the normal header is64px with logo/search/account; enlarged labels
wrap. Calendar has a56px cobalt icon/tint/outline disclosure. Mobile filters retain
the compact dropdown, with centered viewport-sized popovers. Accessible search
name, keyboard order and visible Back focus remain; desktop/tablet layouts retain
existing behavior. Hidden navigation decorations no longer cause phone overflow.

Build and41 Chromium regression tests pass, including320/390/600px, short landscape,
forced colors, doubled text, signed-in fixture, calendar/date jumps, filters and
exact event Back. Six layout captures have no horizontal overflow. One previously
reproduced390px debounced-search baseline assertion remains excluded/documented.
Preview: http://127.0.0.1:5206/#events; screenshot /mobile-navigation.png.
Evidence: data/mobile-navigation-2026-12-10/review.md. Main-source/local-build only;
no deployment/backend/private data/mail/collection/sign-in/commit/push. Physical
devices/Safari untested. Earlier previews preserved.

## Compact mobile dropdown · December10,2026 (local only)

User requested less screen coverage. Mobile-only listing-tools.css now tightens
spacing, limits the options to156px/28dvh and keeps count/Clear/Show results on one
wrapping footer row. Options/fields retain16px text and44px targets. At390×844,
expanded picker height is684→430px (37% shorter); closed368→270px. At320px the
expanded picker is430px. Dropdown flow, handlers and desktop CSS are unchanged.

Isolated build, six existing mobile browser tests and four visual/touch checks
pass, including short landscape, forced colors, doubled text, keyboard, scrolling
without selection, reset and exact event Back/focus. Physical devices/Safari
untested. Preview: http://127.0.0.1:5206/#events; image /mobile-dropdown.png.
Evidence: data/mobile-filters-2026-12-10/compact/review.md. Main-source/local-build
only; no deployment/backend/private data/collection/mail/sign-in/commit/push.
Supersedes the preceding dropdown dimensions; earlier previews preserved.

## Mobile dropdown redesign · December10,2026 (local only)

User clarified that the mobile dropdown itself should be improved. This supersedes
the earlier bottom-sheet/chip approach below. Interest and Attendance retain their
dropdown flow inside the navbar filter popover. Through600px each opens a compact
vertical list with48px rows, cobalt selected state/checkmarks and bounded scrolling.
Selection applies immediately and closes the list. Keyboard browsing/typeahead,
inner-before-outer Escape, outside dismissal and focus restoration are supported.
Desktop/tablet native selects, query/counts/Clear/Show results and exact Back remain.

Isolated build, six mobile browser tests and21 existing regressions pass. Four
captures/touch-swipe checks include forced colors and actual doubled text. Existing
390px search heading geometry failure remains reproduced in unchanged baseline.
Physical devices/Safari untested. Preview: http://127.0.0.1:5206/#events; screenshot:
http://127.0.0.1:5206/mobile-dropdown.png. Startup: frontend/prototypes/mobile-filters/README.md.
Evidence: data/mobile-filters-2026-12-10/dropdown/review.md. Main source/local build
only; no deployment/backend/private data/collection/mail/sign-in/commit/push.

## Mobile filter selection · December 10, 2026 (local only)

User supplied Android's full-screen Interest select and requested easier mobile
selection. Main listing-tools.tsx/css now use a bottom-aligned nonmodal popover
through600px with native radio chips for Interest and Attendance, selected checks,
16px text and44px targets. Choices scroll; Close/count/Clear/Show results remain
reachable. Immediate filtering, search composition, calendar and exact event Back
remain. Desktop/tablet keep native selects; desktop panel is pixel-identical.

Isolated production build,27 browser tests and seven visual/overflow scenarios
pass, including touch taps/swipe, keyboard, forced colors, doubled text, short
landscape and focus restoration. Text contrast≥5.49:1. One existing390px normal-
motion search heading assertion reproduces the same22.09375px shift in the unchanged
deployed baseline; see baseline-test.log. Physical devices/Safari remain untested.
Preview: http://127.0.0.1:5206/#events; comparison `?layout=before#events`.
Startup: `frontend/prototypes/mobile-filters/README.md`. Evidence:
`data/mobile-filters-2026-12-10/review.md`. Main source/local build only; no deployment,
backend/private data, collection, mail, sign-in, commit or push. Prior previews intact.

## Compact event detail footer deployed · December 10, 2026

User requested removal of the footer logo and email reminder on event details,
then approved shipping. Reading routes now omit the footer identity/tagline and
email invitation, leaving a compact lilac utility footer with listing check,
Contact, copyright and timezone. Header logo, homepage footer and in-content
email invitation remain unchanged. Only warm-discovery.tsx/footer-community.css
changed; main source matches the deployed release.

Fresh live baseline reproduced19 assets. Candidate build, five candidate and
five public Chromium groups,12 installer/recovery cases and18 public asset hashes
pass. Covers320/390/1350px, forced colors, doubled text,44px Contact and exact
Contact/event Back focus/scroll. All227 source,75 frontend and11 protected hashes
verify;71 prior assets retained. Health/metadata/events and service/timer states
unchanged. Physical devices/Safari untested. Candidate5216 stopped; older previews
preserved. No backend restart/private data/collection/mail/sign-in/Vercel/commit/push.

Release20261210T141018Z (22:10:18PHT). Backup:
`/var/backups/communit/event-footer-20261210T141018Z`.
Evidence/guarded rollback: `data/event-footer-live-2026-12-10/review.md`.
Never restore private databases or overwrite later releases. Supersedes the
full community footer on event details only.

## Lilac digest and confirmation emails deployed · December 10, 2026

User approved publication. Both email templates now use the approved lilac/mint
frame, pale inset, plum text and readable links on the existing Azure app.
Confirmation has an outlined purple action; weekly digest includes HTML alongside
its original plain text. Only backend/account_email_templates.py and account_mail.py
were installed. Selection/order/caps, saved markers, optional learning, consent,
tokens, expiry, transport and delivery controls remain unchanged.

Fresh live baseline matched the approved preview's baseline. Retained75 Python
checks and23 browser scenarios;12 disposable installer/recovery cases passed.
Staged and installed sandbox probes each passed confirmation plus three digest
variants with identical plain text/headers and matching action links. Network was
disabled; preflight read metadata/SQLite header only, with no live SQLite connection.
All227 source hashes,72 frontend hashes and11 protected hashes verify. Public
health/homepage/logo returned200 with unchanged bodies. API52704/Caddy3676 and
collector/health states are unchanged. Mail timer was briefly paused then restored
active/enabled; no manual outbox pass or test email. Actual inbox rendering untested.

Release20261210T134104Z (21:41:04PHT). Source-only backup:
`/var/backups/communit/lilac-email-20261210T134104Z/`.
Evidence/recovery: `data/lilac-email-live-2026-12-10/review.md`.
Never restore private databases or overwrite later source releases for this change.
Local preview5218 and all other previews remain. No frontend deployment, web
restart, real account mutation, collection, Vercel change, Git commit or push.
This supersedes the lilac emails' local-only status below.

## Lilac digest and confirmation emails · December 10, 2026 (local only)

User supplied the lilac/mint signup email illustration and requested that treatment
for the weekly digest and confirmation. Both now share a600px lilac/mint frame,
pale white inset, original optional logo, plum type and readable links. Confirmation
uses an outlined purple action; digest has dated event rows, saved markers and the
optional learning section. Plain text, subjects, selection/order/caps, consent,
tokens, expiry, worker transport/schedule and send controls remain unchanged.
Only runtime account_email_templates.py and three account_mail.py lines changed.

All75 isolated account/mail tests, five exact baseline plain-text/header comparisons
and23 Chromium scenarios pass. Includes320/390/900px, section variants, long titles,
doubled text, blocked images, stripped head CSS and forced colors. Links≥44px,
no overflow/external requests/writes; conservative text contrast≥5.38:1. Independent
finish review: ship locally. Actual inbox clients/physical devices remain untested.
Detector purple/palette findings reflect the requested existing account palette;
no ignore entries or global design-system changes were made.

Preview http://127.0.0.1:5218/ remains running with discarded in-memory fixtures and
inert local actions. Startup: `data/lilac-email-2026-12-10/serve.py` after `preview.py`;
evidence/review in the same directory. Capture set: `.impeccable/review/lilac-email/`.
No deployment, live/private data operation, real email, collection, service restart,
Git commit or push. The December9 live confirmation design remains unchanged;
this local HTML digest does not establish a live release.

## Email-first account welcome deployed · December 10, 2026

User approved publication. Live at https://communit-ph.tech/?view=account: compact
email-first signup, soft lilac-white invitation, two-tone headline, larger Google
action and lilac/mint illustrative email preview. Native checkbox previews the
learning section without saving/sending. Back reads “Back”; normal sign-in,
truthful capability copy and signed-in settings remain. Desktop1350×610 fits;
phones/expanded content scroll naturally. Production currently reports email
delivery available; the page uses that capability, not the preview fixture.

Fresh live baseline reproduced19 build assets. Only accounts.tsx/accounts.css
changed. All18 account/navigation regressions,10 candidate layout/interaction
groups, six pixel-identical approved/settings comparisons,12 installer/recovery
cases and three public browser journeys pass. Public Back scroll delta0;
18 public asset hashes, health/metadata and unchanged event data pass. All227
source,72 frontend and11 protected hashes verify;68 prior assets retained.
All181 captured local source/build/prototype hashes unchanged. API52704/Caddy3676
and timer/known collector state unchanged. Candidate5216 stopped; preview5205
and earlier previews retained. No backend restart, private data, collection,
mail, real sign-in, Vercel change, commit or push. Physical devices/Safari and
actual authenticated delivery remain untested.

Release20261210T132859Z (21:28:59PHT). Backup:
`/var/backups/communit/account-welcome-20261210T132859Z`.
Evidence/guarded rollback: `data/account-welcome-live-2026-12-10/review.md`.
Never restore private databases. Supersedes signed-out welcome local-only status.

## Warmer account invitation · December 10, 2026 (local only)

User approved the right email preview and requested a more inviting left side.
The invitation now has a soft lilac-white surface, a two-tone headline, larger
Google action, warmer lead and compact icon-led delivery/privacy notes. The
right preview is pixel-identical at1350×610. Default desktop still fits610px;
phones and expanded content scroll naturally. Back and signed-in settings remain.
Production build,18 account/navigation regressions and final six-width,
keyboard/toggle, capability, forced-color and doubled-text checks pass. Preview:
http://127.0.0.1:5205/?view=account&preview_account=guest (detached server healthy).
Evidence: `data/account-welcome-2026-12-10/invitation-polish/review.md`.
Main-source/local-build only; no deployment, backend/private data, real sign-in,
mail, collection, commit or push. Physical devices/Safari remain untested.

## Email-first account welcome · December 10, 2026 (local only)

User made email updates the primary signup reason. accounts.tsx/css now lead
with “Community, in your inbox.” and a lilac/mint illustrative email preview.
A native checkbox previews the optional learning section; nothing is saved/sent.
Contributor credit is a small secondary note; the nickname demo is removed.
Actual delivery availability, privacy, Google action, signed-in settings and
Back/focus remain. Default1350×610 still fits; expanded content scrolls naturally.
Build,18 account/navigation regressions, six widths, preview toggle/isolation,
keyboard/reload, capability states, forced colors, doubled text and touch Back
pass. Evidence: `data/account-welcome-2026-12-10/email-focus/review.md`.
Detached preview5205 remains available. Main-source/local-build only; no live,
backend, private data, real sign-in/mail, collection, commit/push changes.
Physical devices/Safari untested. Supersedes the nickname preview below.

## Compact, interactive account welcome · December 10, 2026 (local only)

User requested a shorter, more inviting signed-out account page and “Back,” then
asked to consult sources first. Luma/Meetup signup references informed a compact
lilac/mint invitation beside a live contributor-name preview. Preview text stays
in component memory; no saving or request. Privacy and capability-driven email
copy remain. Existing Back handler and signed-in layout are preserved; session
arrival retains heading focus without overriding a focused control.

Only runtime accounts.tsx/css changed. Preview:
http://127.0.0.1:5205/?view=account&preview_account=guest (`&layout=before` compares).
At1350×610 the default page fits without scrolling (815→610px);390px is113px
shorter. Build,18 account/navigation regressions, seven widths, forced colors,
doubled text, touch Back/focus and preview isolation checks pass. Signed-in
geometry matches production. Contrast≥5.80:1. Evidence:
`data/account-welcome-2026-12-10/review.md`; startup:
`frontend/prototypes/account-welcome/README.md`. Main source only; live/dist and
prior previews preserved. No deployment, backend/private data, real sign-in,
mail, collection, commit or push. Physical devices/Safari remain untested.

## Consistent mobile listing deployed · December 10, 2026

User approved the final mobile cards and requested publication. Live at
https://communit-ph.tech: all text stays right of80px artwork, posters center
vertically, and untagged cards put the arrow beside location without an empty
bottom row. Compact natural heights, full copy, exact Back/focus and calendar
clearance remain. Desktop styles and other live features are preserved.

Fresh live export reproduced all19 build assets. Only explore-board.tsx and
listing-card-glass.css changed. All10 candidate groups match the approved preview;
two touch-emulation,12 installer/recovery and four public browser groups pass.
All18 public asset hashes, health/metadata and unchanged public events except
generated_at pass. All227 source,69 frontend and11 protected hashes verify;
65 older assets retained. Main sources match production. API52704/Caddy3676 and
timer/known collector states unchanged. Temporary5216 stopped; preview5204 retained.

Release20261210T123654Z (20:36:54PHT). Backup:
`/var/backups/communit/mobile-listing-20261210T123654Z`.
Evidence/guarded rollback: `data/mobile-listing-live-2026-12-10/review.md`.
Never restore private databases. No backend restart, private data, collection,
mail, real sign-in, Vercel change, commit or push. Physical devices/Safari untested.
This supersedes the mobile listing's local-only status below.

## Centered mobile posters and compact untagged cards · December 10, 2026 (local)

User requested vertically centered images and removal of empty card bottoms.
Only the mobile CSS in `frontend/src/listing-card-glass.css` changed: posters
center beside the complete text column, and cards without a topic place the arrow
beside location instead of reserving an empty topic row. The supplied n8n card is
23.39px shorter at390px. All text stays right; desktop CSS is unchanged.
Preview5204 rebuilt. Build and12 Chromium layout/touch groups pass. Evidence/captures: `data/mobile-listing-2026-12-10/centered/`.
No deployment; physical devices/Safari untested. Existing previews preserved.

## Mobile cards: all text beside the poster · December 10, 2026 (local only)

User rejected the first mobile spacing pass and requested every text field on the
right of the image. The phone card now uses80px artwork beside one natural-flow
text column: time/title, organizer, location, topic. Padding/gap are12px; titles17px,
organizer13px, location12px and topic11px. A32px arrow sits in the text column's
bottom row; the full card remains the existing large link target. Heights follow
content. This supersedes the full-width metadata rows in the previous pass.

Only the mobile block in `frontend/src/listing-card-glass.css` changed this pass.
Preview5204 is rebuilt. Production build,10 Chromium layout/navigation groups and
two normal-motion touch-emulation groups pass, including all text staying right,
320–1440px, doubled text, forced colors, missing fields, poster/arrow taps, exact
Back and calendar clearance. Desktop CSS is byte-identical to the previous pass.
Evidence: `data/mobile-listing-2026-12-10/right-column/`. Physical devices/Safari
untested. Main source/local build only; not deployed. Prior previews preserved.

## Consistent mobile event listing · December 10, 2026 (local source only)

User supplied phone screenshots with uneven card title/metadata spacing. Main
`explore-board.tsx` now groups time/title; `listing-card-glass.css` gives phones
80px posters,18px full titles,16px padding, full-width organizer/location and a
separate topic/44px arrow row. Natural card heights and existing facts/actions,
glass/palettes, calendar and exact Back remain. Desktop geometry unchanged.

Preview: http://127.0.0.1:5204/#events; comparison `?layout=before#events`.
Startup: `frontend/prototypes/mobile-listing/README.md`. Isolated production build,
10 Chromium scenario groups, four desktop geometry comparisons and two normal-
motion touch-emulation groups pass. Includes320–1440px, forced colors, doubled
text, long/missing fields, poster/arrow taps, Back/focus and calendar clearance.
Evidence: `data/mobile-listing-2026-12-10/review.md`. Physical devices/Safari untested.
Main source changed; live/main dist and prior previews preserved. Fixture-only
server5204. No deployment, backend/private data/mail/collection/commit/push.

## Community footer with lilac email panel deployed · December 10, 2026

User approved the footer and requested the lilac email treatment first. Live at
https://communit-ph.tech: large original identity, warm/lilac surface, lilac/mint
email panel with white44% glass inset and outlined purple action. Freshness,
Contact, existing Privacy visibility, account states and exact Back remain.
Phones/doubled text reflow; event backgrounds cannot override footer contrast.

Fresh live baseline reproduced19 assets exactly. Initial manifest guard stopped
before site mutation because the account CSS had just been deployed; rebuilt on
that new baseline and preserved it byte-for-byte. Four runtime files changed.
All17 candidate,3 doubled-text,3 event-background,16 installer/recovery and3 public
browser groups pass. All18 public asset hashes, health/metadata and unchanged
public events (except generated_at) pass. All227 source,66 frontend and11 protected
hashes verify;62 old assets retained. Main four source files match production.

Release `20261210T114836Z` (19:48PHT). Backup:
`/var/backups/communit/footer-community-20261210T114836Z`.
Evidence/guarded rollback: `data/footer-community-live-2026-12-10/review.md`.
Never restore private databases. API52704/Caddy3676 and timer/collector states
unchanged. Candidate5216 stopped; preview5203 and others preserved. No backend
restart, private data, collection, email, real sign-in, Vercel change, commit or
push. Physical devices/actual delivery untested. Supersedes footer local-only
status below; canonical footer design documentation now reflects approval.

## Compact account layout and colors deployed · December 10, 2026

User authorized publication at https://communit-ph.tech. Compact account layout
now uses a shared title/identity row, side-by-side contributor/email settings,
and shorter data/deletion row. Email preferences has lilac/mint gradients, white
glass and plum controls; Sign out is a red outlined44px button; account data has
faint blue. Regular owner view fits1366×768 and1153×760; phones/expanded states
scroll naturally. All copy, handlers, normal sign-in and exact Back remain.

Fresh live export reproduced all19 baseline assets. Only accounts.css changed;
preview labels/clock/synthetic accounts stay local. All16 candidate checks, four
approved-design comparisons,12 installer/recovery cases, three public journeys
and three live-asset synthetic account checks pass. All18 public asset hashes,
metadata/health and events excluding generated_at pass. All226 source,63 frontend
and11 protected hashes verify;59 prior assets retained. API52704/Caddy3676 and
timer/known collector state unchanged. Main account CSS matches production.

Release20261210T114531Z (19:45:31 PHT). Backup:
`/var/backups/communit/account-compact-20261210T114531Z`.
Evidence/guarded rollback: `data/account-compact-live-2026-12-10/review.md`.
Never restore private databases. Candidate5217 stopped; previews5202/5203 and
unrelated work preserved. Concurrent footer work was excluded from this release;
preinstall live state matched the baseline. No backend restart/private data,
collection/mail/real sign-in/Vercel change/Git commit/push. Actual delivery and
physical devices remain untested. Supersedes account layout/colors local-only status.

## Lilac glass community footer · December 10, 2026 (local only)

User requested references and a stronger footer prototype. Preview5203 extends
latest saved event-depth release: larger existing CommunIT identity, lilac/warm
surface, white-glass account-aware email invitation and solid plum action. Check
date/disclaimer, Contact, existing Privacy visibility and exact account/contact
Back remain. Stacks at760px; actual doubled text reflows. Event pages keep the
footer’s own readable gradient over poster colors; forced colors uses Canvas.

References: Luma closing invitation and Coterie brand/email hierarchy. Preview:
http://127.0.0.1:5203/?preview=footer#footer; compare with `&footer=before`.
Source/startup: `frontend/prototypes/footer-community/README.md`. Build,17 browser
scenario groups,3 doubled-text cases and3 event-background cases pass; conservative
body contrast≥5.78:1. Final independent review: ship locally. Evidence:
`data/footer-community-2026-12-10/review.md`. Main/source/dist/release hashes unchanged;
unrelated account-compact CSS changed concurrently and was preserved. Earlier
previews untouched. Fixture-only loopback server; no backend, private data, real
sign-in, mail, collection, deployment, Git commit or push. DESIGN.md unchanged.

## Account panel colors · December 10, 2026 (local only)

Preview5202 now gives Email preferences the requested lilac/mint gradient, white
44% glass inset and plum/purple controls. Sign out is a red outlined44px button;
owner access stays separate. Your account data has a faint blue#eef5fc surface.
Original copy, handlers and compact desktop fit remain. Opaque/forced-color
fallbacks retained. All16 layout and four color/fallback groups pass; conservative
rendered body contrast≥4.62:1. All95 protected source/build hashes unchanged.
Preview/source: `frontend/prototypes/account-compact/README.md`. Evidence:
`data/account-compact-2026-12-10/color-treatment/` and review.md. Main/live and
other previews unchanged; no backend/private data/mail/deployment/commit/push.

## Compact account page · December 10, 2026 (local only)

User requested less account-page scrolling. Preview5202 uses the saved latest
release with a CSS-only overlay: title/identity share a row, Contributor name and
Email preferences sit side by side, and account data/deletion form a short lower
row. All original copy and controls remain. Default owner state fits1366×768 and
1153×760 including footer. Below800px it stacks; enlarged/expanded states scroll
naturally. No fixed content heights, hidden sections or internal scrollbars.

Preview: http://127.0.0.1:5202/?view=account&preview_account=owner
Compare with layout=before. Source/startup: `frontend/prototypes/account-compact/README.md`.
Saved public fixtures/synthetic accounts; all server writes/sign-in/mail rejected.
All16 Chromium groups pass, including exact event Back/focus, content parity,
44px targets, phones, forced colors, long identity and doubled text. A heading
wrap correction handles enlarged text. Evidence: `data/account-compact-2026-12-10/review.md`.
All95 captured main-source/saved-build hashes unchanged. Primary visual review;
independent reviewer tools unavailable. Main/live and earlier previews preserved.
No deployment, backend/private data, collection, mail, Git commit or push.

## Event poster depth, lilac glass and recommendations deployed · December 10, 2026

User authorized the approved prototype at https://communit-ph.tech. Event posters
now tilt under the mouse with soft depth shadows/reflection inside a stable wrapper.
Touch/reduced/forced stay flat. Email notice has lilac-led gradients and white glass;
related events have real thumbnails, dates and responsive cards. Existing facts,
account states, registration and exact recommendation/account Back remain intact.

Built from a fresh live export with all19 original assets reproduced exactly.
Only five runtime files changed: App.tsx, accounts.tsx, main.tsx, plus depth.css and
poster-depth.tsx. Prototype clock/account restrictions/labels are excluded; normal
sign-in and static-snapshot guards preserved. Calendar reminder stays local.
All14 candidate browser groups,16 installer/recovery cases and three public journeys
pass. Prior exact-design contrast≥6.77:1 and independent motion review retained.
All18 public asset hashes, health/metadata and unchanged event data except generated_at
pass. All226 source,60 frontend and11 protected hashes verify;56 old assets retained.
Main five source files match production; unrelated work and preview5201 preserved.

Release `20261210T111003Z` (19:10 PHT). Backup:
`/var/backups/communit/event-depth-20261210T111003Z`.
Evidence/guarded rollback: `data/event-depth-live-2026-12-10/review.md`.
Never restore private databases. API52704/Caddy3676 and timer/known collector states
unchanged. Temporary5216 stopped. No backend restart, private data, collection, mail,
real sign-in, Vercel change, Git commit or push. Physical devices/actual delivery
remain untested. This supersedes these three features' local-only status below.

## Event poster depth, lilac glass and recommendations · December 10, 2026 (local only)

User requested prototype first. A separate copy of the latest weekly-colors release
adds bounded pointer tilt to the event poster, stronger soft shadows and a restrained
reflection. The outer hit area/layout stays still; touch/reduced/forced remain flat.
Scroll/blur/preferences/resize/unmount reset motion. No animation loop or dependency.
Email notice uses a lilac-led gradient and white glass with existing copy/account
visibility. Related events gain real thumbnails, clearer dates and complete titles,
three columns on wide screens and stacked rows below 1100px. Existing Back preserved.

Preview: http://127.0.0.1:5201/?event=1f9e70098f7151f4bc2c5252&preview_account=pending
Real poster: same URL with event=64271d19bd21d4ea0ad81412. Add depth=before to compare.
Synthetic accounts, saved Dec10 clock/public fixtures; all writes/sign-in/mail disabled.
Source/startup: `frontend/prototypes/event-depth/README.md`. Build, 14 Chromium groups,
four artwork/reset groups and notice contrast above6.77:1 pass. Independent motion
review: ship local prototype. Pointer capture samples geometry, not physical smoothness.
Forced-color image-decode harness correction documented; no app fix needed.
Evidence: `data/event-depth-2026-12-10/review.md`. All226 protected source/release hashes
unchanged. Main/live and earlier previews preserved; server5201 remains running.
No deployment, backend/private-data operation, collection, email, commit or push.

## Weekly gradient and glass cards deployed · December 10, 2026

User authorized the new weekly designs at https://communit-ph.tech. New this week
uses mint/lime/butter with lilac; Registration closing soon uses peach/coral/gold
with lilac and rust deadline text. Both have readable white glass event rows,
12px backdrop blur and opaque/forced-color fallbacks. Existing sliders, hover
motion and the just-deployed polished listing remain intact. Calendar reminder
stays local. Only `frontend/src/weekly-home.css` changed; main local CSS now matches.

Fresh live export reproduced all 19 baseline assets exactly. Six candidate and
three public browser groups, 12 installer/recovery cases, 18 public asset hashes,
health/metadata and unchanged events (except generated_at) pass. All 224 source,
57 installed frontend and 11 protected hashes verify; 53 old assets retained.
Exact approved overlay retains prior measured contrast evidence of at least 6.13:1.

Release `20261210T104633Z` (18:46 PHT). Backup:
`/var/backups/communit/weekly-colors-20261210T104633Z`.
Evidence and guarded rollback: `data/weekly-colors-live-2026-12-10/review.md`.
Never restore private databases. API 52704/Caddy 3676 and timers/known collector
state unchanged. Candidate 5216 stopped; previews 5199/5200 and earlier preserved.
No backend restart, private data, collection, mail, sign-in, Vercel change, Git
commit or push. Physical devices and authenticated delivery remain untested.
This supersedes the approved weekly gradient/glass palette's local-only status.

## Polished glass event listing deployed · December 10, 2026

User authorized publication to https://communit-ph.tech. Approved listing uses
one continuous white glass face, evenly inset184px desktop posters,22px titles,
centered arrows and soft shadows. Phones keep full-width organizer/location.
Existing gray, tilt/reset timing and quiet/forced-color handling remain; no bevel.
Runtime poster sampling replaces fixture-ID colors, using the existing bounded
cache near the viewport and a readable blue fallback when sampling is denied.

Fresh live export reproduced all19 baseline build files exactly. Only four runtime
files changed (two additions); other live features and unrelated prototypes stay
as they were. Eight candidate browser groups,4096 color-contrast samples,16
installer/recovery cases and three public journeys pass. All18 public asset hashes,
health, metadata and event-data equality (except generated_at) pass. All224 source,
54 installed frontend and11 protected hashes verify;50 prior assets retained.
Main four local source files match production; unrelated dirty work preserved.

Release20261210T103606Z (18:36 PHT). Backup:
`/var/backups/communit/listing-glass-20261210T103606Z`.
Evidence/guarded rollback: `data/listing-glass-live-2026-12-10/review.md`.
Never restore private databases. API52704/Caddy3676 and timer/collector states
unchanged. Candidate5216 stopped; prototype5200 and earlier previews preserved.
No backend restart, private data, collection, mail, sign-in, Vercel change, commit
or push. Physical-device motion and authenticated delivery remain untested.
This supersedes the listing design's local-only status below.

## Event listing alignment polish · December 10, 2026 (local only)

User liked the direction but called the offset treatment janky. Preview5200 now
uses a continuous glass face with evenly inset184px desktop posters,22px titles,
centered arrows and softer visible image shadows. Poster depth reduced to12px;
existing tilt input/timing remain. Phones use16px padding and full-width metadata.
Poster-derived palettes and gray background retained. Five Chromium groups pass
desktop/tablet/phones/reduced motion, hit targets, exact Back/focus and no overflow.
Preview: http://127.0.0.1:5200/#events. Current evidence:
`data/event-listing-glass-2026-12-10/alignment-polish/review.md`.
Supersedes overlapping artwork below. Main/live and other previews unchanged;
no backend, private data, mail, collection, deployment, commit or push.

## Poster-led event listing · December 10, 2026 (local only)

User asked to pick and implement the strongest reference direction. Preview5200
combines Apple Invites color atmosphere with DICE poster emphasis:196px desktop
artwork overlaps white glass,24px titles, stronger time/topic treatments and the
existing arrow at right. Phones span organizer/location beneath poster/title.
Twenty-three cached public posters supply static CSS palette rules; unmatched
events use blue. These are fixture rules, not production runtime sampling.
Existing gray, strong poster shadows and tilt remain; no ribbing or bevel.

Preview: http://127.0.0.1:5200/#events. Source/startup:
`frontend/prototypes/event-listing-glass/README.md`. Six Chromium groups pass:
desktop/tablet/phones/quiet/forced colors, poster/arrow hit targets, keyboard
navigation and exact Back/focus. Final secondary text contrast is at least4.65:1
against even the darkest sampled tint. Evidence:
`data/event-listing-glass-2026-12-10/poster-glass/review.md`.
Main/live and prior previews unchanged. No backend, private data, mail, collection,
deployment, commit or push. This supersedes the previous white-only material.

## Brighter white glass listing · December 10, 2026 (local only)

Preview5200 now has prominent white reflections over translucent frosted faces,
18px backdrop blur and soft downward card shadows. Existing #dfe1df page gray,
strong poster shadows and tilt remain. No ribbing, bevel or rear plate. Opaque
fallback #f3f4f3; existing forced colors retained. Desktop1440px and touch390px
checks/captures pass, including poster links, tilt/quiet state and no overflow.
Preview: http://127.0.0.1:5200/#events. Evidence:
`data/event-listing-glass-2026-12-10/white-glass/review.md`.
Supersedes the opaque gray-backed material below. Main/live and other previews
unchanged; no backend, private data, mail, collection, deployment, commit or push.

## Smooth gray event listing refinement · December 10, 2026 (local only)

User removed the fluting and bevel from preview5200. Listing cards now have a
smooth white-to-existing-gray (#dfe1df) gradient, with no rear plate, border or
inset edge. Page gray remains unchanged. Stronger offset soft poster shadows
retain the raised-artwork effect and existing tilt. Four Chromium groups pass
for desktop,390px/320px phones and reduced motion, including poster link targets,
overflow and tilt state. Desktop/phone captures visually reviewed.
Preview: http://127.0.0.1:5200/#events. Source/startup:
`frontend/prototypes/event-listing-glass/README.md`. Current evidence:
`data/event-listing-glass-2026-12-10/smooth-gray/review.md`.
This supersedes the fluted/beveled material below. Main/live and other previews
unchanged; no backend, private data, mail, collection, deployment, commit or push.

## 3D glass event listing · December 10, 2026 (local only)

Preview5200 adapts the user's Spline screenshot into pale fluted glass listing
cards with a shallow bevel and raised original posters. TikTok video access was
blocked. CSS uses the existing pointer tilt and highlight variable; stationary
hit targets, reveal, reset, full-card links and Back remain. Dark text stays sharp.
Touch/reduced motion retain static depth; opaque and forced-color fallbacks remain.
Weekly gradients come from frozen5199; later unrelated prototype changes are not
merged. Main/live and earlier previews remain unchanged.

Preview: http://127.0.0.1:5200/#events; comparison: `?listing=before#events`.
Source/startup: `frontend/prototypes/event-listing-glass/README.md`.
Six Chromium modes covered layout/navigation/quiet states. Baseline view-transition
timing explained initial hit-test failures; a1px320px Back assertion passed its
focused recheck. First-card contrast is at least5.60:1 across four widths. Actual
pointer entry/exit and reduced-motion recaptures received independent review:
ship the local prototype. Initial CLI captures did not trigger pointer tilt and
are not used as motion proof. All149 protected source/build hashes unchanged.
Evidence: `data/event-listing-glass-2026-12-10/review.md`.
Detached fixture-only server5200; no backend, private data, mail, collection,
deployment, Git commit or push. Physical-device smoothness remains untested.

## Luminous weekly cards with glass rows · December 10, 2026 (local only)

Preview5199 adapts the user's luminous lime/lilac reference: mint/lime/butter
for New this week, warmer peach/coral/gold for Registration closing soon, with
a shared lilac corner and white inset edge. Each event row has translucent white
glass, background-only blur and solid dark text. Opaque reduced-transparency/
unsupported-blur fallbacks and system forced colors remain. Earlier flat colors
are at `palette=flat`; original colors at `palette=before`.

Preview: http://127.0.0.1:5199/?preview=cards. Source/startup:
`frontend/prototypes/weekly-card-colors/README.md`. Five Chromium groups pass;
rendered gradient text contrast is at least6.13:1 across four widths. All144 main,
local/copied/saved build hashes unchanged. Evidence:
`data/weekly-card-colors-2026-12-10/gradient-glass/review.md`.
Only detached preview5199 restarted; main/live and other previews preserved.
No backend, private-data changes, collection, email, deployment, commit or push.

## Separate lilac calendar email reminder · December 10, 2026 (local only)

The user moved the reminder out of the calendar. Preview5198 now puts the same
quiet lilac note in a separate panel below it, matching its painted width with a
12px gap. It remains visible when the phone calendar is collapsed. The reminder
keeps its natural height; small/short expanded calendars scroll within the shared
rail budget with the calendar toggle reachable. The rail measurement includes
both panels for date jumps. Copy, account-state behavior and exact Back remain.

Preview: http://127.0.0.1:5198/#events. Source/startup:
`frontend/prototypes/calendar-email-reminder/README.md`. The original nested version
is superseded; original evidence is retained. Current evidence:
`data/calendar-email-reminder-2026-12-10/separate-review.md`.
Build and 22 Chromium groups pass across final/corrected runs, plus a normal-
motion date-jump repeat. Independent review of thirteen captures/source: ship the
local prototype. All 237 protected source/build hashes remain unchanged.
Main/live and earlier previews are preserved. No private data, backend restart,
collection, real sign-in, email, deployment, Git commit or push. Physical devices
and real email delivery remain untested.

## Weekly homepage and short opening deployed · December 10, 2026

User authorized publication to https://communit-ph.tech. The full hero now reads
“What’s on in Philippine tech.”, followed by blue New this week and lilac verified
Registration closing soon sliders, external numbered controls, hover shake and
paper-white glow, then the normal listing/calendar. Event rows open details;
Back preserves exact slide/focus/scroll. The sidebar freshness board is replaced.

The first-session opening reveals Find your next community, swaps ity → IT with
commun stationary, and transfers the compact identity into the navbar. Nominal
2.3s when ready; quiet modes, bounded loading and existing session markers remain.
Production uses real time/live events and evidence-based eligibility labels; all
preview clocks, banners/account guards stay local. The newer lilac event invitation
and current account/contact behavior are preserved.

Fresh live baseline reproduced19 build files exactly; only eight runtime files
changed (two added). All47 candidate browser groups, three public journeys,
16 installer/recovery cases and18 public asset hashes passed. Health, metadata and
event-data equality (except generated_at) pass. All222 source,51 installed frontend
and11 protected hashes verify;47 old non-index assets retained. API52704/Caddy3676
and timers/known collector state unchanged. Main eight source files match release.

Release stamp20261210T084924Z (16:49 PHT). Backup: `/var/backups/communit/weekly-home-20261210T084924Z`.
Evidence and guarded rollback: `data/weekly-home-live-2026-12-10/review.md`.
Never restore private databases. Temporary5214/5215 stopped; preview5197 and other
previews preserved. No backend restart, private data, collection, email, real
sign-in, Vercel update, Git commit or push. This supersedes weekly-home local-only
status; physical-device motion and authenticated delivery remain untested.

## Lilac email invitation deployed · December 10, 2026

User selected Lilac and authorized the live update at https://communit-ph.tech.
The event invitation now has fixed opaque lilac #e1d7ff, plum text/outlined action,
16px corners and 20px padding (16px phones), independent of poster-derived page
backgrounds. System forced colors, copy, subscription visibility, disclosure,
account Back, primary registration and footer/listing styles are preserved.
Prototype color controls remain local on 5196.

Built from a fresh live export; original 19-file build reproduced exactly. Only
`frontend/src/event-updates-invitation.css` changed. Nine layout, 16 account, 15 exact
prototype comparison and three candidate journey groups passed; 12 disposable
installer/recovery cases, three public journeys and 18 public asset hashes passed.
Health/metadata/event-data checks pass. All 220 source, 48 installed frontend and 11
protected hashes verify; 44 older non-index assets remain. API 43616/Caddy 3676 and
all timer/known collector states are unchanged. No real sign-in or email tested.

The first install guard caught a filename mismatch before site-file mutation;
corrected and retested, with fresh live state matching the original baseline.
Release stamp: 20261210T055520Z (13:55 PHT). Backup: `/var/backups/communit/lilac-invitation-20261210T055520Z/`.
Evidence/guarded source-index rollback:
`data/lilac-invitation-live-2026-12-10/review.md`. Never restore private databases.
Main CSS now matches release; previews 5195/5196 and unrelated work preserved.
Candidate 5213 stopped. No backend restart, private-store operation, collection,
mail, Vercel change, Git commit or push. This supersedes the lilac option's local-only status.

## Selectable email invitation colors · December 10, 2026 (local only)

Preview5196 now has a bottom-left Prototype colors picker: Pink, Peach, Butter,
Lilac, Sky and Original. Native named radios change the invitation immediately;
View preview closes the picker and reveals it. An event selector compares three
saved public posters with their real sampled backgrounds. Opaque invitation colors
stay fixed inside the cream About paper, independent of those image palettes.
Choice survives event navigation, account Back and reload. Original restores all
invitation styling, including padding; Escape closes only the picker.

Preview: http://127.0.0.1:5196/?event=64271d19bd21d4ea0ad81412&email_preview=invitation
Source/startup: `frontend/prototypes/email-heads-up-pink/README.md`. All nine prior
checks and 39 color/picker scenario groups pass; body/action contrast is at least
5.65:1. Evidence: `data/email-heads-up-pink-2026-12-10/option-checks.json` and review.
Main source and saved build still match all 89 protected hashes. Main/live and
preview5195 remain unchanged; no backend, account write, mail, collection,
deployment, Git commit or push. Only the fixture preview5196 server was restarted.

## Pink email heads-up prototype · December 10, 2026 (local only)

User requested a pink/eye-catching treatment for the invitation beside About.
A separate local preview layers `frontend/prototypes/email-heads-up-pink/pink.css`
over the saved latest deployed build: pink surface, berry text/outlined action,
20px padding (16px phones), 16px corners and system forced-color fallback.
Copy, registration, footer, disclosure and account-return behavior are preserved.

Preview: http://127.0.0.1:5196/?event=64271d19bd21d4ea0ad81412
Add `&email_color=before` for the deployed uncolored layout. Uses the saved public
INTERACT event from the reference and cached artwork; accounts are synthetic.
Startup: `frontend/prototypes/email-heads-up-pink/README.md`. Nine Chromium scenario
groups pass; body/action contrast exceeds 6:1. Evidence:
`data/email-heads-up-pink-2026-12-10/review.md`. All 89 main-source/saved-build hashes
unchanged. Main/live and preview5195 preserved; no backend, private data, mail,
collection, deployment, commit or push. No new build needed for the CSS overlay.

## Event invitation, freshness and sticky sidebar deployed · December 10, 2026

User authorized publication to https://communit-ph.tech. The event About invitation,
subscription-aware footer and separate Recently added surface are now live. Circle
info controls reveal the full Manila listing date on hover/focus/click; event names
scroll to the exact card. The compact calendar and freshness share a bounded sticky
wrapper. Touch targets, quiet modes, disclosure and exact event/account Back remain.

Built from a fresh live export with all 19 original build files reproduced exactly;
only eight runtime files changed, including two additions. Production omits preview
account restrictions, checks configured account support and uses truthful copy when
email delivery is unavailable. Calendar observation now measures the whole sticky
rail: the mobile covered-date highlight defect was reproduced and corrected.

Verification: all 63 existing Chromium cases passed across runs, 15 sidebar/popup
scenario groups, 16 account/capability groups, three visible-date checks, three
candidate and three public journeys, and 16 disposable installer/recovery cases.
Eleven initial regression failures came from test-server intro/image-CSP overrides;
removing those test-only overrides made every remaining case pass. Public metadata,
health, unchanged event data (except generated_at) and all 18 asset hashes pass.
All 220 source hashes, 45 installed frontend files, 19 candidate assets and 11
protected hashes verify; 41 prior non-index assets are retained for open tabs.
Authenticated subscription states use fixtures; no real sign-in or email was tested.

Installed at 04:52:34 UTC / 12:52 PHT. API43616/Caddy3676 and all timer/known collector
states are unchanged. Backup: `/var/backups/communit/event-updates-20261210T045234Z/`.
Evidence and guarded source/index rollback: `data/event-updates-live-2026-12-10/review.md`.
Never restore private databases for this frontend rollback. The eight main local
source files now match the release; unrelated work and preview5195 are preserved.
Temporary test servers5211/5212 stopped. No backend restart, private-store operation,
collection, mail invocation, account change, Vercel update, Git commit or push.
This supersedes all earlier invitation/freshness/sidebar local-only status below.

## Info dates and compact sticky sidebar · December 10, 2026 (local only)

The invitation prototype replaces visible Recently added dates with separate
circle-info buttons. Hover/focus/click reveals the full saved Manila listing date;
Escape/outside dismissal, touch pinning and clipped-trigger cleanup are supported.
Event names retain exact-card scrolling and title focus without route changes.

Calendar and freshness now share an always-sticky, viewport-bounded wrapper during
listing scroll. Calendar fine-pointer rows are smaller; touch controls stay44px.
The compact poster fan/spacing saves height. Phones and short desktops retain the
calendar disclosure; only recent names scroll internally when space is limited.
Mobile landing offsets measure the whole wrapper. This supersedes conditional
sticky and visible compact dates below. Invitation/footer behavior is preserved.

Preview: http://127.0.0.1:5195/?preview_account=guest#events
Build, 10 regular and five extreme/native-scroll scenario groups pass. Evidence:
`data/event-updates-invitation-2026-12-10/info-sticky-review.md`.
Source/startup: `frontend/prototypes/event-updates-invitation/`. Main/live unchanged;
no deployment, private-data changes, collection, email, Git commit or push.

## Compact clickable Recently added · December 10, 2026 (local only)

User requested removing the supporting sentence, matching the calendar width,
compacting dates and scrolling to the chosen event. The invitation prototype now
puts compact Manila dates beside full event names on the same painted width as
the calendar. Each native 44px row scrolls to the exact listing card and focuses
its title, without opening details or changing URL/history. Native smooth scroll
has a brief arrival outline; quiet modes jump immediately and input can interrupt.

The separate blue surface, poster fan, invitation and subscription-aware footer
remain. Sticky policy is unchanged: desktop rail sticks only when it fits; phones
keep only the calendar sticky. Compact content naturally fits more heights.
Build, 11 scenario groups, three resize checks and six final scroll checks pass.
Independent source/static review: ship for the local prototype. Evidence and
motion qualification: `data/event-updates-invitation-2026-12-10/compact-freshness-review.md`.
Preview: http://127.0.0.1:5195/?preview_account=guest#events
Main/live remain unchanged. No deployment, private data, collection, mail, commit
or push. This supersedes the prior paper-date-label presentation below.

## Separate Recently added noticeboard · December 10, 2026 (local only)

User requested Recently added separate from the calendar and more playful. The
invitation prototype now gives it an independent pale-blue surface with a fan of
existing event posters and paper date labels. Full event names and truthful Manila
first_seen labels remain. This supersedes the embedded-calendar presentation below.

Phones show the board even with the calendar closed; only the 44px calendar stays
sticky and contributes to date landing offsets. Desktop keeps the combined rail
sticky only when it fits; otherwise it scrolls with the page, without a shared
inner scrollbar. Calendar source itself matches the saved deployed baseline.

Preview: http://127.0.0.1:5195/?preview_account=guest#events
The event invitation and subscription-aware footer remain. Source/startup:
`frontend/prototypes/event-updates-invitation/`; verification and visual review:
`data/event-updates-invitation-2026-12-10/separate-freshness-review.md`.
Main/live remain unchanged; no deployment, private data, collection, mail, commit
or push. The local server uses saved public fixtures and synthetic account states.

## Prototype listing freshness and footer email action · December 10, 2026 (local only)

Extended the invitation prototype with Recently added under the event calendar.
It shows up to three matching events by first_seen, using Manila Added today /
yesterday / date labels; missing, invalid and future timestamps are omitted.
Saved fixture dates remain truthful (Dec 7 and Dec 6). Phones show freshness inside
the existing calendar disclosure. The footer has one email CTA: Get email updates
for guests and accounts with weekly emails off; Manage email updates for opted-in
accounts, including confirmation pending. Navbar account identity stays separate.

Listing preview: http://127.0.0.1:5195/?preview_account=guest#events
Use preview_account=subscribed, unsubscribed or pending for synthetic account states.
No real sign-in, account changes or email. Build, 11 extension scenario groups and
all 10 earlier invitation checks pass. Evidence:
`data/event-updates-invitation-2026-12-10/extension-review.md`.
Main/live remain unchanged; no private data, collection, mail, commit or deployment.

## Event email invitation prototype · December 10, 2026 (local only)

User requested an invitation beside event details. A separate copy of the saved
latest deployed frontend adds “Want to hear when new events are added?” alongside
About this event, stacking after the description on phones. Supporting copy names
an optional weekly email; Get event updates opens the account page and Back keeps
exact focus, scroll and disclosure state. Confirmed subscribers see no invitation;
pending subscribers see confirmation guidance. Registration stays primary.

Preview: http://127.0.0.1:5195/?event=93ea4e8cc49a4c650896c916
Append `&invitation=before` for the saved deployed layout. Source/startup:
`frontend/prototypes/event-updates-invitation/`. Fixture-only server uses two saved
public events and cached artwork; Google sign-in, mail and writes are disabled.
Build/rebuild hashes and 10 Chromium scenarios pass; four responsive captures
received independent visual/source review: ship for the local prototype. Evidence:
`data/event-updates-invitation-2026-12-10/review.md`. Main/live remain unchanged.
No private data, service change, collection, email, Git commit/push or deployment.

## Square event posters, Sources background and user count deployed · December 10, 2026

User authorized the approved event prototype on https://communit-ph.tech, then
added the Sources gradient and admin user count. Event frames are square at their
existing responsive width, centered against heading/facts/actions on desktop;
Who can join and other requirement notes do not affect centering. All ticket-option
blocks are removed from both event renderers. About alignment, padding, artwork,
disclosure, recommended-event Back and the latest calendar/search/order stay intact.
Sources now shares the account page’s blue-to-paper gradient and forced-color fallback.

Owner dashboard shows Registered users above its management tabs. This is the
current account-row total, including owner accounts and excluding deleted accounts;
it is independent of analytics periods. Owner authorization precedes the read-only
aggregate. Loading, retry and expired-session handling are independent of analytics.
No account identities are returned and no schema change is needed.

Built from a fresh verified live export: original 19-file build reproduced exactly;
only six runtime files changed. Verification: 119 isolated backend tests, 46 unique
Chromium checks across runs, four candidate and four public event/Sources journeys,
three candidate listing regressions and seven disposable installer/recovery cases.
Five initial browser failures were obsolete test assumptions: reserved square-image
height eliminates the previous delayed-image scroll clamp, and current search needs
its pending text committed before navigation. Corrected assertions all passed.

All 218 source hashes, 19 candidate assets, 18 public asset hashes, 11 protected
hashes and retained 38 prior non-index assets verify. API restarted as PID43616;
Caddy3676 and timer/known collector-failure states are unchanged. Health, metadata
and public events match (excluding generated_at). Aggregate-only service-UID probe
returned 4, with SQLite rollback journal and unchanged main/sidecar metadata/content.
Anonymous count request returns 401/no-store. Authenticated UI was exercised with
fixtures; no real Google-owner browser session was created for verification.

Backup: `/var/backups/communit/event-poster-20261209T174243Z/`.
Evidence/guarded rollback: `data/event-poster-live-2026-12-10/review.md`.
Rollback restores only six source files, index and manifest, then restarts the API;
never restore private databases. No collection, mail invocation, test account,
accepted submission, Vercel update, Git commit or push. Existing previews remain.
This supersedes the square-poster/ticket-removal prototype’s earlier local-only status.

## Calendar, navbar search and time ordering deployed · December 10, 2026

User explicitly authorized the combined live release at https://communit-ph.tech.
Within each Manila date, known starts now run earliest first, then events with no
stated time; ties stay stable. Public eligibility still excludes undated/conflicting
leads. The real example is AI Unwrapped 1 PM → BGC 4 PM → Digital Frontiers untimed.
Calendar visible-date highlights/today underline/date-jump feedback and centered
glass search with Interest/Attendance filters are live. Search applies after 350ms
and IME completion, without requested scrolling; explicit reveal and Back preserve
focus/context. This supersedes earlier local-only calendar/search status below.

Built from a fresh live export: baseline's 19 build hashes reproduced exactly;
only seven requested runtime files changed, including three additions. Latest
contact/CAPTCHA, About alignment and reading navigation are preserved; square-poster
and ticket-removal prototypes remain local. All 42 focused Chromium tests, three
candidate and three public journeys pass. Final original-poster desktop/phone and
forced-color captures received independent/source review. Search samples remain
stationary. Native deep-document clamping and physical-device smoothness limits
remain; do not claim universal motion elimination.

All 18 public asset hashes, metadata, health and event-data comparisons pass
(excluding only generated_at). All 218 source hashes, 39 installed frontend files,
11 protected hashes and unit states verify. API40745/Caddy3676 and existing timer/
collector states are unchanged; 35 older non-index assets remain for open tabs.
Backup: `/var/backups/communit/listing-ui-20261209T172223Z/` (source/frontend only).
Evidence/guarded rollback: `data/listing-release-2026-12-10/review.md`.
No backend restart, private-store operation, collection, mail, Vercel update,
commit or push. Existing local previews are preserved; reverify before further work.

## Calm navbar search · December 10, 2026 (local only)

Search now applies after a 350ms typing pause and IME completion; typing/facets
no longer request a scroll. Enter/Show results flush pending text and reveal the
matches; Clear cancels pending work. Leaving search or navigating cancels the
uncommitted draft, preserving applied filters for Back. Root anchor padding is
zero only while search/popover has focus, preventing native sticky-caret scrolling.
Filtered lists keep a modest viewport minimum; native end-of-document clamping
still applies to unsupported deep positions. Centered glass/calendar remain.

Build, 35 unique Chromium checks and independent visual/source review pass.
Refresh http://localhost:5186/#events (fixture PID58222; no private API). Evidence:
`data/calm-search-2026-12-10/`, `.impeccable/review/calm-search/`. Test server5191
stopped. No deployment, real data mutation, backend restart, collection, email,
commit or push by this task; unrelated work is preserved.

## Event About card alignment deployed · December 10, 2026

User approved the prototype and authorized live publication to communit-ph.tech.
The reading paper now aligns to the poster's left edge and the main content grid's
right edge, with 20px desktop / 16px phone inner padding. Artwork, disclosure,
recommendation navigation and course presentation are preserved.

Deployed only `frontend/src/event-reading.css` plus its matching build, from a
fresh live export that preserves the newer contact/CAPTCHA release. Original
19-file build reproduced exactly; 32 older assets retained. All 49 existing
browser cases pass across initial/corrected runs, plus ten alignment scenarios.
Five initial failures were stale test expectations (old paper edge, unpublished
searchbox and removed password heading); baseline evidence and corrections are
recorded. Three public desktop/phone/forced-color flows, 18 asset hashes, health,
metadata and unchanged event data pass. All 215 source and 11 protected hashes
verify; API40745/Caddy3676 and timer states are unchanged.

Backup: `/var/backups/communit/event-card-alignment-20261209T170329Z/` (source/frontend only; never restore data).
Evidence and guarded rollback: `data/event-card-alignment-live-2026-12-10/review.md`.
No backend restart, private-store operation, collection, mail, Vercel update,
commit or push. This supersedes the prototype's local-only status below.

## Square event poster and ticket removal prototype · December 10, 2026

User requested prototype only, then clarified that all ticket-option blocks must
be removed, including public, restricted and other tickets. A separate copy of
the saved deployed frontend removes both ticket-option render sites. Main source
and live deployment remain unchanged. Saved ticket data is retained.

Poster frame height now equals its existing responsive width; artwork is contained
and centered. On desktop the square centers against title/byline, facts and actions
only. Requirements such as Who can join stay in the fourth grid row and do not
affect poster size or centering. Phones keep the stacked layout. The earlier paper
alignment is preserved. Prototype CSS: `frontend/prototypes/event-poster-square.css`.

Preview: http://127.0.0.1:5194/?event=93ea4e8cc49a4c650896c916
Ticket-removal example: `/?event=0e0f181a6c592098c3e3e9a6` on the same server.
Append `&poster=before` to compare. Startup/evidence:
`data/event-poster-square-2026-12-10/`. The fixture-only server serves two saved
public events and locally cached artwork, without a backend. Node 22 build and
16 Chromium scenarios pass, including breakpoint edges, phone/forced colors,
long-note independence, disclosure/focus and all ticket categories removed.
No deployment, private-store change, collection, mail, Git commit or push.

## Event About card alignment prototype · December 10, 2026

User requested a prototype first. A separate local copy of the verified deployed
frontend now aligns the reading paper's left edge with the poster frame and its
right edge with the existing content grid. Preserve 20px desktop / 16px phone
internal padding, artwork, description disclosure and existing appearance.
Only new prototype CSS is in `frontend/prototypes/event-card-alignment.css`;
main application source and live deployment are unchanged.

Preview: http://127.0.0.1:5193/?event=0e0f181a6c592098c3e3e9a6
Add `&alignment=before` for the original. Serves one saved public event and locally
cached organizer artwork with a fixture-only Python server; no real backend.
Five Chromium scenarios passed at 1440/820/390/320px and 320px forced colors:
exact edge alignment, no overflow, disclosure/focus, no page errors or writes.
Evidence and startup script: `data/event-card-alignment-2026-12-10/`.
No deployment, private-store mutation, collection, mail, Git commit or push.

## Contact forms and shared CAPTCHA protection deployed · December 10, 2026

User authorized publishing to https://communit-ph.tech. Contact us and Report a
correction now open the browser form; corrections attach the exact public event
ID. Guests and accounts require server-verified CAPTCHA for contact and event
submissions. The old signed-in exemption text is removed without replacement.
Private messages appear in the owner Messages tab; no automatic event edits or
replies. Shared attempt limits, token replay checks, duplicate prevention and
bounded storage apply. Owner alerts share 3 attempted sends/rolling hour and
10/rolling day; excess alerts are suppressed while messages remain reviewable.

Built from fresh live sources, changing only 15 feature files (five backend, ten
frontend). The first install guard caught a newer live App.tsx navigation fix and
aborted before mutation. Rebased onto it, reproduced the latest 19-file build
exactly, and preserved live account/heading and event disclosure/Back changes.
Other local navbar/calendar work is excluded. Never publish the entire local
prototype over this live baseline. All older hashed frontend assets are retained.

Installed at 16:50:29 UTC December 9 (00:50 PHT December 10). Four fresh SQLite
backups passed integrity/FK checks after API drain. Additive migration preserved
all existing submission-table records. API restarted as PID 40745; Caddy reloaded
with PID 3676 unchanged; all three timers restored active/enabled and the known
collector failed state preserved. No worker/outbox was manually invoked.

Caddy now derives a best-effort client address from Cloudflare's published ranges
and overwrites upstream X-Forwarded-For; intake trusts only the loopback proxy.
Five isolated proxy cases passed. Two live empty requests returned 400
captcha_required; only attempt counters changed. Own-client HMAC buckets grew by
two, loopback buckets and stored event/message/token/benchmark rows stayed
unchanged. This is rate-limit attribution, not authenticated Cloudflare zone
identity; direct origin access remains, and CAPTCHA does not guarantee bot/DDoS
prevention. Firewall, Cloudflare dashboard and other authentication are unchanged.

Verification: 241 unique backend checks across runs, seven compatibility rollback
checks, 70 initial browser checks, and 24 final affected checks after rebase.
One fake-SMTP zero-timeout SQLite probe was given a bounded wait in isolated tests;
the original passed alone and baseline passed 10/10, so baseline reproduction is
NOT claimed. A stale password-page expectation reproduced on baseline and was
updated only in isolated tests. Real public desktop/phone form, correction,
return-focus and Google-owner redirect checks pass; real CAPTCHA checkboxes render.
All 215 live source hashes, 19 built files, 29 retained old assets and nine
unchanged protected hashes pass. Six public asset hashes and three public
projections pass in 16 bounded GETs. The collector-health service last failed at
16:31:21 UTC, before this release; its timer remains active. Human challenge
completion and actual contact-alert inbox delivery remain untested.

Backup: `/var/backups/communit/contact-intake-20261209T165029Z/`.
Evidence: `data/contact-live-2026-12-10/`; operational details:
`docs/azure-beta-2026-12-07.md`. Never restore old private databases to roll back
this release. The saved compatibility storage module permits retaining newly
received contact rows during emergency code rollback. No accepted live test
submission/account, test email, collection, Vercel update, Git commit or push.
This supersedes the contact feature's earlier local-only status.

## Event descriptions and recommendation Back deployed · December 10, 2026

User authorized publishing the three event updates to https://communit-ph.tech.
About text now renders paired emphasis and bullets, starts with about 360
characters, and reveals the full copy plus What we found through See more.
See less collapses both. Back returns through each recommended event, preserving
that history entry’s expansion, focus and scroll; cold links retain the in-site
fallback. Saved event copy, checks and public data are unchanged.

Built from a verified live-source export, changing only App.tsx, event-copy.tsx,
event-reading.css and the warm-discovery Back label. The original 19-file build
reproduced exactly. Other local navbar/calendar/contact changes are excluded;
already-live account/heading changes remain. Old hashed assets are retained.

All 87 initial browser checks passed. A real mobile reload exposed scroll clamping
while the returning poster had no height; the final correction retries after its
load/error and cancels on user input, resize or navigation. All 23 selected existing
navigation checks and two new delayed-poster/input-cancellation checks pass.
Final public verification: five desktop/phone/forced-color flows, 18 asset hashes,
health and metadata pass; 212 source hashes and 11 protected config/unit hashes
verify, with unchanged API34700/Caddy3676 and timer states. No backend restart,
private-data operation, collection, mail invocation, Vercel update, commit or push.
Browser automation blocked Cloudflare telemetry attempts; app analytics was opted
out. Other browsers, native spoken readers and physical devices remain unqualified.

Evidence and guarded two-step source/index rollback:
`data/event-reading-live-2026-12-10/review.md`. Newest backup:
`/var/backups/communit/event-reading-20261209T163925Z/`; original pre-feature backup:
`/var/backups/communit/event-reading-20261209T163205Z/`. Never restore data for this
frontend rollback. This supersedes these event features’ earlier local-only hold.

## Centered glass navbar search, local only · December 10, 2026

The user moved navbar search to the exact desktop center, between the left brand
and right navigation. Equal side tracks and a fluid 280–440px central track keep
it centered. The capsule uses 30% paper and the existing 18px blur, with dark
placeholder/icon text so blurred cobalt content stays readable. Retain opaque
reduced-transparency/unsupported fallbacks and Canvas/no blur in forced colors.

Below 1100px retain the full search second row. Keyed search/navigation siblings
follow visual order at both sizes; breakpoint reordering preserves focus and
closes Filters, returning focused panel fields to its trigger. Two facets,
calendar behavior and reading navigation remain unchanged. Preview remains
http://localhost:5186/#events. Evidence: `data/navbar-search-centered-2026-12-10/`.
No deployment, backend/data mutation, mail, collection, commit or push in this task.

## Account heading outlines and owner password page removed on Azure · December 10, 2026

User authorized this live frontend update. Account and owner headings retain
navigation focus without the unwanted rectangle; interactive keyboard outlines
remain. The separate owner username/password page and account-footer Owner access
link are removed. `/?owner=sign-in` now replaces its browser history entry with
`/?view=account`; anonymous owner routes, expiry and completed sign-out also return
to the Google account page. Session-read failure retains Retry. Google owner grants,
dashboard authorization/CSRF and backend authentication/private stores are unchanged.

Deployed six source files plus matching built assets from a verified Azure-source
copy, excluding other local-only work. Original 19-file current build reproduced
exactly; old hashed assets are retained. Candidate checks: 45 browser passes, six
visual/focus journeys; one existing Reject→Refresh focus failure reproduced on the
unchanged Azure build. Both builds passed. Public asset hashes (18), health and two
real anonymous redirect journeys pass. Authenticated rendering uses synthetic
fixtures, not real accounts. Details/evidence: `data/heading-focus-2026-12-10/review.md`.
All 212 source hashes, protected config and unchanged API/Caddy PIDs/timers pass.
Rollback: `/var/backups/communit/heading-account-20261209T162040Z/` (frontend/source
only). No backend restart, private-data change, collection, mail, Vercel update,
Git commit or push. This supersedes prior browser password-page requirements only.

## Contact and correction forms, local only · December 10, 2026

Contact us and Report a correction now open one in-site form at `/?view=contact`.
Corrections attach the exact event ID through `correction=...`; the server resolves
it against the permitted public projection. Optional name/reply address and message
remain private in the owner Messages inbox, with review/resolved status. No event
changes automatically. Preserve in-memory drafts, receipt/error behavior, native
links and original Back/Forward/Sources focus and scroll.

Every public event/contact submission now requires verified CAPTCHA, with or
without an account; signed requests retain CSRF. Provider outages fail closed.
The signed-in CAPTCHA exemption sentence is removed without replacement explanation.
Both forms share attempt quotas, token claims and existing trusted-address policy;
contact content is deduplicated for 24 hours. Owner SMTP/webhook alerts share an
atomic rolling cap of 3/hour and 10/24 hours. Excess alerts are suppressed while
accepted messages remain reviewable. Account email controls are unchanged.

The contact table is additive in the dedicated private submissions store. Before
future deployment, reverify effective client addresses behind Caddy/Cloudflare and
use protected backup/preflight. Older strict storage code cannot open the expanded
schema: preserve table support or explicitly reconcile/export on rollback, never
restore old private data over newer submissions. See `docs/event-submissions.md`.

Normal TypeScript/Vite and fixture static builds pass. Verification totals 241
unique isolated backend checks and 38 unique Chromium cases across final runs,
including two disposable full-stack journeys and four static unavailability cases.
An independent backend review found no blocker (98 repeated tests passed); visual
review returned ship for four correction captures at 1440/820/390/320px. Real human
CAPTCHA completion, inbox delivery, production proxy handling and other browsers
remain unverified. Evidence: `data/contact-intake-2026-12-09/` and
`.impeccable/review/contact-intake/`. The evidence directory retains the task’s
start date. Existing unrelated design-sidecar drift and concurrent work are kept.

Preview: http://127.0.0.1:5192/?view=contact uses disposable messages, a visibly
labeled test CAPTCHA and no email. Existing previews are untouched. No deployment,
real private-store mutation, service change, collection, mail, Git commit or push.

## Navbar search and two-filter panel, local only · December 10, 2026

The supplied search reference supersedes the inline rail controls below. Main
now puts rounded event search in the sticky navbar, with an attached Filters
button. Its native nonmodal popover exposes only Interest and Attendance, live
result count, Clear all and Show results. Desktop order is brand, original links,
then search; below 1100px search occupies a second navbar row. Keep the existing
Manrope/paper/cobalt styling and native navigation hover/focus behavior.

Calendar remains in its own sticky rail, with the existing compact disclosure,
visible-date fills, today underline and native arrival feedback. Query/filter
edits reveal results even from the hero and retain input focus. Enter reveals
results; Show results closes the panel and focuses the visible events heading.
Clear all resets query/facets, closes and focuses search. Escape/light-dismiss
remain native. Close the top-layer panel when reading or an auxiliary route
hides the mounted board. Keep courses independent and exact event Back context.

Measure visible header/rail geometry synchronously before section returns as well
as on resize, including resizes while an auxiliary page hides the board. Never
replace real dimensions with hidden-element fallbacks. This work remains local;
no deployment, backend/private-store mutation, collection or mail. Current
verification and preview are in PROJECT_CONTEXT.md.

## Short event description disclosure, local only · December 10, 2026

About this event now starts with an approximately 360-character, word-boundary
preview with paired emphasis preserved. See more reveals the complete saved copy
and What we found, including source/provenance and correction action. See less
collapses both. The 44px native button controls both regions and remains available
with short or missing descriptions; ticket options stay independent. Saved text,
status, requirements, artwork, palette and existing responsive measure are intact.

Expansion belongs to the current event history entry and survives reload. Each
new event push starts collapsed; Back restores the earlier expanded height before
restoring the recommendation focus and scroll. The keyed disclosure body leaves
sharing/actions independent, and URL guards prevent stale transition writes.

Build and 99 unique Chromium checks passed across the main run and focused reruns,
including nine new disclosure cases. Initial failures were fixture/assertion
issues: invalid trailing-space emphasis, mixed paragraph text APIs, retained
expansion between cutoff scenarios, and an older gradient test's one-Back-to-listing
assumption. The latter now checks both prior events before original cleanup.
Four saved-public-copy visual scenarios cover 1440/820/390/320px, reduced motion
and forced colors, with no overflow, page errors, external requests or writes.
Native spoken readers and physical devices remain unqualified. Evidence:
`data/event-disclosure-2026-12-10/result.json`; visual/source review:
`.impeccable/review/event-disclosure/review.md`. Temporary verification servers
stopped. Existing previews were not replaced. No deployment, source collection,
real data mutation, mail, service change, Git commit or push.

Testing preview restarted at the user's request: http://localhost:5188/
serves this verified disclosure build with saved BuilderFest copy and a labeled
synthetic recommendation. The direct BuilderFest route, See more/evidence and
recommended-event Back were checked again. This supersedes the stopped-preview
status above for port 5188 only; existing previews remain unchanged.

## Event Back follows recommendations, local only · December 9, 2026

The event-detail button now reads “Back”. Recommendations push separate browser
history entries, preserving the outgoing event's reading position and clicked
recommendation. Back, Escape and browser Back return through those events one at
a time, then restore the original listing card, filters and exact scroll. Direct
links retain the in-site listing fallback. Recommendation return survives reload;
Forward retains normal title/top opening for entries without a saved departure.
Repeated activations are guarded through the transition commit. Existing native
crossfades, quiet modes and auxiliary-page behavior are preserved.

Source: `frontend/src/App.tsx` and `warm-discovery.tsx`. This supersedes the older
recommendation replace-entry/listing-return behavior. Build and 71 unique checks
passed, including five new chain/direct/reload cases plus revised related-event
and native-transition checks. Four visual journeys (1440/820/390/320px, normal,
reduced motion and forced colors) restore exact scroll/focus with no overflow,
page errors, external requests or writes. Evidence: `data/event-back-2026-12-09/`.
The visual fixture pairs saved public copy with an explicitly labeled synthetic
recommendation and shared preview topic. No live source/data was changed.
No deployment, backend/private-store change, collection, mail, Git commit or push.

## Event description emphasis, local only · December 9, 2026

`frontend/src/event-copy.tsx` now displays paired asterisk emphasis as bold,
italic or both within the existing paragraphs and bullet lists. Saved wording,
line breaks, decorative symbols and literal unmatched/escaped markers remain.
HTML/links stay inert React text; no new dependency, CSS or collector change.
This is a narrow emphasis subset, not full nested Markdown/code rendering.

Build and 29 unique targeted checks passed across the main run and one rerun.
The lone initial failure was an old expectation that the search box was absent;
it reproduced on the earlier calendar build. The corrected assertion requires
Search events to be visible while retaining exact Back/focus/scroll checks.
Five saved-public-copy captures cover 1440/820/390/320px and forced colors, with
both BuilderFest bold spans, all six bullets and no overflow/page errors/writes.
Evidence: `data/event-description-2026-12-09/`. No deployment, data mutation,
source fetch, service change, mail, Git commit or push.

## Event search and calendar controls, local only · December 9, 2026

Main has a sticky rail with search followed by two full-width native dropdowns:
Interest and Attendance, then the calendar. This supersedes the earlier Filters
popover and event type/cost controls at the user's request. Clear all appears
beside search when active. Keep all three 44px input rows, 8px gaps and the desktop
calendar within the viewport. Phones and short desktop viewports keep a bounded
calendar disclosure; focusing controls or choosing a date closes it. Measure the
masthead and rail height for date landing and visible groups. Preserve cobalt
visible dates, today's underline, arrival motion and manually browsed months.

Reuse existing interest/attendance matching; calendar dates/counts reflect matches.
Courses stay independent. Explicit edits reveal results while retaining input
focus; refresh and event Back keep original history/scroll. Clear resets query and
facets and focuses search; announce result counts. All changes remain local, with
no source collection, private data mutation or publishing. PROJECT_CONTEXT.md
records the current verification and preview.

## Confirmation email styling deployed · December 9, 2026

User approved publishing the previously local email design. Installed only
`backend/account_email_templates.py`, `account_mail.py` and `account_mail_worker.py`
on the existing Azure app at 14:59 UTC. This supersedes the email-only deployment
hold below; the separate calendar refinement remains local. Live baseline-to-local
diffs contain only the HTML template, CommunIT sender display name and multipart
Azure payload mapping. Existing SMTP, bounded public projections, storage
restrictions, consent, tokens and delivery controls are preserved.

All 67 isolated account/mail tests passed again. Staged and installed in-memory
renders passed inside the mail storage sandbox with networking disabled; preflight
read only the live SQLite header, without a SQLite connection or provider access.
All 212 release hashes, all frontend hashes, private configuration/unit hashes and
unchanged API/Caddy PIDs passed. Public health, homepage and logo returned 200 with
unchanged bodies. Mail timer was briefly paused for installation and restored
active/enabled; no outbox pass was manually invoked. No test email was sent, so
actual inbox rendering of the new HTML remains unverified. No account-data change,
web restart, collector invocation, Vercel update, Git commit or push.

Source-only rollback backup:
`/var/backups/communit/confirmation-email-20261209T145921Z/`.
Evidence: `data/confirmation-email-live-2026-12-09/`; operational details:
`docs/azure-beta-2026-12-07.md`. Never restore account data to roll back styling.

## Calendar follows visible listing dates, local only · December 9, 2026

User requested visible-date calendar highlights and clearer date-jump motion,
then explicitly limited changes to local. Solid cobalt now marks every date
group intersecting the viewport below the masthead; pale dates still have events.
Today keeps an independent underline, even without events. This supersedes the
earlier solid-cobalt Today rule. Keep whole-group observation, Manila date/count
semantics, manual month browsing, automatic month following as visible groups
change, existing heading focus, native history and exact event Back restoration.

Date clicks use interruptible native smooth scrolling. The user rejected the pale
full-row arrival wash: use cobalt date text and timeline dot with a 3px underline
drawing/fading under only the date label for 1100ms, cleared at 1200ms. Quiet modes
jump immediately with a static underline/system outline. Keep the background
clear, and preserve phone disclosure and target sizes.
Implementation: listing-calendar.tsx, use-listing-calendar.ts, no-filters.css.
Build and 41 unique Chromium checks passed across runs, including nine new
calendar cases. The initial page-end test expected zero highlights despite a
still-visible group at the browser's maximum scroll; it was corrected and passed.
Visual captures cover 1440/820/390/320px, reduced motion and forced colors. Native
motion samples cover desktop/phone; screenshots add overhead and do not qualify
physical-device smoothness. Evidence: data/calendar-scroll-2026-12-09/.
No deployment, live data/service change, collection, mail, commit or push.
Follow-up cobalt-marker verification: fresh build and all nine calendar checks
passed again; new six-scenario captures and native motion evidence are under
`data/calendar-scroll-2026-12-09/arrival-cobalt/`. The sample-data local preview
remains running on localhost:5186; no deployment.

## Confirmation email styling, local only · December 9, 2026

User confirmed the email arrived and requested website-consistent styling, twice
limiting changes to local. Confirmation mail now has an HTML alternative using
the existing logo, paper/pale-blue palette and cobalt button. Preserve the original
plain text, subjects, token fragments, opt-in, 48-hour expiry, unsubscribe and send
controls. Account sender display name is CommunIT. Azure payload mapping retains
plainText plus optional html; SMTP preserves the MIME message. Weekly digest body
and catalogue-read behavior remain unchanged. No deployment or real mail send.

New checks: 67 isolated Python passes; five browser scenarios including 320px,
images blocked and head styles removed; independent visual review `ship`. Actual
inbox-client rendering of the new HTML remains unverified. Evidence:
`data/confirmation-email-2026-12-09/`, `.impeccable/review/confirmation-email/`.
The preview contains only disposable fixture links. See PROJECT_CONTEXT.md.

## Bounded Azure capacity measurements · December 9, 2026

User authorized testing. Public-path tests stopped conservatively: Python Requests
had one pre-response connection close at 1 request/second; a separate HTTP/2 run
passed 30 reads at 1/second, then stopped at 2/second after 33 successful HTTP200s
when rolling p95 exceeded two seconds. No Cloudflare 403/429/challenge was observed.
Sampled host CPU stayed below 8%; the public-path delay/disconnect cause is unknown.
Do not interpret the stop threshold as a capacity ceiling or blame Cloudflare.

Separate HTTPS origin measurement used an authenticated SSH local forward with
original Host/SNI and certificate verification. All 1,776 requests passed. The
10/second stage completed 900 requests in about 90 seconds (p95 231ms); 50 paced
HTTP sessions completed 548 requests over a 90-second stage (p95 210ms). Sessions
were staggered over 30 seconds, with four reads per 30-second cycle. This excludes
full browser/assets/images, accounts, submissions and analytics writes. Maximum
users and sustained CPU-credit capacity are NOT established; credits were not read.
Host CPU peaked at 43.1%, available memory stayed above 568MiB, with no swap growth,
OOM or service restart. Final public health/listing reads passed and listing content
matched excluding generated_at. Original timers and collector failure state remain.
Tunnel/monitor stopped; no service/config/frontend/protection change, collector or
outbox invocation, Git commit/push. Evidence: data/azure-capacity-2026-12-09/summary.json
(includes both interrupted public attempts). Reverify before further testing.

## Custom domain application active · December 9, 2026

After the user reported saving Google callback/CAPTCHA additions, switched the
existing Azure app to https://communit-ph.tech. COMMUNIT_PUBLIC_ORIGIN changed in
communit.env; API restarted and Caddy reloaded. www redirects with 308; old Azure
browser pages redirect with 302/no-store while /api and /api/* still proxy the
API for health and existing bounded mail projections. User enabled Cloudflare
proxying for root/www; authoritative DNS and six HTTPS responses confirm the edge
proxy. Five browser flows and the actual bounded mail-reader sandbox pass through
Cloudflare. Full(strict) dashboard setting remains unconfirmed; Azure origin is
still directly reachable. No firewall/tunnel or forwarded-client-IP change made.

Public HTTPS, 15 HTTP/metadata/redirect/private-path checks, source manifest (211)
and four fresh SQLite backup integrity checks passed. Public listing content is
unchanged, excluding only per-response generated_at from comparison. First attempt
rolled configuration back because that changing timestamp was compared bytewise;
no database restore occurred. Successful backup:
/var/backups/communit/domain-activation-20261209T105907Z/.

Account UI and callback return use the new origin. CAPTCHA initially returned
Google's "Invalid domain for site key". The user confirmed the edit had not been
saved, then saved it; a fresh browser at 11:07:39 UTC verified the real checkbox
on communit-ph.tech. Evidence: captcha-after-save.json/png in the same directory.
Human Google sign-in and CAPTCHA challenge completion remain unverified. A read-only transient probe
with mail storage restrictions passed new-origin event/course reads and mail
preflight, with owner/notifications inaccessible and listing storage non-writable.
No outbox pass was invoked. API/Caddy and existing three timers are active/enabled;
global namespace restriction remains 1. No source/frontend/credential change,
collector invocation, test account/submission/email, Vercel update or commit/push.
Evidence: data/custom-domain-2026-12-09/, including cloudflare-final-http.json,
browser-live.json and mail-projection-cloudflare-final.log. Default Python urllib
receives Cloudflare 403/1010; normal browser/curl and actual mail requests pass.
No Cloudflare security setting was relaxed. Reverify before further work.

## Custom domain HTTPS staged · December 9, 2026

User registered communit-ph.tech and completed Cloudflare activation. Registrar
nameservers are cory.ns.cloudflare.com and nova.ns.cloudflare.com; root/www A
records point to 20.2.201.157, DNS only. Caddy now has verified public certificates
for both names. Root intentionally returns a no-store/noindex setup response with
503 on every path; www redirects to the root with 308 and preserves the URI.
The original Azure application block remains byte-for-byte unchanged and its
public health check passes. Only Caddy was reloaded; application origin, API,
private stores, mail/collector timers, frontend and Vercel were not changed.

Before switching COMMUNIT_PUBLIC_ORIGIN, the user must add the exact callback
https://communit-ph.tech/api/account/google/callback to the existing Google web
client and communit-ph.tech to the existing reCAPTCHA key; keep old Azure entries.
These Google changes are not confirmed yet. Do not present the setup page as the
live application. Preserve bounded mail HTTPS projections and private boundaries.
Caddy backup: /var/backups/communit/custom-domain-20261209T104146Z/.
Evidence: data/custom-domain-2026-12-09/. Six HTTP checks and both certificate
hostname/trust checks passed. No Git commit/push. Reverify before activation.

## Azure features enabled · December 7, 2026

User authorized remaining website features and selected existing Gmail SMTP for
account emails. Analytics ingestion is verified (synthetic event removed). Future
submission alerts use API-only private notifications.env. Account emails use SMTP,
the five-minute timer, original opt-in/confirmation/unsubscribe, a 100-attempt/day
cap and no automatic retry of uncertain sends. Initial empty outbox pass succeeded;
Gmail TLS/login passed, but no test message/inbox delivery is certified.

Keep the dedicated mail worker's bounded HTTPS public projections, inaccessible
owner storage and account-only writable storage. API preflight retains inode/link
checks; mail preflight validates the fixed masked owner location without traversing
it. Offline previews retain their original full-app path. Do not expose credentials
to the collector or relax these boundaries. No frontend runtime change.

Cloud collector is enabled at 06:00 Asia/Manila against the API database. The scoped
systemd-selected AppArmor profile permits namespaces; global Ubuntu restrictions
remain on. All 26 real-VM broker/isolation checks passed. The copied-store trial
completed all 58 rows, reporting TESDA robots403 and AWS Builder rendering failures.
The first live run also completed all 58 rows at 23:45:45 PHT, publishing 22 events
and six courses. Its exit1/failed state correctly reflects those two source failures;
the next scheduled run remains enabled for December 8 at 06:00 PHT. Final listing
integrity/FKs, public capability checks and all 211 installed source hashes pass.
Keep failed sources visible and preserve their access restrictions. Collector cap:
550 MiB RAM, 512 MiB swap, one CPU, 15 minutes. Half-hour health checks are enabled
with local journal results; external alerts are not configured. Local-only manual
fetch and deliberately disabled/rejected sources remain off.

Fresh backups: /var/backups/communit/activation-20261207/; never restore over newer
live data without reconciliation. Evidence: data/azure-activation-2026-12-07/;
current details: docs/azure-beta-2026-12-07.md. Local frontend/API remain stopped,
local collector schedule and Vercel unchanged. No commit/push. Reverify state.

## Azure web application live · December 7, 2026

User completed Google/CAPTCHA hostname setup and requested the working link.
Azure web activation is now performed at
https://communit-ph-beta.eastasia.cloudapp.azure.com. Caddy and communit-api.service
are enabled; API listens only on loopback 8000. Code at `/srv/communit/app` is
root:communit, service-readable/executable, not service-writable. Existing private
accounts, submissions, owner configuration/grant and analytics were copied into
separate private stores after backups. Never recopy the initial payload over new
cloud writes. Original local services/data and Vercel remain unchanged.

Current reconciliation resolves 19 snapshot differences, preserving original IDs,
history, retirements, manual sources and scheduled learning-review holds. It keeps
11 current public events/six courses and adds six saved scheduled events; no source
fetch or verification-date refresh occurred. Four SQLite backup restores passed
on Azure. Evidence and exact policies: `data/azure-migration-2026-12-07/`.

Backend homepage/event metadata now uses the configured public origin, replaces
duplicate card tags and includes the existing branded PNG fallback. Unknown events
remain 404/noindex. The normal build adds that PNG; all 18 earlier frontend file
hashes are unchanged. New verification includes 61 backend/deployment tests plus
20 subtests, 11 static metadata tests, remote build/runtime preflights, public HTTP
checks and five Chromium flows. Real CAPTCHA widget and invalid-token provider
checks passed. Human Google sign-in and CAPTCHA completion remain unverified.

Automatic collection, manual fetch, analytics collection and all email remain off.
AppArmor namespace restrictions are still enabled and collector qualification is
unfinished; never bypass its isolation boundary. Local collection continues into
its separate local DB and is not synchronized to Azure. Monitoring, scheduled/off-VM
backups, reboot persistence and browser load/capacity remain follow-up work. Cloud
mail/collector timers were not installed. No real test submission/account creation,
mail, Git commit/push or Vercel update. Full report and non-destructive setup-page
rollback: `docs/azure-beta-2026-12-07.md`. This supersedes the earlier inactive-web
status only; do not present the entire automatic collection/email system as live.

## Azure HTTPS and staged build · December 7, 2026

The user completed HTTP/HTTPS NSG rules and asked for the next deployment step.
`communit-ph-beta.eastasia.cloudapp.azure.com` resolves to the existing VM.
Caddy is now enabled/active with a publicly trusted certificate and HTTP→HTTPS
redirect. All HTTPS paths intentionally return a plain setup message with 503,
no-store and noindex; no application, private file or API is exposed. Previous
Caddy config: `/etc/caddy/Caddyfile.before-communit-https`. Do not mistake this
network/TLS milestone for application activation.

A fresh 208-file source-only export was transferred and verified on the VM at
`/srv/communit/staging/20261207-stage1`. Python dependencies, locked npm install,
normal frontend build (18 files), compile check and 11 preflight fixture tests
plus 20 subtests passed. An initial npm cache-permission failure was resolved
with a private `/var/cache/communit/npm`, without widening the service home.
Staged code is root:communit with no group/other writes; `/srv/communit/app`
remains empty. No real database or private configuration was transferred.

Evidence: `data/azure-bootstrap-2026-12-07/https-stage-verification.json`,
`stage-app.log`, `enable-https.sh` and `stage-app.sh`. Actual runtime preflight,
homepage social metadata migration, current-data reconciliation, backup/restore,
Google/CAPTCHA hostname registration and browser isolation/capacity remain open.
The global AppArmor user-namespace restriction remains enabled. No collector,
account/mail worker, app service, local service or Vercel deployment was changed.
Next Google callback: https://communit-ph-beta.eastasia.cloudapp.azure.com/api/account/google/callback

## Azure VM bootstrap · December 7, 2026

User created an Azure for Students Ubuntu 24.04 x64 B2ats_v2 VM in East Asia,
attached a public IPv4 address and selected SSH access from Any source because
their connection changes and uses CGNAT. Portal evidence confirms the Linux
B2ats_v2 750-hour allowance and a P6 disk allowance through December 7, 2027.
SSH as azureuser succeeded; IMDS confirms Standard_B2ats_v2 and a 64 GB Premium_LRS
OS disk. Password and keyboard-interactive SSH authentication are disabled.
The private key remains local; its permissions were restricted to 0600. Never
publish its contents. Connection/evidence details are under ignored
`data/azure-bootstrap-2026-12-07/`.

Remote prerequisites now include Python 3.12.3 with venv support, checksum-verified
official Node 22.23.5/npm 10.9.9, official Caddy 2.11.9, a dedicated non-login
communit service user and private data directories. A 2 GiB swap file on the
existing disk is active and persisted; the original fstab was backed up. This
does not qualify the 1 GiB VM for full collector load. Caddy is installed but
disabled/inactive; no application service, collector or mail worker was activated.
Runtime/package checks passed; source-candidate contains 208 exported files with
no credentials or databases and has not been built or deployed.

The namespace probe fails under Ubuntu's AppArmor unprivileged-userns restriction.
Keep that restriction and the renderer's fail-closed network/PID/user-namespace
boundary; a scoped supported host configuration and real isolated-browser tests
remain necessary. Do not globally disable AppArmor restrictions as a workaround.
GitHub domain benefits are pending. The proposed temporary Azure DNS label is
communit-ph-beta, but its actual hostname and HTTP/HTTPS NSG rules remain unverified.
Current-store reconciliation, homepage metadata migration, capacity/isolation,
backup/restore and account/CAPTCHA/mail configuration remain deployment work.
No real databases or private configuration were transferred, no sources collected,
and no local API/Vite, installed local units/dist, Vercel deployment or Git history
was changed. Reverify remote/local state before continuing.

## GitHub cleanup and prototype retirement · December 7, 2026

User requested removal of unnecessary prototypes and GitHub README files, then
selected a local recovery archive. Removed 79 standalone source/HTML/asset/test
files (1,140,003 bytes) after dependency and archive-hash checks. This supersedes
older requirements to retain standalone `/prototypes/*.html` routes and their
exclusive tests. Manifest: `archive/design-experiments/2026-12-07/manifest.json`;
local recovery: `data/repo-cleanup-2026-12-07/recovery.tar.gz`. Keep this ignored
archive separately backed up before discarding the workspace. Pre-edit test files
are in the adjacent `tests-before.tar.gz`.

Preserve current runtime/type dependencies, `PresentedApp`, shared legacy desk
code, type-only `IntroBoard`, original CSS cascade/font preload, learning artwork
at `/prototypes/learning-cards/`, logo, palette and navigation contracts. No app
runtime source changed. Historical design/evidence records remain; their retired
routes are history, not supported entry points. Remaining broad historical browser
checks are not the current main gate; use `test:beta`.

Six GitHub-facing READMEs and a fresh-clone RUN_LOCAL guide replace workstation
assumptions. Local Vercel/editor/coverage files are now ignored. Two stale beta
button selectors were reproduced on the baseline build and updated to current
event links; original artwork/focus/return assertions remain. Two fixture URLs
now mock the actual account submission-config endpoint instead of falling through
to the default local API target. Navbar measurements wait for the loaded owner
heading before checking the original geometry assertions.

Both builds pass: all 18 normal and 34 static artifact hashes match their respective
pre-cleanup builds. New checks: 177 unique beta passes across split runs (one
expected inbox skip), all 14 static flows, 26 backend/deployment tests and 11
metadata tests. The concurrent contact timeout passed unchanged alone. Full
verification and limitations are maintained in
`docs/repository-cleanup-2026-12-07.md`; logs are under `data/repo-cleanup-2026-12-07/`.
No Git commit/push, deployment, backend restart, collection, real private mutation,
mail, installed dist/unit change or data cleanup is part of this task.

## Homepage and event share previews · December 6, 2026

User authorized implementation and Vercel update, then explicitly included the
root homepage link and asked about eventual Azure compatibility. Static builds now
emit initial Open Graph/Twitter metadata for `/` and each existing `/?event=<id>`.
The homepage uses a 1200×630 PNG rendered from the exact current SVG logo, Manrope
and homepage copy; original event posters stay unchanged and are used in previews.
Missing/unsafe posters use the branded card. Source values are escaped; canonical
origin is explicit; hashed filenames avoid interpreting IDs as paths. Event routes
run before filesystem resolution. Missing/empty/unavailable-at-build IDs get neutral
noindex metadata. Vercel chooses the last repeated event value; a constant inline
initializer normalizes only duplicate-event queries before the deferred app runs,
preserving history state, other query values and hash. No added request/history entry.

Keep app bundles/CSS, public JSON, original checks/expiry, artwork, palette, preload,
logo timing and navigation contracts unchanged. All are retained. Metadata is frozen
at build time and needs rebuilding after expiry/corrections; browser expiry remains
dynamic. Previews are portable to Azure, but its routing must be configured. The
separate normal/backend build still needs the homepage metadata/PNG carried over
at migration; do not claim this static update activates or changes that backend.

Final static build, 11 metadata tests, 20 existing backend/deployment checks and
14 unique Chromium flows passed; all 14 passed on the public URL. All 34 provider
hashes/33 served assets match, 16 raw query checks and six closed API/private/config
paths pass. Nine original poster URLs returned valid images with a crawler UA;
browser tests use saved original image bytes, while real app/JSON/metadata/PNG are
served. Platform rendering/cache refresh is not guaranteed. Home PNG visually checked;
independent source reasoning found no blocker but did not inspect the filesystem.

Live READY: `dpl_5fk1yVwNSXbWZYAEWzkkXjnhR6xQ`, https://communit-ph.vercel.app,
existing communit project and all three aliases. CLI staged with --skip-domain;
connector promoted the tested artifact unchanged. Rollback:
`dpl_3NvEQf6oFhM1PxfF8gEw4X4XGcQa`. Evidence:
`data/share-previews-2026-12-06/`; contract: `docs/vercel-static-preview.md`.
No new snapshot, real mutation, collection, mail, backend restart/activation,
installed dist/unit change, Git commit or push. API70411/Vite3483 preserved; reverify.

## Benchmark improvements and static release · December 6, 2026

User authorized implementation after the 50/60 audit and conditionally authorized
Vercel publication at a high grade. Final scoped reassessment is 55/60 (39/40 UX,
16/20 technical), exceeding the predeclared 54/60 gate with no applicable static
blocker. This supersedes the earlier static deployment hold only. Performance
remains 2/4; first-opening responsiveness is not resolved.

Retain the required public PresentedApp path, prototype-only legacy desk/renderer,
type-only IntroBoard dependency, explicit original CSS cascade and main Latin
font preload. The static main file is 403503B raw/123770B modeled gzip: 9.3%/8.4%
less than the audit artifact and 13.0%/11.2% less than the prior live main file.
Preserve original logo timing, hero artwork/URLs, palette algorithm/cache and all
native transition, quiet-mode, history, focus and exact return-scroll contracts.
Low-resolution hero previews were REJECTED: cold startup improved 31.1% but first
detail worsened 47.6% and full-journey bytes rose 14.5%. Original warm-hero.tsx is
restored byte-for-byte. Decorative containment was also rejected; original event
backdrop/CSS remain. Never cite rejected timings as the retained implementation.

Retained A/B production verification used five fresh contexts per variant,
ABBAABBAAB, original local HTTPS image bytes, real HTTP caching and native clocks,
390px/CPU4x/150ms/~1.68Mbps on Chromium159/SwiftShader. Across 40 rows, cold useful
proxy 8.723→8.832s, cached 0.517→0.528s, first detail 2.282→2.464s, repeat
0.732→0.757s; full navigation→first detail 12.561→12.491s. Opening pairs were mixed
and ranges overlap: no overall speedup or consistent material regression is
established. Logo-draw long-task overlap fell 609.8→499.0ms (18.2%); frame gaps
remain substantial. Original target was loaded before every first click; fonts
fetch once per navigation; palette/focus/scroll, no errors/overflow/writes pass.
These are lab proxies, not field INP/TTI or hardware-smoothness evidence.

UI fixes: accurate account outage/retry capability and focus, native Cancel-first
Reject confirmation with commit-once guards, existing stronger input boundaries,
and enlarged-text wrapping for hero/headings/event metadata with 14px icons.
Narrow rows still wrap heavily. Maintained tests now reflect native links and
current action labels; the old Share width assertion was reproduced on baseline
before replacement with target/focus/containment checks. Synthetic reveal tests
wait for committed media states; production reveal thresholds are unchanged.
Private-storage preflight now checks access and bounded SQLite header without
connecting/initializing; freshness copy separates >24h evidence age from daily
09:00 PHT operator review. Existing authorization/security and timestamps remain.

Both builds, 88 unique targeted Chromium checks, 61 backend/preflight/freshness
tests plus 20 subtests passed; seven static flows passed again on the public URL.
Rejected preview-only tests are excluded. Visual review includes normal widths,
text stress, forced colors and actual Chromium zoom; native spoken readers,
physical devices and participant studies remain unqualified. No new detector
ignores were added; prior exact archived-fixture exceptions remain.

Live https://communit-ph.vercel.app is READY deployment
`dpl_3NvEQf6oFhM1PxfF8gEw4X4XGcQa` in the existing communit project. All three aliases
remain; rollback is `dpl_5mN2x21D8LXLD8FndtpQUCpkA2Z4`. All 22 provider hashes and
21 served asset hashes match; six API/private/config paths return 404. The three
December 5 public JSON files are byte-identical, with original checks/expiry.
Public browser tests use real served app/JSON and saved third-party images; they
do not qualify image-provider availability. Full backend activation remains held.
No real private mutation, mail, collection, backend restart, installed dist/unit
change, Git commit or push. API70411/Vite3483 were preserved; reverify processes.
Evidence: `data/benchmark-improvements-2026-12-06/review.md`, startup/result.md,
release.json and production/static-verification/public-verification.json. Scoped
review: `.impeccable/review/benchmark-improvements/review.md`; deployment contract:
`docs/vercel-static-preview.md`.

## Public startup code optimization · December 6, 2026

User authorized performance optimization while keeping Vercel on hold. Public
visits now keep only the existing OwnerNavLink and lazily load the dashboard on
an owner route. The extracted owner-page.tsx body and navigation link are exact
matches to the original. Preserve session/CSRF/expiry, history, focus, reports and
management behavior. Loading/error states reuse the owner shell; failed downloads
have full-reload Try again and a separate Back link. Static owner stays unavailable.

Actual built-page requests show normal initial JS 467160→445536B and static
467009→445404B (4.6% less; about 5.3kB modeled gzip saved). Owner access adds one
chunk request and slightly more total JS. This is a startup-byte reduction, not
proof of improved frame pacing. All poster-palette candidates were rejected:
workers changed colors, exact transfers/context options retained pauses, and
transition deferral delayed final colors. Original event-palette.ts, CSS, backdrop,
logo and event/course controllers remain unchanged. No worker/decode/deferral code
ships; never cite rejected candidates' provisional timing gains as final results.

Both final builds, 49 existing regressions and 13 final resource/recovery scenarios
passed across verification. Nine final owner loading/error/sign-in captures cover
1440/320px and 390px forced colors; primary and independent visual/source reviews
found no blocker after fixing error-action spacing. All 13 scenarios have no page
errors, overflow, external requests or writes. Evidence:
`data/event-render-optimization-2026-12-06/README.md`; review:
`.impeccable/review/event-render-optimization/review.md`.
Local frontend only; no deployment, API/Vite restart, installed dist replacement,
real mutation, collection or mail. Temporary servers stopped. API 70411/Vite 3483
observed at finish; earlier backend reload belongs to separate work. Reverify PIDs.
Inherited underline warnings are ignored only in named archived HTML fixtures;
source detection and original styling remain intact.

## Backend reload · December 6, 2026

User requested the reload. API3454 was replaced by API70411 on port5002 after
private backups and copied-data preflight; exact environment/argv/cwd/storage
paths were preserved. Vite3483/5173 was untouched. Direct/proxy health and all
10 public event/six program IDs passed; private rows and protected configuration
were preserved. Current backend source is loaded. No collection, imported trial
results, mail or deployment. Evidence: data/backend-reload-2026-12-06/result.json.
Reverify PIDs before process work; scheduled and served stores remain separate.

## Collector coverage and fees · December 6, 2026

User requested discovery improvements and the Meet n8n rejection diagnosis.
Preserve shared topic recognition for n8n/workflow automation, low/no-code
development tools and data privacy/protection, without weakening PH/CTF gates or
the ordinary-paid-training exclusion. Explicit participation/admission fees can
override free RSVP defaults; keep optional extras, tier/deposit ambiguity and
conflicting positive prices separate. Cyber's 950 PHP correction was tested only
in a copy; no real listing was rewritten.

The n8n recurring calendar/subscription is admitted after isolated qualification.
For community iCal, verify the readable public non-personal calendar and exact
matching configured/feed IDs first. Subscription dates only order bounded checks;
event pages supply facts. Preserve limits, robots/transport policy and old CTF
subscription behavior. Evolve, ODPP and Makati host routes are disabled candidates,
not functioning monitors. Do not infer Evolve's hackathon year from the summit,
bypass ODPP robots, or guess a personal calendar endpoint.

Evidence: data/collector-coverage-2026-12-06/results.json. 697 broad checks and 119
final focused checks passed; fresh n8n discovery and copied Cyber identity replay
passed. No live-store mutation, restart, deployment or mail. API3454/Vite3483 were
preserved; reverify before process work. Scheduled and served stores remain separate.

## Performance recheck · December 6, 2026

User requested another check; no application source changed. Fresh normal/static
builds and eight targeted logo/opening/event-course Back checks passed. Sequential
saved-data comparisons cover 24 logo runs, 36 event openings and 12 current Back
transitions at 1440/390px, across original, Dec 5 optimized and current builds.
All valid runs confirm native timing, matching 10-card data, no errors/overflow/
external requests/writes, correct focus and exact return scroll. A fake-clock
attempt was discarded; valid runs fix only Date and retain native performance/RAF.

Logo draw long-task overlap remains much lower than original (368→7ms desktop,
144→0ms phone); opening stays ~2.9s with software-renderer frame gaps. Against the
Dec 5 optimized build, current event completion is mixed: desktop first +24%,
repeat -11%; phone first -4%, repeat +13% (positive means slower). Only two first
and four repeat samples per variant/width; later header/footer/text/Back changes
prevent attribution to a single optimization. Do not claim stutter is resolved.
A separate trace identifies first-read layout flush and cold poster palette work;
trace overhead excludes it from the comparison. See trace-analysis for limits.

Evidence and reproducible scripts: `data/performance-recheck-2026-12-06/README.md`.
Vercel remains on hold; API3454/Vite3483 preserved, temporary servers stopped.
No installed dist/service change, real mutation, collection or mail. The inherited
underline warning was suppressed only in the archived static build fixture.

## Event and course Back animations · December 6, 2026

User requested an animation when backing out of event details, then the same for
courses. Both now use a stationary native 120ms ease-out crossfade, with opaque
outgoing and incoming-only opacity, matching the existing 160ms event opening.
This supersedes fallback-only event Back feedback; course opening stays unchanged.
Button, Escape and browser Back retain original history, return focus and scroll.
Direct links keep their in-site fallback. Keep quiet-mode instant navigation,
theme exclusions, immediate unsupported-API fallback, commit-once/generation/URL
guards and interruption without lost navigation. Browser scroll-range clamping
still applies when preference changes shrink the listing.

Event and course controllers clean up only their own root snapshot marker.
Course Back/popstate wraps the existing return context and layout restoration;
new section/auxiliary navigation invalidates pending course callbacks. No layout,
artwork, palette, startup-logo, event-opening or backend changes. Implementation:
frontend/src/use-event-opening.ts, event-opening.css and source-sharing.tsx.

Production build and 87 unique Chromium checks passed across retained runs. The
broad runner received SIGTERM after 69 passes; the remaining 18 passed separately.
Test-only fixes covered an unsupported synthetic course URL, legitimate focus
preservation during cancelled Back, forced-color scroll-range clamping and the
capture harness's startup bypass. Eight rendered states at 1440/820/390/320px show
exact return scroll, no overflow, browser errors, external requests or writes.
Normal/reduced motion sequences passed primary and independent visual review;
the reviewer inspected files and images. No physical-device smoothness claim.

Evidence: data/detail-back-animation-2026-12-06/README.md; scoped review:
.impeccable/review/detail-back/review.md. Local frontend only; Vercel remains on
hold. No API restart, installed dist/service change, real mutation, collection or
mail. API 3454/Vite 3483 preserved; temporary fixture servers stopped. Reverify PIDs.

## Footer reference adopted · December 6, 2026

The user supplied a footer reference. Main/footer now uses compact identity and a
two-line community statement at left; Last listing check, its original Manila date,
Each listing shows its own check date, then inline Contact us/Privacy at right.
A full-width divider precedes © current Manila year CommunIT. Stack at 600px;
preserve 44px targets, native Privacy/opt-out, contact configuration, valid-date
omission and reading/static visibility guards. This supersedes the prior main
three-column footer and its separate Philippines · PHT line only.

Production build, four existing contact/privacy browser checks and nine rendered
states passed. Evidence: data/footer-reference-2026-12-06/README.md. Local frontend
only; Vercel remains on hold. No API restart, installed dist/service change, real
mutation, collection or mail. API3454/Vite3483 remained unchanged; reverify PIDs.

## Readiness improvements and footer · December 6, 2026

User authorized implementing the full accompanying review plan. Main footer now
uses a responsive identity/check-date/contact grid and explains that individual
listings have different check dates. Event AND course headers use a stable 96%
paper backing (opaque for reduced transparency, Canvas in forced colors); this
supersedes transparent reading navigation only. Submit Event default is #1768c8.
Cached first-read backdrop initialization falls back to its mounted layer's parent;
preserve every existing geometry formula and opening/navigation guard.

Main event titles are real permalinks; intercept only unmodified primary clicks.
Keep native new tabs and the existing transition, title focus, Back/history and
exact return scroll. Static invitations explain unavailable submissions without an
active Submit Event link. Date bounds/hint match inclusive Manila today→one year,
clamp leap years and refresh at midnight/focus without losing drafts. Account email
benefits reflect availability. Supporting paragraphs use improved wrapping.
Preserve the logo opening, artwork, palette and native incoming-only crossfade.

VM preflight now requires explicit private writable submission storage, detects
unsafe/aliased paths and checks enabled account storage without initialization.
Browser rendering requires Linux user/network/PID namespaces plus an anonymous
public-address-pinned Unix-socket broker; no direct browser IP network, cookies,
writes, service workers or WebSockets. Keep robots/host/redirect/byte/time budgets,
parent-death and detached-descendant cleanup, and fail closed without isolation.
Live vendor/target-host compatibility is still unqualified; never bypass isolation.

Static freshness reporting and inactive read-only health service/timer templates
are prepared. All 21 old cutover categories have a historical rehearsal candidate,
including retirement precedence; it is NOT a deployable current-data reconciliation.
Restoration and concurrent reads use disposable copies. No real databases changed.
See docs/readiness-qualification.md and docs/browser-renderer-security.md.

Normal/static builds and focused backend/browser/disposable flow checks passed
across retained runs. Main Chromium coverage is 114 unique checks; the six new
cases also passed Firefox and Linux WebKit. Headless WebKit is not physical Safari.
No new numerical score, field-performance or human usability claim is established.
Primary rendered review found/fixed the separate course-header selector; delegated
reviews were reasoning-only because those agents lacked filesystem/browser tools.

Evidence: data/readiness-improvements-2026-12-06/README.md; scoped review:
.impeccable/review/readiness-improvements/review.md. Vercel and public-account
digest activation remain on hold. No deployment, API restart, installed-unit/dist
change, live collection, real account/listing mutation or email was performed.
Backend source changes are not loaded into the existing API. API3454/port5002 and
Vite3483/port5173 were preserved; reverify before process work. Read-only inspection
found legacy ctfinder-ph-web.service repeatedly failing with status203 at an old
ctfinder_ph path; it was left unchanged. Current-store cutover, target hosting/auth/
CAPTCHA, alert/inbox delivery, physical devices, native screen readers and first-
visit participant qualification remain open.

## Lighter event-card opening · December 5, 2026

User requested improved event-card openings while Vercel updates remain on hold.
The native 160ms ease-out crossfade now holds the outgoing snapshot opaque and
animates only incoming opacity, with normal compositing and an explicit animation
name to override Chromium's extra blending animation. The weekly date summary is
memoized by filtered listings and current Manila day. Preserve the exact existing
formulas, theme exclusions, quiet modes, fallback, cancellation/generation/URL guards,
commit-once history/focus, Back feedback and exact scroll restoration. No new waits,
layout, artwork, palette, backdrop, startup-logo or navigation changes.

Production build and 42 unique targeted browser checks passed across runs. The first
runner received SIGTERM after 38 passes; the remaining four passed separately.
Twenty before/after captures across 1440/820/390/320px and forced colors/enlarged text
show no overflow, browser errors, external requests or writes. All six final reading
pairs are pixel-identical; midpoint color differences are small and passed primary
and independent visual review. Independent source review also found no blocker.

An alternating A/B then B/A production comparison used 24 openings with saved data
and original poster bytes. Median completion improved about 8–9% desktop and 4–6%
phone, with smaller repeat-opening RAF gaps. Results remain mixed: initial commit/
gap results and phone repeat commits did not consistently improve. SwiftShader
captures do not establish physical-device smoothness or resolved stutter.

Evidence: `data/event-card-opening-optimization-2026-12-05/`; scoped review:
`.impeccable/review/event-card-opening-optimization/review.md`; contract:
`docs/event-details.md`. Local frontend only: no Vercel deployment, API restart,
real mutation, collection or email. Existing API 3454 and Vite 3483 were reverified
unchanged; temporary capture/test servers stopped. Reverify before process work.

## Logo draw startup optimization · December 5, 2026

User selected option 1: preserve the center logo draw and reduce competing startup
work, then check locally. **Do not update Vercel for this change.** The fixed opening
layer now contains layout/paint; the main list/calendar/course JSX mounts after the
last assembly animation (1000ms) during the existing opaque hold. Parent data fetches
and hero artwork still begin immediately. Quiet modes, live preference changes and
the bounded handoff release deferred content. Preserve v2 session behavior, direct
reading bypass, inert/focus/scroll handling, 2200/5000ms gates and 600ms handoff.

Card reveal sizing now uses the first positive IntersectionObserver measurement
instead of per-card synchronous layout reads. Preserve min(20%,80px), 48px margin,
once-per-item/focus reveals and disposed-callback cleanup. Entrance context is stable.
No logo geometry, colors, keyframe timing, hero poster motion or navigation changed.

Normal/static production builds and all 44 targeted browser checks passed. Thirty
captures across 11 contexts show no overflow or errors; four drawing and four final
home captures are pixel-identical to baseline, with exact navbar endpoint alignment.
Paired A/B/B/A measurements (16 runs, saved public data and original poster bytes)
show desktop median draw-window long-task overlap 371→85ms (77%) and forced layout
138→23ms (83%); mobile forced layout 80→18ms (78%). Opening stays about 2.9 seconds.
Deferred work moves into the stationary hold. SwiftShader frame gaps remain; do not
claim physical-device smoothness or resolved stutter. Root visual and independent
reasoning review found no blocker; delegate did not inspect files or screenshots.

Evidence: `data/loading-screen-optimization-2026-12-05/`; scoped review:
`.impeccable/review/loading-screen-optimization/review.md`; contract:
`docs/brand/logo-opening.md`. Local frontend only; no deployment, API restart, real
mutation or email. API3454/Vite3483 remained running; reverify before process work.

## Collector hardening and health · December 5, 2026

The user authorized fixes after a production-readiness audit. Keep public Requests
socket validation in `backend/public_transport.py`: connect only to validated
numeric public addresses while retaining hostname/TLS verification; no proxies.
Preserve streamed redirect/body limits, destination robots checks, repeated cached
crawl-delay refusal, seven-day retry cap and fixed persisted cooldown deadlines.
Do not restore success-on-any-source CLI behavior: active failures must exit nonzero
while keeping successful source updates. Automatic-review exceptions cannot discard
committed ingestion or stop later sources. Checkpoint reports are not finished runs.

`python -m backend.collection_health --database PATH --config FULL_PROFILE` opens
existing storage read-only and checks the newest run, full active-source coverage
and a default 36-hour freshness limit. It does not install monitoring or collect.
See `docs/collector-health.md`. New verification: 720 offline collector/deployment
checks passed, including 90 new regressions, plus existing-run health compatibility.
Evidence: `data/collector-hardening-2026-12-05/`. No service restart, live collection,
data migration, source admission, mail or deployment. Scheduled and served databases
remain separate. Target-host browser, load/timing, restore and alert checks remain;
Python socket enforcement does not cover the separate Playwright renderer.

## Vercel static app updated · December 5, 2026

User requested updating the existing Vercel app. Production is READY at
https://communit-ph.vercel.app, project `communit` in `zittozzzs-projects`, deployment
`dpl_5mN2x21D8LXLD8FndtpQUCpkA2Z4`. The current local frontend was built with a fresh
public-only snapshot captured at 23:05 PHT: 10 events, six courses, seven communities
and three platforms. Preserve the static-only setup: no cloud backend, account or
submission API, collection, analytics or email activation. No private identities or
contributor names were present in the captured payload. Original verification dates
and expiry rules remain; capture is not new organizer verification.

The exact 21-file artifact passed the CLI dry-run boundary, was staged with
`--prod --skip-domain`, checked through the Vercel connector, then promoted unchanged.
Build, 11 deployment checks and all seven snapshot browser checks passed locally;
all seven passed again live. All 20 public served files match local SHA-256 hashes;
six API/private/config paths return 404. Three existing aliases point to the release.
No runtime error/fatal logs were found; the static app has no functions or log drains.
Snapshot test copy now matches the existing “Back to events” label.

Evidence: `data/vercel-update-2026-12-05/`; instructions: `docs/vercel-static-preview.md`.
Previous deployment `dpl_2KFMfruJCKPrbiA6iKdfCyVYGt32` is the rollback reference.
This release contains local work based on `be1fa7b`, without a commit or push.
API 3454 and Vite 3483 were preserved; the temporary snapshot server was stopped.
No API restart, installed-service change, cloud backend, mail or installed-dist write.

## Course details use the event format · December 5, 2026

The user requested event-details formatting for courses. The main/shared
no-filters course page now leads with title, publisher and benefit label, then
uncropped artwork beside the existing warm glass facts/action panel, with full
benefit and a separate availability/Terms checked note below. It reuses the fixed
poster-derived backdrop, 44/36/30px title scale, 32px gaps, 18px corners, responsive
stacking and forced-colors/reduced-transparency treatment. Original course copy,
URLs, catalogue/expiry, Back/history/Escape, Sources returns and focus/scroll
remain. This supersedes the prior split layout and action/date below the image.

Implementation: `frontend/src/learning-program-detail.tsx`,
`learning-program-card.tsx`, `learning-cards.css` and `event-reading.css`.
No event navigation, palette algorithm, preview markup or artwork assets changed.
Contract: `docs/course-details.md`; evidence:
`data/course-event-format-2026-12-05/`; scoped visual/source reasoning review:
`.impeccable/review/course-event-format/review.md`.

New verification: production build passed; 30 unique existing browser checks
passed across runs (29 on Vite, all nine course checks on the built preview).
The development-only catalogue-count assertion observed two initial requests and
failed twice; production passed unchanged with one request, and all navigation,
focus and exact return-scroll assertions passed. Fourteen rendered states cover
1440/820/390/320px, full saved text, official/landscape/broken artwork, short facts,
long titles, empty state, enlarged text, forced colors and reduced transparency.
No overflow, page errors, external requests or writes in those captures.
Primary visual review and independent description-based reasoning review found
no blocker; the delegated reviewer had no filesystem access. Local frontend only:
no API restart, real mutation, collection, mail or deployment. Existing Vite 3483
and API 3454 were unchanged; reverify before process work. Temporary built-preview
server was used only for mocked browser checks and stopped afterward.

## Native event-opening transition · December 5, 2026

User explicitly requested view transitions when opening event details. The shared
React controller now uses same-document native snapshots with a stationary 160ms
ease-out crossfade for opening/related selection. This supersedes the earlier
no-snapshot and synchronous-click-stack requirements only. History, scroll and
title focus commit together after the browser's old-view capture, before animation
completion. No added image/font/network waits. Preserve the immediate 160ms
opacity fallback, 120ms Back feedback, quiet-mode instant navigation and original
layout, navbar, artwork, gradient and palette-cache optimizations.

Skip visual feedback on wheel/touchmove/resize, hidden tabs or quiet preferences
without losing the requested commit. Newer events, history/section/auxiliary-page
navigation and unmount prevent stale callbacks from changing the page. Keep
commit-once and request-generation guards, URL ownership check, handled native
promises and scoped temporary styles; theme transitions keep their own treatment.

Final build and 45 unique targeted browser checks passed across runs. One existing
1366px Share test reached its time limit during concurrent captures, then passed
unchanged alone; the native opening test also passed on final CSS. Six rendered
states (1440/820/390/320, reduced motion, forced colors) have no overflow, errors,
external requests or writes, and exact return scroll. Final normal/reduced motion
captures passed independent scoped visual review; source reasoning found no
blocker. This does not establish hardware smoothness or resolve prior frame gaps.
Evidence: `data/event-view-transition-2026-12-05/`; review:
`.impeccable/review/event-view-transition/review.md`; contract: `docs/event-details.md`.
Local frontend only; no API restart, real mutation, mail or deployment. Observed
Vite 3483 and API 3454 were unchanged; reverify if needed.

## Event opening performance · December 5, 2026

User first requested diagnosis without edits, then authorized performance work.
Event backdrop now reads all geometry before writing, skips unchanged values and
keeps paper-position variables on an empty decorative layer instead of the whole
board. The layer replaces the old pseudo-element with identical geometry,
stacking, accessibility and Canvas fallback. Reopening uses a pure synchronous
palette-cache lookup; unchanged cached colors do not trigger another render.
Preserve the 24-entry LRU, URL validation, cancellation, CORS/poster fallbacks,
fixed gradient, original glass/navbar, 160ms fade and immediate focus/history.

Production A/B then B/A comparisons used identical saved public data and original
poster bytes, with no live API access. Across six steady warm samples per variant,
median click-handler time fell 88.15→68.25ms (23%) and recorded forced-layout time
45.15→24.50ms (46%). Event timing improved 432→396ms (8%); software rendering still
showed frame gaps, so do not claim the stutter or a hardware issue is resolved.
Six final captures (1440/820/390/320, forced colors, enlarged text) are pixel-identical
to baseline. Build and 34 unique targeted checks passed across runs. The first
runner received SIGTERM after 24 passes; all 12 reading checks passed separately.
Primary visual and independent source-reasoning reviews found no blocker.
Evidence: `data/event-opening-performance-2026-12-05/`; review:
`.impeccable/review/event-opening-performance/review.md`; contract:
`docs/event-details.md`. Local frontend only; no API restart, real mutation, mail
or deployment. Vite 3261 and API 53489 were unchanged; reverify if needed.

## Account background matches Submit event · December 5, 2026

The user requested the same account background as event submission. Both now
share the exact main/no-filters fixed 100svh blue-to-paper gradient
(#b7c9f4 → #e7effa at 45% → paper at 85%) and forced-colors Canvas fallback.
Account outside-card secondary text inherits the same blue-muted foreground.
Cards, layout, navigation and all account behavior stay intact. This supersedes
the previous grey account background only. Build and four synthetic account
rendered states passed; computed background properties match the submission
reference. No overflow, browser errors, saved requests or mutations. Evidence:
`data/account-background-2026-12-05/`, `.impeccable/review/account-background/`.
Local CSS only; no backend restart, real account mutation, mail or deployment.

## Supplied account format and Change button · December 5, 2026

The user supplied `CommunIT account page format.html` and requested its account
format/design elements plus **Change** instead of **Suggest another**. Signed-in
My account now uses a centered 720px stack: identity/avatar, Contributor name,
Email preferences, Your account data and separate Delete account. Keep the shared
Manrope, grey-to-paper ground, masthead/footer, paper cards, cobalt save actions,
credit preview, native-checkbox switches, privacy tags and narrow-text wrapping.
This supersedes the earlier ruled/two-column signed-in composition only.

Change focuses/selects the editable username draft; Save username explicitly
commits. No client randomizer, ASCII-only validator or maxlength was copied.
Preview uses React escaping and bidi isolation; server moderation remains
unchanged. Preserve Google/setup/owner access, explicit clearing, CSRF, email
confirmation/unavailable copy, Back/history and saved-event removal. Deletion
retains the existing two-step handlers; opening focuses Keep my account and
cancellation restores Delete my account. Reference personal data and demo scripts
are not app data or authorization for account changes.

Build and 33 unique existing account/username browser checks passed across runs.
One 320px timeout and an unfinished 1440px check passed unchanged when rerun alone.
Fourteen final synthetic rendered states report no overflow, browser errors or
saved-event requests; verification writes were mocked. Independent scoped visual/
source review: SHIP after fixing enlarged privacy-description wrapping. Evidence:
`data/account-format-2026-12-05/`; review: `.impeccable/review/account-format/`;
contract: `docs/account-layout.md`. Local frontend only; no backend restart,
real account mutation, mail or deployment. Observed listeners remain Vite 3261
and API 53489; reverify if needed. Global design-system files are unchanged.

## Saved events removed · December 5, 2026

The user removed the Saved events account function and explicitly removed Save
from event details too. My account now starts with Contributor name, followed by
Email preferences and Your account data. Remove Save event, Saved event and Sign
in to save from both shared event layouts. Signed-out, deletion, data and
unsubscribe copy must not promise saving. The client has no saved-list loading,
saved-event API calls, save-action context/props or saved-list/action CSS.

Preserve Google sign-in, nickname setup/credit, owner access, preferences, deletion,
Back/history/focus, organizer/registration, Share and local calendar. Existing
private saved rows and legacy backend routes remain; this frontend removal is not
a data deletion or migration. Dormant mail saved-marker copy is documented for
future activation review; digest/cloud activation stays on hold. No backend
restart, installed service change, real account mutation, mail or deployment.

Build and 67 unique browser checks passed across runs, including the disposable
Google-stub/API/SQLite flow. Eight additional rendered states reported no overflow,
browser errors, saved-event requests or mutations. Desktop/tablet/phone and enlarged
forced-color captures passed primary visual review.

Evidence: `data/saved-events-removed-2026-12-05/`; scoped visual/reasoning review:
`.impeccable/review/saved-events-removed/review.md`. See `docs/account-layout.md`,
`docs/google-accounts.md` and `docs/event-details.md`. This supersedes earlier
saved-events-first layouts and Save-control requirements only.

## Active owner listings and two-day retention · December 5, 2026

Current listings now shows only upcoming/ongoing, non-cancelled public events in
chronological order, with active counts and truthful date-only labels. Preserve
contributor-only confirmed Remove and all owner/session/origin/CSRF guards. The
user explicitly requested immediate cleanup of the existing past listings and a
two-day future retention policy; this supersedes the previous seven-day policy
and the owner tab's earlier inclusion of retained past events.

Keep events for 48 hours after a confirmed end. Date-only ends, or the start date
when no end is known, retain the whole Manila day plus two full days. Never infer
expiry from conflicting, invalid or postponed schedules. Public contributor rows
share the visibility cutoff, but private approvals and benchmarks remain retained.
Physical collected-data cleanup runs on API startup, public event reads and
collection. Old browser cache deadlines are capped by the new two-day rule.

After SQLite-consistent backups and a copied-database preflight, removed all 21
past public listings (22 backing event/announcement rows, including one merged
mirror); normal retention also removed four expired nonpublic rows. All 10 active
public IDs and six program IDs remain. Account/submission/benchmark tables,
unrelated served tables, main DB, learning overlay, private configuration and
installed-unit hashes were preserved. No email, collection, account impersonation
or deployment. API reloaded 47337 → 53489 with its exact environment; Vite 3261 was
untouched. Reverify PIDs. Evidence/backups: `data/active-listings-2026-12-05/`.

Build, 220 distinct backend checks across the initial/recheck runs, 13 browser
checks and three rendered widths (including forced colors) passed. The browser
regression exposed a removal-focus race, fixed by restoring focus after commit;
a stale test expected the deliberately removed Important notes block, and a
CAPTCHA test generated relative times at collection rather than execution. Both
test assumptions were corrected. A date-only label check also passed. Root visual
verdict: ship; delegated review was reasoning-only. No browser errors or overflow.

## Contributor credit beside the organizer · December 5, 2026

Main/shared no-filters event reading now places available contributor nicknames
immediately after the organizer and before category pills. The credit appears once,
with singular/plural labels, React escaping and bidirectional name isolation; no
name means no placeholder. Keep natural wrapping, header contrast and forced-colors
CanvasText. Source/verification information remains in the lower evidence note.
Public attribution, private identity, cache exclusions and account behavior are
unchanged. Implementation: `frontend/src/App.tsx` and `event-reading.css`.

Build and six existing contributor/account browser checks passed. Seven synthetic
rendered states cover desktop/tablet/phone, long/multiple/RTL names, enlarged text,
forced colors and absent organizer/credit, with no overflow, browser errors or
mutations. Primary visual verdict: ship; scoped independent reasoning review found
no blocker. Evidence: `data/contributor-byline-2026-12-05/`; details:
`docs/event-details.md`. Local frontend only; no backend restart or deployment.

## Random contributor nicknames and sign-in setup · December 5, 2026

The user requested random initial nicknames, an editable post-sign-in prompt,
server sanitization/moderation and assignment to existing users without names.
This supersedes the earlier blank-start rule. New accounts receive neutral random
word-pair/digit labels independent of Google identity. The additive serialized
`username_setup_pending` migration assigns only existing blank names once; chosen
names remain unchanged. Explicit later clearing stays blank across login/restart.
Successful profile saves confirm setup; failed validation changes neither name nor
pending state. Names remain nonunique display labels, never owner permissions.

The native dialog explains public contributor credit, supports editing/confirmation,
Not now, Escape and Back, and preserves drafts through refresh/errors. Dismissal
lasts for the current page session; reload/new sign-in may prompt until confirmed.
No private browser storage. Guard stale saves/errors across session replacement.
Keep NFKC/code-point validation, collapsed spaces, control/markup/contact rejection,
and bounded local English/Filipino profanity/slur/impersonation checks. This is not
comprehensive multilingual moderation. Public credit still uses approved retained
associations and read-only current-name lookup; publication policy is unchanged.

Private backups and copied-data preflight preceded local API reload 38403 → 47337
(reverify); Vite 3261 was untouched. One existing blank account received a nickname.
All 32 current public event IDs, six program IDs, queue/history, existing chosen
names, identity/preferences/saves, process environment, protected files, private
`.env` and installed units were preserved. No real session impersonation or mail.
Direct submission alerts remain configured; account digest/cloud activation stays
on hold. Future names need no restart; refresh to see setup.

Production build, 356 backend checks and 36 unique browser checks passed across
verification runs, including a disposable real browser/API/OAuth-stub/SQLite flow.
Final dialog captures cover 1440/820/390/320px and forced colors/enlarged text;
primary visual verdict: ship. A test's unintended local submission-overlay read
was isolated to disposable paths. Independent reasoning review found no blocker;
delegated agents lacked filesystem tools. Evidence/private backups:
`data/account-nicknames-2026-12-05/`; review:
`.impeccable/review/account-nicknames/`; contract: `docs/google-accounts.md`.

## Confirmed contributor publication and benchmarks · December 5, 2026

The user explicitly made approval and publication one confirmed action. This
supersedes the review-only boundary for community event submissions. Approve opens
a native confirmation; **Approve and publish** atomically approves, publishes and
records an immutable benchmark. Earlier approvals retain their review history and
require **Approved → Publish** confirmation; they are already in Benchmarks.
Submission intake still stays pending. Never retrieve submitted URLs or invent
organizer, venue, cost, eligibility or primary-page verification facts.

Contributor publications use an allowlisted read-only overlay from the private
submission database for public listings, permalinks, saves and duplicate checks.
Keep transactional active-URL uniqueness, current validation, existing retention,
owner/grant revalidation, exact-origin JSON and CSRF. Current listings shows all
public events; only contributor publications have confirmed Remove. Removal hides
the publication, preserves approval/benchmark history and cannot reapprove it.
Collected data, discovery, source admissions and scheduled collection are unchanged.
Benchmarks automatically preserves approved title/start/link/original approval time,
including old approvals, with an owner-only no-store JSON download. Never export
account identities, usernames, CAPTCHA or notification metadata; these references
are not runtime discovery seeds or blind benchmark scores.

Local API reloaded from observed PID 31373 to 38403 (reverify) after private backups
and copied-database preflight, preserving its exact environment and frontend PID
3261. All 36 existing public event IDs, six program IDs, prior queue columns,
account columns/saves, protected database/configuration/unit hashes and .env were
preserved. The existing account-username implementation was loaded too, with its
additive schema; no username was assigned or real account impersonated. One existing
approval was backfilled into Benchmarks, but no real event was published/removed
and no email sent. Direct submission SMTP/sign-in remain configured; digest and
Azure activation remain on hold. Future publication/removal needs no API restart;
already open visitor pages update on reload.

Build, 284 backend checks and 13 browser checks passed, including the disposable
full publication → public reading → removal → retained benchmark flow. Seventeen
captures cover four widths, dialogs and forced colors; primary-agent visual verdict
is ship (delegated reviewer lacked tool access). The independent reasoning review's
concurrent-URL and ID-collision concerns were addressed and tested. Implementation:
backend/submission_publications.py, event_submissions.py, submission_routes.py,
app.py and frontend/src/owner-{submissions,listings,confirmation}.tsx. Docs:
docs/event-submissions.md. Evidence/private backups:
data/submission-publication-2026-12-05/ and .impeccable/review/submission-publication/.
Preserve unrelated work and the existing account/contributor-credit implementation.

## Editable account username and contributor credit · December 5, 2026

My account now includes Contributor name / Username below Saved events. The user
can explicitly save, edit or clear it. It starts blank; never default to Google
name/email. `PATCH /api/account/profile` reuses session, CSRF, exact-origin JSON and
persistent write limits. Keep additive serialized `account_users.username` migration,
NFKC 3–30 Unicode-code-point validation (blank clears), and Google identity/owner
permissions separate. Names are public display labels, not unique handles.

Public event details show only current chosen usernames from approved signed-in
submissions. Explicit contributor publications use their submission event ID;
richer collected replacements require an unambiguous normalized link + Manila
event date. Do not infer credit from homepages, pending/rejected/anonymous/removed
submissions, or recreate deleted-account associations. Reads never initialize or
migrate private storage; missing/unavailable storage hides credit. Clear/delete
removes credit on fresh reads; keep API no-store and omit names from browser board
caches. No Google names, email addresses, account IDs or tokens enter credits or
notification messages. Preserve the publication implementation's own review flow.

Build, 42 focused backend checks, nine mocked username browser checks and a real
browser/API/disposable-SQLite username flow passed; existing account browser checks
also passed, along with 249 backend regression checks. Evidence:
`data/account-username-2026-12-05/`. After the copied-database preflight, concurrent
publication work reloaded API 31373 → 38403 and loaded this feature too. Direct and
5173 proxy verification confirmed the new guarded route, additive username column,
preserved existing account fields/saves and 36 public event IDs. Vite PID 3261 was
untouched; reverify PIDs. No real identity impersonation, email, deployment, .env or
installed-service change. See `docs/google-accounts.md`.

## Direct admin submission email · December 5, 2026

The user chose direct email to the public CommunIT mailbox instead of Make. New
submission-only SMTP settings use verified implicit TLS (default smtp.gmail.com:465),
one fixed bare sender/recipient and a private app password. Public-account digest
transport/approval, account secrets and Google sign-in are unchanged. Keep the
persistent pending→sending claim before network work; SMTP acceptance records sent,
definite failures record failed, and an uncertain send stays unconfirmed. No automatic
retry or webhook fallback; email failure cannot reverse a pending event receipt.
Messages contain only generic copy, the submission ID and trusted dashboard link.
Never include submitted names/links, account IDs, tokens or addresses in messages.

The user supplied the app password in private ignored mode-0600 `.env`. Verified
Gmail TLS/authentication and NOOP passed without sending a message. After an isolated
copied-database preflight, the local API was reloaded from observed PID 26692 to 31373
(reverify), preserving its exact environment plus only the seven SMTP settings.
Frontend PID 3261 was untouched. All 36 then-current event IDs and six program IDs,
every existing queue column, protected database/configuration hashes, `.env` and
installed units were preserved. No schema change, retroactive alert or deployment.
Direct submission alerts are enabled locally; inbox delivery is not yet verified.
Public-account emails and Azure deployment remain on hold. Activation evidence and
private backups: `data/submission-direct-email-2026-12-05/activation/`.

Implementation: backend/submission_notifications.py, submission_security.py,
submission_routes.py, neutral notification-status copy in owner-submissions.tsx,
and blank/disabled deployment templates. Setup: docs/event-submissions.md. Build,
177 backend tests (36 SMTP + 141 regression) and five queue/responsive browser checks
passed. Independent scoped source review found no blockers; its ASCII credential
and test-isolation improvements were applied and tested. Evidence:
data/submission-direct-email-2026-12-05/.

## Submission rules and Google Cloud CAPTCHA · December 5, 2026

The user requested server-enforced anonymous/account submission rules, then chose
Google Cloud reCAPTCHA instead of Turnstile. Preserve the current form layout and
review-only publication boundary. Public account cookies stay at `/api/account`;
submission/config aliases there reuse the existing server session and CSRF checks.
Anonymous users need Enterprise checkbox verification; verified account sessions
skip CAPTCHA. Explicitly rendered checkbox keys do not support action names.
Missing configuration/tokens and invalid/expired/replayed tokens reject; provider
network/5xx outages accept an unverified pending row visibly flagged for extra review.
Keep persistent token claims, keyed-IP/user attempt quotas (5/hour, 20/day), existing
global caps, HTTPS/domain validation, 3–150 character names and the inclusive Manila
calendar-date horizon of today through one year ahead. Never fetch submitted links.

Normalized URL checks cover read-only public projections and retained private queue
rows. Duplicate/capacity/insert decisions are transactional. Queue migration is
additive, preserves review history and adds account/anonymous/CAPTCHA/notification
metadata. The honeypot gives a normal receipt without a submission/notification.
Webhook notification state commits with the row; send only after commit, with no
submitted personal content and no automatic retries of uncertain delivery. Email
remains disabled. Server errors preserve drafts; session expiry reveals CAPTCHA.
Do not introduce an optional email field or redesign the theme without a new request.

Implementation: `backend/event_submissions.py`, `backend/submission_routes.py`,
`backend/submission_security.py`, `backend/submission_notifications.py`, the shared
account session extension/read-only listing callback, and frontend submission,
CAPTCHA and owner-queue components. Setup, assumptions and manual checks are in
`docs/event-submissions.md`. Credentials belong only in ignored mode-0600 `.env`
or backend Azure settings/Key Vault; never print them. Google OAuth values remain
separate. Implementation verification used disposable data and provider mocks.
The user then supplied private CAPTCHA configuration and explicitly requested
integration. API PID 19924 was reloaded to 26692 (reverify), preserving its complete
prior environment plus only the three CAPTCHA variables. Frontend PID 3261 was
untouched. Isolated preflight and real Google invalid-token assessment passed;
37 event IDs/six program IDs, existing queue rows, protected DB/WAL, owner/grant
configuration, private .env and installed-unit hashes were preserved. The private
submission schema migrated additively after backup. Email remains disabled and
webhook is unconfigured. No real event was submitted, account impersonated or cloud
deployment changed. The user saved localhost and 127.0.0.1 on the checkbox key.
The real checkbox now loads at both localhost and the configured 127.0.0.1 origin
after domain propagation. A human-completed challenge and real anonymous submission
remain untested. Evidence and private backups:
`data/submission-rules-2026-12-05/activation/`.

Build, backend security/account/owner checks, 34 mocked browser checks and two
browser/API/private-SQLite checks passed. Google API authentication is qualified;
a human-completed challenge and webhook delivery remain pending. Automated tests
use temporary identities/data and provider mocks. A later independent scoped source
review found no blockers; its Unicode input-limit mismatch was fixed by relying on
the existing normalized code-point validation instead of native UTF-16 maxlength.
Final build, targeted field/duplicate check and Unicode boundary check passed.
Evidence: `data/submission-rules-2026-12-05/`. The user wants admin notifications
at the public CommunIT contact email; the later direct-email setup is recorded above.

## Submit event spacing and CommunIT gradient · December 5, 2026

Submit event now aligns its content and footer to the shared 1240px masthead,
with 40/24/16px gutters. Back reads “Back to events,” has no extra space above
its 44px target, and leaves 12px before the content. The page uses a fixed
viewport-sized CommunIT blue-to-paper gradient (#b7c9f4 → #e7effa → #faf9f6),
blue-muted text and an opaque paper form. Keep the existing transparent navbar
and 18px blur, natural mobile stacking, transparent footer and Canvas forced-
colors fallback. Form validation, drafts, submission/review and navigation are
unchanged; all browser submission writes used mocks.

Production build and six existing submission/navigation checks passed. Ten final visual states cover
six widths (320–1440px), forced colors, enlarged text, confirmation and unavailable
intake, without overflow or browser errors. The muted text has at least 4.77:1
contrast across the gradient stops. Local frontend only; no backend/service/data
or deployment changes. Implementation: `frontend/src/event-submissions.css` and
`frontend/src/event-submissions.tsx`. Evidence: `data/submission-gradient-2026-12-05/`
and `.impeccable/review/submission-gradient/`. See `docs/event-submissions.md`.

## Manually granted Google owner access · December 5, 2026

User explicitly requested admin access for their existing Google account and corrected
the target address before provisioning. A private grant now binds that exact existing
account ID, Google subject and verified email; no email allowlist or public signup
can grant owner access. This narrowly supersedes the earlier no-Google-to-owner rule.
Keep the granted identity only in ignored mode-0600 `data/owner/google-owner.json`.
The existing owner password fallback and account secret are unchanged.

My account shows Owner dashboard only for the granted account. Opening it explicitly
creates a separate owner session after Google sign-in within fifteen minutes, with
exact-origin JSON/CSRF checks. Every owner endpoint, including submission review,
rechecks the grant and originating public session. Sign-out, deletion, session expiry
or replacement, grant removal and credential rotation revoke linked access. Google
email changes are detected on the next Google sign-in. Owner sign-out preserves the
public account. Do not automatically promote a deleted-and-recreated account.

Local API was reloaded from observed PID 13346 to 19924 (reverify), preserving its
exact environment, listing DB/profile, read-only learning overlay and disabled manual
collection. Frontend PID 3261 was untouched. All 37 event and six program IDs match;
protected DB/WAL, owner password configuration, `.env` and installed-unit hashes match.
Google accounts stay enabled; email and Azure activation remain on hold. The user must
open their own dashboard; no real user session was impersonated for verification.

Build, 202 backend/deployment/logging checks and 37 unique browser checks passed
(35 mocked plus two full browser/API checks). One existing invitation animation test
initially hit its 30-second budget under concurrent load, then passed in 17.6 seconds
on an isolated rerun without changing its code or assertions. Independent security review approved. Implementation and instructions:
`backend/owner_google.py`, `backend/owner_access.py`, `backend/account_routes.py`,
`frontend/src/accounts.tsx`, `docs/owner-analytics.md` and `docs/google-accounts.md`.
Evidence and private backups: `data/google-owner-2026-12-05/`.

## One primary event link · December 5, 2026

User removed the duplicate organizer/Register buttons. Both shared event layouts
now show one primary external action using the safe registration URL when present,
otherwise the organizer URL. Labels follow known status: Register when open,
Apply to attend when approval is required, View registration page for other
registration states, or View organizer’s page for the organizer fallback.
Keep native link behavior, URL validation, outbound analytics and sibling
Save/Share/calendar actions. The reading-page save wrapper uses a compact grid
so its confirmation text no longer adds the previous large flex-width gap.

Build and seven targeted browser checks passed, including seven link-selection
cases, saving, related-event navigation/calendar and four viewport widths.
Desktop and phone captures before/after Save confirm compact aligned actions,
readable status and no overflow or browser errors; account writes were mocked.
Local frontend only; evidence: `data/event-single-action-2026-12-05/` and
`.impeccable/review/event-single-action/`.

## Event panel follows poster height · December 5, 2026

User asked to adjust the details panel to match the image height. The facts panel
now stretches to the shared desktop grid row; the original poster sizing and
sticky behavior stay intact. At <=800px the stacked panel uses its own content
height. Long/wrapped/enlarged details can grow beyond a short poster so controls
and copy are never clipped. Do not resize or crop artwork to force the match.
Build and four rendered checks passed: reference desktop image/panel both 380px,
tablet, phone and enlarged text all without overflow, clipping or errors.
Local CSS only. Evidence: `data/event-matched-height-2026-12-05/` and
`.impeccable/review/event-matched-height/`.

## Audience classification removed · December 5, 2026

User removed the Audience row and its backend field. Event and learning-program
public taxonomy no longer includes `audience`; event normalization no longer
classifies student/beginner/professional or emits `audience_*` evidence. Remove
Audience filters and rows in shared frontend views; the client accepts current
payloads without that field and ignores it in older snapshots. Omit an empty
requirements section. Preserve source descriptions, explicit eligibility, geographic
scope and OAuth audience verification. Classification was derived on read, so no
stored-data migration is required. This supersedes earlier audience-taxonomy rules.

Build, six targeted frontend checks, 50 backend tests and desktop/phone captures
passed. Evidence: `data/audience-removed-2026-12-05/` and
`.impeccable/review/audience-removed/`. No deployment.

The local API was reloaded from observed PID 3234 to 13346 (reverify), preserving
its exact environment and current database/profile; Vite was untouched. Isolated
preflight and direct/proxy checks passed: all 37 event and six program IDs remain,
Audience classification is absent, account configuration is preserved and email
stays disabled. Protected database/configuration/unit hashes are unchanged.
Reload evidence and backup: `data/audience-removed-2026-12-05/reload/`.

## Event Important notes block removed · December 5, 2026

User removed the “Important notes” block from main/noFilters event reading,
including review reasons and notices. Do not restore it in the facts/action panel.
Keep explicit unknown facts, status, the lower “What we found” evidence note and
all event actions. Underlying public data and other prototype layouts are unchanged.
This supersedes earlier instructions to show that notes block before actions.
Build and focused desktop/phone visual checks passed. Local frontend only;
evidence: `data/event-notes-removed-2026-12-05/`.

## Frosted event facts panel · December 5, 2026

User approved a warm glass facts/actions panel: 80% paper fill, 18px blur, fine
white border, 18px corners and no shadow. Keep the neutral date tile, plain muted
icons, aligned 64px fact column (56px phones), 16px row spacing and transparent
secondary actions. Cobalt remains on the organizer CTA. Panel padding is 24px,
20px on phones. Preserve opaque reduced-transparency/unsupported-blur and Canvas
forced-colors fallbacks, intrinsic date width, natural wrapping and 48px actions.
Navbar, fixed poster background, byline and all event behavior remain unchanged.

Build and four responsive checks passed at 1440/820/390/320px. Six visual states
including enlarged text, reduced transparency and forced colors passed; sampled
text contrast was at least 5.55:1, with no overflow/errors/API mutations.
Independent verdict: ship. Evidence: `data/event-frosted-facts-2026-12-05/`,
`data/event-gradient-2026-12-05/frosted-facts-checks.json`, and
`.impeccable/review/event-frosted-facts/review.md`. Local CSS only; no deployment.

## Fixed poster-color event background · December 5, 2026

Event details sample three colors from the current poster for a fixed dark-to-paper
background. Keep the gradient stationary during scrolling, original organizer art,
validated image URLs, bounded in-memory palette cache and stale-response cleanup.
Unavailable CORS sampling retains a blurred poster field; missing/unsafe/failed art
uses the existing painting. Forced colors hides the decoration. Listing cards and
other pages retain their existing backgrounds.

The user explicitly rejected any navbar background change or contrast wash. Keep
its exact main-page transparent styling, original logo/text and 18px blur, with
existing accessibility fallbacks. Do not add a tint, pale band or overlay behind it.
The description/related reading surface has 18px rounded corners and ends 32px
before the footer; the footer is transparent with 18px blur and remains in normal
flow. Its reduced-transparency/forced-colors fallbacks remain opaque. The title
comes first; category chips sit beside the organizer in a naturally wrapping row.
Chips use translucent white glass with a fine white border, 12px blur and white
text, picking up the poster gradient instead of fixed blue/orange fills. Retain
opaque reduced-transparency and Canvas forced-colors fallbacks.
Preserve the compact Back spacing, event actions, share/save keys and navigation.
Details and evidence: `docs/event-details.md`, `data/event-gradient-2026-12-05/`,
`.impeccable/review/event-gradient/`. Local frontend only; no deployment.

Final glass build passed. Forty unique feature/regression checks passed across
verification runs; the six gradient and four responsive checks were rechecked
after the byline change. Final glass-chip captures passed at desktop/phone/forced
colors with minimum sampled contrast 5.60:1, 6.18:1 and 21:1, respectively. No
overflow or browser errors. The scoped independent review accepted the fixed
background, user-pinned navbar, rounded panel, transparent footer and wrapping
byline. Evidence is under the directories above.

## Local frontend and backend rerun · December 5, 2026

User explicitly requested rerunning both servers after the local processes had
stopped. Started frontend 5173 (Vite observed PID 3261) and API 5002 (observed PID
3234; reverify) with the same served preview database, source profile, read-only
learning overlay and disabled manual collection. Loaded the existing private
`.env` into the backend only; preserved Google sign-in and the account secret,
kept email disabled, analytics enabled with localhost collection off, and retained
query-redacting access logs. Frontend/API/proxy checks passed. All 37 public event
IDs and six program IDs match the prior activation; protected DB/WAL hashes match.
No installed service/timer or cloud deployment changed. Evidence and served-DB
backup: `data/local-rerun-2026-12-05/`. Never print credentials or copy them into
frontend configuration.

## Tighter event top spacing · December 5, 2026

Main/no-filters event reading now has no extra gap between the navbar and Back,
with 12px after Back before the category chips (previously 8px and 24px).
Keep the 44px Back target, naturally wrapping masthead and existing return behavior.
This is scoped to event reading. Build and visual/focus checks at 1440/820/390/320px
passed; independent review: ship. Evidence: `data/event-top-spacing-2026-12-05/`
and `.impeccable/review/event-top-spacing/`. Local CSS only; no deployment.

## Supplied HTML event formatting · December 5, 2026

User supplied `Event details-html.zip` and requested its formatting for event
details. Main and shared noFilters comparisons now use pills above a 44px title,
an organizer initial, a 380px poster beside a white facts/action panel with a 32px
gap, then a separate description/tickets and 340px yellow evidence grid. Related
public events follow. Keep the scoped cream reading background, blue/amber pills,
rounded surfaces and the shared Manrope, masthead, 1240px alignment and responsive
gutters. Both grids stack at 800px. Original organizer art and the documented
painting are reused; no new font or raster asset. The archive README is reference
material; bundled JavaScript was neither copied nor executed.

The Philippine month/day tile uses the validated chosen event start, never parent
dates or a guessed value. Preserve its intrinsic column/badge width, 64px minimum
(56px phones), and unbroken month label under enlarged text. Forced colors must
use Canvas for the reading background, scoped surfaces and the hidden painting's
container. Preserve full content, truthful uncertainty, CTF/parent distinction,
important notes before actions, original verification timestamps, distinct
`share:<id>` / `save:<id>` keys, current permalinks, local-only calendar export,
related-event return focus/scroll and static/prototype boundaries.

Final build and all 31 browser checks passed. All 14 refreshed capture states had
no overflow, misalignment, browser errors or mutations. The independent targeted
re-review returned SHIP: both badge/forced-colors findings were resolved, with
normal desktop/phone presentation unchanged. Review:
`.impeccable/review/event-details-reference/review.md`.
Details: `docs/event-details.md`; evidence:
`data/event-details-reference-2026-12-05/`,
`.impeccable/review/event-details-reference/`. Local frontend only; no backend
restart, database/service change or deployment. This supersedes the earlier
December 5 event-reading composition only; global design documents stay unchanged.

## Account page layout · December 5, 2026

The account reading page now puts saved events first: compact identity/Sign out
beneath the title, a full-width saved list or paper empty state with Browse events,
then ruled Email preferences and Your account data rows. Preserve the inherited
Manrope/grey-paper/cobalt system, 1240px width, 40px gutters (24px at <=1099px,
16px at <=360px), 800px stacking, native controls, wrapping and forced colors.
Back now reads “Back to events”; retain its handler, focus/history/Escape and scroll.
Auth, Save/Remove, consent/confirmation, availability, sign-out and explicit deletion
logic are unchanged; no new account data, email activation or private API exposure.

Build and all ten account browser checks passed. Fourteen synthetic captures across
320–1440px plus long text, enlarged text, forced colors and account states had no
overflow or browser errors. Independent finish verdict: ship after correcting the
tablet gutter alignment. See `docs/account-layout.md`, `data/account-layout-2026-12-05/`
and `.impeccable/review/account-layout/`. Local frontend only; no service restart,
database change or deployment. Preserve unrelated uncommitted work.

## Direct section navigation and fresh-link introduction · December 5, 2026

Fresh Events/Courses URLs, including the two legacy section fragments, now run the
asset-ready logo opening, finish the hero typing and hold its completed phrase for
300ms before focusing the requested section. Reduced motion, forced colors and
saved pause use the static phrase immediately. This supersedes section-link intro
bypass only; direct event and auxiliary reading links keep their bypass.

Within the main app, Events/Courses switch the mounted view and scroll in layout,
without a reload or hero flash. Preserve native URLs/modified clicks, the existing
tab-session marker, Back/Forward, event-card return, nested reading contexts and
in-memory drafts. Section clicks from a tab that began on Sources also mark the
session so reload stays direct. Deferred initial fragments survive history/reload;
user input or another route cancels late position correction. Keep sections usable
while data loads. Local frontend only; no backend/service/data/deployment changes.
Details and checks: `docs/section-navigation.md`; evidence:
`data/section-navigation-2026-12-05/`, `.impeccable/review/section-navigation/`.

## Event details reading redesign · December 5, 2026

Main and shared noFilters comparisons now follow the supplied arrangement: full-width
title/organizer and wrapping chips; sticky poster beside schedule, venue, cost/signup
and organizer/Save/Share/calendar actions; full description and tickets; evidence and
related public events. Keep the original Manrope/palette, 1240px alignment, 64px desktop
and 40px tablet gap, 800px stacking, bounded artwork, painted fallback and quiet modes.
Keep important notes before actions, explicit CTF versus parent schedules, truthful
uncertainty and original verification timestamps. Preserve distinct `share:<id>` /
`save:<id>` keys and current event permalink. Related native links use loaded public
events and preserve the original listing return focus/scroll. Calendar is a local .ics
download with validated dates, UTC timed values, no invented end, escaped/folded text
and no account/API access. Other prototypes retain their prior reading layout.

Normal/static builds passed; 53 relevant browser/helper checks plus seven snapshot
checks passed, with one intentional inbox skip. Forced-colors and schedule review
findings were fixed; final targeted verdict: ship. Details: `docs/event-details.md`;
evidence: `data/event-details-2026-12-05/`, `.impeccable/review/event-details/after/`.
Local frontend only; no backend restart, service/database change or deployment.

## Sources background and return wording · December 5, 2026

Main/no-filters Sources now shares the listing's fixed 100svh grey-to-paper
background: grey through 50svh, paper by 85svh, and a transparent footer. Keep
forced-colors Canvas with no gradient. Both default Sources return controls read
“Back to events”; preserve specific submission/program/account return labels and
all existing handlers, focus, history and scroll. The coverage text calls the
results “the listings,” not “the board.” Local frontend only. Build and responsive
checks at 1440/820/390/320px passed, including footer and forced colors. Evidence:
`data/sources-background-2026-12-05/`, `.impeccable/review/sources-background/`.

## Local Google sign-in activated · December 5, 2026

User explicitly authorized local sign-in, then supplied Google values in
`.env.example`. Moved them privately to ignored mode-0600 `.env`, preserved the
existing account secret and restored blank template values. The client secret was
absent from the template's Git index and reachable committed history. Never print
credentials or place them back into templates.

Main 5173 → 5002 now has enabled/configured Google accounts. Restarted only the
unsupervised local API from observed PID 292668 to 300003 (reverify), preserving its
other environment, listing DB/profile, read-only learning overlay and disabled
manual collection. `.env` now has `COMMUNIT_ACCOUNTS_ENABLED=1`; email stays disabled.
Private account storage is `data/accounts/accounts.sqlite3` (0700 directory/0600 DB).
This supersedes the local sign-in/restart hold only. Email and Azure activation
remain on hold. Backend startup still needs explicit environment loading.

Local Werkzeug access logs omit query strings, preserving request paths/status and
control-character escaping. Keep that protection for OAuth callback codes/state;
future proxy/server logging needs equivalent qualification. All 37 public event IDs
and six program IDs, protected DB/WAL hashes and installed units were preserved.
53 account/deployment/logging tests and isolated preflight passed. Live browser
reached Google's email-entry screen with no provider/runtime errors; completing
Google login in the user's browser is still pending. Evidence and backup:
`data/google-signin-activation-2026-12-05/run-r_s5zykh/`.

## Event-detail return label · December 5, 2026

The shared Warm event-details button now reads “Back to events.” Preserve its
existing return handler, history, focus and scroll behavior. Local frontend only.

## One Share control across event navigation · December 5, 2026

Share and Save are sibling actions with distinct event-scoped React keys:
`share:<id>` and `save:<id>`. Preserve both the distinct prefixes and per-event
reset; using the same event ID for both can leave duplicate Share controls when
the mounted detail changes events. Keep one Share button using the current
CommunIT permalink. Local frontend fix; browser regression and screenshots:
`data/share-duplicates-2026-12-05/`.

## Browser tab title simplified · December 5, 2026

The main page's initial and default listing tab title is now `CommunIT`; do not
restore the `Tech Board |` prefix. Shared runtime title setters use the same
default after navigation. Existing event and auxiliary-page titles remain.
Local frontend only; no deployment or service changes.

## Local OAuth credential file prepared · December 5, 2026

User requested a private root `.env` and Git ignore rules, with credentials to be
filled by them later. The file has mode 0600, Google credential fields, the
5173 local origin, initially disabled accounts/email, and no listing database/source/port
overrides. `.env.example` retains blank templates. Named environment files and local
variants are ignored too. Backend startup still reads the process environment;
explicit local loading is documented in RUN_LOCAL. Never print populated secrets.
After the user clarified they only have Google's client ID/secret, generated the
separate account secret locally into the blank field. Preserve it across restarts;
do not rotate it or overwrite the user's Google values during routine setup.
This preparation does not authorize sign-in/email activation, restart or deployment.

## Local account-route reload; cloud activation on hold · December 4, 2026

User explicitly prohibited Azure provisioning/deployment and activation of sign-in
or email until they say so. They subsequently authorized only reloading the local
backend to resolve missing account routes. Reloaded 127.0.0.1:5002 from observed PID
212102 to 292668 (reverify), preserving its entire environment, served preview DB,
profile, read-only learning overlay and disabled manual collection. No installed
unit/timer was changed. Account session now returns 200 directly and through 5173,
with enabled/configured false; Google/account/email credentials remain absent.
Do not treat this reload as permission to enable those features or deploy to Azure.

Disposable preflight and served-DB backup preceded restart. All 37 then-current
public event IDs and six program IDs matched before/after; protected DB/WAL hashes
were unchanged. No owner credentials were read, account DB initialized or email
sent. Evidence: `data/google-accounts-2026-12-04/local-backend-reload/`.
This supersedes the earlier no-API-restart note for the account implementation only.

## Footer layout refinement · December 4, 2026

Main listing/event footers now use the supplied decorative CommunIT mark with a
20px wordmark and 44px home target. Keep the existing community copy, 13px metadata,
verified update timestamp on its own line, and Philippine Time semantics. The
1240px footer retains its existing responsive gutters. Identity, freshness and
Contact use a desktop grid; identity spans the tablet/phone grid, and the narrowest
phones stack naturally. Privacy remains a collapsed native full-width disclosure
with the original explanation and opt-out. Preserve its static/prototype/detail
exclusions and analytics behavior. New styling is scoped to the main footer;
retained prototypes keep their previous presentation. Local frontend only.
Evidence: `data/footer-2026-12-04/`, `.impeccable/review/footer/after/`.

## Google-only public accounts for Azure · December 4, 2026

User explicitly requested public accounts using Google only, for the Azure
implementation. This supersedes the earlier no-public-signup and owner-only navbar
rules. Main Sign in / My account now opens `/?view=account`; Owner access remains
separate at `/?owner=sign-in`, with no Google-to-owner permission mapping.

Keep browser-bound OAuth state, nonce/PKCE, real Google token verification,
Google-subject identity, private separate account DB, hashed expiring sessions,
exact-origin JSON/CSRF guards and persistent limits. No Google tokens, passwords,
Gmail or Calendar access are stored/requested for public users. Saves use only the
current public event projection. Back/history/Escape, Sources nesting and existing
submission drafts remain intact. Account state stays in memory, never browser
storage or analytics. Static previews make no account API calls; prototypes retain
their prior behavior. Keep the official unmodified Google button asset allowlisted.

Email preferences default off. Confirmation is required before weekly digests;
unsubscribe works without login through an explicit action. The private outbox
rechecks consent, uses a persistent global daily cap, never automatically retries
uncertain submissions, and never counts preview as sent. A submission already in
flight cannot be recalled. The supported Azure transport and separate API/worker
environment templates remain disabled/inert; collector cannot read account secrets.
Production sender, bounce/suppression, cost and real proxy/provider qualification
remain pending. No deployment, real email, live account setup, API restart or
installed service/timer/database change was performed. See `docs/google-accounts.md`.
Evidence: `data/google-accounts-2026-12-04/` and
`.impeccable/review/google-accounts/`. Preserve unrelated uncommitted work.

## Privacy disclosure in the footer · December 4, 2026

User moved the analytics notice into the main footer. Keep the collapsed native
“Privacy” disclosure, existing explanation and browser opt-out, 44px target,
keyboard focus and natural wrapping. Preserve static/prototype/detail exclusions
and all analytics behavior. Local frontend only; no deployment or service changes.
Responsive and accessibility evidence: `.impeccable/review/privacy-footer/after/`.

## Equal learning previews and dedicated details · December 4, 2026

Learning cards now open `/?view=program&program=<id>` through native full-card
links. Keep only the 128px artwork, title, publisher/benefit label and benefit
introduction on the preview; TESDA's full catalogue stays verbatim on the reading
page. All six cards share equal column widths and the tallest card's natural
height through equal grid rows, including phones. Never clamp copy or impose a
fixed total height. Reuse `brand/event-placeholder-painting.webp` for missing or
failed artwork on both previews and details; valid official art stays unchanged.
Artwork is decorative and hidden in forced colors.

The dedicated page uses the shared masthead, full benefit, eligibility, costs and
availability. Its official action and Terms checked date sit directly below the
image. Align Back, artwork/action and footer with the logo using the 1240px content
width and 40/24/16px responsive gutters; do not restore the 1120px inset. Phones
stack naturally. Preserve the shared validated/current catalogue, expiry and
static snapshot behavior, one catalogue request, Back/history/Escape and return
focus/scroll. Cold or expired returns focus Courses; unknown/expired programs
have no official action. Sources can return to the program without losing the
original course return context. Event/owner routes retain precedence; delayed
responses never steal focus. Preserve submission drafts/private queue boundaries.
This supersedes the earlier inline learning disclosure/action presentation.
Local frontend only; no backend, service, database or deployment changes.
Evidence: `data/learning-details-2026-12-04/` and
`.impeccable/review/learning-details/`.

## Community invitation with logo figures and motion · December 4, 2026

User made the submission invitation friendlier and removed “Share it with CommunIT
for review.” Keep “Good events bring us together.” / “Know one we’re missing? Help
the community find it.” and the native Submit Event link. The latest supplied
reference replaces the metallic gradient with flat pale blue (#e7effa), a subtle
blue edge (#b7d5fc), a brighter blue action (#2275db) and muted supporting copy.
Keep the original logo’s two people and forced-colors system palette. Keep the
stationary section and event-card motion: 8px right shift, up to 4-degree tilt,
1600px perspective, 220ms arrival / 180ms return. The panel settles within a 24px
approach zone around the action; its inset button then follows the mouse by up to
8px/5px, with 260ms arrival / 160ms return. Derive button coordinates from unchanged
layout. Reset on leave, cancel, press, focus, scroll, resize, blur, hidden tabs and
preference changes. Card and button hover motion stay static for keyboard, touch,
reduced motion and forced colors.
The invitation now closes the listing inside `#results`, after all date groups,
with the same left/right edges as event cards (28px inset, 20px on phones). Keep
the 20px gap after the last event and 56px before Learning & certification. The
closing group now has its own “Help us grow” label in the date-heading position,
with the matching 16px bold type, dot, dashed rail and 8px gap above the card. Keep
the label outside the stationary card frame so only the card responds to hover.
It is not a dated event and stays available in loading, error and empty states. This
supersedes the detached invitation placement without changing the card design.
The latest user reference supersedes the event-sized invitation: keep a short
horizontal strip with 14px/16px padding, 10px corners, a 44×48px slot and
36×44px animated figures. A follow-up enlarged the title/supporting copy to
16px/14px and the button to 40px visible height with a 60px native hit area.
Keep the existing wording and right-side action. On phones use 12px padding,
a 32×40px logo slot, natural wrapping and the action beneath the copy at right.
Preserve the timeline label, full card width, tilt, magnetic button and all
figure motion guards. Never impose a fixed height that clips enlarged text.
The i now loops a 1600ms hop (28 SVG units) with a soft landing; t loops an
1800ms arm wave from −22° to −55° around its shoulder. Keep the original static
silhouette under reduced motion and hide it in forced colors. Figure loops run
on pointer and touch layouts, pause below half visibility/offscreen, on hidden
tabs and hidden routes, and resume without moving layout. Keep them decorative.
Preserve form, Back/history, in-memory drafts and private queue behavior. Local
frontend only; no deployment or service/data changes. Evidence:
`data/community-invitation-2026-12-04/`, `.impeccable/review/community-invitation/`;
latest surface: `data/submission-metal-surface-2026-12-04/` and
`.impeccable/review/submission-metal-surface/`. Latest placement: build and 22
submission/calendar checks passed; five widths checked at 320–1440px. Evidence:
`data/submission-list-end-2026-12-04/`, `.impeccable/review/submission-list-end/`.
Latest row/figure evidence: `data/submission-event-layout-2026-12-04/`,
`data/submission-figures-2026-12-04/` and matching Impeccable review directories.
Build and four invitation checks passed; responsive geometry and loop guards
verified. Independent desktop motion review: ship.
Latest compact/color/readability evidence: `data/submission-compact-2026-12-04/`
and `.impeccable/review/submission-compact/`; five widths and forced colors checked.

## Original white event cards restored · December 4, 2026

User reverted the poster-color experiment. Keep main/no-filters cards on their
original paper white (`#faf9f6`), dark text, muted metadata and cobalt time/hover.
No image palette sampling, color bleed, gradient edge or adaptive foregrounds.
Original 8px vertical/10px horizontal padding and full copy width are restored.
Keep original posters, painted fallback, hover tilt/shift, keyboard focus and Back.
The palette helper, decorative markup, CSS and experiment-only tests were removed;
historical evidence remains. This supersedes both earlier color-bleed treatments.
Local frontend only; no deployment/service/data changes. Evidence:
`data/card-white-restored-2026-12-04/`, `.impeccable/review/card-white-restored/`.

## Discoverable hero poster hover · December 4, 2026

Main/no-filters hero posters now have clearer resting artwork and stronger bounded
mouse parallax. Hovering freezes the ribbon's outer hit areas while the selected
picture lifts 8px, straightens, tilts up to 4 degrees and scales to 1.18 over 280ms;
exit returns over 180ms and resumes the ribbon. Keep the artwork decorative with
no links or new tab stops. The user explicitly removed the hover instruction text;
do not restore it. Preserve headline, Browse focus, short hero geometry, logo opening,
native scrolling and saved pause preferences. Touch, reduced motion and forced colors
have no new hover effect; leave, cancel, press, focus, scroll, resize, window blur and
hidden tabs reset it. Local frontend only; no deployment or service/data changes.
Evidence: `data/hero-hover-2026-12-04/` and `.impeccable/review/hero-hover/`.

## Calendar background pop · December 4, 2026

User applied the navbar's quieter hover to the calendar. Main/no-filters event-date
buttons and enabled month arrows use the same 280ms initial background squash/stretch,
settling at normal size. Only a decorative pseudo-element moves; numbers, dots, icons,
hit areas and the glass panel remain fixed. Preserve Today in both event/no-event
states, transparent 2px date gutters, 36/44px targets, calendar disclosure and date
jump/focus behavior. CSS limits the effect to fine-pointer hover with normal motion;
reduced motion, forced colors and ordinary touch layouts remain static. Forced colors
hides decoration and retains system borders/Today. Local CSS-only change, not deployed.
Evidence: `data/calendar-pop-2026-12-04/` and `.impeccable/review/calendar-pop/`.

## Background-matching navbar with jelly hover · December 4, 2026

User restored the navbar to the same color as the page, then reduced its jelly motion.
Main/no-filters shared headers are transparent and shadowless again, with the original
18px blur. Events/Courses/Sources letters stay still; only their background highlight
gets a small 280ms initial squash/stretch that settles at its normal size. Sign in
(and its Analytics replacement) retains the 420ms label pop, settling 2px up at 1.08
scale and returning in 160ms. Native links, logo and 56px resting header stay steady.
Preserve the existing shared hover/focus plate,
routes, 44px targets, wrapping, Back focus, logo handoff and opaque/forced-colors
fallbacks. Keyboard, touch, reduced motion and forced colors have no jelly movement;
interruption, click, resize and window blur reset it. This supersedes the tinted
24px-blur/shadow navbar treatment below. Local frontend only; no deployment or
service/data changes. Evidence: `data/jelly-navbar-2026-12-04/` and
`.impeccable/review/jelly-navbar/`.

## Glass navbar · December 4, 2026

User requested a glass navbar through Impeccable, with responsive React/CSS/Framer
Motion interactions. Main/no-filters shared listing/detail, Sources/submission and
owner headers retain their 56px resting geometry and logo handoff. Keep translucent
paper, 24px blur, soft shadow, stationary 44px native links and the shared decorative
highlight in `glass-navigation.tsx` (`framer-motion/mini`, pinned 14.14.0): 240ms arrival,
120ms exit, interruptible transform/opacity, immediate reduced motion and no touch
hover. Hover labels stay dark for contrast over artwork; focused/current-page labels
use cobalt on opaque pale cobalt. Preserve route/focus restoration, all four phone
actions, wrapping for enlarged text, opaque transparency/blur fallbacks and system
outlines without glass/plate/shadow in forced colors. Local frontend only; no deployment
or service/data changes. Evidence: `data/glass-navbar-2026-12-04/` and
`.impeccable/review/glass-navbar/`. This supersedes the previous transparent 18px-blur
navbar treatment, leaving the calendar's independent glass unchanged.

## Painted placeholder in event details · December 4, 2026

The same painting used in listings now fills missing/unsafe/failed-image slots in
main/no-filters event details. Preserve the shared EventImagePlaceholder and optional
EventPaper imagePlaceholder prop, decorative image semantics, organizer-link label,
cover cropping and forced-colors hiding. Valid organizer artwork keeps its existing
presentation. Evidence: `data/detail-placeholder-2026-12-04/verified-tests.log` and
`verified-live/`; local frontend only, not deployed.

## Dedicated event submission page · December 4, 2026

User moved submission out of the listing and asked for a serious presentation like
event details. Keep “Know an event that's not here?” / Submit Event after dated
events, linking to `/?view=submit-event`. The dedicated reading page uses the shared
masthead, Back control, restrained review guidance and a bordered paper form; phones
stack the introduction, form and guidance. Collect only name, Philippine date/start
time and public event link. Back, Escape and history restore the browsing context;
drafts and pending responses stay in component memory, never URL/history/storage.
Direct links bypass the logo opening. Owner/event queries retain precedence, and
hidden asynchronous responses must not steal focus. Sources can return to the draft.
Preserve all private queue, validation, rate-limit and owner-review security boundaries.
This supersedes the inline form presentation only. Local frontend change; no backend
restart, database/service change or remote deployment. Design evidence:
`.impeccable/review/event-submission-page/`; operating details: `docs/event-submissions.md`.

## Shorter hero with visible events · December 4, 2026

User shortened the main/no-filters hero to reveal Upcoming events and the start of
the listings at the bottom of the first screen. Minimum height is
`calc(100svh - 304px)`, or `calc(100svh - 368px)` below 1100px to allow for the
calendar disclosure. Desktop/tablet views up to 820px tall use compact poster
spacing and the existing short-screen headline scale. Keep intrinsic growth on
short or enlarged-text screens; do not clip hero content to force listings into view.
Preserve copy, poster motion, logo opening, Browse focus and listing behavior.
This supersedes the full-first-viewport hero requirement. CSS-only frontend change,
locally verified, not deployed. Build and 17 relevant browser checks passed; seven
viewport checks passed. At 320×640 the heading/calendar show, with the first row
below the fold. Evidence: `data/hero-height-2026-12-04/` and
`.impeccable/review/hero-height/after/ready-*.png`.

## Private event submission queue · December 4, 2026

Main now shows “Know an event that's not here?” / Submit Event after dated event
listings, before Learning & certification. Collect only event name, Philippine
date/start time and public event link. This replaces the mounted mailto suggestion
form; preserve contact/correction emails. Submissions stay private in the separate
ignored `data/owner/event-submissions.sqlite3` (optional
`COMMUNIT_SUBMISSIONS_DATABASE`). Keep explicit public-origin configuration,
private file/DB separation, strict validation/body limits, persistent abuse/capacity
limits, escaped rendering, authenticated queue access and session-bound CSRF review.
Never fetch a submitted URL. Approval/rejection is an owner review disposition;
it does not publish, collect, refresh evidence or modify listing/learning data.
Publications still require existing evidence/scope checks. Static snapshots explain
intake unavailability and make no submission calls. Owner dashboard stays at
`/?owner=analytics`; analytics period controls apply only to Website activity.

Local 5173 → 5002 API reloaded with unchanged targets/settings; observed PID 212102
must be reverified. 41 event IDs and six program IDs preserved. No installed service,
collector, schedule, protected/scheduled DB or remote deployment changes. Details,
proxy limitations and checks: `docs/event-submissions.md`; evidence:
`data/event-submissions-2026-12-04/`. No real owner credentials were read or test
submissions added to the live queue. This supersedes the earlier main submission
mailto-only instructions.

## Glass calendar and clear date gutters · December 4, 2026

User removed the white date outlines and requested glassmorphism through Impeccable.
Main/no-filters calendar has a translucent paper gradient, 18px backdrop blur and
soft shadow in a decorative layer behind details. Keep the existing 252px desktop
grid, 108px separation and 36/44px targets; narrow glass insets fit the 320px view.
Date highlights use transparent 2px gutters instead of white outlines, retaining
solid cobalt Today and keyboard focus. Reduced transparency and unsupported blur
use opaque paper; forced colors retains explicit system-colored date borders.
Evidence: `data/calendar-glass-2026-12-04/`. Local only; not deployed.

## More visible event hover · December 4, 2026

Main/no-filters event rows shift 8px right even when the mouse is centered, with
pointer-following tilt up to 4 degrees per axis. Keep the stationary wrapper,
1600px perspective, 220ms arrival and 180ms return. Existing resets, reduced-motion,
forced-colors and touch guards remain; learning cards retain their 2.5-degree tilt
without translation. CSS-only frontend change, locally verified; not deployed.
Evidence: `data/event-hover-2026-12-04/` and
`.impeccable/review/motion/event-hover/*-verified/`.

## Skip-to-events control removed · December 4, 2026

User removed the “Skip to events” control. Shared Warm listing/detail views no
longer render that link; keyboard navigation begins with the CommunIT home link.
Preserve Events navigation, Browse events and their section/focus targets. Local
frontend only; no deployment.

## Painterly event placeholder · December 4, 2026

User replaced the corporate/geometric placeholder with a text-free painting.
Use `brand/event-placeholder-painting.webp`: loose blue, sage, ochre and terracotta
brushwork on cream, generated for this fallback. The 640px WebP is 73,584 bytes and
is included in the production asset allowlist. Keep existing responsive slots,
decorative semantics and source-image failure handling; forced colors hides the
painting. This supersedes the geometric SVG below. Prompt/provenance:
`docs/brand/event-placeholder-painting.md`. Local only; not deployed.

## Artistic event placeholder · December 4, 2026

User removed the placeholder caption and requested an artistic treatment. Main
listing fallbacks now use a text-free abstract inline SVG: open cobalt arc, navy
disc and overlapping neutral circles. Keep the current responsive slots, valid
artwork and system colors in forced-colors mode. This supersedes the small logo
and “No image available” caption below. Local frontend only.

## Missing event image placeholder · December 4, 2026

Main/no-filters listing rows use the supplied 40px CommunIT mark and “No image
available” on pale cobalt when artwork is absent, unsafe or fails to load. Preserve
the existing responsive image slots, valid original artwork and decorative semantics.
Forced colors retains the caption and hides the logo. This is a local frontend
fallback, with no new assets or data changes; details retain their existing fallback.

## Event borders removed · December 4, 2026

User removed the event-listing borders. Main/no-filters rows are borderless again,
with their paper fill, large left images, typography and keyboard focus preserved.
Learning cards retain their outlines. This supersedes the subtle 1px event-border
request below. Local frontend only; not deployed.

## Stronger grey across half the screen · December 4, 2026

User clarified half the visible screen, not half the scrollable page. Main/no-filters
uses `#dfe1df` through 50svh, fading to paper by 85svh, with fixed attachment and a
100svh background image. Secondary text is `#596269` for 4.73:1 minimum contrast.
Initial paint/theme match; forced colors retains system colors. This supersedes the
earlier `#ebebe8` canvas and fade ending at 50svh. Local only; not deployed.

## Relative listing dates · December 4, 2026

Main/no-filters date-group headings show Today and Tomorrow for matching Manila
dates, updating at midnight and when the page regains focus/visibility. Other dates
retain their normal labels. Preserve exact dates in time semantics and accessible
labels, stable group anchors/order and calendar navigation. Local frontend only.

## Simplified listings with large left images · December 4, 2026

User requested event name, organizer, location and interest only, then explicitly
kept the start time and images. Main/no-filters rows now omit ongoing/end summaries,
prices, registration/review badges and separate attendance labels; full event reading
retains them. Virtual events show Online as location. Keep date groups/calendar and
one event per row. Images lead on the left, details beside them: 160x160px desktop,
112x140px at <=600px, 96x120px at <=360px, with original aspect ratios. Titles are 20px
(18px phones); supporting text is 14px. A subtle full 1px border blends 65% of the
border token with paper; forced colors uses ButtonBorder. This supersedes earlier
16px titles, small right-side artwork and borderless event rows. Learning cards and
hero remain unchanged. Local frontend only; no Vercel deployment.

## More prominent grey canvas · December 4, 2026

User requested a slightly stronger grey background. The adopted main/no-filters
canvas is now `#ebebe8`, fading to the existing `#faf9f6` paper by 50svh. Initial
paint and main browser theme match. Preserve the single-event rows and forced-colors
system palette. Local only; Vercel has not been redeployed.

## One event per row · December 4, 2026

User requested a single-column event listing. The adopted `no-filters.css` now
shows one full-width event per row within each date group at every viewport size.
This supersedes the earlier paired-event layout for main and its shared comparisons.
Preserve the separate learning-card grid, calendar, card spacing and date order.
Build and 17 calendar/learning browser checks passed; live local layout checks at
1440/1280/1100/1024/820/390/320px passed. Evidence:
`data/single-event-rows-2026-12-04/`. Local frontend change; no remote deployment.

## Asset-ready logo opening and banner removal · December 4, 2026

User removed the saved-listings banner and requested a longer opening to avoid the
post-logo stutter. Preserve its removal from listing/detail and Sources views. Main
now holds at least 2.2 seconds and waits for saved events, fonts, navbar logo and visible
hero images to decode; failed-image replacements are rechecked after layout settles.
The readiness limit is five seconds plus the 600ms handoff. Below-fold lazy images
do not block it. Poster motion coordinates must be prepared underneath the opening,
so dismissal starts motion without a position jump. Preserve quiet-mode immediacy,
direct-link bypass, once-per-tab v2 behavior, no Skip, inert content and resize handling.
This supersedes the earlier 1.4–1.8-second hold / 2.4-second total and banner requirements.

Live static site: https://communit-ph.vercel.app, project `communit`, deployment
`dpl_2KFMfruJCKPrbiA6iKdfCyVYGt32`. It reuses the 04:10 PHT public snapshot unchanged.
61 beta checks passed (one intentional skip), five static checks passed locally and live,
and delayed-asset measurements confirmed the corrected handoff. Evidence:
`data/brand-loading-assets-2026-12-04/`; details in PROJECT_CONTEXT and DESIGN.
No backend, collection, DB/service change or installed dist overwrite.

## Frontend-only snapshot preview · December 4, 2026

User requested Vercel deployment without a backend, displaying a snapshot of the
current public listings. Built and tested `data/vercel-static-2026-12-04/deploy` from
public GET responses captured at 03:30 PHT: 41 retained events (15 Upcoming), six
learning programs, seven community sources and three platforms. No SQLite/private
owner data is in the deployment. Capture does not advance source verification.

Normal local/backend builds retain Sign in and analytics. The explicit static build
uses saved JSON, its own timestamped cache, a visible capture notice, no owner/session
or analytics calls, and an explanatory owner-unavailable page. Existing browser expiry
rules remain. The hybrid frontend/vercel.json is preserved; generated static output
has a separate config with no backend proxy/functions/schedules. See
`docs/vercel-static-preview.md` for capture/build/test/deploy and limitations.

Static browser checks: five passed at 1440/390/320px with zero API/mutation calls.
Normal beta: 52 passed initially, then all four trace-output collision cases passed
on isolated rerun; one intentional skip. Snapshot tests now have separate artifacts.
Eleven existing Vercel preparation checks passed. Build/output and screenshots reviewed.

Published to https://communit-preview.vercel.app using the authenticated Vercel CLI
as zittozzz in zittozzzs-projects (Hobby). Project communit-preview; deployment
dpl_A5y3ZtscYPXX4MiApfZWZsP8xF3o reports READY. This is an account-owned production
static deployment, not an expiring temporary claim. No backend/functions/schedules
were deployed. All five browser checks passed again on the live production URL;
deployed JSON hashes match the snapshot and API/private paths return 404. Metadata
and HTTP verification are under the capture directory. Local API,
collector/timer, database targets and installed frontend/dist remain unchanged. No
Git commit or push. Preserve unrelated uncommitted work.

## Free-only cloud preparation · December 4, 2026

User plans Vercel UI + Azure for Students with no out-of-pocket spending. Local
preparation is in `docs/azure-vercel-beta.md`: source-only export, read-only snapshot
comparison, Vercel routing/origin guard and inert Azure VM templates. None are deployed
or installed. Keep existing served/scheduled/production databases, overlay and local
services unchanged. Cloud provisioning needs verified student eligibility, full cost
fit and spending protection; do not assume permanent free hosting or a paid fallback.

The two snapshots have 21 unresolved difference categories. Export tools preserve them
separately and never merge/publish; review IDs, history, holds, expiry, retirement and
manual entries before creating a new shared cloud listing DB. Owner config/analytics
remain separate. No collection on page load. The cloud API and collector have separate
activation gates; a persistent timer can catch up immediately when enabled.

Verification: 1,450 Python tests plus 16 subtests; 56 beta browser passes, one intentional
skip; independent export build byte-identical to beta; disposable Gunicorn smoke with
41 public events and six programs. Evidence: `data/cloud-prep-2026-12-04/`. Actual cloud
routing, auth, TLS and Chromium resource fit remain pending. The real owner config now
exists with mode 0600 (contents not read), superseding the password-pending note below.

## Owner-only analytics · December 4, 2026

User requested built-in first-party analytics and Sign in in the main navbar. Only
one locally provisioned owner (`zittomiguel`) is supported; do not add public signup.
The password has not been supplied or generated: set it through `backend.owner_setup`
in a local terminal. Private config and analytics/session data stay under ignored
`data/owner/`, separate from all listing/overlay/scheduled databases. No default password.
Preserve origin/JSON/CSRF checks, scrypt, revocable expiring sessions, persistent limits,
storage separation, browser opt-out and DNT/GPC. See `docs/owner-analytics.md`.

Main adds Sign in / authenticated Analytics and owner pages at `/?owner=sign-in` and
`/?owner=analytics`. Below 600px the main header shows the supplied logo alone, retaining
its accessible CommunIT name and the four navigation actions. This supersedes the
three-link navbar/phone-wordmark instruction only. Preserve the public design and data.

Local 5173 → 5002 API was reloaded for this backend feature; observed PID 165720 must
be reverified. Existing event DB/profile/read-only learning overlay remain unchanged;
41 public event IDs and six program IDs preserved. Owner config is still pending the
user's local password setup. Analytics flag is enabled but localhost collection stays
off; origin is exactly `http://127.0.0.1:5173`. No installed service/timer or production
DB changes. Activation evidence and pre-reload backup: `data/owner-analytics-2026-12-04/`.

## Beta cleanup and current checks · December 4, 2026

The user requested cleanup before beta testing. Sixteen rejected November 28 experiment implementation files were removed after matching their recorded hashes. Their manifest/decision record and local recovery bundle remain; this supersedes the earlier instruction to retain those archived implementation files. Preserve current development prototypes, shared legacy dependencies, design evidence, databases and benchmarks. See `docs/design-cleanup.md`.

Production public assets are explicitly listed in `frontend/vite.config.ts`; add new main-app assets there. Development still serves retained prototypes. `npm --prefix frontend run test:beta` builds into disposable `data/beta-build/` and runs current main-app fixture checks against its own production preview on 5180. It never overwrites installed `frontend/dist` or needs a backend. Historical `test:e2e` suites are not all current-main gates. RUN_LOCAL is consolidated; prior instructions remain in `docs/archive/run-local-before-beta-2026-12-04.md` as history only. No installed services, scheduled/served database targets or collection policy changed.

## Automatic learning review and publishing · December 4, 2026

The user requested automatic review. Discovery now feeds a separate bounded verifier for AWS Student Rewards, Microsoft Applied Skills Azure management tasks, and IBM SkillsBuild Getting Started with Generative AI. `backend/learning_review_policies.json` holds versioned, reviewed official content scopes and fingerprints; new/changed terms never update those fingerprints automatically. Fresh matching evidence publishes or refreshes; changed/missing terms suspend; transport failures never refresh timestamps or revive holds. Seven-day expiry and manual dismissals remain authoritative. Unsupported candidates stay internal. Cisco remains disabled/unreadable; GitHub voucher availability remains account-dependent and unpublished. Preserve AWS age/institution/profile/21-badge conditions, Microsoft not-AZ-900 distinction and IBM badge wording. AWS and Microsoft are pinned first, with explicit benefit labels.

The existing 06:00 Manila collector inherits the three policies from `sources.community.json`; installed units and its database were not redirected. Main 5173 → API 5002 now uses `data/learning-auto-review-2026-12-04/preview.sqlite3` and `sources.json`. API PID observed 155827; reverify before acting. It explicitly sets `CTF_LEARNING_REVIEW_DATABASE` to `data/search-motion/local-preview.sqlite3`: a read-only overlay of automatic learning results only. Before a scheduled policy's first attempt, use the preview's verified snapshot; afterward scheduled approvals/holds/expiry are authoritative. Unreadable configured storage hides automatic offers. Event/manual program data never cross this boundary. No collection on page load. This supersedes earlier statements that learning results cannot reach the preview automatically; the event databases remain separate.

Activation preserved all 41 public event IDs and added three programs (six total). Prior snapshot retained. Verification: 95 backend tests, production build, nine browser tests, desktop/phone live checks. Evidence and activation metadata: `data/learning-auto-review-2026-12-04/`; operating details: `docs/learning-auto-review.md`. Protect the production database and installed job boundaries as before.

## Illustrated learning cards adopted · December 4, 2026

The user approved the completed Learning & certification cards for main. `/` now mounts `WarmApp refined noFilters learningCards`, imports `learning-cards.css` after `no-filters.css` and uses `data-learning-cards`. Keep the event-list alignment, two equal cards where space permits, single column on narrow views, 128px official image headers, complete 1px outlines and 16px body padding. Each card retains eligibility, benefit, availability, disclosure, official action and checked date; TESDA's catalogue stays verbatim in its disclosure. Main links stay on `/` with no prototype footer; `/prototypes/learning-cards.html` remains available. Shared self-hosted artwork/provenance stays under `frontend/public/prototypes/learning-cards/`.

Validation/expiry and event/calendar boundaries are unchanged. This frontend adoption performs no new asset retrieval, program verification refresh, collection, backend restart, service/database change or remote deployment. Main evidence: `.impeccable/review/learning-cards-main/`; design/history: `docs/learning-cards-prototype.md`. Adoption validation: production build and all 20 global-opportunities, listing-calendar and brand-loading browser tests passed. Built output retains all three approved images byte-for-byte. Main captures at 1440, 390 and 320px match the approved prototype. Live checks at 1440, 390 and 320px passed image loading, keyboard disclosures, overflow, main home/Courses links and Sources return; forced colors and runtime checks passed. Visual review: ship.

## Learning discovery review queue · December 4, 2026

The user requested automatic discovery with review before publication. The
community profile now admits AWS student, IBM credential, GitHub Education and
Microsoft credential directory watches; Cisco stays disabled after unreadable
public catalog rendering. Existing Microsoft Skills Hub joins the durable queue.
Preserve candidate observations, revisions, review history and the distinction
between directory observation and primary-page reading. Failures never refresh
primary evidence; changed evidence reopens review. Watches cannot publish or
withdraw public listings, and review dispositions do not grant publication.
Individual supplied references are not discovery seeds. The existing 06:00
Manila job inherits source definitions without unit/database changes; served and
scheduled snapshots remain separate. See `docs/learning-discovery.md` and its
qualification summary. Keep the queue internal and ISC2 existing-holders-only.

## Automatic AWS and city-edition collection · December 4, 2026

The user requested automatic detection of the four non-Drupal benchmark references. Keep Drupal outside this enhancement; no blanket Drupal exclusion was requested. Community collection now admits the recurring AWS Builder Philippines directory and AI Build Day city-edition calendar, never supplied individual event URLs. AWS rendering must follow normal robots/access/cooldown checks, use an anonymous disposable browser, and fail closed on login walls, challenges, changed markup or missing dependencies. The site's explicit anonymous login_required return may resume the original public route once without credentials or login submission. Keep page/time budgets and distinguish incomplete, failed and healthy-empty directories.

AWS details require self-canonical UUID identity, visible explicit zoned schedule, public event-owned Philippine location and hosts/About content. Closed controls override invitation prose. Hidden addresses, unknown prices and unverified signup stay explicit. Match AWS UUIDs to existing manual rows without duplicating them or losing history/retirement identity; manual reviewed-submission sources themselves still never fetch or refresh. Lipa's ended reference is supported by the detail parser but absent from the current directory, so no four-of-four historical discovery claim. AI Build Day is detected for policy screening; paid training without verified subsidy stays stored and publicly excluded. Qualification metrics must apply those public exclusions and stable platform identities. Existing Luma discovery handles the renamed buildathon.

Installed services, databases and the 06:00 Manila schedule remain unchanged. The next scheduled process inherits these source definitions; the served preview is still the older independent snapshot. No silent synchronization or individual-event seed is authorized. Evidence and requirements: PROJECT_CONTEXT, RUN_LOCAL and `docs/collector-upgrade-2026-12-04.json`.

## Animated logo handoff · December 3, 2026

User requested a more expressive loading screen, referencing Framer and Mobbin, and explicitly removed Skip. Main now draws the supplied C, assembles the two figures and reveals the wordmark, then carries the identity into the actual navbar location as the neutral backdrop fades. It holds for 1.4–1.8 seconds and hands off over 600ms, at most 2.4 seconds total. Reduced motion/forced colors show a static identity and immediate completion when ready; direct links still bypass. The v2 session key lets existing preview visitors see this revision once. Resizing or changing motion preferences during the handoff completes it safely. This supersedes the previous skippable opening. No collection, backend or service changes.

## Logo loading screen and hero copy · December 3, 2026

Main now opens with the current supplied C/i/t logo and CommunIT wordmark once per tab session (`communit:brand-opening-seen:v1`). It is skippable, uses the existing grey-to-white canvas, and waits 1.1–2.4 seconds for saved listings before a 220ms exit. Reduced motion/forced colors show a static mark with no minimum wait or transition. Direct event, Sources and fragment links bypass it. The page loads underneath with inert content; keyboard skip restores home focus, and hero typing/posters wait for dismissal. No collection or service changes.

Hero supporting copy is now “Tech meetups, workshops and competitions across the Philippines.” The repeated line below Browse events is removed. This supersedes the older exact supporting-copy rule. Implementation: `frontend/src/brand-loading.tsx`/`.css`, shared hero and typing hook. Evidence: `.impeccable/review/brand-opening/`; browser coverage in `frontend/e2e/brand-loading.spec.ts`.

## Adopted compact calendar layout · December 3, 2026

The user approved the completed no-filters prototype for main. `/` now mounts `WarmApp refined noFilters`, imports `no-filters.css` after `warm-refined.css`, and has `data-no-filters` on the HTML root. This supersedes the prior main search/filter/date-chip presentation. Keep the tighter cards, 252px desktop calendar with 108px gap, highlighted event dates and solid cobalt today. The calendar jumps to the existing Manila day group without filtering; below 1100px it is a collapsed disclosure above the list. No supporting listing sentence, Today line, visible result count or calendar helper text. Navbar: Events / Courses / Sources without underlines; section/home links stay on `/`, and main has no prototype footer. Greyish-to-paper fixed gradient is restored; hero and supplied C/i/t logo remain.

The separate learning programs, submission form, saved taxonomy/evidence, detail/Back, retention and data boundaries remain. Previous design archived under `docs/archive/design-before-calendar-2026-12-03/`; current DESIGN.md, sidecar and main surface brief describe adoption. Comparison route `/prototypes/no-filters.html` remains. No collection, backend restart, database redirection, installed service changes or remote deployment.

## Reviewed Ignite and AWS additions · December 3, 2026

## Supplied finished C / i / t logo · December 3, 2026

The user supplied a finished deep-blue mark, superseding the earlier generated sketch interpretation. Shared Warm and Sources headers now use `frontend/public/brand/communit-cit.svg`, an authored vector reproduction with a thicker rounded C and compact i/t figures. Matching `communit-cit-32.png` and `communit-cit-64.png` serve as main favicons. Preserve the 36 × 36px footprint, wordmark, exact accessible CommunIT home name and 56px header. Prior assets remain for reference. See `docs/brand/community-logo.md`.


The user explicitly requested the Microsoft Ignite digital-lab offer and AWS re:Invent Watch & Build Party CEBU Philippines. Both are **reviewed submissions**, not new recurring source admissions or discovery seeds. Preserve this distinction. `reviewed_submission` sources must declare `collection_tier: manual`; the normal collector records `manual_review` without fetching or advancing event/program verification timestamps. These two sources exist only in the new preview profile, not the community/scheduled profile.

AWS event `fabb495ecb3cc94acea22dae` was freshly verified through the anonymous public directory and its self-canonical detail page: December 4, 2026, 09:00–19:00 UTC+08:00, DICT 7 Mandaue Conference Room, Mandaue City; free, registration closed. The disabled registration control overrides older invitation prose. No login or registration was performed. The explicit `venue` fact and its primary-page quote now support event reading; never fabricate Schema.org evidence for a manually reviewed location.

Microsoft offer `d77d672106e51f6af3bcdb7d` is free remote digital-attendee lab access, not the ended conference or a certification voucher. Official terms say 25 labs during Ignite and 30 days afterward. The official site distinguishes online November 17–19 from overall November 17–20, so `deadline` remains null and the public label says exact cutoff unconfirmed. `review_before: 2026-12-19` is a conservative internal publishing horizon, not an organizer deadline. The existing seven-day verification limit applies independently. Manual entries never refresh themselves; changed/expired terms need review.

Main 5173 → API 5002 now uses `data/ignite-aws-additions-2026-12-03/preview.sqlite3` and its `sources.json`, which extends the previous preview profile. Observed API PID 114223 must be reverified. Previous snapshot retained. Installed services, scheduled database and protected main database untouched. The scheduled collector still writes a different database; these manual additions are not automatically synchronized or scheduled.

Evidence: `data/ignite-aws-additions-2026-12-03/`; durable reviewed facts: `docs/ignite-aws-reviewed-additions-2026-12-03.json`. Full automation still requires bounded anonymous AWS browser discovery/detail parsing, Microsoft official-benefit verification from recurring roots, failure/expiry/deduplication checks, isolated qualification, profile admission and an explicitly coordinated served/scheduled database. No individual reference URLs become automatic discovery seeds.

# IT_Community_PH repository guidance

## C + i + t logo · December 3, 2026

The user replaced the laptop direction with a rough C / two-people sketch. Main now uses an open cobalt C around a shorter junior i and taller senior t with open arms, displayed at 36 × 36px, plus matching PNG favicons. The existing wordmark, accessible CommunIT home name and 56px header remain. This supersedes the laptop logo guidance below; previous assets remain for reference. Master, prompts and asset paths: `docs/brand/community-logo.md`.


## Laptop community logo · December 3, 2026

The user requested trying their supplied laptop illustration as the site logo. Main Warm and Sources headers now use a simplified navy laptop / teal community mark with transparent surroundings, displayed at 44 × 32px beside the existing wordmark. Main uses matching PNG favicons. Preserve the exact accessible home-link name CommunIT and 56px refined header. The original two-note SVG remains for historical presentations. Asset provenance and prompt: `docs/brand/laptop-logo.md`. This supersedes older main-logo guidance only; no data or service changes.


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

## Current main design · December 3, 2026

**Latest adoption:** the user integrated the full cobalt refinement into main. `main.tsx` mounts `WarmApp refined` and imports `warm-refined.css`; the root has `data-warm-refined`. Main home links remain `/`, with no prototype footer. Preserve the full-screen side-arc hero, exact supporting copy “Tech events across Philippines”, Upcoming events heading, absent Pause/Play control, transparent 56px sticky glass header, viewport-fixed warm-to-paper gradient, and compact borderless 16px-title cards with natural-ratio artwork. This supersedes earlier neutral/Pause/card-size instructions below. Root DESIGN and sidecar document the adopted refinement.

The user adopted the completed neutral `warm-discovery` presentation as the canonical main site. `main.tsx` mounts `WarmApp`; `/prototypes/warm-discovery.html` uses the same exported component through its own entry. Main home links use `/`, and main never shows prototype navigation. `neutral-init.js` applies the fixed canvas; prior appearance preferences are preserved. Root DESIGN.md and `.impeccable/design.json` now describe this system; the previous design is archived under `docs/archive/design-before-neutral-2026-12-03/`.

This newer decision supersedes the older visual/layout instructions below about the FDE intro, colored planes, logo opening, light/dark toggle, Filters tray, dropdown panels, Upcoming/Past tabs, repeat directory entrance and static card thumbnails. Preserve the adopted centered hero, quiet moving poster arc with Pause/Play and reduced-motion/offscreen suspension, magnetic Browse CTA, visible search/date chips and sidebar filters, upcoming-only browse, one-time card reveals/tilt, and full-page reading with exact Back restoration. Retained Past direct links remain supported. All data, evidence, geography, retention, collection/service and repository safety boundaries below still apply. Older design-specific tests are historical expectations; current behavior is covered by the route-parameterized warm discovery/date/motion tests plus canonical link/contact/retention checks.

The December 3 listing refinement replaces the card Philippines badge with the confirmed start time in Asia/Manila, without a visible PHT suffix. Date-only events omit the time; geography stays in event reading. Each date group independently fits two cards per row when space allows and collapses to one column on narrow screens. Preserve stable same-day ordering and full wrapping titles. The interest and attendance filters are now independent native details/summary collapsible sections, initially closed with the selected choice visible in each heading. Expanded choices apply immediately and stay open; per-filter All options or tapping a selected choice reset that filter. Date chips retain second-tap clearing.

The hero now types “Find your next community”, deletes only “ity”, then types “IT” to finish “Find your next communIT”. Keep the fixed two-line footprint and one-time sequence, shared Pause/Play, offscreen/hidden suspension and static reduced-motion/forced-colors result.

## Start here

- Read [PROJECT_CONTEXT.md](PROJECT_CONTEXT.md) before making changes. It records the latest verified state, completed work, limitations, and evidence paths.
- `DESIGN.md` is the compact token/map guide; consult `.impeccable/design-full.md` for its detailed current rules and `.impeccable/design.json` for component/motion metadata. Impeccable uses the user-selected code-first build preference.
- Use [RUN_LOCAL.md](RUN_LOCAL.md) for preview setup, startup, shutdown and checks from the repository root. Fresh clones need an explicitly supplied populated saved snapshot; routine setup must not use the main database, live collection or installed services.
- Inspect the current code, `git status`, and relevant configuration. This checkout contains substantial uncommitted work; preserve changes unrelated to the user's task.
- Use `sources.community.json` for broad community collection tests; it excludes the legacy individual AWS seed and applies profile-local qualification decisions. Follow the source-admission rules in `docs/source-index.md`. Reconcile full profile membership before partial collection; never delete historical sources/events for exclusion. Deployment defaults remain separate. Keep benchmark scoring inputs outside runtime discovery.
- Treat the handoff as a dated checkpoint. Verify current files, database selection, and running processes before acting; do not assume recorded counts or process IDs are still current.

## Scope and data boundaries

- The user adopted the **FDE-inspired intro and directory** as the canonical main app on **5173** and in production. `frontend/src/intro-board.tsx`/`.css` wrap the shared ExploreBoard listing/detail presentation. `main.tsx` mounts `AppearanceBoard`, which supplies `SourceSharingBoard`; the source wrapper keeps IntroBoard mounted and supplies Sources & method in the intro masthead and its reading page without a preview flag. Root DESIGN.md and `.impeccable/design.json` document the current system. The earlier 5176 preview server now serves the same main design. The older Minimal/Expressive/Compact comparisons are archived; preview flags no longer select alternatives. Preserve the shared controller, evidence semantics and API.
- The first viewport starts with an off-white introduction, two oversized, offset mint/pale-blue rectangular color planes and a decorative event-artwork showcase. The adopted dark appearance uses the matching navy canvas and dark mint/blue planes. This replaces the FDE-inspired concentric rings at the user's request; keep the background static, noninteractive and hidden in forced colors. Preserve the clear headline area and existing showcase/layout. The masthead and headline share a 1440px maximum container and matching side padding. A compact **Scroll to browse events** cue uses 13px/600 text and an 18px arrow on a transparent layout row, below the previews on desktop and between copy/previews on phones. It never floats over content. After 48px of native scrolling it fades and moves down 6px over 180ms ease-out, then hides without changing layout; it returns near the top. Reduced motion/forced colors switch immediately. It replaces the old wide sticky lane and tiny decorative intro-footer slogans. Keep it noninteractive; do not restore the Explore events button or make the showcase clickable. No calendar is shown. Preserve reduced motion and focus transfer, native wheel/touch and browser history restoration. Reading hides the intro; Back restores the selected card and original board scroll. The requested logo opening now precedes this intro once per tab session: two notes gather into the existing CommunIT mark over a 2200ms sequence, followed by an 800ms logo-to-masthead handoff, with Skip intro available. The user rejected the map loading/welcome versions; do not restore them. This user-approved brand opening is independent of the board cache. Direct event/source links bypass it. See `docs/first-open-screen.md`. See `docs/intro-preview/README.md` for the adopted reference record.
- The rejected map hero/background experiment and superseded Minimal/Expressive/Compact comparisons are archived under [`archive/design-experiments/2026-11-28/`](archive/design-experiments/2026-11-28/README.md), outside active source/test roots. `main.tsx` renders the adopted IntroBoard through SourceSharingBoard; `VITE_MAP_HERO_PREVIEW`, `VITE_DESIGN_PREVIEWS`, `heroBg` and `design` do not activate archived UI. Do not restore these alternatives without a new user request. Keep the current hero, shared controller and canonical DESIGN/sidecar intact. The [deletion reminder](docs/design-cleanup.md) inventories the source archive, older captures retained in place and shared legacy dependencies that need a separate cleanup; no automatic deletion is scheduled.

- Public brand: **CommunIT** (exact accessible home-link name), using the two-note cobalt/white SVG. Browser title: **Tech Board | CommunIT**, with the matching favicon. Preserve repository/package names and URLs and the visually hidden **Tech events** H1. The intro has a compact CommunIT identity and Philippine Time above “Find tech events.” in the largest cobalt type and “Meet your community.” in smaller navy type. The scope reads “Across the Philippines and online.”, followed by “Browse meetups, workshops and competitions. Find something to learn, people to meet, and a reason to show up.” The directory repeats its 650ms fade-and-rise (opacity .35 to 1, translateY 24px to 0, cubic-bezier(.16,1,.3,1)) whenever it enters from below after the visitor has scrolled back to the hero. Observe the stationary directory container and animate its inner content so motion cannot retrigger the observer. Rearm only when the directory is fully below the viewport; filters, list browsing and detail return do not replay it. Cancel the active entrance when leaving for the hero, opening a detail, hiding the tab or changing to reduced motion/forced colors. Quiet modes stay immediately visible. The directory heading is “The event board.” with “Browse by date, or filter by interest and how you’d like to attend.” underneath. This identifies the browsing surface without repeating the hero’s invitation. Preserve the generous heading row (144px minimum desktop, 104px minimum at 760px and below, growing for wrapped copy), responsive 28–46px desktop / 26px phone title, muted supporting text and Back to intro aligned right. The visible H2 remains the controller’s fallback focus target. Do not restore the old navbar, tagline or intro robot. Search, interest, attendance and the two section tabs all belong in the Filters reveal beside the event count. Phones place search above the dropdowns and tabs. Keep footer **Philippines · PHT** accessible as **Philippines, Philippine Time**; dates use Asia/Manila.
- Reuse the existing collector, storage, normal API and selection paths. Preserve existing CTF behavior. The selected Explore design uses a full-viewport intro, full-width discovery canvas with light and navy appearances, navy/cobalt palette, self-hosted Manrope and geometric topic artwork. A dedicated event reading view replaces the permanent list/detail split. Keep native page scrolling and full wrapping titles/metadata. The user requested Framer, Three.js, Skiper UI and React Bits as craft references, prioritizing fast event discovery with expressive details. CommunIT-prototype.html and Compact are historical visual references. Implement React components and canonical CSS; no iframe or DOM-reparenting script.
- Use an explicit preview/test database for development. Protect `data/ctfinder.sqlite3` (the main/production database); do not modify it, deployment services, or schedules without user authorization for that action.
- Starting the backend can initialize schema and register source metadata. Set `CTF_DATABASE` explicitly before starting it, even for UI checks.
- User-approved daily collection now uses the installed `ctfinder-ph-collect.timer` at **06:00 Asia/Manila**, with persistent catch-up. Its service points at this CommunIT checkout, `data/search-motion/local-preview.sqlite3` and the community-derived `data/local-preview-sources.json`; the database is the current scheduled working board. Reverify the running API and installed unit before changes. `scripts/install-collection-timer.py` stages or explicitly installs collector-only units with an explicit existing database; use it instead of the legacy all-services installer for this board. Routine preview setup must not reinstall services or silently redirect this job. Browser reload only reads saved listings. See RUN_LOCAL for checks and evidence.
- Do not run discovery merely to test display changes. When collection is requested, use the authorized public-source workflow and an isolated database. No paid APIs or logged-in Facebook scraping.
- Preserve frozen benchmark artifacts and original scores. Known-reference regression checks are not blind evaluations. Never seed runtime discovery with benchmark titles, individual event URLs, expected answers, or replay fixtures.
- The November 29 backend upgrade provisionally adds ICT Davao’s recurring homepage/calendar and AICD’s upcoming directory: 19 enabled / 21 disabled community routes. Preserve their bounded selectors and normal primary-page verification. Manual contribution review is due December 29, 2026 (no automatic expiry); strict unflagged qualification remains unestablished. ICT Davao has a dated public contribution with venue/ticket review notes; AICD remains an internal lead until its own event day is resolved and in range. See `docs/backend-upgrade-source-admission-2026-11-29.json`. Evolve has no admitted recurring route; do not seed its individual event URL or infer its online build year from the finalist stage.
- Labelled primary event facts require a self-canonical page, unique heading and explicit event-owned schedule/location or country-round sections. Keep application windows separate from competition dates; an unresolved “between” demo-day choice is not a continuous event. A publisher root may expose its same-host featured-event canonical, which must still be fetched normally. Linked ticket terms require matching title/day and permitted reads; failed ticket checks leave price/signup unknown without discarding a verified event schedule.
- Community Luma price may use explicit free metadata only for public free ticket types without conflicting admission/payment prose. Event-level manual payment can establish paid admission without choosing a promotion or extra software cost; multiple ticket routes retain per-ticket facts and a review note. “Book by” may resolve a missing year only from the event’s own confirmed year within 90 days; conflicting widget/prose cutoffs remain unresolved. Meetup zero capacity is not evidence of a full event: only an ACTIVE event’s own enabled Attend action with matching identity and valid RSVP count can establish open signup. Preserve CTF gates and unknown fees.
- Keep discovery free-only. Community search rotates generic Philippine regional and nationwide groups by Manila date; month/year templates derive from the current listing window. Native Luma search uses only the fixed anonymous public category-search endpoint and existing primary-page verification. Preserve bounded/incomplete, blocked and rate-limited outcomes. Deferred search URLs may resume from recent source reports within existing host/page limits; never treat saved search hints as verified facts or inject benchmark references into that queue.
- Luma calendars without a slug may be visibly linked as `/calendar/cal-…`. Follow only the supplied link whose ID matches the event, then verify the fetched calendar identity normally. The unwrapped calendar metadata is supported only on `/calendar/[...calendarId]` with matching route/query/calendar ID, public access level and `has_access: true`. Keep malformed/unreadable directory responses distinct from healthy empty results. This does not auto-admit a publisher monitor, bypass PH/topic/CTF gates, or equate closed signup with an ended event. See `docs/benchmark-luma-nj609xeu-2026-11-29.md`.
- Public Luma directories are bounded discovery slices. Preserve pagination/unsupported-link warnings and distinguish unreadable schemas from healthy empty results. Matched public calendar links can yield publisher candidates even when their event is rejected; candidates never become monitors automatically. Use `backend.discovery_trial` with a new output directory and read-only baseline for source qualification, then apply the admission rules before changing the community profile.
- Agora's broad international directory is disabled by the November 29, 2026 Philippine-only scope decision, superseding its provisional monitoring period. Preserve its qualification evidence and parser; re-enabling requires a new scope/admission decision. Its configured HTML container/card/link selectors apply only at the recurring root, then normal detail/Luma verification supplies facts. Preserve errors for missing/ambiguous markup or unexplained zero cards; do not fall back to archive crawling or seed individual events/host profiles. See `docs/agora-source-admission-2026-11-28.json`.
- Community Luma offline events may establish PH scope from their own Philippine-city and event-format title, unless explicit foreign/conflicting event-location evidence overrides it. Retain the title citation and keep the exact venue unconfirmed in a public review note; venue uncertainty alone does not move a confirmed upcoming schedule out of Upcoming. Never borrow organizer addresses or calendar membership. Fresh successful verification clears legacy country uncertainty through normal revisions; failed reads retain saved evidence. Preserve the separate CTF gates.
- The user-selected community scope is **Philippine community events, in person and online** (November 29, 2026). `sources.community.json` uses `listing_scope: philippines`: exclude saved `geography: international_online` from public listings/permalinks and new collection admission; preserve historical rows, IDs, revisions and source records. Keep legacy CTF records without geography under their existing admission gates. The main frontend sanitizes old v2 caches and live responses before display. Disable Devpost, Conf42, Global Hack Week and Agora in this profile; remove Cerebras and worldwide search groups. Preserve PH city/community monitors. Deferred hints from a different listing scope cannot resume. `online_scope: public` remains for eligible Philippine-grouped online events without inventing worldwide access. Preserve unknown geographic eligibility in a public review note; never infer worldwide entry, free price or open signup. Explicit geographic restrictions, unreadable required evidence and foreign in-person/hybrid venues remain excluded by the applicable verifier. Eligibility review alone does not move a confirmed upcoming schedule out of Upcoming. Default CTF/deployment scope remains unchanged.
- Luma's explicit `zoom` location type establishes online attendance alongside `online`, `virtual` and `meet`; use the same supported types for community scope and format extraction. This does not relax geographic exclusions, CTF admission or unknown signup/price/eligibility. Tutorials Dojo is an explicitly requested, qualified recurring public-calendar monitor with a matched calendar ID; no individual webinar is a runtime seed and publisher candidates still require admission review.
- Already-admitted community Luma online events may group under PH when their own original `event.timezone` is exactly `Asia/Manila`, with no onsite ticket option or nonempty event address/coordinates. This is a user-approved scheduling group, not proof of a Philippine venue or entry eligibility. Preserve online format, eligibility review, a citation to the original event timezone, and all existing admission/CTF/restriction gates. Normalized display dates, UTC+08 offsets, other zones and calendar/host timezones do not qualify. Keep identity region independent of this display grouping so re-verification preserves saved IDs, first-seen timestamps and revisions; fresh verified timezone removal clears the grouping, while failed reads retain saved evidence.
- Keep useful local databases and verification output under ignored `data/` paths. `/tmp` is suitable for disposable tests, not the only copy of a useful snapshot. Do not commit databases, credentials, or captured private data.

## Event behavior

- User-approved retention: physically delete operational event rows and their announcements, revisions, discovery links and event/publisher relationships seven days after the confirmed end. For a date-only end, retain that entire Manila day and seven full following days; delete from midnight on end day + 8. If the end is absent, use the event’s own start/competition calendar day in Asia/Manila with the same day + 8 rule, even for a timestamped start. Do not substitute deadlines, parent schedules or observation timestamps. Conflicting/postponed, malformed or reversed ends do not permit guessing a deletion date. Keep only opaque identity/platform retirement hashes to prevent collection from reintroducing deleted events; distinct editions remain eligible. Cleanup runs on API startup, public listing/permalink reads and before/after normal collection. It is due at the threshold and executes on the next maintenance trigger; no independent timer/service is installed. Apply preview cleanup only to a new isolated copy; the main database still requires explicit authorization. Historical snapshots, frozen benchmarks and collection reports are not erased by operational event retention.
- Sanitize public responses and version-2 cached boards before display; discard version 1. Remove expired entries from an open board/cache on the expiry timer and focus/visibility return. Expired/hidden event links show unavailable, never another selection. Public review notes and evidence semantics remain intact for retained dated events.

- Use visible cobalt keyboard focus, white/cool-gray controls and topic tints in light mode, with the adopted night tokens and brighter blue focus in dark mode, consistent with DESIGN.md. Preserve native wheel/touch behavior and immediate Back scroll restoration. Keep row thumbnails static; only the large detail cover responds to fine-pointer hover. Do not transform scrolling/sticky ancestors. Respect prefers-reduced-motion and retain a usable forced-colors fallback.

- Sort the main directory as one Philippine community list by the Manila calendar date displayed on each card, newest first in **Past**, earliest first in the other tabs; unknown/conflicting event dates are excluded from the public projection. Signup status and price do not affect order. Preserve stable order for same-day ties and keep deadlines distinct from event dates. Optional legacy comparisons may retain geography groups.
- After section/search/attendance/interest filtering, group the combined main list by the displayed Manila event day, excluding unresolved/conflicting event dates and empty groups. Reuse eventDay and preserve stable same-day ties; deadlines never determine grouping. Day headings scroll naturally with the page. Do not restore separate PH/international sections. Each PH card has a prominent **Philippines** badge (cobalt, pin), with a tinted fill, full border and wrapping 12px bold text. Use only saved geography; omit the badge when unknown. Labels/icons remain distinct without color, including forced colors. Attendance and eligibility notes remain independent. The adopted main layout omits the weekly calendar at the user’s request. Retain shared week calculations for legacy presentations without rendering the calendar in IntroBoard.
- Preserve date-only precision. Use Asia/Manila calendar days; do not invent start times or deadlines. Keep conflicting dates unresolved.
- Main cards with saved `status: live` show **Ongoing · Ends [confirmed end]** so an older start date is not mistaken for an expired event. Use the event's own end, format explicit timezone-aware times in PHT and preserve date-only precision. With an absent, malformed, ambiguous or reversed end, show only **Ongoing**. Do not substitute registration/submission deadlines, infer open signup or change chronological grouping; ended events move to Past through the existing API lifecycle on reload.
- Keep the preview's 45-day listing window and saved geography classifications; international records remain internal and are excluded from the main directory without rewriting their facts. A confirmed ongoing event (`live` from the existing lifecycle rules) stays eligible for Upcoming even after its start and without a future deadline; after its confirmed end it appears in Past on the next listing reload. Preserve uncertain/date-only bounds and the separate guard for unverified recurring signup. Unverified recurring signups and undated leads keep their internal Watchlist classification but are excluded from the public board, counts, cache and permalinks. Only an event’s own resolved start or competition date qualifies; parent schedules and deadlines do not.
- Classify topics from supported event evidence. An organizer name alone does not prove Cloud, and “hackathon” alone does not prove Software Development. Events without supported topics stay visible under All interests.
- HackForGov/Hack4Gov series identity may establish Cybersecurity from a retained matching title citation, including a search-only lead. This does **not** verify its schedule, price, eligibility, organizer identity, or signup.
- A bare CTF agenda heading does not establish a separate competition or make an entire conference a cybersecurity event. Preserve official titles and distinguish conference tickets from competition entry.
- Public browse controls are **Search events** (placeholder **Try hackathon, seminar or workshop**), **Browse by interest**, and **How to attend**. The two disclosure buttons show their original inactive label or **Interest · choice** / **Attend · choice**. Each opens a palette-matched wrapping chip panel (white/cobalt in light mode, navy/blue in dark mode); only one panel opens at a time. Preserve existing topic/attendance values, including Format unconfirmed. **All interests** / **All attendance options** reset only their own filter. Chips are single-select with aria-pressed/checkmarks. Apply immediately, close and return focus; support outside click/focus dismissal, Escape, Tab, arrow/Home/End and Enter/Space. Panels overlay content without shifting it; preserve readable phone wrapping, aria-expanded and polite announcements. Keep the 150ms reduced-motion-aware entrance. All controls combine with the section; signup and price never filter listings. Clear filters resets search/interest/attendance while preserving section. Cards show a date, full wrapping title, organizer, compact metadata and a reserved cover slot. Metadata wraps when needed; on phones, attendance, topic and signup/review badges wrap fully without truncation, allowing the card to grow while preserving its date/title/cover columns. Active phone filter labels may use two lines at the existing widths, with clear chevron spacing; default controls remain compact. On touch-capable devices, each clickable filter-chip button has a minimum height of 44 CSS px, independent of the closed controls. The first supported topic and compact review/price/signup badge are previews; all supported facts remain in the selected notice.
- Keep the visible result count explicit about the selected section, including singular/zero results, when Filters closes. Card date/topic, weekday/year, metadata and functional footer text use at least 12px; preserve full wrapping titles in compact rows. Mobile detail facts use two columns for short values and full-width rows for multiple interests, eligibility and deadlines. Excerpts stop at sentence/word boundaries; full descriptions preserve supplied paragraphs and explicit bullets without guessing missing structure. Important notes and supported facts remain before the organizer action.
- Section controls are **Upcoming** and **Past**, with counts, in a horizontal segmented tablist inside the Filters tray, on the same row as search and the two disclosures at 1200px and wider; below that width they sit beneath the other controls. They hide with the tray, retaining selection and tab/panel associations. On phones they wrap within the full tray width. Preserve tab/panel associations and arrow/Home/End navigation. Needs confirmation and Archive are removed from public navigation. Preserve per-card geography labels and cobalt selected event titles.
- The brand and section controls use normal page flow; there is no navbar or sidebar. A **Filters** toggle beside the event count reveals search, Browse by interest, How to attend and section tabs to its right with a 200ms entrance; phones place the controls on a full-width row. Respect reduced motion. Closing the tray preserves values. Escape first closes an open dropdown, then closes the tray and returns focus to Filters. Keep aria-expanded/controls, active-filter count and Clear filters available.
- Show listings freshness in the footer, as in the prototype, in Manila time. Use `listings_updated_at`, backed by retained event-page verification, never route success, search-only observation, page load or a failed attempt; omit the entire freshness line when the timestamp is missing or invalid. This is the latest verified page among saved listings, not a claim that every event was refreshed.
- Hydrate the last successful public board synchronously from versioned `sessionStorage` (`communit:board:v2`) before the first render, then refresh through the existing `/api/events` request. A validated empty response is a saved board; a visited flag, malformed cache or unfinished request is not. The once-per-session logo opening is independent of hydration. After that welcome, without saved data show the directory opening/error ticket with Retry; direct event/source links retain their own loading flow; with saved data, keep the board interactive and use the compact checking/success/error slip above the board. Keep refresh feedback on its own layer without moving the board or blocking board controls. Failures retain saved data and offer Retry; storage failures must not break live loading. Preserve current controls, selection and scroll on refresh, including changes made during the request. Cache only public board fields, never collection metadata/tokens; do not manufacture verification timestamps. Use polite status announcements, preserve focus, and respect reduced motion. No prototype replay controls or simulated loading progress; the separate logo opening above is the user-approved onboarding exception.
- Use the section tabs for section labels/counts; do not repeat a heading stamp inside the board. The user removed the Directory updates section and its Refresh saved listings button; do not restore them. Reload checks saved listings, and loading/error Retry controls remain available. Collection and diagnostics use the local CLI/reports; no public route inventory, source-health panel, search/traversal traces or diagnostic switches. Clear filters stays beside the search/filter controls.
- Selecting an event opens a dedicated reading view at every size. Navigation commits immediately, followed by a stationary .72-to-1 opacity arrival (160ms opening, 120ms returning, ease-out). Do not gate navigation on browser snapshots or hold a click highlight. No slide, shrink, thumbnail expansion or press border. The automatically focused title has no outline; retain keyboard focus indicators on controls. Reduced motion/forced colors are immediate; scrolling interrupts feedback. Desktop presents artwork/schedule alongside facts/actions/description; phones stack the content. **Back to the board** and Escape restore filters, selected card focus and page position. Use native page scrolling and avoid intercepting wheel/touch. Preserve active browse filters across detail reading and filter-tray changes.
- The main Explore layout no longer renders sidebar desk decoration or the peeking cat. Preserve the 16 supplied designs, controller and MASCOT_ENABLED behavior in the optional legacy comparison; do not reintroduce them into the main board without a user request.
- Keep unknown price, deadlines, eligibility, and signup facts unknown. Distinguish blocked/unreadable sources from successful checks with zero matches.
- In cards and the pinned paper, omit absent/placeholder optional facts and empty sections rather than printing Unknown rows. Suppress generic eligibility fallbacks; preserve concrete eligibility, verified Free/zero prices, paid fees and boolean account requirements. Show supported registration status independently of known registration/submission cutoffs. Use a combined Manila schedule with original date/time precision, deduplicate attendance labels without losing venues or hybrid meaning, and keep one primary “View organizer’s page” action using the specific organizer event URL when recorded. Show a separate Register action only for a different destination. Keep search-only uncertainty in the prominent review/source notes; never expose the Sources & updates dropdown, raw evidence maps, source-link lists or collector refresh history. Preserve all underlying evidence records for maintainers. Do not infer new facts or rewrite event data for presentation.
- The event reading view leads with a responsive sans-serif title and organizer, followed by a large uncropped cover and matching EventDate stamp. Do not restore a redundant eyebrow above the title. Geography belongs beside the schedule. Keep review/conflict notes prominent, supported schedule/location once in the lead, street addresses secondary, and parent schedules/deadlines distinct. Preserve date-only precision, unresolved dates, cancellation/postponement and current reschedule notes.
- Keep one **Share** button beside the organizer actions, sharing only the current site's `/?event=<encoded saved id>` permalink. Keep **View organizer’s page** as the separate outbound action; do not restore an organizer-share button. Use native sharing, clipboard fallback and a labeled selectable URL when copying is blocked. Cancellation stays silent; guard repeated activation during pending sharing, retain focus, polite feedback, touch-sized controls and matching visual/keyboard order. Direct CommunIT links resolve against the whole normal public projection, including retained Past events, without another API or collector path. Missing events show an unavailable state, never another card. Preserve browser Back/Forward, explicit Back/Escape and board filters/scroll/focus. Flask serves event-specific escaped preview metadata from that same projection; no generic board link masquerading as an event.
- **Report a correction** is a secondary email link after the event's primary actions and before its description. Prefill the saved event title, its same-site root `/?event=<encoded saved id>` permalink and freeform correction/supporting-link prompts. **Contact us** belongs in the board, event-reading and source-page footers and after **Coverage & limits** in the Sources & method section-link row. Both default to the user-approved public inbox **communit.philippines@gmail.com** in normal Vite and production builds. Build-time `VITE_CONTACT_EMAIL` can override it; an explicitly blank or invalid override hides all contact UI. Never invent a recipient or put a private address/secret in this public build variable. Ordinary `mailto:` links open the visitor's email draft; no server submission, automatic send or automatic removal is implied. Preserve 44px targets, wrapping copy, cobalt focus and forced-colors support. See RUN_LOCAL for setup.
- Put supported attendance/interests/eligibility/price/account/signup/deadline facts inside the blue-tinted **What we found** section. Preserve its semantic Event facts grid, **Incomplete** indicator, a short excerpt from the real saved summary/description, **Missing:** line and **About our data** explanation. Omit absent facts/empty grids rather than inventing values. Keep the primary organizer and distinct Register links reachable after the note; full descriptions and ticket details remain available. No raw collector diagnostics in the public notice.
- Shared venue display may use current, fully fetched Schema.org Event.location evidence tied to that event’s own page: city on the compact card, venue/locality and useful street/floor details in the paper. Never use organizer addresses, unrelated event URLs, old announcement evidence, search-only records or malformed/truncated location JSON to guess a venue. Broad/online records retain their supported location/format. Keep confirmed cancellation/postponement and explicitly evidenced current reschedules beside the schedule; refresh/revision timestamps alone are not attendee updates.
- Review flags remain public notes on otherwise eligible dated events; venue/eligibility uncertainty alone does not hide them. Undated/conflicting/postponed schedules are hidden publicly. Internal 45-day lead archival still exists for collection bookkeeping, with no public archive; it does not assert completion or authorize deletion of undated records. Search rediscovery must not renew verification or retention.
- Keep Cloud and DevOps separate and evidence-backed; a tool or organizer name alone does not establish either topic. Use the stable numeric Meetup event ID for revisions and duplicate display reconciliation. Preserve original rows/history, and retain conflicting source dates for review instead of choosing a convenient date.
- A verified web-directory copy of a Meetup event may share one public card only when its cited title, organizer, substantial full description, exact timezone-aware start/end and PH city/named venue agree. Prefer Meetup facts/action links while retaining both announcements and revisions. Never collapse distinct Meetup IDs, ambiguous matches, search-only records or conflicting schedules; no title-only/fuzzy merging.

- The adopted opening showcase labels its purpose **Upcoming event previews** and explains that details are in the list below. Reuse up to six distinct upcoming posters from the loaded public board, with no extra API request. Poster and full date/location/title/organizer caption move together on one straight horizontal track, one poster pitch per 10.5 seconds with seamless wrap; omit unknown fields. The user removed Pause/Play and hover/focus pauses: visible posters move consistently across mouse movement. Retain only reading/logo preparation, offscreen and hidden-tab pauses without resetting phase. Reduced motion/forced colors show the first two stationary previews; one poster is static without playback controls. Images/captions remain noninteractive. The artwork/caption window stays live during appearance changes. Broken images drop out; zero posters leaves the intro and scroll cue usable. Desktop uses the adopted 38.2%/61.8% copy/artwork columns; phones stack with one compact moving image/text row per pitch (two rows in quiet modes). Native scrolling handles short/zoomed screens. The temporary golden spiral overlay and button are removed. `hero-showcase.tsx`/`.css` implement this shared main presentation; the old still-showcase prototype URL aliases main. Preserve directory behavior.

- Event artwork is optional. Extract it only from already-fetched accepted event pages: matching Schema.org Event.image, event-specific platform cover metadata, or OG imagery tied to the event URL. Retain image_url/image_source_url with citations through the existing JSON fact/revision storage and public API; no schema migration or extra image-fetch route. Never use organizer avatars, unrelated event metadata, prototype posters, search-only snippets or fabricated URLs. A checked image removal clears the current projection while revisions remain intact. Render safe HTTP(S) posters in reserved thumbnail/uncropped-detail slots, with topic/icon/date generated covers for missing or broken URLs. Link the large cover to the existing organizer/source destination.

## Verification and handoff maintenance

- **Sources & method is adopted in the main app and production build.** `frontend/src/source-sharing.tsx/.css` supply a quiet intro-masthead link beside Philippine Time, the same `/?view=sources` reading page, reusing the mounted IntroBoard and shared controller. The masthead link uses underlined 12px cobalt text with a 44px target; it precedes Philippine Time on desktop and stacks above it on phones. Back/Escape/history retain in-session board filters and restore the opening link's focus and original scroll, including scroll zero; a direct visit or full source-page reload falls back to the masthead link at the top of the board. Event permalinks take precedence over mixed `view=sources&event=...` URLs; returning from event reading clears the source query. Keep the accessible CommunIT brand link pointed at `/`, and omit prototype labels. The old `/prototypes/sources.html` is a Vite-only alias to the same main entry, not another implementation. The list loads only when opened, from `/api/public-sources`, which rereads the resolved profile on each request and returns only public name, context, URL and destination label. When admitting a source for public credit, add its reviewed `public_listing` metadata on that same source or a profile-local override; no separate frontend list. Missing/null, disabled, excluded and restricted sources remain hidden. Opening/reopening or Refresh sources picks up changes; do not promise live push. Preserve loading/error/empty states, retained successful data, cancellation and keyboard focus. See `docs/source-sharing-prototype.md` and `docs/source-index.md`. Never expose runtime configuration, diagnostics, candidates, secrets or a complete operational inventory. Main 5173 currently targets the isolated API on 5002 as documented in RUN_LOCAL.
- Main Intro/Explore on 5173 remains the canonical local design. Former 5174 comparisons and the 5177 map experiment are archived and their flags are inert. Their exclusive browser checks live in the dated archive, not the normal suite. See RUN_LOCAL.md and docs/design-cleanup.md; retain current main regression tests and historical evidence.
- **Light/dark appearance is adopted in the main app and normal production build.** `main.tsx` mounts `AppearanceBoard` from `frontend/src/appearance.tsx`/`.css`, preserving SourceSharingBoard, IntroBoard and the shared controller. First visit starts light even with a dark OS preference; `communit:theme` stores the tab choice. `frontend/public/appearance-init.js` restores it before the app module in the main HTML and all three Vite aliases. `/prototypes/dark-mode.html` aliases main; do not restore separate prototype TSX/CSS or the old storage key. The quiet transparent 44×44px top-right button uses an 18px sun/moon, accessible action label/title, visible focus and polite feedback. Phones keep source/time metadata stacked below the brand/control row. A 620ms native circular reveal grows from the button to the farthest viewport corner while posters keep moving in a separate live artwork transition group above it. Captions recolor with the root; theme changes never pause or reset the showcase. The old artwork snapshot is hidden, with no group crossfade or geometry animation; unsupported browsers use a 420ms color fade. Rapid toggles honor the final input; reduced motion, forced colors and hidden tabs switch immediately. Keep original posters on light backing, palette-matched controls, native scrolling/history/filter context and the 120px event-reading scroll margin. No extra server, API, collection or database is needed. See DESIGN, `docs/dark-mode-prototype.md` and RUN_LOCAL.
- The event-finding opening is adopted in the main IntroBoard and normal production build. `/prototypes/event-finder.html` is only a Vite alias to the main entry; do not restore a duplicate prototype component/style implementation. See `docs/event-finder-prototype.md` for the adoption record.
- Do not push routine follow-up changes unless the user explicitly asks; the user handles publishing.

- Run checks appropriate to the change. For backend behavior, use isolated pytest fixtures; for frontend behavior, use browser checks and the frontend build. Do not launch a production service or collector as a substitute for tests.
- Before finishing a task that changes the system, **update PROJECT_CONTEXT.md** with the resulting behavior, affected paths, verification actually run, and remaining gaps. Use the Asia/Manila date and distinguish new verification from earlier results.
- Update this `AGENTS.md` when durable project rules change. Update `RUN_LOCAL.md` when startup, shutdown, database preparation, ports, or environment variables change. Keep the files consistent.
- Keep the handoff concise and current: revise superseded state, retain significant decisions, and link to detailed reports instead of copying chat transcripts. Do not rewrite frozen historical reports to match later results.
- For unfinished work, record the exact remaining task and blocker. Never claim a check passed if it was skipped, blocked, or only inferred.
- In the final response, state what changed, verification results, material limitations, and whether the handoff was updated.
