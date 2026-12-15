---
version: 1
slug: event-updates-invitation
primary_target: frontend/prototypes/event-updates-invitation/invitation.css
related_targets: []
---

# Event email invitation prototype

Mode: Read. Historical local extension of the deployed event reading page,
requested December 10, 2026 and built from the saved event-poster release.

The approved invitation, email footer action and sticky freshness/info design were
adopted at [communit-ph.tech](https://communit-ph.tech) on December 10 at 04:52:34 UTC
(12:52 PHT). See the [live release record](../../data/event-updates-live-2026-12-10/review.md).
The contract below preserves the local prototype. Production removes preview-only
sign-in restrictions, checks account configuration and uses truthful
delivery-unavailable copy; existing email delivery controls remain in effect.

## Direction contract

THESIS: Offer a return visit once a visitor understands an event, beside its About
copy. Keep registration as the first action and preserve the event reading flow.

OWN-WORLD: Inherit Manrope, paper, cobalt, existing 22px section headings, 44px
controls and responsive reading columns. An unboxed invitation shares the paper.

STORY: Read the schedule and description, notice the invitation, then choose the
existing account page to manage an optional weekly email. Never imply immediate
new-event alerts or automatic enrollment. Confirmed subscribers see no invitation.

FIRST VIEWPORT: Keep the poster and facts intact. Place the invitation at the top
of the right reading column, 340px on wide screens and 320px at 1100px and below;
evidence follows it when See more is open.
At 800px and below, place the invitation after the description and before evidence.

FORM: seed: none (pinned). User requested an invitation like “Want to hear when new
events are added?” beside event details. This is a component within the existing
surface. No new imagery, animation or visual system.

FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance

Prototype uses saved public events, cached artwork and disabled authentication and
mail. DESIGN.md and existing tokens remain authoritative and unchanged.

## Freshness and footer extension · December 10, 2026

Listing mode: Operate. Under the calendar, show up to three recently discovered
matching events, ordered by `first_seen`; omit missing, malformed and future values.
Calendar date counts still refer to event dates. Freshness occupies a separate
pale-cobalt surface beneath the calendar, with a fan of existing event artwork and
full event names. Keep the supporting sentence removed. Each title is a native
44px-minimum button that reveals the exact existing listing card without opening
event details or changing URL/history. A separate 44px circle-info button replaces
visible date labels. Its native popover says “This event was listed on December 7,
2026.” using that event's complete saved Manila date. Open on hover or focus; click
or tap pins it, with repeat activation, Escape and light dismiss closing it.
Keep the content hoverable, positioned within the viewport, and close it when the
trigger is clipped or hidden. Preserve the title button's Added date wording in
its accessible name. No new imagery.

Calendar and freshness share one bounded sticky wrapper at every listing width,
replacing the previous conditional-sticking rule. The surface retains the
calendar's painted desktop width. Use 12px panel padding, a 44px-high poster fan
(32px below 1100px), 32px calendar cell heights for desktop fine pointers, and 44px
coarse-pointer heights. Only the recent-event list scrolls when content exceeds
the available height. On phones, freshness remains visible with the calendar
closed; measure the whole wrapper for date/card landing offsets. Its height budget
subtracts 160px for reading space, with a 156px minimum wrapper height. Preserve
the existing calendar overlay. These refinements stay local to this component.

Keep one email action in the main footer. Get email updates applies to guests and
signed-in accounts with the digest off. Manage email updates applies when the
digest is opted in, including confirmation pending. Sign-in alone is insufficient.
Both reuse account navigation. Preserve Contact, Privacy, navbar identity and the
event-side invitation. Synthetic preview states are selected with preview_account.

## Listing reveal and info popovers

Focal motion: choosing a recent event uses native smooth page scrolling to connect
the discovery list to that exact event card. Focus moves to the existing title
anchor with preventScroll before measuring the stable card frame. A short static
outline identifies arrival. Reduced motion and forced colors jump immediately.
Wheel/touch/key/pointer input, navigation, resizing, visibility or preference
changes cancel motion; no deferred focus or route writes. Reuse current measured
header/combined phone-wrapper offsets. Revealing a card closes open info popovers.
Budget: one bounded native scroll and settling observer, no animation dependency.

## Lilac email invitation · December 10, 2026

The user-selected lilac option is deployed. The email heads-up beside About uses
opaque #e1d7ff, heading #38235e, body/note #51416d, outlined action #603b8d and hover
#47266e with white text. Use 16px corners and 20px internal padding, reduced to 16px
at 600px/below. Keep the fixed palette inside the cream paper, independent of the
changing poster-derived backdrop. Registration stays primary; shared footer
buttons remain cobalt. Preserve 44px action targets, visible focus, native account
Back and system forced-color surfaces/borders. No new motion or artwork.
The color picker and alternate palettes are prototype-only. Release evidence:
`data/lilac-invitation-live-2026-12-10/review.md`.
