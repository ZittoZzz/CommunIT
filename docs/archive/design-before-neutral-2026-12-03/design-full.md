---
name: CommunIT
description: An animated invitation followed by chronological community event discovery.
colors:
  cobalt: '#2457d6'
  cobalt-hover: '#183bac'
  evidence-surface: '#edf2ff'
  ink: '#0e2c5a'
  canvas: '#fbfcfe'
  white: '#ffffff'
  muted: '#526780'
  line: '#dce4ef'
  field: '#f1f5fb'
  row-hover: '#edf2fa'
  art-lilac: '#e8e6f8'
  art-violet: '#6d5bb9'
  international-ink: '#6150a8'
  art-ai-surface: '#d6e1ff'
  art-ai-ink: '#5479d5'
  art-software-surface: '#e2edb6'
  art-software-ink: '#819745'
  art-community-surface: '#ffdccc'
  art-community-ink: '#d68869'
  art-security-surface: '#d6e8e1'
  art-security-ink: '#549c84'
  art-cloud-surface: '#dfdaf9'
  art-cloud-ink: '#8d7ed2'
  intro-canvas: '#f7f9f5'
  intro-mint: '#e2eee7'
  intro-blue: '#e6edf8'
  intro-muted: '#49607d'
  appearance-ink: '#476184'
  night-paper: '#101c2c'
  night-canvas: '#111e30'
  night-surface: '#1a2a40'
  night-hover: '#22364e'
  night-ink: '#e6edf7'
  night-muted: '#adbed4'
  night-accent: '#9bb8ff'
  night-line: '#384b64'
  night-tint: '#1e3153'
  night-intro-mint: '#193539'
  night-intro-blue: '#1a2f51'
  night-international-surface: '#2b2447'
  night-international-ink: '#c6b7ff'
  night-poster-mat: '#f8fafc'
  night-art-surface: '#2b2949'
  night-art-ink: '#b1a1ec'
  night-art-ai-surface: '#223859'
  night-art-software-surface: '#2d3b27'
  night-art-software-ink: '#b4cc7d'
  night-art-community-surface: '#45302c'
  night-art-community-ink: '#e9ad8b'
  night-art-security-surface: '#1f3e38'
  night-art-security-ink: '#8ccbb2'
  night-card: '#152338'
  night-review-ink: '#f1cc8e'
  night-action-hover: '#3366e3'
typography:
  display:
    fontFamily: '"Manrope", "Helvetica Neue", Arial, sans-serif'
    fontSize: clamp(44px, 5.8vw, 84px)
    fontWeight: 800
    lineHeight: 1.09
    letterSpacing: -0.04em
  intro-purpose:
    fontFamily: '"Manrope", "Helvetica Neue", Arial, sans-serif'
    fontSize: clamp(38px, 4.1vw, 59px)
    fontWeight: 800
    lineHeight: 1.1
    letterSpacing: -0.04em
  intro-community:
    fontFamily: '"Manrope", "Helvetica Neue", Arial, sans-serif'
    fontSize: clamp(24px, 2.53vw, 36.5px)
    fontWeight: 800
    lineHeight: 1.25
    letterSpacing: -0.03em
  intro-scope:
    fontFamily: '"Manrope", "Helvetica Neue", Arial, sans-serif'
    fontSize: 16px
    fontWeight: 700
    lineHeight: 1.6
  intro-cue:
    fontFamily: '"Manrope", "Helvetica Neue", Arial, sans-serif'
    fontSize: 13px
    fontWeight: 600
    lineHeight: 1.5
  headline:
    fontFamily: '"Manrope", "Helvetica Neue", Arial, sans-serif'
    fontSize: clamp(32px, 3vw, 44px)
    fontWeight: 700
    lineHeight: 1.1
    letterSpacing: -0.04em
  title:
    fontFamily: '"Manrope", "Helvetica Neue", Arial, sans-serif'
    fontSize: 20px
    fontWeight: 700
    lineHeight: 1.3
    letterSpacing: -0.025em
  body:
    fontFamily: '"Manrope", "Helvetica Neue", Arial, sans-serif'
    fontSize: 14px
    fontWeight: 400
    lineHeight: 1.8
  label:
    fontFamily: '"Manrope", "Helvetica Neue", Arial, sans-serif'
    fontSize: 12px
    fontWeight: 600
    lineHeight: 1.5
rounded:
  control: 8px
  nav: 6px
  card: 12px
  cover: 10px
  feature: 16px
  intro-action: 30px
spacing:
  xs: 8px
  sm: 12px
  md: 16px
  lg: 24px
  xl: 32px
  reading: 48px
