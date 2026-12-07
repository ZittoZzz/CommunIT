---
name: "CommunIT — Luma discovery prototype"
description: "Neutral dated discovery with CommunIT cobalt and saved event artwork."
colors:
  primary: "#2457d6"
  canvas: "#f7f7f5"
  surface: "#ffffff"
  ink: "#252830"
  muted: "#626671"
  line: "#dedfe3"
  tint: "#edf2ff"
  night-primary: "#9bb8ff"
  night-canvas: "#14181f"
  night-surface: "#1e242e"
  night-ink: "#eef0f5"
  night-muted: "#b1b7c4"
  night-line: "#3a4352"
  night-tint: "#243457"
typography:
  display:
    fontFamily: "Manrope, \"Helvetica Neue\", Arial, sans-serif"
    fontSize: "clamp(36px,3.8vw,52px)"
    fontWeight: 800
    lineHeight: 1.15
    letterSpacing: "-.04em"
  heading:
    fontFamily: "Manrope, \"Helvetica Neue\", Arial, sans-serif"
    fontSize: "25px"
    fontWeight: 750
    lineHeight: 1.2
    letterSpacing: "-.025em"
  card-title:
    fontFamily: "Manrope, \"Helvetica Neue\", Arial, sans-serif"
    fontSize: "20px"
    lineHeight: 1.4
    letterSpacing: "-.025em"
  body:
    fontFamily: "Manrope, \"Helvetica Neue\", Arial, sans-serif"
    fontSize: "15px"
    lineHeight: 1.75
  label:
    fontFamily: "Manrope, \"Helvetica Neue\", Arial, sans-serif"
    fontSize: "12px"
  interest:
    fontFamily: "Manrope, \"Helvetica Neue\", Arial, sans-serif"
    fontSize: "13px"
    lineHeight: 1.5
rounded:
  control: "8px"
  poster: "10px"
  card: "14px"
  emblem: "16px"
spacing:
  compact: "10px"
  item: "12px"
  phone: "16px"
  card: "20px"
  gutter: "24px"
  tablet-gap: "32px"
  reading-gap: "48px"
  sidebar-gap: "56px"
components:
  button-filter:
    backgroundColor: "{colors.surface}"
    rounded: "{rounded.control}"
    padding: "10px 12px"
    typography: "{typography.label}"
  button-interest:
    backgroundColor: "transparent"
    textColor: "{colors.muted}"
    rounded: "{rounded.control}"
    padding: "10px 12px"
    typography: "{typography.interest}"
  button-interest-selected:
    backgroundColor: "{colors.tint}"
    textColor: "{colors.primary}"
    rounded: "{rounded.control}"
    padding: "10px 12px"
  input-search:
    backgroundColor: "{colors.surface}"
    rounded: "{rounded.poster}"
    padding: "13px 16px 13px 42px"
    typography: "{typography.label}"
  chip-interest:
    backgroundColor: "{colors.surface}"
    rounded: "{rounded.control}"
    padding: "7px 10px"
    typography: "{typography.interest}"
  card-event:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    rounded: "{rounded.card}"
    padding: "20px"
  nav-masthead:
    textColor: "{colors.muted}"
    padding: "18px 24px"
---

# Design System: CommunIT — Luma discovery prototype

## Overview

**Creative North Star: "The Local Discovery Guide"**

A quiet local guide makes event discovery immediate. Warm neutral canvas, white rows and charcoal Manrope establish a readable baseline; the existing CommunIT two-note mark and cobalt accents supply identity. Dated entries and uncropped saved posters give each event a clear place in the stream.

This is the fourth, code-led comparison at /prototypes/luma-discovery.html, created under delegated design control. It is not the adopted main app. The short introduction, shared event controls and supporting interest index serve discovery; event reading preserves supported facts and uncertainty.

**Key Characteristics:**
- Neutral canvas and restrained cobalt identity.
- Dated timeline with right-hand uncropped artwork.
- One shared interest selection across sidebar and filter controls.
- Native browsing and evidence-preserving reading.

## Colors

