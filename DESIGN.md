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

Adopted on December 3, 2026 from the completed no-filters prototype. Main `/` mounts `WarmApp refined noFilters learningCards`, imports `warm-refined.css`, `no-filters.css` and `learning-cards.css` in that order, and uses `data-warm-discovery data-warm-refined data-no-filters data-learning-cards`. The user adopted the completed illustrated learning cards on December 4, 2026; their comparison remains at `/prototypes/learning-cards.html`. The comparison remains at `/prototypes/no-filters.html`; main never shows its prototype footer and its home/section links stay on `/`. This supersedes the previous search, filter rail, date chips and visible result-count presentation. Previous design records: `docs/archive/design-before-calendar-2026-12-03/`.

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

The 56px sticky header is transparent and shadowless, matching the underlying canvas like the earlier navbar, with its original 18px backdrop blur. The December 4 jelly refinement removes the separate paper tint and shadow. Unsupported blur and reduced transparency use opaque paper; forced colors uses Canvas, an explicit bottom border and no blur. Keep the 36px logo and wordmark; below 600px show the logo alone, with a 28px mark at 360px and below. Preserve its exact accessible CommunIT name and opening-handoff geometry.

Navbar links are Events, Courses, Sources and Sign in (Analytics for a signed-in owner). Keep native destinations from `navigation.ts`: logo `/`, Events `/#events`, Courses `/#courses`, Sources `/?view=sources` and owner routes. Sources keeps its separate contextual Back action. Links retain 44px stationary hit areas, visible keyboard focus and current-page semantics; enlarged text/long owner labels may wrap and grow the masthead. Shared mobile styling lives in `no-filters.css`.

Events, Courses and Sources labels stay stationary on hover. Their pale cobalt background gets a small 280ms initial squash/stretch, settling at its normal size. Sign in (and its Analytics replacement) retains the earlier 420ms label jelly pop, settling 2px up at 1.08 scale; pointer exit returns it over 160ms. Native links and the logo never move. The shared plate travels between targets over 240ms and fades over 120ms, using `framer-motion/mini`. Rapid changes interrupt smoothly; click, window blur, resize and quiet-mode changes reset motion. Hidden/unmounted targets cancel animations without committing styles. Keyboard focus remains static, and touch, reduced motion and forced colors have no jelly deformation. Reduced motion switches the plate immediately; forced colors hides it and retains system outlines. This initial-only pop with a preserved account hover follows the user's refinement.

Main opens once per tab session with an animated assembly of the supplied C/i/t logo: the C draws around the two arriving figures and the wordmark rises through a mask. Hold at least 2.2 seconds and wait for the saved event response, page fonts, navbar logo and visible hero posters to decode before the 600ms handoff into the actual navbar. A five-second readiness limit keeps stalled downloads from trapping visitors (5.6 seconds including handoff). There is no Skip button. Prepare poster positions underneath the opening so starting motion never switches from a different layout. Failed-image replacements are checked too; below-fold lazy images do not delay the opening. Reduced motion and forced colors use the complete static identity with no minimum delay or traveling transition. Direct event and auxiliary reading links bypass it. Fresh Events/Courses fragments (including their legacy aliases) finish this opening and the actual hero typing, hold the completed phrase for 300ms, then focus and scroll to the requested section. Quiet modes use the complete static phrase immediately. In-tab section links switch the mounted view during layout without a reload or hero flash; user input cancels deferred position correction. Preserve native URLs, modified clicks, history and event-card return context. See `docs/section-navigation.md`. Hero typing and poster motion wait until it closes; underlying content is inert during the opening. Resizing or enabling reduced motion during the handoff completes it immediately.

The main/no-filters hero leaves room for Upcoming events, the first date and the beginning of the first event in the opening viewport. Its minimum height is `calc(100svh - 304px)`, reserving 248px below the 56px header; below 1100px use `calc(100svh - 368px)` to account for the collapsed calendar. Short desktop/tablet viewports (height ≤820px, width ≥601px) use a 112px poster stage, 78×96px posters and the existing compact headline scale, with tighter vertical spacing. Content can grow naturally on very short or enlarged-text views; never clip the copy or Browse action to force a listing glimpse. Its exact supporting copy is “Tech meetups, workshops and competitions across the Philippines.”. Keep the centered two-line headline, one-time typing transformation from “Find your next community” to “Find your next communIT”, and Browse events button. The accessible heading stays stable. The repeated category footnote below Browse events is removed. The existing saved-poster ribbon, side arc on wide displays and original image ratios remain. No visible Pause/Play control; stored pause preferences still apply. Hidden/offscreen states suspend scheduling. Reduced motion shows the final heading and static artwork; forced colors omits decoration. Keep the bounded fine-pointer magnetic CTA; no touch movement or scrolling interception. See `docs/warm-discovery/hero-typing-2026-12-03.md` and `docs/warm-refined/README.md` for preserved motion details.

