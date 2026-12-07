# Prototype without filters

Adopted into main `/` at the user’s request on December 3, 2026. The prototype route remains as a comparison; main uses its layout without a prototype footer and with root home/section links. The development history below records the preceding iterations.

Requested December 3, 2026: the short event list does not need filtering controls.

Preview: http://127.0.0.1:5173/prototypes/no-filters.html#warm-board-title

The separate entry removes search, date chips, interest, attendance, opportunity type, audience and cost filters. All upcoming listings remain visible in their existing stable date order. The tighter list shares the desktop canvas with a 252px sticky calendar on the right, separated by 108px. It keeps up to two cards per date row where they fit and one on phones; day groups and card gaps are reduced. The user also removed the supporting sentence, event count and learning-opportunities jump. The heading now leads straight into the date groups. The hero, details, Back restoration, programs, submission form and Sources remain available. Main `/` now shares the approved filter-free presentation.

Implementation: `frontend/prototypes/no-filters.html`, `frontend/src/no-filters-entry.tsx`, `frontend/src/no-filters.css`, and the optional `noFilters` presentation context in `warm-discovery.tsx`. Existing controller defaults start with no active filters; no hidden persisted selections are introduced.

Uses the already-running 5173 → 5002 saved-data preview. Verified API PID 114223 selects `data/ignite-aws-additions-2026-12-03/preview.sqlite3` with its sibling sources config. No collection, backend restart, database redirect or installed service changes.

Validation: production TypeScript/Vite build and isolated prototype build; four existing navigation/permalink browser tests passed; live browser checks at 1440, 820, 390 and 320px, all showing 18 upcoming cards without overflow; detail/Back focus and scroll restored at every size; main still has search and five facets; no browser exceptions. Captures: `.impeccable/review/no-filters/`. The Impeccable screenshot launcher could not find Chromium, so captures use the repository's Playwright browser and Node runtime.

The latest background request restores the original fixed greyish warm canvas `#f1f0eb` → paper white `#faf9f6` gradient over 50svh. The blue wash is removed; forced colors still removes the gradient.

## Compact calendar follow-up

The user requested tighter listings and a calendar with event dates highlighted. `frontend/src/listing-calendar.tsx` uses the same `eventDay` projection as the listing, so highlighted dates correspond to displayed Manila day groups; deadlines and unresolved dates do not add calendar highlights. Dates use a blue tint plus a dot, with accessible event counts. Selecting a date focuses and scrolls to its day heading without filtering or changing the URL. Month navigation is bounded by the current month and months with listed events, including year boundaries. Today has a solid cobalt fill with white text, including when there are no events today. The calendar stays hidden during event reading and preserves its month through Back.

Below 1100px it is a closed native disclosure above the list, expandable on demand. Calendar date targets remain 44px wide even at 320px by using the spare outer gutter. Forced colors preserves outlined date controls. The separate learning programs remain below the dated listings and are never assigned calendar dates.

Validation: production build; three browser tests covering Manila normalization, ignored deadlines/conflicts, date jumps without filtering, December/January navigation, detail/Back, collapsed phone behavior and empty state. Live screenshots at 1440, 1100, 390 and 320px show all 18 saved upcoming listings and ten highlighted dates. Evidence: `.impeccable/review/no-filters/calendar-*.png`.

The latest spacing pass removes the Today/date/timezone line from this prototype. Cards use 8px vertical padding, 64 × 80px artwork slots (56 × 72px on the narrowest phones), 4px row gaps and 20px between date groups. Titles stay 16px. The desktop calendar is 252px wide with 36px date cells, a 14px month title and a 108px gap from listings; phone calendars retain 44px touch targets.

Today now uses solid cobalt with white text; other event dates keep their pale tint and dot. In forced colors today uses system Highlight/HighlightText.

Prototype navigation now reads Events, Courses, Sources without underlines. Events jumps to Upcoming events; Courses jumps to the existing Learning & certification section. Links also work from event reading and Sources, and fit the 320px header. Main navigation now shares this design after adoption.

## Main adoption checks

Validation: production build and 31 browser checks passed; one disabled-inbox configuration check skipped. Coverage includes calendar/date navigation, main header links at 1440/390/320px, direct/retained event links, Back/focus/scroll, late refresh, retention expiry, contact and learning programs. Main live checks retained 18 upcoming listings and three learning programs. Fixed native fragment-history focus overriding Sources Back and cold section links landing before saved events finish loading. Evidence: `.impeccable/review/no-filters/main-adoption/`. API PID 114223 was reverified against the Ignite/AWS preview database; no backend or service changes.