components:
  button-primary:
    backgroundColor: '{colors.cobalt}'
    textColor: '{colors.white}'
    rounded: '{rounded.card}'
    padding: 10px 15px
  button-primary-hover:
    backgroundColor: '{colors.cobalt-hover}'
  button-secondary:
    backgroundColor: '{colors.white}'
    textColor: '{colors.cobalt}'
    rounded: '{rounded.card}'
    padding: 10px 15px
  input-search:
    backgroundColor: '{colors.field}'
    textColor: '{colors.ink}'
    rounded: '{rounded.cover}'
    padding: 13px 16px 13px 42px
  section-selected:
    backgroundColor: '{colors.ink}'
    textColor: '{colors.white}'
    rounded: '{rounded.nav}'
    typography: '{typography.label}'
    padding: 9px 12px
  filter-chip-selected:
    backgroundColor: '{colors.cobalt}'
    textColor: '{colors.white}'
    rounded: '{rounded.card}'
    padding: 7px 10px
  event-card:
    rounded: '{rounded.card}'
    padding: 6px
    textColor: '{colors.ink}'
  geography-ph:
    backgroundColor: '{colors.evidence-surface}'
    textColor: '{colors.cobalt}'
    rounded: '{rounded.nav}'
    padding: 3px 8px
  geography-international:
    backgroundColor: '{colors.art-lilac}'
    textColor: '{colors.international-ink}'
    rounded: '{rounded.nav}'
    padding: 3px 8px
  evidence-note:
    backgroundColor: '{colors.evidence-surface}'
    textColor: '{colors.ink}'
    rounded: '{rounded.card}'
    padding: 20px
  filter-toggle:
    backgroundColor: '{colors.white}'
    textColor: '{colors.ink}'
    rounded: '{rounded.control}'
    padding: 10px 12px
  intro-action:
    backgroundColor: '{colors.ink}'
    textColor: '{colors.white}'
    rounded: '{rounded.intro-action}'
    padding: 15px 27px
    height: 54px
  intro-purpose:
    textColor: '{colors.cobalt}'
    typography: '{typography.intro-purpose}'
  intro-community:
    textColor: '{colors.ink}'
    typography: '{typography.intro-community}'
  intro-scope:
    textColor: '{colors.ink}'
    typography: '{typography.intro-scope}'
  intro-scroll-invitation:
    backgroundColor: transparent
    textColor: '{colors.cobalt}'
    typography: '{typography.intro-cue}'
    padding: 8px 0
  appearance-toggle:
    backgroundColor: transparent
    textColor: '{colors.appearance-ink}'
    rounded: '{rounded.control}'
    padding: 12px
    width: 44px
    height: 44px
  appearance-toggle-hover:
    backgroundColor: '{colors.intro-blue}'
    textColor: '{colors.cobalt}'
  appearance-toggle-dark:
    backgroundColor: transparent
    textColor: '{colors.night-muted}'
    rounded: '{rounded.control}'
    padding: 12px
    width: 44px
    height: 44px
  appearance-toggle-dark-hover:
    backgroundColor: '{colors.night-hover}'
    textColor: '{colors.night-accent}'
---


# Design System: CommunIT

## Overview

On November 29, 2026, the user adopted the labelled straight-moving preview into the main app and removed the temporary spiral guide and its toggle. `frontend/src/hero-showcase.tsx`/`.css` now provide the default IntroBoard showcase; `/prototypes/still-showcase.html` loads the same main entry. The desktop stage uses 38.1966% / 61.8034% copy/artwork columns with zero column gap and 24px row gap; internal copy padding and showcase inset separate them. The headline pair is approximately proportioned, with responsive clamps taking precedence over an exact ratio. Phones stack copy, scroll cue and previews in three rows with 24px gaps. Preserve the existing Manrope, palettes, static planes, logo opening, shared data/controller and native scrolling.

**Creative North Star: "The Conference Programme"**

A full-viewport invitation opens CommunIT with an off-white canvas and offset mint/pale-blue planes. Large cobalt Manrope type says “Find tech events.”; the smaller navy line “Meet your community.” gives the reason to participate. Explicit Philippine and online scope leads into native scrolling and a chronological directory of real community events. Scan a gathering, open its reading view and return to the same place.

The user adopted the finished FDE Dojo-inspired intro preview on November 26, 2026 (Asia/Manila). `frontend/src/intro-board.tsx` and `.css` remain the canonical intro and directory presentation. On November 28 the user adopted **Sources & method** into the main app: `main.tsx` mounts `AppearanceBoard`, which supplies `SourceSharingBoard` from `frontend/src/source-sharing.tsx`; that wrapper preserves the existing IntroBoard and supplies a masthead link beside Philippine Time, the same source reading page at `/?view=sources`. The masthead entry preserves the opening link and scroll on return, including scroll zero; direct visits and full reloads fall back to the masthead link at the top of the board. This same composition ships in the production frontend build without a preview flag. It reuses `ExploreBoard` for the directory and `App.tsx` for saved data, controls and event reading. The older Explore introduction and calendar are hidden in this presentation. All search, interest, attendance and section controls remain in Filters. Approved predecessor captures and bounded reference observations remain under ignored `data/intro-preview/`; `docs/intro-preview/README.md` records their provenance. Manrope and the CommunIT mark remain local; event artwork retains its saved public source URL provenance; no reference-site logos, affiliations or third-party component system are introduced.

