---
version: 1
slug: frontend-src-no-filters-entry-tsx
primary_target: frontend/src/no-filters-entry.tsx
related_targets: [frontend/src/no-filters.css, frontend/prototypes/no-filters.html]
---

# Upcoming events without filters

Mode: Operate. Prototype requested and later adopted into main December 3, 2026; both share the same presentation, with route-specific home links and prototype footer.

Preserve the adopted cobalt presentation, hero, chronology, full event reading and Back restoration. Remove search, date chips and every sidebar filter because the current list is short. Use a tighter listing with at most two cards per day row, beside a 252px sticky event calendar with a 108px gap. Highlight the same Manila dates as the list and jump to the focused day heading without filtering. Below 1100px the calendar becomes a collapsed native disclosure above the list; narrow screens use one card column. Omit the supporting sentence, event count and learning-opportunities jump per the follow-up request; the heading leads directly into date groups. Retain the learning programs, submission form, Sources and contact access.

Route: `/prototypes/no-filters.html`. Shared `WarmApp prototype refined noFilters`; isolated CSS uses `data-no-filters`. No backend, collection or service changes.

The latest background request restores the original fixed greyish warm canvas `#f1f0eb` → paper white `#faf9f6` gradient over 50svh. The blue wash is removed; forced colors still removes the gradient.

The latest spacing pass removes the Today/date/timezone line from this prototype. Cards use 8px vertical padding, 64 × 80px artwork slots (56 × 72px on the narrowest phones), 4px row gaps and 20px between date groups. Titles stay 16px. The desktop calendar is 252px wide with 36px date cells, a 14px month title and a 108px gap from listings; phone calendars retain 44px touch targets.

Today now uses solid cobalt with white text; other event dates keep their pale tint and dot. In forced colors today uses system Highlight/HighlightText.

Prototype navigation now reads Events, Courses, Sources without underlines. Events jumps to Upcoming events; Courses jumps to the existing Learning & certification section. Links also work from event reading and Sources, and fit the 320px header. Main now shares this navigation after explicit adoption.
