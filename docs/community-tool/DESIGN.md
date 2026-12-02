---
name: CommunIT community tool prototype
description: Compact event browsing with visible provenance and a selectable week.
colors:
  canvas: "#f7f8fc"
  surface: "#ffffff"
  ink: "#172c49"
  muted: "#52627a"
  blue: "#2446cb"
  line: "#ccd4e2"
  soft: "#eaf0ff"
  amber: "#f4ba49"
  amber-ink: "#624100"
  amber-soft: "#fff2d5"
  confirmed: "#256049"
  dark-canvas: "#101c2c"
  dark-surface: "#15263d"
  dark-ink: "#ecf1fc"
  dark-muted: "#b4c2da"
  dark-blue: "#a4baff"
  dark-line: "#3b506c"
  dark-soft: "#233c65"
  dark-amber-ink: "#ffe0a1"
  dark-amber-soft: "#403319"
  dark-confirmed: "#98dbb8"
typography:
  display:
    fontFamily: "ToolDisplay, Manrope, sans-serif"
    fontSize: "clamp(48px, 5.4vw, 76px)"
    fontWeight: 700
    lineHeight: 0.99
    letterSpacing: "-0.015em"
  headline:
    fontFamily: "ToolDisplay, Manrope, sans-serif"
    fontSize: "38px"
    fontWeight: 700
    lineHeight: 1.1
  title:
    fontFamily: "Manrope, sans-serif"
    fontSize: "19px"
    fontWeight: 750
    lineHeight: 1.45
    letterSpacing: "-0.015em"
  body:
    fontFamily: "Manrope, sans-serif"
    fontSize: "14px"
  label:
    fontFamily: "Manrope, sans-serif"
    fontSize: "12px"
rounded:
  tag: "3px"
  button: "4px"
  field: "5px"
  segmented: "6px"
  quick: "24px"
spacing:
  small: "8px"
  compact: "12px"
  medium: "16px"
  wide: "24px"
components:
  quick-filter:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    rounded: "{rounded.quick}"
    padding: "8px 18px"
  quick-filter-selected:
    backgroundColor: "{colors.amber-soft}"
    textColor: "{colors.amber-ink}"
    rounded: "{rounded.quick}"
    padding: "8px 18px"
  search:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    rounded: "{rounded.field}"
    padding: "0 14px"
  view-tab-selected:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.canvas}"
    rounded: "{rounded.tag}"
    padding: "8px 20px"
  topic-tag:
    backgroundColor: "{colors.soft}"
    textColor: "{colors.blue}"
    rounded: "{rounded.tag}"
    padding: "3px 8px"
---

# Design System: CommunIT community tool prototype

## Overview

The supplied direction is a compact community tool: familiar controls, a strong typographic invitation and visible source context. This is a code-led extension of CommunIT's navy/cobalt identity, with amber secondary details, rather than a catalog-world identity replacement. The existing two-note mark remains the brand asset.

This record describes only `/prototypes/community-tool.html` and its scoped CSS. It does not replace the main app's design system. The prototype uses text-led weekly rows; the shared event reader and Sources page retain their established presentation. Functional and data boundaries are recorded in [README.md](README.md).

**Key Characteristics:**

- Condensed headings paired with readable Manrope controls and event titles.
- Flat surfaces, thin dividers and compact bordered controls.
- Visible saved-data counts, source credit and review state.
- Equivalent light and dark appearances with wrapping phone layouts.

## Colors

Cobalt provides the action color, navy anchors the content, and amber distinguishes selected quick filters, known prices and review information.

### Primary

- **CommunIT cobalt / night blue:** links, focus, date chips, topics and selected section indicators.
- **CommunIT navy / night ink:** headings, event titles, statistics and the selected List/Week segment.

### Secondary

- **Amber:** selection highlight, price border and text selection. Amber ink on amber-soft supplies readable quick-filter and price states; review labels use amber ink.
- **Confirmed green:** the confirmation indicator and ongoing schedule text. The textual label and SVG retain meaning without color.

### Neutral

- **Canvas and surface:** distinguish the page from controls, stats and the week selector.
- **Muted:** explanatory copy, organizer and compact metadata.
- **Line and soft:** dividers and blue-tinted topic/date/method surfaces.

**The Visible State Rule.** Pair status color with text and an icon; selected controls retain their border, underline or inset outline. Dark mode uses the dark token counterparts, while amber itself remains unchanged.

## Typography

**Display Font:** self-hosted Barlow Condensed 700, registered as `ToolDisplay`, with Manrope and sans-serif fallback.

**Body Font:** self-hosted Manrope, with sans-serif fallback.

The narrow display face gives the short invitation and board headings character while Manrope carries the detailed browsing work. Event titles remain sentence case and wrap fully.

