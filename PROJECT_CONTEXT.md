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

## Post-release design-hook triage · December 11, 2026

The organic-clip-path and radial-halo findings were on the frozen pre-release
baseline-build/index.html artifact. Added file-scoped rule/value exceptions for
that artifact only via impeccable hooks; no runtime design fixes or broad ignores.
Refreshed .impeccable/design.json with the current location component and motion,
preserving DESIGN.md and unrelated sidecar records. Production remains unchanged.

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

## Account release detector triage · December 10, 2026

Reviewed two stop-hook findings in the immutable pre-release baseline HTML.
Added exact-file organic-clip-path and radial-halo exceptions via Impeccable CLI;
legacy contour and approved light lilac surfaces remain unchanged. No live/source
changes. Details: data/account-welcome-live-2026-12-10/review.md.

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

## Account welcome preview restored · December 10, 2026

Port5205 had stopped after the previous foreground tool session ended. Restarted
its existing fixture server in a detached session with PID118431; log/PID files
are in `data/account-welcome-2026-12-10/`. HTTP200 and Chromium page rendering /
nickname interaction pass. No rebuild, source UI change, backend or live-site
change. Use the detached startup recipe in the prototype README to keep it
available after a terminal session ends.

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

## Square poster and complete ticket-block removal prototype · December 10, 2026

Local preview: http://127.0.0.1:5194/?event=93ea4e8cc49a4c650896c916
The square poster is centered against the main header's first three grid rows;
Who can join and other requirements are excluded. Both event renderers omit the
entire ticket-options component, per the user's follow-up. Saved event data stays
intact. Main application source and live deployment were not modified.

Uses an isolated copy of the saved deployed alignment candidate, two saved public
events and cached artwork. Ticket example: `/?event=0e0f181a6c592098c3e3e9a6`.
Append `&poster=before` for the saved baseline. Start with
`python3 data/event-poster-square-2026-12-10/serve.py` when port 5194 is free.
Prototype CSS: `frontend/prototypes/event-poster-square.css`; source copy, build,
16-scenario Chromium evidence and review: `data/event-poster-square-2026-12-10/`.
No backend, private-store mutation, deployment, collection, mail, commit or push.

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

Search now sits at the exact desktop navbar center, with brand left and original
navigation right. Its 30% paper/18px blur matches the masthead glass. Dark search
placeholder/icon text resolves the final review's contrast issue over blurred
cobalt content. Opaque reduced-transparency/unsupported and Canvas forced-color
fallbacks remain. Below 1100px keep the existing full-width second search row.

Stable keyed siblings match visual/keyboard order at both widths; crossing the
breakpoint preserves search/nav focus and closes the filter panel, returning a
focused field to Filters. Interest/Attendance, calendar and event Back behavior
are preserved. Build/tests and visual evidence are recorded under
`data/navbar-search-centered-2026-12-10/` and
`.impeccable/review/navbar-search-centered/`.

Refresh http://localhost:5186/#events (existing PID58222, labeled sample data).
This task remains local; no deployment, private data mutation, backend restart,
mail, collection, Git commit or push. Preserve unrelated concurrent changes.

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

## Navbar search and attached filters, local only · December 10, 2026

Main search now lives in the sticky navbar, with the reference's attached Filters
button and native nonmodal popover. Only Interest and Attendance remain, with a
live count, Clear all and Show results. Desktop order is brand, existing links,
search; below 1100px search takes a second row. Existing paper/Manrope/cobalt
styling remains. The calendar keeps its own sticky rail, visible-date fills,
today underline, month navigation and native arrival animation.

Query/facet edits reveal events while keeping input focus; Show results closes
and focuses the events heading. Clear all closes and focuses search. Escape and
light dismissal preserve selections. Close the panel when auxiliary routes hide
the main board; preserve course independence and exact event Back context. Measure
visible header geometry before section returns, including resize while hidden.

TypeScript/Vite build and 57 unique Chromium cases passed across two runs. The
initial run's seven test failures were corrected with pre-armed native motion
observation and the current account-access heading; runtime motion was unchanged.
The final 11 cases all pass, including Sources → resize → Events/Courses. Final
layout detection is clean; independent visual/source and documentation reviews
found no scoped blocker. Captures cover 1440/820/390/320px, short viewports and
forced colors. Other browsers, spoken readers and physical-device smoothness
remain unqualified. Evidence: `data/navbar-search-2026-12-10/README.md` and
`.impeccable/review/navbar-search/review.md`.

Preview: http://localhost:5186/#events, labeled sample events without a backend
or private storage. Existing PID58222 remains; test server5191 stopped. Other
previews5174/PID29613 and5192/PID77274 were preserved. Reverify PIDs before process
work. Local only: no deployment, real mutation, backend restart, collection,
mail, Git commit or push. Unrelated worktree changes are preserved.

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

## Two inline event filters, local only · December 9, 2026

The user reduced the new controls to Interest and Attendance and requested both
between search and the calendar. This supersedes the four-filter popover described
in the earlier checkpoint below. Main now stacks three 44px native input rows with
8px gaps. Clear all appears beside search only while active. The calendar remains
sticky; phones and desktop windows below 600px high use the bounded disclosure.
Focusing search/selects or choosing a calendar date closes the compact calendar.
Counts, visible dates, today’s underline, arrival animation, independent courses,
explicit-edit result scrolling and detail Back context remain unchanged.

No type/cost data or eligibility logic was removed. Their main UI controls and the
popover positioning/listeners were removed. Existing palette, fonts, artwork and
calendar styling are retained. Source: listing-tools.tsx/.css, listing-calendar.tsx
and the ListingTools call in warm-discovery.tsx. Updated tests and narrow product,
design and operator prose accompany the change; generated token-sidecar drift
remains outside scope. Other concurrent worktree changes are preserved.

Preview: http://localhost:5186/#events, serving labeled sample events without a
private backend. The existing fixture server remains running. No deployment,
backend/service change, collection, account mutation, mail, commit or push.
Verification evidence: data/calendar-interest-attendance-2026-12-09/ and
.impeccable/review/calendar-interest-attendance/. Final build and 31 unique Chromium checks passed across runs (18 calendar and 13
filter cases), with 17 validated captures including tablet, forced colors and short
empty-calendar states. Initial 28, final 12 and tablet 1 logs are retained.
Documenter scoped review passed; independent visual review returned ship for this
local refinement, with no material remaining issue across all 17 captures.

## Event search above the sticky calendar · December 9, 2026

The user requested restoring search and filters above the calendar in the current
design, with the calendar kept accessible. Main now has a compact sticky search
rail and native nonmodal filters for interest, attendance, event type and cost.
Desktop options open beside the calendar without moving it. Phones and desktop
viewports shorter than 560px use a bounded disclosure; date selection closes it
and lands below the measured sticky controls. Matching dates/counts, manual month
browsing, today's underline and cobalt arrival feedback are preserved.

Filters reuse existing event matching and unknown-cost semantics. Courses remain
independent. Explicit edits reveal new results without stealing focus; refresh
and event Back preserve their original context. Clear all resets query/facets and
focuses search; result counts are announced. Empty guidance names the available
search/filter controls. Source: new `frontend/src/listing-tools.tsx/.css`, calendar
component/hook and `warm-discovery.tsx`. Product/design/surface guidance and AGENTS
are updated; pre-existing generated design-sidecar drift was not rewritten.

New verification: final production build and 55 unique Chromium checks passed
across split runs, including 11 new filter cases. The first broad runner received
SIGTERM after 42 cases; the remaining checks completed separately. Four old phone
calendar tests now inspect hidden date state after intentional disclosure closing.
Fixes cover CSS scroll-margin precedence, manual-month stability, live result
feedback and deep-filter scroll recovery with long courses below. Eighteen layout
captures plus two empty-state captures cover desktop, tablet, phones, 450px-tall
viewports and forced colors. Native/reduced-motion date navigation and exact Back
restoration pass. Physical devices, spoken readers and other engines remain
unqualified. Evidence: `data/calendar-filters-2026-12-09/` and
`.impeccable/review/calendar-filters/`. Independent review returned ship for its two scored corrections; the documenter
confirmed all four descriptive corrections resolved.

Refresh `http://localhost:5186/` to try the final build. Its labeled synthetic
fixtures now vary filter values; only this local fixture server was restarted.
The about preview on 5174 is preserved. No deployment, backend/private-store
change, collection, account mutation, mail, Git commit or push.

## Confirmation email design is live · December 9, 2026

After approving the local preview, the user explicitly requested live deployment.
The three email files are installed on the existing Azure app as of 22:59 PHT
(14:59 UTC). Newly prepared confirmation messages use the branded HTML plus the
original plain text; previously received messages are unchanged. This supersedes
the email-only local restriction below. Calendar changes remain local.

The release preserves SMTP settings, opt-in and token behavior, delivery limits,
the five-minute timer and all mail storage restrictions. The timer was briefly
paused and restored active/enabled. No API/Caddy restart or frontend build/install
was needed. Verification passed: 67 isolated account/mail tests; staged and installed
in-memory renders with networking disabled; metadata/header-only mail preflight;
212 source hashes; unchanged frontend/configuration/unit hashes and web PIDs;
unchanged public homepage, health and logo responses, all HTTP 200.
No manual outbox run, test email, real account mutation, collector invocation,
Vercel update, Git commit or push. Actual new-HTML inbox rendering remains untested.

Evidence: `data/confirmation-email-live-2026-12-09/`. Server source-only backup:
`/var/backups/communit/confirmation-email-20261209T145921Z/`. Rollback instructions
are in `docs/azure-beta-2026-12-07.md`; preserve all current account data.

## Local calendar preview running · December 9, 2026

At the user's request, the built calendar refinement is viewable at
`http://localhost:5186/` (loopback only). This instance uses explicitly labeled
synthetic event fixtures so multiple dates can be exercised; it is not connected
to Azure or private local stores. Server script, log and current PID are in
`data/calendar-scroll-2026-12-09/serve.py`, `server.log` and `server.pid`.
The earlier task's temporary-server shutdown is superseded by this restart.
The preview now serves search and filters above the calendar plus the revised local cobalt arrival marker. No deployment
changed; the pre-existing about preview on 5174 remains unchanged. See RUN_LOCAL.md for this workspace-only preview.

## Calendar destination marker refined · December 9, 2026

The user rejected the pale arrival strip against the light canvas. Destination
feedback now uses cobalt date text and timeline dot with a 3px underline drawing
beneath only the date label. The full-row fill is removed; text and layout remain
stationary. Timing, native scrolling, focus, interruption, calendar visible-date
fills and today's independent underline are preserved. Reduced motion shows a
static underline; forced colors outlines the date label with system colors.

Only `frontend/src/no-filters.css` changed for this follow-up. The production
build and all nine calendar browser checks passed again. Six new rendered cases
cover desktop/tablet/phones, reduced motion and forced colors, with no overflow,
page errors, external requests or writes. New native motion frames and samples
are under `data/calendar-scroll-2026-12-09/arrival-cobalt/`; screenshot overhead
still excludes a physical-device smoothness claim. Independent motion review
returned ship for the local marker with no material fixes. DESIGN.md, AGENTS.md
and the calendar surface brief reflect the revised treatment. The design hook reported
an older generated design sidecar; no unrelated design-system rewrite was made.
The updated sample-data preview remains at `http://localhost:5186/`. Local only;
no deployment, backend/data work, collection, mail, commit or push.

## Calendar scroll feedback, local only · December 9, 2026

The main calendar now gives dates a solid cobalt fill while any part of their
listing group is visible below the masthead. Other event dates retain pale fills;
today has an independent underline, including when it has no events. Clicking a
date preserves heading focus and scrolls smoothly to its existing group, then
briefly highlights the destination heading. Reduced motion/forced colors use an
immediate jump and static feedback. Manual month navigation remains available;
the displayed month follows visible groups when its own dates leave view.

Changed: `frontend/src/listing-calendar.tsx`, new `use-listing-calendar.ts`,
`no-filters.css`, and a nine-case `calendar-scroll.spec.ts` in the beta gate.
Updated DESIGN.md, AGENTS.md and the calendar surface brief. New verification:
production build passed with the workspace Node 22 runtime; 41 unique Chromium
checks passed across calendar, glass navigation and section navigation runs.
An initial new-test assertion incorrectly expected no dates highlighted at the
page end despite native scroll clamping; the corrected geometry check passed.
Six rendered scenarios at 1440/820/390/320px show no overflow, page errors, external
requests or writes. Native desktop/phone captures confirm progressive normal
scrolling and immediate quiet jumps; screenshot timing includes capture overhead.
The skill's animation scrubber cannot qualify chained native scroll/arrival
motion, so native-clock samples and frames provide that evidence instead.
Evidence and remaining limits: `data/calendar-scroll-2026-12-09/`.

The user explicitly requested **local only**. No deployment, live service/data
change, collection, mail, Git commit or push was performed for this task.

## Confirmation email design · December 9, 2026

The user confirmed the confirmation email arrived and supplied its plain-text
appearance, then requested website-consistent styling **locally only**. Confirmation
messages now include a styled HTML alternative with the existing C/i/t PNG and
CommunIT wordmark, paper/pale-blue account palette, cobalt confirmation action,
48-hour expiry and readable preference/unsubscribe links. Manrope has email-safe
sans-serif fallbacks. Essential content works with images blocked. Plain text,
subjects, fragment tokens, consent, expiry and delivery controls are preserved;
weekly digest bodies remain plain text. Account From headers now use CommunIT.

Implementation: `backend/account_email_templates.py`, `account_mail.py` and the
multipart-aware `azure_send` in `account_mail_worker.py`. SMTP already retains MIME
alternatives. No change to worker scheduling or its public catalogue reads.
New verification: 67 isolated account/mail tests passed, including matching MIME
links, single-use confirmation/unsubscribe and mocked SMTP/Azure content. Five
Chromium scenarios cover 900/390/320px, blocked images and removed head styles;
no overflow, page errors or external requests, links at least 44px tall and text
contrast at least 5.9:1. Independent finish review: `ship` for this email extension.
Actual Gmail/Outlook inbox rendering has not been tested for the new HTML.

Synthetic previews/evidence: `data/confirmation-email-2026-12-09/`; captures and
review: `.impeccable/review/confirmation-email/`. Sample tokens have no retained
account behind them. Local preview server was stopped; the HTML/image previews
are files. No real account/configuration change, email send, service restart,
deployment, collector run, Git commit or push. Existing production email unchanged.

## CommunIT launch video · December 9, 2026

Created a local, shareable 22-second landscape launch video using the brag skill
and Hyperframes 0.10.27. Deliverables are `brag-output/brag.mp4` (1920×1080,
30 fps, H.264/AAC), `brag-output/brag.jpg`, `brag-output/share-copy.txt` and
`brag-output/credits.txt`. The editable project and local assets are in
`brag-output/composition/`; instructions are in `brag-output/DELIVERY.txt`.
The sequence uses the original CommunIT logo and Manrope, authentic public
homepage/event/course screens captured on December 9, music and subtle click
sounds, and a closing invitation to explore communit-ph.tech. No narration.
Retain the supplied music attribution when sharing. Listing availability can
change after the capture; this video does not establish new organizer checks.

New verification for this task: Hyperframes lint/runtime/layout/craft/audio
checks passed without errors or warnings, with all 19 sampled contrast checks
passing. Reviewed scene and transition snapshots and decoded final MP4 frames.
A full FFmpeg decode passed; final output is exactly 660 frames / 22 seconds.
The settled 2.5-second poster is baked into frame zero, preserving duration,
frame count and the encoded audio hash. Evidence is in
`brag-output/verification.json`, `check-final.json` and adjacent render/probe logs.
The local editable preview was left running at
`http://localhost:3002/#project/composition`; preview and editing details are in
the delivery file. No application source, deployment, private records, mail,
collector, Git commit or push changed as part of the video task.

## Current live configuration · December 9, 2026

The backend-connected app is live at **https://communit-ph.tech** on the existing
Azure VM, with Cloudflare proxying both the root and `www`. This section supersedes
earlier setup-page, DNS-only, pending Google configuration and disabled-feature
statements below. Older dated entries are historical snapshots, not current setup
instructions. Runtime and five public HTTPS checks were reverified read-only at
**19:29 PHT / 11:29 UTC on December 9, 2026**.

| Setting | Current configuration |
| --- | --- |
| Domain / Cloudflare plan | `communit-ph.tech`, registered through the GitHub Student `.TECH` benefit; Cloudflare Free, Active in the supplied dashboard |
| Registrar nameservers | `cory.ns.cloudflare.com` and `nova.ns.cloudflare.com` |
| Cloudflare DNS records | A records for `@` and `www`, both configured with origin `20.2.201.157` and **Proxied** (orange cloud); public DNS returns Cloudflare addresses |
| Canonical application origin | `COMMUNIT_PUBLIC_ORIGIN=https://communit-ph.tech` in `/etc/communit/communit.env`; confirmed in the running API environment |
| Azure web service | Caddy on the existing VM proxies to Gunicorn at `127.0.0.1:8000`; `caddy.service` and `communit-api.service` are active/enabled |
| Application / private storage | `/srv/communit/app` is root:communit, service-readable but not service-writable; private stores remain separate under `/var/lib/communit/{listings,accounts,owner}` |
| `www` routing | `https://www.communit-ph.tech` → canonical root with HTTP 308, preserving the request URI |
| Legacy Azure routing | `https://communit-ph-beta.eastasia.cloudapp.azure.com` browser pages → canonical root with HTTP 302 and `Cache-Control: no-store`; `/api` and `/api/*` still proxy to the API for health and existing public projections |
| Google OAuth | Existing web client: user reported adding `https://communit-ph.tech/api/account/google/callback`; keep the old Azure callback entry |
| reCAPTCHA | Existing key in project `communit-516715` (key suffix `XUXJcL9J`): user saved `communit-ph.tech` as an allowed domain; keep the old Azure entry |
| Account email | Existing Gmail SMTP, original opt-in/confirmation/unsubscribe, 100-attempt/day cap and no automatic retry of uncertain sends; `communit-account-mail.timer` active/enabled every five minutes (`Persistent=false`) |
| Collection | `communit-collect.timer` active/enabled at 06:00 Asia/Manila (`Persistent=true`), using the API listing database; preserve existing source access restrictions and failures |
| Health checks | `communit-health.timer` active/enabled every half hour (`Persistent=true`); results remain local, external alerts are not configured |

Analytics ingestion and future submission email alerts remain enabled from the
December 7 activation. Submission alerts use private API-only
`/etc/communit/notifications.env`; account/provider credentials remain in private
configuration, never in this document or Git. Gmail TLS/login passed previously;
no test message or inbox delivery is certified.

Cloudflare protection and visitor behavior:

- Root, `www` and new-domain API responses carry `server: cloudflare` and `cf-ray`,
  confirming proxy operation. API/account responses retain `Cache-Control: no-store` and
  were observed as `CF-Cache-Status: DYNAMIC`; homepage responses use `no-cache`.
- Cloudflare's automatic DDoS mitigation applies to traffic through its proxy.
  Ordinary visitors, including incognito visitors, need not see a waiting page
  or human-verification challenge. A `cf-ray` header proves proxy handling, not
  that a human challenge ran. See [challenge behavior](https://developers.cloudflare.com/cloudflare-challenges/)
  and [DDoS protection](https://developers.cloudflare.com/ddos-protection/).
- No forced waiting-page setting was configured during this work. Under Attack Mode/custom-rule
  states were not independently inspected; do not infer them from a successful
  page load. [Under Attack Mode](https://developers.cloudflare.com/fundamentals/reference/under-attack-mode/)
  is intended for attack response, not routine visitor verification.
- Trusted HTTPS works, but the dashboard's **Full (strict)** selection remains
  unconfirmed. Direct Azure access remains possible; no firewall allowlist,
  Cloudflare Tunnel or forwarded-client-IP trust policy was changed. These checks
  do not qualify attack-load capacity or protection of the entire origin VM.
- Default Python `urllib` probes received Cloudflare HTTP 403 / error 1010; normal
  Chromium, curl and the actual production mail reader passed. No security
  setting was relaxed to accommodate probes.

Account availability and the new-origin callback return pass. reCAPTCHA initially
reported "Invalid domain for site key" because the provider edit was not saved.
After the user saved it, a fresh browser verified the real checkbox at 11:07:39 UTC
on December 9. Human Google sign-in and CAPTCHA challenge completion remain
unverified; widget loading alone does not certify either flow.

Preserve the dedicated mail worker's bounded HTTPS projections, inaccessible
owner/notification storage and account-only writable storage. Its actual public
reader passed through Cloudflare in the storage sandbox without an outbox pass.
Keep API inode/link checks, masked-owner mail preflight and offline full-app
previews. The scoped collector AppArmor profile remains in place and the global
unprivileged-user-namespace restriction is still `1`. Frontend, Vercel, source,
collector limits/policy and worker boundaries were unchanged by the domain switch.

Verification and recovery evidence is under `data/custom-domain-2026-12-09/`:

- `context-config-recheck.json`: fresh runtime origin, loopback listener, unchanged
  Caddy configuration hash, active/enabled services/timers and five HTTPS checks
  (root 200, `www` 308, new health 200, legacy root 302, legacy health 200).
- `cloudflare-final-http.json`, `browser-live.json` and
  `mail-projection-cloudflare-final.log`: six earlier proxied HTTPS checks, five
  passing Chromium flows and bounded production mail reads. Browser checks had
  no page errors or unexpected app writes; the harness intercepts Cloudflare's
  `/cdn-cgi/rum` telemetry separately. The observed 22 events/five courses are dated
  results, not fixed configuration.
- Activation checks covered 15 HTTP/metadata/redirect/private-path cases and all
  211 installed source hashes before restart. Four SQLite backups passed integrity
  checks at `/var/backups/communit/domain-activation-20261209T105907Z/`. An initial
  cutover rolled configuration back because a raw JSON comparison included the
  per-response `generated_at`; corrected comparison excludes only that timestamp
  and preserves all listing fields/check dates. No database restore occurred.

Never restore these database snapshots over newer live writes without
reconciliation. This context update changed documentation only; no live setting,
restart, test account/submission, manual collection, email, commit or push.
Deployment details: `docs/azure-beta-2026-12-07.md`. Reverify state before further
operational changes.

## Historical: custom domain HTTPS staged · December 9, 2026

Cloudflare now shows communit-ph.tech Active. Delegation uses cory/nova Cloudflare
nameservers, and root/www A records resolve to the existing Azure IP 20.2.201.157.
Both names have publicly trusted Let's Encrypt certificates. The new root is
deliberately a plain 503 setup response with no-store/noindex; www sends a 308
redirect to the root preserving the URI. The existing Azure hostname still serves
the application and passed the public health check after Caddy's reload.

Only Caddy configuration changed, with a fresh backup under
/var/backups/communit/custom-domain-20261209T104146Z/. Application public origin
still uses the Azure hostname. Google callback and reCAPTCHA domain additions are
pending user confirmation before application activation at the new domain. Keep
old provider entries during the transition. API, private stores, frontend, mail
worker, collector, schedules and Vercel were not changed. Six HTTP checks and two
certificate trust/hostname checks passed; evidence: data/custom-domain-2026-12-09/.
No commit/push. This is HTTPS preparation, not the completed application migration.

## Azure feature activation · December 7, 2026

User requested enabling remaining website features and chose existing Gmail SMTP
for account emails. Analytics is on; public ingestion/database verification passed
and the synthetic event was removed. Submission alerts use existing Gmail credentials
in a separate private API-only notifications.env. Gmail TLS/login/NOOP passed.
Account mail supports SMTP with the original consent/confirmation/unsubscribe,
100-attempt/day cap and no automatic retry of uncertain sends. Its five-minute
timer is enabled; the first empty outbox pass succeeded. No fabricated account,
submission or test email was sent; inbox placement remains unverified.

The dedicated mail worker reads current public projections over bounded HTTPS;
owner storage stays inaccessible and only account storage is writable. Masked-owner
preflight/full-app issues were corrected before successful worker activation.
Offline/copied-store previews retain the full-app path. The API's storage link/inode
checks remain. Source and private pre-activation backups are under
/var/backups/communit/activation-20261207/. Never overwrite newer live stores with
these snapshots. Frontend bundles/layout are unchanged by this activation.

Cloud collection is enabled at 06:00 Asia/Manila using the API's listing database.
Only the named systemd-selected communit-collector AppArmor profile permits its
namespaces; global Ubuntu restrictions stay enabled. All 26 VM browser/broker
checks passed. The copied-store trial completed 58 rows with TESDA robots403 and
AWS Builder renderer failures reported honestly; other successful sources can
update independently. Memory is capped at 550 MiB plus 512 MiB swap and one CPU.
The first live run finished at 23:45:45 PHT with all 58 rows and those same two
failures (exit1 retained); public totals are now 22 events and six courses. Listing
integrity/FKs pass. Next collection is December 8 at 06:00 PHT. API, analytics,
account email availability and the three timers pass final runtime checks.
Half-hour collector health checks log results locally; external alert delivery is
not configured. Local-only manual fetch and deliberately disabled sources stay off.

Local web servers remain stopped; local collector schedule and Vercel are unchanged.
Evidence: data/azure-activation-2026-12-07/. Current deployment and limitations:
docs/azure-beta-2026-12-07.md. No Git commit/push. Reverify runtime state before work.

## Local instance stopped · December 7, 2026

At the user's request, stopped the local API (PID70411, port5002) and Vite
(PID3483, port5173) with SIGTERM after verifying their arguments and working
directories. Both processes exited and neither port has a listener. The local
collector schedule was left unchanged. Azure remains running; its public
`/api/health` returned HTTP200 after the local shutdown.

## Azure web application live · December 7, 2026

The backend-connected app is now live at
https://communit-ph-beta.eastasia.cloudapp.azure.com. Caddy proxies to the enabled
Gunicorn `communit-api.service` on loopback 8000. Source is root:communit at
`/srv/communit/app`; private configuration and stores use the documented separate
`/etc/communit` and `/var/lib/communit` locations. Google accounts/submissions are
configured, and the existing Google-owner grant was preserved. CAPTCHA loads on
the user-registered Azure hostname; an invalid-token provider probe confirmed API
authentication and rejection. Human Google login/CAPTCHA completion remain open.

Fresh snapshot reconciliation resolved 19 differences, retaining stable IDs,
history, manual sources, all retirements and scheduled learning holds. The public
candidate preserves 11 current event links/six courses and adds six previously
scheduled events. Newer saved facts/check dates are retained without re-verification.
Four private SQLite backups passed restoration integrity checks on Azure. Original
local stores/services, Vercel and local collection schedules remain unchanged.

Backend homepage/event share metadata and branded PNG now work on Azure. All 18
previous frontend output hashes match; only the PNG was added. New verification:
61 backend/deployment tests + 20 subtests, 11 static metadata tests, remote build
and runtime preflights, public/private HTTP smoke checks, 24 reads at concurrency
four, five Chromium flows with no page errors/overflow/app writes, and real CAPTCHA
widget loading. Evidence: `data/azure-migration-2026-12-07/`. Runtime/install failures
and fixes are retained in logs; do not confuse earlier staging checks with live checks.

Automatic collection, mail, manual fetch and analytics collection remain disabled.
Ubuntu AppArmor still blocks collector namespace creation; no security restriction
was disabled. Browser isolation/capacity, scheduled off-VM backups, monitoring,
reboot persistence, human auth/submission and real delivery remain unfinished.
Local collection does not sync subsequent changes to Azure. No email, actual test
submission/account creation, Git commit/push or Vercel update was performed.
See `docs/azure-beta-2026-12-07.md` for current paths, limits and setup-page rollback.
Never overwrite live Azure private stores with earlier migration snapshots.

## Azure HTTPS and staged build · December 7, 2026

Azure-only beta preparation now has a working public HTTPS hostname:
https://communit-ph-beta.eastasia.cloudapp.azure.com (20.2.201.157, East Asia).
The user added HTTP/HTTPS NSG rules. Caddy is enabled with a valid public TLS
certificate; external checks confirm HTTP 308→HTTPS and the intended HTTPS 503
setup response, no-store/noindex, including API/private-looking paths. It does
not serve the application yet. Original Caddy config is backed up at
`/etc/caddy/Caddyfile.before-communit-https` on the VM.

A fresh source-only release (208 manifest-verified files, no credentials/data)
is staged at `/srv/communit/staging/20261207-stage1`. Python dependency checks,
locked npm install, normal 18-file frontend build, Python compilation and all
11 deployment preflight fixture tests plus 20 subtests passed remotely. The
npm install initially failed because the private service home is root-owned;
an explicit service-owned npm cache fixed it. Staged code is now root:communit,
not writable by the service user. The actual app directory remains empty.
These checks do not qualify the backend, collector or 1 GiB memory capacity.

Earlier bootstrap installed Python/Node/Caddy and a dedicated service account,
plus 2 GiB swap on the existing disk. SSH uses keys with password authentication
disabled; Source Any is the user's explicit choice for changing networks.
The AppArmor namespace restriction remains enabled and blocks the browser probe.
No global security workaround, Chromium qualification, actual data migration,
app activation, collection or email occurred. Local services and Vercel remain
unchanged. No Git commit or push.

Next: reconcile current served/scheduled/overlay and private stores; carry
homepage share metadata/PNG into the backend build; configure Google callback
and CAPTCHA for this hostname; qualify browser isolation/capacity and restore;
then test the actual app before switching Caddy from the setup response.
Google callback to register on the existing web OAuth client:
`https://communit-ph-beta.eastasia.cloudapp.azure.com/api/account/google/callback`.
Evidence/scripts/logs: `data/azure-bootstrap-2026-12-07/`, especially
`https-stage-verification.json`. Original source candidate remains historical;
use `source-stage1` for this phase. GitHub custom-domain benefits remain pending.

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

## Backend reloaded · December 6, 2026

User explicitly requested reloading the local backend. SQLite-consistent private
backups and an isolated copied-data startup/API preflight passed before replacing
API PID3454 with PID70411 on 127.0.0.1:5002. Exact argv, working directory, environment
and database paths were preserved. Vite PID3483/port5173 remained unchanged.
Direct and Vite-proxied health/public reads passed; all 10 event IDs and six program
IDs remain. Served data rows were preserved apart from normal full-profile source
reconciliation; private account/submission rows, protected stores/configuration,
.env and installed units were unchanged. Current backend source is now loaded.
No collection, mail or deployment occurred; the earlier isolated collector results
were not imported into live listings. Evidence/private backups:
data/backend-reload-2026-12-06/result.json. Reverify PIDs before further process work.

## Collector coverage and admission fees · December 6, 2026

User requested better discovery of Evolve, Cyber Builders & Defenders and the
Philippine Data Privacy Conference, plus an explanation/fix for rejected Meet n8n.
The shared community topic filter now recognizes n8n, workflow automation,
low/no-code development tools and data privacy/protection. Sponsor-only mentions,
PH scope, paid-training exclusion and the separate CTF verifier remain intact.
Admission parsing recognizes participation/entrance/attendance fees and suffix
currencies. An unambiguous mandatory fee overrides a free RSVP placeholder; tiers,
deposits, extras and contradictory positive prices retain appropriate uncertainty.

Admitted the recurring n8n Community Events calendar in sources.community.json.
Community Luma iCal discovery first verifies the public calendar and exact matching
subscription ID. Feed dates only prioritize bounded requests; primary pages retain
all fact authority. A fresh isolated run read the calendar, subscription and 48
details: 265 unique discovery links, one accepted PH event, Meet n8n on Dec 13 at
14:00 PHT, free and waitlisted. Calendar HTML alone showed 18/40 upcoming entries
and omitted that meetup. Coverage remains partial; this is user-directed source
qualification, not a new blind benchmark. The source loads on the next collection.

Known-reference Cyber replay into a copy corrected Free → PHP 950, preserving ID
9c48fd150d417a8a00ec3b51 and first-seen history. It remains titled Makati Tech Circle
on Luma. Evolve, ODPP and Makati host roots are retained as disabled candidates:
Evolve lacks a supported stage-specific schedule with an explicit hackathon year;
ODPP LinkedIn is robots-blocked and its advertised site is Facebook; the Makati
profile exposes no recurring event links. Do not guess a personal calendar route,
copy search snippets into verified facts, or infer the hackathon year/cutoff zone
from the separately dated summit. These candidates are not working monitors.

Validation: 697 broad collector/source/network checks passed, followed by 119
focused checks after final guards and regressions. Fresh n8n qualification and
Cyber identity-preserving replay passed. Independent review was reasoning-only;
the primary agent inspected code, saved responses and outputs. Evidence:
data/collector-coverage-2026-12-06/results.json. Existing databases and frozen
benchmark were preserved; no live correction, API/Vite restart, deployment or mail.
API3454/Vite3483 remained unchanged. Scheduled and served stores remain separate;
the improved trial outputs have not been copied into the served listings.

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

## Performance artifact hook triage · December 6, 2026

Reviewed the organic-clip-path finding in the generated performance fixture
`data/performance-recheck-2026-12-06/current-normal/index.html`. It resolves to the
inherited selected-card underline in bundled CSS. The harness uses this saved build
for performance comparisons, so its bytes were preserved. Added only a file-scoped
`organic-clip-path=*` exception through Impeccable hooks in `.impeccable/config.json`;
the focused detector then passed. No source/UI/artifact edits, collection, process
changes or deployment. The rule remains active outside that single fixture.

## Pre-beta discovery benchmark versus normal collection · December 6, 2026

User requested testing the supplied 13-target / six-check benchmark against normal
collection. One unchanged full scheduled profile ran 01:42–01:50 PHT on a consistent
disposable copy; output was frozen before scoring. No benchmark seeds or second run.
Result: **beta gate failed**. Seven target URLs encountered, three freshly verified
and admitted, public upcoming target coverage unchanged at 4/13 (served snapshot
3/13), zero new benchmark events. Five targets exist in storage including hidden,
unrefreshed MLH. One useful new verified Global AI Council Philippines gathering was
found outside the benchmark. Six checks: three pass, one fail, two not fully exercised.

Confirmed blocker: `luma.com/sxqhscl3`, titled Makati Tech Circle / Cyber's Society,
is labelled Free despite its own saved organizer description saying “Participation
Fee: 950 PHP.” `event_terms.py` misses that fee label/currency suffix. Served DevOps
still says noon; scheduled/trial evidence says 11:00. Drupal, Community Wednesday
and n8n are reached but rejected by topic rules; Digital Frontiers remains stale.
Global-online scope and recurring-source coverage differ from the supplied key.
Normal rolling 45 days also differs from the key's inclusive Dec 6–Jan 19 window.

Orchestration completed; health failed (exit 1): 20 OK, seven partial, one AWS
isolated-browser error among 28 active sources; 24 disabled/ignored. Isolation was
not bypassed. Protected database/configuration/.env/collector-unit hashes matched;
API3454 and Vite3483 preserved. No application fixes, real-store writes, restart,
installed-unit/dist change, deployment or mail. Evidence and exact scoring limits:
`data/prebeta-benchmark-2026-12-06/README.md` and `comparison.json`. This is a
retained-history normal run, not a cold-start blind trial. Legacy private saves,
Foundry, complete HackForGov stage separation and UI/device beta qualification remain
unproven. Independent review was reasoning-only; primary agent inspected artifacts.

## Footer reference adopted · December 6, 2026

Matched the supplied footer reference in `frontend/src/warm-discovery.tsx` and
`frontend/src/no-filters.css`: compact identity and two-line community statement
left, real listing-check date and inline Contact us/Privacy right, full-width
divider and current Manila-year copyright below. Columns stack at 600px. Existing
date validation, contact configuration, Privacy disclosure/opt-out and reading/
static visibility guards are preserved. DESIGN.md and AGENTS.md are updated.

New verification: production build using the project's Node 22 runtime; four
existing contact/privacy browser checks; nine rendered captures across 1440,
820, 674, 390 and 320px including expanded Privacy, enlarged text and forced colors.
No capture overflow, page errors, external requests or writes. Root visually
reviewed the renders; delegated review was reasoning-only without filesystem tools.
The first build attempt used system Node 18 and failed Vite's runtime requirement;
rerunning with the documented `.tools/node` runtime passed.

Evidence: `data/footer-reference-2026-12-06/README.md`; scoped review:
`.impeccable/review/footer-reference/review.md`. Local frontend only, no deployment,
API restart, installed-dist/service change, real mutation, collection or mail.
Existing API3454/Vite3483 preserved. Physical-device/native screen-reader checks
were not run; earlier readiness qualification gaps remain open.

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

## Collector hardening after readiness review · December 5, 2026

The user requested fixes for the collector audit findings. Python public requests
now validate all DNS answers at socket creation and connect directly to the checked
numeric address, preserving hostname/TLS checks. Private/reserved/multicast and
IPv4-transition destinations and proxies fail closed. Redirect responses stay
streamed under the decoded 4 MB limit, including Requests' implicit redirect-body
handling. Destination robots rules are rechecked; cached excessive crawl delays
remain blocked. Retry values are normalized and capped at seven days, and cooldown
skips preserve their original deadline and actual last-attempt time.

An active source failure now makes CLI/manual collection fail while retaining
successful updates. Automatic-review exceptions preserve ingestion and allow later
sources to run. Reports distinguish orchestration completion from health, checkpoint
source results, and record ordinary later failures when storage remains writable.
The new read-only health CLI requires an explicit database and full source profile;
it rejects the newest run if unfinished, stale, failed, malformed or incomplete.
Older successful runs cannot mask it. No schema migration or source admission changed.

Affected paths: `backend/{public_transport,network,collect,collection_health,
manual_collection,opportunity_report}.py`, the explicit urllib3 pin in
`requirements.txt`, and collector tests. Operations: `docs/collector-health.md`
and `docs/architecture.md`. Evidence: `data/collector-hardening-2026-12-05/`.
New verification: 720 collector/deployment regressions passed, including 90 new
transport/lifecycle/health cases; real socket connections were denied and data was
disposable. Dependency consistency and diff checks passed. The read-only command
also accepted existing scheduled run 24 (28 active, five partial, 24 ignored),
confirming compatibility with older saved reports; this did not rerun collection.
Delegated review was design reasoning only; agents had no filesystem access.

No live collection, API restart, installed-unit change, operational data migration,
email or deployment. The next scheduled process imports the updated code; the
served API was not reloaded. The saved event database and served snapshot remain
separate. Target-host Chromium/browser egress, full-run resource/timing checks,
backup restoration and alert delivery remain operational verification work. The
new command does not activate monitoring, and Python socket protection does not
claim to constrain the independent AWS browser renderer.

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

## Local site rerun · December 5, 2026, 21:34 Asia/Manila

At the user's request, restored both stopped local servers: Vite on
`http://127.0.0.1:5173` (observed PID 3483) proxies to API 5002 (PID 3454).
Reverify PIDs before stopping them. Reused the documented served snapshot/profile,
read-only learning overlay and private `.env`; manual collection and account digest
delivery remain disabled. SQLite-consistent listing/account/submission backups
preceded startup. No application code, installed services or deployment changed.

New verification: health, events, opportunities and signed-out account configuration
returned HTTP 200 directly and through Vite; 10 events and six programs are available,
and Google accounts report enabled/configured. Headless Chromium rendered all 10
event controls without page errors or horizontal overflow; verification intercepted
non-GET API requests. No real sign-in, submission, mail or collection was performed.
Logs, backups, HTTP/browser checks and home capture:
`data/local-rerun-2026-12-05-213433/`. No build or full regression suite was needed
for this process-only restart.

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

Implemented the user-requested optional Username in My account, with explicit save,
edit and clearing. It does not prefill private Google identity. The additive account
column and authenticated PATCH endpoint preserve existing OAuth, owner permissions,
saved events and email preferences. Approved signed-in contributions display only
the current chosen name; cleared/deleted accounts have no credit. Public projection
reads are read-only, fail closed and never expose account IDs or Google identity.
Explicit publications are matched by submission ID; collected replacements require
unambiguous normalized links and Manila event dates. Browser caches omit credits.

Build, 42 focused backend tests, nine username browser tests and one real
browser/API/disposable-SQLite flow passed. The original ten account browser tests
passed; the initial username error-focus finding was fixed and rechecked. Screenshots
cover 1440/820/390/320px plus forced colors/enlarged text. A copied-data preflight
preserved public IDs/account configuration. Evidence:
`data/account-username-2026-12-05/`; contract: `docs/google-accounts.md`.

Concurrent approval/publication/Benchmarks work reloaded API 31373 → 38403 and loaded
the username feature too. Direct and proxy verification confirmed the guarded route,
additive username column and preserved existing account fields/saves and all 36
public event IDs. Vite PID 3261 was untouched. The final 249-test backend regression
run passed. No real identity impersonation, email, cloud deployment, credential,
installed-unit or timer change. Evidence: `activation/verified-running-api.json`
under the username evidence directory; reverify PIDs before future process changes.

## Contributor note and review copy · December 5, 2026

`frontend/src/event-submissions.tsx` now places “If published, you’ll be credited
as a contributor in the event details.” above Submit for approval, followed by
the existing CAPTCHA sign-in note. Removed the duplicated review sentence there;
the adjacent review guidance remains (below the form on phones). Existing styles,
16px action gap and submission behavior are preserved. This is copy only;
contributor attribution storage/publication was not implemented by this change.
Details: `docs/event-submissions.md`.

Production build and two existing mocked submission/navigation checks passed. Rendered checks at
1440/390/320px passed with no horizontal overflow or browser errors, and the
primary agent inspected the final desktop/phone captures. Evidence:
`.impeccable/review/submission-contributor-note/after/`. The first check attempt
used unsupported system Node 18; checks were rerun with the existing `.tools/node`
runtime. Existing DESIGN.md/design.json freshness drift was reported by the hook;
no design metadata refresh was performed. Local frontend copy only.

## CAPTCHA sign-in note · December 5, 2026

Added “Signed-in users can submit without completing a CAPTCHA.” immediately
above Submit for approval in `frontend/src/event-submissions.tsx`, grouped with
the review reminder and linked to the button through `aria-describedby`.
The user confirmed they are implementing CAPTCHA separately and requested only
this wording. This edit adds no CAPTCHA, sign-in bypass or backend behavior.
Desktop/390px/320px browser checks show a 16px gap to Submit, no overflow and no
browser errors. TypeScript check passed. Evidence:
`data/submission-captcha-note-2026-12-05/`. Local only.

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
Post-build hook triage confirmed an unused legacy date underline in the generated
bundle; a one-rule exception covers only that final-build HTML. Source checks and
legacy styling remain unchanged.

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

## Section navigation · December 5, 2026

Fresh Events/Courses links now complete the logo opening and actual hero typing,
then transfer focus/scroll to the section. In-tab links from Sources, public account
and other reading views go directly there without reload or hero flash. Preserve
quiet modes, native modified clicks, existing session behavior, event return focus,
history and draft state. A section visit starting from Sources also keeps later
reloads direct. Late data cannot override subsequent user interaction.

All 80 navigation/account/submission/program/calendar/brand regression checks passed;
the final build and 27 focused checks also passed after the session-marker adjustment.
Live captures at 1440/820/390/320px and normal/reduced transitions have no JavaScript
errors or mutation requests; independent motion and code review found no material
fixes. See `docs/section-navigation.md`, `data/section-navigation-2026-12-05/` and
`.impeccable/review/section-navigation/`. Local frontend only.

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

## Local Google sign-in activated · December 5, 2026

User authorized activation and saved Google credentials in `.env.example`. Moved
only the Google values into ignored mode-0600 `.env`, preserving the application
secret, and restored blank template credentials before any diff. Privately checked
the template's Git index and one reachable history revision: neither contained the
client secret. No credential values were displayed, committed or pushed.

After a read-only served-DB backup and isolated preflight (all writable private
stores redirected), enabled accounts in `.env` and restarted only the existing
unsupervised 5002 API, observed PID 292668 → 300003 (reverify). Its complete prior
environment was preserved except the explicitly authorized account credentials/
activation and disabled email gates. Listing DB/profile, read-only learning overlay,
port, public origin, owner settings and disabled manual collection stayed the same.
Account storage initialized separately at `data/accounts/accounts.sqlite3`, with
0700 directory and 0600 file. Email and Azure activation remain on hold.

Added `PrivateQueryRequestHandler` to `backend/app.py` so local Werkzeug access logs
omit query strings without changing requests or normal path/status logging. Retains
Werkzeug control-character escaping. New meaningful HTTP/logging checks live in
`tests/test_private_query_logging.py`; production proxy logging remains a separate
qualification. No frontend or deployed service configuration changed.

Verification: 53 account/deployment/logging tests passed. Isolated OAuth initiation,
origin rejection, cancellation and anonymous access checks passed; the first harness
incorrectly expected 401 for a nonexistent event (correctly 404), then checked the
protected saved-list endpoint instead. Direct and 5173-proxied account session now
return enabled/configured true with email delivery false. All 37 public event IDs
and six program IDs matched; protected DB/WAL and installed-unit hashes were unchanged.
A synthetic callback confirmed query redaction in the actual replacement API log.
Live browser showed an enabled Google button, successful start response and Google's
email-entry screen with no provider or runtime errors. No Google credentials were
entered into that disposable browser and completed sign-in remains for the user.

Evidence, private log and served-DB backup:
`data/google-signin-activation-2026-12-05/run-r_s5zykh/`. AGENTS, RUN_LOCAL and account
docs updated. No collection, installed service/timer changes, email, Azure action,
commit or push. Preserve unrelated work and keep real values only in `.env`.

## Event-detail return label · December 5, 2026

Changed the visible event-details button in `frontend/src/warm-discovery.tsx`
from “Back to the board” to “Back to events,” preserving its handler. Updated
matching event-detail selectors in existing browser suites; auxiliary-page
labels retain their current wording. AGENTS updated.

Verified with the documented Node runtime: build into disposable
`data/back-to-events-build/` and four existing browser checks passed, covering
desktop/320px event details, permalink/reload/return and Back/Forward focus/scroll.
Isolated runner/results: `data/back-to-events-checks/`. Local frontend only;
no backend restart, service/data changes or deployment.

## Duplicate event Share controls fixed · December 5, 2026

Share and Save were siblings with the same event-ID React key. Changing events
while the detail stayed mounted could leave previous Share controls in the DOM.
`frontend/src/App.tsx` now keys Share with `share:<id>`;
`frontend/src/warm-discovery.tsx` keys Save with `save:<id>`. Both retain their
event-specific state reset. Reload an already affected browser tab once to clear
orphaned controls. No styling or sharing/account behavior was otherwise changed.

The regression in `frontend/e2e/event-permalinks.spec.ts` reproduced three Share
buttons before the fix through consecutive permalink history traversal. After
the fix, all three desktop/phone cases passed against local Vite (1366/390/320px),
the disposable frontend build passed, and all 22 permalink/account checks passed
against the production build. Each navigation shares the current event URL;
desktop and narrow-phone screenshots were visually checked. Evidence:
`data/share-duplicates-2026-12-05/`. AGENTS updated. React review found only the
intended key changes; the design hook passed and flagged an existing stale
design sidecar, left outside this fix. No deployment, backend restart or database
change was performed for this task.

## Browser tab title simplified · December 5, 2026

Changed the main HTML title and the listing defaults in `frontend/src/App.tsx`
and `frontend/src/source-sharing.tsx` from `Tech Board | CommunIT` to `CommunIT`.
Event and auxiliary-page titles retain their descriptive names. Updated the
existing title expectations in beta-assets, event-submissions and directory
browser checks; retained prototype HTML files were not changed.

Verified: frontend build into disposable `data/beta-build/` and four existing
beta browser checks passed (desktop/phone assets, event permalink/reload and
submission-page return). The initial build used incompatible system Node 18;
rerunning with the documented `.tools/node/bin` runtime passed. React review
found no hook or behavior changes beyond title text. AGENTS updated. Local only;
no deployment, backend restart, service/data change, commit or push.

## Local application secret generated · December 5, 2026

User clarified that Google supplied only a client ID and client secret. Generated
the separate `COMMUNIT_ACCOUNT_SECRET` with `secrets.token_urlsafe(48)` and saved it
only into the blank private `.env` field using an atomic write. The value was not
displayed. Verified 64 characters, mode 0600, Git exclusion/untracked status, shell
syntax and byte-for-byte preservation of every other setting. Template secrets
remain blank. RUN_LOCAL, account docs and AGENTS now distinguish the generated app
key from the two Google credentials; keep it stable across restarts. No restart,
activation, service/database change, email, cloud action, commit or push.

## Private local OAuth environment prepared · December 5, 2026

At the user's request, created root `.env` with mode 0600, blank Google client ID,
Google client secret and separate account secret, the existing 5173 public origin,
and disabled account/email flags. It contains no listing DB, source, port or
collection overrides. `.env.example` documents the same account fields without
secrets; `.gitignore` now also covers named environment files and their variants,
while retaining blank `*.env.example` templates. Do not print populated values.

RUN_LOCAL documents explicit shell loading because `python -m backend.app` does not
automatically read `.env`, plus the exact local Google callback. Account docs and
AGENTS were updated. Values entered later do not update the running backend; real
credentials and separately authorized activation/restart are still pending.

Verified: mode 0600, shell syntax, no tracked private environment files, ten Git
ignore/template cases, disabled account/email gates, no data/port/frontend overrides,
and whitespace checks. No application code changed, so backend/browser suites were
not rerun. No credentials generated, process restart, service/timer/database change,
email, Azure action, commit or push.

## Local backend reloaded for account routes · December 4, 2026

After asking to hold Azure provisioning/deployment and auth/email activation until
explicit authorization, the user requested a local backend reload to fix unavailable
auth. The existing 5002 process (212102) lacked account routes. Its actual environment
also had public accounts disabled and no Google client ID/secret, account secret or
email connection. Reloaded only this unsupervised local API, preserving its complete
environment/argv/cwd and all targets. New observed PID: 292668; reverify before acting.

Before termination, backed up the served preview DB with SQLite's read-only backup
API, tested the current app against a disposable copy with isolated private-store
paths, compared public IDs and revalidated the original PID identity. Restarted with
a detached process and private log. `/api/account/session` now returns 200 directly
on 5002 and through Vite 5173, with enabled/configured false. This fixes missing
routes, not real Google sign-in. All 37 current public event IDs and six program IDs
matched before/after; protected DB and WAL fingerprints remained equal. Earlier
41-event counts describe older snapshots, not this pre-reload response.

No account credentials were created, auth/email flags changed, owner credentials
read, account DB initialized, worker run, cloud resource changed or installed
service/timer modified. Azure and auth/email activation still require the user's
explicit instruction. Evidence/backup/private API log:
`data/google-accounts-2026-12-04/local-backend-reload/`. RUN_LOCAL and AGENTS updated.

## Footer refined with Impeccable · December 4, 2026

Main listing/event footer now uses the existing decorative logo, a 20px wordmark
with a 44px home target, 13px supporting text, and a clearly separated verified
update timestamp. The responsive grid groups identity, freshness and Contact,
retains the existing shared width/gutters, and stacks on narrow phones. Privacy
remains a collapsed native full-width disclosure; its text, opt-out, analytics
behavior and static/prototype/detail exclusions are unchanged. No new assets.
Changed `frontend/src/warm-discovery.tsx` and `frontend/src/no-filters.css`;
new styles use a main-only modifier. AGENTS and the Warm surface brief were updated.

Verification: isolated production build passed; 22 existing contact, analytics
and learning-detail browser checks passed, with the existing disabled-inbox test
intentionally skipped. Eleven additional browser scenarios passed: five widths
(320, 390, 820, 1078, 1440), doubled footer text on phone/tablet, forced colors,
missing freshness, event reading and the retained prototype. Checked native
keyboard disclosure, 44px targets, overflow and console errors. Final screenshots
were inspected. An initial capture harness waited for a learning-card selector
absent from the older prototype; the corrected harness passed all 11 scenarios.
The Impeccable screenshot helper lacked a discoverable browser, so the installed
Playwright Chromium supplied captures. Design hooks reported no new findings;
the existing DESIGN/sidecar mismatch remains untouched. A delegated review covered
layout logic only, not independent source or visual inspection.

Evidence: `data/footer-2026-12-04/`, `.impeccable/review/footer/after/` (final captures
include `normal`, `large-text`, `forced-colors` and route names). Static exclusion
was retained in source; the static-snapshot suite was not rerun for this refinement.
Local frontend only; no deployment, installed dist, API restart, service, collector,
database, account, email, commit or push changes. No outstanding footer work known.

## Google-only public accounts prepared for Azure · December 4, 2026

User requested implementation of public accounts, Google auth only, with email
notifications and suggestions for user benefits. Main Sign in / My account now
opens `/?view=account`. Implemented Google OIDC code/PKCE/state/nonce flow, verified
identity, separate private SQLite/session storage, save/remove public events,
default-off weekly/learning preferences, confirmation/unsubscribe, sign-out and
recent-auth deletion. Owner permissions remain isolated. Account routes are excluded
from analytics and static snapshots make no account calls. Official Google sign-in
asset is unmodified and included in the production allowlist.

The private outbox and Azure Communication Services Email adapter support explicit
preview vs delivery, current Manila-week deduplication, current public evidence,
send-time consent checks, daily attempt limits that survive opt-out, and uncertain
submission states without automatic resend. No email is sent from API requests.
Separate account environment, preflight and inactive worker/timer templates were
added to Azure preparation. Collector access excludes account secrets/storage.
Google credentials, real proxy/cookie verification, sender/domain configuration,
bounce/suppression handling, budget review and live delivery qualification remain
pending. Features are disabled until explicitly configured. Details and follow-up
benefits: `docs/google-accounts.md`; Google asset provenance is under `docs/brand/`.

Validation: 178 account/mail/owner/submission/release/backend checks passed; another
18 deployment/preflight/release checks passed (six repeat the release checks).
Production build passed. Full beta run had 104 passes, one existing skip and three
stale navigation expectations for the previous owner Sign in destination. Updated
those expectations; all 19 account/calendar checks then passed, including a new
event → Sign in to save → Escape/focus regression. No product changes were needed
for those expectation failures. The disposable browser → callback → real private
DB/session → save/preferences → delete integration passed, with mocked Google only.
Seven static-snapshot checks passed with zero API/mutation calls using the existing
saved public data. No new collection or snapshot capture.

Viewed signed-out/signed-in captures at 1440/390/320px; first-viewport helper passed
desktop/phone; enlarged-text/forced-colors browser checks passed. Design detector
returned no account findings. Inline local UI review disposition: ship. Separate
review agents lacked filesystem/tools; no independent source or visual review is
claimed. A supplied worker-algorithm review confirmed atomic pending claims and the
in-flight unsubscribe limitation. Existing DESIGN sidecar drift remains untouched.

Evidence: `data/google-accounts-2026-12-04/`, `.impeccable/review/google-accounts/`.
Source-only release export includes the account implementation/docs/asset and inert
templates; no credentials, DBs or test-provider stub. Test servers were temporary.
Existing local API/collector, served/scheduled databases, installed frontend/dist,
owner credentials and deployed static sites remain unchanged. No cloud resource,
deployment, real email, commit or push. Preserve unrelated uncommitted work.

## Equal learning previews and dedicated details · December 4, 2026

The user requested the existing painted placeholder on learning cards, then moved
the extra details and official link to a dedicated reading page. Cards now show
artwork, title, publisher/benefit label and benefit introduction. Native full-card
links open `/?view=program&program=<id>`. A shared artwork component preserves
ISC2/TESDA/Ignite images and uses the existing painting when artwork is absent or
fails. The final follow-ups put the official action and Terms checked date below
the detail image, align the detail page with the navbar logo (1240px container,
40/24/16px gutters), and give every preview the tallest card's natural height
using equal grid rows. No fixed card height, text clamp or extra asset.

Full benefit (including TESDA's verbatim catalogue), eligibility, costs and
availability remain on the reading page. `useOpportunities` shares the same
validated, current catalogue with the list and details. Existing expiry and
static-only data selection remain authoritative. SourceSharingBoard owns program
navigation, Back/history/Escape and focus/scroll restoration; visited details stay
mounted so Sources can return to the original link. Expired or cold returns focus
Courses. Unknown/expired programs show an unavailable state without an official
action; event/owner routes keep precedence. Hidden asynchronous results do not
steal focus. Submission drafts and private queue behavior remain unchanged.

Changed frontend paths: `learning-program-card.tsx`, new
`learning-program-detail.tsx`, `learning-cards.css`, `global-opportunities.tsx`,
`source-sharing.tsx`, `navigation.ts`, `warm-discovery.tsx` and the auxiliary-query
cleanup in `App.tsx`. Updated learning/static browser expectations and registered
the new details checks. AGENTS and the learning surface brief record the new
rules; existing DESIGN sidecar drift was not repaired as part of this extension.

Verification actually run: isolated production build and 35 relevant browser
checks passed; six static snapshot checks passed using the existing December 4
snapshot byte-for-byte, with zero API/mutation calls. After the final equal-height
CSS change, production build and all nine learning checks passed again. Live
checks at 1440/1078/820/390/320px confirm all six cards share dimensions, no copy
clipping/overflow, exact logo/Back/image/action alignment, action below image and
no page errors. Missing/failed artwork, forced colors, direct links/retry/expiry,
keyboard/history/Back, Sources nesting and submission regressions passed.
Logs/geometry: `data/learning-details-2026-12-04/`; final captures:
`.impeccable/review/learning-details/`. Initial Node 18 build failed; all final
builds use the repository Node 22 runtime. The first 35-check run had one early
page-render timeout; the full corrected run passed all 35.
Independent visual/source review found no material issues and marked the change
ship: `.impeccable/review/learning-details/review.md`.

Local frontend only. Temporary test previews stopped; normal 5173 service stays
running. No backend, installed service, collector, database, installed dist,
asset provenance, public data, deployment, commit or push changes. Static checks
preceded only the final equal-card sizing CSS; final sizing was separately built
and verified on main. No outstanding implementation work is known.

## Original white event cards restored · December 4, 2026

User reverted the entire poster-color treatment. Main/no-filters rows again use
paper white #faf9f6, dark text, muted metadata and cobalt time/hover, with original
8px/10px padding and full copy width. Removed the palette hook/decorative markup
from explore-board.tsx, all bleed/responsive/forced-color CSS from no-filters.css,
the palette helper and its experiment-only tests/config registration. Historical
evidence and reports remain; removed helper/test copies are in the evidence folder.
Original artwork, painted placeholder, hover tilt/shift and keyboard/Back remain.

Isolated production build passed. Fresh live checks at 1440/390/320px confirmed
white backgrounds, dark text, original padding, no gradient/palette layers or
horizontal overflow, no page errors and restored Back focus. Evidence:
`data/card-white-restored-2026-12-04/` and
`.impeccable/review/card-white-restored/`. AGENTS, DESIGN and the main surface brief
now record the restoration; earlier color-bleed entries below are superseded.
No new tests were added for this revert. Local frontend only; no backend/service/
collector/database/installed dist changes, deployment, commit or push.

## Prominent poster colors and a white card edge · December 4, 2026

User requested stronger color across about 80% of cards. Main/no-filters now keeps
its sampled palette through 80% of desktop/tablet rows, then fades to paper white.
Phones use a 24px edge. Shared edge-width styling ends copy 8px before the fade,
so adaptive white/dark text never crosses into an unreadable background. Primary
and secondary contrast are checked over the colored ramp. Fallback explicitly
resets every foreground, and palette-version state rejects obsolete hot-reload
colors. This supersedes the pale text-area wash below. Original poster sizes,
hover/focus/Back, placeholder and forced-colors behavior remain.

Changed `frontend/src/event-card-palette.ts`, `no-filters.css` and palette browser
checks. Isolated production build and all 10 targeted browser checks passed.
Live 1440/820/390/320px views have no overflow or page errors. Evidence:
`data/card-bleed-strong-2026-12-04/` and `.impeccable/review/card-bleed/strong/`.
Details/limitations: `docs/warm-discovery/card-bleed-strong-2026-12-04.md`.
AGENTS, DESIGN and the main surface brief updated; existing sidecar drift remains.
Temporary test preview stopped. Local frontend only: no new assets/dependencies,
backend/service/database/collector/installed dist changes, deployment, commit or push.

## Poster colors fading into white cards · December 4, 2026

Main/no-filters event cards now extend each poster's colors from the left into the
original paper white at the right edge, following the user's gradient clarification.
The text begins on a checked pale wash with dark primary type and palette-tinted
secondary type. A clipped blurred spill remains clear of the copy. Sampling leaves
original artwork loading unchanged; CORS-unreadable pixels use a pale fading wash,
and missing/unsafe/failed images use the existing painting and its palette.
Preserved card geometry, decorative images, hover tilt/shift, keyboard/Back and
forced-colors behavior. Hero, details and learning presentation are unchanged.
Implementation: `frontend/src/event-card-palette.ts`, `explore-board.tsx` and
`no-filters.css`; four new browser checks join the beta config.

Isolated production build passed. All 26 targeted browser checks passed across
two final runs: the combined run ended with exit 143 after 24 passes without an
assertion failure, and its remaining two navigation checks passed separately.
Live 1440/820/390/320px captures have no overflow or page errors. Minimum actual
secondary contrast for the three reference posters is 6.61:1. Evidence:
`data/card-bleed-2026-12-04/` and
`.impeccable/review/card-bleed/after/white-right-*.png`. The earlier full-color
captures are superseded. Details and verification limits:
`docs/warm-discovery/card-bleed-2026-12-04.md`.

AGENTS, DESIGN and the main surface brief were updated. The pre-existing design
sidecar drift remains outside this task. Temporary test preview stopped; no new
assets/dependencies, backend/service/collector/database/installed dist changes,
deployment, commit or push.

## Calendar background pop · December 4, 2026

User requested the same quieter navbar animation on the calendar. Main/no-filters
event-date buttons and enabled month arrows now give only their background a 280ms
initial pop, using the same 1.07/.94 → .98/1.04 → 1 scale sequence. Numbers, dots,
arrow icons, native controls and the glass panel stay fixed. The change is contained
in no-filters.css: a decorative pseudo-element preserves the existing date fills,
transparent 2px gutters and hover colors. Today remains cobalt with or without events.
Reduced motion and forced colors are static; fine-pointer hover gates the animation.
Forced colors hides the decoration and preserves explicit system borders and Today.
No calendar data, date grouping, disclosure, navigation or click-handler changes.

Isolated production build passed. All nine existing calendar/navigation checks passed.
Additional disposable checks passed at 1440/1100/1099/390/320px, covering date/arrow
animation at peak and after settling, stationary content/targets, quick departure,
disabled arrows, reduced-motion switching, keyboard/date jumps, Today in both forms,
forced colors and phone touch. No browser page errors. Evidence:
`data/calendar-pop-2026-12-04/`; visual evidence:
`.impeccable/review/calendar-pop/`.

Impeccable captured normal/reduced date/arrow/exit states, but its reports did not
identify the pseudo-element animation duration. Supplemental browser captures sample
the actual CSSAnimation at 0–280ms and record its matrix plus stable target/content
bounds; these are the motion evidence, with the tool's timing limitation kept explicit.
Independent visual review: ship for the captured calendar date/arrow/exit states;
no material fixes. Report: `.impeccable/review/calendar-pop/motion/review.md`.
Design records updated. No backend/service/collector/database/installed dist changes,
deployment, commit or push; disposable fixture preview only.

## Background-matching navbar and quieter jelly hover · December 4, 2026

User restored the navbar to the same color as the page, then clarified that only the
initial pop should feel like jelly, with the letters staying still and the login
hover unchanged. Main/no-filters shared mastheads are transparent and shadowless
with the original 18px backdrop blur. Events/Courses/Sources labels stay stationary;
their nested decorative background makes a small 280ms squash/stretch and settles
at normal size. Sign in (and its Analytics replacement) keeps the 420ms label jelly,
settling 2px up at 1.08 scale and returning over 160ms. Native links, logo, destinations,
44px targets, 56px resting geometry, wrapping, Back focus and logo handoff remain.
Keyboard/touch/quiet modes do not deform labels or backgrounds. Existing opaque
transparency and forced-colors fallbacks remain.

The latest isolated production build passed, followed by all six navbar browser
checks at 1440/820/390/320px, including hover interruption, stationary regular labels,
preserved Sign in motion, Sources/Back, keyboard, quiet modes and enlarged text.
That rerun confirms the hidden-target animation cleanup fix: cancel without committing
styles when a view is hidden or unmounted. The preceding combined run passed all
ten logo-opening checks and exposed that cleanup error in one navbar test; the final
six-check rerun is authoritative for navigation. Logs and build:
`data/jelly-navbar-2026-12-04/`; screenshots and motion evidence:
`.impeccable/review/jelly-navbar/`. Six final hover/exit/login captures across normal
and reduced motion report no deterministic findings.

Hook triage: the same unused legacy selected-date polygon in styles.css:116 is bundled
but not rendered by main. Added only an organic-clip-path exception for
`data/jelly-navbar-2026-12-04/build/index.html`; the focused detector rerun passes.
The prior final-build exception remains. Legacy source CSS and unrelated design
sidecar drift remain unchanged. This supersedes the tinted glass navbar below.
Local frontend only; no backend, service, collection, database, installed dist,
deployment, commit or push changes.

## Glass navbar · December 4, 2026

Post-completion hook triage: the final verification bundle contains an unused legacy `.event-card` polygon underline from styles.css:116. Main renders `.explore-card`. Added only an `organic-clip-path` exception for `data/glass-navbar-2026-12-04/final-build/index.html`; no UI/source change, and the focused detector rerun passed.

The user requested a responsive glass navbar with polished interactive states and React/CSS/Framer Motion through Impeccable. Shared main/detail, Sources/submission and owner mastheads retain the 56px resting header, logo opening geometry and native destinations. `frontend/src/no-filters.css` adds translucent paper, 24px blur, slight saturation, a soft shadow and compact 44px navigation targets. `frontend/src/glass-navigation.tsx` supplies one decorative sliding hover/focus plate with `framer-motion/mini`: 240ms arrival and 120ms exit, stationary links, interruptible transform/opacity feedback, immediate reduced motion and no touch hover. Dark labels preserve contrast over scrolling artwork; keyboard focus/current-page states use cobalt on opaque pale cobalt. Forced colors retains system outlines and removes decorative glass/motion. Reduced transparency and unsupported blur use opaque paper. Navigation can wrap for enlarged text or long owner labels.

Integrations are in warm-discovery.tsx, source-sharing.tsx and owner.tsx; earlier prototypes keep their original navigation. Framer Motion 14.14.0 is pinned in package.json/lock; existing dependency versions did not change. New glass-navigation browser checks join the beta gate. DESIGN.md and the main surface brief record the treatment.

Build passed in isolated `data/glass-navbar-2026-12-04/final-build/`. Initial beta: 74 passed, one intentional skip, one pre-page clock.pauseAt race. Regression rerun: 33 passed, including the failed clock case and all logo/calendar/owner checks; a new test's ambiguous Back locator was corrected. All six final navbar tests passed, covering hover interruption/gaps, Sources/Back focus restoration, keyboard/quiet modes, 1440/820/390/320px, all shared routes and enlarged text; authoritative result in `verified-navbar-tests.log`. Touch smoke at 320px confirmed no persistent hover. Independent code review found no concrete regressions. Motion capture found no deterministic issues; visual reviewer approved the captured desktop hover/exit region. Screenshots and motion evidence: `.impeccable/review/glass-navbar/`; logs, source hashes and review: `data/glass-navbar-2026-12-04/`.

No backend restart, collector, database, service, installed frontend/dist, remote deployment, commit or push changes. The design hook reported the existing sidecar is older than DESIGN.md; its separate refresh remains outside this refinement.

## Painted placeholder in event details · December 4, 2026

Fixed the missing detail-view fallback: EventPaper now forwards an optional
imagePlaceholder to EventCover, and main/no-filters supplies the same exported
EventImagePlaceholder used by listing rows. Detail styling fills the existing slot
with the painting and hides it in forced colors. Existing missing/unsafe/failed URL
handling, valid original artwork, decorative semantics and organizer-link accessible
name remain intact. No new asset, dependency, fetching logic or React effect.

Production build and 13 asset/permalink browser tests passed, including two new
1440/320px regressions covering list-to-detail/Back, direct links, missing/failed/
unsafe URLs, valid original artwork, forced colors and overflow. The initial test
attempt reached an unrelated static preview on occupied port 5182; authoritative
results use isolated port 5196 in `data/detail-placeholder-2026-12-04/verified-tests.log`.
Actual AWS event captures at 1440/390/320px confirm loaded 360px/260px-high painted
slots with no overflow or runtime errors; reviewed in `verified-live/` under the
same directory. React changes reviewed; design and provenance docs updated.
Temporary preview stopped. No backend, database, service, installed dist, deployment,
commit or push changes.

## Dedicated event submission reading page · December 4, 2026

The listing invitation now opens `/?view=submit-event` instead of expanding inline.
The serious presentation uses the shared masthead and Back control, a strong heading
and review guidance beside a bordered paper form. At 800px and below the form follows
the introduction and longer guidance follows the form. The three requested facts and
all private intake/owner-review behavior are unchanged.

The Sources wrapper now coordinates auxiliary reading pages while keeping the board
and visited form mounted. Back/Escape/browser history restore focus and scroll, including
nested Sources visits. Drafts and pending acknowledgments stay in React memory only;
configuration/POST completions cannot focus hidden content. Direct links bypass the
logo opening; owner and event query routes retain precedence. The history state stores
navigation markers only, never submitted field values. A reloaded reading entry with
no in-memory return context falls back to the appropriate board control.

Implementation: `frontend/src/event-submissions.tsx`/`.css`, `source-sharing.tsx`,
`navigation.ts`, and the existing App/brand-opening route guards. DESIGN, PRODUCT,
sidecar, surface brief and `docs/event-submissions.md` reflect the refinement. Independent
visual review: **ship**, no material fixes. Settled 1440/390/320/758px and forced-colors
captures: `.impeccable/review/event-submission-page/`. Live read-only checks found no
horizontal overflow or runtime errors; measurements are under
`data/event-submission-page-2026-12-04/`.

Verification: normal and static production builds passed; **39 targeted beta browser
checks passed across runs** (submission, event links, brand opening and calendar).
The initial process ended with exit 143 after 35 passes and no assertion failures;
all nine calendar checks passed on the isolated completion run. The two nested-Sources
checks passed again after their contextual Back-label correction. **Six static browser
checks** and **one disposable browser → API → private SQLite → owner approval check**
passed. The latter verifies anonymous queue rejection, missing-CSRF 403, persisted
approval, unchanged public listings and logout revocation. Existing backend protections
were retained; this frontend refinement does not claim a new whole-system audit.

Local frontend only. No backend restart, real test submission, owner credential access,
listing/learning DB modification, installed-dist overwrite, service change or deployment.

## Private event submissions and owner review · December 4, 2026

Main now places “Know an event that's not here?” / **Submit Event** immediately
after the event list and before Learning & certification. The inline form collects
event name, Philippine date/start time and a public event link. It replaces the
mounted email suggestion form; contact/correction emails remain. Successful intake
saves a private pending record. Owner dashboard (`/?owner=analytics`) adds pending,
approved and rejected queues with authenticated, CSRF-protected review actions.
Approval records a decision only: publication still requires existing event evidence
and scope checks. No URL retrieval, collection or automatic publication occurs.

Implementation: `backend/event_submissions.py`, `backend/submission_routes.py`,
owner-access integration, `frontend/src/event-submissions.tsx`/`.css`,
`owner-submissions.tsx`, shared Warm placement and owner dashboard. New private
storage is ignored `data/owner/event-submissions.sqlite3`; optional override
`COMMUNIT_SUBMISSIONS_DATABASE`. Exact `COMMUNIT_PUBLIC_ORIGIN` and valid owner
configuration are required. Keep strict schema/body/date/link validation, escaped
text, no server URL fetch, persistent quotas/capacity, private-file collision guards,
parameterized SQL and atomic decisions. See `docs/event-submissions.md` for API,
maintenance and reverse-proxy limits. Quotas use the direct peer; a shared proxy
shares client limits until an explicitly trusted address policy is configured.

Activated only the existing local API on 5002 (new observed PID **212102**, reverify),
with its existing event DB, sources, read-only learning overlay and owner settings.
The 5173 preview is working. All **41 public event IDs and six program IDs** and the
sources hash match before/after. Preview backup and activation evidence:
`data/event-submissions-2026-12-04/`. The agent did not read real owner credentials,
sign in as the real owner or add test records to the real queue. Installed units,
schedule, protected/scheduled DB targets and `frontend/dist` remain unchanged.
No remote deployment, Git commit or push.

Verification: **171 backend checks passed** across submissions, owner access, public
sources, snapshot and Vercel preparation. Independent security review passed 78
submission tests and 20,000 malformed-URL probes with no actionable new findings.
Normal and static production builds passed. Current beta checks total **69 passed,
one intentional skip**, across completed runs: the final full run was interrupted
after case 61; the remaining owner suite was run separately, and its transient
credential-fill timing failure passed on isolated rerun. **One real browser → API →
SQLite → owner review test** and **six static snapshot browser checks** passed.
Public static builds issue zero submission/owner API calls. Production npm audit
reported zero known dependency vulnerabilities. Local 1440/390px checks confirmed
placement, availability, no overflow/runtime errors and unauthenticated queue 401;
no real submission was sent. Final 1440/390/320px captures were independently
reviewed: **ship**, no material frontend fixes. Security review is scoped to this
feature, not a guarantee of zero vulnerabilities or deployment readiness. DESIGN,
PRODUCT, sidecar behavior notes, AGENTS and RUN_LOCAL are updated.

## Glass calendar and clear date gutters · December 4, 2026

User requested removal of white date borders and a glassmorphism calendar using
Impeccable. `no-filters.css` adds a decorative translucent paper-gradient layer
behind calendar details, with 18px backdrop blur, 16px corners and a soft shadow.
Negative insets preserve the existing grid and targets rather than consuming their
space. Date highlights and Today now have clear 2px gutters with clipped backgrounds,
removing the visible white outlines while keeping adjacent dates separate. Cobalt
Today, keyboard outlines, month/date navigation and event-row styling remain.
Reduced transparency and unsupported blur use opaque paper; forced colors restores
explicit system-color date borders and removes glass/shadow.

Production build and all nine existing listing-calendar browser checks passed.
Final built-output checks at 1440/1100/1099/390/320px confirm clear date gutters,
36/44px targets, in-bounds glass, no overflow, keyboard date jumps, unchanged event
counts, forced colors and reduced transparency, with no runtime errors. Desktop
and phone captures reviewed; Impeccable also captured current local main at
1440/390/320px. Evidence/build/scripts: `data/calendar-glass-2026-12-04/`.
Temporary preview stopped. No backend, data, service, installed dist, deployment,
commit or push changes.

## More visible event hover · December 4, 2026

User requested stronger movement in the middle of event listings. Main/no-filters
now adds an 8px right shift independent of pointer position and scales the existing
tilt from 2.5 to 4 degrees per axis. A 1600px perspective keeps the widest rows inside
their gutters; arrival is 220ms and return 180ms. Existing stationary wrappers,
reset handling, focus behavior and quiet/touch guards remain. Learning cards retain
their original tilt without horizontal shift. Only `no-filters.css` changes runtime.

Production build passed in disposable output. Browser checks at 1440/1099/1024/768/
390/320px passed center/corner movement, stationary layout, no horizontal overflow,
leave/scroll/blur reset, live quiet-mode changes, touch, shifted right-edge click,
Back focus and program-card isolation, with no runtime errors. Live main on 5173
also confirms the 8px center shift. Normal/reduced entry and exit captures use a
Playwright fallback: the skill CLI captured color but missed the RAF-driven
transform. Actual pointer-triggered CSS transitions were sampled through WAAPI;
these are continuity evidence, not wall-clock performance measurements.
Evidence/build/scripts: `data/event-hover-2026-12-04/`; reviewed capture inputs:
`.impeccable/review/motion/event-hover/*-verified/`. Temporary preview stopped.
Fresh motion review: ship for sampled center entry/exit and matching reduced-motion
states; verdict in `.impeccable/review/motion/event-hover/review.md`.
Local frontend only; no backend, database, service, installed dist or deployment
changes.

## Skip-to-events control removed · December 4, 2026

Removed the requested “Skip to events” link from `frontend/src/warm-discovery.tsx`
and its obsolete refinement rule in `frontend/src/warm-refined.css`. The existing
keyboard-handoff expectation in `frontend/e2e/brand-loading.spec.ts` now targets
the CommunIT home link. Events navigation, Browse events and section targets remain.

Production build and all 10 existing brand-loading browser checks passed via the
beta command. Live 1440/390px checks confirmed link absence, first keyboard focus
on home and Browse events focus transfer. Desktop/phone captures reviewed under
`data/remove-skip-2026-12-04/`. Local frontend only; no deployment, backend, service,
data or installed dist changes. AGENTS updated; no remaining implementation gap.

## Painterly event placeholder · December 4, 2026

User requested a painting instead of corporate-looking geometry. Generated a
text-free gouache/oil-pastel-like abstract composition through the built-in image
tool, with loose blue, sage, ochre and terracotta brushwork on cream. The local
640px WebP is 73,584 bytes, included in Vite's explicit production allowlist. A
decorative lazy image replaces the inline SVG, filling the existing slots with
cover cropping; actual organizer artwork retains its original presentation.
Forced colors hides the painting. Missing/unsafe/failed URL handling is unchanged.

Production build passed. Browser fixtures against that built output at 1440/390/320px
confirmed missing/failed fallbacks, valid original images, exact asset bytes/MIME,
stable slot sizes, Back focus, forced-colors handling, no overflow or runtime errors.
Screenshots reviewed; temporary preview stopped. Evidence/master/build:
`data/painterly-placeholder-2026-12-04/`; prompt and provenance:
`docs/brand/event-placeholder-painting.md`. No backend, data, service, installed dist
or deployment changes.

## Artistic event placeholder · December 4, 2026

User removed the placeholder text and requested artistic imagery. EventImagePlaceholder
now renders a decorative inline geometric composition using existing cobalt, navy,
paper and grey tokens. Removed the small logo/caption and their old sizing rules;
the artwork fills the same responsive slots and resolves system colors in forced
colors. Existing missing/unsafe/failed URL handling and valid artwork are unchanged.
No new asset, dependency, animation or network request is needed.

Production build passed. Missing/broken/valid fixture checks and captures at
1440/390/320px confirm no caption, correct slots, original images, no overflow and
no runtime errors. Normal and forced-colors captures reviewed. Evidence/build:
`data/artistic-placeholder-2026-12-04/`. Local frontend only; no backend, data,
service, installed dist or deployment changes.

## Missing event image placeholder · December 4, 2026

Main/no-filters event rows now supply a placeholder to shared EventCover: the existing
40px CommunIT logo and “No image available” on pale cobalt. It replaces the blank
slot for missing/unsafe URLs and failed downloads, using the existing failed-URL
handling. Valid images remain untouched. No new assets, hooks or requests are added
beyond the already bundled/cached logo; other presentations and detail fallbacks stay
unchanged. Forced colors keeps system-colored text and hides the decorative logo.

Production build and all 12 existing asset/logo-opening checks passed. Browser
fixtures at 1440/390/320px verified missing, unsafe, failed and valid artwork, stable
160x160/112x140/96x120 slots, Back focus restoration, forced colors, no overflow and
no runtime errors. Captures reviewed in `data/event-placeholder-2026-12-04/`.
Local frontend only; no data, backend, service, installed dist or deployment changes.

## Event borders removed · December 4, 2026

User removed event borders. Main/no-filters now uses border:0 and omits the obsolete
forced-colors border-color override; keyboard focus remains visible. Learning cards
keep their 1px outlines. Production build passed, and desktop/390/320px live checks
confirmed all 15 event rows have 0px borders, six learning cards remain outlined,
focus is 2px, and there is no overflow or runtime error. Captures reviewed under
`data/borderless-events-2026-12-04/` (browser-only Luma image fixtures). No backend,
data, service, installed dist or remote deployment changes.

## Stronger grey across half the visible screen · December 4, 2026

User requested more prominent grey extending halfway down, then explicitly clarified
the visible screen. Main/no-filters now holds `#dfe1df` through 50svh and fades to
paper `#faf9f6` at 85svh. The background remains fixed to the viewport. Secondary
text darkens to `#596269` for 4.73:1 contrast on the darkest canvas; first paint and
theme color match. Forced colors still uses system tokens and removes the gradient.

Production build and design scan passed. Live local hero/listing captures at
1440/390/320px confirm no overflow/errors and preserve all 15 rows; pixel sampling
confirms solid grey at the halfway point and paper below the fade. External Luma
photos use a labelled browser-only fixture substitution for these captures.
Evidence and disposable build: `data/extended-grey-2026-12-04/`. No backend, data,
service, installed dist or remote deployment changes.

## Relative listing dates · December 4, 2026

User requested Today/Tomorrow for matching date headings. Main/no-filters now passes
the existing Manila day state into ExploreDays; its memo comparison includes that
day so the headings refresh at midnight and on focus/visibility recovery. Tomorrow
uses date-key arithmetic, independent of the browser timezone. Other headings,
group IDs/order, calendar jumps and detail dates are preserved. Relative headings
keep exact time semantics and an accessible label/title with the absolute date.

Production build and eight existing calendar/navigation tests passed. The new
midnight/year-rollover regression passed in an America/Los_Angeles browser after
correcting its calendar navigation setup. Desktop/320px fixture captures show Today,
Tomorrow and Dec 6, with no overflow or runtime errors; reviewed in
`data/relative-dates-2026-12-04/`. Design scan and diff checks passed. Local frontend
only; no backend, database, service, installed dist or remote deployment changes.

## Simplified listings, larger images and type · December 4, 2026

User requested leaner listing content and clarified that time and images stay.
Main/no-filters rows retain image, supported Manila start time, name, organizer,
location and interest. Ongoing/end summaries, price, registration/review badges and
separate attendance labels now appear only in event reading. Online remains a valid
location. Existing evidence/unknown handling and date-only time omission are preserved.
`summaryOnly` is passed to shared `ExploreDays`, including its memo comparator;
other presentations retain their existing metadata.

User selected large left images with details beside them, then requested matching
larger typography and a quiet border. Image slots are 160x160px desktop, 112x140px
at <=600px and 96x120px at <=360px, with 24/16/12px gaps and uncropped original ratios.
Titles are 20px desktop/18px phones; time, organizer, location and interest are 14px.
Rows have a full 1px border mixing 65% border token with paper, 12px corners and no
shadow. Forced colors uses ButtonBorder. One event per row, date headings/calendar,
hero, learning cards and full detail/Back behavior remain.

The final content/large-image/type build passed all 26 existing calendar/navigation,
permalink/Back and learning checks. The subsequent 1px border was directly checked
at 1440/390/320px, including forced colors. Final production build is isolated under
`data/listing-summary-2026-12-04/build/`. Live local checks at 1440/1024/390/320px
confirmed all 15 rows retain covers and 14 supported times, omit extras, wrap without
overflow and restore keyboard focus on Back; detail registration facts remain.
Captured views were reviewed. External Luma downloads were slow, so explicitly named
fixture captures substitute one bundled photo only in the test browser to inspect
fully loaded geometry; saved URLs and shipped images are unchanged. Evidence:
`data/listing-summary-2026-12-04/`. React prop/memo review, design scan and diff checks
passed. No backend, collection, database, service, installed dist, commit, push or
remote deployment changes.

## More prominent grey canvas · December 4, 2026

Strengthened the adopted main/no-filters canvas from `#f1f0eb` to `#ebebe8`, keeping
the existing 50svh fade to paper, cobalt controls and one-event-per-row layout.
Initial paint and main browser theme match. Desktop/390/320px captures were reviewed;
no overflow or runtime errors. Muted text retains 4.55:1 contrast against the darkest
gradient endpoint, and forced colors still resolves Canvas with no gradient.
Production build and design scan passed. Evidence: `data/grey-background-2026-12-04/`.
No backend, collection, database, service, installed dist or remote deployment changes.

## One event per row · December 4, 2026

The user requested one event per listing row. `frontend/src/no-filters.css` now
uses a single full-width column within every date group on main and its shared
comparisons. Calendar placement, stable date/event order, compact cards and the
separate responsive learning-card grid are preserved. Current design guidance
and the main surface brief now record this rule.

Production build passed into disposable `data/beta-build/`; all 17 existing
calendar/navigation and learning-program browser checks passed. Local saved-data
checks confirmed all 15 visible events occupy separate full-width rows at
1440/1280/1100/1024/820/390/320px, with no overflow or runtime errors. Desktop,
tablet and phone captures were visually reviewed. Evidence:
`data/single-event-rows-2026-12-04/`. Impeccable's layout scan and `git diff --check`
passed. No backend, database, collection, service, installed dist, commit, push
or remote deployment changes. The public Vercel deployment remains unchanged.

## Loading handoff and banner removal shipped · December 4, 2026

User requested removal of the saved-listings banner and a longer, smoother logo
opening. Removed the banner from listing/detail and Sources views; owner-unavailable
pages remain. Main now holds the opening for at least 2.2 seconds and waits for the
saved event response, document fonts, navbar logo and visible hero-image decoding.
Failed-image replacements are rechecked after layout settles. A five-second limit
plus the existing 600ms transition prevents stalled resources trapping visitors;
below-fold lazy images do not delay the opening. Reduced motion/forced colors retain
no minimum delay or travel; direct links and once-per-tab v2 behavior remain.

The measured jump came from posters keeping their CSS fallback positions throughout
the backdrop fade, then switching to motion coordinates after dismissal. Their motion
positions are now prepared underneath the opening. With external images delayed
3.2 seconds, the prior release exposed zero of seven ready posters and jumped about
118px; this release exposed all seven ready and moved only about 1.6px across the
sampled frames, consistent with normal ribbon movement. Confirmed locally and live.

Production build and beta gate: 61 passed, one intentional disabled-contact skip,
including ten opening checks for delayed fonts/images, failed replacements, maximum
wait, keyboard, quiet modes, direct links and resize. Five static checks passed locally
and five on the public URL. All 18 public deployed files match the artifact byte-for-byte;
API/private paths remain 404. Captures reviewed at 1440/390/320px: no banner, overflow
or runtime errors. Impeccable's screenshot helper lacked a browser; Playwright captured
the views instead. React readiness/cleanup review found no further issues.

Live: https://communit-ph.vercel.app, project `communit`, deployment
`dpl_2KFMfruJCKPrbiA6iKdfCyVYGt32` READY. Evidence/build:
`data/brand-loading-assets-2026-12-04/`. It reuses the 04:10 PHT public capture in
`data/vercel-update-2026-12-04/` byte-for-byte. No data recapture, source refresh,
backend deployment, service/database changes, installed dist overwrite, commit or push.
Vite/API PIDs 153799/165720 were reverified and preserved; owned static test server
stopped. Approved palette and unused legacy polygon remain; only the two exact-build
detector exceptions were added. DESIGN.md, design-full.md and sidecar timing are updated.
This supersedes the former 1.4–1.8-second hold / 2.4-second total opening and visible
snapshot banner instructions.

## Vercel updated and renamed CommunIT · December 4, 2026

User requested the latest site changes on Vercel and removal of the preview name.
The existing project is now `communit` (same ID
`prj_fgWn1y2GhFNwHYpnfcCtAXENMWxs`) in `zittozzzs-projects`, with public URL
https://communit-ph.vercel.app. `communit.vercel.app` is owned by another account;
the prior `communit-preview.vercel.app` address remains attached for existing links.
Deployment `dpl_CG3bZWbKFhLE1vRqjNgvBiZSDM18` is READY in production. It includes
the navbar/logo corrections and Courses animations below. Snapshot notices no longer
call the site a preview; they still explain that saved listings do not update automatically.

Captured the currently served public GET projections at 04:10 PHT into
`data/vercel-update-2026-12-04/`: all 41 event IDs, six programs, seven communities
and three platforms preserved. Built and uploaded only its 19-file `deploy/` directory.
The Vercel connector renamed/inspected the project and attached the new address;
authenticated CLI transferred the local static artifact using the explicit project ID.
Inherited Git metadata is not a representation of the uncommitted source; artifact
hashes in `deployed-http.json` identify the release.

Five snapshot browser checks passed locally and five on the live public URL, with
zero API/analytics/mutation requests. All 18 public deployed files match the build
byte-for-byte; API/private paths return 404. Live checks confirmed the 600ms course
fade, mouse tilt, reduced-motion reset, logo home links, and 1440/390/320px layouts;
desktop/phone captures reviewed. Motion check initially sampled a moving scroll
target; waiting for the element to stabilize verified real pointer behavior without
application changes. Evidence is alongside the snapshot.

Design triage required no visual changes: preserved the user-approved neutral canvas
and the unused legacy `.event-card` polygon. Added only two rule/value exceptions for
this exact generated HTML; detector rerun is clean. Local Vite/API PIDs 153799/165720
were reverified and preserved. Temporary static test server stopped. No organizer
collection, backend deployment, DB redirection, owner setup, installed service change,
`frontend/dist` overwrite, Git commit or push. See `docs/vercel-static-preview.md`.

## Navbar and logo addresses corrected · December 4, 2026

The user reported prototype URLs and internal fragment names in the navbar,
including the logo. Main and the adopted learning/no-filters comparisons now share
`frontend/src/navigation.ts`: logo `/`, Events `/#events`, Courses `/#courses`,
Sources `/?view=sources`, and existing owner query routes. Comparison navigation
loads the actual main entry. Sources' logo now goes home; its Back button retains
context restoration. Legacy fragment links still work. Shared mobile navbar rules
now live in `no-filters.css`, so four links fit on comparison pages too.

Verification: 58 beta checks passed with one intentional skip, eight comparison
checks passed, five checks passed on a newly built isolated static snapshot, and
39 navbar/logo paths passed across main, reading, Sources, owner and comparison
pages. Desktop/390/320px captures were reviewed. Evidence:
`.impeccable/review/navbar-addresses/`; test/build artifacts: `data/navbar-*`.
The published Vercel snapshot and installed `frontend/dist` were not updated.
No backend, collection, database, service or owner-account changes.

## Courses motion matched to event cards · December 4, 2026

The user clarified that Courses should gain the existing event-card animations.
Learning cards now reuse the same 600ms once-per-saved-ID fade and bounded mouse
tilt through shared motion frames. Event and program reveal identities are separate;
keyboard focus reveals immediately, touch never tilts, and reduced motion/forced
colors stay static. Layout, content, disclosures and artwork are preserved.
Production build and 27 existing browser checks passed. Direct checks at
1440/390/320px covered reveals, stable targets, keyboard disclosures, quiet modes,
image loading and overflow. Captured evidence: `.impeccable/review/courses-motion/`.
Local frontend only; the published Vercel snapshot has not been redeployed.

## Frontend-only snapshot preview · December 4, 2026

Post-deployment hook triage: preserved the user-approved neutral palette and the
unused legacy `.event-card` polygon underline. Added only cream-palette and
organic-clip-path rule exceptions for the exact generated
`data/vercel-static-2026-12-04/deploy/index.html` through Impeccable ignore-value.
Targeted detector rerun is clean; deployed public artifact hashes remain unchanged.
No application edits or redeployment were needed.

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

## Free-only Azure + Vercel preparation · December 4, 2026

User plans Vercel UI testing, has Azure for Students eligibility and requires no
out-of-pocket hosting cost. Prepared local source export, Vercel proxy/event routing,
explicit public-origin metadata, inert VM Caddy/Gunicorn/systemd templates and read-only
snapshot comparison. See `docs/azure-vercel-beta.md`. No cloud resources, deployment,
commit, push, collection, local service restart or installed timer changes occurred.

Cloud intends one new reconciled listing DB for API/collector, plus separate owner
storage. It does not redirect local databases. Both current snapshots were backed up
with SQLite's read-only backup API; 21 difference categories remain for review. Six
learning offers/review history are absent from the older scheduled schema, while the
scheduled snapshot also contains newer event/history state. No automatic merge or
publication decision is safe. Preserve holds, timestamps, expiry, manual source tiers,
retirements and all history; review before setting the cloud migration flag.

Evidence: `data/cloud-prep-2026-12-04/`, final source-only bundle `release-final/`.
Full Python suite plus preflight: 1,450 passed and 16 subtests. Beta browser gate:
56 passed / one intentional contact skip. Independent export build matched all beta
assets byte-for-byte. Gunicorn 27.0.1 smoke against disposable snapshot copies preserved
41 public events and six programs, public canonical metadata, private-report denial,
unconfigured test owner and disabled manual collection; temporary server stopped.
Path-security review closed. Actual Vercel routing/auth, TLS and VM Chromium memory
fit remain unverified. Account quotas, whole-VM cost and student spending protection
must be checked before provisioning; no paid fallback is assumed.

Existing Vite PID 153799 and API PID 165720 were reverified and left running. The real
owner config now exists with mode 0600; contents/login were not inspected. This updates
the earlier password-pending checkpoint without exposing credentials or resetting it.

## Built-in owner analytics · December 4, 2026

User requested first-party analytics and navbar Sign in, restricted to their single
owner account `zittomiguel`; no public account creation. New owner routes and report
live at `/?owner=sign-in` / `/?owner=analytics`. The account remains unconfigured
until the user sets a password locally with `.venv/bin/python -m backend.owner_setup
--username zittomiguel`; no default password or real credentials were generated.
Private config and analytics/session SQLite are separate ignored files under
`data/owner/`. See `docs/owner-analytics.md` for setup, reset, runtime flags and metrics.

Main's fourth navigation link is Sign in (Analytics when authenticated). Below 600px,
main uses the logo alone to retain the 56px navbar and fit four actions. Dashboard
preserves Manrope/paper/cobalt, supports 7/30/90 Manila days, reports estimated visitors,
visits, pageviews, event opens, organizer/course clicks and source/device breakdowns.
No third-party analytics, normal-user signup or actual registration-completion claim.
Public disclosure/opt-out, DNT/GPC, prototype/automation and signed-in-owner exclusions
are implemented. Visitor IDs expire after 30 days, tab visits after 30 minutes of
inactivity, raw activity after 90 Manila days on bounded storage access.

Owner access has scrypt hashing, opaque revocable eight-hour server sessions, exact
origin + JSON mutation checks, logout CSRF, persistent limits and no-store responses.
Setup refuses unrelated/protected files; analytics refuses listing/scheduled/overlay
DBs and unrelated tables. Security review's two findings (setup overwrite and storage-
failure opt-out, including a delayed-config race) were fixed with regression coverage.

Activated only the existing local 5173 → 5002 preview API, replacing observed PID
155827 with 165720 (reverify). Its event DB, source config, read-only learning overlay
and manual-fetch-off settings remain exactly the same. All 41 public event IDs and six
program IDs were preserved. `COMMUNIT_ANALYTICS_ENABLED=1`, localhost collection off,
exact browser origin `http://127.0.0.1:5173`; collection still fails closed until the
owner is configured. A pre-activation read-only backup and metadata are in
`data/owner-analytics-2026-12-04/`. No installed service, collector/timer, production DB,
source verification, installed `frontend/dist`, remote deployment, commit or push.

Validation: full backend suite 1,371 passed before final hardening; all 37 focused
owner tests passed after it. Production build passed; beta gate 55 passed / one
intentional disabled-contact skip; all nine owner browser tests passed again against
the final production build after the delayed-config opt-out fix. Real API/browser integration verified ingested actions, private reports,
owner exclusion and logout using disposable test-only credentials/storage. Independent
visual verdict: ship at 1440/390/320px. Synthetic screenshot provenance and review:
`.impeccable/review/owner-analytics/`. Existing design tokens preserved; navigation and
owner-surface descriptions updated. Test-only statistics are not real visitor data.

## Beta cleanup verified · December 4, 2026

Removed 16 rejected experiment source/asset/test files from the November 28 archive after verifying every recorded SHA-256. The original manifest and decision record remain; a local recovery tar is under `data/beta-prep-2026-12-04/`. Current prototypes, shared dependencies, design/source evidence, snapshots and frozen benchmarks are preserved. `docs/design-cleanup.md` records the scope.

`frontend/vite.config.ts` now includes only main-app public assets in production. The build shrank from 2,440,013 to 1,563,919 bytes (35.9%); generated app JS/CSS and approved learning artwork remain byte-identical. Development prototype assets remain accessible. Added `test:beta` and `playwright.beta.config.ts`: build into ignored `data/beta-build/`, start a dedicated production preview on 5180, run current fixture-based suites, then stop. Historical browser tests remain opt-in through `test:e2e`. Completed missing opportunity mocks, including new tabs, and added desktop/phone asset checks. Expanded environment/report ignore rules. README and RUN_LOCAL now match the current design; the old run guide is preserved verbatim in `docs/archive/run-local-before-beta-2026-12-04.md`.

New verification: **1,335 backend tests passed** using isolated fixtures; TypeScript unused-local/parameter checks and production build passed. **47 beta browser tests passed, one intentional disabled-contact check skipped**. After correcting a new-tab fixture leak, all nine affected permalink tests passed again without upstream requests. An unmocked production-build smoke check against a fresh read-only backup of the served snapshot exposed 41 retained public events and six programs; 15 upcoming cards, all six programs, image loading, Sources/Back and event reading passed at 1440/390/320px with no overflow, local asset errors or runtime exceptions. Desktop/phone learning captures reviewed. Current documentation links and `git diff --check` passed.

Evidence: `data/beta-prep-2026-12-04/{build-comparison.json,live-smoke.json,live-*.png,rejected-design-source.tar.gz}`. Only the disposable smoke copy was initialized/pruned; originals and `frontend/dist` were not changed. Existing 5173 → 5002 and scheduled units were reverified and retained. Temporary validation servers stopped after checks. No collection, new organizer verification, backend implementation changes, commit, push or deployment. The beta gate validates current main behavior; it does not claim historical suites or fresh source availability. This is local beta preparation, with publishing still separate.

Post-check hook triage: the baseline build's cream-palette warning matches the user-approved neutral canvas; its 13-vertex polygon belongs to the retained legacy `.event-card` underline, unused by main's `.explore-card`. Added only those two rule/file exceptions for `data/beta-prep-2026-12-04/baseline-build/index.html` through Impeccable's `ignore-value` command. The detector rerun reported no remaining findings for that file. No visual source or baseline artifact changed.

## Automatic learning review and publishing · December 4, 2026

The user requested automatic review. Discovery now feeds a separate bounded verifier for AWS Student Rewards, Microsoft Applied Skills Azure management tasks, and IBM SkillsBuild Getting Started with Generative AI. `backend/learning_review_policies.json` holds versioned, reviewed official content scopes and fingerprints; new/changed terms never update those fingerprints automatically. Fresh matching evidence publishes or refreshes; changed/missing terms suspend; transport failures never refresh timestamps or revive holds. Seven-day expiry and manual dismissals remain authoritative. Unsupported candidates stay internal. Cisco remains disabled/unreadable; GitHub voucher availability remains account-dependent and unpublished. Preserve AWS age/institution/profile/21-badge conditions, Microsoft not-AZ-900 distinction and IBM badge wording. AWS and Microsoft are pinned first, with explicit benefit labels.

The existing 06:00 Manila collector inherits the three policies from `sources.community.json`; installed units and its database were not redirected. Main 5173 → API 5002 now uses `data/learning-auto-review-2026-12-04/preview.sqlite3` and `sources.json`. API PID observed 155827; reverify before acting. It explicitly sets `CTF_LEARNING_REVIEW_DATABASE` to `data/search-motion/local-preview.sqlite3`: a read-only overlay of automatic learning results only. Before a scheduled policy's first attempt, use the preview's verified snapshot; afterward scheduled approvals/holds/expiry are authoritative. Unreadable configured storage hides automatic offers. Event/manual program data never cross this boundary. No collection on page load. This supersedes earlier statements that learning results cannot reach the preview automatically; the event databases remain separate.

Activation preserved all 41 public event IDs and added three programs (six total). Prior snapshot retained. Verification: 95 backend tests, production build, nine browser tests, desktop/phone live checks. Evidence and activation metadata: `data/learning-auto-review-2026-12-04/`; operating details: `docs/learning-auto-review.md`. Protect the production database and installed job boundaries as before.

## Illustrated learning cards adopted · December 4, 2026

The user approved the completed Learning & certification cards for main. `/` now mounts `WarmApp refined noFilters learningCards`, imports `learning-cards.css` after `no-filters.css` and uses `data-learning-cards`. Keep the event-list alignment, two equal cards where space permits, single column on narrow views, 128px official image headers, complete 1px outlines and 16px body padding. Each card retains eligibility, benefit, availability, disclosure, official action and checked date; TESDA's catalogue stays verbatim in its disclosure. Main links stay on `/` with no prototype footer; `/prototypes/learning-cards.html` remains available. Shared self-hosted artwork/provenance stays under `frontend/public/prototypes/learning-cards/`.

Validation/expiry and event/calendar boundaries are unchanged. This frontend adoption performs no new asset retrieval, program verification refresh, collection, backend restart, service/database change or remote deployment. Main evidence: `.impeccable/review/learning-cards-main/`; design/history: `docs/learning-cards-prototype.md`. Adoption validation: production build and all 20 global-opportunities, listing-calendar and brand-loading browser tests passed. Built output retains all three approved images byte-for-byte. Main captures at 1440, 390 and 320px match the approved prototype. Live checks at 1440, 390 and 320px passed image loading, keyboard disclosures, overflow, main home/Courses links and Sources return; forced colors and runtime checks passed. Visual review: ship.

## Learning opportunity discovery applied · December 4, 2026

The user requested implementation of the proposed review-only discovery
workflow. Added recurring AWS student-learning, IBM credential, GitHub Education
and Microsoft credential directory watches to `sources.community.json`. Cisco's
catalog is retained disabled: public preflight succeeded, but permitted anonymous
rendering yielded no readable entries. Existing Microsoft Skills Hub discovery
now also writes the durable queue. Individual supplied offer URLs are not seeds.

`backend/learning_discovery.py` performs bounded directory extraction and
optional primary reads; Microsoft uses the new bounded anonymous catalog reader.
`backend/learning_candidates.py` stores canonical candidates, per-source
observations, primary-reading timestamps, evidence revisions and review history.
New/changed evidence requires review; unchanged dismissed/reviewed entries keep
their disposition. Root failures preserve candidates; failed/deferred details do
not renew primary evidence. Staleness is explicit. Collector guards prohibit
watch-produced public events, opportunities and withdrawals. Human triage is a
CLI action with a revision check, never automatic publication.

Fresh isolated qualification found 103 unique internal leads, including AWS
Student Rewards, the Microsoft Azure management Applied Skills credential,
IBM Getting Started with Generative AI and GitHub Foundations. Four new enabled
directories contribute 100; the existing Skills Hub contributes three. A repeat
normal collection found no duplicate candidates or evidence changes. Microsoft
is partial because directory/detail coverage is bounded; complete catalog
coverage is not claimed. Cisco remains unqualified. The qualification database
contains zero public events, announcements or opportunities.

The existing active 06:00 Asia/Manila collector will inherit these definitions
on its next run. Its configured database remains
`data/search-motion/local-preview.sqlite3`; the API was reverified at PID 114223
using the separate Ignite/AWS preview and profile. No unit, schedule, database
target, API restart or public-card change. All previous source definitions are
preserved. The current community profile has 52 sources, 28 enabled.

Evidence: `data/learning-discovery-2026-12-04/` (fresh pages, qualification,
normal repeat run, isolated database and `review.json`). Workflow and review
commands: `docs/learning-discovery.md`; durable summary:
`docs/learning-discovery-2026-12-04.json`. Focused validation covers candidate
lifecycle, atomic failures, bounded access, publication isolation and existing
collector/program/source/retention behavior. No frontend changes.

## Automatic AWS and city-edition detection · December 4, 2026

User requested automatic detection of the four non-Drupal benchmark references. Drupal is outside this work; no topic rule or permanent Drupal exclusion was added. `sources.community.json` now admits `aws-builder-ph` from the recurring Philippines-filtered AWS Builder directory and `ai-build-day-calendar` from the organizer's recurring city-edition calendar. All 45 previous source definitions are preserved (47 total, 24 enabled). Individual benchmark URLs and titles are not discovery inputs.

AWS uses bounded anonymous Chromium rendering after the existing public client's robots, DNS, HTTP and cooldown checks. Its own explicit anonymous `login_required` return may resume the public route once; no credentials, login submission or access-control fallback. The parser requires matching canonical UUID, public identity, explicit visible zoned schedule, event-owned Philippine physical location and public hosts/About content. Closed registration overrides invitation prose; unknown seats, prices and gated addresses remain unknown. Unsupported dates/markup and failed rendering report failure, not healthy empty. Implementation: `backend/aws_builder.py`, `backend/browser_pages.py`, `scripts/read-aws-public.cjs`.

Fresh qualification and normal collection on an isolated populated copy automatically verified Cebu and the renamed Luma buildathon, preserving both existing public IDs. AWS UUID matching preserves manual review history and retirement identity; reviewed-submission sources still never fetch or renew themselves. Luma needed no discovery seed or topic change. Lipa's ended December 2 detail is readable by the new parser, but AWS no longer exposes it in its current PH directory, including the inspected Recently added view. Do not claim four-of-four current automatic rediscovery or historical recall. No archive crawl or retrospective upcoming insertion was added.

AI Build Day's recurring root independently supplied QC. Its labelled event seat price now establishes paid admission without selecting a promotional checkout amount or inventing a deadline; `paid_training` uses the existing evidence-based training taxonomy too. The detected paid workshop stays stored and excluded from the public API. This source is admitted for explicitly requested detection/policy screening, not claimed free public contribution; its linked Tokyo page lacks supported primary event metadata, so collection remains partial. Qualification metrics now respect public scope/paid-training exclusions and compare AWS by UUID instead of calling the existing manual entry novel.

Validation: 1,298 backend tests passed, followed by 187 targeted admission checks. SQLite integrity and foreign keys passed; all 41 prior public IDs survived the isolated normal collection (42 public afterward), while QC stayed hidden. Frozen benchmark files and original served/scheduled databases remained unchanged. Evidence: `data/collector-upgrade-2026-12-04/`; durable report: `docs/collector-upgrade-2026-12-04.json`. The initial AWS renderer failure is retained separately from successful final qualification. No frontend changes, deployment, service restart or database synchronization.

The unchanged 06:00 Asia/Manila collector inherits these routes on its next invocation and still writes `data/search-motion/local-preview.sqlite3`. Main 5173 → API 5002 remains on the separate `data/ignite-aws-additions-2026-12-03/preview.sqlite3` (PID 114223 reverified); the validation copy was not activated. AWS rendering requires the existing frontend Playwright dependency and Chromium; missing dependencies fail explicitly. See RUN_LOCAL.

## Animated logo handoff · December 3, 2026

User requested a more expressive loading screen, referencing Framer and Mobbin, and explicitly removed Skip. Main now draws the supplied C, assembles the two figures and reveals the wordmark, then carries the identity into the actual navbar location as the neutral backdrop fades. It holds for 1.4–1.8 seconds and hands off over 600ms, at most 2.4 seconds total. Reduced motion/forced colors show a static identity and immediate completion when ready; direct links still bypass. The v2 session key lets existing preview visitors see this revision once. Resizing or changing motion preferences during the handoff completes it safely. This supersedes the previous skippable opening. No collection, backend or service changes.

Validation: production build and seven browser checks passed, including exact header landing at 1440/320px and safe resize interruption. Desktop/mobile and reduced-motion visual review passed. Evidence: `.impeccable/review/brand-opening-v2/`; sequence and references: `docs/brand/logo-opening.md`. Captures assess continuity, not frame-rate performance.

## Simplified listing date headings · December 3, 2026

Main and the no-filters comparison now show only month/day in listing group headings. The weekday/year suffix (for example “Sunday · 2026”) is hidden at the user’s request. Calendar dates, grouping and event reading dates remain unchanged.

## Logo loading screen and hero copy · December 3, 2026

Main now opens with the current supplied C/i/t logo and CommunIT wordmark once per tab session (`communit:brand-opening-seen:v1`). It is skippable, uses the existing grey-to-white canvas, and waits 1.1–2.4 seconds for saved listings before a 220ms exit. Reduced motion/forced colors show a static mark with no minimum wait or transition. Direct event, Sources and fragment links bypass it. The page loads underneath with inert content; keyboard skip restores home focus, and hero typing/posters wait for dismissal. No collection or service changes.

Validation: production build, five opening/typing/accessibility browser checks and six calendar/navigation checks passed. Desktop and 320/390px layouts reviewed without overflow. Normal and reduced-motion frame review passed for visual continuity; no frame-rate claim.

Hero supporting copy is now “Tech meetups, workshops and competitions across the Philippines.” The repeated line below Browse events is removed. This supersedes the older exact supporting-copy rule. Implementation: `frontend/src/brand-loading.tsx`/`.css`, shared hero and typing hook. Evidence: `.impeccable/review/brand-opening/`; browser coverage in `frontend/e2e/brand-loading.spec.ts`.

# CommunIT project handoff

## Adopted compact calendar layout · December 3, 2026

The user approved the completed no-filters prototype for main. `/` now mounts `WarmApp refined noFilters`, imports `no-filters.css` after `warm-refined.css`, and has `data-no-filters` on the HTML root. This supersedes the prior main search/filter/date-chip presentation. Keep the tighter cards, 252px desktop calendar with 108px gap, highlighted event dates and solid cobalt today. The calendar jumps to the existing Manila day group without filtering; below 1100px it is a collapsed disclosure above the list. No supporting listing sentence, Today line, visible result count or calendar helper text. Navbar: Events / Courses / Sources without underlines; section/home links stay on `/`, and main has no prototype footer. Greyish-to-paper fixed gradient is restored; hero and supplied C/i/t logo remain.

The separate learning programs, submission form, saved taxonomy/evidence, detail/Back, retention and data boundaries remain. Previous design archived under `docs/archive/design-before-calendar-2026-12-03/`; current DESIGN.md, sidecar and main surface brief describe adoption. Comparison route `/prototypes/no-filters.html` remains. No collection, backend restart, database redirection, installed service changes or remote deployment.

Validation: production build and 31 browser checks passed; one disabled-inbox configuration check skipped. Coverage includes calendar/date navigation, main header links at 1440/390/320px, direct/retained event links, Back/focus/scroll, late refresh, retention expiry, contact and learning programs. Main live checks retained 18 upcoming listings and three learning programs. Fixed native fragment-history focus overriding Sources Back and cold section links landing before saved events finish loading. Evidence: `.impeccable/review/no-filters/main-adoption/`. API PID 114223 was reverified against the Ignite/AWS preview database; no backend or service changes.

## Supplied finished C / i / t logo · December 3, 2026

The user supplied a finished deep-blue mark, superseding the earlier generated sketch interpretation. Shared Warm and Sources headers now use `frontend/public/brand/communit-cit.svg`, an authored vector reproduction with a thicker rounded C and compact i/t figures. Matching `communit-cit-32.png` and `communit-cit-64.png` serve as main favicons. Preserve the 36 × 36px footprint, wordmark, exact accessible CommunIT home name and 56px header. Prior assets remain for reference. See `docs/brand/community-logo.md`.


## Prototype without filters · December 3, 2026

User requested a separate prototype for the short event list. Open `/prototypes/no-filters.html#warm-board-title`. It removes search, date chips and all sidebar facets, uses tighter date groups and at most two cards per row beside a compact sticky calendar, and keeps learning programs. The latest refinement removes the Today line, tightens card padding/artwork/row spacing, and scales the desktop calendar to 252px with a 108px gap, and gives today a solid cobalt fill with white text. Prototype navigation is Events / Courses / Sources with no underlines; section links work from reading and Sources too. The calendar highlights the same Manila day groups as the list; selecting a date jumps to its heading without filtering. On phones it collapses above the list. The follow-up removes the supporting sentence, count and inline learning-opportunities jump, and restores the original fixed greyish-to-paper-white gradient over 50svh after the blue experiments. Main remains unchanged. Shared `WarmApp prototype refined noFilters`; CSS is isolated to `data-no-filters`. Details/Back, chronology, hero and source access remain. No collection, backend restart, service or database selection changes. See `docs/no-filters-prototype.md`; captures under `.impeccable/review/no-filters/`.

## Reviewed Ignite and AWS additions · December 3, 2026

The user explicitly requested the Microsoft Ignite digital-lab offer and AWS re:Invent Watch & Build Party CEBU Philippines. Both are **reviewed submissions**, not new recurring source admissions or discovery seeds. Preserve this distinction. `reviewed_submission` sources must declare `collection_tier: manual`; the normal collector records `manual_review` without fetching or advancing event/program verification timestamps. These two sources exist only in the new preview profile, not the community/scheduled profile.

AWS event `fabb495ecb3cc94acea22dae` was freshly verified through the anonymous public directory and its self-canonical detail page: December 4, 2026, 09:00–19:00 UTC+08:00, DICT 7 Mandaue Conference Room, Mandaue City; free, registration closed. The disabled registration control overrides older invitation prose. No login or registration was performed. The explicit `venue` fact and its primary-page quote now support event reading; never fabricate Schema.org evidence for a manually reviewed location.

Microsoft offer `d77d672106e51f6af3bcdb7d` is free remote digital-attendee lab access, not the ended conference or a certification voucher. Official terms say 25 labs during Ignite and 30 days afterward. The official site distinguishes online November 17–19 from overall November 17–20, so `deadline` remains null and the public label says exact cutoff unconfirmed. `review_before: 2026-12-19` is a conservative internal publishing horizon, not an organizer deadline. The existing seven-day verification limit applies independently. Manual entries never refresh themselves; changed/expired terms need review.

Main 5173 → API 5002 now uses `data/ignite-aws-additions-2026-12-03/preview.sqlite3` and its `sources.json`, which extends the previous preview profile. Observed API PID 114223 must be reverified. Previous snapshot retained. Installed services, scheduled database and protected main database untouched. The scheduled collector still writes a different database; these manual additions are not automatically synchronized or scheduled.

Validation: 94 backend tests, 13 browser tests, production build, SQLite integrity and foreign keys passed. Desktop/mobile captures reviewed after fixing the venue completeness check. At completion: 43 retained public events, 18 Upcoming, three programs; AWS is newly added despite the net upcoming count remaining unchanged as another event ended. ClaudePH Community Launch separately reached its existing retention threshold.

Evidence: `data/ignite-aws-additions-2026-12-03/`; durable reviewed facts: `docs/ignite-aws-reviewed-additions-2026-12-03.json`. Full automation still requires bounded anonymous AWS browser discovery/detail parsing, Microsoft official-benefit verification from recurring roots, failure/expiry/deduplication checks, isolated qualification, profile admission and an explicitly coordinated served/scheduled database. No individual reference URLs become automatic discovery seeds.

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

Current main 5173 → API 5002 serves `data/opportunity-normalization-2026-12-03/preview.sqlite3`, a new copy of the paid-training exclusion snapshot. Observed PID 104277 must be reverified. All prior event, announcement and revision rows are unchanged. **43 retained public / 18 Upcoming, plus two standing programs (ISC2 and TESDA)**. Upcoming publication-platform share: Luma 12/18 (66.7%), Meetup 5/18 (27.8%), ICT Davao 1/18 (5.6%); non-Luma 33.3%. Across retained events, non-Luma is 44.2%. Standing programs are reported separately. Backfill: 17 meetups, 5 trainings, 2 conferences, 19 unconfirmed types; among Upcoming, 10 meetups, 3 trainings, 5 unconfirmed. Do not force uncertain labels to reduce these counts.

TESDA passed isolated qualification and a separate normal collection. ISC2 was reverified normally. Three saved Microsoft article leads are in the internal confirmation queue. Profile: 22 enabled / 23 disabled including the manual DICT route. Existing timer/service and main/scheduled databases unchanged; scheduled collection inherits source definitions but continues writing its separate database. There is no automatic synchronization with this served preview. Evidence: `data/opportunity-normalization-2026-12-03/`, including probe results, primary public pages, qualification, normal collection, backfill/review report and activation. No deployment.


Validation: 101 backend tests and 34 browser tests passed; one configuration-specific browser test skipped. Production build and `git diff --check` passed. Browser checks cover shared taxonomy/search/attendance filters, unknown facts, campus inclusion, detail/Back restoration, email preparation, 320px layouts and existing date/contact behavior. Fresh desktop/mobile captures are under `.impeccable/review/opportunity-taxonomy/`. Durable report: `docs/opportunity-normalization-2026-12-03.json`.

## Paid training excluded · December 3, 2026

The user removed paid training entirely because it differs from the site's goals. This supersedes the earlier instruction to include paid professional training equally. Community profile `exclude_paid_training: true` hides confirmed paid courses, training, bootcamps, workshops and upskilling seminars from public listings and permalinks. Use saved event-owned learning/payment evidence; unknown price is not paid. An explicit positive course fee can exclude a record despite conflicting platform free metadata, without rewriting its facts. Free learning and the separately verified global benefits channel remain eligible. This does not impose a blanket ban on paid conferences or other non-training events.

ISACA Manila is paused at the user's request with `enabled: false` and `hide_saved_events: true`. The latter is an explicit reversible public exclusion, separate from disabling collection alone. Stored events, announcements and revisions remain intact. No new collection was run; no change to installed schedules or protected databases. Future refinements are undecided, so do not infer more exclusions.

The new isolated preview `data/paid-training-exclusion-2026-12-03/preview.sqlite3` preserves every stored event, announcement and revision from the prior global-opportunities snapshot. Five listings are hidden: two ISACA courses, Duckverse, WRITEATHON and Cabadbaran upskilling. Duckverse's saved description explicitly says Course Fee ₱899 despite free platform metadata. Public count is **43 retained / 18 Upcoming**, plus **one global opportunity**. Resolved profile is 21 enabled / 22 disabled.

Main 5173 → API 5002 now serves that snapshot; observed PID 101058 must be reverified. Sources config remains `data/local-preview-sources.json`, manual fetch off. Prior snapshot preserved. Scheduled database remains separate and unchanged; its inherited profile will pause ISACA on the next normal collection. Validation: 76 backend tests pass; live API excludes exactly the five identified listings and their permalinks; stored history is byte-for-byte equivalent at row level; SQLite integrity/foreign keys pass. Evidence and activation: `data/paid-training-exclusion-2026-12-03/`. No deployment.


## Global learning opportunities · December 3, 2026

User confirmed Philippine events first, plus international learning/certification benefits available **remotely or redeemable locally**. Added a separate saved-program store, revision history, `/api/opportunities` and secondary main-page section with a filter-rail jump link. Event PH scope, counts, sorting, cache and retention remain unchanged. Existing programs hide after their date-only deadline in Manila or seven days without successful verification; failures retain the prior check timestamp. Program history remains stored separately from event retention.

The normal collector now has two reviewed routes: ISC2's standing official 1MCC program verifies an existing-holder free exam offer; Microsoft Skills Hub discovers bounded official article leads requiring review, without automatically publishing them. Community profile: 22 enabled / 21 disabled. ISC2 new enrollment is closed; only unexpired previously issued codes qualify, and exams must be booked and taken by December 31, 2026. Philippine test appointment availability and individual code expiry require account checks; certification/membership costs are separate. Microsoft AI Skills Fest 2026 is historical. Data Days official offer pages returned HTTP 403, so forum voucher claims were not published. Three Microsoft official article leads were found. Broader brand support still needs dedicated program verification; DEVCON remains excluded.

Main 5173 → API 5002 now serves `data/global-opportunities-2026-12-03/final-preview.sqlite3`, a fresh isolated copy of the prior diversification snapshot. All 75 stored event IDs are unchanged; public totals remain 48 retained / 23 Upcoming, plus one separate program. API PID 100309 is a direct detached preview process; reverify before stopping. Config remains `data/local-preview-sources.json`, manual fetch disabled. Main and scheduled databases were not written; installed timer/service unchanged. The scheduled collector inherits the two new source definitions but still writes its separate `data/search-motion/local-preview.sqlite3`; there is no automatic synchronization to this served snapshot.

Validation: 86 backend checks passed, 24 browser checks passed (five new opportunity checks at 1366/390/320px plus 19 existing discovery/date regressions), production build passed, SQLite integrity/foreign keys passed. Evidence: `data/global-opportunities-2026-12-03/`; report `docs/global-opportunities-2026-12-03.json`; final visual captures `.impeccable/review/global-opportunities/`. First captures were too early in loading; final captures wait for saved events. No deployment, commit or push.


## Hero typing delayed-callback fix · December 3, 2026

User reported skipped words on first visit and asked whether a loading buffer would help. The typing hook added full wall-clock delay to its timeline, skipping intermediate letters after a busy main thread. It now advances only to the pending step per callback, and suspension caps partial progress at that step. Initial render uses the actual typing position (or static final phrase in quiet/paused modes), avoiding the completed-headline flash before typing. No loading overlay or artificial startup delay added. Normal duration remains nominal; slow callbacks lengthen it instead of dropping text.

Regression reproduced the old failure (expected F, received Find your next after one delayed callback) and passes after the fix across typing, holding, deletion and replacement. Six main typing checks, the original prototype pause/hidden/offscreen check and main reading-return check pass; production build passes. Controlled sequence captures supplement the motion helper, which does not scrub JavaScript timers: `.impeccable/review/warm-refined/typing-fix/`. No claim of universal stutter-free FPS; the correction addresses skipped characters under delayed callbacks.

## Cobalt refinement adopted as main · December 3, 2026

User approved integrating the complete refined prototype into main. Main now mounts `WarmApp refined`, imports `warm-refined.css`, and carries the root refinement attribute. Includes the full-viewport side-arc hero, requested copy, Upcoming events heading, compact borderless cards, natural-ratio images, fixed warm-to-paper gradient and 56px transparent glass header. No Pause/Play control. Main brand/footer/Sources home links remain `/` and no prototype navigation appears. Both comparison routes remain available. DESIGN, full guide, sidecar and AGENTS guidance now document this adoption; previous neutral documents are archived under `docs/archive/design-before-cobalt-2026-12-03/`.

Production build passes. Main-route discovery, date, same-day pair, contact and retention suite: 41 passed, one configuration-specific contact test skipped. Three additional main-route hero checks pass for offscreen/hidden suspension, live reduced motion/forced colors and typing persistence through reading. Four-width saved-data checks (1366/1024/390/320px) confirm no overflow/runtime errors, correct main links, no prototype controls, header/heading geometry and detail/Back/Sources navigation. Desktop hero and phone listing captures visually reviewed. Evidence: `.impeccable/review/warm-refined/main-adoption/` and `data/warm-refined/main-adoption.json`. Existing served saved data remains in place; no collection, backend/data/service changes, deployment, commit or push.

## Tech-company source follow-up · December 3, 2026

User explicitly said **do not add DEVCON**; retain that exclusion. Fresh public browser checks reproduced AWS Builder Center's Philippines-filtered directory → Cebu Watch & Build Party on December 4, 9 AM–7 PM GMT+8, DICT Mandaue, free, registration closed. Matching primary canonical/unique heading and rendered fact assertions pass. Both static and rendered pages still fail the existing structured-event verifier: AWS is a demonstrated useful candidate, but needs bounded browser transport and a dedicated primary parser before automated source admission. No new event was inserted.

Microsoft's rendered Events Catalog and Reactor both work. Each returned explicit zero results for Philippines and Manila; Catalog used its default English registration-language filter. This is narrower evidence than a complete Philippine census and does not disqualify Microsoft. Cisco's readable recurring Connect directory announces **Cisco Connect Philippines, May 5, 2027, Solaire Resort**, currently Coming soon with no PH detail link: a future source lead outside the 45-day listing window. Oracle's linked public search displayed a technical-error page; NVIDIA's worldwide calendar remained without usable cards; IBM's inspected 20-link user-group directory had no explicit PH match. These are distinct limitations, not equivalent healthy-empty outcomes. Previous Google qualification remains unchanged.

Report: `docs/tech-giants-qualification-2026-12-03.json`; captures and repeatable research scripts: `data/tech-giants-2026-12-03/`. Runtime code/source hashes unchanged, no admissions or service changes. API 5002 PID 90063 reverified, still 48 retained public / 23 Upcoming on the existing diversification snapshot. DEVCON remains excluded; prioritize AWS integration and keep Microsoft/Cisco as candidates.

## Source diversification: ISACA Manila · December 3, 2026

The user requested broader coverage beyond Luma and explicitly chose to include **paid professional training equally**. Added the qualified recurring ISACA Manila chapter calendar to `sources.community.json`: **20 enabled / 21 disabled routes**. `backend/isaca.py` verifies the reviewed public HTML detail template through the normal collector: stable event key, matching primary metadata/unique heading/chapter link, agreement between visible schedule and explicit UTC/offset attributes, and the event's own Makati venue. Online chapter affiliation, unknown signup, topic and separate cybersecurity competition gates remain unchanged. Member/non-member fees and VAT stay in the description; the price label is Paid without an invented tax-inclusive total. Directory cards supply links only.

A fresh isolated trial and separate normal collection each verified two new Upcoming events in 13 public checks: **AI Essentials for Today's Professional** (December 7–8) and **ISO/IEC 42001:2023 Artificial Intelligence - Lead Auditor Course** (December 7–10). The local board now has **23 Upcoming / 48 retained public listings**: Luma 15 (65.2%), Meetup 5 (21.7%), ISACA 2 (8.7%), ICT Davao 1 (4.3%). All 46 previous public listing IDs remain; no cross-post relabelling or removal improved these percentages. Registration availability remains unknown for both new events.

Main **5173 → API 5002** now serves **`data/source-diversification-2026-12-03/preview.sqlite3`**, a copy of the previous recovery snapshot enriched by normal collection. Prior database preserved. API observed PID 90063 must be reverified before acting. Source config stays `data/local-preview-sources.json`, manual collection disabled. The installed 06:00 Manila collector still uses `data/search-motion/local-preview.sqlite3` and inherits the new source; the existing separation between scheduled and served databases remains, with no timer redirection or synchronization introduced.

Validation: **359 backend tests pass** (148 targeted, 211 integration), SQLite integrity/foreign keys pass, and live main-board/two direct-reading checks pass with Paid/VAT visible and no runtime errors. Other initial direct-directory trials (DEVCON+, Philippine Coding Camp, Startup Network PH) remain unsupported; AWS remains a demonstrated future-event lead requiring JavaScript/detail integration. Final report: `docs/source-diversification-2026-12-03.json`; captured public pages, isolated trials, collection report, browser evidence and API log: `data/source-diversification-2026-12-03/`. No main/scheduled database writes, installed-service changes, UI edits or deployment.

## Deeper AWS/Google source test · December 3, 2026

Public browser testing found **AWS re:Invent Watch & Build Party CEBU Philippines**, December 4, 9 AM–7 PM GMT+8 at DICT Mandaue Conference Room, explicitly free but registration closed. It was reached through AWS Builder Center's recurring Events directory and normal Philippines country filter. The matching self-canonical detail and unique H1 support manual primary-page verification; both static and rendered HTML still fail the existing structured-event verifier. AWS needs bounded JavaScript discovery plus a dedicated detail parser before automated admission. This supersedes any interpretation of the initial shell result as an empty source.

Five additional GDG chapter trials made 26 public checks and accepted zero events under unchanged scope/topic gates. A public combined-directory slice (24 event links after four Load More actions) found USLS Bacolod's Gemini Prompt Maxxing Contest, November 1–December 31, online. The actual linked chapter reproduces discovery, but the verifier excludes its international-online classification; chapter affiliation and UTC+08 are not Philippine eligibility evidence. No qualifying future-start Google event was found in these bounded checks. Neither absence nor comprehensive coverage is claimed.

Report: `docs/aws-google-deeper-qualification-2026-12-03.json`; scripts, primary captures and isolated databases: `data/aws-google-deeper-2026-12-03/`. Both trial database integrity checks pass; all four runtime source configurations retain pre-test hashes. No operational event insertion, source admission, service/schedule change or UI edit. Existing baseline was read-only; this is reference-assisted qualification, not a blind benchmark.

## Cobalt refinement comparison · December 3, 2026

**Compact listing follow-up:** the user requested smaller event cards in the comparison. Prototype-local CSS now uses 16px wrapping titles, 80px desktop posters (64px on phones, 56px at the narrowest size), tighter padding and internal spacing, retaining 13px metadata. Saved-data checks at 1366/1024/390/320px found no horizontal overflow; desktop and narrow-phone captures were visually reviewed. Evidence: `.impeccable/review/warm-refined/compact-cards/` and `data/warm-refined/compact-cards.json`. Canonical cards remain unchanged.

**Latest hero trial:** user approved the wider poster arc. At 1000px and wider, larger posters travel across the hero and dip into the sides only after clearing a measured central text corridor; smaller screens retain the overhead ribbon. Main remains unchanged. The comparison now also has user-selected copy “Tech events across Philippines”, no Pause/Play button or card outlines, a full-screen hero with “Upcoming events” below the fold, and a compact transparent sticky glass header over a viewport-fixed warm-to-near-white gradient. Full-cycle browser checks found no copy collisions in 212 samples each at 1366px and 1024px; six-size checks and builds pass. Current scope and screenshots: `docs/warm-refined/README.md` and `.impeccable/review/warm-refined/side-arc/`.

**Poster-frame follow-up:** user screenshots exposed blank bands inside fixed image frames. Prototype-only CSS now places borders directly on naturally proportioned, uncropped images within transparent reserved slots, including hero, cards and reading. Five-size geometry, 26 loaded-image aspect ratios and the prototype build pass. Main stays unchanged.

Created `/prototypes/warm-refined.html` from the user's supplied critique. The separate opt-in comparison keeps the warm paper system with Electric Cobalt accents and the original color logo, gives moving hero posters their own shallow row above the headline, places footnote/Pause in flow, uses paper-colored bordered artwork frames, and hides idle date guidance/Clear filters. Active Clear shares the result-count row so search does not move the listings. Main and the original warm prototype retain their canonical neutral presentation. Shared controller, event facts, dates, same-day ordering, reading/Back, typing and motion behavior remain. Implementation, explicit build command and verification evidence: `docs/warm-refined/README.md`; screenshots: `.impeccable/review/warm-refined/`; five-size checks and separate build: `data/warm-refined/`. Existing isolated API 5002 was reverified; no collection, data edits, service changes or deployment.

## Hero typing brand transformation · December 3, 2026

User clarified the intended effect: type “Find your next community”, delete only “ity” and replace it with “IT”, leaving “Find your next communIT”. Added a finite 3.46-second sequence with a fixed two-line footprint, a caret that disappears at completion and a stable accessible heading. Progress survives event reading/Back; Pause/Play now controls hero typing and the existing poster motion. Hidden/offscreen timing stops; reduced motion and forced colors show the final phrase immediately. The main and retained prototype share the implementation. Production build passes; sequence, quiet-mode, pause and poster checks pass. Desktop/phone sampled geometry stays fixed, and independent motion review returned ship at sampled visual scope. Evidence and limits: `docs/warm-discovery/hero-typing-2026-12-03.md`. No collection, data edit, backend/service change or deployment.

## Collapsible refinement sections · December 3, 2026

The user chose collapsible sections after reviewing filter alternatives. Interest and attendance now use independent native details/summary disclosures, initially closed, with the current choice visible in each heading. Expanded options apply immediately and remain open; All options or reselecting a choice reset that filter. Keyboard expansion, single-select pressed states, hidden-option tab exclusion, wrapping phone choices and existing reading/Back state are preserved. This supersedes the preceding native-dropdown decision; listing pairs and suffix-free start times remain unchanged. Visual evidence is under `data/collapsible-filters/`; all 19 relevant browser checks and the production build pass. Validation is recorded in `docs/warm-discovery/collapsible-filters-2026-12-03.md`.

## Listing pairs, start times and dropdowns · December 3, 2026

User requested replacing the listing PH badge with start time, pairing only same-date events, removing the visible PHT suffix, and turning the interest/attendance lists into dropdowns. Main and the shared warm prototype now show confirmed Manila clock times without the suffix; date-only records omit time, and geography remains in reading. Shared calendar validation/clock formatting supplies times, never deadlines or parent schedules. Each date independently fits two cards when its available width reaches 772px; narrower layouts use one column. Single-event days fill their row; paired cards use smaller posters, full wrapping titles and equal row heights. Stable same-day ordering and existing motion remain.

The right rail now has labeled native Explore interests and How to attend dropdowns, with All reset options for each. Phones stack them above listings. Date chips retain second-tap clearing; filter combinations, Clear filters and reading restoration are preserved. Scope-specific design documentation and regression checks were updated. Build and screenshot evidence lives under ignored `data/listing-pairs/`; current verification is recorded in `docs/warm-discovery/listing-pairs-2026-12-03.md`. Existing Vite 5173 → API 5002 was verified using `data/backend-recovery-2026-12-03/preview.sqlite3`, with manual collection disabled. No collection, backend changes, service changes or deployment.

## Neutral discovery adopted as main · December 3, 2026

The user approved replacing the main design with the completed neutral prototype. `main.tsx` now mounts exported `WarmApp`; a separate `warm-discovery-entry.tsx` keeps the prototype available without duplicate presentation code. Both HTML entries use `neutral-init.js`. Main home links target `/` and omit the prototype footer. The moving poster hero, magnetic Browse CTA, date/sidebar filters, upcoming-only list, card motion and full-page reading are now canonical. Root DESIGN/sidecar and AGENTS reflect this adoption; previous design documents are preserved under `docs/archive/design-before-neutral-2026-12-03/`. Validation: 60 relevant main-route checks pass (one disabled-inbox configuration case skipped), four-width live checks pass, and the built main plus retained prototype render successfully. See `docs/warm-discovery/main-adoption-2026-12-03.md`. This is a local/source adoption and production build, not a remote deployment. Backend, saved data, collection and installed services are unchanged.

## AWS and Google source qualification · December 3, 2026

At the user's request, tested AWS Builder Center's homepage/events directory, GDG Manila, GDG Cloud Manila and GDG Davao, with existing GDG USTP as a comparison. `backend.discovery_trial` used recurring roots, 12-page per-route budgets, the community Philippine scope, a fresh isolated database and the current saved preview as read-only baseline (72 comparison identities). Across 27 route page checks, no qualifying new events were accepted.

AWS returned a dynamic Loading shell without event detail cards. Its aggregate collector `ok` reflects fetched navigation, not a healthy empty calendar or successful extraction; directory support is still needed. The three new GDG chapter pages explicitly report no upcoming events; their visible past links were traversed, with date/scope/topic/identity rejections retained. USTP's six linked entries did not satisfy the current scope/topic gates. No candidate was admitted and existing sources remain unchanged.

Report: `docs/aws-google-source-qualification-2026-12-03.json`; disabled candidates, raw public response bytes, reports and isolated database: `data/aws-google-source-test-2026-12-03/`. Trial integrity passes; runtime configuration hashes match before/after. API 5002 was reverified on `data/backend-recovery-2026-12-03/preview.sqlite3`; installed collection still uses `data/search-motion/local-preview.sqlite3` at 06:00 Asia/Manila. No runtime parser/profile, live database, UI, service/schedule/deployment, commit or push changes.

## Warm discovery prototype · December 3, 2026

**Dynamic hero refinement:** the user requested motion referencing Framer/Mobbin. Saved posters now travel in a quiet 52-second arc with edge fades and bounded fine-pointer depth; headline and Browse target stay fixed. Pause/Play persists per tab. Offscreen/hidden stops scheduling, reduced motion restores static posters, forced colors hides decoration. Four hero, five card-motion and thirteen listing checks pass; responsive evidence and builds are recorded in `docs/warm-discovery/dynamic-hero-2026-12-03.md`. Canonical UI/API/data/services remain unchanged.

**Poster-arc follow-up:** at the user’s request the solid hero curve is removed. Saved upcoming-event artwork now forms a quiet static arc (up to seven unique posters, five positions on phones), at low opacity/reduced saturation. Filters do not rearrange the decorative layer. Failed artwork is replaced from other eligible saved listings or omitted; no new data collection. Evidence: `data/warm-discovery/poster-hero-*` and `.impeccable/review/warm-discovery/poster-hero/`.

**Hero and magnetic Browse CTA (initial checkpoint):** added `warm-hero.tsx` to the separate prototype, using the supplied centered-title / broad curved-backdrop reference in the existing neutral palette. Browse events scrolls and focuses The event board heading. The button target stays stationary; only its surface tracks fine mouse movement within 10px/6px, resetting on leave/press/cancel/scroll/blur/visibility. Touch and quiet modes stay stationary. Reading hides the hero; canonical main UI remains unchanged. Main and explicit prototype builds pass, 19 listing/date tests pass, and hero checks pass at 1366/1024/390/320px, including normal/reduced pointer feedback, keyboard Browse and detail/Back. Motion reviewer passed the supplied sampled visual evidence; captures do not establish FPS. Evidence: `data/warm-discovery/hero-*` and `.impeccable/review/warm-discovery/hero/`.

**Filtered-list spacing fix:** the tall desktop sidebar was stretching both implicit grid rows when few events remained, adding about 152px above the results. The prototype now sizes its toolbar row to content and gives remaining height to the results row; stacked layouts retain natural rows. The short/empty/cleared-results regression passes, and saved-data checks pass at 1366/1024/390/320px. Explicit prototype build generated successfully. Evidence: `data/warm-discovery/filter-gap/` and `.impeccable/review/warm-discovery/filter-gap/`.

**Latest motion refinement (including reveal correction):** saved event cards now tilt toward fine mouse movement (up to 2.5 degrees, child surface only), fade once per saved ID per page visit, and retain that reveal state through filters/details/Sources. The corrected reveal waits for a foreground tab and meaningful viewport entry, then fades .08→1 over 600ms. The original first-pixel/fast easing could be missed and background tabs could consume reveal state. Search pointer focus no longer adds a ring; keyboard focus remains. No whole-list filter fade remains. Pointer return from details restores focus without the persistent selected border; keyboard focus stays visible. Native smooth scrolling respects reduced motion/forced colors, while detail/Back scroll restoration stays immediate. No wheel/touch interception. Shared ExploreDays accepts an optional card frame, supplied only by this prototype. Current evidence: `docs/warm-discovery/motion-2026-12-03.md`.

**Latest prototype state: upcoming-only browsing with toggleable visible sidebar filters.** `/prototypes/warm-discovery.html` retains the quiet canvas, poster-right cards and full-page reading. Date chips are Today / This week / In a few weeks; no selection means all upcoming dates, and a second activation clears any selected date/interest/attendance filter. All dates and Upcoming/Past tabs are removed. Right-side Explore interests / How to attend lists apply immediately, with selection marks; phones wrap choices above listings in matching DOM/focus order. The current Manila date displays separately and updates at midnight. The user subsequently removed the custom date input; no date picker remains. `App.fixedSection` is optional and supplied only by this prototype; retained Past permalinks still open normally, with Back returning to Upcoming. Current record: `docs/warm-discovery/toggle-2026-12-03.md`. Canonical UI/data/services unchanged. Earlier reports below are historical checkpoints.

Follow-up refinement completed: filter changes retain matching IDs, commit a visible fallback, or clear empty details. Prototype-only row metadata is 13px with independent known price/review notes, quieter PH geography and persistent selected tint/checkmark. Mobile query/filter/scroll/focus and browser traversal pass. Twelve prototype tests, 19 main retention/sharing tests, both builds, four-width live checks and error-state checks pass. BuildHers remains two distinct Meetup/Luma records with conflicting structured starts (5:00/5:30 p.m.) and no retained cross-link; no dedup/data change. Full evidence and limitations: `docs/warm-discovery/refinement-2026-12-03.md`.

The user supplied a charcoal/apricot event-discovery redesign brief, confirmed the direction, then explicitly limited the work to **a prototype, leaving the current site unchanged**. `/prototypes/warm-discovery.html` is the separate comparison. It replaces the hero/showcase stage with a compact introduction, masthead search, persistent tabs/interest/attendance controls and real chronological listings. From 1100px, a connected selected notice shares native page scrolling; narrower screens use full reading and Back restoration. All saved facts, public Philippine scope, event artwork, sharing, contact and source behavior are reused.

Source: `frontend/src/warm-discovery.tsx/.css`, `frontend/prototypes/warm-discovery.html`, `frontend/public/prototypes/warm-discovery-init.js`. Shared changes are opt-in only: `App.splitDesktop` and `SourceSharingBoard.restoreReadingPosition` default false, and `ExploreDays` is exported for reuse. `main.tsx`, canonical appearance initialization and root DESIGN/sidecar are unchanged. Prototype appearance defaults charcoal, inherits an explicit saved main preference when present, and stores subsequent Dark/Light/System choices only under `communit:warm-discovery:theme`. Scoped design documentation is in `docs/warm-discovery/`.

Main TypeScript/build and explicit prototype build pass, written under ignored `data/warm-discovery/`. Five new prototype regression tests and 19 existing main retention/sharing tests pass. Four-width live checks (1366/1024/390/320px) pass for exact selection, filters/search/empty/reset, keyboard tabs, theme persistence/System, Sources, Back focus/scroll, forced colors, overflow and runtime exceptions. Extra state checks cover deep/repeated selection, unavailable links, source return during selection, dropdown Escape priority, saved and first-load failure/Retry, and blocked-copy sharing fallback. Eight principal text/button contrast pairs pass 4.5:1. Independent review requested three prototype-only refinements; the final reviewer scored all three resolved, disposition **ship at fix-scoring scope**. Evidence: `data/warm-discovery/` and `.impeccable/review/warm-discovery/`. The command-generated `initial/` and `viewport/` captures caught transient API loading and are not settled-content evidence; content-waiting Playwright captures and assertions are authoritative.

Existing Vite 5173 → API 5002 reverified with explicit `data/backend-recovery-2026-12-03/preview.sqlite3`, `data/local-preview-sources.json`, manual collection disabled. No collection, database write commands, backend edits, service/schedule/deployment changes, commit or push. Ordinary API reads retain isolated-copy maintenance behavior.

## Microsoft source qualification · December 3, 2026

At the user's request, tested Microsoft Developer events, the Microsoft Events Search Catalog and the Reactor root through `backend.discovery_trial`, using recurring URLs, 12-page route budgets, the Philippine community profile and new isolated databases. All three official roots were publicly readable, but the current traversal/verifier accepted no events: unsupported directory markup is a parser gap, not a healthy empty calendar. The Developer page contains 84 embedded `events-data` records (19 tagged Asia Pacific); none explicitly names a Philippine location in the inspected directory text. Event details from that embedded data were not verified, so this does not establish absence of Philippine events.

A separate Global AI Manila Meetup calendar trial verified one Upcoming event, AI Unwrapped on December 10, already present through `meetup-tech-ph`; zero new verified Upcoming contributions versus the 72-identity saved baseline. This is reference-assisted source qualification, not blind discovery or proof that Microsoft corporate directories work. Price/signup remain unknown. No source was admitted. AWS Builder Center and additional Philippine GDG chapters are research leads for later qualification; no other tech-company monitor was added.

Evidence and disabled candidate configuration: `data/microsoft-source-test-2026-12-03/`; durable findings: `docs/microsoft-source-qualification-2026-12-03.json`. Both trial database integrity checks pass. Existing API 5002 was reverified using `data/backend-recovery-2026-12-03/preview.sqlite3`; it was only read as the first trial baseline. The installed collector still targets `data/search-motion/local-preview.sqlite3`. No runtime parser/profile, UI, live database, service, schedule, deployment, commit or push changes.

## Two Philippine map prototypes · December 3, 2026

User requested a Philippine-map hero with softer, smaller invitation typography and Luma-style event listings, then requested both quiet and interactive versions. `/prototypes/ph-map-quiet.html` and `/prototypes/ph-map-explore.html` are isolated comparisons using the existing controller/reading/source flows. The interactive version filters saved locations into Luzon/Visayas/Mindanao or online; unknown areas stay in All Philippines. Native scrolling and full archipelago retained. Archived public-domain Natural Earth geometry reused explicitly for this new request; rejected archived UI is not restored.

New source `frontend/src/ph-map-prototypes.tsx/.css` and `ph-map-geometry.ts`; IntroBoard gains an optional directoryToolbar slot, unused by canonical callers. Main entry, DESIGN and sidecar remain unchanged. Prototype-local documentation: `docs/ph-map-prototypes/README.md` and `DESIGN.md`. TypeScript/main and explicit prototype builds pass. Eight variant/width checks (1440/1024/390/320px) cover filters, region counts, empty/reset, Sources/Back, reading and Back focus/scroll/region, themes, forced colors and overflow. Error/Retry, unavailable direct links, keyboard and scroll-cue checks pass. Independent review scored all three fixes resolved, disposition **ship at fix-scoring scope**. Evidence: `data/ph-map-prototypes/`, `.impeccable/review/ph-map-prototypes/`. Initial checks used the live isolated API; final recaptures used its saved response only in browser interception.

Existing 5173 → 5002 reverified with explicit `data/backend-recovery-2026-12-03/preview.sqlite3`. No collection, backend edits, explicit database writes, installed-service/schedule/deployment/commit/push changes. Ordinary API reads retain isolated-copy maintenance behavior. Both local prototype URLs are running.

## Local API restored · December 3, 2026

The user reported the photo-background prototype’s failed board load. Confirmed Vite 5173 still running with `VITE_API_TARGET=http://127.0.0.1:5002`, but no backend process/listener: direct API connection refused and proxy returned HTTP 500. Restored the API on 5002 with explicit `CTF_DATABASE=data/backend-recovery-2026-12-03/preview.sqlite3`, copied read-only from the previously served `data/community-tool/preview.sqlite3`; config remains `data/local-preview-sources.json`, manual collection disabled. Source snapshot/main database preserved; no discovery, installed-service/schedule changes or source edits. Process launched detached with saved PID/log, not as an installed service.

API health passes and direct/proxied `/api/events` both return HTTP 200 with 46 public events. Browser verification and logs: `data/backend-recovery-2026-12-03/`. The cause of the prior process exit is not established. RUN_LOCAL records the current runtime; historical paths below are earlier checkpoints. This preview remains separate from the installed collector’s working database.

## Current hero with photo background prototype

The user requested another prototype that changes only the current hero background to the supplied streetscape. `/prototypes/photo-background.html` mounts the unchanged App/AppearanceBoard. Its scoped CSS replaces the two decorative background planes with the existing user-supplied image. On December 3 the user rejected the white overlay and supplied the darker photographic reference: this prototype now uses a directional dark-green scrim and warm-white hero text in both appearances. Headline content, logo opening, event previews, layout, scrolling and directory remain inherited. Main entry and previous prototypes are untouched.

TypeScript and the explicit prototype build pass. Automated comparisons at 1440/390px confirm identical main/prototype masthead, copy, preview and cue geometry/text, no overflow/errors, and forced-colors hiding. Four updated light/dark captures were visually inspected after the white-overlay removal. The recheck used the previously captured saved API response as a browser-only fixture after the live poster-readiness wait timed out; no fixture enters runtime discovery. Evidence: `data/photo-background/`, `.impeccable/review/photo-background/`; prototype-local documentation: `docs/photo-background/README.md`. Canonical design files remain unchanged. Existing 5173 and API 5002 were verified; API explicitly uses `data/community-tool/preview.sqlite3`. No collection, backend, service, deployment, commit or push changes.

## Community programme editorial prototype · December 2, 2026

Completion audit 1: recorded automated disposition **fix**, not ship. Initial photos failed composition comparison; generated two new candidates from exact comp crop references using built-in imagegen. The checker rejected both as crop/resample similarity despite generation provenance (scores .9163/.8865). Preserved candidates/prompts/checks under `data/community-programme/*-reference-*`; current prototype assets are unchanged. Async user choice pending: real saved events versus mockup labelled samples. Plan/asset acceptance is also absent. All downstream automated comp gates remain unclosed; do not treat browser checks or the independent fix-scoring verdict as that approval.

The user approved the fresh imagegen editorial concept and requested an Impeccable prototype. `/prototypes/community-programme.html` provides ivory/charcoal/chartreuse surfaces, self-hosted Rozha One display type, two generated illustrative hero photographs, persistent search/tabs, Filters disclosures and chronological large-date rows with real saved event artwork. `frontend/src/community-programme.tsx`/`.css` supply a separate presentation over App/AppearanceBoard/SourceSharingBoard; the shared ExploreBoard supplies event reading. No main adoption or shared implementation edit. Prototype-local system and notes: `docs/community-programme/`.

TypeScript/main and explicit prototype builds pass. Five-width checks (1440/1024/946/390/320px) pass for overflow, headline/copy collision, Explore focus, search/filters/empty/reset, keyboard tabs, About/Back, reading and Back focus/scroll, dark/forced colors and no runtime exceptions; error/Retry and unavailable direct links also pass. Eight principal contrast pairs exceed 4.5:1. Independent full visual review found one material fix (11px phone utility labels); after raising those and the illustrative credit to 12px, the reviewer scored the fix **resolved**, disposition **ship at fix-scoring scope**. Scoped serif-font hook exception preserves the user-approved direction. Evidence: `data/community-programme/` and `.impeccable/review/community-programme/`.

Automated comp-phase gates remain open at plates; no automated fidelity pass is claimed. The full-image diff scored 60% with fixed-coordinate and sample-content mismatches; the independent reviewer found the visible design faithful in identity and no rebuild warranted. This prototype replaces the comp's illustrative event examples with real saved listings and uses newly generated hero scenes; the main design/sidecar are preserved.

Existing API 5002 reverified with explicit isolated `data/amber-slate/preview.sqlite3`, manual collection disabled. Started Vite 5173 → 5002 because no Vite process was running. No discovery, database write commands, backend changes, installed service/schedule/deployment changes, commit or push. Asset WebPs plus exact prompt sidecars and font license are in `frontend/public/prototypes/community-programme/`; original generated PNGs remain in ignored data. User given the running prototype URL.

## Event Focus minimal prototype · December 2, 2026

The user requested a new modern, minimal prototype with events as the star. `/prototypes/event-focus.html` distills the shared ExploreBoard into a compact masthead/introduction, collapsed filters and a single chronological feed with larger authentic posters, full titles and dates. Neutral white/charcoal surfaces keep the original cobalt action color and Manrope. Desktop has a date lane and 176px posters; phones put posters left of wrapping facts. No main-site adoption or shared component edit. Prototype source: `frontend/src/event-focus.tsx`/`.css`; scoped design record: `docs/event-focus/README.md`. Canonical DESIGN/sidecar remain intact.

TypeScript/main build and explicit prototype build pass. Four-width checks (1440/1024/390/320px) pass for first-event visibility, correct columns, overflow, filters/empty/reset/sections, Sources/Back, themes/forced colors, reading and Back focus/scroll; no runtime exceptions. Eight main text contrast pairs pass 4.5:1. Independent review returned **ship** on five supplied captures and source inspection, with no material fixes. Evidence: `data/event-focus/` and `.impeccable/review/event-focus/`. The command-generated `viewport/` captures show transient loading and failed content selectors; settled `light-*`/`dark-*`/`detail-*` captures and content-waiting interaction checks are the valid evidence.

Existing 5173 → API 5002 verified against explicit isolated `data/amber-slate/preview.sqlite3`. No collection, database write commands, backend/service/schedule/deployment/commit/push changes. Ordinary API reads retain isolated-copy maintenance behavior.

## Fennec inspiration prototypes · December 2, 2026

The user supplied a fennec photograph, explicitly granted full UI control, and invited bold iterations. Two independent prototypes use the image's ivory, sand, tawny-orange and gray-green stone palette: `/prototypes/fennec-fieldnotes.html` uses DM Serif Display, a desktop interest index and compact dated rows; `/prototypes/fennec-gather.html` uses Barlow Condensed, a terracotta opening and larger poster groups. Both reuse App/AppearanceBoard/ExploreBoard, retain real artwork and facts, and provide comparison navigation. Neither is adopted. Root DESIGN/sidecar and main entry are preserved. Prototype-local design/token documentation: `docs/fennec/`.

TypeScript/main build and explicit two-entry build pass. Eight variant/viewport checks (1440/1024/390/320px each) pass for intro jump/focus, visible filters, chips, empty/reset, tabs, tray, desktop interest synchronization, Sources/Back, themes, forced colors, reading and Back focus/scroll, without horizontal overflow or runtime exceptions. Thirteen key color pairs pass 4.5:1. Final captures and inline visual review: `.impeccable/review/fennec/`; build/check reports: `data/fennec/`. Delegated review was unavailable because the agent lacked file/image tools; independent visual approval is not claimed. The two intentional font findings have narrow file-scoped exceptions; hook otherwise clear. Self-hosted fonts and OFL licenses live under `frontend/public/prototypes/fennec/fonts/`.

Existing Vite 5173 → API 5002 was reverified against explicit `data/amber-slate/preview.sqlite3`, manual fetch disabled. No new backend process, collection, main-database write, backend edit, service/schedule change, deployment, commit or push. Ordinary API reads retain isolated-copy maintenance behavior.

## Amber & slate theme prototype · December 2, 2026

The user requested a new theme from the attached cat photograph, prototype only. `/prototypes/amber-slate.html` is a separate color study using cream, charcoal, slate and amber in light/dark appearances. It reuses the existing layout, App/AppearanceBoard/IntroBoard, logo, event artwork and behaviors. Only the new entry imports its palette; main DESIGN/sidecar and production entry remain unchanged. Details and palette: `docs/amber-slate/README.md`; evidence: `data/amber-slate/` and `.impeccable/review/amber-slate/`.

Main TypeScript/build and explicit prototype build pass. Four-width interaction checks cover Sources, themes, forced colors, filters/empty/reset, tabs, reading and Back focus/scroll. Eighteen key color pairs meet 4.5:1. Visual review is performed inline because the delegated reviewer lacked file/image tools; no independent visual approval is claimed.

The preview API was stopped when inspected. Created a new isolated copy from `data/local-run-2026-12-02/preview.sqlite3` at `data/amber-slate/preview.sqlite3`, then started 5002 with explicit database/config and manual fetch disabled. Existing Vite 5173 proxies to 5002. The initial tool-session API exited during final recapture; restarted detached with logs/PID under `data/amber-slate/`. Reverify processes before further work. No collection, main-database writes, backend code edits, installed service/schedule changes, deployment, commit or push.

## City photo hero prototype · December 2, 2026

The user requested a hero prototype using their attached streetscape photograph with the attached Luma Manila hero as reference. `/prototypes/city-hero.html` adds a separate full-screen photographic opening: softly blurred/darkened copy area, sharp tower on the right, tower-led phone crop, existing CommunIT copy and Sources/appearance controls. It mounts the shared App/AppearanceBoard and supplies IntroBoard with a custom opening; no main-site adoption or shared implementation change. Exact supplied photo retained with embedded provenance; its 575×553 resolution limits desktop sharpness. Carousel controls are cropped by CSS.

TypeScript/main build and explicit prototype-entry build pass. Interaction checks pass at 1440/1024/390/320px for Sources/Back, themes, forced colors, filters/empty/reset, tabs, reading and Back focus/scroll without overflow/runtime exceptions. First-viewport and visual captures pass. Independent review returned **ship** after scoring both fixes resolved: stronger phone masthead contrast and restored 48px scroll-cue hiding/return with reserved space and immediate quiet modes. Canonical design files are preserved; prototype documentation: `docs/city-hero/README.md`. Evidence: `data/city-hero/` and `.impeccable/review/city-hero/`.

Existing 5173 → 5002 reverified with explicit API database `data/local-run-2026-12-02/preview.sqlite3`. No collection, backend/service/deployment/commit/push changes or database write commands; ordinary API reads retain existing maintenance semantics.

## Luma discovery with full design control · November 30, 2026, Asia/Manila

The user requested another version using Luma as reference with full design control. `/prototypes/luma-discovery.html` is a separate fourth comparison: a short neutral introduction, no logo opening, visible filters, dated timeline with right-side uncropped posters, desktop interest sidebar and poster-left reading layout. Phones keep the existing interest filter and stack event details. Only new presentation/entry files are added; the optional shared presentation/filter props introduced by Director's cut are reused. Main and earlier alternatives are unchanged and no prototype is adopted.

TypeScript/main build and the explicit prototype-entry build pass. Four viewport interaction checks pass with sidebar/filter synchronization, toolbar containment, overflow, Back restoration, Sources, dark and forced colors. Additional desktop/phone state checks exercise error/Retry, empty/reset, keyboard Sources, direct events and settled first-viewport visibility. Independent review returned ship after the one material finding (redundant loading/error brand stamp) was scored resolved; the scoped fix preserves status and Retry. Evidence: `data/luma-discovery/` and `.impeccable/review/luma-discovery/`; review and local token documentation details: `docs/luma-discovery/README.md`. No collection, backend/database edits, service/deployment/commit/push changes. Existing 5173 → 5002 was reverified against the isolated `data/search-motion/local-preview.sqlite3`.

## Director’s cut prototype · November 30, 2026, Asia/Manila

After liking the Luma remix, the user requested a third version with full design control. `/prototypes/directors-cut.html` introduces a short mint invitation, no logo opening, filters open by default and uncropped poster groups (three columns desktop, two tablet, compact rows on phones). Main and earlier prototype designs remain unchanged. Optional `introPresentation` on AppearanceBoard/SourceSharingBoard and `initialFiltersOpen` on ExploreBoard retain their existing defaults; all event/controller/source/evidence behavior is shared.

Main and prototype builds pass. Four viewport interaction checks pass, including filters, empty/reset, tabs, reading, Back focus/scroll, Sources, dark and forced colors; no overflow or runtime exceptions. Static prototype detector is clear. Existing main intro/source checks: 22 pass, one fails because it focuses Sources before the logo opening completes; the equivalent error/forced-colors keyboard check passes after Skip intro and on the new prototype. Final visual-review disposition is recorded in `docs/directors-cut/README.md`. Captures: `.impeccable/review/directors-cut/`; scripts/reports/builds: `data/directors-cut/`. Prototype-local design documentation preserves root DESIGN and sidecar. No database/collection/source profile/service/deployment/commit/push changes. Existing 5173 → 5002 remains running; no prototype has been adopted.

## Two Luma-reference prototypes · November 29, 2026, Asia/Manila

The user requested two comparisons based on the current site and Luma, explicitly retaining the full-screen introduction. New development-only entries are `/prototypes/luma-reference.html` (neutral, centered timeline with right-hand posters) and `/prototypes/luma-communit.html` (CommunIT color planes, cobalt dates, two-column poster/copy pairs). Both mount the existing App/AppearanceBoard; wrapper-scoped CSS changes only these entries. Main design, controller, evidence, sources, data and production entry remain unchanged. Comparison navigation links both versions and the current site.

TypeScript/main build and a separate two-entry prototype build passed. Both variants passed desktop/390px/320px interaction checks, including filters, empty/reset, tabs, reading, Back focus/scroll and dark mode, with no horizontal overflow or runtime exceptions. Sources/Back and forced-colors checks passed; the static detector found no issues in new TSX/CSS. Final captures: `.impeccable/review/luma-prototypes/`; scripts/reports/builds: `data/luma-prototypes/`. Independent visual review is recorded in `docs/luma-prototypes/README.md`. No collection, database edits, installed service changes, deployment, commit or push. Existing 5173 → 5002 remains running. Neither prototype is adopted. See `docs/luma-prototypes/README.md` and its direction contract; canonical DESIGN/sidecar are preserved.

## Repeatable directory entrance · November 29, 2026, Asia/Manila

The user requested the directory's first-scroll animation on every visit. The existing 650ms opacity .35→1 / translateY 24px→0 entrance now rearms after the directory is fully below the viewport and plays when scrolling down from the hero again. A stationary outer container supplies intersection geometry; an inner content wrapper carries the animation so it cannot retrigger itself. Filter changes, ordinary list scrolling and event-detail return do not replay it. Entering a detail, returning to the hero, hiding the tab or changing to a quiet preference cancels active motion. Reduced motion and forced colors stay immediately visible.

Production build and all 16 intro/event-navigation browser checks passed. Fresh independent motion review returned **ship**, with no material fixes. Controlled desktop/phone/dark captures verify two consecutive entrances; reduced/forced captures have zero entrance animations. Runtime checks also verify no extra replay from filters or event reading/Back, retained focus and no horizontal overflow. Evidence: `data/directory-replay/` and `.impeccable/review/directory-replay/`. Captures sample actual WAAPI animation; no device FPS claim. Canonical design files, surface brief and AGENTS updated. No backend/database/service/collection/deployment/commit/push changes; Vite 5173 remains running.

## Directory heading replacement · November 29, 2026, Asia/Manila

The user clarified that the redundant directory headline should be replaced, not removed. The visible H2 now reads **The event board.**, with **Browse by date, or filter by interest and how you’d like to attend.** underneath. Restored the original responsive title/supporting-copy styling and retained the generous heading row and Back to intro. Copy wraps naturally on phones; the visible H2 remains the fallback focus target.

Production build passed. Four current desktop/phone/320px/dark captures confirm the replacement, reserved spacing and no horizontal overflow; desktop/phone visuals inspected. Evidence: `data/directory-breathing-room/replacement-*` and `.impeccable/review/directory-replacement/`. Existing navigation checks passed in the preceding layout refinement; this copy/style replacement changes no navigation logic. Canonical design files, surface brief and AGENTS updated. No backend/database/service/deployment/commit/push changes. Prior removal checkpoint below is superseded.

## Directory breathing room without repeated headline · November 29, 2026, Asia/Manila

Removed the visible “Find your next event.” heading and its supporting sentence at the user's request to reduce repetition with the hero while preserving the space. The directory keeps a 144px minimum-height opening row on desktop and 104px on phones, with Back to intro aligned right. A visually hidden Event directory H2 preserves semantic structure and the controller's fallback focus target. Count, Filters, event list and navigation remain intact.

Production build and all five existing intro/browser checks pass, including filters, reading/Back restoration, native scroll and 320–1440px widths. Inspected desktop/phone captures; four light/dark/phone/narrow captures confirm the reserved space and no horizontal overflow. Evidence: `data/directory-breathing-room/` and `.impeccable/review/directory-breathing-room/`. Canonical design files, surface brief and AGENTS updated. No database, backend, collection, service, deployment, commit or push changes; existing Vite 5173 remains running.

## Immediate event navigation and restrained arrival · November 29, 2026, Asia/Manila

The user rejected the large sliding/shrinking event transition, its click-to-animation delay and blue borders. Event navigation now commits synchronously through the existing controller before any visual feedback. Removed native snapshot preparation, outgoing-page choreography and the held navigation highlight. The reading section settles from .72 to 1 opacity over 160ms ease-out; returning to the board uses 120ms. Both have zero animation delay and no transform, blur or clipping. Back/Escape/history retain filters, selected-card focus and scroll. Native wheel/touch, resize, visibility and preference changes cancel feedback; reduced motion/forced colors and missing animation support remain immediately usable.

Press feedback retains only a subtle tint/arrow response while held. Removed the press border, Back inset outline and the automatically focused reading title's outline. Interactive keyboard focus remains visible, with a single card ring. The intro, poster movement, theme transition and event facts are unchanged.

Production build passed. **25 distinct browser checks pass across the full run and focused recheck**, including synchronous title/focus commitment in the click handler, zero animation delay, no snapshot dependency, missing animation support, repeated/interrupting navigation, direct links, filters and scroll restoration. The initial cold-link test pressed Escape on the loading title before its fixture resolved; restored its event-title readiness assertion and all 11 event-opening checks pass. Controlled frames of actual arrival animations cover both directions on desktop, phone, dark, reduced and forced-color layouts, with zero horizontal overflow and restored board position. Official motion-capture attempts failed browser discovery, so controlled Playwright/WAAPI captures are the evidence; they do not establish device FPS. Fresh independent motion review returned **ship**, with no material fixes. This verifies zero authored delay, not zero rendering latency. Current evidence: `data/event-dissolve/` and `.impeccable/review/event-arrival/`. Earlier `.impeccable/review/event-dissolve/` captures are superseded experiments. Canonical design files, surface brief and AGENTS updated. No backend/database/collection, installed service, deployment, commit or push changes; existing Vite 5173 remains running.

## Aligned masthead and subtle scroll cue · November 29, 2026, Asia/Manila

The user requested aligned logo/headline edges and a smaller scroll cue that does not cover posters, with an animated disappearance. The masthead and stage now share a 1440px maximum width and matching responsive side padding, including 20px phone and 16px narrow-phone gutters. The transparent **Scroll to browse events** cue uses 13px/600 text and an 18px arrow in its own layout row: beneath both desktop columns, between copy and previews on phones. It replaces the previous large sticky lane and never floats over the posters.

After 48px of native scrolling, the cue fades and moves down 6px over 180ms, then becomes hidden while retaining its layout space. Returning near the top restores it with the same interruptible transition. Reduced motion and forced colors change immediately without translation. Continuous straight poster motion, tighter spacing and removal of manual/hover pause remain intact.

Production build and **29 browser checks passed**, covering the intro, opening, showcase, alignment at five widths and cue hiding/return without geometry changes. Seven responsive/theme/preference captures and straight-loop runtime checks pass. Controlled samples of the actual CSS transitions cover exit and return at 0/60/120/180ms on desktop, phone and dark layouts; reduced motion has zero transitions. Standard motion capture rejected its navigation step before recording, so it is not counted as a successful capture; controlled frames do not establish device FPS. Fresh independent motion review returned **ship**, with no material fixes. Evidence: ignored `data/subtle-scroll-cue/` and `.impeccable/review/subtle-scroll-cue/`. Canonical design files, AGENTS and prototype notes updated. No backend/database/collection, service, remote deployment, commit or push changes; existing Vite 5173 remains running. Prior scroll-cue checkpoint below is historical.

## Clear scroll cue and uninterrupted previews · November 29, 2026, Asia/Manila

The user requested removal of the Pause button and confusing hover pause. HeroShowcase now has no playback controls or hover/focus pause handlers; visible posters keep moving on the existing straight 10.5-second pitch. Preserve reduced-motion/forced-colors static previews and reading/logo-preparation/offscreen/hidden-tab pauses. The tighter poster spacing remains.

Moved **Scroll to browse events** out of the intro body copy into a dedicated centered bottom lane: 16px/750 text, a 28px downward arrow and the theme's solid intro-paper background. The lane stays at the viewport bottom within the intro on short screens; a passive scroll listener hides it after 48px and restores it near the top. Visibility changes reserve geometry and do not intercept native scroll or add a focus stop/click action. It replaces the tiny decorative footer slogans. On very short viewports it initially overlaps lower intro content, then clears as scrolling begins; narrow/zoom after-scroll captures verify the revealed content.

Build passed. **27 distinct browser checks pass across the initial run and targeted rechecks**, covering the opening, hero behavior, hover continuity, cue visibility/clear/return, native scroll and directory Back at desktop/phone sizes. Two new geometry assertions initially sampled the directory's existing entrance transform; corrected them to measure the stable hero height, and all three cue cases pass. Seven responsive/theme/preference captures and straight-loop runtime/geometry checks also pass. Evidence: ignored `data/scroll-cue/` and `.impeccable/review/scroll-cue/`, including short/narrow/zoom viewport and after-scroll images. Fresh independent finish/motion review returned **ship**. Canonical design files, AGENTS and prototype notes updated. Comprehension remains an untested hypothesis. No backend/database/collection, service, remote deployment, commit or push changes; Vite 5173 remains running.

## Tighter poster spacing · November 29, 2026, Asia/Manila

Matched the user's narrower VS Code browser reference on the main site by capping desktop preview width at artwork height + 76px, still bounded by the existing half-strip width. With the retained 24px figure gap, square posters have at most about 100px of visible separation instead of stretching apart with the browser width. Wider strips can reveal part of the next event. Phone rows remain full width. The animation now derives travel from the same capped figure width plus gap, preserving a seamless straight loop at one pitch per 10.5 seconds.

Production build and all three hero browser regressions pass. Seven responsive/theme/preference captures and runtime/geometry checks pass, including constant horizontal travel, attached captions, static quiet modes, zero page overflow and a matching wrap within 0.1px. Evidence: ignored `data/tighter-showcase/` and `.impeccable/review/tighter-showcase/`. Independent spacing/motion review returned **ship**. Canonical design spacing documentation updated. No backend/database/collection, service, remote deployment, commit or push changes. Vite 5173 remains available.

## Labelled straight previews adopted on main · November 29, 2026, Asia/Manila

At the user's request, **http://127.0.0.1:5173/** and the normal production build now use the reviewed preview design. `hero-showcase.tsx`/`.css` render the fixed **Upcoming event previews** explanation, up to six distinct real upcoming posters with attached full captions, a continuous straight 10.5-second poster pitch and Pause/Play. The reviewed desktop proportions and stacked phone layout remain. All spiral geometry, overlay and temporary button are removed. `still-showcase-prototype.tsx` imports main, and its standalone CSS is removed, so the old prototype URL aliases the adopted implementation. Removed orphaned arc styling; the artwork/caption window uses the live appearance transition group. Explicit reading/logo-preparation pauses join hover/focus/offscreen/hidden-tab pauses; reduced/forced and single-preview states remain static. Shared directory/data, native scrolling, logo opening and facts are preserved.

Production build passed. **44 distinct relevant browser checks passed across the initial run and targeted rechecks**: appearance/theme continuity, opening, hero behavior and directory/Back at 1440/1024/390/320px. Initial harness failures were corrected: theme/scroll checks now bypass the separately tested logo opening, geometry seeking runs after playback interaction checks to avoid overriding CSS pause state, and a poster click test first pauses through hover instead of waiting for continuously moving artwork to stabilize. No application fix was needed for those test-timing issues. Seven real-poster responsive/theme/preference captures and straight-loop geometry/runtime checks pass. Evidence: ignored `data/adopted-showcase/` and `.impeccable/review/adopted-showcase/`. Fresh independent finish/motion review returned **ship**. Canonical DESIGN.md/full guide/sidecar, AGENTS.md and prototype notes are updated for adoption. Evidence does not establish device FPS or visitor comprehension. No backend/database/collection, installed service, remote deployment, commit or push changes; existing Vite 5173 remains running. Earlier prototype checkpoints below are historical.

## Golden-ratio preview prototype · November 29, 2026, Asia/Manila

The separate **http://127.0.0.1:5173/prototypes/still-showcase.html** now uses 38.1966% / 61.8034% desktop columns and an approximately golden-ratio headline pair. Phones remain stacked. Temporary **Show golden spiral / Hide golden spiral** reveals a uniformly fitted logarithmic spiral and a dashed line at the actual desktop column boundary. The spiral shrinks by φ per quarter turn; it is a composition reference, not an exact alignment claim. The guide starts hidden, does not shift content or intercept input, and remains available with one preview and in quiet modes. Straight continuous motion at one poster pitch per 10.5 seconds is preserved.

Build, retained straight-motion regression and eight overlay layout/theme/preference checks pass, including keyboard Space/Enter, 44px toggle, no overflow/layout shift and absence from the main entry. Evidence: ignored `data/golden-showcase/` and `.impeccable/review/golden-showcase/`. Independent review caught an opaque annotation covering narrow-phone headlines; removed it and recaptured. The button tooltip explains the guide. Final independent layout review returned **ship** after recapture. Documentation review confirms token continuity; canonical design files and main entry are unchanged. This remains a separate, unadopted prototype with no established comprehension improvement. No backend/database/collection, service, deployment, commit or push changes; Vite 5173 remains running. Prior checkpoints below are historical.

## Straight continuous preview loop · November 29, 2026, Asia/Manila

At the user's request to “spin just like the original” along a straight line, the separate **http://127.0.0.1:5173/prototypes/still-showcase.html** now moves continuously right to left at **one poster pitch per 10.5 seconds**. Each poster and caption travels together, with zero vertical displacement, tilt or scaling. The **Upcoming event previews** heading/instruction stays fixed. Removed the paged nine-second holds, Next/Previous and range count; retained Pause/Play. Identical repeated figures supply a seamless wrap, with duplicates hidden from assistive technology. Hover/focus, offscreen, hidden-tab and logo preparation pause without resetting phase. Reduced motion/forced colors show two stationary previews. Desktop shows two-wide; phones use one compact image/text row-wide. Main hero and canonical design tokens remain unchanged. Prior paged/static checkpoints below are historical.

Current TypeScript/Vite build passed. Browser checks verified continuous advance, Pause/Play phase continuity, offscreen/hidden pause, seven responsive/theme/preference layouts without horizontal overflow, reduced/forced zero animations, constant horizontal velocity, zero vertical motion, scale 1 and original/clone wrap matching within 0.1px on desktop/phone/dark captures. Controlled samples of the actual CSS animation cover quarter-pitch positions and the 63-second wrap for six posters. Standard normal/reduced motion tools both failed their pre-interaction rest gate; these are not successful captures. Evidence: ignored `data/straight-showcase/` and `.impeccable/review/straight-showcase/`; previous paged source preserved under `data/straight-showcase/paged-before.*`. Independent motion review returned **ship** with no material fixes for the inspected motion/layouts; documentation review confirmed token continuity, and the phone-row wording was corrected. Frame samples do not establish device FPS or visitor comprehension. See [prototype notes](docs/still-showcase-prototype.md). No backend/database/collection, service, deployment, commit or push changes; existing Vite 5173 remains running.

## Labelled showcase motion prototype · November 29, 2026, Asia/Manila

The user liked the prototype's informative **Upcoming event previews** label but missed the modern moving slides. Revised the same separate **http://127.0.0.1:5173/prototypes/still-showcase.html**: retain the fixed heading/instruction and slide complete poster/caption spreads over **760ms** after a **nine-second** reading hold. Up to six saved events appear two at a time, with a factual range and **Previous / Next / Pause** controls. Hover/focus, offscreen and hidden tabs pause autoplay; reduced motion/forced colors use immediate manual changes. Phone image/text rows, full wrapping captions, intrinsic dark poster mats and shared board remain intact. Main hero and canonical design files are unchanged. The prior stationary version below is historical.

Changes are confined to prototype TSX/CSS, its local surface brief and [prototype notes](docs/still-showcase-prototype.md). Current TypeScript/Vite build passed. Browser checks passed autoplay, explicit pause, next/previous, both loop directions, hover/focus, offscreen/hidden pause, reduced manual behavior and single-preview stability. Seven responsive/theme/preference captures have no horizontal overflow. Official normal/reduced motion capture completed at 760ms/0ms, supplemented by controlled desktop/phone/dark-wrap/reduced samples. Evidence: ignored `data/labelled-showcase-motion/` and `.impeccable/review/labelled-showcase-motion/`. Independent motion review found no material visual fixes for the supplied prototype captures; documentation review confirmed the canonical system should remain intact. Frame sampling does not establish device FPS; visitor comprehension remains unvalidated. Small/short screens scroll naturally. No backend/database/collection, service, deployment, commit or push changes. Vite remains available on 5173.

## Masthead hit area and Sources label · November 29, 2026, Asia/Manila

Fixed the CommunIT home link stretching across the appearance header's `1fr` grid column: it now aligns to the start, fits the logo/wordmark and retains a 44px minimum height. Empty masthead space no longer reloads the home page. The masthead entry now reads **Sources**, matching the Philippine Time muted color in light/dark appearances while retaining its underline, hover/focus feedback and 44px target. The destination page remains Sources & method.

Validation: production build and five focused Chromium source-navigation/responsive checks passed, including empty-space hit testing/clicks, keyboard/history return and 1440/390/320px layouts. Inspected desktop/phone/dark captures; computed source/timezone colors match in both themes. Evidence: ignored `data/masthead-fix/`. API responses were intercepted with fixtures; no database, collection, service or deployment changes.


## Stationary event-preview prototype · November 29, 2026, Asia/Manila

Created a separate **http://127.0.0.1:5173/prototypes/still-showcase.html** after the user clarified that visitors did not understand what the sliding posters represented. The prototype labels them **Upcoming event previews**, explains that details are in the list below, and shows two stationary uncropped posters with individual saved date/location/title/organizer captions. Phones use compact image/text rows. It is a comprehension hypothesis, not an adopted redesign or an age-specific conclusion.

New `frontend/src/still-showcase-prototype.tsx`/`.css` and prototype HTML reuse the shared board through a small optional showcase slot in AppearanceBoard → SourceSharingBoard → IntroBoard. Main HeroShowcase remains the default. No extra data request, new raster, collection, backend/database, service or deployment change. Root DESIGN.md/full guide/token sidecar were reviewed and retained. Dark transparent artwork uses the existing light poster-mat color constrained to its intrinsic aspect ratio. See [prototype notes](docs/still-showcase-prototype.md) and its local surface brief.

Validation: main TypeScript/Vite build and all **3 canonical hero-showcase regression checks passed**. Prototype browser checks cover seven layouts/states (1360 desktop, supplied 1351×616 size, 390/320 phones, dark, reduced motion, forced colors), no overflow or showcase animation, stable captions after 11 seconds, retained search and exact Back scroll, theme switching, empty/error states, and explicit broken-image removal. A transparent fixture verifies the dark mat and image ratio. Final captures: `.impeccable/review/still-showcase/`; scripts/results: ignored `data/still-showcase/`. Native scrolling is required to see the full hero on small/short viewports. Independent finish review found the prototype ready for comparison, then scored its requested dark transparent-image backing fix **resolved / ship**. Visitor comprehension remains untested; use the short observation protocol in the notes before adoption. Vite remains running on 5173; prototype is a development entry, not part of the default production bundle. No commit or push.

## Continuous logo-to-hero handoff · November 29, 2026, Asia/Manila

The user saw the page pop in after the logo opening. The normal hero/directory now mount behind the concealed, inert opening so layout and existing artwork loading begin before the handoff. Poster movement is held while preparing. The assembled logo and name travel into the measured masthead bounds over **800ms**, while the canvas and hero reveal underneath; the stage reveal waits until the logo is clearing the phone headline. The incumbent masthead takes over at the final geometry with no hero remount or second arrival. The 2200ms logo assembly, once-per-tab `communit:welcome:v2` marker, direct-link bypass, existing hero content and API behavior remain intact. Resize/wheel/touch settles the transfer immediately. Reduced motion/forced colors retain immediate handoff; no scrolling ancestor is transformed.

Validation: production build and **24 distinct Chromium checks passed across staged runs**, covering real welcome timing, fast/slow/error responses, focus, direct routes, reload/Back, hidden tabs, denied storage, reduced/forced motion, exact masthead landing and retained hero DOM at 1360/390/320px, interruption, responsive intro navigation and showcase wrap/offscreen/hidden/static states. Initial geometry checks found a small wordmark width mismatch; final scaling matches measured bounds within 1px. The showcase timing fixture now explicitly bypasses welcome so it measures the moving hero, not the intentionally paused preparation state. Concealed content is clipped to the first viewport. Existing unrelated changes are preserved.

Current normal/reduced/phone/dark transition frames and desktop/phone/320px/short layouts: ignored `data/logo-handoff/`, using saved public-board fixtures. Controlled frames hold completion timers and seek actual WAAPI animations; functional checks use real timers. Loaded poster continuity is covered, but later API/external-image arrivals retain the normal asynchronous behavior. No device FPS claim. Fresh independent motion review returned **ship** for the supplied desktop/phone/dark/reduced layouts and sampled transfer/landing, with no material fixes. The official normal capture tool scrubs the identity geometry early; its jump flags are retained as evidence limitations, while controlled WAAPI frames establish the reviewed trajectory. Temporary static capture server stopped; existing Vite 5173 remains available. No backend/database/collection, installed service, deployment, commit or push changes. The prior 400ms crossfade checkpoint below is superseded.

## Logo opening replaces rejected map welcome · November 29, 2026, Asia/Manila

The user rejected the map onboarding and requested a logo animation related to CommunIT's goals. The opening now uses the exact existing two-note logo: notes arrive from opposite directions onto one board, then their details and the CommunIT name appear. It suggests people and opportunities coming together. Only the centered mark/name and a quiet **Skip intro** remain. The existing hero follows after **2200ms of visible-tab time**, with a **400ms** crossfade. No map, welcome headline, central Continue button or duplicate masthead/footer. The two map checkpoints below are historical rejected treatments; do not restore them.

Completion uses `communit:welcome:v2`, allowing sessions that saw the rejected map to see the replacement once. Hidden tabs pause motion/time; reduced motion and forced colors retain a static finished mark and immediate handoff. Direct event/source links bypass the opening. Skip focuses the hero heading; a focused brand transfers to the hero brand on automatic completion. API requests remain independent with real loading/error/Retry in the directory. Saved appearance, hero, shared controller and directory behavior remain intact. Unused active map source was moved to ignored `data/logo-opening/rejected-map/` with the rejected component/CSS.

Validation: production build and **18 distinct focused Chromium checks passed across staged runs**, including 12 opening cases, five responsive intro cases and dark failure/empty behavior. The first combined run ended after 14 successful checks with exit 143; the remaining four passed in a separate completed run. `git diff --check` passed. Desktop/phone/320px/short/dark/reduced captures and assembly/exit frames were inspected; fresh independent motion review returned **ship** for those supplied layouts and sampled transitions, with no material UI fixes. Evidence: ignored `data/logo-opening/`. Frame sampling extends the completion timer only for captures; functional tests use actual timing. Samples do not establish device FPS or real-poster continuity. DESIGN.md and its token sidecars remain unchanged; surface and operational guidance describe the logo opening. No backend/database/collection/installed service/deployment changes, commit or push. Temporary static capture server stopped; existing Vite 5173 remains available.

## Philippines onboarding connected to the hero · November 29, 2026, Asia/Manila

The user found the response-timed loading screen too quick and requested it as part of the hero's onboarding. It is now an intentional welcome chapter: **Across the Philippines. And online.**, with the map and **Continue**. It holds for **3200ms of visible-tab time**, then crossfades over **600ms** into the adopted **Find tech events. Meet your community.** hero. Continue begins the handoff immediately. API speed no longer determines how long the welcome lasts; actual loading/error/Retry stay in the directory after the handoff. This supersedes the previous first-open/no-minimum-wait contract only for this explicitly requested onboarding.

A separate `communit:welcome:v1` session marker skips completed onboarding on reload, independent of saved board hydration. Direct event/source links bypass it; event Back and source return do not replay it. Hidden tabs pause the welcome clock and map sweep. Reduced motion/forced colors retain a static welcome with immediate handoff; keyboard Continue focuses the hero, and automatic completion preserves a focused brand/appearance control. Storage denial still allows completion in the mounted app. Existing hero, directory, controller, palette, map geometry and provenance remain intact.

Validation: production build and **18 Chromium checks passed**, including fast-response dwell, automatic/manual completion, focus, reload skip, slow/error/Retry behavior, direct routes, hidden-tab time, storage denial, reduced/forced states, responsive intro navigation and dark failure/empty states. Inspected desktop/phone/320px/short/dark and normal/reduced handoff frames; independent motion review returned **ship** for these supplied layouts and sampled transitions. Evidence: ignored `data/ph-onboarding/`; frame samples are not FPS or real-poster-continuity evidence. Existing design-system files were preserved; surface/operational docs now describe onboarding. No backend/database/collection/installed service/deployment changes, commit or push. Temporary static capture server stopped; Vite 5173 remains available. Prior `data/ph-opening/` captures and checkpoint below are historical.

## Philippines first-open loading screen · November 29, 2026, Asia/Manila

Implemented the user's requested loading screen in `frontend/src/first-open-screen.tsx`/`.css`, through IntroBoard's existing data state. An accurate local Natural Earth land silhouette carries a contained **2600ms** light sweep while the first request is pending. The existing intro appears immediately on success with a **one-shot 420ms** opacity arrival, consumed before animation and cancelled on navigation/unmount so Back/source return never replays it. No minimum wait, fake percentage, second data path or new dependency. The earlier no-loader instruction is narrowly superseded for cold board entry only; cached successful boards, including empty boards, stay immediately interactive. Direct event/source links retain their own loading flows.

Light/dark appearance, the theme control, visible error/Retry, keyboard focus transfer, 320px wrapping and a compact short-landscape layout are included. Reduced motion/forced colors stay static; map work pauses on error, offscreen and in hidden tabs. Active `ph-land.ts` is byte-identical in its path data to the documented archived Natural Earth geometry; no archived map hero or event-location behavior returns. Existing design-system token files are preserved after an independent comparison. Operational guidance, surface brief and `docs/first-open-screen.md` record the new exception and references.

Validation: production TypeScript/Vite build and final **14 focused Chromium checks passed**, including actual pending/response handoff, failure/Retry, empty/cache reloads, storage denial, deep links, appearance focus, hidden-tab pause and one-shot Back/source return. Appearance, intro and permalink checks also passed across staged runs (**48 distinct checks** in total after fixing the initial failures). Impeccable shot and additional light/dark/phone/short/forced-color captures were inspected. Independent finish review approved the visual states, identified first-arrival replay, then returned **ship — single fix resolved** after recapture and the one-shot fix. Its scope is the reviewed states and listed fix, not device FPS. Official motion capture could not reach rest on the intentionally pending loading fixture; controlled sweep/arrival frame samples provided evidence instead. Evidence: ignored `data/ph-opening/`. No backend/data/collection/installed service/deployment changes, commit or push. Temporary static fixture server stopped; existing Vite 5173 remains available.

## Event motion responsiveness · November 29, 2026, Asia/Manila

Refined the existing whole-page transition after the user reported a pause and requested smoother motion with click feedback. Cards and Back now respond on pointer-down with an accent tint/full border, retained after activation until the navigation commit; keyboard activation gets the same pending feedback. A small arrow response never moves the card/artwork or its hit area. Reduced motion keeps static feedback. Opening is now **440ms**, return **320ms**, both `cubic-bezier(.25,.8,.25,1)`, with a shallower 4%/.99/.8 board recession and no full-page blur. The whole scene remains opaque and cohesive. Existing snapshot/history/controller paths and fallback remain intact.

Validation: TypeScript/Vite build and **25 Chromium checks passed** across event motion, permalink and intro behavior, including a deliberately held snapshot callback proving press feedback persists through preparation and clears on commit. Fixture measurements identified browser snapshot/state preparation latency; this change acknowledges that work immediately rather than claiming it is eliminated. Current normal/reduced entry/exit captures, supplemental phone/dark frames, press states and timing samples are in ignored `data/event-motion-polish/`. Independent impeccable motion review returned **ship** for the sampled entry/exit and press states. Sampled frames do not establish device FPS. No backend/database, collection, installed service, deployment, commit or push changes. This supersedes the prior 520ms/380ms motion timings and full-page blur.

## Event return transition · November 29, 2026, Asia/Manila

Added the requested whole-page exit when returning from an event: the opaque reading page slides right over **380ms**, while the board returns from the opening's shallow recessed position. Title, artwork, schedule and facts move together. The existing 520ms opening stays intact. Back to the board, Escape and browser Back share the controller transition; direct links return within the site and repeated Back activation cannot traverse twice. Focus, filters and saved board scroll restore before the incoming snapshot. Mark the board history entry for manual restoration before pushing the event so browser traversal cannot jump the outgoing reading page before capture. Reduced motion, forced colors and hidden tabs bypass motion; unsupported browsers use a 220ms whole-board opacity return. Wheel/touch/resize cancels visual motion without dropping navigation.

Validation: TypeScript/Vite production build, `git diff --check` and **42 Chromium tests passed** across opening/return, intro, event permalinks and sources navigation. Checks include desktop/phone Escape, button/browser Back, outgoing snapshot scroll stability, exact board position/focus, filters, direct links, repeated activation, Forward, interruption, fallback, reduced motion and forced colors. Official normal/reduced captures and supplemental desktop light/dark/phone frames are in ignored `data/event-return-transition/`; an independent impeccable motion review returned **ship** for the sampled visual paths. Frame samples are not an FPS benchmark. Updated DESIGN and impeccable motion guidance. Tests used fixtures and an isolated static server; no backend/database, collection, installed service, deployment, commit or push changes. This supersedes the previous checkpoint's immediate-Back behavior.

## Whole-page event opening · November 29, 2026, Asia/Manila

The user rejected the independent thumbnail-to-poster animation and requested motion for the whole event view, citing Framer, Three.js, Skiper UI and React Bits. Replaced it with a **520ms coordinated page transition**: the entire opaque event page slides in from the right, while the outgoing board recedes slightly and softens underneath. Title, artwork, schedule, facts, actions and footer stay together. Removed artwork transition names, crop/scale calculations and cover-only fallback. Browsers without native View Transitions use a 360ms reveal of the whole reading section. Only browser snapshots move; normal scrolling ancestors remain unchanged. Existing focus, data, history, reduced-motion/forced-colors handling and immediate Back remain intact. Do not restore the rejected image animation.

Direction follows Framer's official Page Effects guidance; the four supplied homepages were consulted, with screenshots of Framer/Three.js/Skiper and a timed-out React Bits screenshot (its public component documentation was readable). No third-party library, asset, WebGL renderer or content change. Validation: TypeScript/Vite build and **20 Chromium checks passed**, including root-only animation assertions at desktop/phone sizes, no artwork snapshot name, immediate Escape/Back with scroll/focus restoration, Forward, reduced motion, forced colors, fallback, interruption and repeated opening. Skill normal/reduced motion captures succeeded on an isolated static fixture server; supplemental light/dark/phone frames and exact Back-position checks are in `data/event-page-transition/`. Screenshot sampling is visual evidence, not a frame-rate benchmark. No backend/database, collection, installed service, deployment, commit or push changes. Current design guidance updated; prior artwork evidence stays historical.

## Rejected event artwork opening transition · November 29, 2026, Asia/Manila

Added a card-to-reading artwork transition in `frontend/src/use-event-opening.ts` and `event-opening.css`, wired only through ExploreBoard's existing selection callback. A native 520ms eased artwork expansion uses one new-artwork snapshot, initially scaled to match the thumbnail crop before revealing the full poster; old directory/poster snapshots are hidden to prevent overlapping text. Reading content arrives from 0.65 opacity over 280ms. Replaced the old whole-detail 260ms vertical reveal. No scrolling ancestor transforms, new dependencies, delayed loaders or data requests. Direct links, Forward and Back stay immediate; controller selection/focus/history/scroll remain shared. Older browsers use a 360ms cover-only inset/opacity reveal. Reduced motion, forced colors and hidden tabs bypass it; Escape, history navigation, scrolling input, resize and preference changes cancel active motion.

Validation: TypeScript/Vite build passed. **40 distinct Chromium checks passed** across intro, appearance, permalink and six new transition tests; the six transition checks passed again after visual fixes. Covers keyboard entry, immediate Escape and exact Back scroll/focus at desktop/phone widths, Forward, reduced motion, forced colors, unsupported View Transition fallback, cleanup/reopening and scroll interruption. Paused native-animation captures inspected at 0/80/180/300/440/520ms plus settled and Back in desktop light/dark and phone; reduced-motion frames are static. Captured Back scroll/source geometry matches pre-activation exactly, including phone scroll 747 / artwork y377.921875. No horizontal overflow in these captures. This is visual/functional evidence, not a frame-rate benchmark. Skill shot used the installed Playwright Chromium via IMPECCABLE_BROWSER; skill motion-capture could not scroll to the directory target, so an explicit Playwright frame-capture script supplied the motion evidence. Saved API fixtures only; no backend/database, collection, services, deployment, commit or push changes. Evidence: ignored `data/event-opening/`. Design guide/full guide/motion metadata and Explore surface brief updated.

## Event-details prototype rejected · November 29, 2026, Asia/Manila

The user rejected the larger event-details prototype and asked to close it. Removed its isolated HTML entry, TypeScript entry, stylesheet, surface brief and preview document from active paths. The main app was never switched to this prototype and retains its existing event-details design and shared artwork-opening transition. Do not restore the rejected treatment without a new request.

Rejected source and prior verification evidence remain under ignored `data/event-details-prototype/` (source in `rejected-source/`); historical captures in `.impeccable/review/event-details-prototype/` are rejected evidence, not an active preview. No shared frontend source, backend/database, collection, service or schedule changes.

## Event reading first viewport · November 29, 2026, Asia/Manila

Tightened the main event reading layout to fit the user’s long-title example at normal desktop zoom. Titles now have up to 40ch at 32–44px; smaller back/title/organizer gaps reclaim vertical space. Desktop artwork scales from 200–280px with viewport height, with the schedule 16px below. The facts panel retains 14px facts with 20px padding, and organizer/Share actions retain at least 48px targets. Phones preserve the stacked 32px-title / 230px-artwork layout. All titles and facts wrap fully; extra notes/facts may extend below the viewport.

Verified the longest current saved title (AI-Driven Cabadbaran): at 1360×607, schedule/location ends at y585 and primary actions at y594, versus y778/y719 before. Inspected light/dark desktop and phone captures; measured no horizontal overflow at 1360×607, 1440×900, 1024×768, 390×844 and a 680×304 narrow viewport. Build and 13 existing Chromium navigation/appearance/sharing checks passed; layout detector and `git diff --check` passed. Impeccable shot could not locate a system browser; captures used the installed Playwright Chromium with intercepted saved API data instead. Evidence: ignored `data/detail-first-viewport/`. No backend/database, collection, service, deployment, commit or push changes.


## Light-theme prototypes rejected · November 29, 2026, Asia/Manila

User feedback prefers the original light theme. Removed the six-palette prototype entry, stylesheet, comparison controls, surface brief and review document, along with its build-specific detector exception. The main app was never switched to these palettes and retains the original adopted appearance. Historical screenshots/check output remain under ignored `data/light-theme-prototype/`; they are rejected exploration evidence, not an active preview. Do not reintroduce these alternatives without a new request.

## Event detail top spacing · November 29, 2026, Asia/Manila

Removed the event-reading appearance toolbar and its 120px scroll offset at the user's request. Event details inherit the selected light/dark palette; appearance access remains in the intro and source-page mastheads. Back to the board now starts at 36px on desktop / 20px on phones, with matching scroll margins for direct links and card selection. Updated the existing appearance tests and current design guidance.

Validation: TypeScript/Vite build and six focused Chromium checks passed, covering responsive main toggles, inherited dark reading, filters, Back focus/scroll, source navigation and direct event entry. Inspected saved-event desktop/phone captures; measured no horizontal overflow or visible detail toggle in light/dark captures under `data/event-detail-spacing/`. API responses were intercepted with saved data/fixtures; no backend/database, collection, service or deployment changes.

## Manual refresh after backend upgrades · November 29, 2026, Asia/Manila

At the user's request, started the installed normal `ctfinder-ph-collect.service` against the reverified running board database `data/search-motion/local-preview.sqlite3` and community-derived `data/local-preview-sources.json` (19 enabled / 21 disabled). Saved a read-only pre-run SQLite backup. Collection ran **6:11:14–6:15:04 PM PHT**, exited successfully, and used public discovery without individual reference seeds or benchmark replay.

The public board increased **47 → 48 events**, now **24 Upcoming / 24 Past**: **Digital Frontiers 2026** is newly public for December 10, with venue/ticket uncertainty retained. **AICD Philippines** was also discovered and stored internally; its January 5 application cutoff remains separate from the unresolved February event day, so it is not public. Existing records now show **AIVF free / approval required**, **WRITEATHON paid / December 7 booking cutoff**, and **Copilot signup open**. Operational counts: **72 → 74 events**, 75 → 77 announcements, 169 → 206 revisions, 17 → 18 runs; no event rows deleted.

**Nova's Launchpad was not discovered or stored in this run:** no target URL appears anywhere in the run report. Collection began after its confirmed 6 PM end. This is not a recorded parser rejection, and the report cannot establish why the public sources omitted it. The earlier isolated regression remains the evidence for its calendar-ID fix; no benchmark row was copied into the board. The normal admission window also does not backfill newly found ended events. Coverage remains partial: **16 ok / three partial / 21 disabled** source outcomes, with Meetup and ICT Davao redirect failures plus bounded Luma results/page budget.

**Verification:** API5002 and frontend5173 proxy agree on all public records; SQLite integrity/foreign keys pass; **65 protected-path hashes unchanged**, including backend/configuration, frozen benchmarks, installed units and absent main database. Listings freshness is **6:15:03 PM PHT**, reflecting retained successful verification rather than complete coverage. Daily **06:00 PHT** timer unchanged, next November 30. No runtime code change, API restart, deployment, commit/push or additional suite/build claim for this collection task. Before/after snapshots, API responses, report, source profile, service/timer state and checks: `data/manual-refresh-upgraded-2026-11-29/` (`verification.json`). Reload the site to read the refreshed saved board. **Handoff updated.**

## Board source invitation removed · November 29, 2026, Asia/Manila

Removed the user-selected **Where these events come from** section, its paragraph/button and unused CSS from the main directory. **Sources & method** remains in the intro masthead with the same reading page. Direct source visits now return to that link at scroll zero; in-session Back/Escape/history still preserve filters, focus and scroll. Updated existing browser selectors and current design/navigation guidance.

Validation: TypeScript/Vite build passed; focused source-sharing/contact Chromium checks passed (22 passed, one disabled-inbox variant skipped under the normal configured inbox). Inspected desktop and phone directory-bottom captures; screenshots/build are under ignored `data/remove-source-section/`. Browser requests used fixture events/source credits on existing Vite 5173. No backend/database, collection, service, deployment, commit or push changes.

## Luma calendar-ID verification fix · November 29, 2026, Asia/Manila

The requested Nova’s Launchpad benchmark found **1/1 discovered but 0/1 verified/listed before**, then **1/1 discovered, verified and publicly listed after**. Existing Manila Tech/native search already fetched the event. Its slugless organizer links `/calendar/cal-…`; the verifier skipped that link, and the fetched calendar’s unwrapped metadata was unsupported. Added exact visible-ID link matching and strict public calendar route/query/metadata identity support in `backend/opportunity_pages.py`, `backend/luma.py` and `backend/luma_discovery.py`. No source/query/event seed or monitor admission changed; profile remains **19 enabled / 21 disabled**. Keep unknown/blocked/mismatched responses distinct from empty results and preserve candidate-only publisher handling.

The event published **1–6 PM PHT** in Makati with registration closed. The fixed normal collector fetched it at **5:59:52 PM PHT**, before the end; final API evaluation at **6:02:53 PM PHT** correctly shows Past. This is a known-reference regression, not a blind coverage claim. Fresh profile + one Luma continuation before/after; all original benchmark artifacts remain frozen.

**Validation:** 126 targeted and **1,204 full backend tests passed**; isolated API, integrity/foreign keys, input equality, protection hashes and `git diff --check` passed. Restarted only the verified local API5002 (observed PID **28897**, reverify), same working DB/profile and 5173 proxy, 47 saved public events. Operational tables unchanged; pre-restart backup retained. **No working-board collection or insertion:** target exists only in benchmark data; next scheduled collection uses the fix, with now-ended-event coverage dependent on public directory contents. Timer remains daily 06:00 PHT; no service edit, deployment, commit/push or frontend check. Protected main DB remains absent. [Report](docs/benchmark-luma-nj609xeu-2026-11-29.md), [results](docs/benchmark-luma-nj609xeu-2026-11-29-results.json); ignored evidence: `data/benchmark-nj609xeu-2026-11-29/`. **Handoff updated.**

## Backend discovery upgrade · November 29, 2026, Asia/Manila

Implemented the requested upgrade: labelled primary-page extraction, recurring publisher/country traversal, Luma payment/free/booking handling and Meetup’s zero-capacity/event-sidebar Attend action. Final independent collection finds/stores **5/6 references**, with **4/6 public (4/5 within-window)**. AIVF is free with approval; WRITEATHON is paid with a December 7 date-only booking cutoff; Copilot signup is open. Digital Frontiers is newly public with December 10 date-only schedule and venue/ticket review notes. AICD is internal with its January 5 application cutoff and unresolved February competition day. **Evolve remains unsupported by demonstrated automatic discovery and its online build’s year is unconfirmed**; no individual reference URL is seeded.

Current community profile: **19 enabled / 21 disabled**, adding ICT Davao and scoped AICD as provisional monitors, manual contribution review due **December 29** (no auto-expiry). Both strict unflagged qualification metrics remain `not_established`; retain their actual evidence. Free web search remains disabled after a cooldown-respecting retry produced no accepted additions. Final full run + one native Luma continuation: **5:46:39 PM–5:50:27 PM PHT**, 276 checks, normal API 23 Upcoming from 27 stored events. Earlier benchmark artifacts/scores remain frozen; this is a known-reference regression, not blind evaluation.

**Validation:** 1,189 backend tests passed; normal isolated API/integrity/foreign keys, 62 protected hashes and `git diff --check` passed. Restarted only local API5002 with the verified working database/profile (observed PID **27374**; reverify before use), 5173 proxy agrees on 47 saved public events. Operational event/history/discovery/run tables are unchanged; startup reconciled source metadata. No working-board collection, frontend/browser run, installed-unit/schedule change, deployment, commit or push. Next existing collection **November 30 at 06:00 PHT** will use the upgrade; saved facts are not yet refreshed. Protected main DB remains absent. [Report](docs/backend-upgrade-2026-11-29.md), [results](docs/backend-upgrade-2026-11-29-results.json), [source admission](docs/backend-upgrade-source-admission-2026-11-29.json); ignored evidence and pre-restart backup: `data/backend-upgrade-2026-11-29/`. **Handoff updated.**

## Six-event discovery benchmark · November 29, 2026, Asia/Manila

The user's six supplied references score **3/6 independently discovered, accepted and listed** in a fresh isolated run of the unchanged Philippine community profile. **AIVF Manila Intellectual Salon, From Copilot to Coding Agent and WRITEATHON Season 2** passed through the existing Luma/Meetup directories; generic Luma searches also found both Luma events. The same three were already in the saved board. **Digital Frontiers, Evolve and AICD** had no matching discovery trace or response content. All reference inputs stayed outside runtime discovery. The predeclared full run plus one Luma continuation ran **5:04:00–5:07:13 PM PHT**.

Of five references with starts inside the current 45-day window, **3/5 are listed**. AICD's **January 5 application cutoff is not an event start**: its country demo is between February 8–21, outside this window, with the exact Philippine day unresolved. Its absence is not proof of correct date parsing because its page is unsupported. Direct reference checks found readable official HTML for Digital Frontiers, Evolve and AICD, but neither default nor existing external-page verification accepted them. Digital Frontiers' ticket page loaded this time and advertises ₱1,800; no checkout or backend signup verification occurred.

Field gaps: WRITEATHON retains paid fees and the December 7 booking cutoff in its description, but structured price remains unknown and deadline null. Its Luma free-ticket metadata conflicts with manual payment requirements, so a blanket free-flag fallback would mislabel the workshop. AIVF's explicit free metadata is also currently omitted. Copilot's schedule/hybrid format match, while structured signup remains unknown despite the page's Attend action. No runtime fix or source admission was made.

**Validation:** 149 targeted tests passed; normal API HTTP 200 on isolated copies; both databases passed integrity/foreign keys; 58 protected-path hashes unchanged. The fresh API has **22 Upcoming events** (25 stored rows / 26 announcements). The saved-board copy has **47 public events, 24 Upcoming / 23 Past** at evaluation, retaining 72 rows / 75 announcements / 169 revisions. Profile: **17 enabled / 21 disabled**; first-run outcomes 15 ok / two partial, with bounded Luma coverage and an unrelated Meetup HTTP 308. All eight native queries succeeded. No live-board refresh, frontend/full-suite run, service/schedule change, deployment, commit or push. Earlier benchmarks remain frozen. [Report](docs/benchmark-six-events-2026-11-29.md), [results](docs/benchmark-six-events-2026-11-29-results.json); ignored evidence: `data/benchmark-six-events-2026-11-29/`. **Handoff updated.**

## Manual board refresh completed · November 29, 2026, Asia/Manila

At the user's request, manually started the installed **`ctfinder-ph-collect.service`**, using its verified CommunIT checkout, current Philippine community profile and active board database **`data/search-motion/local-preview.sqlite3`**. The API was reverified at PID **18831** on 5002; Vite remains 5173 → 5002. A read-only SQLite backup was saved before collection. The job ran **4:48:07–4:51:09 PM PHT**, exited successfully with status 0, and retained the next daily timer run at **November 30, 06:00 PHT**.

The public API and frontend proxy now return **47 events: 27 Upcoming / 20 Past**, versus 43 (23/20) before. **Hour of AI: ConnectHER Bridging Generations** is present under Upcoming with saved ID `4ea971305436488a4a025c04`, discovered normally through Luma. Its existing 4:30 PM Luma end and unknown price remain; this refresh did not fix the earlier benchmark's field gaps or ingest DEVCON+ directly. Stored rows increased **69 → 72 events**, 72 → 75 announcements and 128 → 169 revisions; no event rows were removed. Freshness reflects retained successful verification at **4:51:08 PM PHT**, not a guarantee that all sources refreshed completely.

The effective current profile returned **15 ok / two partial / 21 disabled routes** (17 enabled), preserving the adopted Philippine scope. Meetup was partial due to a detail redirect failure and timeout; Luma search returned a bounded result slice, with 57 public-page checks and no deferred pages. No disabled sources were enabled and no reference seed or benchmark replay was used.

**Verification:** normal API and frontend proxy HTTP 200 with matching records; SQLite integrity/foreign keys passed; 60 protected-path hashes unchanged, including runtime code/configuration, earlier benchmarks, original snapshot, installed collection units and the absent main database. No runtime code change, API/Vite restart, deployment, commit or push; no unrelated test-suite claim. Reload the site to receive the updated saved listings. Report: `data/last-community-collection.json`; preserved backup, run report, resolved profile, before/after API, service/timer results and checks: `data/manual-refresh-2026-11-29/`. **Handoff updated.**

## Intro logo home link · November 29, 2026, Asia/Manila

Changed the main intro's CommunIT link from `#intro-title` to `/`. Activating the logo now opens the top of the home page with the masthead visible, instead of aligning the headline to the viewport and hiding the logo. Existing Back to intro and source-page navigation remain unchanged.

Verification: TypeScript/Vite build passed using `.tools/node`; Chromium pointer and keyboard activation passed at 1366×500 and 390×844, including recovery from the old `#intro-title` URL. Both screenshots were visually inspected. Checks served the isolated build with mocked empty event data; no backend/database, collection, service or deployment changes. Evidence: ignored `data/logo-home-fix/` (build, browser script and screenshots).

## Philippine community scope adopted · November 29, 2026, Asia/Manila

At the user's request, removed international events and their broad discovery sources from the active community board. `sources.community.json` now has inherited `listing_scope: philippines`, **17 enabled / 21 disabled routes**. Devpost, Conf42, Global Hack Week and Agora are disabled; the mixed Luma route now starts at Manila and omits Cerebras. Native Luma and disabled web search contain only Philippine regional/nationwide groups (four queries each). The next existing daily collection reads this profile; no service or schedule edit or live collection was needed.

The shared scope predicate excludes saved `geography: international_online` in the community API and event-preview metadata, primary-page admission and collector ingestion. Legacy CTF records without geography retain their existing admission rules; no publisher/calendar name is used to invent Philippine geography. Existing Luma `Asia/Manila` online grouping and eligibility/venue review notes remain. A scope stamp on source reports prevents old worldwide deferred hints from resuming, while subsequent Philippine-scope reports can resume normally. Default `sources.json` and source-index configuration remain unchanged.

The main frontend sanitizes both live responses and existing v2 session caches before counts, cards, showcase and permalink selection. It recomputes freshness from retained events after removal. Excluded links show the existing unavailable state after a successful refresh; a failed refresh retains the existing could-not-open/Retry state without exposing the excluded event or selecting another card. Sources & method now describes the narrower coverage; six enabled credits remain, including the Philippine community calendars and Luma/Meetup platforms.

**Running board:** reverified **5173 → 5002** and the explicit working database `data/search-motion/local-preview.sqlite3` / configuration `data/local-preview-sources.json`. Backed up that database read-only before work, restarted only the API (new observed PID **18831**; reverify before use), and verified **57 → 43 public events**: 14 international records excluded, 23 Upcoming / 20 Past at the check. The retained PH online events include Tutorials Dojo's webinar, HTB Meetup #11 and Agile Philippines. Algothon remains internally classified international and is excluded; its local GDG USTP monitor is retained without rewriting its saved evidence. All 69 event rows, 72 announcements, 128 revisions and discovery relationships remain unchanged. Integrity/foreign keys pass. Both sampled excluded production-style event preview links return 404. The protected main database remains absent and untouched.

**Verification:** full backend suite **1,156 passed**, TypeScript/Vite build passed. **53 distinct Chromium checks passed across the runs** (47 existing regression checks and six final scope checks). Browser checks cover live/cache filtering, freshness, counts, successful/failed permalink refresh, PH online notes, chronological ordering, retained review facts, responsive badges, filters/Back, retention and source-page navigation. The first browser assertions incorrectly required the successful-load unavailable wording on failed refresh and assumed the shared `paper-title` ID did not exist on the unavailable heading; corrected only those test assumptions. The final six scope checks passed; the 47 other regression checks had passed in the initial run. Actual 1440/390px board/source captures show the narrowed content without overflow; source mobile and both board captures were visually inspected. Protected default/local-config hashes and `git diff --check` pass.

Evidence: ignored `data/ph-only-2026-11-29/` contains the pre-change snapshot/files, API responses, source credits, exact removed/retained names, build/backend/browser logs, screenshots and task-scoped diff. Updated AGENTS, PRODUCT, DESIGN/full guide/sidecar, Explore brief, RUN_LOCAL and source-index guidance; earlier checkpoints and frozen reports remain historical. No collection, deployment, commit or push. Existing timer remains active for **November 30, 06:00 PHT**. **Handoff updated.**

## Daily collector aligned with the current board · November 29, 2026, Asia/Manila

At the user's explicit request, updated the installed **`ctfinder-ph-collect.service` / `.timer`** from the older `ctfinder_ph` checkout to **CommunIT**, using the running API's verified **`data/search-motion/local-preview.sqlite3`** and **`data/local-preview-sources.json`** (inherits `sources.community.json`, 21 enabled/17 disabled). Explicit CLI arguments and environment select the same paths; no legacy `.env` or default main-database fallback is used. Daily **06:00 Asia/Manila**, persistent catch-up and the 15-minute timeout remain. The timer is enabled/active/waiting; next run **November 30, 06:00 PHT**. Report destination: `data/last-community-collection.json` after the first run. The current database is now scheduled working data; prior snapshots remain preserved.

Added `scripts/install-collection-timer.py` for reviewable staging and optional explicit installation. It validates the existing database read-only and source configuration, refuses the protected main path/a running collector, validates units, saves old collection units and restarts only the timer. Updated RUN_LOCAL and AGENTS. The initial staged-unit check caught invalid WorkingDirectory quoting before installation; the corrected units passed systemd validation. Effective loaded command/environment/profile, enabled/waiting state and CLI import/help were verified. **No collection was triggered**: the last-trigger timestamp stayed unchanged and the collection service remains inactive. API/Vite were not restarted; there is no frontend/backend runtime change, main-database access or full-suite claim.

Final checks confirmed API health and main frontend HTTP 200, matching API/service database and profile, five protected-path hashes unchanged (board, source configurations, old web unit and absent main database), and `git diff --check`. No live collection was run as a test. Future installer use retains persistent catch-up semantics and can trigger an overdue run when the timer activates.

Evidence: ignored `data/collection-timer-2026-11-29/`, including staged/installed units, previous-unit backups, read-only board backup and verification. Separate finding: the legacy `ctfinder-ph-web.service` is failing with EXEC status 203 against its old checkout; it is not the running API (verified PID 3940 on 5002) or Vite (3954 on 5173), and was not changed by this collector-only request. Reverify PIDs before acting. No deployment, commit or push. **Handoff updated.**

## DEVCON ConnectHER benchmark · November 29, 2026, Asia/Manila

The supplied DEVCON+ event **passes event-level discovery: 1/1 found, accepted and listed** in a fresh isolated benchmark. Unchanged generic Luma AI searches for Manila and Philippines independently found `https://luma.com/4ltg7f3a`; its exact title, full description and start match the reference. The exact DEVCON+ URL scores **0/1**. Saved preview absence is **0/1**; no benchmark input entered discovery. Run 1 completed at **4:24 PM PHT**, accepting the event. The predeclared native-search continuation ended at **4:25 PM**, rediscovered the link but deferred its detail within the existing page budget; prior acceptance remains. Normal API HTTP 200 contains **38 public events**, including the reference as Upcoming/PH/in-person/approval-required. These counts describe the isolated benchmark, not the running board.

Field limitations remain: both sources start **December 5 at 12:30 PM PHT**, but Luma ends at **4:30 PM** and DEVCON+ at **5:00 PM**. No authoritative end was chosen or cross-source merge performed. Luma itself supplies `ticket_info.is_free=true`, yet the collected price remains unknown with null ticket cents. The named Luma host is April Laude; DEVCON presents its Manila Chapter, and the shared description names SHE IS DEVCON/DEVCON KIDS plus the mothers/daughters audience. Those details remain in the description rather than the compact facts. No application fix was requested or implemented.

DEVCON's raw event/directory pages are JavaScript shells unsupported by the current verifier/traversal. Separate anonymous browser and robots-aware checks found a readable recurring public API at `https://api.devcon.plus/api/events?scope=upcoming&limit=100&offset=0`, with three rows including the reference, and its detail endpoint. This is **reference-assisted candidate evidence**, not a new runtime source or scored discovery. DEVCON remains unadmitted pending adapter support and normal source qualification.

**Verification:** 128 targeted backend tests passed; SQLite integrity/foreign keys and 55 protected-path hashes passed. Full unchanged profile: 21 enabled/17 disabled, with 17 ok/four partial first-run outcomes; all 12 native queries succeeded across two bounded runs. Read-only backup of the current documented preview has 69 events/72 announcements and no reference. Code/configuration, saved preview, prior benchmarks, main-database absence, services and schedules remain unchanged. No preview refresh, frontend/full-suite run, deployment, commit or push. [Report](docs/benchmark-devcon-connecther-2026-11-29.md), [results](docs/benchmark-devcon-connecther-2026-11-29-results.json); ignored scripts, captures, screenshots, databases and logs: `data/benchmark-devcon-connecther-2026-11-29/`. Known-reference result only; bounded coverage and field gaps remain explicit. **Handoff updated.**

## Interest menu and label motion corrected · November 29, 2026, Asia/Manila

The user reported that interest still lacked the same animation. The previous follow-up only verified the results fade; it did not establish continuity of the dropdown selection itself. Before captures show the panel disappearing instantly on selection and the trigger label swapping without motion. Corrected the main app's complete interest/attendance interaction via an opt-in `animateSelection` prop on shared BoardFilters: retain the last panel for a 140ms CSS opacity/discrete-display exit, use a 150ms opacity entrance, and fade the keyed selected label over 140ms. Filtering/focus change immediately. Closing panels are inert, aria-hidden and pointer-transparent; reopening supersedes closing with no timers. Reduced motion/forced colors close immediately, as do browsers lacking discrete-display transition support. Legacy callers retain their prior behavior. The shared 160ms results fade is unchanged.

**Verification:** TypeScript/Vite build and **21 Chromium checks passed** (11 filter/search, two actual panel-exit/label/reopen checks, eight responsive keyboard/dropdown regressions). New selection checks inspect the actual mid-exit opacity, inaccessible/inert closing panel, immediate matching/focus and rapid reopening—not just calls to the results animation. Native before/after captures cover 1440/320px light, 390px dark, and 320px reduced motion. The initial after-capture run missed dark because its setup failed to open the outer tray; a successful isolated dark recapture is retained. Updated DESIGN/full guide/sidecar and Explore brief. `git diff --check` passed. Main remains running at **5173 → 5002** with the same isolated preview; no restart, collection, backend/database, deployment, commit or push changes. Evidence: ignored `data/interest-motion/`.

Independent fresh motion review returned **ship** for the supplied light/dark/reduced-motion captures, with no material fixes. It confirmed panel/label continuity, immediate filtering, focus restoration and interruption-safe reopening. A pre-existing 2.5px desktop search shift with the long wrapped selection remains unchanged. Evidence supports headless Chromium continuity, not physical-device smoothness; review recorded in `data/interest-motion/README.md`.

## Same fade verified for all browse filters · November 29, 2026, Asia/Manila

The user requested the same search animation for interest, attendance and Upcoming/Past. Inspection and browser checks confirmed these were already included in ExploreBoard's shared filter key and 160ms result fade, so no duplicate animation or runtime change was needed. Added `frontend/e2e/filter-motion.spec.ts`: **four Chromium checks passed** at 1440/320px normal motion and 390px reduced-motion/forced-colors. Each verifies interest, attendance, Past click, Upcoming keyboard navigation, both filter resets and empty-result recovery; normal changes receive exactly one 160ms fade, while reduced motion/forced colors remain immediate. Focus, final opacity and horizontal fit pass. Existing search matching/animation and running main **5173 → 5002** remain intact. Evidence: ignored `data/filter-motion/tests.log`. `git diff --check` passed. No backend/database/collection/restart/deployment change.

## Search and Clear motion · November 29, 2026, Asia/Manila

Added focused motion in `frontend/src/explore-board.tsx`/`.css`: reserve the Clear action and active-count footprint while Filters is open, stabilize result/section count widths, and wrap the result label on narrow phones. The control/count fades use 140ms; a changed ordered result set from a browse input receives a single 160ms opacity arrival. Matching stays immediate, unchanged matches stay still, and rapid edits continue from current opacity without queued animations. No debounce, Enter requirement, library, list remount, snapshot, extra API, or controller/data changes. Reduced motion and forced colors update immediately; hidden tabs/reading cancel result motion. Clear returns focus to Search, or Filters when its tray is closed.

The first-input baseline moved desktop search 87px and shifted the 320px field down 54px. Final captured search geometry is stable at 1440/390/320px. Browser regression exposed the refresh slip intercepting Filters taps on phones during a pending request; the status layer now passes pointer events through, with its Retry/Dismiss buttons remaining interactive. Updated motion records in DESIGN, full guide, sidecar and Explore brief; no new runtime dependency or build variable.

**Verification:** TypeScript/Vite build passed into ignored `data/search-motion/build/`. All **31 distinct Chromium checks** passed across the post-restart runs: 19 Explore, five intro and seven search checks. These cover rapid typing, unchanged matches, interruption, Clear from populated/empty/closed-tray states, focus, refresh/Retry, Back, responsive geometry, reduced motion and forced colors. The combined process was terminated after 22 passes; the remaining 12-test intro/search run passed cleanly (three intro checks repeated). `git diff --check` passed. See `data/search-motion/README.md` for logs. Twelve native Chromium motion sequences cover search/Clear at 1440/390/320px light, 390px dark and desktop/320px reduced motion. All final samples settle at opacity 1 with zero result animations. Independent fresh visual/motion review returned **ship** for supplied captures. Initial capture limitations were corrected with timestamp-sorted frames and complete settling samples. No physical-device/normal Thorium smoothness guarantee. Impeccable's capture helper could not launch; installed Playwright/CDP supplied the reviewed evidence.

Useful scripts, before/after captures, native frames, reports, build/test logs and review: ignored `data/search-motion/`. Two early test failures are retained: initial geometry sampling raced the existing directory entrance; the phone pending-refresh test exposed the pointer interception fixed above. A timing-only test adjustment did not resolve that actual UI defect. The animation verification used an isolated temporary frontend with intercepted synthetic API responses. After the user reported a fixed laptop issue and explicitly requested restarting the site, restarted main **5173 → 5002** using a fresh saved copy at `data/search-motion/local-preview.sqlite3` (source: the previous isolated `data/event-retention-2026-11-28/preview.sqlite3`). Main database and original snapshot remain untouched; no collection, installed service, deployment, commit or push. Health and HTTP checks passed; both requested previews remain running. RUN_LOCAL records this restart.

## Search typing performance · November 29, 2026, Asia/Manila

The user reported brief pauses while typing search on an older laptop, then asked whether Enter-only search would be better. Kept the existing immediate local search behavior. `frontend/src/date-formats.ts` now reuses the fixed Intl formatters previously constructed repeatedly in `App.tsx` and `explore-board.tsx`. The shared selection callback is stable; Explore cards and unchanged day-group results skip redundant rendering, while refreshed event objects, ordering, artwork index and selected IDs still update. Search matching, dates, filters, markup and styling are unchanged. No debounce, Enter requirement, new API request or search endpoint was added.

**New verification:** TypeScript/Vite production build and **36 Chromium checks** passed: 34 existing Explore/intro/retention checks plus two new desktop/phone rapid-typing checks in `frontend/e2e/search-response.spec.ts`, including case/whitespace matching, an in-flight refresh updating the same saved event ID/date/organizer, focus, Back, Clear and no matches. `git diff --check` passed. The before/after desktop search screenshots are byte-identical.

**Measured evidence:** eight input samples per CPU setting, 24 synthetic future events, headless Chromium and reduced motion. Median synchronous input-update work in Vite development changed **573.5 → 96.1 ms** normally and **4583.2 → 313.5 ms** at 4× CPU slowdown. Per-keystroke Intl construction fell **1622 → 0**. The final production build measured **16.9 ms** normally and **56.1 ms** at 4×; there is no pre-change production measurement. These are diagnostic input-handler measurements on a shared machine, not INP or a physical-device guarantee. The measured prefix retains all 24 results; shrinking/remounting results is behavior-tested but not separately timed. An early capture-phase microtask measurement was invalid and is labeled separately. A formatter-only intermediate run and CPU profile motivated skipping unchanged React rendering.

Recommendation to the user: retain optimized live search for immediate discovery; Enter-only does less work between letters but adds a submission step and still benefits from these optimizations. Enter-only was discussed, not implemented or measured. Confirm the perceived pause in the user's normal Thorium session before claiming it is gone or diagnosing hardware. Evidence/scripts/build/logs: ignored `data/search-performance/README.md` and adjacent files.

Used temporary local frontend/production previews with intercepted synthetic API responses; no backend was started and no database or collection was accessed. Temporary previews were stopped after verification. No deployment, commit or push. Existing design tokens and startup instructions remain unchanged.

## Theme updates avoid event-board rerenders · November 28, 2026, Asia/Manila

The user still observed a showcase hitch and identified Thorium. In `frontend/src/appearance.tsx`, moved theme state/lifecycle into an internal provider around stable board children; only context-consuming appearance controls and the status announcement rerender on a theme-only update. This removes unnecessary synchronous rendering of the full event directory and keeps the retained intro/event/source controls synchronized. The existing 620ms reveal, fallback, palette and showcase implementation are unchanged. Updated the appearance implementation guide and extended the source/Back regression.

**Measured evidence:** a 24-event fixture with animation disabled to isolate synchronous update work improved median handler time from **440.8ms → 13.2ms** at normal CPU and **2901.5ms → 33.1ms** at 4× CPU slowdown (four switches each). These are diagnostic headless Chromium/Vite samples on a busy workstation; the build overlapped the start of the after-run. They are not presentation latency or physical-device frame-rate guarantees. Native reveals still showed rendering gaps; some pre-change throttled windows had no frame samples and cannot support a smoothness comparison. The color-fade fallback was also expensive, so it was not substituted for the current reveal.

Installed **Thorium 138.0.7204.303** completed an isolated headless light→dark→light smoke run; inspected its final light capture. Read-only process inspection found the existing Thorium renderers using `--disable-gpu-compositing` and the GPU process using SwiftShader WebGL. Software rendering may contribute, but its cause and the user's visible pause are not fully diagnosed. No browser profile/settings changes or hardware-fault claim. The prior continuity tests proved moving pixels during an established reveal, not absence of setup stalls or low-end-device smoothness.

**New verification:** TypeScript/Vite production build and all **23 appearance/showcase checks** passed. The subsequently extended source/Back synchronization check also passed (1/1), and `git diff --check` passed. Evidence and limitations: ignored `data/theme-performance/` (README, before/after samples, build/test logs and Thorium smoke). No backend, database, collector, service, deployment, commit or push change. Remaining gap: confirm the perceived hitch in the user's normal Thorium session and, if it persists, profile that session's rendering path; headless smoke and CPU throttling do not reproduce its GPU/settings.

## Showcase stays in motion during theme changes · November 28, 2026, Asia/Manila

The user reported the visible poster pause during the appearance reveal. Removed the `appearanceChanging` state and prop wiring from AppearanceBoard, SourceSharingBoard and IntroBoard. HeroShowcase is unchanged and keeps `paused={reading}`. During the existing 620ms native circular reveal, `appearance.css` puts `.intro-artwork` in the live `showcase-artwork` transition group above the root, hides its old snapshot and suppresses group crossfade/geometry animation. Posters keep moving continuously; captions remain in the root palette reveal. Existing reading/offscreen/hidden-tab pauses and static reduced-motion behavior remain.

Updated the current design/motion records, appearance and intro briefs, AGENTS, RUN_LOCAL and the adoption guide. No new design tokens or motion durations. The prior adoption verification below is historical and does not validate this correction. **New verification:** normal TypeScript/Vite build and all **23 appearance/showcase browser checks** passed. Four new regressions cover both directions at 1365×600 and 390×844: while only the palette reveal is held at 200ms, poster transforms and rendered pixels continue changing against the same background clip, including an Alpha-to-Beta caption handoff. Populated reduced-motion evidence has zero animations, stable transforms and identical post-switch/250ms images. Independent motion review returned **ship** for the supplied desktop/phone continuity pairs, both 1000×760 native reveal sequences and the populated reduced light-to-dark capture. The helper’s unloaded reduced capture is superseded for artwork checks by the deterministic fixture supplement; its CSS scrubbing alone cannot prove live JavaScript motion. No physical-device frame-rate, other-engine or full-suite claim. Design consistency validation, protected controller/showcase/Explore/intro-CSS/backend/source hashes and `git diff --check` passed. Evidence: ignored `data/showcase-theme-continuity/` and `.impeccable/review/showcase-theme-continuity/`, including `fresh-review.md`. No backend, data, collection, service, deployment, commit or push change.

## Light/dark appearance adopted on main · November 28, 2026, Asia/Manila

**Historical adoption checkpoint: its deliberate showcase pause and motion verdict are superseded by the continuity correction above. Other adoption behavior remains current.**

The user approved promoting the dark-mode prototype to main, with a subtler button and smooth animated change. `main.tsx` now mounts `AppearanceBoard` → SourceSharingBoard → the mounted IntroBoard, with canonical `appearance.tsx`/`.css`. The normal production build includes the navy palette, quiet transparent 44×44px sun/moon control and faithful original posters on light backing. The control has an 18px glyph, explicit accessible action name/title, visible focus and polite feedback. Phone source/time metadata stays stacked below the brand/control row; event reading retains its 120px scroll margin.

A fresh tab starts light even when the OS is dark. `communit:theme` persists the tab choice; `frontend/public/appearance-init.js` restores it before the app module in the main HTML and all three Vite aliases. `/prototypes/dark-mode.html` aliases main and its separate TSX/CSS are removed. A 620ms native circular reveal grows from the pressed button to the farthest viewport corner, with a small glyph fade/turn. It pauses the showcase during snapshots and resumes the same phase. Older browsers use a 420ms color fade; rapid toggles honor the final input. Reduced motion, forced colors and hidden tabs switch immediately. Filters, selection, scrolling, history and the data path stay shared.

Updated AGENTS, RUN_LOCAL, the appearance adoption record, compact/full DESIGN, schema-version-2 sidecar and relevant surface briefs. Existing light tokens, unrelated design rules and historical prototype evidence are retained.

**New verification:** normal TypeScript/Vite build passed with 63 modules. **16 distinct appearance checks passed** across the initial 15/16 run and corrected 1/1 fallback-test rerun; its initial timing assertion raced the 500ms transition-marker cleanup and required no implementation change. Four motion checks passed again on the latest source. **32 existing intro/source/share regressions** and **three showcase checks** passed. Five static states at each of **1440/390/320px** have no console errors or horizontal overflow; native captures cover both 620ms reveal directions. Built assets passed a smoke check on isolated Flask **5002**, covering bootstrap, fresh light with dark OS preference, toggling, theme metadata/storage, dark reload and Sources/Back continuity without page/console errors. Protected controller/showcase/Explore/intro CSS/contact/Vite/backend/source paths match the baseline. Both design frontmatters match, existing tokens/rules/examples are preserved, sidecar metadata/references validate and `git diff --check` passed. The populated reduced-motion recapture has zero animations/findings and identical post-switch frames. Independent visual/motion review returned **ship** for supplied 1000×760 motion evidence and 1440/390/320px static states; no material fixes remain. The first reduced capture was incomplete and is superseded by `reduced-settled`. No physical-device performance, screen-reader audio, other-browser engine or backend/full-suite checks. Earlier prototype passes below are historical, not checks of this adoption.

Evidence: ignored `data/dark-mode-adoption/`, `.impeccable/review/appearance-motion/` and `.impeccable/review/appearance-adoption/`. Reused the verified **5173 → 5002** isolated preview without restarts, collection, database preparation or backend edits. No external deployment, commit or push; the external site has not been published by this task.

## Dark-mode prototype, not adopted · November 28, 2026, Asia/Manila

**Historical checkpoint, superseded by the main-app appearance adoption above.**

Added the user-requested appearance preview at **http://127.0.0.1:5173/prototypes/dark-mode.html**. It follows **“Start light; switch with the button”**: a 44px labeled moon/sun button at the top right of the intro, event reading and Sources & method switches the scoped palette; `communit:prototype:theme` remembers the choice for tab reloads. Dark navy surfaces, light text, blue accents and dark mint/blue planes preserve the existing composition; light mats preserve transparent artwork. New preview TSX/CSS/HTML and browser checks reuse the shared app. `intro-board.tsx` and `source-sharing.tsx` gain optional appearance slots only. Main `/`, the normal production entry, shared controller, canonical CSS and DESIGN/sidecar remain unchanged; the default build excludes the prototype. [Scope and evidence](docs/dark-mode-prototype.md).

**New verification:** nine focused Chromium checks and 23 existing intro/source regressions passed; TypeScript/Vite build into `data/dark-mode-prototype/build/`, production asset isolation, protected hashes and `git diff --check` passed. Inspected populated 1440/390/320px captures with no page errors/overflow; 18 sampled text contrasts had a minimum **6.16:1**. Corrected one test's empty-state wording expectation; visual findings for transparent posters and the initial reading toolbar position were fixed within prototype styling. Impeccable's hook had no deterministic findings; the existing DESIGN/sidecar freshness advisory was preserved. Independent finish review returned **ship as an isolated, unadopted prototype**, with no material visual fixes or recaptures required; see `data/dark-mode-prototype/finish-review.md`. Evidence: ignored `data/dark-mode-prototype/` and `.impeccable/review/dark-mode-prototype/`. No physical-device, screen-reader audio or backend/full-suite checks.

Reused verified **5173 → 5002** with `data/event-retention-2026-11-28/preview.sqlite3` and manual collection disabled. No restart, database preparation, collection, backend edit, external deployment, commit or push. This is an unadopted prototype; production adoption requires a separate user request.

## Masthead order swapped · November 28, 2026, Asia/Manila

Swapped the two intro-masthead items in `frontend/src/intro-board.tsx`: **Sources & method** now precedes **Philippines · PHT** on desktop and sits above it on phones. DOM and visual order agree; existing styling and navigation remain intact. Updated the current AGENTS, RUN_LOCAL, design and source-page guidance to match.

**New verification:** TypeScript/Vite build passed into ignored `data/masthead-order/build/`; all **four existing Chromium masthead checks** passed, including 1440/390/320px targets and Back/Escape/history focus/scroll restoration. Initial browser launch was blocked by the sandbox; the permitted rerun passed. Layout captures at those widths confirm the order. Impeccable's screenshot helper could not find Chromium, so captures used the installed Playwright browser with mocked event data. `git diff --check` passed. No backend/full-suite or physical-device checks. Reused existing Vite 5173 after confirming the port; no server restart, collection, database change, deployment, commit or push. Evidence: ignored `data/masthead-order/`.

## Search examples in the placeholder · November 28, 2026, Asia/Manila

Implemented the user-selected **option 1 only**: the search placeholder is now **“Try hackathon, seminar or workshop”** in main Explore and the shared legacy search (`frontend/src/explore-board.tsx`, `App.tsx`). The accessible label remains **Search events**. Matching, filters, ranking, retention and data are unchanged; no helper text, suggestion controls or plural normalization was added.

**New verification:** TypeScript/Vite production build and `git diff --check` passed. Chromium checks using a saved public fixture covered **1440/1200/390/320px**, the three example searches, Clear filters, accessible naming and forced-colors focus, with no overflow/page errors. Inspected desktop and 320px captures: the complete placeholder fits. A scratch measurement initially double-subtracted input padding; corrected to use the border-box rectangle without changing application layout. Independent read-only review confirmed the two runtime changes are placeholder-only. Backend/config/database baseline paths match; concurrent intro and source-page edits are preserved. A supplemental browser run lost the open search control during concurrent frontend changes; its failure is retained separately from the successful initial interaction checks and final layout-only measurements. Updated AGENTS, matching sidecar example, full design guide and Explore surface brief; RUN_LOCAL is unchanged because startup is unchanged. Evidence: ignored `data/search-placeholder-2026-11-28/`.

Reused the existing local preview without a restart, backend request, collection or database change. No external deployment, commit or push. Backend/full frontend suites, physical devices and screen-reader audio were not rerun for this copy-only change. **Handoff updated.**

## Seven-day retention; dated listings only · November 28, 2026, Asia/Manila

The user removed public **Needs confirmation** and **Archive**. Main now has **Upcoming** and **Past**, and normal API/cache/counts/search/permalinks require the event’s own resolved start or competition date; deadlines and parent schedules cannot qualify it. Venue/eligibility review notes remain on eligible dated listings. Undated/conflicting schedules stay internal; their public links show unavailable. The older four-section and public lead-archive descriptions below are historical and superseded.

**Retention:** delete operational events and attached announcements, revisions, discovery links and publisher relationships seven days after a confirmed end instant. A date-only end retains its full Manila day plus seven full following days. The user's explicit missing-end choice uses the **start’s Manila calendar day as the last day**, expiring at midnight on day + 8 (November 1 → November 9, 00:00 PHT). Malformed/reversed/conflicting ends and postponed schedules do not authorize guessed deletion. Tiny opaque identity/platform hashes remain to prevent reimport; source/publisher records remain. Cleanup is transactional, rechecks duplicates/reschedules under a write lock, and serializes retirement checks with ingestion.

`backend/event_retention.py`, `db.py`, `collect.py`, `public_directory.py` and `app.py` implement this through existing collection/API paths. Cleanup runs at API startup, public listing/permalink requests and before/after collection: **the next maintenance trigger after expiry**, not an independently installed timer. Cloud deployment still needs scheduled maintenance for idle-time deletion. Historical snapshots, frozen benchmark artifacts and collection run reports are preserved; undated internal leads may remain indefinitely. SQLite reuses freed pages, so this is not a guarantee of smaller files or bounded total storage. Earlier cloud-readiness gaps remain.

`frontend/src/App.tsx` and `explore-board.tsx` remove the extra tabs and sanitize responses/caches. Cache **`communit:board:v2`** replaces v1; active pages also drop expired entries on a timer/focus/visibility return. An expired selected event becomes unavailable without substituting another card. Native filters, detail/Back, sharing, source/contact and evidence behavior are retained.

**Applied local preview:** read-only SQLite backup from preserved `data/public-source-catalogue/preview.sqlite3` into **`data/event-retention-2026-11-28/preview.sqlite3`**. It removed **one event, one announcement, two revisions and one discovery row**: 70 → 69 stored event rows; 67 projected records → **44 Upcoming / 13 Past / 10 internal hidden**. Retained rows are byte-for-byte unchanged, integrity/foreign keys pass, and the expired permalink returns 404. Main **5173 → 5002** now uses this cleaned copy; verified old API PID 74732 was stopped and new preview PID **105585** started with manual collection disabled. Reverify PID/environment before stopping. The 5001 API, original snapshots, main-database absence, installed services and schedules remain untouched.

**New verification:** **1,150 backend tests passed** in the final full run, including cutoff precision, UTC→Manila fallback, rollback, two-connection ingestion/retirement, duplicates/future reschedules and suppression. **68 distinct Chromium checks passed** across retention, permalinks, Explore, intro, source navigation and directory polish (51 passes initially, then 26 in the corrected affected-suite run; nine overlap). Initial new browser fixture errors omitted a timezone and incorrectly expected the unavailable heading to disappear; corrected fixtures passed without a production-code workaround. TypeScript/Vite production build and `git diff --check` passed. Populated 1440/390/320px checks confirmed 57 public records, two tabs, no overflow/page errors and retained Back focus; desktop and phone captures were inspected. Twelve protected snapshot/config/benchmark paths matched the baseline. The independent reviewer found no definite conceptual blocker, explicitly without code/tool access.

Updated AGENTS, RUN_LOCAL, PRODUCT, compact/full DESIGN, sidecar navigation and affected surface briefs. Preserved concurrent source/contact changes. No new design suppressions: existing exact-file external-capture exceptions remain; the earlier unsuppressed external advisories are unchanged. Evidence, task diff, logs, captures, copy/protection reports and process records: ignored `data/event-retention-2026-11-28/`. Limits: Chromium/emulated sizes only; no full historical frontend-suite migration, physical-device/screen-reader check, live collection or external deployment. No commit or push. **Handoff updated.**

## Contact link in the source-page row · November 28, 2026, Asia/Manila

Added the shared **Contact us** link immediately after **Coverage & limits** in the Sources & method link row (`frontend/src/source-sharing.tsx`). It uses **communit.philippines@gmail.com**, the existing contact override/visibility rules and the row's 44px wrapping link style; existing footer contacts remain. The section-jump handler leaves this email link's native behavior intact.

**New verification:** normal TypeScript/Vite production build and two existing contact browser checks passed, including desktop/phone layout, keyboard and forced colors. Inspected populated **1440×1000** and **320×844** captures; the added link fits and wraps naturally on phones. Read-only independent inspection found no email-link interception concern. No email delivery, backend/full-suite or physical-device check was performed. Reused main **5173 → 5002**, without a service restart, collection or database work. Updated AGENTS, source guide, surface brief and matching design prose/sidecar; tokens unchanged. `git diff --check` passed. Evidence: ignored `data/contact-row/`. No external deployment, commit or push. **Handoff updated.**

## Sources in the masthead; public contact enabled · November 28, 2026, Asia/Manila

Main **http://127.0.0.1:5173/** and the normal production build now include a quiet **Sources & method** link beside **Philippines · PHT**, with the existing board-footer invitation retained. The 44px masthead link stacks beneath PHT on phones. Both entries use the same source page and lazy catalogue request; Back, Escape and browser history restore the actual opening link and original scroll, including zero. Direct source visits/reloads retain the footer fallback. Changes are in `intro-board.tsx/.css` and `source-sharing.tsx`.

**Contact is enabled with the user-approved public inbox `communit.philippines@gmail.com`.** `frontend/src/contact.tsx/.css` supplies **Report a correction** after organizer/Share actions in each event detail and **Contact us** in the board/detail/source-page footers. The address is the project default for normal Vite and production builds, so activation does not depend on a local ignored environment file. Optional build-time `VITE_CONTACT_EMAIL` overrides it; an explicitly blank or invalid override hides the actions. Correction drafts include the saved event title, its same-site event permalink, and prompts for changed details, venue, signup or removal and optional supporting information. These are ordinary email drafts, with no sending service or automatic removal. RUN_LOCAL documents the default, overrides and test configuration. The contact browser suite now expects the approved default unless `CONTACT_TEST_EMAIL` explicitly supplies a custom or disabled inbox.

**Initial implementation verification:** TypeScript/Vite production build passed; isolated Flask **5002** serves matching compiled assets. **46 Chromium checks passed** across source/intro navigation, contact, sharing and event permalinks: 23 main navigation checks, 22 with an explicitly reserved test inbox, and the separate absent-inbox check. One configuration-dependent test was intentionally skipped in the enabled run and passed separately without configuration. Coverage includes 1440/390/320px layout, 44px targets, keyboard/forced colors, special-character event IDs/titles, selected-event changes, direct Past/unavailable links, filters and Back/Forward restoration. Inspected populated desktop/narrow main captures and desktop/mobile event-detail captures. Independent finish review returned **ship for Sources and conditional contact implementation** before the user supplied the inbox; activation verification is recorded below. Actual email-client delivery, physical devices, screen-reader audio and the unrelated backend/full suite were not tested.

**Inbox activation verification:** a new normal TypeScript/Vite build into `frontend/dist` passed with no environment override. **Four contact browser checks passed on main 5173**, covering all footer locations, selected-event and Past/unavailable context, encoding, 1440/390/320px layout, keyboard and forced colors. The explicitly disabled configuration case was intentionally skipped in this enabled run. **Two additional checks passed against the production assets served by isolated Flask 5002**, verifying the approved recipient and prefilled event details. Read-only independent activation review found no blocker. No email was sent and email-client delivery was not tested. Evidence: ignored `data/contact-activation/`. Updated test defaults and activation documentation; matching design token frontmatter and sidecar JSON validation passed.

Reused the verified **5173 → 5002** isolated preview with `data/public-source-catalogue/preview.sqlite3`; main processes were not restarted, including for activation. The temporary contact test Vite on **5180**, using only `corrections@example.test`, was stopped after the initial checks. The initial implementation's **44 protected backend/configuration/showcase/database paths** matched its baseline. This activation changed only frontend contact/test configuration and documentation; no collection, database write, external deployment, commit or push. Updated AGENTS, RUN_LOCAL, source guide, compact/full DESIGN, matching sidecar narrative and surface briefs; tokens unchanged. `git diff --check` passed. Initial logs, captures, protection and production-smoke results: ignored `data/sources-contact/` and `.impeccable/review/sources-contact/`. **Handoff updated; the contact destination dependency is resolved.**

## Directory updates removed · November 28, 2026, Asia/Manila

Removed the screenshot's entire **Directory updates** section, including its explanatory copy and **Refresh saved listings** button, from `frontend/src/explore-board.tsx`; deleted its desktop/mobile rules in `explore-board.css`. The directory now continues into the existing Sources & method invitation. Page reload still checks saved listings, and the existing loading/error Retry controls, cache, footer freshness and shared controller remain intact. AGENTS and RUN_LOCAL now reflect the removal.

**New verification:** TypeScript/Vite build passed into `data/remove-directory-updates/build/`. Populated Chromium checks at **1440/390/320px** confirmed the removed heading/button, no horizontal overflow or page errors, and the retained source/footer content; inspected desktop and phone captures. All **32 existing Chromium regressions** passed (19 Explore, 13 source-sharing), including navigation, scroll/focus restoration, loading failures and Retry. `git diff --check` passed. Evidence: ignored `data/remove-directory-updates/`. The Impeccable screenshot helper could not locate Chromium, so captures used the project's installed Playwright browser. Reused the verified **5173 → 5002** preview with `data/public-source-catalogue/preview.sqlite3` and manual collection disabled; no process restart or database/collector work. Limits: Chromium/emulated sizes only; no backend/full-suite rerun. No external deployment, commit or push. **Handoff updated.**

## Event-finding opening adopted; Impeccable repaired · November 28, 2026, Asia/Manila

The user requested applying the approved opening to live code and fixing Impeccable doctor findings. Main **http://127.0.0.1:5173/** and the normal production build now lead with **“Find tech events.”** in large cobalt type and **“Meet your community.”** beneath in smaller navy type, followed by explicit Philippines/online scope and **“Scroll to browse events.”** The composition matches the approved prototype. Promoted copy/styles into `frontend/src/intro-board.tsx`/`.css`; removed duplicate prototype TSX/CSS/bootstrap files. `/prototypes/event-finder.html` is now a Vite alias to main. SourceSharingBoard, Sources & method, shared directory/controller, artwork motion and event reading remain intact. [Adoption record](docs/event-finder-prototype.md).

**Doctor repairs:** user confirmed `buildPath: "code"`; all other config settings and suppressions are preserved. Merged the adopted hierarchy into DESIGN, sidecar and surface briefs and corrected the old PRODUCT tagline. Compacted DESIGN.md to a **6,624-byte token/map guide**, retaining the full merged guide in `.impeccable/design-full.md`; frontmatter is byte-identical between them. Revalidated the sidecar after compaction. Final `impeccable doctor --json` has **zero findings**, with the rule registry available.

**New verification:** normal TypeScript/Vite build into `frontend/dist` passed; the existing isolated Flask app on **5002** serves the newly built assets. Main intro/showcase/source suite initially passed **20 of 21** checks; the remaining reduced-motion check referenced the removed old headline wrapper. Updated that selector, then its targeted rerun passed: **21 passing checks across the two runs**. Additional main-page checks passed at **1440/1350/1024/390/320px**, including native scroll, filters, event reading, Escape/Back focus and scroll restoration, forced colors and 200% zoom. Inspected populated **1350×605, 390×844 and 320×568** captures against the approved prototype. Independent finish review returned **ship**. `git diff --check` and main/controller/showcase/source-page/API/config/saved-database protection checks passed. Final auditing found concurrent edits to `explore-board.tsx`/`.css` after the build and populated captures; this task did not make or revert them. The build/capture evidence applies to the adoption state before those independent directory edits.

Evidence: ignored `data/event-finder-adoption/` (doctor, build/test logs, responsive checks, production smoke, protection records and review) and `.impeccable/review/event-finder-adoption/`. Updated AGENTS, RUN_LOCAL, design/product records and intro/adoption documentation. Limits: Chromium/emulated widths only; no physical-device, screen-reader audio or unrelated backend/full-suite rerun. Reused existing **5173 → 5002** processes and isolated saved data, without restart, collection or database writes. No installed-service/schedule change, external deployment, commit or push. **Handoff updated.**

## Clearer event-finding opening prototype · November 28, 2026, Asia/Manila

Historical prototype checkpoint; the main-app adoption above supersedes its isolation and pending-adoption statements.

User feedback found the opening unclear as an event listing site. The user selected **“Find tech events. Meet your community.”** A separate prototype at **http://127.0.0.1:5173/prototypes/event-finder.html** gives the finding task the largest cobalt type, keeps the community line secondary, names Philippines/online coverage and says **“Scroll to browse events.”** The existing mint/blue planes, real-artwork showcase, native scrolling and shared directory remain. This is **not adopted on main**. [Scope, implementation and checks](docs/event-finder-prototype.md).

Added a separate HTML/React entry and scoped `event-finder-prototype.tsx`/`.css`, using `IntroBoard`'s existing opening slot and the normal `App` controller. The prototype does not add the source-sharing footer/page. Current main `SourceSharingBoard`, shared source/design/config paths and default production composition were preserved by hash checks; production assets exclude the prototype. Reused running Vite **5173**, verified to proxy to isolated API **5002** (`data/public-source-catalogue/preview.sqlite3`, manual collection disabled). No server restart, database preparation, collection or backend write was performed.

**New verification:** TypeScript/Vite build and **five existing main-intro Chromium tests passed**. Prototype browser checks passed at **1440/1350/1024/390/320px**, with native scroll, filters, section selection, event reading, Escape/Back focus/scroll restoration, Back to intro, forced colors and 200% zoom; no page errors or horizontal overflow. Inspected populated **1350×605, 390×844 and 320×568** captures. The skill's initial automated captures preceded artwork readiness; its click-on-scroll-text warning does not apply to the intentionally plain cue. Final captures waited for saved artwork. Independent finish review returned **ship as an unadopted prototype**, with its interaction-check condition fulfilled. `git diff --check` passed. Evidence: ignored `data/event-finder-prototype/` and `.impeccable/review/event-finder-prototype/`.

Updated AGENTS, RUN_LOCAL and the scoped surface brief; canonical DESIGN/sidecar unchanged by this task. Limits: Chromium/emulated sizes only; no physical-device, screen-reader audio or unrelated backend/full-suite rerun. Remaining decision: user review and possible adoption. No deployment, commit or push. **Handoff updated.**

## Sources & method adopted in main · November 28, 2026, Asia/Manila

At the user's request to apply the approved prototype to the live files, **Sources & method now ships in the main entry and normal production build**. Open **http://127.0.0.1:5173/?view=sources**, or use the new bottom-of-board invitation. Promoted the component/CSS to `frontend/src/source-sharing.tsx/.css`; `main.tsx` mounts SourceSharingBoard around the unchanged IntroBoard and shared controller. Removed prototype labels. The old prototype HTML is only a Vite alias to the same main entry. Public metadata, lazy loading, automatic updates on opening/reopening/Refresh, error/empty handling and retained board state remain as approved. [Implementation and source-admission workflow](docs/source-sharing-prototype.md).

Event links take precedence over mixed `view=sources&event=...` URLs; `App.tsx` clears the conflicting source parameter during event navigation/Back. The source-page CommunIT link has canonical `/` as its real destination. **New verification:** normal TypeScript/Vite build into `frontend/dist`, **36 Chromium checks** (13 sources, five intro, nine permalinks, nine sharing), populated production-page captures at 1440/390/320px, independent **ship** review and `git diff --check` passed. All **49 protected backend/configuration/Intro/Explore/hook/database paths** match the adoption baseline. Earlier 171 backend checks were not rerun: no backend or catalogue-policy code changed in this adoption.

Main Vite **5173** was restarted to target the already-running isolated API **5002**, serving `data/public-source-catalogue/preview.sqlite3`; neither API nor any database was changed. Recorded main Vite PID **79917**, API PID **74732**: reverify before stopping. The original 5001 API and `data/timezone-preview.sqlite3` remain intact. Main-database absence is preserved. Current main API proxy returns the approved six community/three platform credits. The former 5178 preview, if still running, serves the same adopted code. RUN_LOCAL documents current startup and the fresh-clone defaults.

Updated AGENTS, RUN_LOCAL, source/intro guides, canonical DESIGN prose, matching sidecar narrative and the renamed source surface brief; design tokens are unchanged. Evidence is in ignored `data/source-sharing-adoption/` (build/browser logs, production captures, protection/process records and finish review). Limits: public metadata is still explicit; updates are on open/refresh, not live push; exact return scroll is in memory and falls back to the footer after a full source-page reload. Chromium/emulated widths only, without fresh external-source verification, physical-device or screen-reader audio checks. No collection, installed service/schedule change, external deployment, commit or push. **Handoff updated.**

## Reusable public source credits · November 28, 2026, Asia/Manila

Historical pre-adoption checkpoint; its separate-preview URLs and production exclusion are superseded by the main-app adoption above.

The user approved the source-sharing composition and requested automatic updates when sources are added. The footer invitation and **Sources & method** reading page now load explicit `public_listing` metadata from the resolved source profile; there is no second frontend list. Add reviewed public details during source admission, directly on a source or through a profile-local override. The next opening/reopening or **Refresh sources** picks up additions, edits, disabling, exclusions and removals without a frontend edit, rebuild, server restart or collection. This is not live push while idle. Missing/null metadata and restricted sources stay hidden. [Workflow, disclosure boundary and evidence](docs/source-sharing-prototype.md).

`backend/public_sources.py` validates metadata and projects only public name, context, URL and destination label into community/platform groups, with deterministic sorting and URL deduplication. `backend/source_index.py` supports profile-local public metadata; `backend/app.py` rereads the current profile at `/api/public-sources` with no-store responses and no database or collector work. Raw `/api/sources` remains 404. `sources.community.json` contains the initial six community and three platform credits; all monitor settings and default CTF configuration are unchanged. `frontend/src/use-public-sources.ts` and the prototype TSX/CSS handle loading, retry, empty groups, malformed responses, retained data on refresh failure and cancellation. Navigation retains the board's filters, focus and scroll. Main `/`, shared presentation, controller, canonical CSS, DESIGN/sidecar and default frontend production assets remain unchanged; the source UI is still a separate local preview, not published.

**Current preview:** **http://127.0.0.1:5178/prototypes/sources.html?view=sources**; use `#sources-footer` instead of the query for its board entry. New API **5002** serves a populated copy at `data/public-source-catalogue/preview.sqlite3`, manual collection disabled, with the community-derived local profile. Startup reconciled metadata only in this copy. Existing 5001/5173 processes and `data/timezone-preview.sqlite3` were left untouched. Recorded API/Vite PIDs **74732/74764** must be reverified before stopping; startup/shutdown commands are in RUN_LOCAL. The old running API predates the new endpoint and cannot serve the dynamic source list until its owner restarts updated code.

**New verification:** **171 targeted backend tests**, **ten source-prototype Chromium tests**, **five main intro Chromium tests**, TypeScript/Vite build and `git diff --check` passed. Browser coverage includes additions/removals, retry/empty/retained-data states, keyboard focus, cancellation/reopen, responsive widths, navigation and main-entry exclusion. The first combined run exposed two refresh/retry focus failures; guarded `aria-disabled` fixed them before the complete passing prototype rerun. Inspected real populated 1440/390/320px captures and the mobile error state. Independent post-fix finish review returned **ship**. Protected main/default-config/design/snapshot hashes and main-database absence match the baseline; community monitor settings are identical after stripping public metadata. Live API returns six community and three platform credits with exactly the allowed fields.

Evidence: ignored `data/public-source-catalogue/` includes final backend/browser/build logs, live response, process and protection records, captures and finish review. Initial static-prototype evidence remains in `data/source-sharing-prototype/` as history; its six browser + five intro checks and static list are superseded by this implementation. Updated AGENTS, RUN_LOCAL, source-admission guidance, prototype guide and surface brief. Limits: explicit public metadata required; no live push, fresh external-destination verification, physical-device or screen-reader audio check. No collection, installed service/schedule, deployment, commit or push action. **Handoff updated.**

## Agora admitted; cloud readiness assessed · November 28, 2026, Asia/Manila

At the user's explicit request, enabled **`agora-events`** in `sources.community.json`: the official recurring events root, 16-page budget and 45-day window. The community profile now has **21 enabled / 17 disabled routes**. This is a **provisional keep with manual contribution review due December 28**, not a claim of useful current coverage or automatic expiry. A normal isolated collection and qualification trial each returned **ok / eight page checks / zero accepted events**: all three current linked Luma events have foreign physical venues. The strict trial metric remains `not_established`; no historical event or Luma user profile became a seed. [Admission record](docs/agora-source-admission-2026-11-28.json).

The existing external-page calendar path gained opt-in `directory_links` container/card/link selectors in `backend/opportunity_pages.py`, `opportunity_search.py` and `source_index.py`. Agora's reviewed upcoming section avoids archive cards and title-keyword omissions; event details still lead through ordinary Luma verification. Missing/ambiguous selectors/cards/links and unexplained zero-card pages report errors, never healthy emptiness. Existing page budgets, access restrictions, primary evidence and geographic gates remain. Initial sandbox DNS failure and the first generic traversal's budget-limited result are retained separately from the successful corrected trial.

**New verification:** **161 parser/discovery tests** and **108 configuration/collection/retention tests** passed (the two runs overlap in configured-directory tests). New synthetic regressions cover two-hop traversal, primary facts, archive/recommendation exclusion, foreign venues, budgets, unreadable markup, blocked details and invalid configuration. The normal CLI reconciled all 38 community sources before collecting only Agora into `data/agora-admission-2026-11-28/collection.sqlite3`, copied with SQLite's backup API from the read-only saved preview. Integrity passed; every baseline event, announcement, revision and discovery row is unchanged. Default configuration, saved preview, main DB absence and frozen benchmark hashes passed protection checks; other community configuration is identical. No frontend/build/full-suite rerun was needed or performed. Independent review of supplied implementation/evidence found no definite blocker; the reviewer had no direct tool access.

**Cloud audit:** [readiness evidence](docs/cloud-readiness-2026-11-28.json) records a read-only audit of `data/timezone-preview.sqlite3`: **70 stored event rows / 68 public listings / 6.1 MiB database**, integrity ok. Three serial public projections took **582–1,037 ms**, issued **71 SELECTs each**, and serialized roughly **1 MB** of public event JSON; this is a small local measurement, **not an endpoint/load/capacity test**. Sixteen stored run reports account for approximately 4.1 MB of text. At that audit checkpoint there was no age-based event purge; this is superseded by the seven-day operational retention above. Internal unresolved-lead bookkeeping still does not assert completion. Explicit source-confirmed deletion is a separate cached-facts/revision removal path.

Cloud hosting is feasible, but the current deployment is not production-ready. WAL, foreign keys, atomic source writes and the collector file lock are useful foundations. The next hosting round should replace Flask's development server, separate schema setup from request connections, reduce repeated full-history projection/transfer, provide persistent local storage and tested off-host backups, and add readiness/monitoring/load checks. SQLite is reasonable for an initial single-host read-heavy deployment; multiple independent writers/hosts or managed availability needs may justify PostgreSQL. No production hardening, retention deletion or cloud deployment was implemented in this task.

Updated AGENTS and source guidance; startup is unchanged, so RUN_LOCAL was not changed. Useful raw pages, trial/collection outputs, tests, audit and protection results are under ignored `data/agora-admission-2026-11-28/`. Active preview/API, main database, installed services/schedules, default CTF profile and frozen reports remain untouched. No commit, push or deployment. **Handoff updated.** Remaining source work: observe future community collections and review contribution by December 28; no current in-scope Agora listing was added.

**Post-task hook triage:** the 26 reported warnings concern preserved external Agora HTML; scanning all 24 captured pages found two equivalent warnings in linked Luma captures. Canonical URLs match each directory's `urls.jsonl`. Added only exact-file `flat-type-hierarchy` (21 captures) and `marketing-buzzword` (seven captures) exceptions through the Impeccable CLI. The static detector lacks external linked stylesheets and defaults heading/body roles to 16px; publisher wording remains verbatim evidence. No captured content or application design was changed. The targeted rescan has **zero primary findings**; **249 external design-system advisories** remain standing and unsuppressed. All capture and application/config protection hashes passed; prior exceptions and whole-file/rule ignore lists are unchanged. Receipts: `hook-{before,after,triage,ignore-receipts,verification}.json` under the same ignored evidence directory. Only `.impeccable/config.json` and this handoff changed; application tests were not rerun for this configuration-only triage. The previously reported setup advisory remains outside scope.

## Rejected and superseded design previews archived · November 28, 2026, Asia/Manila

The user reported unfavorable feedback and requested archiving the experiment and other stored alternatives, with a reminder for later deletion. **This supersedes the earlier active-preview instructions below.** Moved the map hero, all eight backgrounds/picker, Minimal/Expressive/Compact comparison files, three experiment-only browser specs, unused cork image and map surface brief into [the dated archive](archive/design-experiments/2026-11-28/README.md). Its manifest verifies **15 byte-identical moved files plus one original entry-point snapshot**. The live `frontend/src/main.tsx` now renders only the adopted IntroBoard; old preview flags and query choices cannot activate archived designs. No active hero/directory/style/controller change was made.

The verified repository Vite process on **5177** was stopped; **5173** and the existing isolated API **5001** remain running. No other experimental listener was found on 5174–5176. Updated current guidance/startup and marked historical preview documents archived, retaining their evidence paths. Added [the deletion reminder](docs/design-cleanup.md): a repository checklist, with **no scheduled notification or automatic deletion**. Historical captures/reference files are catalogued in place; adopted design evidence, databases and frozen reports are excluded. Shared legacy desk/mascot dependencies remain because App still imports them; later removal needs a separate dependency cleanup.

**New verification:** production TypeScript/Vite build and **eight main intro/showcase Chromium checks passed**, including 1440/1024/390/320px directory/filters/detail/Back, continuous motion/wrap, offscreen/hidden-tab pause, reduced motion and missing artwork. All **36 protected current frontend/asset/config hashes** are unchanged; every archive hash matches and moved files are absent from the active tree. Production assets contain no experimental selector/background markers; `git diff --check` passed. Evidence: ignored `data/design-archive-2026-11-28/` (protection and preservation records), archive manifest, `/tmp/communit-design-archive-{build,tests}.log`, disposable build `/tmp/communit-design-archive-build`. Limits: Chromium/emulated sizes only; unrelated full/backend suites were not rerun. No database/collector action, installed service/schedule change, deployment, commit or push. Handoff updated.

## Agora source reconnaissance · November 28, 2026, Asia/Manila

Historical research checkpoint; the later user-approved provisional admission above supersedes its disabled state and remaining qualification task. The original research artifact is preserved.

Assessed Agora at the user's request as a **promising recurring source candidate**, without enabling a monitor. Preferred root: `https://www.agora.io/en/events/`, with its official archive and detail links to Luma. The public Manila hackathon page confirms **March 16, 2026**, Arthaland in Taguig, in-person format and closed signup. The three featured current invitations inspected are foreign physical events; **no current in-scope contribution was demonstrated**. Related Convo AI World listings have stale Upcoming labels, and the Agora Luma host profiles were not established as matched publisher calendars. An ended online challenge is documented by Agora, but its linked organizer rules returned 404.

**New verification:** public browser-tool page reads and read-only inspection of source configurations and existing discovery code. No dedicated Agora monitor found. The existing external-page calendar path is a candidate for testing; normal collector access, traversal, parsing and unique contribution remain unqualified. Added [research record](docs/agora-source-recon-2026-11-28.json); JSON validation and targeted `git diff --check` passed. No collector/application tests, database access, runtime/configuration change, service action, benchmark rescore, deployment or push. Remaining work is an isolated `backend.discovery_trial` from the recurring root with a read-only baseline before admission; historical event URLs remain research-only.

## Shared map/showcase background · November 28, 2026, Asia/Manila

Added **Coastal flow** (`?heroBg=flow`) to the **5177** Backgrounds picker for the user's request to blend map and showcase. A continuous pale-blue curved field spans both elements, with one faint upper contour and clear headline space; on phones it sits below the copy. It is static and decorative. All eight choices, including both Atlas variants, remain available; Mint planes stays the default. Main and production are unchanged.

Changed `frontend/src/map-background-picker.tsx`, `map-backgrounds.css`, new locally authored `coastal-flow.svg` and the existing picker checks. Updated AGENTS, RUN_LOCAL, preview README and surface brief; canonical DESIGN/sidecar preserved. **New verification:** production TypeScript/Vite build and **seven Chromium picker checks passed**, including all options and phase/node continuity through Coastal flow. Final real-data captures at **1350×605, 390×844 and 320×568** retain prior hero/caption geometry, show no horizontal overflow or page errors, and keep all eight picker options in view. Desktop/mobile visuals were inspected; a lower decorative line crossing the caption was removed before the final captures. Independent focused review returned **ship**, with no material issues. Production assets exclude the preview; `git diff --check` passed. Evidence: ignored `data/coastal-flow-2026-11-28/`, build/test logs `/tmp/communit-coastal-flow-{build,tests}.log` and build `/tmp/communit-coastal-flow-build`. Limits: Chromium/emulated sizes only; unrelated main/backend suites were not rerun. No new suppression, backend/data, collection, service restart, deployment, commit or push. Handoff updated.

## Atlas curves comparison · November 28, 2026, Asia/Manila

Added **Atlas curves** (`?heroBg=atlas-soft`) beside the unchanged **Atlas grid** in the temporary **5177** background picker, as the user requested. The new choice keeps Atlas's cool palette and uses five faint, broad, static cartographic curves behind the map, fading before the desktop copy. On phones the texture begins below the copy. All seven choices remain available; Mint planes stays the default and no option has been adopted on main. Short-window swatches are smaller so all seven choices remain visible. The eight-second showcase continues through selection without remounting or resetting phase.

Changed runtime: `frontend/src/map-background-picker.tsx`, `map-backgrounds.css` and new locally authored decorative geometry `atlas-curves.svg`. Extended the existing picker checks to include the new choice and continuity through both Atlas variants. Updated AGENTS, RUN_LOCAL, the preview README and surface brief; canonical DESIGN/sidecar remain unchanged. **New verification:** production TypeScript/Vite build and **seven Chromium picker checks passed**. Real-data captures of both variants at **1350×605, 390×844 and 320×568** show identical hero/caption geometry, no horizontal overflow and no page errors; the 320px hero grows naturally for native scrolling, while its complete picker fits the viewport. Visually inspected the new desktop/mobile treatment and short-phone panel; independent focused review returned **ship**, with no material issue. Production assets exclude the preview option and SVG; `git diff --check` passed. Evidence: ignored `data/atlas-curves-2026-11-28/`; build/test logs `/tmp/communit-atlas-curves-{build,tests}.log`, disposable build `/tmp/communit-atlas-curves-build`. Limits: Chromium/emulated sizes only; unrelated main/backend suites were not rerun. No new hook findings or suppressions, backend/data changes, service restart, collection, deployment, commit or push. Handoff updated.

## Temporary hero background picker · November 28, 2026, Asia/Manila

Added the user's requested **Backgrounds** button to the top-right masthead of the **5177 map preview** (compact icon on phones). It offers **Mint planes, Coastal light, Atlas grid, Warm paper, Midnight, Plain canvas**. The default remains mint; no choice has been adopted on main. Theme colors keep map outlines and captions readable, including the dark option. Selecting closes the panel, returns focus and records `heroBg` in the preview URL with `replaceState`, preserving other parameters, hash and history state. Reload retains valid choices; invalid values fall back to mint. Native keyboard controls, directional/Home/End navigation, Escape and outside pointer/focus dismissal are supported. The eight-second showcase and map retain their DOM and animation phase during selection.

Runtime paths: new `frontend/src/map-background-picker.tsx` / `map-backgrounds.css`, integrated only in `map-hero-preview.tsx`. Added `frontend/e2e/map-backgrounds.spec.ts`; updated preview documentation, its surface brief, AGENTS and the optional RUN_LOCAL test command. Canonical design and main app remain outside this experiment. **New verification:** production TypeScript/Vite build and **14 Chromium checks passed**, covering all choices, reload/URL/history preservation, invalid fallback, keyboard/dismissal, 320/390/1350px panel bounds, motion continuity and existing preview flows. The initial run's two test assumptions counted the extra Close button and tried to click through the open panel; corrected those targets before the passing rerun. All six real-data variants fit **1350×605 and 390×844** with identical geometry, no overflow or page errors. A simulated 320px touch viewport has a 44×44px trigger and fully visible panel; forced colors remains usable. Sampled palette pairs exceed 4.5:1 for body text. Independent focused visual/source review found no material issue. Production assets contain no picker/variant code; `git diff --check` passed.

Evidence: ignored `data/map-background-picker-2026-11-28/` contains captures, metrics, contrast/edge checks and test logs; build log `/tmp/communit-background-picker-build.log`, disposable build `/tmp/communit-background-picker-build`. Limits: Chromium/emulated devices only, no physical-device or screen-reader audio test; main/full unrelated suites were not rerun. No new design suppression, backend/data, collection, service, deployment or push change. Handoff updated; choices remain temporary and available on **5177**.

## Ongoing event dates clarified · November 28, 2026, Asia/Manila

The user reported three old dates at the top of Upcoming as expired events. The normal API at **1:24 AM PHT** confirms all three are ongoing, with their displayed dates representing their starts: **Build Your First AI App** ends November 28 at **6 AM PHT**, **Global AI Builder’s Challenge** November 29 at **7 AM**, and **QNX Global Hackathon** December 16 at **3 AM**. Saved primary-page end citations support those dates. Their old starts sort first in the combined timeline; no backend reclassification is warranted.

Main Explore cards now show a wrapping clock/text line, **Ongoing · Ends [confirmed end]**, below the organizer for saved `live` status. `ongoingLabel` in `frontend/src/App.tsx` preserves PHT conversion and date-only precision; missing, ambiguous, malformed or reversed ends produce only Ongoing. It never substitutes a signup/submission cutoff. Changed `explore-board.tsx/.css`; original dates/order, geography badges, other metadata and existing end-to-Past lifecycle remain intact. Updated AGENTS, DESIGN/sidecar, directory brief and RUN_LOCAL's test count; startup is unchanged.

**New verification:** production TypeScript/Vite build, **19 Explore Chromium checks** and **19 existing lifecycle/API tests passed**. Additional pure lifecycle checks for the three reported saved events confirm live/Upcoming at the API observation time and finished/Past one second after each end. Real saved-response captures at **1366/390/320px** show the correct end labels, all **46 Upcoming cards**, no horizontal overflow and no page errors. Focused independent source/visual review found no remaining defect. All **41 backend/config/database hashes or absence checks** remain unchanged; sidecar JSON and `git diff --check` passed. Evidence: ignored `data/ongoing-event-cards-2026-11-28/` (reported-event checks, source diff/baselines, captures/metrics and build/test logs). No collection, database write, service restart, deployment, commit or push; no new design suppression. Limits: saved source evidence was inspected without live organizer re-verification; Chromium/emulated sizes only, full unrelated suites and screen-reader audio were not exercised. Handoff updated; main 5173 reflects the change.

## Eight-second map showcase · November 28, 2026, Asia/Manila

At the user's latest request, adjusted only the **5177 map preview** from 7 to **8 seconds between poster centers**, preserving continuous motion and synchronized area/online captions. Main's 10.5-second default is unchanged. Updated `frontend/src/map-hero-preview.tsx`, existing motion-test intervals, AGENTS, preview README and surface brief. **New verification:** focused Chromium area/online handoff and wrap check, production TypeScript/Vite build and `git diff --check` passed. Logs: `/tmp/communit-eight-second-motion.log` and `/tmp/communit-eight-second-build.log`; disposable build: `/tmp/communit-map-eight-build`. Earlier reduced-motion verification remains in `data/map-hero-six-seconds-2026-11-28/`; it was not rerun for this final numeric adjustment. No layout change, broad-suite rerun, backend/data, service, publishing or push change. Handoff updated.

## Map preview height and faster motion · November 28, 2026, Asia/Manila

Fixed the user's clipped **5177** preview at short desktop heights. Both map and artwork now adapt below 740px viewport height, with tighter masthead/copy/footer spacing. At **1350×605**, the hero previously occupied **719.7px**; it now fits **605px**, including the full area label, event title/organizer and scroll cue. Full captions retain automatic height rather than clipping. Also applied the user's faster-showcase request: this preview now travels between poster centers in **8 seconds**, continuously through wrap. An optional duration prop preserves main **5173** at its original **10.5 seconds**.

Changed `frontend/src/{map-hero-preview.css,map-hero-preview.tsx,hero-showcase.tsx}` and the existing map browser checks. Updated preview documentation, its surface brief and AGENTS; this task does not change startup or canonical DESIGN/sidecar. **New verification:** production TypeScript/Vite build, **7 preview + 3 main showcase Chromium tests passed**, including the short viewport, faster synchronized handoffs/wrap, reduced motion, missing artwork, filters and reading/Back. A first motion assertion sampled too close to the fade boundary and included real loading time; sampling inside the dominant interval fixed that test before the complete passing rerun. Real-data checks at **1350×605, 1366×600, 1280×720, 1366×768 and 390×844** show full caption/footer fit, no horizontal overflow and no page errors; 768px desktop and phone geometry are unchanged. Enlarged desktop type grows naturally to 718.6px with all content reachable by native scrolling. Inspected the corrected screenshot; independent focused review found no clipping/overlap. Production assets exclude the map preview; `git diff --check` passed.

Evidence: ignored `data/map-hero-fit-2026-11-28/` contains before/after captures and metrics, enlarged-text check, source baselines and build/test logs; disposable build is `/tmp/communit-map-hero-fit-build-20261128`. Chromium/emulated viewports only; physical devices and full unrelated suites were not tested. No backend/data, collection, service, push or deployment changes. Handoff updated; preview remains on **5177**.

## Combined event directory · November 28, 2026, Asia/Manila

At the user's request, main Intro/Explore now displays **one combined PH/international timeline**, with one group per displayed Manila day. It uses the existing global date sorter: earliest first, newest first in Past, stable same-day ties and unresolved dates last. Known-geography cards carry a bordered, tinted **Philippines** pin badge (cobalt) or **International** globe badge (violet). Unknown geography stays unlabeled; attendance and eligibility notes remain independent. Initial selection follows the first visible card. Optional legacy comparisons retain their geography groups and selection behavior. Backend classifications, admission and saved evidence are unchanged.

Changed runtime `frontend/src/{explore-board.tsx,explore-board.css,App.tsx}` and updated `frontend/e2e/explore-board.spec.ts`. Synchronized AGENTS, PRODUCT, DESIGN, the design sidecar, directory brief and RUN_LOCAL's test count/example label; startup instructions are unchanged. **New verification:** production TypeScript/Vite build and **37 Chromium checks passed** (16 Explore, seven directory polish, nine permalinks, five intro). Three responsive badge checks passed again after darkening International text to reach **5.31:1** contrast; Philippines is **5.50:1**. Independent review found only that now-fixed contrast issue. Final saved-response captures at **1366/390/320px** retain all **46 Upcoming cards**, with no horizontal overflow or page errors. Checks cover mixed chronology, Manila rollover, stable ties, unresolved dates, filters, detail/Back, keyboard, forced colors and unknown geography. Initial test-launch environment/configuration failures are retained separately from the passing application runs.

Evidence: ignored `data/mixed-event-board-2026-11-28/` contains before/after captures, metrics, task-only source diff, contrast/protection reports and test/build logs. All **41 protected backend/config/database hashes or absence checks** are unchanged; sidecar JSON and `git diff --check` passed. Current 5173 preview reflects the update without restarting services or collecting. Limits: Chromium only; physical devices and screen-reader audio were not exercised, and backend tests were not rerun for this frontend change. No deployment, commit or push. Handoff updated.

## Philippine map hero experiment · November 28, 2026, Asia/Manila

Built the requested **separate hero preview at http://127.0.0.1:5177**, with automatic location spotlighting confirmed by the user. A Philippine land silhouette sits left of the existing moving artwork; the dominant poster drives a cobalt area highlight, fine connection and plain location caption. Phones place the headline above a compact map/poster pair. Main **5173** and production keep the adopted hero. The directory, controls, reading view, native scrolling and no-click showcase remain unchanged.

The preview reuses the loaded board and existing 10.5-second showcase motion through an optional featured-event callback. Its decorative selection favors distinct supported areas and one online event; listing order is untouched. A bounded saved-location lookup supplies approximate area anchors, never exact venues or title/organizer inference. Online events have an off-land globe with no PH pin; unsupported locations remain unpinned. Single/reduced-motion artwork stays static, broken images drop out, and no artwork preserves the introduction and directory. The local public-domain Natural Earth silhouette has documented projection and provenance; no new API, geocoder, dependency or backend request was added.

Changed runtime paths: new `frontend/src/{map-hero-preview.tsx,map-hero-preview.css,map-event-location.ts,ph-map-geometry.ts}`, plus small optional integration in `main.tsx`, `intro-board.tsx` and `hero-showcase.tsx`. Added opt-in `frontend/e2e/map-hero-preview.spec.ts`; synchronized the existing showcase offscreen-resume test with IntersectionObserver instead of assuming a callback arrives during one virtual-clock step. Updated AGENTS, RUN_LOCAL, `docs/map-hero-preview/` and the map surface brief; preserved canonical DESIGN.md/sidecar.

**New verification:** production TypeScript/Vite build and **14 Chromium checks passed** (six preview, eight main hero/intro). Coverage includes synchronized area → online → last-to-first handoffs, reduced motion, missing/broken/empty artwork, no location inferred from titles, Filters, detail/Back, focus and scroll restoration. The initial preview run exposed a missing location-mode tag and the main run exposed a test-clock/observer race; both were fixed before the complete passing reruns. Real saved-event captures at **1366×768 and 390×844** fit without horizontal overflow or page errors. A **320×568** screen grows naturally to 807px, or 1106px with doubled headline/larger supporting type. All **46 card texts and relative geometries** match main at 1366px and 390px. Production assets exclude the preview. Independent Impeccable finish review found no visual blocker; its sole documentation provenance fix was resolved with final disposition **ship**. No new design suppressions were introduced by this preview work.

Evidence: `data/map-hero-preview/` contains build/test logs, visual/edge metrics and ignored build output; settled desktop/mobile/short-screen captures and the finish report are in `.impeccable/review/map-hero-preview/`. Preview process metadata is in `vite.pid`/`vite.log` under the evidence directory; verify current process ownership before stopping it. It reuses the existing isolated API on 5001 without restarting or collecting. Limits: Chromium only, no physical-device/screen-reader audio test, generalized land geometry and a bounded area lookup rather than complete geographic coverage. No database, collector, installed service/schedule, deployment, commit or push change. Handoff updated; preview remains available for review.

## Luma online timezone grouping · November 28, 2026, Asia/Manila

At the user's request, already-admitted community Luma online events now group under **PH opportunities** when their own original `event.timezone` is exactly **`Asia/Manila`**, with no onsite ticket or nonempty event address/coordinates. `backend/luma.py` changes only cited geography/region facts after existing admission gates. It preserves online attendance, unknown geographic eligibility, strict/default CTF behavior and venue-based identity; normalized display times, UTC+08 offsets, calendar/host timezones and other zones cannot trigger the rule. Successful later timezone removal clears the grouping; failed reads retain saved evidence. The physical-metadata guard is conservative and also skips privacy-only address metadata.

**Verified example:** normal collection of only `tutorialsdojo-luma-calendar` into a fresh copy at **`data/timezone-preview.sqlite3`** returned `ok`, three page checks, two accepted retained announcements and zero new announcements. **TD Webinars Episode 1: Agentic Labs** is now **PH / Online / Past**, with its eligibility review, original ID `d5b2975321f96f9b7248c410`, first-seen timestamp and earlier revision preserved. The new revision cites the event's original timezone. API **5001** now serves this isolated copy, manual collection disabled, recorded PID **41604** (reverify before stopping); main **5173** returns **68 public listings / 46 Upcoming**. Freshness is **November 28, 1:08 AM PHT**. Only Tutorials Dojo was refreshed; other saved Luma listings update on successful normal re-verification.

**New verification:** **986 backend tests passed**, including new fixtures for grouping, admission restrictions, physical metadata, normalized-time rejection, stable identities/revisions, failed-read retention and reversal after timezone removal. The first full run passed 984 and failed one existing native-search assertion that assumed its Manila-time online fixture remained international; that test now checks both UTC and Manila, and the full rerun passed. Live Chromium confirmed one webinar card under **Past → PH opportunities**, its detail/organizer link, Online format and eligibility note, with no page errors. SQLite integrity, complete 37-source profile memberships, all saved event IDs/identity records/first-seen timestamps and old revisions passed checks. All **53 protected file hashes/absence checks** passed, including earlier databases, frozen benchmarks and default/community configurations. `git diff --check` passed.

Updated `tests/test_online_scope.py`, `tests/test_luma_search.py`, AGENTS, source guidance and RUN_LOCAL. Evidence and result JSON: `data/luma-timezone-ph-2026-11-28/`. No frontend code/build, full browser-suite run, source admission, default CTF configuration, installed service/schedule, deployment or push change. Handoff updated.

**Post-task hook triage:** `data/map-hero-preview/production-build/index.html` includes the same preserved 13-vertex `.event-card.is-selected .date-day::after` underline as current legacy CSS and the frozen redesign baseline. Main/map presentations render IntroBoard/ExploreBoard's `.explore-card`; the legacy selector is not used there. Added only an `organic-clip-path` rule/value exception scoped to that exact generated HTML through the hooks CLI. No UI/source/build edit and no unresolved finding in the targeted rescan. Five source/build hashes, config JSON and `git diff --check` passed; no application tests rerun for this configuration-only triage. Receipts: `hook-before.json`, `hook-after.json`, `hook-protected.json` under the same timezone evidence directory. Updated `.impeccable/config.json` and this handoff only; the separate setup advisory was reported without repair.

## Provincial calendars admitted · November 28, 2026, Asia/Manila

After the user approved the tested leads, enabled **`ub-aws-meetup`** (AWS Student Builder Group at University of Batangas) and **`gdg-ustp`** (GDG on Campus USTP, Cagayan de Oro) in `sources.community.json`. Both use their recurring roots, the existing calendar adapter, 24-page budgets and 45-day windows. The community profile now resolves to **20 enabled / 17 disabled routes**. USTP is explicitly admitted for a useful online listing under public online scope; its unknown geographic eligibility and zero strict unflagged trial count remain intact. Baguio, Holy Angel University, Bicol University and Bacolod remain research leads. This supersedes the earlier test-only admission state; the original trial and benchmark artifacts are unchanged.

Copied the saved Tutorials Dojo preview to **`data/provincial-preview.sqlite3`** and collected only the two new sources through the normal CLI after full profile reconciliation. Both returned `ok`: **13 public page checks, three new Upcoming listings** — CTRL + AI (Batangas, November 28), AWS re:Invent Watch & Build Party (Batangas, December 2), and Algothon (online, December 4). API **5001** now serves that isolated snapshot with manual collection disabled; verified PID **36712**, reverify before stopping. Existing **5173** frontend returns **68 public listings / 46 Upcoming**, freshness **November 28, 12:55 AM PHT**. No frontend restart, installed service/schedule, default CTF configuration, deployment or publishing change.

**New verification:** **200 focused backend tests passed**. Live Chromium confirmed exactly one card per new event, working detail/organizer links and the retained USTP review note; frontend proxy returned all 68 records without page errors. SQLite integrity and full 37-source membership checks passed for both collection and local profiles. All baseline event/announcement/revision/discovery rows remain identical, and 70 protected file hashes/absence checks passed, including earlier snapshots, main DB absence, runtime code and frozen evidence. No parser/frontend changes; full backend/browser suites and frontend build were not rerun. `git diff --check` passed. Updated `docs/source-index.md` and `RUN_LOCAL.md`; [admission report](docs/provincial-source-admission-2026-11-28.json), ignored checks/logs under `data/provincial-admission-2026-11-28/`.

Limits: calendar traversal remains bounded and does not exhaust Load more pagination. UB exact venues/signup and USTP eligibility remain unconfirmed; USTP still projects the generic GDG organizer. Admission adds monitors to future community-profile collections but creates no new scheduler. Handoff updated.

## Share label simplified · November 28, 2026, Asia/Manila

Renamed the single share button's visible and accessible label to **Share**, as requested. It still shares only the CommunIT event permalink; pending/copied/manual feedback and organizer actions are unchanged. Updated `frontend/src/App.tsx`, existing test selectors and current guidance/design labels. TypeScript/Vite build, two focused Chromium checks (native payload, exact permalink and focus), and `git diff --check` passed. Logs: ignored `data/share-label-2026-11-28/`. No new tests, backend/data changes, service restart or publishing; full suites were not rerun for this text-only change. Handoff updated.

## Distinct hero background · November 28, 2026, Asia/Manila

At the user's request to move away from the FDE Dojo background, replaced the pale-blue concentric rings with an **off-white canvas and two oversized, offset mint/pale-blue rectangular planes** echoing the CommunIT two-note mark. The clear headline area, copy, poster showcase, masthead and directory layout remain intact. Removed the SVG rings/dots and the scroll observer used only to move that background. The new decoration is static, noninteractive and hidden in forced colors. Showcase animation/pause/reduced-motion behavior is unchanged.

Changed only runtime `frontend/src/intro-board.tsx` and `.css`. Updated AGENTS, DESIGN, its sidecar, both surface briefs and the adopted-reference record. Original reference captures remain unchanged. The referenced public URL was unavailable through the web tool; the user's screenshot, retained reference capture and current source supplied the comparison evidence.

**New verification:** TypeScript/Vite build and **8 existing Chromium hero/intro tests passed**, covering 320–1440px layouts, showcase handoffs/wrap/pauses, single/broken/missing artwork, reduced motion, native scrolling, Filters and detail/Back restoration. The first run was interrupted with SIGTERM after seven passes; the complete rerun passed. Before/after checks with the same saved response show identical hero/title/directory geometry and card contents at 1366×768 and 390×844, without overflow or page errors. Inspected both final viewports. A short 320×568 screen with doubled headline type grows to 1004.7px without overflow; forced colors hides the backdrop. All current hero text colors have at least **4.66:1** contrast against each new surface. Scoped CSS detector found no issues (regex-only, not a full rendered audit); sidecar JSON and `git diff --check` passed. No suppressions added.

Evidence: ignored `data/hero-background-2026-11-28/` (source baselines, same-response captures/metrics, contrast/edge reports, build/test logs); disposable build at `/tmp/communit-hero-background-build-20261128`. Current 5173 preview reflects the change. No backend/controller/data change, collection, database write, service restart, dependency, deployment, commit or push. Backend tests were not rerun; browser verification used Chromium, not physical devices. Handoff updated; RUN_LOCAL unchanged because startup is unchanged.

## Single CommunIT share button · November 28, 2026, Asia/Manila

At the user's request, simplified the reading actions to one **Share CommunIT link** button beside **View organizer’s page**. Removed the organizer-share choice and its destination state/prop/styles; the remaining button always shares the exact CommunIT event permalink. Preserved native sharing, silent cancellation, repeat-activation protection, clipboard/manual fallback, per-event feedback reset, and the existing organizer/Register links. The button retains its pale cobalt treatment and wraps naturally on phones. Existing permalinks, history, metadata and backend behavior are unchanged. This supersedes the two-share presentation below.

Changed `frontend/src/{App.tsx,styles.css,explore-board.css}` and synchronized the two sharing/permalink browser suites. Updated AGENTS, DESIGN, the directory brief/design sidecar and RUN_LOCAL's sharing note. **New verification:** TypeScript/Vite build and **18 Chromium tests passed**, covering one share control, correct native/clipboard/manual CommunIT URLs, cancellation, repeated activation, event switching, keyboard/forced-colors focus, 1366/390/320px layout, direct links/reload, Back/Forward and retry/cache behavior. Live screenshots exposed a squeezed phone organizer action; equal flexible phone sizing now preserves readable labels and stacks the row at 320px. No backend tests rerun because backend code is unchanged. `git diff --check` and sidecar JSON validation passed. Evidence: ignored `data/single-share-2026-11-28/` (logs, live action screenshots and checks); disposable build at `/tmp/communit-single-share-build-20261128`.

No collection, database write, service restart, dependency change, new design suppression, deployment, commit or push. Existing local 5173 preview reflects the change. Limits remain Chromium only and simulated native-share APIs; physical OS share sheets were not exercised. Handoff updated.

## Two sharing destinations and event permalinks · November 28, 2026, Asia/Manila

Replaced the earlier single sharing action with **Share CommunIT link** and **Share organizer link**, as requested. The CommunIT control is wider (1.45:1), uses larger text and a pale cobalt fill; the organizer share stays white and touch-sized. The existing solid organizer action and distinct Register action remain reachable. Both choices support native sharing, clipboard fallback and a labeled selectable URL, with silent cancellation, shared pending protection and destination-specific feedback. Desktop organizer text retains usable width; phone labels wrap without overflow.

CommunIT links use the current origin plus **`/?event=<saved event id>`**, open the exact saved event on a fresh visit/reload, and support browser Back/Forward and explicit Back/Escape while preserving board filters, focus and scroll. Direct links resolve from the entire existing `/api/events` public projection, including Past/Archive. Missing IDs never substitute another event; loading, retry and unavailable states stay in the reading view. Flask's built frontend response adds escaped event-specific Open Graph title/description, organizer attribution and a validated saved image when present; unavailable IDs return the app shell with HTTP 404/noindex. No new API endpoint, evidence inference or discovery path.

Changed `frontend/src/{App.tsx,styles.css,explore-board.tsx,explore-board.css,intro-board.tsx}`, `backend/app.py`, new `backend/event_sharing.py`, and focused browser/backend tests. Updated AGENTS, DESIGN, the directory surface brief/design sidecar and RUN_LOCAL's sharing note; startup commands remain unchanged. This checkpoint supersedes the single-share behavior below.

**New verification:** final TypeScript/Vite build, **67 focused backend tests** and **42 Chromium checks passed**. Covered encoded IDs, past/archived direct links, reload, history/filter/scroll/focus restoration, failed initial load/Retry, delayed refresh, missing/withdrawn events, escaped metadata, native success/cancel/failure, shared pending guard, clipboard/manual fallbacks, unsafe destinations, forced colors and 320–1440px layouts. The first browser run passed 29/30: its retry fixture counted StrictMode's initial requests instead of holding failure until Retry; corrected that test before the passing run. Final real clipboard readback, fresh-tab/reload/Back, preview metadata and HTTP 404 checks passed against the built app at 1366/390/320px. Inspected final desktop/phone action captures and manual fallback; corrected a squeezed desktop organizer action. `git diff --check` and design-sidecar JSON validation passed.

Evidence: ignored `data/two-share-2026-11-27/` (work began before midnight), including `final-build.log`, `backend-tests.log`, `final-tests.log`, `live-check.json`, screenshots and final build. A temporary Flask instance on 5177 used a newly prepared copy at `preview.sqlite3`, with manual collection disabled; it was stopped after checks. Existing 5173/5001 previews remain on their prior saved snapshot. No collection, main-database write, installed-service/schedule change, dependency change, deployment, commit or push. Limits: Chromium only; native OS share sheets and external social-platform preview caches were not exercised. Vite serves generic initial HTML; event metadata requires Flask serving the production build. Links use the current origin, so localhost links remain local. No new design suppressions; earlier exact-file evidence/legacy exceptions remain unchanged.

**Post-task hook triage:** the generated `final-build/index.html` again includes the existing 13-vertex `.event-card.is-selected .date-day::after` legacy underline. Source comparison matches the preserved redesign baseline; canonical IntroBoard/ExploreBoard renders `.explore-card`, never this selector. Preserved the optional legacy design and added only an `organic-clip-path` exception for this exact generated HTML through `hooks ignore-value`. No source-wide or file-wide ignore. Targeted rescan has zero findings; five source/build hashes are unchanged, config validation and `git diff --check` passed. Receipts: `hook-before.txt`, `hook-after.txt`, `hook-protected.json` in the same evidence directory. This follow-up changes only `.impeccable/config.json` and the handoff; application tests/build were not rerun for configuration-only triage.

## Provincial leads tested without admission · November 27, 2026, Asia/Manila

At the user's request, tested the **first six recurring leads only**, with **no additions to active sources or the site**. A separate ignored configuration extends the full community profile and defines six disabled candidates; `backend.discovery_trial` enables only those candidates inside a new isolated execution configuration/database. Baseline `data/tutorialsdojo-preview.sqlite3` was read-only. Checked existing Meetup/GDG cooldowns before collection. No individual event seeds or research fixtures were supplied to discovery.

**Live result:** all six routes readable, **34 public-page checks / 36 transport requests including robots**, zero budget deferrals, **three new public Upcoming listings versus baseline**. UB's AWS group yielded **CTRL + AI** (November 28, 8 AM–noon PHT) and **AWS re:Invent Watch & Build Party** (December 2, 8 AM–1 PM PHT); each event's own metadata establishes Batangas/PH and in-person attendance, while exact venue and signup remain unknown. USTP yielded **Algothon** (December 4, 1–5 PM PHT), explicitly online with geographic-eligibility review. Strict trial metrics count **two unflagged verified Upcoming plus one reviewed Upcoming**, not a public Needs confirmation listing. All remain in the trial database only.

**Gaps found, unchanged:** Bacolod's future Professional Network Day has usable PH/offline/date metadata but a Person organizer without the URL required by the current verifier. Two future USTP announcements fail topic recognition. Baguio's visible history is past and includes conflicting `addressCountry: US` against a Baguio venue; Holy Angel's visible entries are club activities, and Bicol's AI workshop is past. USTP's accepted event projects generic Google Developer Groups organizer text. GDG/Meetup Load more history remains bounded; zero deferred/incomplete counters do not establish exhaustive traversal.

**Verification:** **186 focused backend tests passed**, normal public projection and SQLite quick-check passed, full 41-source test-profile registration verified, only six selected sources collected. **54 protected hashes/absence checks unchanged**, covering runtime configs/backend, saved previews, absent main database, recon inputs and frozen benchmark reports. Initial sandbox attempt could not connect; the completed live run used approved network access with existing robots/delay/cooldown rules intact. No parser/config/query/frontend changes, live database writes, service restart, schedule change, deployment or push. Full backend suite and frontend checks were not rerun for this qualification-only task. [Detailed results](docs/provincial-lead-trial-2026-11-27.json); scripts, captures, reports, tests and database under ignored `data/provincial-lead-trial-2026-11-27/`. Active profile remains **18 enabled / 17 disabled**. User explicitly requested no admission yet; remaining work is review of these results and any separately authorized parser/source changes.

**Capture hook triage:** original Meetup HTML captures `003-4eea734d0253`, `004-0e39ce69cfe0`, `005-466043257435` and `006-95b3ae0a6b8d` are external evidence, confirmed by canonical URLs/request logs and absent frontend references. Preserved their bytes. Added only `design-system-font=neusans`, `flat-type-hierarchy=*` and `skipped-heading=*` exceptions, each scoped to these four exact files through the hooks CLI. Missing external CSS explains the standalone all-16px hierarchy; fonts/headings belong to Meetup. All four targeted rescans clear those categories; color advisories and missing-stylesheet warnings remain unsuppressed. SHA-256 checks preserve captures, App/CSS and DESIGN; config validation preserves prior exceptions, and `git diff --check` passed. Receipts: ignored `data/hook-provincial-captures-2026-11-27/`. This triage changed only `.impeccable/config.json` and the handoff; no application checks rerun, collection, database changes or deployment.

## Share event action · November 27, 2026, Asia/Manila

Added **Share event** immediately beside **View organizer’s page** in the shared reading actions (`frontend/src/App.tsx`, `styles.css`). It sends the saved title and validated organizer event URL to native sharing; unavailable/failed sharing falls back to copying that URL. Cancellation stays silent. Successful copying shows **Link copied** with a polite announcement and stable button width; blocked/missing clipboard access reveals a selectable, labeled event link. The existing safe announcement/registration URL fallbacks apply, with no generic board link or new deep-link route. Pending activation is guarded, feedback resets per event/destination, controls retain focus, and Register stays reachable in matching visual/keyboard order. Updated the durable rule in AGENTS.md; the incumbent design system and startup instructions remain unchanged.

**New verification:** production TypeScript/Vite build and **21 Chromium checks passed**, including nine new `frontend/e2e/share-event.spec.ts` checks plus directory/intro regressions. Covered native success/cancellation/failure (simulated API), repeated activation, clipboard fallback/failure/absence, unsafe URLs, event switching, 1366/390/320px action adjacency and wrapping, keyboard/forced-colors focus, filters, reduced motion and Back restoration. Real clipboard readback also matched the saved organizer link at 1366/390/320px, without overflow or page errors. Initial run was 18/21 while a review correction changed fallback focus order; synchronized tests and final rerun passed. Source review’s keyboard-order finding is resolved. Final desktop and narrow/manual-fallback captures were inspected. `git diff --check` passed.

Evidence: ignored `data/share-event-2026-11-27/` (build/test logs, final screenshots, `live-check.json`). Limits: Chromium only; native OS share sheets and physical devices were not exercised. Existing API 5001 was verified against `data/tutorialsdojo-preview.sqlite3` with manual collection disabled; no database/backend change, collection, server restart, dependency change, deployment, commit or push.

**Post-task hook triage:** the generated `final-build/index.html` scan flagged the existing 13-vertex `.event-card.is-selected .date-day::after` underline. The same rule exists in earlier Compact/redesign source snapshots; main Explore renders no `.event-card` elements. Preserved that optional legacy styling and added only an `organic-clip-path` rule/file exception for this exact ignored verification HTML through the hooks CLI; source-level checks remain enabled. The targeted rescan has no findings. New Chromium selector checks confirmed 44 main cards, zero legacy cards in board/detail and one Share button; SHA-256 checks preserved runtime CSS and built HTML/CSS. No application changes or build/full-suite rerun for this config-only triage. Receipts: `hook-before.json` (text report), `hook-after.txt`, `hook-runtime-check.json`, `hook-protected.sha256` in the same evidence directory. Updated `.impeccable/config.json` and this handoff only.

## Provincial university source reconnaissance · November 27, 2026, Asia/Manila

At the user's request, researched **10 provincial university hubs**, starting with University of Batangas, and recorded **21 candidate entries / 20 distinct source pages**. [Structured recon and exact evidence](docs/provincial-source-recon-2026-11-27.json); regional working evidence is under ignored `data/provincial-source-recon-2026-11-27/`. University reports establish substantial past UB tech-event participation; these are reported turnout figures, not measured CommunIT reach or future demand. Other hubs: Baguio, Pampanga, Albay, Bacolod, Iloilo, Dumaguete, Cagayan de Oro, Iligan and Davao. Campus relationships are separated from mere proximity, and past activity from future announcements.

Recommended first qualification batch: **UB AWS Meetup group, GDG Baguio, GDG on Campus Holy Angel University, GDG on Campus Bicol University, GDG Bacolod, GDG on Campus USTP**. UB's December 2 announcement, Bacolod's November 28 event and future USTP entries demonstrate possible advance coverage, but venue/eligibility and normal collector acceptance remain unverified. UB's recurring group URLs returned web-tool cache misses; its individual Meetup announcement was readable. DEVCON chapter profiles are useful organizer leads, while DEVCON+ access remains unresolved. University news is often retrospective; historic attendance elsewhere does not establish a local event. GDG displayed timezone/date differences need normal primary-data checks.

**New verification:** resolved the current community profile (**18 enabled / 17 disabled**), read public primary pages and validated the JSON inventory, evidence URLs and first-batch references. None of the 20 exact candidate source URLs is directly enabled; generic discovery may still find their events, so no missed-event count is claimed. No collector, qualification trial, source admission, runtime/query change, database write, server restart, organizer contact, deployment or push. Application tests were not run for research-only artifacts and this handoff update. Remaining work: qualify the six recurring routes in isolated storage, then decide admissions; expand generic regional rotation beyond its current seven cities if implemented later. Source configuration hashes are recorded in the report.

## Impeccable directory upgrades · November 27, 2026, Asia/Manila

Applied all four priority upgrades from the saved design critique to main **5173**: section-aware result counts remain visible with Filters closed; directory metadata/footer and masthead timezone are at least 12px; listing/header/day spacing is tighter with full titles preserved; mobile details pair short facts and shorten excerpts at sentence/word boundaries. Full descriptions preserve supplied paragraphs and explicit bullets as escaped text. Review notes, supported facts, missing-field explanations and the uncropped cover remain before organizer actions. Hero layout/motion, shared controller, source facts and API are unchanged. No database, collector, backend, service, dependency, startup, push or deployment changes.

Application paths: `frontend/src/{explore-board.tsx,explore-board.css,intro-board.css,App.tsx,event-copy.tsx}`. Added `frontend/e2e/directory-polish.spec.ts`; synchronized the existing reduced-motion preference-switch test in `hero-showcase.spec.ts`. Updated AGENTS, DESIGN, `.impeccable/design.json` and the directory surface brief.

**New verification:** production build and **27 Chromium checks passed** across the focused directory/intro/showcase suites (320–1440px widths). Checked combined filters/closed context, keyboard/Escape, detail/Back/focus/scroll, cache/recovery, date grouping, long/missing text, larger detail type, escaped descriptions, reduced motion and missing/broken images. Initial 24/25 run exposed an asynchronous media-query test race; isolated recheck and synchronized full rerun passed. Same-response visual comparison at 1366×768 now shows **3 complete events instead of 2**; sampled 390×844 detail organizer link moved **244px earlier** (y1126→881.66) while retaining notes. No overflow/page errors in captured desktop/phone flows. `git diff --check` passed. No new detector suppression.

Evidence and exact changes: ignored `data/directory-upgrades-2026-11-27/README.md`, before/after captures/metrics, `application.diff`, build and test logs. Limits: Chromium only; physical devices/screen-reader audio not tested. Saved descriptions lacking original separators remain unguessed; the minor hidden-heading-order critique remains standing. Historical unused hero tokens remain as previously documented. RUN_LOCAL is unchanged because startup did not change.

## Tutorials Dojo enabled and Zoom fixed · November 27, 2026, Asia/Manila

At the user's request, added **`tutorialsdojo-luma-calendar`** to the community profile using the existing public-calendar adapter, `https://luma.com/tutorialsdojo?k=c`, expected identity `cal-5jFFDxA8Fo9JGsC`, 24-page budget and 45-day window. Isolated qualification accepted the Davao meetup and live Zoom webinar in three page checks with no deferrals. Enabled after qualification; the profile now has **18 request-eligible / 17 disabled routes**. This is explicit publisher admission following the benchmark, not a blind discovery score or automatic candidate promotion. No individual event seeds; original benchmark remains frozen.

`backend/luma.py` now recognizes explicit `zoom` alongside `online`, `virtual` and `meet`, using the same types for community admission and attendance format. CTF format also recognizes Zoom while its admission gates remain unchanged. The webinar is retained as international online / Upcoming while live, with geographic eligibility still reviewed and price/deadline unknown. Unknown location types or a mere Zoom mention do not establish attendance. General traversal of other ownership-only calendar links remains unchanged. [Detailed results](docs/tutorialsdojo-zoom-2026-11-27.md).

**New verification:** **963 backend tests passed**, including Zoom calendar-to-storage/API and live-to-Past lifecycle, restrictions, strict defaults and CTF regressions. Corrected one new-test expectation to backend `finished` (public Past) before the successful full rerun. Live Chromium confirmed one webinar card, detail and organizer link with no page errors. `git diff --check` and all protected-file hashes passed. No frontend code/build/full browser-suite change. Evidence: ignored `data/tutorialsdojo-zoom-2026-11-27/`. Changed Luma parser, two existing test modules, community configuration, source guidance, AGENTS and RUN_LOCAL.

**Current preview:** copied the earlier saved database to **`data/tutorialsdojo-preview.sqlite3`**, collected only the newly qualified source through the normal CLI with full profile reconciliation, and restarted API **5001**, recorded PID **12683**, with the existing local profile and manual collection off. Reverify before stopping. Main **5173** now returns **65 public records / 44 Upcoming** at verification, including **TD Webinars Episode 1: Agentic Labs** as live/online. Freshness **November 27, 10:47 PM PHT**. Earlier snapshots, absent main DB, default configuration/index and frozen benchmarks are unchanged. The frontend process was not restarted. No installed service, schedule, deployment, commit or push changed; future collection must use the community profile.

## Tutorials Dojo webinar benchmark · November 27, 2026, Asia/Manila

Benchmarked `https://luma.com/zoeu1fg2` against the unchanged four enabled Luma routes plus one bounded native-search continuation, in fresh isolated storage. **0/1 public listing; 1/1 link present in independently fetched content; 0/1 queued event; direct parser rejects it.** Generic search found a different Tutorials Dojo Davao event and fetched its presenting calendar for ownership verification. That calendar contains an extractable webinar link, but verification-only calendar reads do not enqueue its other events. The direct check separately exposes `location_type: zoom` missing from the community parser's online-type whitelist. An offline single-field counterfactual accepts `online`; it was excluded from scoring and never saved as event evidence.

Reference: **TD Webinars Episode 1: Agentic Labs**, Luma ID `evt-4dWjoCOLH3KlM2h`, Zoom, **November 27, 10:00–11:30 PM PHT**. Collection ran **10:36–10:38 PM PHT**, already during the event; no pre-start discovery claim. All twelve native queries succeeded, the continuation resumed 37 URLs, and the final normal API returned HTTP 200 with 22 unrelated listings. The prior saved snapshot has no reference record or discovery trace. No API was listening on 5001 at the initial check; the separate local-startup checkpoint below records the concurrent preview launch.

**New verification:** 174 targeted tests passed; no backend/configuration changes, source admission, preview collection/restart or frontend work by this benchmark. Full suites not rerun. Runtime code/configuration and frozen benchmark hashes are unchanged. The documented preview's SQLite physical hash changed during the interval, but all ten tables compare row-identical against its initial read-only backup; cause not independently established. Other protected snapshots/main absence passed checks. `git diff --check` passed. [Benchmark report](docs/benchmark-luma-zoeu1fg2-2026-11-27.md), [machine result](docs/benchmark-luma-zoeu1fg2-2026-11-27-results.json); ignored captures/scripts/databases/tests under `data/benchmark-luma-zoeu1fg2-2026-11-27/`. Remaining work, not implemented: recognize evidenced Zoom attendance consistently and qualify bounded traversal of verified calendar event links without automatically enabling publisher monitors.

## Local instance started · November 27, 2026, Asia/Manila

Started the requested local main app at **http://127.0.0.1:5173**, backed by **127.0.0.1:5001** using the existing populated `data/deduplicated-preview.sqlite3` and `data/local-preview-sources.json`; manual collection remains disabled. The saved database passed SQLite quick-check with 66 events and 69 announcements before startup. No discovery ran. The main database remains absent; no installed services or deployment changed.

System Node is 18, so installed checksum-verified official **Node 22.23.5** under ignored `.tools/`, with `.tools/node` pointing to that runtime. RUN_LOCAL now documents selecting it. Both servers run detached with logs and PID files under ignored `data/local-instance-2026-11-27/`: backend PID **10999**, frontend npm parent PID **11097**. Reverify these processes before shutdown; terminate the backend PID and the frontend process group (whose ID is the npm parent PID) to stop this detached instance.

**New verification:** direct backend health/events and the frontend-proxied API returned HTTP 200. A live Chromium smoke check confirmed the CommunIT title, visible intro, **64 public records / 43 Upcoming cards**, and no page errors. Evidence: `data/local-instance-2026-11-27/{verification.json,startup.png,backend.log,frontend.log}`. Saved page-verification freshness remains **November 26, 2026, 9:26 PM PHT**; startup did not reverify event sources. No application code changed; build and regression suites were not rerun for this startup-only task.

## Showcase hook triage · November 26, 2026, Asia/Manila

Reviewed the single flat-type-hierarchy finding on ignored `data/showcase-hero/reference.html`. This is an external prototype capture, not a frontend import; its original relative CSS names differ from the retained `reference-` filenames, so standalone detection incorrectly sees 16px headings. Added one rule/file-scoped `ignore-value` exception in `.impeccable/config.json`; no file-wide or global suppression. The targeted scan now reports zero primary findings. Its unrelated reference-color advisory remains unsuppressed.

Refreshed `.impeccable/design.json` for the decorative showcase, plain scroll invitation, poster shadow and continuous/pause-aware motion; removed the retired CTA example and entrance-animation metadata. Validated nine component examples and their token references. Preserved DESIGN.md and the reference HTML by SHA-256, as this was a sidecar-only refresh. DESIGN.md's historical unused intro-action/display tokens and older overview motion bullet remain outside this metadata-only change; the current hero layout/motion prose is authoritative. Evidence: ignored `data/showcase-hero/hook-{before,after,metadata-check}.json` and refresh script. `git diff --check` passed. No runtime changes; browser/build suites were not rerun for metadata/configuration only.

## Decorative opening event showcase · November 26, 2026, Asia/Manila

Main **http://127.0.0.1:5173** now uses the user’s Event showcase reference for the opening only. The pale-blue full-viewport hero includes its normal-flow masthead; desktop places the requested navy/cobalt headline and supporting copy left of a wider artwork column, and phones stack them. Upcoming artwork comes from the existing loaded public board, with up to five distinct usable posters, no new event request, no sample records and no backend change. Posters continuously follow a shallow arc with a 10.5-second center-to-center pass and seamless wrap. Shared date/location helpers supply plain captions; unknown fields are omitted. Caption rows share a stable grid footprint. Broken images are excluded, one poster is static, and zero posters leaves the intro and native scrolling usable. Reduced motion is static; hidden/offscreen animation pauses at the same phase.

**Final user refinements supersede the original CTA/title-link requirements:** removed Explore events and replaced it with a subtle “Scroll to discover what’s next” invitation. The showcase is decorative only: caption titles are plain text, with no click action, link arrow or keyboard target. Existing listing selection/detail/Back and filters remain authoritative and unchanged. The previous prototype was inspected read-only with the owner’s explicitly approved temporary access; no prototype publishing or access configuration changed.

Changed application files: `frontend/src/intro-board.tsx`, `intro-board.css`, new `hero-showcase.tsx`. Tests: new `frontend/e2e/hero-showcase.spec.ts`, updated intro expectations and a synchronization fix in `explore-board.spec.ts` (wait for the existing directory entrance before measuring scroll restoration). Updated AGENTS, DESIGN and the intro surface brief. No shared controller, directory implementation/CSS, backend/database, collector, service, dependency, deployment, commit or push changes in this task.

**New verification:** TypeScript/Vite production build and **20 Chromium checks passed**. Verified required 1366×768 and 390×844 first viewports without horizontal overflow; a 390×568 screen and doubled hero text grow naturally. Saved-data listing screenshots before/after are pixel-identical at both required sizes. A real-time full five-event cycle plus further handoff confirmed the wrap, loaded artwork, caption sequence and stable hero/caption dimensions. Automated checks cover continuous progression, offscreen pause/resume, simulated hidden-tab pause/resume, reduced motion and preference changes, single/broken/missing artwork, decorative-only markup, native scrolling, filters, detail/Back/focus, refresh failure and cache behavior. Earlier runs exposed a hidden-slot motion assertion and an existing entrance-animation timing race; corrected the tests and reran the complete suite successfully. Scoped independent source/visual review disposition: **ship**; no required fixes.

Evidence: ignored `data/showcase-hero/` (reference captures, source baselines, saved public response, desktop/mobile and edge captures, motion samples/contact sheet, before/after listing images, build/test logs and review). `git diff --check` passed. Limits: Chromium only; actual background-tab behavior is supported by visibility listeners and tested with a simulated visibility event, not OS tab switching. Physical devices, other engines and screen-reader audio were not tested. Reduced-motion/static and long-text screenshots were inspected. Existing historical checkpoints below remain dated evidence.


Last updated: **November 28, 2026, Asia/Manila**.

Read [AGENTS.md](AGENTS.md) for durable rules and [RUN_LOCAL.md](RUN_LOCAL.md) for setup and checks. This is current implementation context, not a claim about running processes or live source availability. Superseded checkpoints are in the [archived November 23–24 handoff](docs/archive/project-context-2026-11-24.md); the [archive index](docs/archive/README.md) records artifact locations and preservation decisions.

## Verified directory duplicates · November 26, 2026, Asia/Manila

Fixed the two **KIRO: TOKEN MAXXING** cards reported by the user. They were separately saved from Meetup and Cebby, with different site identities but matching verified event details. New `backend/event_duplicates.py`, called by the existing `backend/db.py` read projection, folds a web-directory copy into a uniquely matching Meetup event only with cited title/organizer, substantial identical description, exact timezone-aware start/end, PH city and named venue agreement. Conflicting street addresses, distinct platform IDs, ambiguous matches, missing evidence and unconfirmed/date-only schedules stay separate. Matching is intentionally limited to these strong in-person Meetup/web cases. The platform's facts and action link win; both announcements, event rows and revisions remain intact. Later divergent revisions stop matching without destroying history.

**New verification:** **956 backend tests passed**, including 21 synthetic mirror/API tests and existing CTF/Meetup regressions. The actual saved projection now has one KIRO card with both source announcements. Live API comparison confirms all other records and listings freshness unchanged. Chromium confirmed one search result, working detail and the Meetup organizer link, with no page errors. `git diff --check` and protected-file hashes passed. No live collection or frontend change/build; full browser suite not rerun. Evidence: ignored `data/directory-dedup-2026-11-26/` (tests, before/after API, projection, browser JSON/screenshot and process log).

**Current local preview:** API 5001 restarted with copied **`data/deduplicated-preview.sqlite3`**, existing local profile and manual collection off; recorded PID **282168** must be reverified before use. Main 5173 returns **64 public listings / 46 Upcoming** at verification, including Grok. Original stored event/announcement counts remain 66/69. Earlier preview snapshots, absent main DB, default configuration/index and frozen benchmark artifacts are unchanged. Updated AGENTS and RUN_LOCAL. No deployment, installed service, schedule, commit or push change.

## Free regional search and Grok discovery · November 26, 2026, Asia/Manila

Implemented the user's free-only backend discovery expansion. The community profile now enables anonymous native Luma Tech/AI search: six generic queries per run, interleaving a rotating PH city, nationwide and worldwide-online searches. Manila, Cebu, Davao, Baguio, Iloilo, Bacolod and Cagayan de Oro rotate across seven Manila dates. Web month/year templates advance with the current 45-day window and have date-free variants; native searches are date-free with existing primary-page date gates. Up to 80 recently deferred supported URLs resume before fresh results on the next invocation using the same database. Search provides discovery hints only; normal verifiers, budgets, cooldowns, storage and API remain authoritative. The community profile has 17 request-eligible / 17 disabled routes. Separate keyless web search stays disabled after six completed queries and 40 primary checks produced zero accepted events.

**Grok is now independently discovered**, superseding the earlier discovery gap: the generic Philippines / AI search returned the changed URL and title **Grok Bot x Notion: Manila Build Meetup**. Its stable Luma ID `evt-uz1LZa3qUU9dVkz` matches the original reference. Deferred in the first run, verified in the second, it is PH / Upcoming. No benchmark URL, title, calendar or expected identity entered runtime discovery. Two isolated native runs retained 20 Upcoming events, 13 beyond the populated baseline, including Davao and Cabadbaran. This is source qualification plus a known-reference regression check; frozen benchmark scores remain unchanged. [Detailed results and limits](docs/search-discovery-2026-11-26.md).

**Local preview updated:** copied the preceding preview to `data/search-refreshed-preview.sqlite3`, reproduced both generic collection runs, and restarted only API 5001 with this new snapshot and `data/local-preview-sources.json`; manual collection remains off. Recorded PID **281283** must be reverified before stopping. Main **5173** now serves **65 public listings / 47 Upcoming**, including Grok, with freshness **November 26, 2026, 9:26 PM PHT**. Both earlier preview snapshots, absent main DB, default CTF configuration/index and benchmark files passed hash preservation checks. No installed service, schedule, deployment, commit or push changed.

**New verification:** **935 backend tests passed**, then **42 focused tests passed** after source admission. A live Chromium smoke check confirmed the frontend-proxied API, Grok search/card/detail and its current organizer link, with no page errors. `git diff --check` passed. Evidence: ignored `data/search-expansion-2026-11-26/` (qualification/continuation reports, saved databases, tests, browser check/screenshots, process log and protected-file checks). No frontend code change; full browser suite/build not rerun. Changed `backend/{opportunity_queries,luma_search,opportunity_search,collect,source_index}.py`, two new test modules, community configuration, source guidance, AGENTS and RUN_LOCAL. Remaining limits: the public Luma search surface is undocumented and bounded; partial runs do not guarantee complete regional/online coverage. The separate keyless provider remains unqualified; Grok's structured null-ticket-price discrepancy remains unresolved.



## Single-row desktop filters · November 26, 2026, Asia/Manila

At the user’s request, the main directory now places count, Filters, search, interest, attendance and all four section tabs on one line at viewport widths of 1200px and above. The drawer flexes to available space with more compact desktop control typography; active-filter count and Clear filters also fit. Below 1200px, existing wrapped layouts remain so phone controls stay readable. Changed only scoped rules in `frontend/src/intro-board.css` plus design/surface guidance and this handoff.

**New verification:** TypeScript/Vite build passed; live Chromium checks at 1440/1365/1200/1024/390/320px passed. Verified shared vertical centers on desktop, no horizontal overflow before/after search, dropdown opening and nested Escape/focus. Visually inspected the 1365px result. Evidence: ignored `data/inline-filters/` (build/check logs, JSON and six screenshots). `git diff --check` passed. Full browser suite and other browser engines were not rerun for this CSS-only change; no backend/data/service changes.

## Intro adopted on main · November 26, 2026, Asia/Manila

The user selected the FDE-inspired preview for the main app. **http://127.0.0.1:5173** and normal production builds now render IntroBoard: full-viewport animated introduction, native scrolling into the saved event directory, and no visible calendar. Search, interest, attendance and all four sections stay inside Filters. Reading hides the intro; Back retains filters, card focus and scroll. Renamed `intro-preview.tsx`/`.css` to `intro-board.tsx`/`.css`, component/root class to IntroBoard/intro-board, and statically imported it from `main.tsx`. No intro preview flag is required. The running 5176 server now serves the same adopted app; optional 5174 legacy comparisons remain separate.

**New verification:** production TypeScript/Vite build and **17 Chromium checks passed** (five intro plus 12 existing directory checks), covering 1440/1024/390/320px, loading/error/cache/empty states, filter retention, keyboard section navigation, dates/geography, native scroll, focus, details/Back and reduced motion. Main saved-data captures at all four widths show 37 Upcoming, no browser errors/overflow and no visible calendar. Source comparison confirms the adopted TSX/CSS are unchanged from the approved preview apart from promotion names. A separate actual production-bundle smoke check on temporary 5177 confirmed the intro, filters and 37 saved listings; that temporary server was stopped. Evidence: ignored `data/intro-adoption/` (source snapshots, build/tests logs, capture report/screenshots, production.json).

Changed the entry, renamed intro implementation/test files, and updated design documentation, AGENTS, RUN_LOCAL, adopted-preview notes and this handoff. No shared controller or backend/database changes, collection, service restart, deployment, commit or push. Chromium only; physical devices, screen-reader audio and other engines were not tested. Prior preview review was ship; adoption preserves that reviewed visual implementation. Root DESIGN.md, sidecar and three surface briefs now describe the adopted intro. Documenter validated token references, nine component examples/CSS, narrative consistency and target paths, preserving the unrelated reference-detector exceptions.

## Design hook reference triage · November 26, 2026, Asia/Manila

Reviewed seven font findings in two ignored `data/intro-preview/reference/` assets. Their original FDE Dojo URLs are recorded in `observations.json`, and the frontend does not import these captures. Added seven exact rule/value/file exceptions through `impeccable hooks ignore-value`; no global rule/file suppression and no font addition to CommunIT. Preserved both captures and DESIGN.md by hash. Refreshed `.impeccable/design.json` from the current design, correcting its search example to the implemented 44px minimum and updating wordmark/filter-tray metadata; checked narrative parity and nine valid component references. The targeted detector reports **zero primary findings**. Its 98 additional advisory findings remain unsuppressed because they describe external reference assets outside this seven-finding task. Evidence: `data/hook-triage-2026-11-26/`. `git diff --check` passed. No application, backend, database or service change; browser/build/backend suites were not needed or run for this metadata-only triage.

## FDE-inspired intro preview · November 26, 2026, Asia/Manila

**http://127.0.0.1:5176** now serves the optional `VITE_INTRO_PREVIEW=1` proposal. User requested the FDE Dojo Academy reference, an introductory first screen, animations and scrolling into the directory; follow-up removes the calendar. The preview uses a full-viewport pale-blue intro, CommunIT identity, centered navy/cobalt headline, concentric SVG linework, staggered entrance and native-scroll transition into the real saved event board. Explore events focuses/scrolls to the directory. All four sections stay inside Filters with search, interest and attendance. Event reading hides the intro; Back restores card focus and document scroll. Reduced motion disables animation; no timed loading gate or intercepted scrolling. Main 5173 remains unchanged, including its existing calendar; calendar removal is scoped to the active preview request.

The explicitly invoked REA skill was read, but no REA server tools or CLI were available. Used direct Chromium/public-style inspection instead, retaining observations, downloaded public assets and screenshots in ignored `data/intro-preview/reference/`; these are browser observations, not REA Evidence. Reference curtain, line-rise timings and settled hero are recorded in [preview notes](docs/intro-preview/README.md). No reference branding, partner claims or implementation bundles ship in CommunIT.

**New verification:** production TypeScript/Vite build and **five Chromium checks passed** covering 1440/1024/390/320px, first-viewport separation, CTA focus/scroll, filters, sections, details/Back, native wheel scrolling and reduced motion. Live saved-board captures show 37 Upcoming, no errors/overflow and no visible calendar. Main 5173 smoke check confirmed no intro wrapper. Impeccable first-viewport checks passed desktop/mobile after pointing its browser setting at the existing Playwright executable; detector returned no findings. Independent visual review: **ship**, no material fixes. Evidence: ignored `data/intro-preview/` (logs, captures, test report, reference observations, review.md). Other engines, physical devices, screen-reader audio and live reduced-motion preference changes were not tested.

New `frontend/src/intro-preview.tsx`/`.css`, dev-only entry branch in `main.tsx`, and `frontend/e2e/intro-preview.spec.ts`. Updated RUN_LOCAL, AGENTS and this handoff; scoped preview documentation preserves the main root design system. Running Vite uses 5176 and existing API 5001; no backend restart, collection, database writes, deployment, commit or push.

## Introductory brand and unified Filters · November 26, 2026, Asia/Manila

The latest user refinement removes the navbar and replaces the promotional discovery heading with the large CommunIT logo/name above the existing meetups/workshops and geography description. The description stays visible on phones. Philippine Time context is now in the footer. Upcoming, Past, Needs confirmation and Archive now live inside the same Filters tray as search, interest and attendance. The section row hides with the tray, stays mounted for valid tab/panel references, and preserves selection and keyboard navigation. This supersedes the preceding navbar and externally visible section layouts.

Changed ExploreBoard TSX/CSS, existing responsive browser checks and design/guidance documents. **New verification:** production TypeScript/Vite build passed. Eight unchanged board/navigation/detail/cache checks passed; the four responsive reveal checks passed after correcting the geometry assertion to use document coordinates (native viewport scrolling is not a content-layout shift). Captures at 1440/1024/390/320px show no page errors or horizontal overflow; desktop and narrow-phone views were visually inspected. Evidence: ignored `data/brand-filter-layout/` (build, original test and rerun logs, captures and report). Chromium only; physical devices and other browser engines were not tested. No backend, collection, database, service or deployment changes.

## Search inside Filters · November 26, 2026, Asia/Manila

Moved search from the navbar into the existing Filters reveal beside the event count in the main app (5173). The navbar now contains brand/tagline and Philippine Time. The 680px desktop tray places search before interest and attendance; phones stack search above the two dropdowns. Closing the tray preserves the query, which counts toward the active-filter badge; Clear filters still resets all three controls. This supersedes the navbar-search placement in the earlier checkpoint below.

Changed ExploreBoard TSX/CSS, updated existing browser checks, and reconciled AGENTS, RUN_LOCAL, root design/sidecar and surface briefs. **New verification:** production TypeScript/Vite build and 12 Chromium checks passed, including query retention and the active count at 1440/1024/390/320px. Live saved-board captures at all four widths show no browser errors or horizontal overflow; desktop, tablet and narrow-phone renders were visually inspected. Evidence: ignored `data/search-drawer/` (logs, screenshots, capture report). Other browsers and physical devices were not tested. No backend, database, collection or service changes.

## Local preview refreshed and restarted · November 26, 2026, Asia/Manila

At the user's request, copied the original saved snapshot read-only into **`data/refreshed-preview.sqlite3`**, ran the complete enabled community profile through `data/local-preview-sources.json`, and restarted only the identified local preview backend on **5001** with the current code and this copy. The frontend on **5173** remains connected to that port. Manual collection stays disabled. The recorded new PID is **267624**; inspect the current command/environment before stopping it. `RUN_LOCAL.md` now gives the exact refreshed-database restart command. The original `data/local-preview.sqlite3`, absent main database and deployment source configuration/index are hash-verified unchanged.

**New verification:** collection finished at **2:36 AM PHT** with **14 successful and two partial enabled routes**; 17 disabled routes stayed disabled. Devpost retains unreadable-country-exception failures and its 50-page cap; online conferences reached its eight-page cap. Both direct API and Vite proxy returned **52 public records, including 37 Upcoming** (previously 41 public / 26 Upcoming), with retained event-page freshness **November 26, 2026, 2:36 AM PHT**. Grok is still absent from generic discovery; its separate reference database was not merged or used as a discovery seed. The original snapshot's historical records remain preserved in the new copy.

A live Chromium check verified the real site, Refresh saved listings, 37 Upcoming cards and the November 26 footer, with no page errors. The first browser attempt used an incompatible system Node; reran with existing Node 22. A footer selector initially matched only its label, then was corrected to the containing element and passed. No application code change was needed. Evidence: ignored `data/preview-refresh-2026-11-26/` (collection report/log, API before/after, browser check/board capture, backend log/PID, preservation verification). `git diff --check` passed. No new unit-suite/build run for this operational refresh; no main database, installed service, schedule, deployment, commit or push changes. Reload the browser or use Refresh saved listings to pick up the refreshed response in an already-open tab.

## Navbar and inline filter reveal · November 26, 2026, Asia/Manila

Applied the user’s requested navigation layout to the main app on **http://127.0.0.1:5173**. Removed the sidebar and its desk decoration. A white top navbar now contains the CommunIT logo/name, tagline, search and Philippine Time context. Removed the Visual/Agenda switch and Agenda rendering rules; the artwork-led listings remain. **Upcoming / Past / Needs confirmation / Archive** now form a horizontal segmented tablist on the right of the results bar, with their existing counts and keyboard behavior.

A **Filters** button beside the live event count reveals **Browse by interest** and **How to attend** to its right with a 200ms entrance. At narrower widths the controls wrap; on phones they occupy a full-width row with the section tabs beneath. The drawer starts closed and retains applied values when closed. Active filters are counted on the button; Clear filters stays available while active. Escape first closes an open dropdown, then closes the drawer and returns focus to Filters. Existing dropdown selection, focus return, chip navigation, outside dismissal, reduced motion and evidence/data rules are reused. Search remains in the navbar; event reading and Back restoration are unchanged.

**New verification:** production TypeScript/Vite build and **12 targeted Chromium checks passed**, covering all four widths (1440, 1024, 390 and 320px), filtering, drawer open/close, retained selections, nested Escape, focus, overlay geometry, section navigation, empty/cache/error states, date grouping and detail/Back. Live saved-API captures at those widths show 26 Upcoming listings, no page errors/horizontal overflow, and working Back focus. Reviewed closed/open controls, settled dropdowns and reading views. Both initial/final Impeccable layout scans returned no deterministic findings; `git diff --check` passed. Independent layout review: **ship** at the requested scope, with no material fixes. Root design frontmatter/sidecar, nine component examples, narrative and target paths passed documenter validation. Evidence: ignored `data/navbar-layout/` (current build/tests logs, capture script/JSON, board/filters/dropdown/detail PNGs, layout-scan.json).

Changed `frontend/src/explore-board.tsx`/`.css`, the main board browser tests, design/surface documentation and AGENTS/RUN_LOCAL/handoff. No shared controller, backend/database, collection, service/port, publishing, commit or push changes. Existing saved data was not reverified from sources. Chromium-only; physical devices, screen-reader audio, other engines and the full historical suite were not tested.

## City-title location rule and Grok recheck · November 26, 2026, Asia/Manila

Community Luma offline events now use their own Philippine-city plus event-format title as sufficient PH scope, unless explicit foreign/conflicting location evidence overrides it. Hidden-address metadata is no longer required for that title fallback. The retained title citation establishes geography, not an exact venue. A separate venue review note leaves a confirmed schedule in Upcoming; fresh successful verification clears the former country-uncertainty flag through normal revisions without duplicating the event. This supersedes the hidden-title Needs confirmation policy in the earlier discovery checkpoint below. CTF gates and online scope remain unchanged.

**Live Grok result:** the supplied page and matching public calendar were fetched successfully. **Grok Bot Manila: Build Night** is accepted as **PH / Upcoming**, with its exact venue unconfirmed, through the normal parser/storage/public API. This was a separate known-reference check, not automatic discovery. A fresh generic trial of the configured Luma route made **42 page checks and accepted eight other events; Grok was absent**. Keyless search returned **HTTP 429** on its first query (842-second retry), so subsequent queries were skipped. Search remains disabled; no reference URL/title/calendar was added to runtime discovery. Original benchmark scores remain frozen. The latest prior trial supplied cooldowns and contained zero events, so trial novelty counts are not comparisons against the populated preview.

**New verification:** **907 backend tests passed**, including title matching, foreign overrides, missing hidden-address flags, normal API/revisions and upgrading legacy location leads. A separate normal API check against a copy of the live reference database returned HTTP 200 and the PH Upcoming record. Protected-file hashes and `git diff --check` passed. Evidence: `data/title-location-2026-11-26/` (full test log, generic trial database/report, separate reference captures/database, API response and verification.json); [readable result](docs/title-location-2026-11-26.md). Changed `backend/{event_location,luma,verification}.py`, `tests/test_discovery_expansion.py`, AGENTS and this handoff. No main/preview database change, service restart, frontend change/check, source configuration change, commit, push or deployment. The running saved board has not gained this event. Remaining gap: an independent discovery route must encounter its URL; exact venue and the previously noted explicit-free/null-ticket price discrepancy remain unresolved.

## Explore Visual adopted as the main app · November 26, 2026, Asia/Manila

The user selected the preview’s **Visual** layout and asked to apply it to the main files. **http://127.0.0.1:5173** and ordinary production builds now render Explore, with Visual selected initially and Agenda available. Renamed the implementation to `frontend/src/explore-board.tsx`/`.css`; `main.tsx` statically imports `ExploreBoard` without an Explore preview flag. The earlier 5175 server now serves the same adopted main design. The optional 5174 comparison retains its legacy presentation. The shared board controller, data/evidence paths and canonical base CSS were unchanged in this adoption.

Promoted the adopted design to root **DESIGN.md** and `.impeccable/design.json`, updated the surface briefs, reconciled AGENTS and RUN_LOCAL, and marked the proposal record as adopted. The former root Compact design files are preserved under ignored `data/explore-adoption/`. Renamed the current browser suite to `e2e/explore-board.spec.ts` and removed its preview-only skip; the normal main-app checks now run without a test feature flag. Root design YAML, token references, sidecar/narrative and paths passed documenter validation.

**New verification:** production TypeScript/Vite build and **14 Chromium checks passed** (eight current main-board checks on 5173, six optional comparison checks on 5174). All eight before/after screenshot pairs—board and detail at 1440, 1024, 390 and 320px—are **pixel-identical** to the selected preview, using the same saved public response and fixed browser-only desk choice. Captures show 26 Upcoming listings, no page errors/overflow, Visual selected by default and Back focus restored. A separate unmocked smoke check exercised both the main development app and actual production bundle, including Visual default, Agenda and detail/Back. The production artifact was served temporarily on 5176 for that check, then stopped. Evidence: `data/explore-adoption/` (build/test logs, before/after captures and JSON, pixel comparison, production-check.json). `git diff --check` passed. Fresh Impeccable adoption review: **ship**, no material fixes; independently confirmed all eight pixel comparisons.

This adoption changed frontend entry/presentation filenames, the current test entry and design/guidance/handoff files only. No backend/database edits, collection, backend restart, external deployment, commit or push. Concurrent backend work was preserved. Verification is Chromium-only. Earlier Compact-specific suites retain historical layout selectors and must target the legacy comparison; the full historical suite is not a current-main gate and was not run. RUN_LOCAL names the current targeted suite.

## Broader online scope · November 26, 2026, Asia/Manila

The user selected **worldwide online events plus PH in-person events**. `sources.community.json` now opts supported community adapters into `online_scope: public`, propagated by the source loader to opportunity directories/search, community Luma and MLH while leaving the default CTF/deployment configuration unchanged. Luma, structured Meetup/GDG/conference pages, Devpost and MLH no longer require explicit worldwide wording when their own primary evidence establishes online attendance. Geographic eligibility remains unknown with a public review note; confirmed upcoming timing retains Upcoming placement. Affirmative later access evidence clears the note through normal revisions. Known geographic exclusions, required unreadable evidence, unknown attendance mode and foreign physical/hybrid venues do not gain admission through this relaxation. No new worldwide, price or signup facts are inferred.

Two generic international-online query templates supplement the four regional templates (eight results per query, forty shared page checks, daily rotation). Search remains disabled after the previously recorded quota failures; this task did not establish new provider availability. Newly proposed publisher trials inherit the community online scope. The Grok reference is an in-person event, so this change does not solve its outstanding discovery gap or upgrade its hidden venue to a confirmed location.

**New verification:** **901 backend tests passed**, including 18 new scope tests and normal API collection/projection/revision checks in isolated fixtures. Covered relaxed versus strict behavior, explicit restrictions, foreign physical/hybrid rejection, speaker-country and age-only wording, default CTF isolation, unknown eligibility visibility and later clearing. `git diff --check` and protected-file hash checks passed. Evidence: ignored `data/online-scope-2026-11-26/` (`tests-full.log`, `scope-tests.log`, `existing-tests.log`, `protected-before.json`, `verification.json`). Changed `backend/{source_index,luma,opportunity_pages,devpost,mlh,verification,discovery_trial}.py`, new `online_scope.py` and tests, community configuration and guidance/handoff. No live collection, preview/main database edit, service restart, frontend change/build/browser run, benchmark rescore, commit, push or deployment. Future collection with the community profile is required to populate additional online records; the running saved board was not refreshed.

## Full Explore layout preview · November 26, 2026, Asia/Manila

The user requested a complete layout replacement, using the previously cited Framer, Three.js, Skiper UI and React Bits references, on a separate port. **http://127.0.0.1:5175** now serves the opt-in **Explore** proposal (`VITE_EXPLORE_PREVIEW=1`). It replaces the permanent list/detail split with a dark section rail (horizontal on smaller screens), full-width chronological browsing, Visual/Agenda layouts and a dedicated event reading view. Desktop uses a large discovery heading beside the real filtered Manila week; phones use a compact heading and aggregate weekly summary so the first event is fully visible in 844px. Topic geometry is authored SVG, not an official event poster. Detail reading puts artwork/schedule beside supported facts, with source uncertainty and organizer actions retained. Back/Escape restores board focus and scroll at all sizes.

`frontend/src/App.tsx` now exposes its existing board controller to an optional presentation; classification, ordering, dates, filters, cache, refresh and evidence-backed components are shared. New `explore-preview.tsx`/`.css` load dynamically through `main.tsx` only in development with the explicit flag. **Compact on 5173, the earlier comparison on 5174, canonical CSS and root DESIGN.md remain unchanged.** The replacement design is scoped to [docs/explore-preview/DESIGN.md](docs/explore-preview/DESIGN.md) and its own sidecar. AGENTS and RUN_LOCAL record this preview boundary and startup. The scoped design frontmatter/sidecar, token references and examples passed the documenter’s validation; `git diff --check` passed. This task made no backend/database changes, collection, service restart, deployment, commit or push; concurrent backend work was preserved.

**New verification:** production TypeScript/Vite build; **43 existing main-app Chromium checks and eight new Explore checks passed**, plus a four-check canonical notice rerun after the final optional context-label change. Covers filtering/reset/empty states, Visual/Agenda, keyboard sections, reading/Back focus and scroll, saved-data refresh failure, cold error/Retry, valid empty cache, Manila rollover, unresolved dates and separate geography. An initial date fixture lacked its required timezone; corrected the fixture and reran successfully without changing date logic. Live saved-API captures at 1440, 1024, 390 and 320px show 26 Upcoming records, no page errors/overflow, and restored Back focus. Live touch-chip sizing, forced-colors overflow, reduced motion and main-app isolation checks also passed. Final build assets contain no Explore or comparison UI. Backend 5001 was verified still using explicit `data/local-preview.sqlite3`, manual fetch disabled.

Final Impeccable verdict pass: **ship**, scoped to its two material fixes—earlier phone listings and removal of the detail eyebrow—both resolved, with no visible correction regressions. Eight completed board/detail captures are the visual evidence; the separate Impeccable shot tool captured opening/loading states and was not used to judge completed screens. Evidence: ignored `data/explore-preview/` (build, main regression, final preview and notice logs, screenshots, capture metrics) and `.impeccable/review/explore-final/`. Chromium-only; no physical devices, screen-reader audio, other engines or full historical frontend suite were checked. Existing saved listings were not reverified against sources. The preview is a proposal, not an adopted replacement or a public deployment.

## Backend discovery expansion · November 26, 2026, Asia/Manila

Implemented four backend improvements: public Luma Manila AI/Tech category roots and live list-shape parsing; saved identity-matched calendar candidates plus an isolated qualification CLI; narrower platform/region search with daily query rotation; and conservative event-location handling for hidden venues. Public directory incompleteness is reported. Hidden city-title leads remain Unspecified and appear under Needs confirmation; affirmative location revisions clear the flag, failed refreshes preserve it, and CTF behavior is unchanged. Existing collector/storage/API paths remain in use.

**New verification:** **883 backend tests passed**; normal API returned HTTP 200 with eight saved trial events in an independent validation copy; public diagnostics stayed unavailable. The live Luma trial made 42 page checks and verified eight Upcoming events, including three identities absent from the 42-event preview, all reached through the added category roots. Eight discovered calendars were tested: three returned already-covered verified events and five returned none. Their proposals remain disabled. Narrowed search verified three already-covered events before HTTP 429; a later rotated trial was also rate-limited. Search stays disabled pending incremental coverage and provider availability. The profile remains 16 enabled/17 disabled routes; only the existing Luma route gains roots/budget (60).

The supplied Grok Bot event was **not discovered by generic live trials**. A separate frozen-capture parser regression now retains it as an unconfirmed-location lead; this is not fresh verification or discovery credit. No benchmark title, event URL or reference-derived calendar entered runtime inputs, and original scores/artifacts remain unchanged. Exact-venue and explicit-free/null-ticket gaps remain unresolved. See the [implementation and qualification report](docs/backend-discovery-2026-11-26.md) and [results](docs/backend-discovery-2026-11-26-results.json); ignored evidence and useful snapshots are under `data/backend-discovery-2026-11-26/`.

Changed `backend/{luma,opportunity_pages,opportunity_search,collect,verification}.py`, added `luma_discovery.py`, `event_location.py`, `discovery_trial.py` and synthetic tests, and updated `sources.community.json`, source-admission docs, AGENTS and RUN_LOCAL. Hash verification preserved the preview, absent main database, deployment source config/index and frozen benchmark reports; `git diff --check` passed. No full-profile collection, preview ingestion, service/schedule change, frontend change/check, commit, push or deployment. Concurrent frontend/design work was preserved. Future work is incremental publisher/search qualification and additional permitted discovery surfaces; the CLI emits disabled proposals instead of claiming exhaustive coverage.

## Compact adopted as the main app · November 26, 2026, Asia/Manila

The user selected **Compact** and clarified that “live version” means the main local app on **http://127.0.0.1:5173**, not an external deployment. Merged the selected presentation into canonical `frontend/src/styles.css`: cool gray ground, tighter separated rows, 44×52px thumbnails, 15px desktop/14px phone event titles, a 29px notice title and 170px detail cover. Phone metadata still wraps, and the 60/40 layout, date ordering, sticky tabs/detail, filters, uncertainty and mobile Back behavior remain intact. Only the large detail cover responds to fine-pointer hover; row thumbnails stay static. No preview flag, design attribute or comparison bar is needed on the main app.

Removed the duplicate Compact override rules from `design-previews.css`. The optional 5174 comparison remains available; its unselected Minimal/Expressive proposals retain their gallery base in development-only rules. **DESIGN.md** and `.impeccable/design.json` now describe Compact. AGENTS, the surface brief, RUN_LOCAL and the comparison record were reconciled with the user's selection. Product/API/data logic is unchanged.

**New verification:** production TypeScript/Vite build and **49 targeted Chromium checks passed**: 43 existing main-app checks for filters, saved-board loading/refresh, day grouping, notices, posters, mobile Back, desk behavior and pinned tabs, plus six comparison checks on 5174. The main app matches the selected Compact preview **pixel for pixel** in six captures: boards at 1440, 1024, 390 and 320px, plus detail reading at 390/320px. Sampled computed-style comparisons also found zero differences. These adoption comparisons used the same saved public response, a fixed browser-only random desk choice, and hidden comparison/temporary refresh chrome to isolate the design. A separate unmocked main-app check returned 26 Upcoming cards, no horizontal overflow/page errors, no comparison controls, static thumbnails and working detail hover/reduced motion. Both frontend ports and the API health route returned HTTP 200; the API still uses explicit `data/local-preview.sqlite3` with manual collection disabled.

Final Impeccable review: **ship**, scoped to faithful Compact adoption, with no material fixes. The documenter refreshed and validated the design frontmatter/sidecar, token references, palette, component examples and narrative. `git diff --check` passed. Evidence: ignored `data/compact-adoption/` (`build.log`, `tests.log`, `preview-tests.log`, `before/after.json`, `style-diff.json`, `pixel-diff.json`, six before/after PNG pairs and `live-check.json`). Production assets exclude the comparison UI/styles.

Changed canonical and comparison CSS, the expected background/name in `e2e/prototype-directory.spec.ts`, design documentation and guidance/handoff. No backend/database change, collection, server restart, external deployment, commit or push. The existing saved snapshot was not refreshed from sources. Verification remains Chromium-only; physical devices, screen-reader audio, other browser engines and the full historical suite were not tested.

## Three comparison previews on a separate port · November 26, 2026, Asia/Manila

The user requested **Minimal, Expressive and Compact** alternatives and explicitly asked for another port. They now run at **http://127.0.0.1:5174/?design=minimal** (also `expressive` / `compact`), with an accessible comparison bar. The existing gallery on **5173** retains its appearance. Both use the already-running isolated saved-data API on 5001; no backend restart, collection or database edit. The comparison frontend was started separately with `VITE_DESIGN_PREVIEWS=1` and a strict 5174 port. See [preview descriptions](docs/design-previews.md) and [startup/shutdown](RUN_LOCAL.md#optional-design-comparison--port-5174).

Minimal uses open rows and outlined artwork; Expressive uses larger covers/titles and a cobalt weekly strip; Compact shows more rows with tighter spacing and a shorter detail lead. A single mounted App retains search, filters, section and selection through design switches; URL history supports direct links and browser Back. All comparison controls/styles are gated by development mode plus the explicit environment flag and are absent from the production bundle. This was the comparison checkpoint; Compact was subsequently selected and adopted as recorded above.

**New verification:** production TypeScript/Vite build; **six focused Chromium tests passed**, covering all three designs at 1366/320px with combined filters, selection, phone Back focus, empty-state recovery, retained state across switches and browser Back, and no new API load during switching. The same six tests correctly skip in the ordinary suite without `TEST_DESIGN_PREVIEWS=1`. A separate saved-API pass checked every design at **1440, 1024, 390 and 320px**, with 26 Upcoming records, no overflow/clipped default filter labels/page errors, touch chips, mobile detail reading/Back, cover-only pointer response and reduced motion. It verified no comparison bar or design attribute on 5173 even with a design query. Production assets contain no comparison markup/selectors. Desktop renders show four complete rows in Minimal, three in Expressive and six in Compact at 1440×1000 including the preview bar.

Visual inspection corrected Minimal's thumbnail-caption overlap. Review also narrowed preview hover behavior: row thumbnails stay static, and only the large detail cover responds to fine-pointer hover; canonical 5173 styles were untouched. A capture rerun initially encountered Chromium rectangle roundoff (43.999969px against a 44px target); the check now verifies computed 44px minimum height plus a 1/64px rectangle tolerance, and the final full capture pass succeeded. Evidence: ignored `data/design-previews/` (`build.log`, `tests.log`, `default-suite.log`, `checks.json`, `check.log`, `check.mjs`, final board/detail PNGs and the retained subpixel failure log).

Final Impeccable verdict: **ship — ready for user comparison**. The reviewer scored its pointer finding resolved with no direct regressions; the [preview record](docs/design-previews.md) records the scope. Documentation review preserved the canonical design files because these remain alternatives.

Changed `frontend/src/main.tsx`, new `design-previews.tsx`/`.css`, dedicated `e2e/design-previews.spec.ts`, AGENTS, RUN_LOCAL and the preview/handoff documentation. Existing App/data logic and canonical CSS were preserved. No publish, commit or push. Verification is Chromium only, with saved listings; no new source verification, physical-device/screen-reader check, other browser engine or full historical suite run.

## Gallery redesign and local preview · November 26, 2026, Asia/Manila

Implemented the user's reference-led redesign with their confirmed priority: **fast event discovery with expressive details**. The current visual authority is [DESIGN.md](DESIGN.md), supported by [PRODUCT.md](PRODUCT.md), the [surface brief](.impeccable/surfaces/frontend-src-app-tsx.md) and `.impeccable/design.json`. It supersedes the prototype's typography, spacing and generated covers while preserving its directory behavior, brand and supplied desk illustrations. Framer informed hierarchy and spacing, Three.js image-led recognition, and Skiper/React Bits restrained interaction detail. No UI library or runtime dependency was added.

The board now uses self-hosted Manrope, a cool lilac ground, open date-first rows, a stronger selected-notice hierarchy and abstract topic sculptures. Cover-only hover responds to fine pointers and respects reduced motion; forced colors retains useful borders/text. The weekly strip adds real per-day Manila counts from the filtered events, with the compact total alone at widths of 360px or less. Intermediate-width navigation wraps onto two rows; phone labels and metadata remain fully readable. Existing filters, cache/refresh, section ordering, sticky tabs, uncertainty, event posters and mobile Back behavior remain on the normal React/API paths.

**New verification:** production TypeScript/Vite build and **44 selected Chromium checks passed** (43 across filter-panels, loading, day-groups, notice-details, public-notice, scroll-tabs and prototype-directory; one campus-board selection/geography regression). Earlier visual-expectation failures were updated for the new background and heading size, then rerun successfully. An additional saved-API browser pass at **1440, 1366, 1024, 760, 390 and 320px** found no horizontal overflow, clipped default filter labels or page errors; verified local font loading, stable row geometry during artwork hover, reduced motion, 44px touch chips, long active labels and mobile Back focus. Screenshots of desktop, phone boards, phone details and active filters were inspected. Final Impeccable visual disposition: **ship**, with no material fixes. The code-led review had no approved comp or external quality-bar card; it judged the recorded direction and rendered UI. Design YAML/sidecar validation and `git diff --check` passed.

Changed `frontend/src/App.tsx`, canonical `styles.css`, new `topic-art.tsx`, licensed files under `frontend/public/fonts/`, the relevant browser expectations, AGENTS and the design/handoff documents. Evidence: ignored `data/redesign/` (`build.log`, `tests-final.log`, `campus-check.log`, `checks.json`, `check.mjs`, reference/before captures and saved API) and `.impeccable/review/` (final captures and review record). The existing **http://127.0.0.1:5173** preview was verified against the API on port 5001 using explicit `data/local-preview.sqlite3`, with manual collection disabled. Servers were not restarted; no discovery, database edit, commit, push or deployment. RUN_LOCAL is unchanged because startup and ports are unchanged. Firefox/WebKit, physical devices, screen-reader audio and the full historical frontend suite remain unverified; no backend tests were rerun for this frontend-only change. Preview freshness is the retained saved snapshot, not a new source check.

## Historical snapshot hook triage · November 26, 2026, Asia/Manila

Reviewed the `side-tab` finding at `data/redesign/source-before/styles.css:138`. This ignored CSS is a preserved redesign baseline alongside the before screenshots, not an imported frontend stylesheet. Added only a file-scoped `side-tab` exception through the Impeccable CLI in `.impeccable/config.json`; kept the snapshot and live UI unchanged. Verified the snapshot SHA-256 remained unchanged, the exception has that exact file scope, and `git diff --check` passed. The standalone CSS detector uses regex only; no rendered-page, browser, build or backend test was run for this configuration-only triage.

## Local agent skills · November 26, 2026, Asia/Manila

Installed the user-requested `reverse-engineer-anything` ([morluto/rea](https://github.com/morluto/rea)), `apple-design` ([dickwu/apple-design-skill](https://github.com/dickwu/apple-design-skill)), and `brag` ([latent-spaces/brag](https://github.com/latent-spaces/brag)) into `/home/miguel/.codex/skills/` using the skill-installer helper. These are user-level tools, not repository dependencies. Verified all three installed manifests, names/descriptions and relative Markdown reference targets; bundled references/assets are present. No skill workflow or application tests were run. REA's MCP server/analysis engines and Brag's separate Hyperframes tools were not installed or configured by this task. Application code, databases, services and publishing are unchanged.

Follow-up hook triage: confirmed the `side-tab` finding at `data/redesign/source-before/styles.css:138` belongs to an ignored before-change snapshot, not an imported frontend stylesheet. Preserved the CSS and added an exact-file, single-rule exception via the Impeccable CLI in `.impeccable/config.json`. The targeted detector then reported no findings (CSS regex checks only); the snapshot SHA-256 remained unchanged and `git diff --check` passed. No application/browser checks were needed for this config/documentation-only triage. Impeccable also reported unrelated setup drift; no setup repair was made.

## Brand tagline and shorter desk captions · November 26, 2026, Asia/Manila

Moved **Find your next PH tech event.** directly beneath the navbar's CommunIT logo in readable 12px muted text. Removed the intro robot and its unused component/styles. The desktop list now starts at the tabs; phones retain the separate desk-item row above their full-width tabs. Desk captions expire after **1,500ms**, half the previous duration. Shared desk/cat flag, interactions and pinned-tab behavior remain intact.

Changed `frontend/src/App.tsx`, `styles.css`, `desk.tsx`, `mascot.tsx`, AGENTS and this handoff. Production build and **9 existing Chromium prototype/desk/pinned-tab tests passed**. Additional saved-API checks at 1366×768, 390×844 and 320×844 verified tagline placement beneath the logo, exactly one tagline, no robot or horizontal overflow/page errors, and caption visibility at 1,499ms followed by expiry at 1,500ms using Playwright's controlled clock. Phone checks enabled touch and used taps. Desktop/390px screenshots were visually reviewed. Evidence: ignored `data/brand-tagline/` (screenshots, `checks.json`, `build.log`, `tests.log`). `git diff --check` passed. Physical devices and other browser engines were not checked. Local/uncommitted only; no collection, database, service or publishing changes.

## Luma missed-event benchmark · November 26, 2026, Asia/Manila

The supplied **Grok Bot Manila: Build Night** reference reproduces two independent barriers. A fresh isolated run of the three unchanged enabled Luma routes found **0/1** reference events; the community route made 27/50 allowed public-page checks without deferrals. The fetched Manila city page and Cerebras slice did not expose it. A separate check of the actually linked SpaceXSI Manila organizer calendar discovered **1/1**, but direct verification and assisted traversal both rejected the event: **“No confirmed Philippine venue; calendar membership alone is insufficient.”** Its own event metadata hides the address and provides no country; the organizer's Manila address was not borrowed. The November 28, 14:00–21:00 PHT schedule is inside the listing window. Adding the publisher calendar alone would not resolve acceptance. Separately, the ticket helper leaves price unknown despite explicit free-admission wording because ticket cents is null.

This is a known-reference Luma-route diagnostic, not a full community/blind benchmark. The available preview is a November 23 snapshot with 42 events/45 announcements and no matching record; current evidence does not establish historical publication/indexing time. Cerebras reports a partial public slice (`has_more=true`). Broader disabled search was not run. See the [benchmark report](docs/benchmark-luma-2026-11-26.md) and [machine-readable results](docs/benchmark-luma-2026-11-26-results.json).

**New verification:** 218 targeted backend tests passed; normal API HTTP 200 against both isolated databases, with no reference listing; scoring/preservation assertions passed. Evidence, captures, scripts and useful snapshots are under ignored `data/benchmark-luma-2026-11-26/`. Pinned Python dependencies were installed into a repository virtual environment. Initial sandbox network failures are retained separately and excluded from scoring. This task changed no application code, source configuration, preview data, service, schedule or frozen score; the main database is absent in this checkout. No UI/build or full-suite check was run for this report-only task. Remaining work: qualify wider recurring publisher coverage, design evidence-backed handling for event-specific Philippine context with a hidden venue, and cover explicit free text. No source was enabled or event manually inserted.

## Mobile readability follow-up · November 26, 2026, Asia/Manila

Updated only responsive rules in `frontend/src/styles.css`: phone EventCard metadata wraps without ellipsis or percentage caps; active phone filter labels wrap inside their existing widths; `any-pointer: coarse` gives the clickable filter-chip buttons a 44px minimum height, including touch-capable hybrid devices. Default closed controls and the desktop layout retain their sizes. Existing React/state, API, artwork and pinned-tab behavior are unchanged. AGENTS records these responsive exceptions.

**Verified:** production build and **8 existing Chromium filter/pinned-tab tests passed**. A separate Playwright check on the running saved-API page at 390×844 with touch enabled verified ClaudePH's full **NCR · In person**, **AI & Data**, and **Registration closed** text without clipping. Its card grows from 82.59px to 103.5px with the same column structure. Both long filters were selected together and the panels closed: **Interest · Software Development** and **Attend · Format unconfirmed** each occupy two lines inside unchanged 179px controls, with an 8px text-to-chevron gap. Their combined empty results are legitimate; ClaudePH was captured separately before filtering. All nine interest-chip buttons measured exactly **44 CSS px** tall. Default phone control geometry is unchanged; no horizontal overflow or page errors were found.

At 1366×768 with a mouse pointer, before/after screenshots are pixel-identical (the random desk item was fixed only in the browser capture). Header, tabs, cards, notice, default/selected filter geometry and open-panel chip sizes match the pre-change measurements. Existing tests confirm Upcoming and middle Needs confirmation still hide/reveal correctly, including keyboard navigation, at desktop/phone sizes; filter dismissal, reset, reduced-motion and forced-colors regressions passed. `git diff --check` passed. Screenshots, measurements, check script and logs: ignored `data/mobile-readability/` (`after-390.png`, `after-claudeph.png`, `after-filters-390.png`, `after-chips-390.png`, `before.json`, `after.json`, `desktop-comparison.txt`, `build.log`, `tests.log`).

Hook triage: retained the intentional `.found-note` cobalt left border, which exactly matches the user-approved `CommunIT-prototype.html`. Added a file-scoped `side-tab` exception through the Impeccable CLI in `.impeccable/config.json`; no UI change. Other detector rules remain active. A later hook also flagged 12 historical-style findings in `data/full-prototype/reference.css`, `data/scroll-tabs/before.css`, `data/theme-polish/before.css` and `data/loading-experience/before/styles.css`. These are preserved reference/before snapshots, not imported runtime styles. Added CLI-managed `side-tab` exceptions for those exact files and `border-accent-on-rounded` exceptions for the three before snapshots; artifact contents remain unchanged.

Local/uncommitted only; no collection, database, service, commit, push or deployment changes. Physical touch devices and Firefox/WebKit were not checked. No backend tests were rerun for this CSS-only follow-up.

## Full prototype directory · November 26, 2026, Asia/Manila

Implemented the whole-page design from the supplied `CommunIT-prototype.html` in the normal React Events route, replacing the prior cork treatment. The reference and real application were opened at 1366×768 before editing; final saved-API screenshots were inspected at desktop and phone widths. White/cobalt header controls, compact intro, flat tabs, a roughly 60% list column, generated/event-image covers, natural page scrolling and a sticky desktop notice now follow the reference. The 16 supplied desk illustrations/captions, first-use hint, random changes, three-second caption and peeking cat are native React components. The shared mascot switch is independent of the 450ms scrolling-tab behavior. Mobile selection/Back and existing filters, cache, date precision and source actions are retained. Earlier cork, yellow-note and bounded-list checkpoints are historical; see the [November 24–25 UI archive](docs/archive/project-context-2026-11-25.md).

**Backend artwork support:** `backend/event_images.py` extracts event-specific Schema.org/platform/identity-matched OG images from pages already fetched and accepted by the existing adapters. Image URLs and their citations flow through existing JSON facts/revisions and the public API; checked removal clears the current image while retaining history. No schema migration, additional fetch route, scraper run or source-config change. Frontend thumbnails and uncropped linked detail images have matching reserved geometry and generated topic/icon/date fallbacks when absent or broken. The current saved API returned 41 events with **zero image URLs**, so the actual board correctly uses generated covers. Existing records were not backfilled; extraction applies to future authorized collection. The running API service was not restarted.

**Verified in this task:** production TypeScript/Vite build; **846 isolated backend tests**; **43 targeted Chromium tests** across prototype-directory, scroll-tabs, filter-panels, loading, day-groups, notice-details and public-notice. Covered real poster fixtures and broken/missing fallbacks, long title/address, separate deadline, unresolved dates and Manila rollover; combined/empty filters and independent resets; desktop selection/sticky detail; mobile Back focus/scroll; desk keyboard interaction/hint/caption; mascot-off and reduced motion; Upcoming and middle Needs confirmation tab hiding, continuous scrolling, 450ms idle, top return, keyboard navigation and stable tab/card geometry. Existing loading/reload/refresh-selection checks passed after adapting coordinates to natural page scrolling. Day-group checks now assert the reference's natural page headings rather than the superseded inner-scroller sticky behavior.

Final normal saved-API checks on **http://127.0.0.1:5173** at **1366×768, 390×844 and 320×844** confirmed 26 visible Upcoming cards, one cover per card, no cork background, no horizontal overflow or page errors, working selection, reachable organizer action and phone Back restoration. Evidence is under ignored `data/full-prototype/`: `final-build.log`, `backend-full.log`, `verified-browser.log`, `verified-results/`, `live-checks.json` and `live-*.png`, alongside the inspected reference/before captures. Build output is isolated under that directory. `git diff --check` passed and all 46 local Markdown file targets in the updated guidance/archive resolved.

Changed frontend App/styles, index/favicon, new desk/mascot components and browser tests; backend image helper, adapters, JSON projection/public API and isolated tests; AGENTS and this handoff/archive. No main database changes, live collection, service changes, commit, push or deployment. Startup/ports are unchanged. Firefox/WebKit, physical devices and screen-reader audio remain unverified. This was the targeted browser suite, not a full frontend suite: older cork-layout assertions outside these suites still need migration before using that suite as a current-design gate.

## Architecture

CommunIT lists Philippine tech meetups, workshops, conferences and competitions, plus public international online opportunities. Geographic eligibility may be unconfirmed and is then shown in review notes; online format alone does not promise admission from every country. The repository is `ZittoZzz/CommunIT`; legacy package names and deployment defaults remain unchanged.

| Area | Current entry points |
| --- | --- |
| Flask API | [backend/app.py](backend/app.py); `GET /api/events`, `GET /api/health` |
| SQLite storage | [backend/db.py](backend/db.py); events, announcement revisions, first-seen times, source membership and collection history |
| Public projection | [backend/public_directory.py](backend/public_directory.py), [backend/topics.py](backend/topics.py), [backend/verification.py](backend/verification.py) |
| Collection | [backend/collect.py](backend/collect.py), existing adapters and bounded public-page discovery |
| Source loading | [backend/source_index.py](backend/source_index.py); [sources.json](sources.json), [source-index.json](source-index.json), [sources.community.json](sources.community.json) |
| Frontend | React/TypeScript/Vite; [frontend/src/App.tsx](frontend/src/App.tsx), [frontend/src/styles.css](frontend/src/styles.css) |
| Verification | [tests/](tests/) (pytest), [frontend/e2e/](frontend/e2e/) (Playwright) |

Normal listings flow through `backend.db.events()` → public API projection → React. Topic and legacy display repairs use retained evidence without rewriting historical payloads. Stable numeric Meetup event IDs support revision/duplicate display reconciliation; original rows and conflicting dates remain available for review.

## Preview and data boundaries

- `data/ctfinder.sqlite3` is the protected main database. Backend startup can initialize schema and register/reconcile sources: always set `CTF_DATABASE` to an isolated copy before starting it.
- Fresh clones contain no ignored SQLite data. Supply a populated saved snapshot explicitly with `backend.prepare_preview --source`; the helper reads the source in read-only mode, refuses the main path as a destination, reuses populated previews and backs up intentional replacements. See [the setup procedure](RUN_LOCAL.md#2-prepare-an-isolated-preview).
- Ordinary preview paths are `data/local-preview.sqlite3` and `data/local-preview-sources.json`. The latter extends `../sources.community.json` and sets a 45-day listing window. Keep `CTF_ENABLE_MANUAL_FETCH=0`.
- Default preview ports are Flask 5001 and Vite 5173. Set `VITE_API_TARGET` and `PLAYWRIGHT_BASE_URL` to the servers actually running; Playwright otherwise defaults to 5000. Do not infer current service state from old PID files or reports.
- Keep useful local snapshots/logs under ignored `data/`; neither these files nor historical `/tmp` captures are guaranteed to exist in another checkout. Build checks use an isolated output directory rather than installed `frontend/dist`.

## Current public behavior

- **CommunIT** home link and **Tech Board | CommunIT** browser title use the cobalt two-note SVG/favicon. White navbar contains search and both filter disclosures on desktop; phones put search then filters on separate rows. Keep the hidden **Tech events** H1, the small **Find your next PH tech event.** tagline beneath the logo, and **Philippines · PHT** indicator; the intro robot has been removed. All dates use Asia/Manila.
- The cool gray page has a white folder/list and sticky right notice, using self-hosted Manrope and the user-selected Compact treatment in DESIGN.md. Tight date-first rows use separators and small reserved covers; the shorter notice lead makes supported facts easier to reach. Listings scroll with the page; the desktop notice is bounded with native inner scrolling. Cards retain full titles and phone metadata wrapping. Selected cards use cobalt. Phone selection opens the notice; Back restores filters, page position and selected-card focus.
- Tabs are **Upcoming**, **Past**, **Needs confirmation**, **Archive**, with existing counts/keyboard associations. While pinned and scrolling, only the selected tab remains visible; all footprints stay fixed. Others return after 450ms idle, immediately above the threshold, or during keyboard navigation. The optional desk/cat decoration does not control this behavior.
- Within each PH/international geography, group by displayed Manila event day, newest first in Past and earliest first otherwise; stable same-day ties and unknown/conflicting dates last. Day headings scroll naturally. The Upcoming week strip derives Monday–Sunday totals and accessible per-day counts from the filtered real events in Manila time; at widths of 360px or less only its compact summary is displayed. Deadlines never determine grouping.
- Search, interest, attendance and section combine. Chip-panel disclosures show the original label or **Interest · choice** / **Attend · choice**, open one at a time, apply immediately and return focus. Per-filter resets preserve the other filter; Clear filters preserves section. Signup/price never filter listings. No prototype records or always-visible interest suggestions.
- A matching date stamp, supported schedule/venue and prominent review notes accompany the title/organizer/large cover. Remaining facts, a real saved-description excerpt, **Incomplete**, **Missing:** and **About our data** appear in the tinted **What we found** area. Unknown facts stay unknown. Parent dates, event dates and deadlines remain distinct; venue claims still require current event-page evidence. Primary organizer and distinct Register actions remain reachable. Raw collector diagnostics stay private.
- Optional images require retained event-page citations. Safe poster URLs render directly; absent/broken images get generated topic/date artwork. The linked large image is uncropped. No prototype posters or organizer avatars are substituted.
- Freshness appears in the footer and uses only valid `listings_updated_at` retained event-page verification. Reload checks saved data without collection; the user removed the Directory updates section and its Refresh saved listings button. Versioned per-tab sessionStorage restores the last valid response synchronously, including an empty board, then refreshes in the background. Cold visits use the opening/error ticket; saved boards retain interaction during refresh and failure/Retry. No artificial delay or fabricated freshness.
- Needs confirmation combines backend unconfirmed/watchlist classifications without changing their meaning. Undated unresolved leads expire after 45 days from first discovery into Archive; rediscovery neither resets verification nor asserts completion.

## Discovery decisions and evidence

Use the broad community profile for explicitly authorized community collection. It excludes the legacy individual AWS seed and applies profile-local qualification decisions; CTF-oriented deployment defaults remain separate. Reconcile complete profile membership before partial runs and retain historical sources/events. Read [source-admission rules](docs/source-index.md) and the [November 23 qualification report](docs/source-quality-2026-11-23.md). Source routes/configurations were not changed by this cleanup.

Topics require event evidence: Cloud and DevOps remain separate, organizer/tool names are insufficient, and a bare CTF agenda heading does not classify an entire conference. A retained matching HackForGov/Hack4Gov series title can establish Cybersecurity, including for a search lead, but verifies no schedule, signup, fee or eligibility. Preserve unknown facts, conflicting dates and the difference between blocked access and a successful empty check.

Benchmark inputs remain evaluation-only. Frozen [November 22 results](docs/prototype-iteration-2026-11-22.md) retain the original **0/8 discovery, 0/4 actionable** blind score and later **8/8, 4/4** known-reference regression. The [November 23 report](docs/benchmark-2026-11-23.md) retains **10/10 event matches, 9/10 reference URLs**, a known-reference result rather than a blind or complete-field pass. These reports, raw evidence and original scores were not revised. Inspect copies of saved benchmark databases only; archived commands are historical records, not current setup instructions.

## Browser-title spelling — November 24, 2026, Asia/Manila

Corrected **Tech Board | CommunT** to **Tech Board | CommunIT** in `frontend/index.html`, the existing browser-test expectation and current AGENTS/handoff guidance. Favicon and navbar are unchanged. TypeScript/Vite build and a targeted Chromium title/favicon check on port 5174 passed with mocked API data; `git diff --check` passed. Evidence: `data/title-spelling/{build.log,browser-check.json}`. No full browser suite, backend/database change, collection or deployment; the existing preview remains running.

## Earlier docs cleanup verification

Rechecked against **`dd3356cf102bbc5828b0ae93a18cffe296f46d23`** (the audit baseline), with existing interest-label edits in App/CSS/e2e and AGENTS/handoff preserved. This cleanup changes documentation and removes only the unused `frontend/public/flag.svg`; no app logic, API, schema, collector, source configuration or test was changed for it. The favicon, browser title, inline SVG/icons and organizer actions are preserved.

- README is a short CommunIT overview; RUN_LOCAL uses repo-root commands, explicit saved-snapshot preparation, isolated databases and the actual Playwright preview URL.
- Superseded handoff checkpoints moved to `docs/archive/project-context-2026-11-24.md`. The initial `desktop.png`, `mobile.png` and `verification.json` moved together to `docs/archive/initial-verification-2026-11-21/`; their bytes and relative screenshot references are preserved. The coverage report link and archive index locate them.
- **814 backend tests passed** with temporary fixtures, an explicit isolated fallback DB and no live collection. **TypeScript/Vite build passed**, output under `data/docs-cleanup/build/`. All **67 local Markdown links/anchors** and **9 shell blocks** passed validation; the configuration snippet loaded the same 33 source definitions from a differently named test checkout. Hash checks preserved all unrelated tracked files and moved evidence bytes. Logs/receipts are under `data/docs-cleanup/`; existing local Python/Node dependencies were reused, not freshly installed.
- No new browser suite or live-data check was run for this docs/unused-asset cleanup. The preceding interest-label task passed five Chromium fixture checks at 1366/760/390/320px; its evidence remains under `data/interest-context/` and its checkpoint is archived. Those are earlier results, not a new full-browser pass.

No main database access, live collection, service changes, commit, push or deployment. Ignored benchmark snapshot/config files are absent from this checkout, so benchmark replay instructions were removed rather than assumed valid. Historical machine-specific paths and unavailable `/tmp` links remain in frozen reports/archive as provenance; the current setup does not depend on them.

## Open work and limitations

- Optional manual-collection cleanup and larger API/React refactors are deferred. The existing local manual-collection implementation remains disabled by default, explicit nonproduction-DB and localhost/token guarded; disabled/nonlocal collection and `/api/sources` return generic 404s.
- Coverage is incomplete. Source restrictions, Tavily quota and bounded calendar/page traversal can leave events or facts unverified; provisional publisher candidates still need qualification. No live source availability or current listing count was established in this cleanup.
- The known-reference work did not establish autonomous discovery of the exact AWS website, verified Meetup RSVP controls, Conf42's no-registration status, full projection of AI Unwrapped's attendee-only restriction or general cross-platform AWS merging. Saved date conflicts and search-only HackForGov leads still require publisher evidence; do not infer fixes from newer fetch timestamps.
- Frozen benchmark files and path-coupled raw evidence remain in place. In particular, classification verification embeds LearnPossible screenshot names and source research records reference other `docs/` evidence paths. See [archive preservation notes](docs/archive/README.md#kept-in-place) before reorganizing them.

Keep this file focused on current decisions, verified state and remaining work. Put future superseded checkpoints in the archive without changing historical scores or evidence.