The approved event-finding opening was adopted on November 28, 2026. Its copy and scoped hierarchy now live in the canonical IntroBoard, preserving SourceSharingBoard and the shared directory/showcase. `/prototypes/event-finder.html` is an alias to the main entry. The prototype's settled reference captures remain in `.impeccable/review/event-finder-prototype/`; current verification belongs in PROJECT_CONTEXT.md.

Using the approved project-default public inbox, with an optional build-time `VITE_CONTACT_EMAIL` override, each event reading view adds a secondary **Report a correction** email link after primary actions and before the description. **Contact us** appears in the board, event-reading and source-page footers. Correction drafts include the saved event title, same-site root event permalink and freeform correction/supporting-link prompts. An explicitly blank or invalid override hides all contact UI; no recipient is invented. Contact us also appears after Coverage & limits in the Sources & method link row, sharing the footer email destination and the row’s wrapping, 44px link style. These links open the visitor's email draft and do not send messages or remove listings automatically.

The user adopted the dark appearance on November 28, 2026. `main.tsx` now mounts `AppearanceBoard`, which supplies the same `SourceSharingBoard` and mounted IntroBoard. The main app and normal production build share the light and navy palettes in `frontend/src/appearance.tsx`/`.css`. A quiet sun/moon control switches appearance without changing the directory, reading context or poster colors. A fresh tab starts light even when the operating system is dark; the tab's `communit:theme` preference is restored before the app module loads. `/prototypes/dark-mode.html` is a Vite alias to this same entry, with no separate prototype component or stylesheet.

**Key Characteristics:**

- A full-viewport off-white introduction with offset color planes, CommunIT identity, explicit event-finding purpose and a wider labelled event-preview showcase with attached captions.
- Static background color planes, straight continuous poster-and-caption motion without playback or hover controls, and native scrolling into the directory.
- A quiet appearance control retains the default light canvas and offers an adopted navy palette without changing event context.
- Date indexes and fully wrapping event titles establish the listing order.
- Navy structures the interface; cobalt identifies emphasis, event selection and organizer actions.
- Static geometric SVG covers and a dedicated reading canvas preserve event recognition and context.
- A quiet masthead link beside Philippine Time and the retained source-credit invitation below the directory open the same Sources & method reading page, preserving the opening link and browsing position.
- Conditional contact and correction email links use an approved public inbox and keep the event's permalink attached to correction drafts.

## Colors

The palette combines an off-white intro, restrained mint/pale-blue planes, deep navy, clear cobalt and topic colors. Frontmatter owns the exact values.

### Primary

- **Cobalt:** hero emphasis, selection, primary organizer action and keyboard focus.
- **Evidence surface:** the supported facts and uncertainty panel.

### Secondary

- **Lilac / violet:** generic geometric artwork. The retained legacy International badge tokens pair lilac with darker international ink; this badge is outside the adopted Philippine-only listing scope.
- **AI blue, software lime, community peach, security green and cloud lavender:** background/line pairs for existing supported topics. These are presentation colors, never evidence that an event has a topic.

### Neutral

- **Ink:** navy event names, brand lettering, secondary community line, scope and active section tab.
- **Intro canvas / mint / blue:** off-white first viewport with two oversized rectangular planes, cropped at different edges and angled 13 degrees. They echo the CommunIT mark without framing the event posters.
- **Canvas / white:** directory ground, section controls and phone cards.
- **Muted:** subordinate information on the light canvas.
- **Line / field / row hover:** quiet divisions and immediate interaction feedback.

### Dark appearance

The `night-*` tokens extend the existing light palette. Night paper and canvas form the intro and directory ground; night surface, hover, line and card separate controls and phone rows without shadows. Night ink and muted text preserve hierarchy, with the brighter night accent for links, emphasis and focus. Primary organizer actions keep cobalt with white text and use the night action hover. The selected section and filter chips use night accent with night paper text. Night tint carries supported facts and PH geography; the separate international pair remains as legacy styling outside the adopted listing scope.

Dark mint and blue planes retain the original geometry. Generated covers use the night artwork pairs, with night accent also supplying AI artwork ink; supported topics still come only from saved evidence. Original organizer posters retain their colors on the light night-poster-mat backing, including transparent images. Review text uses night-review-ink. Forced colors keeps the existing system-color fallbacks and omits decorative planes.

