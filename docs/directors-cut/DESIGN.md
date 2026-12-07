---
name: CommunIT — Director’s cut
description: An isolated festival-programme comparison for Philippine tech-event discovery.
colors:
  cobalt: "#2457d6"
  navy: "#102d45"
  muted: "#4c6275"
  mint: "#d9f0e5"
  canvas: "#f4f7fa"
  surface: "#fff"
  line: "#d6e0e9"
  hover: "#edf3fb"
  poster-mat: "#e8edf4"
  facts: "#e4edf9"
  night-ink: "#e6edf7"
  night-muted: "#adbed4"
  night-blue: "#9bb8ff"
  night-mint: "#193b36"
  night-canvas: "#111e30"
  night-surface: "#1a2a40"
  night-line: "#384b64"
typography:
  display:
    fontFamily: '"Manrope", "Helvetica Neue", Arial, sans-serif'
    fontSize: "clamp(44px,5.4vw,76px)"
    fontWeight: 800
    lineHeight: 1.02
    letterSpacing: "-.04em"
  headline:
    fontSize: "27px"
    fontWeight: 750
    lineHeight: 1.25
    letterSpacing: "-.03em"
  title:
    fontSize: "21px"
    fontWeight: 700
    lineHeight: 1.35
    letterSpacing: "-.025em"
  body:
    fontFamily: '"Manrope", "Helvetica Neue", Arial, sans-serif'
    fontSize: "15px"
    lineHeight: 1.5
  organizer:
    fontSize: "13px"
    lineHeight: 1.6
rounded:
  badge: "6px"
  control: "8px"
  search: "10px"
  poster-top: "11px 11px 0 0"
  card: "12px"
spacing:
  tight: "8px"
  control: "12px"
  phone-gap: "16px"
  phone-gutter: "20px"
  desktop-gutter: "24px"
  column-gap: "64px"
components:
  filter-button:
    backgroundColor: "{colors.surface}"
    rounded: "{rounded.control}"
    padding: "10px 12px"
  search:
    backgroundColor: "{colors.surface}"
    rounded: "{rounded.search}"
    padding: "13px 16px 13px 42px"
  event-card:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.navy}"
    rounded: "{rounded.card}"
  event-card-hover:
    backgroundColor: "{colors.hover}"
  section-selected:
    backgroundColor: "{colors.navy}"
    textColor: "{colors.surface}"
    rounded: "{rounded.badge}"
  geography-badge:
    textColor: "{colors.cobalt}"
    rounded: "{rounded.badge}"
    padding: "3px 8px"
---

# Design System: CommunIT — Director’s cut

## Overview

**Creative North Star: "The community festival programme"**

A contemporary festival programme for Philippine community technology events: a brief mint invitation, confident Manrope type and real poster artwork lead into chronological browsing. The atmosphere is welcoming and direct, with supported event facts always visible beside the expressive artwork.

This is an unadopted comparison at `/prototypes/directors-cut.html`. Its source is `frontend/src/directors-cut.tsx` and `.css`, layered over the shared styles. The root design system remains canonical. These tokens describe implemented source, not a claim of usability validation.

**Key Characteristics:**

- Brief invitation and immediately available filters.
- Uncropped artwork with wrapping event titles.
- Flat, bordered surfaces with cobalt interaction cues.

## Colors

Cobalt provides the primary accent; mint provides the secondary invitation field. Navy text, muted metadata, white cards and a cool canvas keep the programme readable. Fine borders separate poster cards; hover uses a pale blue tint. The reading view uses the blue facts surface.

The `night-*` tokens replace the prototype’s light palette in explicit dark appearance. Shared controls retain the existing appearance system. Forced colors uses Canvas, CanvasText, LinkText and Highlight.

## Typography

Existing self-hosted Manrope supplies every role. Heavy, tightly tracked display type makes the short invitation recognizable; smaller headings and full wrapping titles support scanning. The body token records the inherited base, while metadata is predominantly 12–13px. At phone widths the display becomes `clamp(40px,9.6vw,56px)` with 1.08 line height, the programme heading becomes 24px, and card titles become 18px. Reading titles use `clamp(32px,3.4vw,48px)` with 1.12 line height and a 34ch maximum.

## Layout

Masthead, invitation and programme share a 1328px maximum border-box container with 24px side padding. The invitation has content-driven height, two columns at 1.25fr/1fr and 38px/42px vertical padding. It is a short introduction, with no opening sequence. A normal-flow comparison row links to the remix and current site.

Dated groups contain three columns with 24px gaps. Artwork occupies a 210px-high mat and uses `object-fit: contain`; copy has 18px 20px 20px padding. At 1100px and below the programme has two columns and section tabs move beneath search/disclosures. At 760px and below, use 20px gutters, stacked invitation copy and horizontal single-column cards with a 100px square poster, 14px padding/gap and wrapping metadata. At 360px and below, gutters become 16px and posters become 72px; the result toolbar uses an 8px gap and 9ch count width, with compact horizontal padding on Filters (8px) and Clear (4px). Day labels scroll naturally.

## Elevation & Depth

The prototype uses tonal fields and fine borders rather than new shadows. Shared filter overlays keep their existing depth and keyboard behavior. Hover changes the card tint and title color; posters remain stationary.

## Shapes

Soft rectangular cards and controls use the frontmatter radius scale. Desktop poster mats follow the card’s upper corners; phone mats use the control radius. Keep the full poster visible and let card height follow its text.

## Components

The prototype reuses `App`, `AppearanceBoard`, `SourceSharingBoard` and `ExploreBoard` through optional `introPresentation` and `initialFiltersOpen` inputs. Main defaults remain unchanged. The local presentation replaces the intro only; it does not fork saved-board data, event selection or evidence semantics.

- **Filters:** open initially, retaining the existing toggle and single-select interest/attendance panels. Search and disclosures have a 48px minimum height. Upcoming/Past retain counts and keyboard tab navigation; phone section controls have a 44px minimum height.
- **Event cards:** real posters or existing geometric fallbacks sit above supported facts on desktop and beside them on phones. Philippines badges retain their pin, border and text. Selection opens the shared dedicated reading view.
- **Reading:** preserve organizer actions, Share, correction contact, What we found, uncertainty notes and Back focus/scroll restoration. The desktop cover uses a 350px height variable; the phone cover is 280px high.
- **Navigation:** existing CommunIT identity, Events, Sources and appearance controls remain reachable. The timezone label hides visually in the phone masthead; shared accessible Philippine Time context remains.
- **Feedback:** preserve shared immediate navigation with 160ms opening/120ms return opacity arrival, the 200ms filter reveal and reduced-motion/forced-color fallbacks. No new hero motion is introduced. Visible prototype focus uses a 3px cobalt outline with 4px offset; shared card focus retains its full-card indicator.

## Do's and Don'ts

### Do

- Do preserve saved facts, uncertainty, Manila dates and native scrolling.
- Do retain the CommunIT mark, existing Manrope and accessible keyboard controls.
- Do use saved organizer artwork and existing geometric fallbacks.

### Don't

- Don’t adopt this prototype into the main app without a new user instruction.
- Don’t crop posters, invent event facts or add generated raster assets.
- Don’t add a logo opening or a full-height hero to this comparison.
