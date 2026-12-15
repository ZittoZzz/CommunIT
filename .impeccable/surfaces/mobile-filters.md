---
version: 1
slug: mobile-filters
primary_target: frontend/src/listing-tools.tsx
related_targets: [frontend/src/listing-tools.css]
---

# Mobile filter dropdowns

Mode: Operate. December10 user correction: improve the mobile dropdown itself.
The initial bottom-sheet/radio-chip approach was rejected and is superseded.
Keep separate Interest and Attendance dropdowns inside the navbar filter popover.
Use compact44px vertical rows, paper/cobalt surfaces, selected checkmarks and a
bounded scroll area. Choosing applies immediately and closes the inner dropdown.
Support keyboard browsing/typeahead, inner-before-outer Escape, outside dismissal,
focus restoration and doubled text. Keep the existing taxonomy, query/controller,
result count, Clear/Show results and exact event Back. Desktop native selects stay.

Deployed December10,23:16PHT. Evidence: data/mobile-ui-live-2026-12-10/review.md.
Retained preview, startup and local evidence:
frontend/prototypes/mobile-filters/README.md.

User requested less mobile screen coverage. Tighten spacing, bound the option
list to156px/28dvh, and place the count/actions in one wrapping footer row. Keep
16px option text and44px minimum targets. Normal390px expanded height is430px.

Next mobile request: hide Events/Courses/Sources while retaining Sign in (or
My account), place search in the top row, hide its visible placeholder and make
the calendar noticeable. Through600px the header is one64px row at default text,
wrapping naturally for enlarged labels. Use the existing cobalt/tint palette and
a calendar icon on the56px disclosure. Keep the search accessible name, keyboard
order, popover sizing and visible Back focus. Tablet/desktop layouts remain.

User refinement: mobile calendar uses a deep-blue/cobalt/brighter-blue gradient,
light text/icons and a translucent icon inset. Forced colors remains system colors.
