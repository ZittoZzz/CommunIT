# CommunIT · Neutral discovery prototype

Current reference-led direction requested December 3, 2026. This supersedes both the rejected stone-gray treatment and the earlier charcoal/apricot desktop split. The route and filenames remain `warm-discovery` for existing local links. Adopted as the main design on December 3, 2026; root DESIGN.md is now the canonical guide.

## Purpose and palette

Operate for discovery, Read for event details and Sources. Use a quiet warm canvas, near-paper bordered cards and subdued slate controls so colorful event posters lead. Hierarchy comes from scale, spacing, outlines and weight. Original event posters retain their colors.

| Role | Value |
| --- | --- |
| Canvas | `#f1f0eb` |
| Surface | `#faf9f6` |
| Hover / selection tint | `#e9ecec` |
| Text | `#303a40` |
| Secondary text / review notes | `#626b72` |
| Control border | `#d4d8db` |
| Input / dropdown border | `#7d8b94` |
| Action / focus | `#526778` |
| Action label | `#faf9f6` |
| Action hover | `#405566` |

This is one fixed neutral appearance. No Light/Dark/System control is shown. The early initializer applies the same canvas before rendering and never reads or writes main-site or prior prototype appearance preferences. Forced colors uses system colors. The logo is displayed in grayscale locally; the shared SVG stays intact.

## Layout and type

Self-hosted Manrope. Maximum content width 1240px, 40px desktop gutters, 24px below 1100px, 16px at 360px and below. Centered 40–88px/650 hero headline, 36px/650 directory heading, 20px list titles (16px phone), 13px organizer/metadata, 40px/650 reading title (32px tablet, 28px phone). Full description is 16px with 1.75 line height. All content wraps.

Discovery follows the supplied listing reference: full bordered event cards with 144px contained posters on the right, full wrapping titles and muted PH badges, and date headings above each day with a thin timeline. The canvas uses a flexible listing column and 240px refinement rail with 56px gap. The desktop toolbar row fits its contents; the results row absorbs sidebar height so short or empty results never create a blank gap above the list. Search sits beside persistent date chips (Today, This week, In a few weeks); visible interest and attendance choices live in the right rail, with immediate single-select filtering. No date chip selected means unrestricted upcoming dates; tapping any selected date/interest/attendance choice clears that filter. No All dates/All interests options, section tabs, reveal toggle or duplicate controls. The current Manila date is visible in the introduction and updates at midnight. Below 1100px the refinement controls stack above listings; below 600px search stacks above date chips. Posters become 82px wide on phones, 64px below 360px. Metadata remains 13px, known prices remain visible beside review notes, and dates are not repeated inside cards. Inputs use a separate stronger boundary token while cards retain soft borders. Selected tabs use a pale surface, not a dark block.

Opening an event replaces the discovery content at every viewport. There is no split list/detail panel, sticky notice or independently scrolling detail pane. Back remains before the title. From 900px, the full reading page places title/organizer/important notes across its width, artwork/schedule left and facts/actions/description right, separated by 56px. Below 900px, the existing DOM order becomes one column. Poster heights are 360px desktop/tablet and 260px phone. Missing/failed posters use a neutral shared topic icon, without decorative sculptures or rings.

## Behavior and accessibility

Reuse saved IDs, existing routing, the public Philippine projection, supported facts, Missing wording and organizer/share/correction links. Back, Escape and browser traversal restore filters, query, focused row and page position. Filter changes retain a matching ID, commit the first visible fallback or clear selection when empty. No hidden stale detail remains.

Controls are at least 44px; organizer actions at least 48px. Keyboard focus uses a 2px slate outline with visible offset. Returning from details by mouse retains focus without a persistent selection border or focus outline. Native smooth scrolling is enabled for browser scroll actions; native wheel/touch remain intact and detail/Back position restoration stays immediate. Each saved event fades from .08 to 1 over 600ms only on its first viewport appearance in the current page visit, remembered through filtering, detail and Sources. No whole-list filter fade remains. A stationary card wrapper measures the fine mouse pointer and tilts only its child surface up to 2.5 degrees per axis, with 1200px perspective and a 220ms settling transition. Pointer leave/down/cancel, scrolling, window blur, tab hiding and quiet modes reset tilt. Reading retains its existing 160ms arrival and 120ms return. Reduced motion/forced colors disable card motion and smooth scrolling; touch does not tilt.

Date chips filter upcoming events in the same public projection and update the result count. Today follows Asia/Manila; This week is Monday–Sunday; In a few weeks is the following three full weeks. Confirmed multi-day spans match every overlapping day; missing, malformed or reversed ends use only the event’s own resolved start. Deadlines never determine matches. Date selection combines with search/interest/attendance, persists through reading and Sources, and resets with Clear filters. Browse is fixed to Upcoming using an optional controller setting; retained Past direct links still resolve normally, and returning from them shows Upcoming. Manila midnight and focus/visibility return refresh the current date without interrupting an open reading page.

## Verification

Current evidence and limitations: [date-filter report](motion-2026-12-03.md). Earlier charcoal/split work remains a historical checkpoint in [the prior refinement report](refinement-2026-12-03.md).

Reveal eligibility waits until the tab is visible and at least 20% of a card (capped at 80px) is inside the viewport above a 48px bottom inset. Before entry, JavaScript prepares the unseen card at .08 opacity; default markup remains visible. Focus or pointer-down shows it immediately. Background tabs never consume first appearance. Mouse-clicking search leaves only its ordinary boundary; keyboard focus retains its outline.

## Hero addition · December 3, 2026

The user’s follow-up replaces the solid curve with up to seven real upcoming-event posters arranged in a slow moving arc (52-second circuit). Deduplicate saved artwork URLs, replace failed loads from other eligible listings, and omit unavailable artwork. At 22–24% opacity and reduced saturation, this decorative layer stays behind the headline, cannot intercept input, is hidden from assistive technology/forced colors, and does not change when browsing filters change. Phones show five smaller positions. The canvas, headline and magnetic CTA stay unchanged. WarmHero precedes the directory and disappears in event reading. Its only primary CTA is Browse events; it focuses The event board heading and scrolls there. The stationary button target contains a mouse-following surface, bounded to 10px horizontally / 6px vertically, settling over 260ms with cubic-bezier(.16,1,.3,1). Leave, press, cancel, scroll, blur and visibility changes reset it. Touch, reduced motion and forced colors stay stationary. No new dependency, hero entrance or data path. The later user-requested poster loop follows the controls below. Sources and existing card motion remain unchanged. Evidence: `.impeccable/review/warm-discovery/hero/` and `data/warm-discovery/hero-checks.json`.

The poster arc now travels as one quiet ribbon, with edge fades hiding wraparound. Fine mouse input adds bounded 10px/5px depth; copy remains stationary. Pause/Play persists per tab. Offscreen/hidden states stop animation frames; reduced motion restores static artwork and forced colors remove it. Only transform/opacity are updated per frame; geometry is measured on resize. See [dynamic hero evidence](dynamic-hero-2026-12-03.md).
