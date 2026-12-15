# Owner access and website activity

Mode: Operate. Extend CommunIT’s existing Manrope, neutral paper and cobalt system.
Separate owner access with an explicitly granted Google-account option. Private analytics use real first-party data.

## Direction contract

THESIS: The owner can review, publish and remove contributor events, retain benchmark references, and read website activity in one familiar workspace.
OWN-WORLD: Inherit the existing C/i/t masthead, paper canvas, Manrope and cobalt controls; no new imagery.
STORY: The owner chooses Submissions, Current listings or Benchmarks. Approve opens a native confirmation; confirming publishes and retains a reference. Remove also requires confirmation and preserves history. Existing activity follows.
FIRST VIEWPORT: The existing masthead and left-aligned dashboard title lead into three wrapping management controls, a section heading and ruled event rows. Primary actions sit at row right on desktop and below details on phones. Native confirmation dialogs use the same paper, ink and cobalt.
FORM: seed: none (pinned). Requested “built directly into CommunIT” with “only my credentials”; extend the existing Operate surface with familiar form and table structures.
FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance

States: unconfigured, loading, errors, empty, authenticated, expired and signed out. Respect 320px layouts, keyboard use, reduced motion and forced colors. Keep the public navbar compact with a logo-only brand below 600px. Analytics counts are estimates; outbound clicks never claim completed registrations. No raster assets added.

Current listings shows active upcoming/ongoing, non-cancelled events in chronological
order. Its count says “active listings”; the helper explains two-day expiry. Preserve
precise date-only display without an invented time, ongoing/end-unconfirmed labels,
search, native links, contributor-only removal confirmation and retained benchmarks.
After a successful removal, move focus to Refresh after the dialog and disabled
state have committed. Keep the existing ruled list, wrapping and forced colors.


## Account access refinement · December 10, 2026

Account and dashboard page-arrival h1 elements keep programmatic focus without
a control outline. Interactive elements keep their visible keyboard indicators.
The browser owner password form is retired: legacy sign-in, anonymous owner
access, expiry and completed owner logout lead to the Google account page.
The account footer has no separate Owner access link. Existing approved Google
owner grants still open the dashboard. Azure release and evidence:
`data/heading-focus-2026-12-10/review.md`. This supersedes the password-form UI
requirements above; backend authentication and private owner configuration remain.

## Registered users · December 10, 2026

A compact definition list above the management tabs shows Registered users and
Current total. It counts current account rows, independently of analytics periods;
deleted accounts are excluded and owner accounts included. Keep existing Manrope,
muted label, ink count and wrapping phone layout. Loading uses an em dash and
status text; errors offer Retry user count without hiding other dashboard content.
The owner-only endpoint returns only the count; expiry returns to Google account
access. Live aggregate was verified without an authenticated browser session.
Evidence: `data/event-poster-live-2026-12-10/`.
