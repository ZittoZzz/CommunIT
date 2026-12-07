---
name: CommunIT — Community programme prototype
description: An ivory, charcoal and chartreuse editorial study for Philippine community events.
colors:
  paper: "#f3efe5"
  surface: "#eae7db"
  ink: "#20231a"
  muted: "#62684b"
  rule: "#777a68"
  soft-rule: "#cacbbc"
  lime: "#d9f46a"
  focus: "#536500"
  night-paper: "#20231c"
  night-surface: "#30362a"
  night-muted: "#c1c7ab"
  night-rule: "#899077"
  night-soft-rule: "#4a5140"
  footer: "#252820"
typography:
  display:
    fontFamily: "Rozha One, Georgia, serif"
    fontSize: "clamp(64px, 9.8vw, 141px)"
    fontWeight: 400
    lineHeight: 1.02
    letterSpacing: "-.035em"
  headline:
    fontFamily: "Rozha One, Georgia, serif"
    fontSize: "clamp(50px, 8.6vw, 124px)"
    fontWeight: 400
    lineHeight: 1.05
    letterSpacing: "-.04em"
  title:
    fontFamily: "Rozha One, Georgia, serif"
    fontSize: "clamp(30px, 4.8vw, 68px)"
    fontWeight: 400
    lineHeight: .99
    letterSpacing: "-.035em"
  body:
    fontFamily: "Manrope, Helvetica Neue, Arial, sans-serif"
    fontSize: "clamp(14px, 1.7vw, 23px)"
    lineHeight: 1.45
  label:
    fontFamily: "Manrope, Helvetica Neue, Arial, sans-serif"
    fontSize: "12px"
rounded:
  square: "0px"
spacing:
  tight: "6px"
  small: "12px"
  medium: "16px"
  large: "24px"
  row: "28px"
components:
  filter-toggle:
    backgroundColor: "transparent"
    textColor: "{colors.ink}"
    rounded: "{rounded.square}"
    height: "64px"
  filter-toggle-open:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.paper}"
    rounded: "{rounded.square}"
  search:
    backgroundColor: "transparent"
    textColor: "{colors.ink}"
    rounded: "{rounded.square}"
    padding: "0 22px"
    height: "64px"
  filter-chip:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink}"
    rounded: "{rounded.square}"
    padding: "7px 10px"
  filter-chip-selected:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.paper}"
    rounded: "{rounded.square}"
  event-title:
    textColor: "{colors.ink}"
    typography: "{typography.title}"
    rounded: "{rounded.square}"
  invitation:
    backgroundColor: "{colors.lime}"
    textColor: "#111509"
    padding: "24px"
    rounded: "{rounded.square}"
---

# Design System: CommunIT — Community programme prototype

## Overview

**Creative North Star: "Community programme"**

This isolated prototype translates the user-approved editorial reference into warm paper, dark ink, generous serif headlines and a chartreuse invitation. The composition feels like a printed programme brought into a working event directory: photography introduces the community, while rules and dates organize real listings.

This record applies only to `/prototypes/community-programme.html` and its scoped stylesheet and presentation. It does not replace the main app’s DESIGN.md, logo system or adopted visual direction. The shared App controller, saved event evidence and reading view remain authoritative for behavior and facts.

**Key Characteristics:**

- Oversized Rozha One headings paired with Manrope utility text.
- Ivory and charcoal surfaces, olive supporting text and chartreuse emphasis.
- Square controls, thin dividers and spacious chronological rows.
- Clearly illustrative hero photography alongside authentic saved event artwork.

## Colors

The palette combines warm neutral paper with green-tinged ink and a bright invitation accent. The frontmatter records the implemented primitives; the CSS custom properties remain their runtime source.

### Primary

- **Chartreuse invitation** (`lime`): the large typographic photo-strip panel, text selection and primary action hover. It remains chartreuse in dark appearance.
- **Olive focus** (`focus`): the light appearance’s keyboard outline and search caret; dark appearance uses `lime`.

### Neutral

- **Ivory paper** (`paper`) and **soft paper** (`surface`): page and secondary information surfaces.
- **Charcoal ink** (`ink`): headlines, primary controls and strong boundaries.
- **Olive supporting text** (`muted`): metadata, freshness and quiet labels. The scope badge retains this olive background with white text in both appearances.
- **Olive rule** (`rule`) and **soft rule** (`soft-rule`): group divisions and within-day separators.
- **Night paper**, **night surface**, **night muted**, **night rule** and **night soft rule**: the corresponding dark overrides; night ink reuses ivory paper.
- **Footer charcoal** (`footer`): the persistent dark footer, with ivory text.

**The Semantic Contrast Rule.** Theme changes swap surface and text roles together; chartreuse keeps dark lettering. Forced colors uses system colors and visible borders rather than preserving decorative fills.

## Typography

**Display Font:** self-hosted Rozha One (Georgia, serif fallback), regular weight only.

**Body Font:** the shared self-hosted Manrope stack (Helvetica Neue, Arial, sans-serif fallback).

The serif provides editorial scale and recognizable dates; Manrope carries controls and factual metadata. Display text wraps naturally rather than truncating long saved titles.

### Hierarchy

