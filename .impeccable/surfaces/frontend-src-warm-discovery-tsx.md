---
version: 1
slug: "frontend-src-warm-discovery-tsx"
primary_target: "frontend/src/warm-discovery.tsx"
related_targets: ["frontend/src/warm-discovery.css","frontend/prototypes/warm-discovery.html"]
---

# Canvas discovery prototype

## Main footer refinement · December 4, 2026

Footer mode: Operate. Main only uses the existing decorative C/i/t logo, a 20px
wordmark and 44px home target. Keep the community sentence, 13px supporting text,
and existing verified timestamp/Philippine Time semantics. The timestamp sits
below its label. A three-column desktop grid groups identity, freshness and
Contact; below 900px identity spans the two-column grid, and at 360px the footer
stacks. Existing width/gutters stay aligned with the main shell. Native Privacy
spans the footer and retains its original copy, opt-out and route exclusions.
No new motion. The logo is decorative and hidden in forced colors. All new rules
are scoped to `warm-footer-main`; retained prototypes are unchanged. Evidence:
`.impeccable/review/footer/after/` and `data/footer-2026-12-04/`.

Mode: Hero is Persuade; discovery is Operate; event reading and Sources are Read. Adopted main presentation at `/`, also retained at the prototype route. User rejected the stone-gray theme and supplied poster-right bordered-card reference images. The interface must recede as a quiet canvas for event artwork; keep full-page event reading.

THESIS: A quiet chronological event list opens into a complete reading page, then returns to the visitor's exact browsing context.

WORLD: Warm canvas #f1f0eb, near-paper surface #faf9f6, ink #303a40, secondary #626b72 and subdued slate action #526778. Existing self-hosted Manrope. Original posters retain their colors. One fixed neutral appearance, isolated from main preferences.

LAYOUT: 1240px maximum. A centered hero with a quiet traveling arc of real upcoming-event posters and magnetic Browse events CTA precedes The event board. The CTA scrolls and transfers focus to that heading; event reading hides the hero. Bordered poster-right cards under timeline day headings, with two cards per row within the same date when space allows and a single column on phones. Confirmed start times replace card PH badges, displayed in Manila time without a repeated PHT suffix; date-only records omit the time. Geography stays in reading; search above list beside Today / This week / In a few weeks chips with a date-range explanation beneath. No selected date means all upcoming dates. A second tap clears a selected date chip; each collapsible section includes an All option and selected-choice toggle to reset its own filter. No section tabs; Upcoming only. Desktop 240px refinement rail holds independent collapsible interest/attendance sections, initially closed with the active choice always visible in their headings; below 1100px these stack above the list. Date chips combine with other filters and counts, using Manila calendar days; This week is Monday–Sunday, In a few weeks is the next three full weeks. At all sizes selecting a saved event ID opens dedicated reading. Desktop reading uses artwork/schedule left and facts/actions/description right; smaller widths stack. Native page scroll and Back/Escape/history restoration.

FINISH: Current source, DESIGN/sidecar, browser evidence and independent review reflect the neutral request. See docs/warm-discovery/motion-2026-12-03.md for checks and limits.

MOTION: Poster ribbon makes a 52-second circuit, fading at its ends, with bounded fine-pointer depth. Pause/Play persists per tab; offscreen/hidden stop scheduling, reduced motion stays static, forced colors omit decoration. Hero CTA surface follows fine mouse within 10px/6px inside a stationary target, settling over 260ms; quiet/touch modes remain stationary. User-requested 2.5-degree mouse-following surface tilt inside a stationary wrapper; 600ms opacity reveal once per saved ID per page visit; no repeat whole-list filter fade. Native smooth scrolling with instant detail/Back restoration. Quiet modes and touch omit tilt. Mouse return has no selected border; keyboard focus stays visible.

## Hero typing · December 3, 2026

The user requested a typewriter brand transformation: type “Find your next community”, hold, delete only “ity”, then type “IT” to finish on “Find your next communIT”. Preserve the two-line headline footprint, fixed supporting copy and Browse target. The finite sequence takes about 3.46 seconds of visible, unpaused time and retains progress through event reading/Back. The shared Pause/Play hero motion control pauses typing and posters. Offscreen or hidden pauses scheduling; reduced motion and forced colors immediately show the final phrase with no caret. Screen readers receive one stable meaningful heading, with the visual letter changes hidden from announcements. No loop or extra entrance. Evidence: `docs/warm-discovery/hero-typing-2026-12-03.md`.
