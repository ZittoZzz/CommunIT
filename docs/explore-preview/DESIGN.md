---
name: CommunIT Explore preview
description: Conference identity, chronological discovery, and a dedicated event reading canvas.
colors:
  cobalt: "#254bd6"
  cobalt-hover: "#183bac"
  selected-surface: "#e5edff"
  selected-ink: "#193ba9"
  evidence-surface: "#edf2ff"
  ink: "#172023"
  canvas: "#fbfcfa"
  white: "#ffffff"
  muted: "#5b6663"
  line: "#dfe5e0"
  field: "#f3f6f3"
  row-hover: "#eef2ec"
  rail-label: "#bac7c4"
  rail-hover: "#283538"
  art-lilac: "#e8e6f8"
  art-violet: "#6d5bb9"
  art-ai-surface: "#d6e1ff"
  art-ai-ink: "#5479d5"
  art-software-surface: "#e2edb6"
  art-software-ink: "#819745"
  art-community-surface: "#ffdccc"
  art-community-ink: "#d68869"
  art-security-surface: "#d6e8e1"
  art-security-ink: "#549c84"
  art-cloud-surface: "#dfdaf9"
  art-cloud-ink: "#8d7ed2"
typography:
  display:
    fontFamily: '"Manrope", "Helvetica Neue", Arial, sans-serif'
    fontSize: "clamp(36px, 4.1vw, 64px)"
    fontWeight: 750
    lineHeight: 1.06
    letterSpacing: "-0.04em"
  headline:
    fontFamily: '"Manrope", "Helvetica Neue", Arial, sans-serif'
    fontSize: "clamp(32px, 3.8vw, 56px)"
    fontWeight: 700
    lineHeight: 1.1
    letterSpacing: "-0.04em"
  title:
    fontFamily: '"Manrope", "Helvetica Neue", Arial, sans-serif'
    fontSize: "20px"
    fontWeight: 700
    lineHeight: 1.3
    letterSpacing: "-0.025em"
  body:
    fontFamily: '"Manrope", "Helvetica Neue", Arial, sans-serif'
    fontSize: "14px"
    fontWeight: 400
    lineHeight: 1.8
  label:
    fontFamily: '"Manrope", "Helvetica Neue", Arial, sans-serif'
    fontSize: "13px"
    fontWeight: 650
    lineHeight: 1.5
rounded:
  control: "9px"
  nav: "8px"
  card: "12px"
  cover: "10px"
  feature: "16px"
spacing:
  xs: "8px"
  sm: "12px"
  md: "16px"
  lg: "24px"
  xl: "32px"
  reading: "48px"
components:
  button-primary:
    backgroundColor: "{colors.cobalt}"
    textColor: "{colors.white}"
    rounded: "{rounded.card}"
    padding: "10px 15px"
  button-primary-hover:
    backgroundColor: "{colors.cobalt-hover}"
  button-secondary:
    backgroundColor: "{colors.white}"
    textColor: "{colors.cobalt}"
    rounded: "{rounded.card}"
    padding: "10px 15px"
  input-search:
    backgroundColor: "{colors.field}"
    textColor: "{colors.ink}"
    rounded: "{rounded.control}"
    padding: "13px 16px 13px 42px"
  section-selected:
    backgroundColor: "{colors.selected-surface}"
    textColor: "{colors.selected-ink}"
    rounded: "{rounded.nav}"
    typography: "{typography.label}"
    padding: "12px"
  filter-chip-selected:
    backgroundColor: "{colors.cobalt}"
    textColor: "{colors.white}"
    rounded: "{rounded.card}"
    padding: "7px 10px"
  event-card:
    rounded: "{rounded.card}"
    padding: "6px"
    textColor: "{colors.ink}"
  weekly-calendar:
    backgroundColor: "{colors.cobalt}"
    textColor: "{colors.white}"
    rounded: "{rounded.feature}"
    padding: "24px 22px 20px"
  evidence-note:
    backgroundColor: "{colors.evidence-surface}"
    textColor: "{colors.ink}"
    rounded: "{rounded.card}"
    padding: "22px"
---

# Design System: CommunIT Explore preview

## Overview

**Creative North Star: "The Conference Programme"**