- **Display:** the two-line invitation headline; its second line is 94% of the first line’s size.
- **Headline:** the directory heading, with the same compact tracking and regular serif weight.
- **Title:** wrapping event names. Reading titles use a gentler line height (1.05) and size clamp (36–72px).
- **Body:** the frontmatter role describes organizer text; the hero description is a distinct responsive supporting block.
- **Label:** badges, date detail and freshness use the compact Manrope role. Desktop metadata is larger (15px, weight 650), becoming 12px on phones. Mobile tab counts, the scope badge, prototype footer and illustrative-image credit also use 12px.

The large date numeral uses the display face at 72–170px and line height .85. On phones it becomes a 38px numeral beside a 24px month. Utility labels stay separate from this dramatic date treatment.

## Layout

Opening content is capped at 1440px; masthead, headline, captions and directory share a 1348px maximum width and 3.2% side gutters. The desktop image strip has three columns in the ratio 56:19:24, separated by 8px gaps. The headline’s supporting copy sits at the lower right with a short vertical rule.

Search and Filters use a fluid field plus a 215px button with a 34px gap. Tabs and counts remain visible beneath them; Filters reveals the existing interest and attendance disclosures. Date groups use a 16% date lane and flexible event column. Each event combines text and a square artwork slot in a 1.45:1 ratio, leaving room for a trailing arrow. Full titles and metadata determine row height.

At 1100px, the controls and spacing compress: the filter button becomes 150px wide and controls have a 52px minimum height. At 760px, gutters become 20px, the headline support moves into normal flow, and the workshop image spans both columns above the speaker and invitation. Date groups become one column with a horizontal date marker; cards allocate 30% to artwork and hide the trailing arrow. The footer stacks. At 360px, gutters become 16px, the filter button becomes 95px and artwork uses 28% of the card.

The directory scrolls natively. Explore jumps immediately to the directory and focuses its heading. Detail reading uses the shared dedicated view and restores browse state on return. No new decorative entrance or scroll animation is defined by this prototype.

## Elevation & Depth

Prototype surfaces are flat. Thin rules, tonal changes and typography establish hierarchy; rows do not use raised cards or new shadows. The refresh slip occupies an absolute layer above the directory without moving the listing. Shared disclosure and reading behaviors are retained, rather than introducing a separate motion system.

## Shapes

Controls, artwork slots, information notes and the invitation have square corners. Fine one-pixel boundaries organize the page. The selected tab uses a substantial underline (5px), while keyboard focus uses an offset outline (3px, normally offset 5px). The search field wraps its own focus ring around the whole control (offset 3px).

## Components

### Buttons

Filters is an outlined square control that inverts ink and paper on hover or while expanded. Event titles are transparent, left-aligned buttons; hover changes them to supporting ink and adds a fine underline. Existing primary organizer actions use ink on paper inversion and chartreuse hover. Contact and footer links retain reachable touch targets.

### Inputs / Fields

The search field pairs an inline SVG icon with a transparent input inside a single ink border. Focus surrounds the whole field. Its type size steps from 22px to 18px to 16px; mobile controls remain at least 50px high.

### Chips

Shared filter chips use square paper surfaces, olive boundaries and ink text. Selected chips invert to ink and paper, retain their semantic pressed state and checkmarks, and preserve shared keyboard navigation. Touch-capable devices retain the shared 44px minimum chip height. The Philippines badge is a bordered inline label with a pin, separate from event attendance and review notes.

### Navigation

The masthead holds the prototype’s serif CommunIT wordmark, Explore, About and appearance control. Main navigation links underline on hover. The tagline disappears on phones. Upcoming/Past use a horizontal tablist with counts, a strong selected underline, and Arrow/Home/End keyboard navigation. Search and tabs remain visible independently of the Filters reveal.

### Event rows and date groups

The date is a group heading, followed by full event titles, organizer, location/topic previews and evidence-dependent badges. Same-day events share the date lane and use softer separators. Recorded posters remain uncropped through `object-fit: contain`; the shared EventCover fallback stays available. Selection opens the shared reading view immediately.

### Photographic invitation

The hero combines generated workshop and speaker scenes with real semantic text on chartreuse. Image files and exact prompt sidecars live under `frontend/public/prototypes/community-programme/`. Their caption and alternative text identify them as illustrative. They are not official event posters, attendance evidence or claims about a particular event.

### Motion and quiet modes

The prototype adds no motion. Shared filter disclosure entrance (150ms ease-out), control state transitions (180ms ease-out), appearance feedback and stationary reading arrival are inherited. Reduced motion removes animation and transition. Forced colors maps prototype surfaces, rules and focus to system colors and preserves the selected-tab boundary.

## Do's and Don'ts

### Do:

- **Do** keep this study scoped to the prototype entry and its documentation.
- **Do** pair expressive serif titles with legible Manrope facts and controls.
- **Do** let real titles and metadata wrap and grow rows.
- **Do** preserve authentic event artwork uncropped and label generated hero imagery as illustrative.
- **Do** preserve shared evidence, unknown facts, native scrolling and keyboard behavior.

### Don't:

- **Don't** treat this prototype’s wordmark or palette as an adopted replacement for the main brand system.
- **Don't** turn generated hero photographs into official event artwork or factual evidence.
- **Don't** add decorative motion, raised card styling or truncated titles to these editorial rows.
