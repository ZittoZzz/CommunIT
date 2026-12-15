---
name: CommunIT
description: A warm-to-paper canvas, cobalt controls, moving event artwork and compact upcoming listings.
colors:
  canvas: '#dfe1df'
  surface: '#faf9f6'
  raised: '#e9ecec'
  text: '#1e252b'
  muted: '#596269'
  border: '#d4d8db'
  control-border: '#7d8b94'
  accent: '#2454d3'
  action-label: '#faf9f6'
  action-hover: '#1b41a8'
---

# CommunIT · Compact event discovery

Adopted on December 3, 2026 from the completed no-filters prototype. Main `/` mounts `WarmApp refined noFilters learningCards`, imports `warm-refined.css`, `no-filters.css` and `learning-cards.css` in that order, and uses `data-warm-discovery data-warm-refined data-no-filters data-learning-cards`. The user adopted the completed illustrated learning cards on December 4, 2026; their comparison remains at `/prototypes/learning-cards.html`. The comparison remains at `/prototypes/no-filters.html`; main never shows its prototype footer and its home/section links stay on `/`. The December 10 refinement moves event search and its attached Filters button into the navbar; the former wide toolbar, date chips and separate interest rail stay retired. Previous design records: `docs/archive/design-before-calendar-2026-12-03/`.

## Event reading paper alignment · December 10, 2026

The approved event card alignment is live. Reading paper follows the 1240px main
content grid and poster left edge: minimum 40px desktop gutters, 24px below 1100px,
16px at 360px/below. Content and related links retain 20px inner padding, reduced
to 16px at 600px/below. Preserve artwork, 18px corners, paper/forced-color surfaces,
vertical measurement, disclosure and event Back. Courses keep their existing grid.

## About event readability · December 10, 2026

Approved and live: long expanded plain descriptions use source line boundaries
for paragraph spacing and short source labels for section headings. Preserve
wording/order and existing formatted copy. Reading measure is68ch; body remains
16px/1.65, paragraph gaps18px, headings18px/700 with28px above and8px below.
Expanded heading/text taps collapse the disclosure and recover the About heading;
selection, scrolling, button keyboard support and event history remain.
Release evidence: `data/about-readable-live-2026-12-10/review.md`.

## Purpose and palette

Discovery is Operate, event reading and Sources are Read; the hero is Persuade. Put the short chronological list first, with a compact calendar as navigation. Preserve verified saved facts and explicit uncertainty. The fixed background holds a stronger neutral grey `#dfe1df` through 50svh (half the visible screen), then fades to paper `#faf9f6` by 85svh. This December 4 refinement follows the user’s explicit visible-screen clarification. No blue background wash. Text `#1e252b`, secondary `#596269`, cobalt action/focus `#2454d3`, hover `#1b41a8`, pale date tint `#e7eefc`, border `#d4d8db`. Original poster colors remain.

The fixed neutral appearance preserves previous appearance preferences. Forced colors removes the gradient and decorative artwork and uses system colors. Main logo is the supplied deep-blue C/i/t vector `/brand/communit-cit.svg`, with matching 32px/64px PNG favicons; preserve exact accessible home-link name CommunIT and browser title Tech Board | CommunIT. See `docs/brand/community-logo.md`.

## Header and hero

December 4 hero hover refinement: main/no-filters keeps the saved-poster ribbon but
raises resting artwork opacity to .46 for a fine mouse pointer, with its original
colors. Hero-wide parallax is bounded at 22px horizontally and 11px vertically.
Hovering a poster freezes all outer poses; only its inner picture lifts 8px,
straightens, tilts up to 4 degrees, grows to 1.18 and reaches full opacity. Arrival
is 280ms, return 180ms; the ribbon resumes from its preserved phase. The user removed
the hover instruction text; keep no hint or replacement label. Artwork remains
decorative and carries no action or essential information. Heading, copy, Browse,
short hero geometry and logo readiness stay unchanged. Touch, reduced motion and
forced colors retain the prior presentation. Cancel/press, focus, leave, scroll,
resize, blur, hidden tabs and preference changes reset the response. See
`docs/warm-discovery/hero-hover-2026-12-04.md` for references and verification.

The sticky header is transparent and shadowless. Reading routes keep their 56px baseline; main listing search makes the desktop header 60px high and adds a second row below 1100px, growing naturally if navigation text wraps. It matches the underlying canvas like the earlier navbar, with its original 18px backdrop blur. The December 4 jelly refinement removes the separate paper tint and shadow. Unsupported blur and reduced transparency use opaque paper; forced colors uses Canvas, an explicit bottom border and no blur. Keep the 36px logo and wordmark; below 600px show the logo alone, with a 28px mark at 360px and below. Preserve its exact accessible CommunIT name and opening-handoff geometry.

Navbar links are Events, Courses, Sources and Sign in (Analytics for a signed-in owner). Keep native destinations from `navigation.ts`: logo `/`, Events `/#events`, Courses `/#courses`, Sources `/?view=sources` and owner routes. Sources keeps its separate contextual Back action. Links retain 44px stationary hit areas, visible keyboard focus and current-page semantics; enlarged text/long owner labels may wrap and grow the masthead. Shared mobile styling lives in `no-filters.css`.

