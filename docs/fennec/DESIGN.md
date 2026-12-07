---
name: CommunIT Fennec studies
description: Two independent event-discovery prototypes inspired by sand, fox fur and weathered stone.
colors:
  fieldnotes-paper: '#f2eddf'
  fieldnotes-surface: '#fffaf0'
  fieldnotes-ink: '#30352f'
  fieldnotes-muted: '#5b5f52'
  fieldnotes-line: '#b9b9a7'
  fieldnotes-tint: '#e7dcc5'
  rust-action: '#943e24'
  on-rust: '#fff7e9'
  gather-paper: '#f4e5cc'
  gather-surface: '#fff4df'
  gather-ink: '#322f27'
  gather-muted: '#625948'
  gather-line: '#b7a687'
  gather-tint: '#e6cfab'
  gather-hero: '#b74724'
  gather-on-hero: '#fff1d6'
  stone: '#30352f'
  on-stone: '#f4ecda'
  night-paper: '#272823'
  night-surface: '#34362e'
  night-ink: '#f3ecd9'
  night-muted: '#c3c4b0'
  night-line: '#696b59'
  night-action: '#efb780'
  night-on-action: '#30281f'
  night-tint: '#414132'
  night-gather-hero: '#813b23'
typography:
  fieldnotes-display:
    fontFamily: '"DM Serif Display", Georgia, serif'
    fontSize: 'clamp(44px, 5.7vw, 80px)'
    fontWeight: 400
    lineHeight: 1.04
    letterSpacing: '-0.025em'
  fieldnotes-event:
    fontFamily: '"DM Serif Display", Georgia, serif'
    fontSize: 27px
    fontWeight: 400
    lineHeight: 1.18
    letterSpacing: '-0.015em'
  gather-display:
    fontFamily: '"Barlow Condensed", "Manrope", sans-serif'
    fontSize: 'clamp(58px, 7vw, 96px)'
    fontWeight: 700
    lineHeight: 0.98
    letterSpacing: '-0.02em'
  gather-event:
    fontFamily: '"Barlow Condensed", "Manrope", sans-serif'
    fontSize: 30px
    fontWeight: 700
    lineHeight: 1.08
    letterSpacing: '-0.015em'
  reading-title:
    fontSize: 'clamp(34px, 4vw, 54px)'
    lineHeight: 1.08
    letterSpacing: '-0.025em'
  body:
    fontFamily: '"Manrope", "Helvetica Neue", Arial, sans-serif'
    fontSize: 14px
    lineHeight: 1.7
rounded:
  control: 4px
  poster: 12px
spacing:
  tight: 8px
  small: 12px
  medium: 20px
  row: 24px
  group: 32px
  region: 48px
components:
  primary:
    backgroundColor: '{colors.rust-action}'
    textColor: '{colors.on-rust}'
  fieldnotes-search:
    backgroundColor: '{colors.fieldnotes-surface}'
    rounded: '{rounded.control}'
---

# CommunIT Fennec studies

## Overview

Two prototype systems, separate from the canonical main app. Fieldnotes is an editorial guide: quiet limestone ground, broad serif letterforms and clear date margins. Gather is a community programme: a terracotta invitation, condensed type and an open arrangement of real posters. Familiar controls retain the same meanings in both.

## Colors

Warm ivory and stone carry the page. Rust marks links, selection and actions; the night appearances use a brighter tawny accent. Gather's full-width orange introduction has a separate cream foreground with verified small-text contrast. Source/evidence panels use the theme's sand or olive tint. Preserve organizer artwork and the established cobalt/white brand asset.

## Typography

DM Serif Display is used for Fieldnotes headings, dates and event titles; Barlow Condensed 700 fills the equivalent roles in Gather. Manrope remains the shared body/control voice. Fieldnotes event titles reduce to 23px on phones; Gather titles become 27px. Reading titles use 34px on phones. Text and metadata wrap naturally.

## Layout

The outer container is 1416px with 48px inline padding, then 32px at 1100px and 20px at 760px, reduced to 16px at 360px. Fieldnotes uses a 196px interest index and 48px gap above 1100px. Its date groups have an 84px date column. Gather uses a 100px date column and up to three poster columns, two below 1100px, and one on phones. Single-event days use a wide horizontal row. Phones stack date headings above the events and place Gather posters left of their text. Reading uses the shared fact/action order.

## Elevation & Depth

Flat page regions, rules and tonal distinction supply hierarchy. No new card shadow or decorative texture. Shared compact refresh feedback retains its existing behavior.

## Shapes

Fieldnotes poster and control corners use 4px radii; Gather posters use 12px, 8px on phones. Event rows themselves are unboxed. Existing chip and evidence-panel shapes remain available through shared components.

## Components

Filters start open, with section tabs scoped to the same directory. Fieldnotes' desktop interest list synchronizes with the normal interest dropdown and returns focus to the directory after selection. Prototype navigation is a normal-flow comparison bar with a visible current-page underline. The brand masthead and introduction hide while reading an event. Theme changes recolor the entire study, including source reading and browser theme color. A 500ms fade/rise on the intro heading is the only new motion; quiet preferences make it immediate.

## Do's and Don'ts

- Keep all dates, facts, links and uncertainty in the shared controller and public projection.
- Preserve native scrolling, keyboard focus, Back restoration, reduced motion and forced colors.
- Use each prototype's display family consistently; keep metadata and form labels in Manrope.
- Keep changes scoped to the `data-fennec` document attribute and prototype classes.
- Do not adopt these tokens into the root system without a separate user decision.