- **Display:** the responsive hero uses the frontmatter ramp; at 600px and below it uses `clamp(42px, 10vw, 58px)` with a 1.02 line height.
- **Headline:** the board heading reduces to 30px on phones. The method heading uses 34px, reducing to 30px.
- **Title:** event titles reduce to 18px with a 1.5 line height on phones.
- **Body:** the base is 14px; compact organizer, controls and method copy use 13px. Method prose is limited to 65ch with a 1.8 line height.
- **Label:** metadata, tags, date labels and footer text stay at least 12px. Counts use tabular numerals; display statistics reduce from 36px to 28px on phones.

**The Full Title Rule.** Preserve complete titles and metadata through wrapping, including narrow screens; do not replace the event title with an ellipsis.

## Layout

The masthead, main and footer share a 1200px maximum container. Side gutters are 40px, 28px at 1050px and below, and 18px at 600px and below. The compact hero places copy beside the heading on wider screens and stacks it on phones. The final phone rules keep the stats in four columns with vertically arranged count/label pairs.

Search and disclosures sit in a persistent horizontal toolbar. At 1050px search takes its own row. On phones the two disclosures share the next row with Clear filters, and their labels wrap. The board heading contains a List/Week segmented control; Upcoming/Past and the visible result count occupy a separate row.

Rows use a flexible content column plus a 205px provenance column, reducing to 175px at 1050px. At 600px provenance wraps beneath the event. Weekly group headings stick at the top during native scrolling. The seven-day selector stays in seven columns on phones, showing weekday, date and count while hiding the title previews. The method note changes from two columns to stacked content.

## Elevation & Depth

The prototype's own browsing surface is flat: it uses surface changes and one-pixel dividers rather than drop shadows. Selection in the week grid uses a two-pixel inset outline. Sticky group headings use an opaque canvas background. Shared filter panels and the event reader retain their own existing depth treatment.

**The Stationary Scroll Rule.** Do not transform scrolling ancestors or sticky group headers. The prototype introduces no new UI animation; shared navigation and appearance feedback retain their reduced-motion and forced-colors behavior.

## Shapes

Rows, stats and week grids are rectangular. Topic/date tags have small corners, fields and segmented controls have restrained rounding, and quick filters are pills. Confirmation and review SVGs sit within a small circular outline. This mix differentiates information, form controls and optional shortcuts without decorative shapes.

## Components

### Buttons

Quick filters use outlined surface pills and amber selection. Their minimum height is 44px at every width. Week arrows and the empty-state reset use small rounded corners and blue text. Clear filters is a plain text control, disabled when nothing is selected. Keyboard focus uses a three-pixel blue outline with four-pixel offset; forced colors uses Highlight.

### Chips

Topic tags are noninteractive blue-tinted labels with a full border. Known price tags use amber. The shared dropdown's clickable filter chips have a 44px minimum height at every width; preserve its existing single-selection and keyboard behavior.

### Cards / Containers

Event rows have transparent backgrounds, a bottom divider and generous vertical padding. The date chip stays above the full title alongside the location/attendance context. Organizer and topic facts follow; source attribution and the review indicator sit alongside on desktop. Event artwork belongs in the existing reader rather than these text-led rows.

### Inputs / Fields

Search uses a bordered surface, a leading inline SVG and a 46px input height. Interest and attendance triggers have a 48px minimum height. Their overlay panels retain the shared component's dismissal, focus return and keyboard model. Visible input focus must remain clear in both appearances.

### Navigation

List/Week uses an ink-filled selected segment. Upcoming/Past uses a blue underline and count badge. Both support arrows, Home and End and retain tab/panel associations. The masthead retains the accessible CommunIT home-link name, Sources and appearance controls. Current site is hidden on phones to leave room for the primary controls.

### Week selector and source context

The week selector uses seven equal bordered cells, tabular date numbers and a blue inset selection outline. Selecting a day narrows the rows below; navigation and This week remain explicit buttons. Source attribution is a link to the shared Sources & method reading page. Confirmation and review indicators remain text plus SVG, with the meaning explained in the method note.

## Do's and Don'ts

### Do:

- **Do** preserve the existing CommunIT mark, navy/cobalt identity and theme-aware focus.
- **Do** retain full wrapping titles, source hosts and review information.
- **Do** keep interactive quick filters and dropdown chips at least 44px high.
- **Do** use saved event facts and actual source counts, with missing values left unstated.

### Don't:

- **Don't** apply this prototype's compact layout or weekly selector to the canonical app without adoption approval.
- **Don't** use amber or green alone to communicate state.
- **Don't** turn a saved page check into a claim that every event field is confirmed.
- **Don't** add new motion to sticky or scrolling ancestors.
