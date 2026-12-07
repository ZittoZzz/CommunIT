---
name: CommunIT
description: A warm-to-paper canvas, cobalt controls, moving event artwork and compact upcoming listings.
colors:
  canvas: '#f1f0eb'
  surface: '#faf9f6'
  raised: '#e9ecec'
  text: '#1e252b'
  muted: '#626b72'
  border: '#d4d8db'
  control-border: '#7d8b94'
  accent: '#2454d3'
  action-label: '#faf9f6'
  action-hover: '#1b41a8'
---

# CommunIT · Cobalt event discovery

Adopted as the canonical main design on December 3, 2026. `frontend/src/main.tsx` mounts the shared `WarmApp`; the approved refined prototype shares the main presentation via `WarmApp refined` and `warm-refined.css`. The original neutral prototype remains a historical comparison. This replaces the earlier IntroBoard/AppearanceBoard main presentation. Historical design records are in `docs/archive/design-before-neutral-2026-12-03/`.

## Purpose and palette

Operate for discovery, Read for event details and Sources. Use a quiet warm canvas, borderless near-paper cards and cobalt controls so colorful event posters lead. Hierarchy comes from scale, spacing, outlines and weight. Original event posters retain their colors.

| Role | Value |
| --- | --- |
| Canvas | `#f1f0eb` |
| Surface | `#faf9f6` |
| Hover / selection tint | `#e9ecec` |
| Text | `#1e252b` |
| Secondary text / review notes | `#626b72` |
| Control border | `#d4d8db` |
| Input / dropdown border | `#7d8b94` |
| Action / focus | `#2454d3` |
| Action label | `#faf9f6` |
| Action hover | `#1b41a8` |