Events, Courses and Sources labels stay stationary on hover. Their pale cobalt background gets a small 280ms initial squash/stretch, settling at its normal size. Sign in (and its Analytics replacement) retains the earlier 420ms label jelly pop, settling 2px up at 1.08 scale; pointer exit returns it over 160ms. Native links and the logo never move. The shared plate travels between targets over 240ms and fades over 120ms, using `framer-motion/mini`. Rapid changes interrupt smoothly; click, window blur, resize and quiet-mode changes reset motion. Hidden/unmounted targets cancel animations without committing styles. Keyboard focus remains static, and touch, reduced motion and forced colors have no jelly deformation. Reduced motion switches the plate immediately; forced colors hides it and retains system outlines. This initial-only pop with a preserved account hover follows the user's refinement.

Main opens once per tab session with an animated assembly of the supplied C/i/t logo: the C draws around the two arriving figures and the wordmark rises through a mask. Hold at least 2.2 seconds and wait for the saved event response, page fonts, navbar logo and visible hero posters to decode before the 600ms handoff into the actual navbar. A five-second readiness limit keeps stalled downloads from trapping visitors (5.6 seconds including handoff). There is no Skip button. Prepare poster positions underneath the opening so starting motion never switches from a different layout. Failed-image replacements are checked too; below-fold lazy images do not delay the opening. Reduced motion and forced colors use the complete static identity with no minimum delay or traveling transition. Direct event and auxiliary reading links bypass it. Fresh Events/Courses fragments (including their legacy aliases) finish this opening and the actual hero typing, hold the completed phrase for 300ms, then focus and scroll to the requested section. Quiet modes use the complete static phrase immediately. In-tab section links switch the mounted view during layout without a reload or hero flash; user input cancels deferred position correction. Preserve native URLs, modified clicks, history and event-card return context. See `docs/section-navigation.md`. Hero typing and poster motion wait until it closes; underlying content is inert during the opening. Resizing or enabling reduced motion during the handoff completes it immediately.

The main/no-filters hero leaves room for Upcoming events, the first date and the beginning of the first event in the opening viewport. Its minimum height is `calc(100svh - 304px)`, retaining the existing hero formula while the navbar grows naturally; below 1100px use `calc(100svh - 368px)` to account for the collapsed calendar. Short desktop/tablet viewports (height ≤820px, width ≥601px) use a 112px poster stage, 78×96px posters and the existing compact headline scale, with tighter vertical spacing. Content can grow naturally on very short or enlarged-text views; never clip the copy or Browse action to force a listing glimpse. Its exact supporting copy is “Tech meetups, workshops and competitions across the Philippines.”. Keep the centered two-line headline, one-time typing transformation from “Find your next community” to “Find your next communIT”, and Browse events button. The accessible heading stays stable. The repeated category footnote below Browse events is removed. The existing saved-poster ribbon, side arc on wide displays and original image ratios remain. No visible Pause/Play control; stored pause preferences still apply. Hidden/offscreen states suspend scheduling. Reduced motion shows the final heading and static artwork; forced colors omits decoration. Keep the bounded fine-pointer magnetic CTA; no touch movement or scrolling interception. See `docs/warm-discovery/hero-typing-2026-12-03.md` and `docs/warm-refined/README.md` for preserved motion details.

## Listings and calendar

Self-hosted Manrope. Main content is at most 1240px, with 40px desktop gutters, 24px below 1100px and 16px at 360px and below. Upcoming events is the only listing heading. Omit the supporting sentence, Today/timezone line and date chips. Event search lives in the sticky main navbar as a rounded capsule with an attached Filters button, following the supplied December 10 reference. Its 30% paper fill and 18px backdrop blur retain the normal control border and cobalt focus outline. Unsupported blur and reduced transparency use opaque paper; forced colors uses Canvas with no blur. The native nonmodal panel beneath it contains only labeled Interest and Attendance selectors, a result count, Clear all and Show results. Event type and Cost controls remain removed. Use existing Manrope, paper, cobalt and outlined controls. Filters shows the active facet count. Courses remain independent of these event filters. Keep learning programs and the submission invitation after the dated events.

Search text responds immediately, while matching events and calendar dates update after a 350ms typing pause and after composition ends. Typing and facet changes never request a scroll. Interest and Attendance apply immediately together with the current search draft. Enter applies a pending draft and reveals results while retaining search focus; Show results applies it, closes the panel and focuses the visible events heading. Clear all immediately cancels pending work, resets both selectors and the query, closes the panel and focuses search. Leaving the search/popover region or navigating away cancels an uncommitted draft; the applied query remains available on Back. Announce applied result counts politely. A filtered list keeps a minimum height of one viewport minus the measured sticky-control clearance, limiting page clamping around the listing top when few matches remain. Do not animate list height; preserve existing card motion. While focus is within the navbar search/popover, remove root top scroll padding so native focus/caret visibility does not scroll the sticky controls; restore normal anchor padding on leaving, preserving measured offsets for Enter, Show results and calendar navigation.