**The Cobalt Signal Rule.** Reserve the strongest cobalt for hero emphasis, selected state and organizer actions; keep chronological rows visually quiet.

## Typography

**Display and Body Font:** self-hosted variable Manrope, with Helvetica Neue, Arial and sans-serif fallbacks. The shared font files provide weights 200–800; no new display family is introduced.

### Hierarchy

- **Opening purpose:** “Find tech events.” uses the scoped `intro-purpose` role, Manrope 800 at `clamp(38px, 4.1vw, 59px)` with 1.1 line-height and −.04em tracking. At 761–1000px it uses `clamp(32px, 4.1vw, 41px)`. Phones use `clamp(32px, 9.5vw, 60px)` with 1.16 line-height. The existing general display token is retained; the opening uses this scoped role.
- **Opening community line:** “Meet your community.” uses `intro-community`, Manrope 800 at `clamp(24px, 2.53vw, 36.5px)`, 1.25 line-height and −.03em tracking. It sits 12px below the purpose; at 761–1000px it uses 24px. Phones use `clamp(24px, 5.87vw, 37px)` and an 8px gap. The pair approximates the golden ratio on wider screens; responsive clamps preserve readability.
- **Opening scope and cue:** scope uses 16px/700, 1.6 line-height (14px on phones); the centered in-flow scroll cue uses 13px/600, 1.5 line-height and an 18px decorative down arrow. The supporting description is 16px, 1.75 line-height and at most 40ch (14px/1.7 on phones). The masthead wordmark is 23px (21px on phones, 20px below 360px).
- **Headline:** the event reading title uses the headline role, limited to 40ch at clamp(32px, 3vw, 44px), and 32px on phones. Long titles wrap.
- **Title:** event names use the title role; intermediate widths use 18px, phones use 19px.
- **Body:** description paragraphs use the body role. Evidence excerpts retain the shared 1.55 line-height; facts are 14px/650.
- **Label:** section navigation uses the label role. Organizer text is 12px; card dates/topics, weekday/year, metadata and footer text are at least 12px at every width; the masthead timezone is also 12px. Dates and counts use tabular figures.

**The Full Title Rule.** Let titles and supported metadata wrap; do not replace meaning with ellipses to force a fixed row height.

## Layout

The first screen is a flex column with at least 100svh, including its normal-flow masthead. Sources & method sits before Philippine Time, followed by the appearance control at the far right. On phones, the source link and timezone stack below the brand/control row. The main stage splits 38.1966% / 61.8034% between left-aligned copy and event previews, with zero column gap and a 24px row gap. Copy has `clamp(24px, 3vw, 40px)` right padding; the showcase has 24px left padding, reduced to 8px at 761–1000px. The headline reads “Find tech events.” in large cobalt type, then “Meet your community.” in smaller navy type. “Across the Philippines and online.” names the scope. Supporting copy reads “Browse meetups, workshops and competitions. Find something to learn, people to meet, and a reason to show up.” The plain cobalt cue says “Scroll to browse events”. Scope sits 28px below the headline (24px on phones), with description 8px beneath scope. The scroll cue occupies a separate full-width second grid row within the stage, below the desktop copy and previews. The intro masthead and stage share a 1440px maximum width and identical inline padding, aligning the logo with the headline: `clamp(24px, 4vw, 64px)` on desktop, 20px at 760px and below, and 16px at 360px and below. The stage uses 24px row spacing, with 24px top/20px bottom padding on desktop and 26px top/12px bottom on phones. Two static, flat color planes sit behind the content, with clear space behind the headline. On phones the mint plane begins around the showcase, preserving the copy area. The labelled showcase keeps a 24px figure gap and caps desktop figure width at `min(calc((100% - 24px) / 2), calc(var(--preview-art-height) + 76px))`. The shared artwork-height value supplies both this cap and the image slot. Height-filling square posters therefore have at most 100px between their visible edges; smaller intrinsic images and other aspect ratios retain their own proportions. A partial next poster may remain visible on wider strips. Each uncropped saved upcoming-event poster has its own attached noninteractive caption. The image slot is `clamp(180px, 30svh, 270px)`, or 180px at 761–1000px; images keep intrinsic proportions. Captions have a 16px top gap, 17px wrapping titles, 14px date/location and 13px organizer text. There are no playback controls, enclosing poster frame, pedestal or spiral guide. The layout grows naturally for short or zoomed windows.

