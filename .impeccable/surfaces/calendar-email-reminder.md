---
version: 1
slug: calendar-email-reminder
primary_target: frontend/prototypes/calendar-email-reminder/reminder.css
related_targets: [frontend/prototypes/calendar-email-reminder/reminder.tsx]
---

# Calendar email reminder · local prototype

Mode: Operate. Extend the current deployed calendar using the supplied screenshot.

## Direction contract

THESIS: Offer optional email updates as a quiet note at the bottom of the calendar.
OWN-WORLD: Keep Manrope, glass calendar and cobalt dates. Use the existing opaque
lilac #e1d7ff with plum #38235e/#51416d, 12px corners and compact padding.
STORY: Read one short weekly-email reminder, then use one understated native text
link to the account page. Pending subscribers get confirmation guidance; confirmed
subscribers see no reminder. Availability comes from the account capability.
FIRST VIEWPORT: The note is a separate sibling below the calendar, aligned to its outer edges
with a 12px gap. It remains visible when the phone calendar is collapsed.
It stays subordinate to dates and event rows, with no heading, artwork or animation.
INTERACTION: Reuse account navigation and exact Back restoration. Retain native
month/date controls, phone disclosure, 44px link targets, system colors and visible
keyboard focus. Share the rail height budget: let the calendar scroll on small/short screens
while the reminder retains its natural height.
FINISH: Isolated fixture build and port; responsive rendered review and meaningful
account/date navigation checks. Main, saved release and live deployment untouched.