Desktop uses a flexible list and a dedicated sticky 252px calendar rail, separated by 108px. The navbar places the brand at left, search exactly at center and the existing navigation at right. Equal side columns surround a fluid 280–440px search track (`clamp(280px, 34vw, 440px)`); the capsule is 48px high with 44px input/button targets. Below 1100px, brand and navigation stay on the first navbar row and search fills a second row. The panel is bounded to the viewport; its two labeled selectors stack below 600px. The rail starts 12px below the measured masthead; the full calendar fits a 600px-tall desktop viewport. Shorter than 600px, use the same bounded calendar disclosure as phones. Each date group shows one full-width event per row at every viewport size, as requested December 4, 2026. Keep the shared Manila eventDay projection. Within each date, show known start times earliest first, followed by events with no stated time. Equal times and untimed ties preserve source order; never invent a time. Existing public eligibility still excludes unresolved dates. Full wrapping 20px titles (18px at 600px and below), 14px time/organizer/location/interest text, 8px vertical/10px horizontal card padding, 4px between rows, 20px between date groups and 8px below date headings. Organizer and metadata groups each have 8px top spacing. A prominent image leads each row on the left, with details beside it: 160 × 160px on desktop, 112 × 140px at 600px and below, and 96 × 120px at 360px and below. Image-to-text gaps are 24px, 16px and 12px respectively; natural image ratios and uncropped artwork remain. Event listings are borderless, with paper fill, 12px corners and no shadow. Preserve the visible keyboard focus outline. Rows show only the image, supported start time, event name, organizer, location and interest. Omit ongoing/end summaries, prices, registration/review badges and separate attendance labels from rows; keep those facts in event reading. Online events show “Online” as their location. Known start times use Manila time without a repeated PHT suffix. Date-only events have no invented time. Geography stays in reading.

Missing, unsafe or failed event images in main/no-filters listings and event details use the same text-free painting with gouache and oil-pastel-like texture: loose blue, sage, ochre and terracotta marks on cream. The local `brand/event-placeholder-painting.webp` fills the existing responsive slots with `object-fit: cover`; it is decorative and hidden in forced-colors mode. Valid original artwork and other prototype presentations remain unchanged. See [asset provenance and prompt](docs/brand/event-placeholder-painting.md).

Date-group headings show Today and Tomorrow for matching Manila dates and the normal date otherwise. They update at Manila midnight and on focus/visibility recovery; exact dates remain in time semantics and accessible labels, with stable calendar targets.

Calendar event-date buttons and enabled month arrows share the navbar's subtle initial background pop: 280ms, scaling through (1.07, .94), (.98, 1.04), then normal size. A decorative CSS pseudo-element carries the motion; numbers, event dots, arrow icons, native targets and the glass panel stay stationary. Preserve transparent 2px gutters and focus outlines. Apply only to fine-pointer hover with normal motion and no forced colors. Pointer exit restores the default immediately; reduced motion preserves static color feedback. Forced colors hides the decorative layer and retains system borders.

The calendar uses the same displayed event-day groups, never deadlines or standing programs. Event dates have a pale cobalt fill and dot; dates whose groups intersect the viewport below the sticky masthead and compact controls use solid cobalt with paper text. Observe the whole group, including later rows after its heading leaves the viewport. Accessible labels include the date, event count and whether listings are in view. Today retains an independent 2px underline, with or without events, and omits its dot to keep that mark clear. This December 9 refinement replaces the old solid-fill meaning for Today. Clear 2px gutters separate adjacent highlights without shrinking targets. Forced colors uses Highlight/HighlightText for visible dates and preserves today's underline.

Selecting a date focuses its existing heading and uses native smooth scrolling without filtering or changing the URL. The user rejected the pale full-row arrival wash on December 9. Instead, the destination date text and timeline dot turn cobalt while a 3px underline draws beneath the date label, holds and fades over 1100ms; feedback clears at 1200ms. Only the underline scales/fades; text and layout stay still and the background stays clear. Calendar fills transition over 160ms. Wheel, touch, keyboard, another click, resize, navigation, visibility and motion-preference changes cancel pending feedback and scrolling. Reduced motion jumps immediately with static cobalt text/underline; forced colors uses a system outline around the date label. Month navigation is bounded by today and listed months; visible groups bring their month into view when the displayed month no longer contains a visible group. Manual month browsing persists until group visibility changes. Desktop cells/navigation stay 36px with a 14px month title; below 1100px preserve the collapsed native disclosure and 44px targets. No normal helper text below the calendar; loading and empty-month status remain.

On desktop, the calendar retains a frosted glass panel: translucent paper gradient, 18px backdrop blur, slight saturation, 16px corners and a soft shadow. Its decorative layer extends 16px beyond the desktop content, preserving the existing grid and target sizes. Below 1100px and on short desktop viewports, the expanded disclosure uses a bounded paper overlay. Reduced transparency and unavailable backdrop filtering use opaque paper; forced colors uses Canvas without blur or shadow. Keep keyboard focus visible.

