# Invitation beside event details

Historical local prototype requested December 10, 2026. The approved event
invitation, email footer action and sticky freshness/info design were adopted at
[communit-ph.tech](https://communit-ph.tech) on December 10 at 04:52:34 UTC
(12:52 PHT). See the [live release record](../../../data/event-updates-live-2026-12-10/review.md).

This directory retains the fixture-only preview described below. Production omits
its preview-only sign-in restriction and disabled-authentication message, checks
account configuration, and shows truthful copy when email delivery is unavailable.
Existing delivery controls remain in effect. The local instructions and validation
below describe the historical artifact; they do not imply the release remains local.

## Listing freshness and footer update

Open the listing as a [guest](http://127.0.0.1:5195/?preview_account=guest#events)
or [subscriber](http://127.0.0.1:5195/?preview_account=subscribed#events).
`preview_account=unsubscribed` previews a signed-in account with emails off;
`preview_account=pending` previews an opt-in awaiting confirmation. These are
synthetic local sessions with no account changes or email delivery.

Recently added occupies its own pale-blue surface beneath the calendar, matching
the calendar's painted desktop width. A fan of existing event posters accompanies
the heading; there is no supporting sentence. Up to three matching events are
ordered by when CommunIT first found them (`first_seen`). Missing, invalid and
future timestamps are omitted. A circle-info button replaces the visible date
beside each full event name. Hover, keyboard focus or click opens a native popover
with the complete saved Manila date, such as “This event was listed on December 7,
2026.” Click or tap pins it; another activation, Escape or light dismiss closes it.
It remains readable under the pointer, follows scrolling and resizing, and closes
when its trigger is clipped or hidden.

The event title and info icon are separate native buttons with minimum 44px
targets. Clicking or activating the title by keyboard reveals the exact existing
listing card and focuses its title,
without opening event details or changing the URL or history. Native smooth
scrolling ends with a static 1200ms arrival outline; reduced motion and forced
colors jump immediately. User input, navigation, resizing, visibility and motion
preference changes cancel pending scrolling and feedback.

Calendar and freshness now share one sticky wrapper at every width while browsing
the listing. Its height is bounded; only the recent-event list scrolls when its
content is too long. Freshness stays visible with the phone calendar closed, and
the whole wrapper is measured for phone date/card landing offsets. The phone
height budget reserves 160px for reading below the wrapper, with a 156px minimum
wrapper height. The existing calendar overlay remains.

The smaller presentation uses 12px panel padding, a 44px poster-fan height (32px
below 1100px), and 32px calendar cell heights for desktop fine pointers; coarse
pointers retain 44px heights. It reuses Manrope, paper, cobalt, cached event artwork
and native scrolling, with no new images or dependencies. This replaces the
earlier compact date labels and conditional desktop sticking.

The footer contains one email CTA: Get email updates for guests and accounts with
weekly emails off; Manage email updates for opted-in accounts, including pending
confirmation. Navbar My account still means signed in. Contact and Privacy remain.
All email CTAs open the existing account page without subscribing automatically.

Open http://127.0.0.1:5195/?event=93ea4e8cc49a4c650896c916 and scroll to About this
event. The invitation sits in its right column on desktop and below its copy on
phones. `Get event updates` opens the existing account page; Back restores the
event, expanded description, focus and reading position. Google sign-in and email
sending are disabled and identified as such on the preview account page.

Supporting copy explicitly describes the existing weekly digest. It does not
promise immediate new-event notifications. Confirmed subscribers see no prompt;
pending subscribers see confirmation guidance. All displayed sessions are fixtures.

Compare the saved deployed layout by adding `&invitation=before`. A second saved
event is available at `/?event=0e0f181a6c592098c3e3e9a6`.

## Rebuild and serve

From the repository root:

```sh
python3 frontend/prototypes/event-updates-invitation/build.py
python3 frontend/prototypes/event-updates-invitation/serve.py
```

The build requires the retained deployed source under
`data/event-poster-live-2026-12-10/candidate/frontend`, the saved public fixtures
under `data/event-poster-square-2026-12-10`, installed frontend dependencies and
Node 22 (`.tools/node/bin` is preferred when available).

`runtime.patch` changes only the isolated App, account component, account navigation
provider, listing controls (`listing-tools.tsx`) and main footer. `invitation.css`
and `freshness.tsx` are copied into that isolated frontend. The
build directory and fixtures stay in `data/event-updates-invitation-2026-12-10/`.
The local server binds loopback, serves cached artwork, disables analytics and
rejects all mutation requests. It has no real backend, private data or mail access.

## Verification

The final TypeScript/Vite build and 10 current Chromium scenario groups pass:
1440/820/390/320px, short desktop and phone viewports, forced colors, info popover
hover/focus/click, exact listing reveal and Back, footer navigation, sustained
sticky scrolling, empty/filter states and resized landing offsets. Five additional
groups pass with six-week calendars, long titles, fine/coarse pointers, a bounded
recent list, clipped-popover cleanup, and native desktop/phone movement to the
unobscured exact card. Results are in
`data/event-updates-invitation-2026-12-10/info-sticky-checks.json` and
`data/event-updates-invitation-2026-12-10/info-sticky-extremes.json`.
Independent review of all 17 captures: ship for the local prototype. See
`data/event-updates-invitation-2026-12-10/info-sticky-review.md` for the final record.

Earlier invitation validation remains in `checks.json` (10 passes). The previous
compact-date presentation and its motion evidence are recorded in
`data/event-updates-invitation-2026-12-10/compact-freshness-review.md`; its date-label
and conditional-sticking descriptions are superseded here. Browser samples
establish native movement and arrival. Physical-device smoothness and frame rate
remain unqualified.

This historical artifact did not exercise real account creation or email delivery.
The live release handles the configuration and delivery-unavailable states that
were recorded as pre-adoption requirements here.