The directory follows in normal document flow. The directory heading is “The event board.” with “Browse by date, or filter by interest and how you’d like to attend.” underneath. This identifies the browsing surface without repeating the hero’s invitation. Preserve the generous heading row (144px minimum desktop, 104px minimum at 760px and below, growing for wrapped copy), responsive 28–46px desktop / 26px phone title, muted supporting text and Back to intro aligned right. The visible H2 remains the controller’s fallback focus target. Its width caps at 1400px, with responsive 24–64px side padding. The calendar is omitted. The background is static and has no scroll listener; native wheel and touch remain untouched. The scroll invitation is plain text; there is no opening CTA. Browser reload/history keep native scroll restoration.

Philippine community events use one chronological directory, with one heading per displayed Manila day. International events are excluded before display, including from old cached boards and permalinks; saved history remains internal. Past runs newest first; other sections run earliest first. Stable same-day ties remain intact, and unresolved event dates are excluded. There are no separate geography headings in the main directory; the archived legacy comparisons retain their historical groups.

Below the introduction, the count, Filters button and optional Clear filters form a wrapping results bar. At 1200px and wider, opening Filters places search, both disclosures and both section tabs on a single row beside the count and toggle. The drawer uses flexible search/disclosure columns and an intrinsic-width tablist. The search keeps its accessible name “Search events” and uses the placeholder “Try hackathon, seminar or workshop”. These examples disappear during typing; no helper row or suggestion controls are added. Below 1200px it returns to the 680px tray with sections below; phones stack search, disclosures and sections. Closing hides all controls while preserving query, choices and section. The visible count names the current section (for example, “10 past events” or “1 upcoming event”), including zero and singular states. Long count labels wrap beside Filters without displacing the desktop tray. The badge counts nonempty search, interest and attendance selections.

At 760px and below, the intro uses three in-flow rows: left-aligned copy, centered scroll cue, then labelled previews, with 24px gaps. The old decorative bottom captions are removed at all widths. The moving strip shows one complete image/text row per pitch, with an 88px image column, 16px gap and 108px image slot. Titles use 16px; date/location and organizer use 12px. Reduced motion and forced colors stack the first two static rows. Captions remain fully wrapping and left-aligned. The directory heading has 24px top padding (42px on desktop). The tray fills the available width with search, dropdowns and tabs on successive rows. Directory side margins are 20px, becoming 16px at 360px. Phone cards grow with text; section counts wrap beneath labels where needed.

Selection hides the intro and directory heading and opens a dedicated reading view at every width. Desktop reading uses approximately .85:1 columns with a 48px gutter (32px below 1100px): cover and schedule on the left, facts/actions/description on the right. At 760px the reading view becomes one column. The reading title starts directly after Back; geography sits in the schedule lead rather than a context eyebrow. Back restores the collection context. The reading surface has native page scrolling with the entire workspace devoted to the selected event.

The board footer adds “Where these events come from.” and a **Sources & method** link. It appears below the directory and stays out of event reading. The source page replaces the visible board while keeping its mounted state. Its canvas caps at 1248px, with a compact CommunIT masthead, Back to the board, page introduction, blue organizer-page note and wrapping section links. Desktop source sections pair a short 260px introduction with a wider list or prose column; phones stack them. Source rows are flat, separated by hairlines, with fully wrapping names, context and destination labels. The closing limits note reuses the evidence tint. No prototype badge or local-preview copy appears in the main interface.

## Elevation & Depth

Opening posters have no shadow or enclosing frame. The board is flat: tonal fields, thin separators and the ink selected section create structure. Cards gain a soft background on title hover or focus; the reading paper has no shadow or enclosing frame. Filter panels overlay the content using their palette-matched surface and accent border. Refresh feedback sits on a separate layer and does not shift the board.

**The Flat Canvas Rule.** Use color and spacing to separate surfaces; do not add floating card shadows to the browsing rows.

## Shapes

Corners become softer as the visual surface grows: controls and navigation use compact rounding, cards and evidence notes use the card radius, and the large cover uses the feature radius. The opening has no CTA button. Hairline separators define the date groups. Artwork consists of six overlapping SVG ellipses rotated into three static orientations; topic evidence selects its color pair. The large fallback cover keeps a topic/date caption, while thumbnail captions are hidden. Accepted organizer images replace the generated art through the shared cover component; the large image remains uncropped.

## Components

### Appearance

The appearance button is an unfilled 44×44px target with an 18px sun/moon glyph, muted resting color, transparent border and control-radius corners. Hover adds a quiet palette-matched fill. Its accessible name and native title state the action: **Switch to dark mode** or **Switch to light mode**. Keep the 3px cobalt focus outline (the brighter night accent in dark mode), button focus and polite state announcement. Place it at the far right of the normal-flow intro and source-page headers. Event details inherit the selected appearance without a theme control or separate toolbar. On phones, Sources & method and Philippine Time remain stacked beneath the brand/control row. Event reading starts with Back to the board at a 36px desktop / 20px phone inset, with matching scroll margins for selection and direct links.