Below 1100px, the two-row navbar stays sticky and an initially closed calendar disclosure remains above the list. Keyed search and navigation elements reorder in the DOM to match each layout's visual order. Crossing the breakpoint closes the filter popover, preserves focus on a search or navigation control, and returns focus from a panel field to Filters. Expanded calendars use a bounded overlay with 44px date/navigation targets; very short viewports scroll within the overlay. Choosing a day closes it and reveals the date below the measured sticky controls. Focusing navbar search or opening Filters closes the calendar disclosure. Desktop expansion returns when both width and height allow it. Only Enter and Show results request a results reveal from the search controls; refresh and event Back retain their original scroll behavior. Measure visible masthead and rail dimensions before section return positioning, including after resizing on an auxiliary route. Close the filter popover when the mounted board is hidden. The current Manila date updates at midnight and on focus/visibility return. Calendar month survives detail/Back; the calendar is hidden while reading.

December 4 restoration: the user reverted the artwork color experiment. Cards
again use original paper white (`#faf9f6`), dark text, muted metadata and cobalt
time/hover. Remove image-derived gradients, sampling, adaptive text colors and
reserved fade padding; keep original 8px/10px padding and full copy width. Poster
artwork, painted fallback, motion and keyboard/Back behavior remain unchanged.
Historical color-bleed reports and screenshots are superseded.

## Learning & certification

Adopted December 4, 2026. Programs stay after dated events and outside event counts/calendar dates. Their section aligns with the event-list column, reserving the desktop calendar's 252px plus 108px gap and filling the content width below 1100px. Use two equal columns at 1212px and above and 820–1099px, otherwise one; a third card keeps its column width. Cards retain paper/Manrope/cobalt with complete 1px `--discovery-control-line` outlines, 12px corners, 16px body padding, 16px titles, 13px supporting copy and 20px vertical/16px horizontal grid gaps.

Each 128px image header uses the official ISC2 CC badge on pale green, TESDA logo on white or Ignite artwork. Shared self-hosted assets remain in `frontend/public/prototypes/learning-cards/` with provenance; these identities add no benefit or endorsement claims. Keep title, publisher/eligibility status, benefit, availability, native disclosure, official action and checked date together. TESDA's first benefit sentence stays visible and its remaining catalogue moves verbatim into the disclosure. Preserve existing-holder restrictions, digital-registration requirements, uncertain cutoffs and separate costs.

Disclosures have 44px targets and official links 48px targets, with visible cobalt focus. Courses retain a 600ms first-view fade per saved program and bounded 2.5-degree mouse tilt with a 220ms return inside a stationary wrapper. They do not use the event rows' horizontal hover shift. Keyboard focus reveals immediately; touch has no tilt. Reduced motion and forced colors keep cards static; forced colors also hides decorative artwork and keeps system-colored content, actions and outlines. Validation, loading/error/empty states, seven-day verification expiry, Manila deadlines and internal review horizons remain unchanged. Main links stay on `/` with no prototype footer; the comparison keeps its own navigation. See `docs/learning-cards-prototype.md`; main captures: `.impeccable/review/learning-cards-main/`, motion evidence: `.impeccable/review/courses-motion/`.

### Course reading · December 5, 2026

Course details now share the main event-details format: title and publisher/benefit
byline, fixed artwork-derived dark-to-paper backdrop, a 380px uncropped artwork
column beside the 80% paper/18px-blur facts panel, and the full benefit below beside
a warm availability/verification note. Use the shared 44/36/30px title scale,
32px grid gaps, 18px artwork/panel corners and cobalt official action. The facts
remain course-specific: availability/deadline, eligibility, and costs/conditions.
The full TESDA catalogue stays in the description. At 800px the grids stack;
long content grows naturally and forced colors hides artwork and uses system
surfaces. Keep the 1240px alignment, 40/24/16px gutters and existing glass masthead.

This supersedes the old split course reading layout and placement of the action
and checked date below the image. Course previews remain full-card links with
128px artwork, title, publisher/benefit label and introduction. The course
controller, official URLs, expiry, Back/history/Escape and focus/scroll restoration
are unchanged. See `docs/course-details.md` for implementation and verification.

## Reading, state and accessibility

The main/no-filters Sources page shares the listing's fixed, viewport-sized grey-to-paper background: grey through 50svh and paper by 85svh, with a transparent footer. Forced colors uses Canvas without the gradient. Its two default return buttons read “Back to events”; contextual returns to a submission, program or account keep their specific labels and existing focus/scroll behavior.

Event reading replaces discovery at every width. Title/organizer/notes span the reading page; from 900px, artwork/schedule and facts/actions/description use two columns with a 56px gap. Smaller screens stack. Title sizes remain 40px desktop, 32px tablet and 28px phone; description 16px/1.75. Back, Escape and history restore the focused event and exact scroll. Direct retained Past links still resolve while the board remains Upcoming-only. Expired/unavailable links never substitute another event.

Description formatting (December 9, local): render paired `*italic*`, `**bold**` and `***bold italic***` as semantic emphasis within the existing paragraphs and bullets. Preserve saved wording, decorative symbols, line breaks and literal unmatched/escaped markers. Organizer HTML and links remain text; this is a small emphasis subset, not a full Markdown renderer. Keep the current typography and spacing.