Warm near-white and charcoal make the dated stream calm; cobalt carries identity and interactive emphasis. Frontmatter contains the normative primitives from the prototype's scoped CSS variables.

### Primary
- **CommunIT Cobalt** (`primary`): brand emphasis, selected interests, hover borders and focus.
- **Night Cornflower** (`night-primary`): local emphasis on dark surfaces.

### Neutral
- **Warm Canvas** and **White Row** (`canvas`, `surface`): page and event/field surfaces.
- **Charcoal Ink** and **Slate Metadata** (`ink`, `muted`): text hierarchy.
- **Quiet Divider** and **Cobalt Wash** (`line`, `tint`): timeline, boundaries, selected interests and What we found.
- **Night Canvas**, **Night Row**, **Night Ink**, **Night Metadata**, **Night Divider** and **Night Wash**: the matching `night-*` roles.

**The Scoped Palette Rule.** These tokens belong to this prototype wrapper; shared controls may retain their explicit appearance styles.

Dark values apply with `data-theme=dark` inside `forced-colors:none`. Explicit higher-specificity `[data-appearance][data-theme=dark]` overrides remap Explore's canvas/background/ink/text/muted/line/border variables and clear masthead background/border. This records actual cascade behavior; it does not imply every inherited control uses the local palette. AppearanceBoard owns the shared theme control and persistence.

Forced colors uses Canvas/CanvasText for wrapper, board and cards, CanvasText for timeline marks and Highlight for focus and selected sidebar interests. The emblem hides. Shared control/reading fallbacks remain inherited.

## Typography

**Display Font:** self-hosted Manrope, then Helvetica Neue, Arial and sans-serif.
**Body Font:** the same family; no new font assets.

**Character:** open sans-serif forms and tightly tracked headings. Full titles and metadata wrap rather than being clipped to a fixed row height.

### Hierarchy
- **Display:** frontmatter display role for the compact introduction; phones use `clamp(28px,5.8vw,38px)` with 1.2 leading.
- **Headline:** directory heading role; phones reduce it to 23px and hide its supporting line.
- **Title:** row title role becomes 17px/1.45 on phones and 16px at the narrow breakpoint. Reading titles use `clamp(30px,3.3vw,44px)`/1.15, then 32px on phones.
- **Body:** introductory copy; phones reduce it to 13px. Sidebar prose uses 13px/1.75.
- **Label:** toolbar, organizer, secondary day text and comparison footer. Sidebar buttons use the interest role. Other shared type remains defined in its originating stylesheet.

## Layout

Masthead, welcome and discovery share a 1168px maximum width and 24px horizontal padding. The masthead has an 88px minimum height. Welcome padding is 40px top / 48px bottom; the decorative 232×200px panel holds a 158px mark rotated −7 degrees. There is no logo opening or full-height hero in this entry.

Desktop discovery uses `minmax(0,1fr) 232px` with a 56px gap. At 1100px and below the sidebar becomes 200px with a 32px gap; the emblem becomes 200×180px. At 760px and below the sidebar, emblem, Discover masthead link and masthead timezone hide. Interest selection remains in shared filters; time context remains in the inherited footer. Main gutters become 20px, then 16px at 360px. Reading retains its separately specified 20px phone gutters.

Filters start open. The drawer occupies a full toolbar row with two columns, becoming one below 1100px. Upcoming/Past spans the drawer. Shared search, Clear, keyboard navigation and dismissal remain in ExploreBoard. The sidebar directly updates the same topic value; it is ordinary page content, not a fixed overlay.

Day groups reserve 22px for a dashed timeline and 9px dot; phones use 16px and 7px. Each row puts copy left and a 144px square poster right. Poster size becomes 116px at 1100px, 84px at 760px and 64px at 360px. Row padding follows 20/16/14/12px; phone metadata stacks and wraps.

Reading hides masthead, welcome, directory heading and sidebar. Its 1088px container has 32px top padding. A .8fr/1.2fr grid and 48px gap put a 360px-high cover left and title/organizer/alerts/schedule/body right. Below 760px, the paper is a DOM-order column with a 320px cover, 24px bottom margin and 16px container top padding.

