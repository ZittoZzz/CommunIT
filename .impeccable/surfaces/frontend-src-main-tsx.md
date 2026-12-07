---
version: 1
slug: frontend-src-main-tsx
primary_target: frontend/src/main.tsx
related_targets: [frontend/src/warm-discovery.tsx, frontend/src/no-filters.css, frontend/src/listing-calendar.tsx, frontend/src/warm-refined.css, frontend/src/learning-cards.css, frontend/src/learning-program-card.tsx, frontend/src/glass-navigation.tsx, frontend/index.html]
---

# Main CommunIT presentation

December 4 hero hover refinement: main/no-filters saved posters have clearer normal
mouse artwork and bounded cursor response. Hover freezes the outer ribbon poses
while the picture alone lifts, straightens, tilts and enlarges over 280ms; return
takes 180ms. Keep decorative semantics, stable copy/Browse/hero geometry, reduced
motion and touch fallbacks, and reset behavior. The user explicitly removed the
hover hint text; keep it absent. See `docs/warm-discovery/hero-hover-2026-12-04.md`.

December 4 calendar motion: event-date buttons and enabled month arrows use the navbar's subtle 280ms initial background pop. Only their decorative background squashes/stretches; numbers, dots, icons, hit targets and the glass panel remain stationary. Preserve Today, gutters, 36/44px targets, disclosure, focus and date jumps. Fine-pointer hover only; reduced motion and forced colors remain static. Evidence: `.impeccable/review/calendar-pop/`.

December 4 jelly navbar revision: user restored the background-matching navbar, then reduced the motion. Keep the transparent, shadowless header and original 18px blur. Events/Courses/Sources text stays stationary; only the background highlight makes a small 280ms initial pop and settles at normal size. Sign in/Analytics retains its 420ms label jelly, settling 2px up at 1.08 scale and returning in 160ms. Native 44px links, logo, destinations and 56px resting geometry stay steady. The shared highlight still slides between targets. Keyboard, touch and quiet modes have no jelly deformation. Preserve existing transparency/forced-colors fallbacks, current-page/focus semantics, wrapping and logo handoff. Evidence: `.impeccable/review/jelly-navbar/`.

December 4 navigation correction: shared destinations are logo `/`, Events `/#events`, Courses `/#courses`, Sources `/?view=sources` and the existing owner query routes. The adopted learning/no-filters comparison navbars also lead to main. Sources' logo is Home, separate from its contextual Back button. Legacy section fragments remain valid; public mobile navbar rules are shared by main and comparisons.

Mode: Hero Persuade; discovery Operate; details/Sources Read. User adopted the completed compact calendar prototype December 3, 2026. The user also adopted illustrated learning cards December 4, 2026. Main mounts `WarmApp refined noFilters learningCards` without prototype flag. Home and Events/Courses links stay on `/`; no prototype footer. Root DESIGN.md and sidecar are canonical.

Keep the fixed gradient with stronger grey `#dfe1df` through half the visible screen (50svh), fading to paper `#faf9f6` by 85svh, and secondary text `#596269`. Preserve the dynamic hero, supplied C/i/t mark and 56px header. The December 4 shorter hero reserves 248px for a listing glimpse, or 312px below 1100px to include the collapsed calendar. Short desktop/tablet views use compact poster spacing; intrinsic content growth takes priority on very short or enlarged-text screens. Navbar Events / Courses / Sources has no underlines. No search, filters, date chips, count, Today line or supporting listing sentence. Each date group shows one full-width event per row at every viewport size (December 4, 2026). Rows retain image, start time, event name, organizer, location and interest only; further facts stay in event reading. Cards use 20px titles (18px on phones), 14px supporting text and a large left image with details beside it: 160x160px on desktop, 112x140px at 600px and below, 96x120px at 360px and below, 8px vertical padding, 4px row gap and 20px date-group gap. Event listings are borderless, with paper fill, 12px corners and no shadow. Preserve the visible keyboard focus outline. Desktop calendar is 252px with 108px separation; event-date controls jump without filtering, today is solid cobalt/white, and normal helper text is absent. Below 1100px use a collapsed disclosure with 44px date targets.

The calendar has a frosted glass panel with a translucent paper gradient, 18px backdrop blur, slight saturation, 16px corners and a soft shadow. Its decorative layer extends 16px beyond the content on desktop, or 8px vertically and 12px horizontally below 1100px; preserve the existing grid and target sizes. Event dates and Today have no white outlines; clear 2px gutters around each date separate highlights while retaining target sizes. Keep pale cobalt event fills/dots, solid cobalt Today and visible keyboard focus. Reduced transparency or unavailable backdrop filtering uses opaque paper; forced colors uses Canvas without blur or shadow, 1px LinkText date-button borders and a 1px Highlight border for Today.

Missing, unsafe or failed event images in main/no-filters listings and event details use the same text-free painting with gouache and oil-pastel-like texture: loose blue, sage, ochre and terracotta marks on cream. The local `brand/event-placeholder-painting.webp` fills the existing responsive slots with `object-fit: cover`; it is decorative and hidden in forced-colors mode. Valid original artwork and other prototype presentations remain unchanged. See [asset provenance and prompt](../../docs/brand/event-placeholder-painting.md).

Main/no-filters event rows shift 8px right on mouse hover, including at the center, with pointer-following tilt up to 4 degrees per axis and a 220ms arrival and 180ms return. The wrapper stays stationary. Apply only with normal motion, no forced colors and a fine pointer with hover; retain existing leave/scroll/blur resets, quiet-mode handling and no touch tilt. Learning cards keep their 2.5-degree tilt without horizontal shift; first-view reveals remain unchanged.

Date-group headings show Today and Tomorrow for matching Manila dates and the normal date otherwise. They update at Manila midnight and on focus/visibility recovery; exact dates remain in time semantics and accessible labels, with stable calendar targets.

Learning programs and submission remain after dated listings. Learning cards align with the event-list column and use 128px official image headers, full 1px outlines, 12px corners, 16px body padding and 20px/16px row/column gaps. Two equal columns apply at ≥1212px and 820–1099px, otherwise one; the third card retains its width. Each card groups eligibility, benefit, availability, disclosure, official action and checked date. TESDA catalogue copy stays verbatim in its disclosure. Shared static assets remain under `public/prototypes/learning-cards/`; no new fetch or verification refresh. Forced colors hides artwork while preserving outlines/content/actions. See the [learning surface](learning-cards.md) and `.impeccable/review/learning-cards-main/`. Preserve native scrolling, full event reading, exact Back focus/scroll restoration, public facts, APIs, cache and retention. No collection, service/database change or remote deployment.

Main first entrance now uses a short C/i/t logo assembly and navbar handoff, without a Skip button, once per tab session. Direct links bypass it; reduced motion is static. Hero copy: “Tech meetups, workshops and competitions across the Philippines.” No repeated category footnote. See `frontend/src/brand-loading.tsx` and `frontend/e2e/brand-loading.spec.ts`.

December 4 card restoration: user reverted the color-bleed experiment. Keep the
original paper white card, dark text, muted metadata, cobalt time/hover and
8px vertical/10px horizontal padding. No palette sampling, gradient edge, reserved
fade width or adaptive text. Original artwork, painted fallback, hover tilt and
keyboard/Back behavior remain. Historical experiment evidence is superseded.