This is one fixed neutral appearance. No Light/Dark/System control is shown. The early initializer applies the same canvas before rendering and does not overwrite previous appearance preferences. Forced colors uses system colors. The logo follows the user’s supplied finished C + i + t reference: a thick rounded deep-blue C encloses a shorter i and taller t with separate circular heads. The transparent 36 × 36px header asset is `/brand/communit-cit.svg` (authored vector reproduction, #0909ae); main favicons use matching `communit-cit-32.png` / `communit-cit-64.png`. Keep the CommunIT wordmark and accessible home-link name. The earlier two-note SVG remains available to historical presentations.

## Layout and type

Self-hosted Manrope. Maximum content width 1240px, 40px desktop gutters, 24px below 1100px, 16px at 360px and below. Centered responsive hero headline up to 80px (64px on short desktop screens), 36px/650 directory heading, 16px listing titles, 13px organizer/metadata, 40px/650 reading title (32px tablet, 28px phone). Full description is 16px with 1.75 line height. All content wraps.

Discovery follows the supplied listing reference: borderless event cards with 80 × 96px reserved poster slots on the right and 12px padding, full wrapping titles and confirmed start times in place of PH badges, and date headings above each day with a thin timeline. Times use Asia/Manila with no repeated PHT suffix; date-only events omit the time. Each day independently fits two columns when at least 772px is available, otherwise one; a day with one event spans its row. Posters retain their natural aspect ratio within transparent slots; borders follow the image itself. Paired cards stretch to equal row height without truncation. Geography remains in the reading view. The canvas uses a flexible listing column and 240px refinement rail with 56px gap. The desktop toolbar row fits its contents; the results row absorbs sidebar height so short or empty results never create a blank gap above the list. Search sits beside persistent date chips (Today, This week, In a few weeks); independent collapsible interest and attendance sections live in the right rail, initially closed. Each heading shows its selected choice even when collapsed. Opening reveals single-select buttons with immediate filtering; choices remain open after selection. Selecting the active choice again or its All option resets only that filter. Native details/summary supports keyboard expansion and keeps hidden choices out of the tab order. No date chip selected means unrestricted upcoming dates; tapping the selected date chip clears that date filter. No All dates chip, section tabs, reveal toggle or duplicate controls. The current Manila date is visible in the introduction and updates at midnight. Below 1100px the refinement controls stack above listings; below 600px search stacks above date chips. Phone slots are 64 × 80px with 10px card padding; at 360px and below slots are 56 × 72px. Titles remain 16px. Metadata remains 13px, known prices remain visible beside review notes, and dates are not repeated inside cards. Inputs use a separate stronger boundary token while cards remain borderless. Selected date chips use a pale surface and a clear selection mark; collapsed filter headings show the current selected value.

Opening an event replaces the discovery content at every viewport. There is no split list/detail panel, sticky notice or independently scrolling detail pane. Back remains before the title. From 900px, the full reading page places title/organizer/important notes across its width, artwork/schedule left and facts/actions/description right, separated by 56px. Below 900px, the existing DOM order becomes one column. Poster heights are 360px desktop/tablet and 260px phone. Missing/failed posters use a neutral shared topic icon, without decorative sculptures or rings.

## Behavior and accessibility

Opportunity type, Audience and Cost extend the existing native disclosure rail using the same typography, spacing and selected-state treatment. They apply to dated events and the secondary Learning & certification section; search and attendance also apply to both. Date and interest filters remain scoped to events. Unknown classifications remain available without implying eligibility. The separate program rows show their own availability or benefit deadlines, never invented event dates. A collapsed Submit an opportunity form uses native labels and controls to prepare an email draft; opening and sending it remains the visitor's action. Source credit stays a small line in event reading, with no public collection diagnostics.

Reuse saved IDs, existing routing, the public Philippine projection, supported facts, Missing wording and organizer/share/correction links. Back, Escape and browser traversal restore filters, query, focused row and page position. Filter changes retain a matching ID, commit the first visible fallback or clear selection when empty. No hidden stale detail remains.

Controls are at least 44px; organizer actions at least 48px. Keyboard focus uses a 2px cobalt outline with visible offset. Returning from details by mouse retains focus without a persistent selection border or focus outline. Native smooth scrolling is enabled for browser scroll actions; native wheel/touch remain intact and detail/Back position restoration stays immediate. Each saved event fades from .08 to 1 over 600ms only on its first viewport appearance in the current page visit, remembered through filtering, detail and Sources. No whole-list filter fade remains. A stationary card wrapper measures the fine mouse pointer and tilts only its child surface up to 2.5 degrees per axis, with 1200px perspective and a 220ms settling transition. Pointer leave/down/cancel, scrolling, window blur, tab hiding and quiet modes reset tilt. Reading retains its existing 160ms arrival and 120ms return. Reduced motion/forced colors disable card motion and smooth scrolling; touch does not tilt.

Date chips filter upcoming events in the same public projection and update the result count. Today follows Asia/Manila; This week is Monday–Sunday; In a few weeks is the following three full weeks. Confirmed multi-day spans match every overlapping day; missing, malformed or reversed ends use only the event’s own resolved start. Deadlines never determine matches. Date selection combines with search/interest/attendance, persists through reading and Sources, and resets with Clear filters. Browse is fixed to Upcoming using an optional controller setting; retained Past direct links still resolve normally, and returning from them shows Upcoming. Manila midnight and focus/visibility return refresh the current date without interrupting an open reading page.

## Verification

Current evidence and limitations: [motion report](docs/warm-discovery/motion-2026-12-03.md). Earlier charcoal/split work remains a historical checkpoint in [the prior refinement report](docs/warm-discovery/refinement-2026-12-03.md).

Reveal eligibility waits until the tab is visible and at least 20% of a card (capped at 80px) is inside the viewport above a 48px bottom inset. Before entry, JavaScript prepares the unseen card at .08 opacity; default markup remains visible. Focus or pointer-down shows it immediately. Background tabs never consume first appearance. Mouse-clicking search leaves only its ordinary boundary; keyboard focus retains its outline.

## Hero addition · December 3, 2026

The user’s follow-up replaces the solid curve with up to seven real upcoming-event posters arranged in a slow moving arc (52-second circuit). Deduplicate saved artwork URLs, replace failed loads from other eligible listings, and omit unavailable artwork. At 22–24% opacity and reduced saturation, this decorative layer stays behind the headline, cannot intercept input, is hidden from assistive technology/forced colors, and does not change when browsing filters change. Phones show five smaller positions. The canvas, headline and magnetic CTA stay unchanged. WarmHero precedes the directory and disappears in event reading. Its only primary CTA is Browse events; it focuses the Upcoming events heading and scrolls there. The stationary button target contains a mouse-following surface, bounded to 10px horizontally / 6px vertically, settling over 260ms with cubic-bezier(.16,1,.3,1). Leave, press, cancel, scroll, blur and visibility changes reset it. Touch, reduced motion and forced colors stay stationary. No new dependency, hero entrance or data path. The later user-requested poster loop follows the controls below. Sources and existing card motion remain unchanged. Evidence: `.impeccable/review/warm-discovery/hero/` and `data/warm-discovery/hero-checks.json`.

The poster arc now travels as one quiet ribbon, with edge fades hiding wraparound. Fine mouse input adds bounded 10px/5px depth; copy remains stationary. The user removed the visible Pause/Play control; existing session pause preferences remain respected. Offscreen/hidden states stop animation frames; reduced motion restores static artwork and forced colors remove it. Only transform/opacity are updated per frame; geometry is measured on resize. See [dynamic hero evidence](docs/warm-discovery/dynamic-hero-2026-12-03.md).

## Hero typing · December 3, 2026

The user requested a typewriter brand transformation: type “Find your next community”, hold, delete only “ity”, then type “IT” to finish on “Find your next communIT”. Preserve the two-line headline footprint, fixed supporting copy and Browse target. The finite sequence takes about 3.46 seconds of visible, unpaused time and retains progress through event reading/Back. There is no visible Pause/Play control in the adopted presentation; stored pause preferences remain respected. Offscreen or hidden pauses scheduling; reduced motion and forced colors immediately show the final phrase with no caret. Screen readers receive one stable meaningful heading, with the visual letter changes hidden from announcements. No loop or extra entrance. Evidence: `docs/warm-discovery/hero-typing-2026-12-03.md`.

## Adopted refinement · December 3, 2026

The user approved integrating the entire refined prototype into main. Main mounts `WarmApp refined`, imports `warm-refined.css`, and marks the HTML root with `data-warm-refined`. Home links resolve to `/`; prototype navigation appears only on comparison routes.

The 56px sticky full-width header is transparent with 18px backdrop blur and no tinted seam. Its brand is 20px with a 36 × 36px C / people mark; navigation text is 12px, preserving 44px targets. Unsupported blur, reduced transparency and forced colors use a solid readable surface. Scroll targets account for the header.

The viewport-fixed background starts warm and fades to the card surface by 50svh, including while scrolling. The hero fills the remaining first viewport, so Upcoming events begins below the fold. Supporting copy is exactly “Tech events across Philippines”. From 1000px, the poster ribbon dips into the empty sides after clearing the measured text corridor; smaller screens keep the overhead ribbon. Short desktop viewports reduce poster sizes and side drop. Original poster ratios and quiet-mode behavior remain.

Idle date guidance and Clear filters are hidden. Active Clear sits beside the result count; selected date guidance appears below the controls. The accent is #2454d3, hover #1b41a8, tint #e7eefc and text #1e252b. The surface stays #faf9f6 and canvas #f1f0eb. The original appearance preferences are preserved.

Adoption evidence: `docs/warm-refined/README.md`; current rendered checks under `.impeccable/review/warm-refined/main-adoption/`. The preceding neutral design is archived in `docs/archive/design-before-cobalt-2026-12-03/`.

Typing advances one scheduled step per callback; late callbacks extend duration rather than skipping letters. Suspension retains partial progress capped at the pending step. The initial animated render starts at its saved position, without a flash of the finished headline. No startup loading buffer is required for this behavior.