Use one native View Transition to reveal the complete new palette from the pressed button's center to the farthest viewport corner over **620ms cubic-bezier(.4,0,.2,1)**. The glyph fades over **260ms ease** and rotates/scales over **380ms cubic-bezier(.16,1,.3,1)**. Keep the whole `.hero-preview-window`, including both posters and attached captions, in the named `showcase-artwork` live transition group above the root palette reveal. Hide its old snapshot and suppress group crossfade and geometry animation; its new view stays live. Captions recolor in that live group, while the fixed heading and in-flow scroll cue remain in the root reveal. Theme changes never pause or reset the showcase; existing reading, preparation and visibility pauses remain respected. Keep the DOM, page position, filters, reading selection and browser history intact. Rapid toggles supersede earlier transitions; the final input wins. Browsers without View Transitions use an interruptible **420ms ease-in-out** color fade. Reduced motion, forced colors and hidden tabs switch immediately; a restored tab preference does not animate on load. Keep system colors in forced colors.

`frontend/public/appearance-init.js` establishes the saved palette before React for the main HTML and all three Vite aliases. The canonical preference is `communit:theme` in session storage; storage failure must leave switching usable. The former `communit:prototype:theme` key is historical and is not the main preference. Theme changes do not fetch data or navigate.

### Buttons

Primary organizer actions are cobalt with white text, a darker hover and visible cobalt focus. The reading action is at least 48px tall and spans its column. Secondary refresh actions use white, a thin border and cobalt text, with a 44px minimum height. Back is a plain text-and-SVG action. Reduced motion suppresses transitions.

Reading actions include one **Share** button, sharing the CommunIT event permalink. Keep its pale cobalt fill, 14px text and at least 56px height beside the solid organizer action, wrapping below when needed on phones. Wrap labels fully; there is no organizer-share option. Native sharing falls back to copying, then a labeled selectable URL, with polite feedback and stable button widths. The organizer remains the solid cobalt action.

When a valid public contact inbox is configured, **Report a correction** follows those primary event actions and precedes the description. Its understated underlined cobalt link uses 13px/600 text and a 44px minimum target; 12px explanatory copy tells visitors that their email app opens with the event link. **Contact us** uses the same link style in board, event-reading and source-page footers. Preserve wrapping, the 3px cobalt focus outline and system link/focus colors in forced colors. Omit links and explanatory copy when `VITE_CONTACT_EMAIL` is explicitly blank or invalid; an unset variable uses the approved project default. The public build variable needs a Vite restart or a new build after changes; no email server or backend path is added.

### Chips

Interest and attendance now animate the complete selection: the main dropdown fades in over 150ms, fades out over 140ms using a retained discrete-display panel, and the changed control label fades in over 140ms. Selection and focus updates stay immediate. A closing panel is inert, pointer-transparent and hidden from assistive technology at once; rapid reopening reverses the exit without timers. Reduced motion and forced colors switch immediately. Browsers without discrete display transitions close immediately. The existing 160ms result fade remains shared; legacy BoardFilters does not opt into retained panels.

The Filters button sits beside the result count and opens the interest/attendance tray from a closed initial state. The tray enters to the right over 200ms with a 16px translation and opacity reveal; reduced motion removes the animation. On phones it occupies a full row. Its disclosure buttons are white, with cobalt border/text when active or expanded. Shared single-select chips use white resting surfaces and cobalt selected fills, checkmarks and `aria-pressed`. The nested chip panels wrap and overlay the canvas, using their existing 150ms entrance. Touch-capable chips retain a 44px minimum height. Closing the tray preserves values. Escape first closes an open nested panel; a subsequent Escape closes the tray and restores focus to Filters.

### Cards / Containers

Ongoing events have a wrapping clock-and-text line below the organizer: **Ongoing · Ends [confirmed end]**. Use 12px semibold ink with the saved end in Philippine Time; date-only ends remain dates. Without a usable end, show only Ongoing. Keep the original start date and chronological order, and keep signup/review/price metadata independent. The visible end prevents a past start date from implying that a multi-day event has finished.

Each known-geography row starts with a **Philippines** pin badge or **International** globe badge above its title. The Philippines badge uses cobalt on the evidence surface; International uses violet on lilac. Both have a full current-color border, navigation-radius corners, 12px bold text and compact padding. Text and icon distinguish them without relying on color; forced colors retain the border and system text colors. Badges wrap with the date/topic line and never clip on phones. Their labels reflect saved classification only; missing geography stays unlabeled, and Online/eligibility remain separate facts.

