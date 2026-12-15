---
version: 1
slug: location-rail
primary_target: frontend/src/location-browse.tsx
related_targets:
  - frontend/src/location-browse.css
  - frontend/src/listing-tools.tsx
  - frontend/src/warm-discovery.tsx
---

# Location rail

Mode: Operate. Shipped December 13, 2026. Browse by location sits in the listing side rail above the calendar.

## Direction contract

THESIS: Location is a fixed-height list in the same sticky rail as the calendar, so choosing a city scrolls inside the list and the calendar stays put until the listing section ends.
OWN-WORLD: Manrope, and the calendar’s frosted paper glass on the desktop location card: the same 16px radius, soft shadow, and 18px blur. A selected row uses the calendar’s blue highlight. The phone sheet stays solid paper, like the phone calendar. The phone control is a berry circle with a pin, stacked directly above the blue calendar button.
STORY: Scan areas, open one to its cities, filter the listing, and clear it. Back returns to areas without dropping the current area filter. A city or All [area] choice shows the matching events.
FIRST VIEWPORT: On a desktop listing, the right rail holds Location above the calendar. The location list is at most 236px and scrolls internally, with a sticky back header while a area is open. Both cards fit beside the events. Through 600px the list leaves the page and a 48px Locations button stacks directly above the calendar button and opens a bottom sheet.
FORM: seed: none (pinned). User: “put it in the side above the calendar” and “for mobile theres an additional button for it at the bottom left at the top of the calendar button,” with the supplied filter-rail HTML.
FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance

Preserve area grouping, counts, eligibility, and exact event Back. Counts stay independent of other filters. Live as release 20261213T122213Z.
