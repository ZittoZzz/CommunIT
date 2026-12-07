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

On November 29, 2026, the user adopted the labelled straight-moving preview into the main app and removed the temporary spiral guide and its toggle. `frontend/src/hero-showcase.tsx`/`.css` now provide the default IntroBoard showcase; `/prototypes/still-showcase.html` loads the same main entry. The desktop stage uses 38.1966% / 61.8034% copy/artwork columns with zero column gap and 24px row gap; internal copy padding and showcase inset separate them. The headline pair is approximately proportioned, with responsive clamps taking precedence over an exact ratio. Phones stack copy, scroll cue and previews in three rows with 24px gaps. Desktop preview figures use the smaller of half the available track width after its 24px gap or the artwork-slot height plus 76px. This keeps height-filling square posters at most 100px apart, while preserving uncropped intrinsic image proportions; wide strips may reveal part of the next poster. Phone figures remain full-width. Each animation pitch is the actual figure width plus the 24px gap, preserving the 10.5-second pace and seamless wrap. Preserve the existing Manrope, palettes, static planes, logo opening, shared data/controller and native scrolling.

The opening has a fixed “Upcoming event previews” heading and “See something you like? Find the details in the list below.” explanation. Up to six distinct saved upcoming-event posters travel right to left on one straight horizontal track, one poster pitch every 10.5 seconds at constant speed. Each full date/location/title/organizer caption travels with its own uncropped poster; omit unsupported fields. There is no vertical arc, tilt, scale change, caption-dominance fade or reading dwell. A repeated run supplies the seamless wrap and is hidden from assistive technology. Posters and captions remain noninteractive. There are no playback controls or hover/focus pause handlers. Reading, logo preparation, offscreen and hidden-tab states still pause without resetting phase. Reduced motion and forced colors show the first two previews statically without playback controls; one preview is static without controls and zero previews hide the section. Use the existing loaded public board only; preserve saved public image URL provenance, reject invalid/credential-bearing URLs and exclude failed images without adding discovery or generated raster assets. The directory repeats its 650ms fade-and-rise (opacity .35 to 1, translateY 24px to 0, cubic-bezier(.16,1,.3,1)) whenever it enters from below after the visitor has scrolled back to the hero. Observe the stationary directory container and animate its inner content so motion cannot retrigger the observer. Rearm only when the directory is fully below the viewport; filters, list browsing and detail return do not replay it. Cancel the active entrance when leaving for the hero, opening a detail, hiding the tab or changing to reduced motion/forced colors. Quiet modes stay immediately visible. No calendar, loader, curtain or synthetic delay is introduced.

The intro masthead and stage share a 1440px maximum width and identical inline padding, aligning the logo with the headline: `clamp(24px, 4vw, 64px)` on desktop, 20px at 760px and below, and 16px at 360px and below. The stage uses 24px row spacing, with 24px top/20px bottom padding on desktop and 26px top/12px bottom on phones.

“Scroll to browse events” is a centered, transparent row inside the intro-stage grid: beneath both copy and posters on desktop, between copy and previews on phones. Cobalt Manrope 13px/600 text with 1.5 line-height sits beside an 18px decorative down arrow, with a 10px gap and 8px block padding. It stays in normal flow, with no sticky positioning or opaque panel. After window.scrollY exceeds 48px, the passive scroll observer sets aria-hidden immediately and the cue fades from opacity 1 to 0 while moving down 6px over 180ms ease-out; visibility becomes hidden after the transition and its grid space remains reserved. Returning to 48px or less makes it visible immediately and reverses the opacity/translation from their current values. Reduced motion and forced colors switch visibility/opacity immediately with no translation. Keep it plain text, pointer-transparent and unfocusable: no link, button, bounce or scroll interception.

The user adopted the dark appearance on November 28, 2026. `main.tsx` now mounts `AppearanceBoard`, which supplies the same `SourceSharingBoard` and mounted IntroBoard. The main app and normal production build share the light and navy palettes in `frontend/src/appearance.tsx`/`.css`. A quiet sun/moon control switches appearance without changing the directory, reading context or poster colors. A fresh tab starts light even when the operating system is dark; the tab's `communit:theme` preference is restored before the app module loads. `/prototypes/dark-mode.html` is a Vite alias to this same entry, with no separate prototype component or stylesheet.