Visual rows keep date/topic, event name, organizer and attendance/review preview beside the cover. The whole row is activated through the title button's overlay. Selection colors the title cobalt; keyboard focus outlines the entire row. Desktop cards are flat; phone cards gain a white surface and thin border. The illustrated row is the sole listing presentation. The supported facts note uses the blue-tinted evidence surface and retains the Incomplete marker and Missing line when relevant. Desktop covers occupy 156×108px (148px wide at intermediate widths); rows use 18px gutters and 12px gaps. Date groups use 18px vertical padding, 16px on phones. Phone cards use 12px padding and retain fully wrapping titles/metadata. In phone details, short facts use two columns; multiple interests, deadlines and eligibility span both. The uncropped 230px cover and important notes stay before the organizer action. Excerpts use saved text up to 140 characters, ending at a complete sentence or word. Full descriptions retain supplied paragraph and explicit bullet boundaries as text; missing structure is not inferred.

### Inputs / Fields

Search keeps its field and toolbar steady while the tray is open: reserve the Clear filters action and count badge, and bound the result-count width (wrapping on narrow phones). Clear/count visibility fades over 140ms ease-out. Inactive Clear is disabled, removed from tab order and hidden from assistive technology; activating Clear returns focus to Search or Filters. A changed ordered result set from search/filter/section input gets a single 160ms ease-out opacity arrival from 0.65 to 1. Matching stays synchronous; unchanged matches, data-only refresh and reading/Back do not restart it. Rapid input continues from the current opacity without queuing; no list remount, snapshots, layout animation, debounce or extra data request. Reduced motion and forced colors use immediate feedback; hidden tabs cancel result motion.

The filter-tray search field has a pale neutral fill, inset SVG search icon, thin neutral border and 10px corners. Search is at least 44px tall at every width. The Filters button and revealed filter controls are at least 44px tall with 8px corners. Focus uses the shared 3px cobalt outline. Filters preserve wrapping labels and chevron space.

### Navigation

The masthead wordmark carries the CommunIT home link and cobalt/white mark; the directory has a Back to intro action. The Filters tray carries the two section tabs inside a white bordered container with 10px corners. Tabs use 6px corners, an ink fill with white text when selected, and a pale neutral hover. They stay horizontal, support arrow/Home/End keys and retain tab/panel associations. Desktop tab targets are at least 40px high; phone targets are at least 44px. Tabs remain in normal flow. There is no listing-mode switch.

### Sources & method

The source page extends the established visual system. Its title uses Manrope at 48px on desktop, 40px at intermediate widths and 32px on phones (30px below 360px). Source names use 16px semibold text, context 13px and destination labels 12px. The intro-masthead entry reads **Sources**, using underlined 12px/600 text matching the muted timezone color, cobalt hover/focus feedback and a 44px minimum target. The CommunIT home link fits its visible logo and wordmark with a 44px minimum height; empty masthead space is not interactive. Back, section links and Refresh sources retain at least 44px targets and visible cobalt focus. Row hover adds only the existing evidence tint over 150ms; reduced motion removes the transition, and forced colors retain borders, links and focus.

**Community sources** credits selected public calendars; **Discovery platforms** distinguishes broader search destinations. Credit does not imply partnership, endorsement or complete coverage. The method and limits explain organizer-page priority, saved evidence, uncertainty and the scope of listings freshness. Keep the original event destination in event reading; this page does not add a raw event-evidence list.

`use-public-sources.ts` reads `/api/public-sources` only when the page opens or reopens and when Refresh sources is activated. The response contains reviewed public name, context, URL and destination label, projected from each admitted source's explicit `public_listing` metadata. There is no separate frontend catalogue or runtime-configuration import. Missing/null metadata and disabled, excluded or restricted sources remain hidden. Do not expose candidates, source-health diagnostics, collector routes or secrets.

Loading, retry and empty states keep the method and coverage prose readable. Hide empty groups and their section links. A failed refresh retains the last successful list with an explicit message; the guarded refresh control retains focus while a request is pending. Cancel requests when the page closes. Configuration changes appear on the next opening or refresh, without implying live push. Back, Escape and browser history restore the board's filters, the opening masthead/footer link's focus and original scroll, including zero. Direct visits or full source-page reloads fall back to the masthead link at the top of the board. Section links stay within the source page without adding an extra history stop.

### Intro motion and event reading