An inky navigation field frames a bright discovery canvas. Large Manrope titles, a cobalt weekly calendar, chronological date indexes and geometric cover art make the directory feel like a contemporary developer conference programme. Information stays direct: a person scans a gathering, opens its reading view and returns to their place in the collection.

This document records the implemented, development-only Explore preview on port 5175. It is scoped to this directory; the repository-root [DESIGN.md](../../DESIGN.md) remains the canonical Compact system for port 5173. Evidence is `frontend/src/explore-preview.tsx`, `frontend/src/explore-preview.css`, the shared controls and event paper in `frontend/src/App.tsx` / `styles.css`, and the eight 1440/1024/390/320px board/detail captures under ignored `data/explore-preview/`. Framer, Three.js, Skiper UI and React Bits supplied the requested craft references; no raster assets or third-party component system were added by this preview.

**Key Characteristics:**

- Dark navigation and a light, generously spaced browsing canvas.
- Date indexes and fully wrapping event titles establish the reading order.
- Cobalt identifies selection, the live filtered week and primary actions.
- Static geometric SVG covers make saved listings recognizable.
- A dedicated reading canvas replaces the collection after selection.

## Colors

The palette combines green-tinted near-neutrals, clear cobalt and restrained topic colors. Frontmatter owns the exact values.

### Primary

- **Cobalt:** weekly calendar, selection, primary organizer action and keyboard focus.
- **Selected surface / selected ink:** the active section against the dark rail.
- **Evidence surface:** the supported facts and uncertainty panel.

### Secondary

- **Lilac / violet:** generic geometric artwork.
- **AI blue, software lime, community peach, security green and cloud lavender:** background/line pairs for existing supported topics. These are presentation colors, never evidence that an event has a topic.

### Neutral

- **Ink:** navigation ground, event names and active layout switch.
- **Canvas / white:** page ground, toolbar, phone cards and populated calendar days.
- **Muted / rail label:** subordinate information on the corresponding light or dark field.
- **Line / field / row hover / rail hover:** quiet divisions and immediate interaction feedback.

**The Cobalt Signal Rule.** Reserve the strongest cobalt fields for the week, selected state and primary actions; keep chronological rows visually quiet.

## Typography

**Display and Body Font:** self-hosted variable Manrope, with Helvetica Neue, Arial and sans-serif fallbacks. The shared font files provide weights 200–800; no new display family is introduced.

### Hierarchy

- **Display:** the two-line discovery heading uses the frontmatter display role, with the second line in a muted green-gray. It becomes 43px at the intermediate desktop breakpoint and a viewport-based 40–56px after the rail collapses. Phones replace it with the single-line “Find your next event.” at 28px, or 26px on the smallest phones, without supporting introduction copy.
- **Headline:** the event reading title uses the headline role, limited to 24ch and 34px on phones. Long titles wrap.
- **Title:** event names use the title role; intermediate widths use 18px, phones return to 20px and the smallest phones use 19px.
- **Body:** description paragraphs use the body role. Evidence excerpts retain the shared 1.55 line-height; facts are 14px/650.
- **Label:** section navigation uses the label role. Organizer text is 12px; metadata is 12px on desktop and 11px on phones. Dates and counts use tabular figures.

**The Full Title Rule.** Let titles and supported metadata wrap; do not replace meaning with ellipses to force a fixed row height.

## Layout

Above 1100px a fixed 216px dark rail sits beside the workspace. The toolbar is at least 100px tall; the main canvas uses 42px top padding, responsive 24–60px horizontal padding and a 1600px maximum width. The introductory heading and weekly calendar share two columns. A 108px date index precedes each day's events, reducing to 88px at 1250px. Rows use a 184px artwork column, reduced to 148px at that breakpoint, and natural page scrolling.

At 1100px and below the rail becomes a normal-flow header with horizontal section controls. At 760px and below, search occupies its own row above the two filters; the compact introduction and aggregate weekly summary stack, date indexes sit above each group, and phone cards use a text column plus a 66px artwork column. Margins are 20px, becoming 16px at 360px; the smallest artwork column is 48px. Phone cards grow with text. Agenda mode removes covers and the phone card border/background while retaining event order.