## Listings and calendar

Self-hosted Manrope. Main content is at most 1240px, with 40px desktop gutters, 24px below 1100px and 16px at 360px and below. Upcoming events is the only listing heading. Omit the supporting sentence, Today/timezone line, visible count, search, date chips and all filter facets. Keep learning programs and the submission invitation after the dated events.

Desktop uses a flexible list and a sticky 252px calendar, separated by 108px. Each date group shows one full-width event per row at every viewport size, as requested December 4, 2026. Maintain stable same-day order and the shared Manila eventDay projection. Full wrapping 20px titles (18px at 600px and below), 14px time/organizer/location/interest text, 8px vertical/10px horizontal card padding, 4px between rows, 20px between date groups and 8px below date headings. Organizer and metadata groups each have 8px top spacing. A prominent image leads each row on the left, with details beside it: 160 × 160px on desktop, 112 × 140px at 600px and below, and 96 × 120px at 360px and below. Image-to-text gaps are 24px, 16px and 12px respectively; natural image ratios and uncropped artwork remain. Event listings are borderless, with paper fill, 12px corners and no shadow. Preserve the visible keyboard focus outline. Rows show only the image, supported start time, event name, organizer, location and interest. Omit ongoing/end summaries, prices, registration/review badges and separate attendance labels from rows; keep those facts in event reading. Online events show “Online” as their location. Known start times use Manila time without a repeated PHT suffix. Date-only events have no invented time. Geography stays in reading.

Missing, unsafe or failed event images in main/no-filters listings and event details use the same text-free painting with gouache and oil-pastel-like texture: loose blue, sage, ochre and terracotta marks on cream. The local `brand/event-placeholder-painting.webp` fills the existing responsive slots with `object-fit: cover`; it is decorative and hidden in forced-colors mode. Valid original artwork and other prototype presentations remain unchanged. See [asset provenance and prompt](docs/brand/event-placeholder-painting.md).

Date-group headings show Today and Tomorrow for matching Manila dates and the normal date otherwise. They update at Manila midnight and on focus/visibility recovery; exact dates remain in time semantics and accessible labels, with stable calendar targets.

Calendar event-date buttons and enabled month arrows share the navbar's subtle initial background pop: 280ms, scaling through (1.07, .94), (.98, 1.04), then normal size. A decorative CSS pseudo-element carries the motion; numbers, event dots, arrow icons, native targets and the glass panel stay stationary. Existing date/hover colors, solid cobalt Today (with or without events), transparent 2px gutters and focus outlines remain. Apply only to fine-pointer hover with normal motion and no forced colors. Pointer exit restores the default immediately; reduced motion preserves static color feedback. Forced colors hides the decorative layer and retains system borders and Today colors.

The calendar uses the same displayed event-day groups, never deadlines or standing programs. Event dates have a pale cobalt fill and dot with no white outlines; clear 2px gutters around each date separate adjacent highlights without shrinking targets. Accessible labels include the date and event count. Today has a solid cobalt fill with white text even without events. Forced colors uses Highlight/HighlightText for Today, with a 1px Highlight border; other date buttons use 1px LinkText borders. Selecting a highlighted date focuses and scrolls to that date heading without filtering or changing the URL. Month navigation is bounded by the current month and months containing listed events. Desktop cells/navigation are 36px with a 14px month title. No normal helper text below the calendar; loading and empty-month status remain.

The calendar sits on a frosted glass panel: translucent paper gradient, 18px backdrop blur, slight saturation, 16px corners and a soft shadow. Its decorative layer extends 16px beyond the content on desktop, or 8px vertically and 12px horizontally below 1100px, preserving the existing grid and target sizes. Reduced transparency and unavailable backdrop filtering use opaque paper; forced colors uses Canvas without blur or shadow. Keep keyboard focus visible.

Below 1100px the calendar is a native disclosure above the list, initially closed. Expanded phone calendars use 44px date/navigation targets and a 308px grid, borrowing the outer gutter at 320px without overflow. Desktop expansion returns when crossing the breakpoint. The current Manila date updates at midnight and on focus/visibility return. Calendar month survives detail/Back; the calendar is hidden while reading.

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

Keep the existing shared controller, saved cache, Philippine projection, retention gates and evidence wording. Taxonomy remains stored and visible where relevant even though filter controls are removed. Learning & certification programs retain eligibility, availability, verification expiry and benefit deadlines separately from event dates. 