The opening copy uses `.intro-purpose`, `.intro-community` and `.intro-scope` within `.intro-hero`; keep their hierarchy scoped to this opening. “Scroll to browse events” is a centered, transparent row inside the intro-stage grid: beneath both copy and posters on desktop, between copy and previews on phones. Cobalt Manrope 13px/600 text with 1.5 line-height sits beside an 18px decorative down arrow, with a 10px gap and 8px block padding. It stays in normal flow, with no sticky positioning or opaque panel. After window.scrollY exceeds 48px, the passive scroll observer sets aria-hidden immediately and the cue fades from opacity 1 to 0 while moving down 6px over 180ms ease-out; visibility becomes hidden after the transition and its grid space remains reserved. Returning to 48px or less makes it visible immediately and reverses the opacity/translation from their current values. Reduced motion and forced colors switch visibility/opacity immediately with no translation. Keep it plain text, pointer-transparent and unfocusable: no link, button, bounce or scroll interception.

The opening has a fixed “Upcoming event previews” heading and “See something you like? Find the details in the list below.” explanation. Up to six distinct saved upcoming-event posters travel right to left on one straight horizontal track, one poster pitch every 10.5 seconds at constant speed. Pitch equals the actual figure width plus the 24px gap; the loop travels the distinct preview count multiplied by that pitch, including after responsive width changes. Each full date/location/title/organizer caption travels with its own uncropped poster; omit unsupported fields. There is no vertical arc, tilt, scale change, caption-dominance fade or reading dwell. A repeated run supplies the seamless wrap and is hidden from assistive technology. Posters and captions remain noninteractive. There are no playback controls or hover/focus pause handlers. Reading, logo preparation, offscreen and hidden-tab states still pause without resetting phase. Reduced motion and forced colors show the first two previews statically without playback controls; one preview is static without controls and zero previews hide the section. Use the existing loaded public board only; preserve saved public image URL provenance, reject invalid/credential-bearing URLs and exclude failed images without adding discovery or generated raster assets. The directory repeats its 650ms fade-and-rise (opacity .35 to 1, translateY 24px to 0, cubic-bezier(.16,1,.3,1)) whenever it enters from below after the visitor has scrolled back to the hero. Observe the stationary directory container and animate its inner content so motion cannot retrigger the observer. Rearm only when the directory is fully below the viewport; filters, list browsing and detail return do not replay it. Cancel the active entrance when leaving for the hero, opening a detail, hiding the tab or changing to reduced motion/forced colors. Quiet modes stay immediately visible. No calendar, loader, curtain or synthetic delay is introduced.

Event navigation commits synchronously before any animation: no browser snapshots, outgoing page animation, capture delay or held navigation highlight. The incoming reading view appears immediately and settles from .72 to 1 opacity over 160ms ease-out; Back, Escape and browser Back restore the board and use a 120ms opacity arrival. There is no slide, scale, blur, clipping or animation delay. Preserve controller focus, selection, history, filters and exact scroll restoration. Back and Escape can interrupt opening; wheel/touch scrolling, resize, hidden tabs and preference changes cancel visual feedback without discarding navigation. Reduced motion and forced colors bypass animation; missing animation support leaves immediate navigation usable. Direct entry and browser Forward remain immediate. Do not restore the rejected thumbnail expansion or full-page slide/recede effect. Press feedback is a subtle tint and arrow shift only while held, with no blue border or inset outline. The programmatically focused reading title has no outline; interactive controls keep keyboard-only focus indicators, including a single ring around the event card. No added dependency, loading curtain or new data request. Back restores the selected card's focus, filters and document scroll position, including the intro's normal-flow height. Reduced motion disables decorative movement and smooth scrolling; forced colors remove the background color planes and preserve visible focus.

## Do's and Don'ts

### Do:

- **Do** preserve the full-viewport invitation, native scroll transition, navy section selection and cobalt action hierarchy.
- **Do** keep saved event data, Manila date precision and visible uncertainty intact.
- **Do** use static inline SVG fallback art and uncropped large organizer images.
- **Do** let phone titles, filters and metadata wrap without losing their content.
- **Do** preserve visible focus, reduced motion, forced colors and native page scrolling.

### Don't:

- **Don't** restore the historical Compact presentation or another comparison style as the main design without a user selection.
- **Don't** imply generated geometry is an official organizer poster or use color to invent a topic.
- **Don't** add floating row shadows, continuous listing-cover animation or a second independent event-data path.
- **Don't** use fabricated event counts or fill absent facts with invented values.

Event reading density, November 29, 2026: let long titles use up to 40ch across both columns, fully wrapping at 32–44px (32px on phones). Keep a 12px title gap and 16px organizer gap. Desktop artwork uses `clamp(200px, 32svh, 280px)` with a 16px gap above the schedule; phone artwork remains 230px. The facts panel uses 20px padding (18px on phones), with a 16px gap to actions and 48px minimum organizer/Share targets. Preserve 14px facts and uncropped posters. The longest current title, schedule/location, facts and primary actions fit 1360×607 at normal zoom; unusually long content, review notes, extra facts and narrow/zoomed screens continue in native page flow without clipping or forced fitting.