## Elevation & Depth

No new box-shadow tokens are authored by this prototype. Flat rows separate through tone, thin borders and whitespace. Hover/focus changes the row border without lifting it. Shared popovers, loading feedback and reading artwork retain their inherited treatments; this document does not redefine their elevation. Scrolling ancestors remain stationary.

## Shapes

Soft rectangular rows use the card radius; artwork uses the poster radius; interest/filter controls use the control radius. The emblem uses the larger panel radius. Thin borders, circular day markers and a dashed timeline supply grouping. Uncropped saved artwork provides event-specific variety.

## Components

### Buttons

Restrained controls stay readable beside event content. Filters has a white surface and minimum 44px target. Sidebar interests are full-width, minimum 44px buttons: neutral at rest, white on hover, cobalt on a tinted wash with 750 weight when selected. Checkmarks and `aria-pressed` also communicate selection. Local keyboard focus is a 3px outline with 4px offset; shared event-card focus retains its single-ring rules.

### Chips

Existing single-select filter chips retain wrapping labels, checkmarks and `aria-pressed`. They use compact padding and the shared control radius, with an accent-filled selection. Touch-capable devices retain 44px minimum targets. This is the existing interest taxonomy and filter state.

### Cards / Containers

White rows use a thin line border and rounded silhouette. Hover changes border/title color while keeping the row stationary. Posters use `object-fit: contain`. All raster content uses existing saved event artwork endpoints; topic artwork stays code-native. No new raster assets were created. Snippet placeholders are documentation labels, not fabricated saved events.

### Inputs / Fields

Search inherits its icon inset, 44px minimum height, thin border and rounded field; the prototype supplies a white surface and 12px text. Shared labels, keyboard behavior and empty/error controls remain functional. More-specific inherited appearance rules may supply dark control colors.

### Navigation

The compact masthead combines the exact accessible CommunIT home identity, Discover anchor, Sources and appearance control. Links have minimum 44px height; hover adds cobalt and underline. Comparison links lead to the remix, Director's cut and current site. Sources & method is the inherited shared reading page, not a redesigned comparison surface.

### Timeline and reading

Day headings pair a strong day with secondary calendar context and a dashed guide. Reading retains supported schedule precision, geography, review notes, What we found and shared organizer/Register/share/correction actions. All data and evidence semantics remain inherited.

The scoped `opening-stamp` rule hides the redundant CommunIT eyebrow on inherited loading/error tickets. Status, heading and Retry remain available.

No local animation is authored. Shared result opacity feedback is 160ms; navigation commits immediately with stationary opacity arrival over 160ms opening / 120ms returning. Shared filter reveal (200ms), panel fade (150ms), appearance transitions and fine-pointer detail-cover feedback remain inherited. Reduced motion and forced colors retain existing immediate/cancel behavior. These timings are source facts, not measured device performance or a limit on every inherited animation.

## Do's and Don'ts

### Do:
- Do retain the existing CommunIT mark and self-hosted Manrope.
- Do retain full wrapping titles, metadata and uncropped supported artwork.
- Do synchronize sidebar interests with the existing filter state.
- Do preserve native scroll, history, Back focus/position and evidence semantics.
- Do check explicit dark, reduced-motion and forced-colors states when extending this prototype.

### Don't:
- Don't promote these local tokens to the main design without an adoption decision.
- Don't fabricate event facts, social proof, attendance counts or account features.
- Don't describe the inherited Sources & method page as redesigned.
- Don't introduce a logo opening or full-height introduction into this comparison.
- Don't create new raster assets for this presentation; use existing saved event artwork paths.

Source references: `frontend/src/luma-discovery.tsx`, `frontend/src/luma-discovery.css`, shared Explore/Appearance/SourceSharing components and styles, `PRODUCT.md`, and `.impeccable/surfaces/frontend-src-luma-discovery-tsx.md`. Browser-check and screenshot evidence is indexed in `docs/luma-discovery/README.md`. This document is a source extraction, not a new runtime verification report.