Description disclosure (December 10, local): begin with an approximately 360-character preview, ending at a word boundary with paired emphasis preserved. A cobalt 44px “See more” control reveals the full saved description and the existing “What we found” evidence note; “See less” collapses both. Keep the control available for short or missing descriptions so evidence remains reachable, and retain ticket options independently. Store expansion on the current event history entry, restoring it before recommendation Back restores scroll; a newly opened event starts collapsed. No source copy is rewritten.

Event Back (December 9, local): label the event detail control “Back”. Opening a recommendation pushes a browser-history entry. Back, Escape and browser Back return one event at a time, restoring the originating recommendation's focus and reading position; the final return restores the original listing card, filters and scroll. Direct event links retain the in-site listing fallback. Keep the current crossfade, quiet-mode behavior and native modified-link actions.

Keep the existing shared controller, saved cache, Philippine projection, retention gates and evidence wording. Taxonomy remains stored; removing type and cost controls does not alter eligibility or event facts. Learning & certification programs retain eligibility, availability, verification expiry and benefit deadlines separately from event dates.

Inside the event listing, after all date groups, a pale-blue invitation says “Good events bring us together.” and “Know one we’re missing? Help the community find it.” Submit Event links to `/?view=submit-event`. The invitation is the final child of `#results`, outside dated-event groups, with the same card edges (28px left inset, 20px on phones), 20px after the last event and 56px before Learning. Its “Help us grow” heading occupies the usual date-label position, with matching 16px bold type, timeline dot and dashed rail, then 8px before the card. It has no time semantics or calendar entry. Keep this heading outside the motion frame and keep the card title one heading level below it. Keep it available in loading, error and empty states. The latest supplied reference changes the invitation into a compact horizontal strip, visibly shorter than desktop event rows. Preserve the wording. Use a flat pale-blue fill (#e7effa), subtle blue edge (#b7d5fc), brighter blue button (#2275db, #1a63bd hover), dark title and muted supporting copy. This supersedes the metallic gradient. The user then slightly enlarged the strip for readability: a 44×48px slot with centered 36×44px figures, 12px gaps, 14px vertical / 16px horizontal padding and 10px corners. The 16px title and 14px supporting line use 1.4 line height with 4px separation; the action sits at the right. Its visible surface is 40px tall and the padded native link keeps a 60px target. On phones use 12px padding, 8px gap and a 32×40px logo slot, with the action below the copy at the right. Height grows naturally for wrapping/enlarged text. This supersedes the event-sized artwork footprint for the invitation only. The i loops a 1600ms, 28-SVG-unit hop with a soft landing; the t waves its right arm between −22° and −55° over 1800ms around the original shoulder. Only SVG transforms animate. Intersection/visibility checks pause the loops offscreen, below half visibility, in hidden tabs and on hidden routes. Reduced motion shows the original static silhouette; forced colors hides the figures. Figure loops work on touch independently of the mouse-only card effects. Its stationary outer section carries the event rows’ 1600px perspective, 8px right shift and up-to-4-degree mouse tilt (220ms arrival, 180ms return). A 24px approach zone around the native link settles the card before the button’s inset surface follows the mouse by at most 8px horizontally / 5px vertically (260ms arrival, 160ms return). Measure the action from untransformed layout geometry. Leave, cancel, press, focus, scroll, resize, blur, hidden tabs and preference changes reset motion. Keyboard, touch, reduced motion and forced colors remain static; forced colors hides the figures and retains a system border. This replaces the former ruled invitation and removes “Share it with CommunIT for review.” The supplied compact reference later replaced the metallic material with a flat pale-blue surface. The decorative edge remains absolutely positioned and ignores pointer input. Forced colors replaces the fill and action with system colors and retains a system panel border.

The dedicated reading page retains the shared masthead and Back control. Submit event has its own fixed, viewport-sized CommunIT blue-to-paper gradient (#b7c9f4 → #e7effa at 45% → paper at 85%), blue-muted copy (#40526f), an opaque paper form and transparent footer. Keep the navbar’s shared transparent styling and 18px blur. Back reads “Back to events,” with no added top gap, a 44px target and 12px before the content. Forced colors replaces the gradient with Canvas. At up to 1240px wide, aligned with the masthead and shared 40/24/16px gutters, its left column holds a 40px heading and restrained review guidance; a bordered paper form occupies the right. At 800px and below the 32px heading precedes the form and guidance follows it; the heading drops to 30px at 360px and below. Form inputs and primary actions retain the existing 8px corners, 48px minimum height and cobalt focus. The form saves event name, Philippine date/time and public link as a private pending submission; it never publishes automatically. Back, Escape and browser history restore the previous focus/scroll. Drafts and pending results remain in memory across navigation. Errors preserve input; confirmed acceptance clears it and announces review. Static snapshots explain unavailability without API calls. Source credit remains a small line in event reading.

Contact and corrections (December 10, local): one in-site form reuses the submission page’s gradient, paper sheet, native controls, cobalt focus and responsive stack. Corrections begin with a read-only attached event ID; the message precedes optional name and reply email. Keep the shared security check and Send action after the fields, with no account-specific CAPTCHA explanation. Errors retain the draft; a receipt confirms private review. Back restores the originating reading context. The former email-draft helper is removed.

Visible cobalt keyboard focus; native wheel/touch scrolling. Date-jump targets clear the sticky header. Organizer actions are at least 48px; header and phone calendar controls at least 44px. Compact desktop calendar targets are 36px as explicitly requested. Main/no-filters event rows shift 8px right while hovered with a fine mouse pointer, including at the center, and tilt up to 4 degrees per axis. Keep the 220ms arrival and 180ms return inside a stationary wrapper. Learning cards retain their 2.5-degree tilt without this shift. One reveal per saved ID, reset on leave/scroll/blur, no transformation of scrolling ancestors, reduced-motion/forced-colors static presentation and no touch tilt remain. Main retains event search and filters through event reading/Back; calendar dates and counts follow matching events.

Opening event reading now uses a native same-document 160ms ease-out crossfade
when supported. Snapshots precede the DOM commit; history, scroll and title focus
commit before the animation finishes. Keep the immediate 160ms opacity fallback,
a shared native 120ms return crossfade for event and course details, with the
existing immediate opacity fallback, quiet-mode instant navigation and cancellation on scroll,
resize or superseding navigation. No spatial movement or extra loading waits.
See `docs/event-details.md` for pending-callback and theme-transition guards.

Event reading places current public contributor nicknames directly after the organizer
and before category pills in the wrapping header. Omit missing names and keep one
credit with bidi isolation; source/verification metadata stays in the evidence note.

Contributor nickname setup is an Operate extension of the account surface. A native
480px paper dialog uses Manrope, a cobalt Use nickname action, 48px controls and
32px padding (24px on small phones). It prefills the server-assigned random label,
explains public event credit, and offers editing plus Not now. Preserve keyboard
cycling, Escape/Back, private-session cleanup, natural wrapping and bounded scrolling
with enlarged text; forced colors uses Canvas/ButtonFace. Existing account layout
and explicit clearing remain. See `docs/google-accounts.md` and
`.impeccable/surfaces/google-accounts.md`. No new artwork or motion.

## Verification and implementation map

Owner access is an Operate extension at `/?owner=sign-in` and `/?owner=analytics`, using the same identity, palette and type. The narrow labeled sign-in form has no public account creation. The Owner dashboard offers Submissions, Current listings and Benchmarks. Submissions has pending/approved/rejected controls, escaped names, Philippine dates, public links and owner review actions. Approve and publish requires confirmation and retains a benchmark; Remove is contributor-only and preserves history. Current listings shows upcoming/ongoing, non-cancelled events in chronological order with active counts and two-day expiry copy. Date-only events never receive an invented time. Website activity follows the queue with its own period selector, unboxed six-metric strip, daily counts and event/course tables. Three metric columns and stacked tables fit phones; wide layouts show six metric columns and paired listing tables. Keep loading, unconfigured, error, empty and expired-session states explicit. A public Analytics & privacy disclosure offers opt-out. The selected period uses Manila dates; visitor counts are estimates and organizer clicks do not claim completed registrations. Implementation: `frontend/src/owner.tsx`, `owner.css`, `analytics.tsx`; operating details: `docs/owner-analytics.md`. No new raster artwork. Existing design tokens and legacy prototype systems remain unchanged.

Entry: `frontend/src/main.tsx`; shared presentation: `frontend/src/warm-discovery.tsx`; adopted CSS: `frontend/src/no-filters.css` over `warm-refined.css`, followed by `learning-cards.css`; learning cards: `frontend/src/learning-program-card.tsx`; calendar: `frontend/src/listing-calendar.tsx`; source navigation wrapper: `frontend/src/source-sharing.tsx`.

Calendar/navigation regression checks: `frontend/e2e/listing-calendar.spec.ts` (defaults to main; `COMMUNIT_DESIGN_ROUTE` can select the comparison). Current main captures: `.impeccable/review/no-filters/main-adoption/`. Prototype history and checks: `docs/no-filters-prototype.md`. Adoption does not collect data, redirect the API database, change services/schedules or deploy remotely.

## Readiness refinements · December 6, 2026

December 8 mobile event artwork refinement: at widths up to 600px, the event
picture aligns with both edges of the details column below it. Preserve original
image proportions, square fallback artwork, 18px corners and the 28px column gap.
Tablet, desktop and course artwork sizing retain their existing rules.

The December 8 event details refinement removes the enclosing facts panel and
its price row. The title, organizer and categories now lead the details column,
after the picture on phones. Date, location, registration status and actions sit
directly on the backdrop and scroll normally. Light text and outlined secondary
buttons match the heading; the date badge remains paper. The fixed dark gradient
extends through the bare group, including expanded Share fallback content.
Course panels and the continuous paper behind the description remain unchanged.

Above 800px, event facts distribute spare poster height across their two or three
rows; the actions and poster share a bottom edge. Extra requirements sit below
that edge. If text needs more height than the image, preserve its proportions
and align it at the bottom. Mobile keeps its natural stack. CSS subgrid handles
this alignment without image measurements or fixed detail heights.

The reading masthead uses a stable 96% paper backing over the poster palette,
fully opaque with reduced transparency and Canvas in forced colors. This replaces
its former transparent backing without changing navbar geometry or motion.
The Submit Event invitation uses `#1768c8` for readable small text. At 600px and
below, its action is a left-aligned text link with an arrow beneath the copy,
without a solid button fill; retain a 44px tap target and visible keyboard focus.
Desktop retains its solid button. Main event headings in the list are native
permalink anchors with the same card typography and focus treatment.

The December 10 footer shipped at 19:48PHT, release `20261210T114836Z`; public
verification passed. Within the existing 1240px width, an enlarged CommunIT wordmark and
unchanged C/i/t SVG sit beside an account-aware email invitation. The outer footer
uses a warm-to-lilac gradient, plum text, 16px corners and a soft shadow, retaining
its own background over poster-derived event-page colors. Its utility row keeps
**Last listing check**, the original Manila timestamp, **Each listing shows its own
check date.**, Contact us and Privacy; copyright and Philippines · PHT follow below.
Missing dates stay omitted; existing reading/static privacy visibility stays intact.

Event detail pages use a compact utility footer: omit the identity/logo/tagline
and footer email invitation, remove the empty upper band and divider, and retain
the listing check, Contact, copyright and timezone. The homepage footer and
in-content event email invitation remain unchanged. This December 10 simplification
supersedes the full footer on event details.

The email panel reuses the deployed event invitation's lilac/mint gradients over
#e1d7ff, plum heading #38235e and body #51416d. Its inset white glass has 44% opacity,
a 1px 80%-white border, 12px corners, 12px blur and 20px padding. The outer panel
has 16px padding and corners. The 48px-minimum action uses a #603b8d outline and
text over 30%-white fill, with 68%-white hover fill; this approved footer treatment
supersedes earlier footer-specific cobalt or solid-plum action guidance. Account
availability, subscribed/pending/unavailable copy, original account links and exact
Back/focus/scroll behavior remain authoritative; browsing needs no account.

At 760px and below, identity, invitation and utility content stack in reading order;
email outer/inset padding becomes 12px/16px. Text, including the wordmark and
copyright, wraps when actual text size doubles. Contact and privacy targets remain
at least 44px, with native disclosure behavior and visible keyboard focus. There is
no new entrance or pointer motion. Reduced motion disables action transitions;
reduced transparency and unsupported blur use opaque #f2ebff glass, and forced
colors uses system surfaces, text, borders and focus. No new raster or dependency.
Scope and evidence: `frontend/prototypes/footer-community/README.md` and
`.impeccable/surfaces/footer-community.md`. Supporting
paragraphs use `text-wrap: pretty`; factual copy is preserved. Static invitations
explain unavailability without an active submission action. Date fields show the
inclusive Manila range; account benefits follow actual email availability.


## Account and owner arrival focus · December 10, 2026

The account and owner h1 navigation targets receive focus without a visible
rectangle; all interactive keyboard focus indicators remain. The owner password
page and account-footer Owner access link are retired. Legacy owner sign-in and
anonymous/expired owner routes return to the existing Google account page.
Approved Google account owner access still opens the dashboard. This refines the
existing Operate surfaces without changing layout, typography, palette or controls.

## Lilac email invitation · December 10, 2026

The user-selected lilac option is deployed. The email heads-up beside About uses
opaque #e1d7ff, heading #38235e, body/note #51416d, outlined action #603b8d and hover
#47266e with white text. Use 16px corners and 20px internal padding, reduced to 16px
at 600px/below. Keep the fixed palette inside the cream paper, independent of the
changing poster-derived backdrop. Registration stays primary; shared footer
buttons remain cobalt. Preserve 44px action targets, visible focus, native account
Back and system forced-color surfaces/borders. No new motion or artwork.
The color picker and alternate palettes are prototype-only. Release evidence:
`data/lilac-invitation-live-2026-12-10/review.md`.

## Mobile listing consistency · December 10, 2026 (deployed)

User rejected full-width metadata beneath the image. Through760px, all text now
stays in a single natural-flow column to the right of80px square posters. Cards
use12px padding/gap,17px full titles at1.35 line height,13px organizer,12px location
and11px topic. Time/title have4px separation; organizer starts8px after the heading,
metadata6px later. Location and topic are separate rows within the text column.
The decorative32px arrow occupies the bottom-right; the full-card link is the
large touch target. No truncated copy or fixed card heights. Forced colors shares
the geometry. Desktop is unchanged. Deployed20:36:54PHT; preview5204 remains local. Evidence:
`data/mobile-listing-2026-12-10/right-column/`.

Mobile alignment follow-up: posters are vertically centered beside the entire
text column. When a topic is absent, the arrow shares the location row; no empty
topic row is reserved. Natural heights and12px bottom padding remain. This
supersedes top-aligned artwork and the always-present bottom row above. Deployed
December10 at20:36:54PHT. Release evidence and guarded rollback:
`data/mobile-listing-live-2026-12-10/review.md`. Preview5204 is retained.

## Signed-out account invitation · December 10, 2026 (local)

The signed-out Persuade surface uses a compact1120px two-column composition:
lilac/mint invitation with44px headline, Google action and visible privacy copy;
contributor-name specimen and compact factual benefits beside it. Below800px it
stacks, with32px headline and24px invitation padding. The blue specimen accepts
an unsaved nickname only; do not imply that typing creates or updates an account.
Keep actual email-availability copy, 44px controls, native scrolling and system
forced colors. The existing Back handler now reads “Back.” Signed-in account
layout is unchanged. Sources, measurements and local-only status are recorded in
`docs/account-layout.md` and `data/account-welcome-2026-12-10/review.md`.

## Email-first account welcome · December 10, 2026 (local)

Supersedes the signed-out nickname-preview treatment above. “Community, in your
inbox.” leads the signup invitation. Reserve the strong lilac/mint surface and
white inset for the illustrative email; use a lilac availability note. A native
purple checkbox previews an optional learning section without persisting or
sending anything. Keep the actual delivery/confirmation limitation visible.
Contributor credit is a quiet secondary sentence. Preserve the compact two-column
layout, mobile stack, Back and authenticated settings. Details/evidence:
`data/account-welcome-2026-12-10/email-focus/review.md`.

## Account invitation refinement · December 10, 2026 (local)

The approved right email preview remains unchanged. The left invitation now uses
20px padding,16px corners and a warm white surface with a soft lilac corner.
A32–40px two-tone headline and216×48px Google artwork within a56px-high action
establish the hierarchy. Group truthful delivery and privacy copy with restrained
info/shield icons; availability is inline within the invitation, superseding the
separate lilac note above. Contributor credit stays secondary. Default1350×610
fits without scrolling; natural mobile/expanded flow and forced colors remain.
Evidence: `data/account-welcome-2026-12-10/invitation-polish/review.md`.

The final account invitation and email-preview treatment above was approved and
deployed December10 at21:28:59PHT. Right email preview remains as approved;
capability-driven delivery copy follows the actual session. Four signed-out
approved captures and two signed-in baseline captures match pixel-for-pixel.
Release evidence: `data/account-welcome-live-2026-12-10/review.md`.

## Location discovery and stable weekly features · December11,2026

Approved and deployed. Location panel follows the two weekly sections. It uses
rose/apricot/cream with berry#843e58 selected pills and#4e2b3a text,16px radius
and existing Manrope. Full city/region labels wrap into evenly filled rows;44px
minimum targets. Fine-pointer hover sends one650ms glint and lifts child text2px
without moving the hit target; touch/reduced/forced stay still. NCR remains a
broad fallback, not inferred city data. Selection focuses and scrolls to results.
Weekly features ignore listing filters and include all eligible upcoming records
under existing weekly/deadline rules. Closing section retains an honest placeholder
when empty. Location tokens include explicitly restricted events; those hide only
from the default unfiltered listing, and eligibility labels remain in features.

## Desktop density and contextual scroll controls · December 11, 2026

Approved and deployed. At desktop widths from 1100px, the application renders at 90% scale. Mobile/tablet sizing stays unchanged. Through 600px, two 48px circular controls sit at the bottom right: back to top appears after 0.75 viewport of scrolling; calendar appears beneath it only while the event-listing region is in view. Calendar uses a centered 22px plain calendar symbol, solid existing accent and white stroke; up-arrow uses the existing light surface. Calendar opens above the controls with bounded internal scrolling, Escape/outside dismissal and original date navigation. The next-month arrow uses accent fill only when that month contains matching listings. No decorative motion; return to top scrolls smoothly unless reduced motion is requested. Runtime: compact-scroll.css and listing-calendar.tsx. Release evidence: data/compact-scroll-live-2026-12-11/review.md.

## Area-to-city browsing · December 11, 2026 (local)

Location panel uses the existing warm treatment. Area choices replace themselves
with All [area] and available cities; All areas returns to the root. Focus stays
in the panel for drill-down, then moves to results on city/All [area] selection.
Source/evidence: data/location-drilldown-2026-12-11/review.md. Not deployed.

December11 local refinement supersedes expanding-to-fill tokens and helper notes:
chips fit content, explanatory notes are removed, and the title retains Browse by
location followed by chevrons and selected area/city. Existing sequential fades
and reset controls remain. Build plus nine browser and three motion groups pass.
Evidence: data/location-drilldown-2026-12-11/review.md. Not deployed.

Location spacing refinement (December11, local): All areas belongs in the chip row,
keeping the breadcrumb heading and title-to-chip gap consistent across selection.
Evidence: data/location-drilldown-2026-12-11/review.md.

Location drill-down and refinements published December11 after user approval.
Finish: shipped. Main sources match production; nine public browser groups pass.
Evidence/guarded rollback: data/location-drilldown-live-2026-12-11/review.md.
Supersedes the local-only status of these location refinements.

December11 local mobile refinement: through600px, tighten panel/chip spacing and
breadcrumb typography; abbreviate repeated All [area] to All and make Back icon-only
with full accessible names. Keep44px targets and full city names/counts. Root panel
is47% shorter at390px; tablet/desktop unchanged. Evidence and captures:
data/location-mobile-2026-12-11/review.md. Not deployed.