Selection opens a dedicated reading view at every width. Desktop reading uses approximately .85:1 columns with a 48px gutter (32px below 1100px): cover and schedule on the left, facts/actions/description on the right. At 760px the reading view becomes one column. The reading title starts directly after Back; geography sits in the schedule lead rather than a context eyebrow. Back restores the collection context. The reading surface has native page scrolling rather than the canonical Compact sticky notice.

## Elevation & Depth

The preview is flat: tonal fields, thin separators and the dark/light split create structure. Cards gain a soft background on title hover or focus; the reading paper has no shadow or enclosing frame. Filter panels overlay the content using their white surface and cobalt border. Refresh feedback sits on a separate layer and does not shift the board.

**The Flat Canvas Rule.** Use color and spacing to separate surfaces; do not add floating card shadows to the browsing rows.

## Shapes

Corners become softer as the visual surface grows: controls and navigation use compact rounding, cards and evidence notes use the card radius, and the calendar and large cover use the feature radius. Hairline separators define the date groups. Artwork consists of six overlapping SVG ellipses rotated into three static orientations; topic evidence selects its color pair. The large fallback cover keeps a topic/date caption, while thumbnail captions are hidden. Accepted organizer images replace the generated art through the shared cover component; the large image remains uncropped.

## Components

### Buttons

Primary organizer actions are cobalt with white text, a darker hover and visible cobalt focus. The reading action is at least 50px tall and spans its column. Secondary refresh actions use white, a thin border and cobalt text, with a 44px minimum height. Back is a plain text-and-SVG action. Reduced motion suppresses transitions.

### Chips

Shared single-select interest and attendance chips use white resting surfaces and cobalt selected fills, checkmarks and `aria-pressed`. Their disclosure panels wrap and overlay the canvas; a selected label remains readable. Touch-capable chip buttons retain the shared 44px minimum height. Filter entrance uses the existing 150ms animation.

### Cards / Containers

Visual rows keep date/topic, event name, organizer and attendance/review preview beside the cover. The whole row is activated through the title button's overlay. Selection colors the title cobalt; keyboard focus outlines the entire row. Desktop cards are flat; phone cards gain a white surface and thin border. Agenda mode hides covers. The supported facts note uses the blue-tinted evidence surface and retains the Incomplete marker and Missing line when relevant.

### Inputs / Fields

The search field has a pale neutral fill, inset SVG search icon, transparent resting border and compact rounded corners. Desktop search and filter controls are at least 48px tall; phone search is 46px and filter controls are 44px. Focus uses the shared 3px cobalt outline. Filters preserve wrapping labels and chevron space.

### Navigation

The dark rail carries the CommunIT home link, tagline, four section tabs with counts, optional existing desk item and Philippine Time context. Selected navigation is pale cobalt with dark cobalt text; hover brightens the dark field. Tabs support arrow/Home/End keys and change orientation with the layout. The Visual/Agenda switch uses an ink selected segment. This preview's header is normal-flow below 1101px.

### Weekly calendar and event reading

The weekly calendar is a cobalt rounded field with a genuine filtered count, Manila date range and seven equal day columns. Populated days invert to white. At 760px and below, the seven-day visualization and its footnote are hidden; the week title, date range and genuine aggregate count remain. Desktop day cells retain accessible per-day counts. The detail view enters once with a 260ms eased fade and 8px vertical reveal; there is no perpetual artwork motion. The existing reduced-motion and forced-colors rules preserve a usable alternative.

## Do's and Don'ts

### Do:

- **Do** preserve the dark navigation, light canvas and cobalt interaction hierarchy within this preview.
- **Do** keep saved event data, Manila date precision and visible uncertainty intact.
- **Do** use static inline SVG fallback art and uncropped large organizer images.
- **Do** let phone titles, filters and metadata wrap without losing their content.
- **Do** preserve visible focus, reduced motion, forced colors and native page scrolling.

### Don't:

- **Don't** promote this preview to the root Compact design system without a user selection.
- **Don't** imply generated geometry is an official organizer poster or use color to invent a topic.
- **Don't** add decorative shadows, continuous cover animation or a second independent event-data path.
- **Don't** use fabricated event counts or fill absent facts with invented values.