Inside the event listing, after all date groups, a pale-blue invitation says “Good events bring us together.” and “Know one we’re missing? Help the community find it.” Submit Event links to `/?view=submit-event`. The invitation is the final child of `#results`, outside dated-event groups, with the same card edges (28px left inset, 20px on phones), 20px after the last event and 56px before Learning. Its “Help us grow” heading occupies the usual date-label position, with matching 16px bold type, timeline dot and dashed rail, then 8px before the card. It has no time semantics or calendar entry. Keep this heading outside the motion frame and keep the card title one heading level below it. Keep it available in loading, error and empty states. The latest supplied reference changes the invitation into a compact horizontal strip, visibly shorter than desktop event rows. Preserve the wording. Use a flat pale-blue fill (#e7effa), subtle blue edge (#b7d5fc), brighter blue button (#2275db, #1a63bd hover), dark title and muted supporting copy. This supersedes the metallic gradient. The user then slightly enlarged the strip for readability: a 44×48px slot with centered 36×44px figures, 12px gaps, 14px vertical / 16px horizontal padding and 10px corners. The 16px title and 14px supporting line use 1.4 line height with 4px separation; the action sits at the right. Its visible surface is 40px tall and the padded native link keeps a 60px target. On phones use 12px padding, 8px gap and a 32×40px logo slot, with the action below the copy at the right. Height grows naturally for wrapping/enlarged text. This supersedes the event-sized artwork footprint for the invitation only. The i loops a 1600ms, 28-SVG-unit hop with a soft landing; the t waves its right arm between −22° and −55° over 1800ms around the original shoulder. Only SVG transforms animate. Intersection/visibility checks pause the loops offscreen, below half visibility, in hidden tabs and on hidden routes. Reduced motion shows the original static silhouette; forced colors hides the figures. Figure loops work on touch independently of the mouse-only card effects. Its stationary outer section carries the event rows’ 1600px perspective, 8px right shift and up-to-4-degree mouse tilt (220ms arrival, 180ms return). A 24px approach zone around the native link settles the card before the button’s inset surface follows the mouse by at most 8px horizontally / 5px vertically (260ms arrival, 160ms return). Measure the action from untransformed layout geometry. Leave, cancel, press, focus, scroll, resize, blur, hidden tabs and preference changes reset motion. Keyboard, touch, reduced motion and forced colors remain static; forced colors hides the figures and retains a system border. This replaces the former ruled invitation and removes “Share it with CommunIT for review.” The supplied compact reference later replaced the metallic material with a flat pale-blue surface. The decorative edge remains absolutely positioned and ignores pointer input. Forced colors replaces the fill and action with system colors and retains a system panel border.

The dedicated reading page retains the shared masthead and Back control. Submit event has its own fixed, viewport-sized CommunIT blue-to-paper gradient (#b7c9f4 → #e7effa at 45% → paper at 85%), blue-muted copy (#40526f), an opaque paper form and transparent footer. Keep the navbar’s shared transparent styling and 18px blur. Back reads “Back to events,” with no added top gap, a 44px target and 12px before the content. Forced colors replaces the gradient with Canvas. At up to 1240px wide, aligned with the masthead and shared 40/24/16px gutters, its left column holds a 40px heading and restrained review guidance; a bordered paper form occupies the right. At 800px and below the 32px heading precedes the form and guidance follows it; the heading drops to 30px at 360px and below. Form inputs and primary actions retain the existing 8px corners, 48px minimum height and cobalt focus. The form saves event name, Philippine date/time and public link as a private pending submission; it never publishes automatically. Back, Escape and browser history restore the previous focus/scroll. Drafts and pending results remain in memory across navigation. Errors preserve input; confirmed acceptance clears it and announces review. Static snapshots explain unavailability without API calls. The older email-draft helper is retained in source but is no longer mounted. Source credit remains a small line in event reading.

Visible cobalt keyboard focus; native wheel/touch scrolling. Date-jump targets clear the sticky header. Organizer actions are at least 48px; header and phone calendar controls at least 44px. Compact desktop calendar targets are 36px as explicitly requested. Main/no-filters event rows shift 8px right while hovered with a fine mouse pointer, including at the center, and tilt up to 4 degrees per axis. Keep the 220ms arrival and 180ms return inside a stationary wrapper. Learning cards retain their 2.5-degree tilt without this shift. One reveal per saved ID, reset on leave/scroll/blur, no transformation of scrolling ancestors, reduced-motion/forced-colors static presentation and no touch tilt remain. Main has no filter controls or calendar filtering state to restore.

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

Main footers follow the supplied December 6 reference: compact logo/wordmark and
two-line community statement at left; **Last listing check**, the original Manila
timestamp, **Each listing shows its own check date.**, and inline Contact us/Privacy
controls at right. A full-width divider separates the current Manila-year copyright.
The two columns stack at 600px; links retain 44px targets and native privacy behavior.
Missing dates stay omitted; existing reading/static privacy visibility stays intact. Supporting
paragraphs use `text-wrap: pretty`; factual copy is preserved. Static invitations
explain unavailability without an active submission action. Date fields show the
inclusive Manila range; account benefits follow actual email availability.