Event details inherit the selected appearance without a theme control or separate toolbar. Back to the board starts 36px from the top on desktop and 20px on phones; matching scroll margins preserve that inset on selection and direct links.

The Sources & method page is reachable via **Sources** beside Philippine Time in the intro masthead. Its underlined 12px masthead link matches the muted timezone color, retains cobalt hover/focus feedback and has a 44px target and precedes the timezone on desktop, stacking above it on phones. The CommunIT home link fits its visible logo and wordmark, with a 44px minimum height; empty masthead space is not interactive. The masthead entry opens the reading page; Back/Escape/history restore the opening link and scroll, including zero, with a masthead-link fallback at scroll zero after direct visits or reloads.

Using the approved project-default public inbox, with an optional build-time `VITE_CONTACT_EMAIL` override, event reading adds a secondary Report a correction email link after primary actions and before the description, and board/detail/source-page footers add Contact us. Correction drafts include the saved event title and same-site event permalink. An explicitly blank or invalid override hides contact UI. Contact us also appears after Coverage & limits in the Sources & method link row, sharing the footer email destination and the row’s wrapping, 44px link style. These 44px links use existing cobalt focus and forced-colors support; no new tokens or automatic sending/removal.

<!-- impeccable:design-map -->
Name: CommunIT
Colors: primary: cobalt #2457d6; secondary: art-lilac #e8e6f8; neutral: ink #0e2c5a; primary: cobalt-hover #183bac; primary: evidence-surface #edf2ff; secondary: art-violet #6d5bb9 (+48 more; exact values above, metadata in the sidecar)
Fonts: Manrope (display, intro-purpose, intro-community, intro-scope, intro-cue, headline, title, body, label)
Spacing: xs 8px, sm 12px, md 16px, lg 24px, xl 32px, reading 48px
Radius: control 8px, nav 6px, card 12px, cover 10px, feature 16px, intro-action 30px
North Star: "The Conference Programme"
Rules:
- The Cobalt Signal Rule. Reserve the strongest cobalt for hero emphasis, selected state and organizer actions; keep chronological rows visually quiet.
- The Full Title Rule. Let titles and supported metadata wrap; do not replace meaning with ellipses to force a fixed row height.
- The Flat Canvas Rule. Use color and spacing to separate surfaces; do not add floating card shadows to the browsing rows.
Don't:
- Don't restore the historical Compact presentation or another comparison style as the main design without a user selection.
- Don't imply generated geometry is an official organizer poster or use color to invent a topic.
- Don't add floating row shadows, continuous listing-cover animation or a second independent event-data path.
- Don't use fabricated event counts or fill absent facts with invented values.
Do:
- Do preserve the full-viewport invitation, native scroll transition, navy section selection and cobalt action hierarchy.
- Do keep saved event data, Manila date precision and visible uncertainty intact.
- Do use static inline SVG fallback art and uncropped large organizer images.
- Do let phone titles, filters and metadata wrap without losing their content.
- Do preserve visible focus, reduced motion, forced colors and native page scrolling.
Map: frontend/src/appearance.tsx
Map: frontend/src/appearance.css
Map: docs/dark-mode-prototype.md
Map: frontend/src/hero-showcase.tsx
Map: frontend/src/hero-showcase.css
Map: frontend/src/intro-board.tsx
Map: frontend/src/source-sharing.tsx
Map: data/intro-preview/
Map: docs/intro-preview/README.md
Map: .impeccable/review/event-finder-prototype/
Full: .impeccable/design-full.md (read a section when you need its detail)

Public sections are **Upcoming** and **Past**. Only resolved event start dates qualify. Completed events leave the operational database seven days after their end, with the start day used when no end is saved; calendar-day rules use Manila time. Hidden/expired links show unavailable. See AGENTS and RUN_LOCAL for retention precision, cache and maintenance behavior.

The appearance control is a transparent 44×44px sun/moon button with an 18px glyph and an action label for assistive technology. Its 620ms circular palette reveal preserves scroll and browsing state while the poster-and-caption window stays live in its shared appearance transition group, preserving motion or its existing paused state; older browsers use a 420ms color fade. Reduced motion, forced colors and hidden tabs switch immediately. Original posters retain their colors on light backing. Full control, palette and motion rules are in the full guide and sidecar.

Search keeps its field and toolbar steady while the tray is open: reserve the Clear filters action and count badge, and bound the result-count width (wrapping on narrow phones). Clear/count visibility fades over 140ms ease-out. Inactive Clear is disabled, removed from tab order and hidden from assistive technology; activating Clear returns focus to Search or Filters. A changed ordered result set from search/filter/section input gets a single 160ms ease-out opacity arrival from 0.65 to 1. Matching stays synchronous; unchanged matches, data-only refresh and reading/Back do not restart it. Rapid input continues from the current opacity without queuing; no list remount, snapshots, layout animation, debounce or extra data request. Reduced motion and forced colors use immediate feedback; hidden tabs cancel result motion.

Interest and attendance now animate the complete selection: the main dropdown fades in over 150ms, fades out over 140ms using a retained discrete-display panel, and the changed control label fades in over 140ms. Selection and focus updates stay immediate. A closing panel is inert, pointer-transparent and hidden from assistive technology at once; rapid reopening reverses the exit without timers. Reduced motion and forced colors switch immediately. Browsers without discrete display transitions close immediately. The existing 160ms result fade remains shared; legacy BoardFilters does not opt into retained panels.

Public scope, adopted November 29, 2026: Philippine community events, in person and online. International records are excluded before display, including cached boards and event links. Retain saved geography/evidence and legacy badge tokens; this scope change does not redesign cards or infer new Philippine connections.

Event reading density, November 29, 2026: let long titles use up to 40ch across both columns, fully wrapping at 32–44px (32px on phones). Keep a 12px title gap and 16px organizer gap. Desktop artwork uses `clamp(200px, 32svh, 280px)` with a 16px gap above the schedule; phone artwork remains 230px. The facts panel uses 20px padding (18px on phones), with a 16px gap to actions and 48px minimum organizer/Share targets. Preserve 14px facts and uncropped posters. The longest current title, schedule/location, facts and primary actions fit 1360×607 at normal zoom; unusually long content, review notes, extra facts and narrow/zoomed screens continue in native page flow without clipping or forced fitting.

Event opening, November 29, 2026: Event navigation commits synchronously before any animation: no browser snapshots, outgoing page animation, capture delay or held navigation highlight. The incoming reading view appears immediately and settles from .72 to 1 opacity over 160ms ease-out; Back, Escape and browser Back restore the board and use a 120ms opacity arrival. There is no slide, scale, blur, clipping or animation delay. Preserve controller focus, selection, history, filters and exact scroll restoration. Back and Escape can interrupt opening; wheel/touch scrolling, resize, hidden tabs and preference changes cancel visual feedback without discarding navigation. Reduced motion and forced colors bypass animation; missing animation support leaves immediate navigation usable. Direct entry and browser Forward remain immediate. Do not restore the rejected thumbnail expansion or full-page slide/recede effect. Press feedback is a subtle tint and arrow shift only while held, with no blue border or inset outline. The programmatically focused reading title has no outline; interactive controls keep keyboard-only focus indicators, including a single ring around the event card. No added dependency, loading curtain or new data request.

The directory heading is “The event board.” with “Browse by date, or filter by interest and how you’d like to attend.” underneath. This identifies the browsing surface without repeating the hero’s invitation. Preserve the generous heading row (144px minimum desktop, 104px minimum at 760px and below, growing for wrapped copy), responsive 28–46px desktop / 26px phone title, muted supporting text and Back to intro aligned right. The visible H2 remains the controller’s fallback focus target.
