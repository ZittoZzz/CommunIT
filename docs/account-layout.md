# Account layout · December 5, 2026

The account page at `/?view=account` follows the user-supplied
`CommunIT account page format.html`: a centered signed-in column with an identity
card, followed by Contributor name, Email preferences, Your account data and a
separate Delete account card. The user removed Saved events and event-detail Save
controls. This remains an extension of the existing CommunIT system.

The username row has a labelled 48px input, a **Change** button and explicit
**Save username** action. Change focuses and selects the existing draft for manual
editing; it does not generate a new name or send a request. This replaces the
reference’s “Suggest another” action. A text-only, bidirectionally isolated credit
preview follows the format hint. The username can be changed or cleared;
save/error feedback stays with the field. Server validation and moderation remain
authoritative; the reference’s ASCII-only validator and UTF-16 maxlength were not
copied. The username does not prefill the private Google name or email. See
[Google accounts](google-accounts.md#editable-contributor-username).

## Composition and responsive behavior

The page inherits Manrope, dark text, muted metadata, cobalt actions, the fixed
blue-to-paper background shared with Submit event and the existing glass masthead. The signed-in main has a 720px
maximum width. The shared masthead, signed-out main and footer retain their 1240px
maximum. Account content/footer gutters are 40px, 24px at 1099px and below, and 16px
at 600px and below. The signed-in heading is 34px, reducing to 30px on phones.

The identity card uses initials from the already displayed private Google name,
with a person-icon fallback, an explicit Google sign-in label and the existing
owner/sign-out actions. Settings use 12px corners, a fine border, paper fill and
24px padding. Cobalt marks enabled save actions; red marks the separate deletion
section. The email availability note uses a pale blue fill and information icon.
Native checkboxes are styled as switches, with the full label as their hit target.
Private/Public labels divide the account data explanation.

The signed-out welcome stacks at 800px. At 600px, the username actions sit below
the input and card padding reduces to 20px (16px at 360px). Identity actions wrap
below the identity on phones. Data descriptions wrap beneath their labels when
needed, including at enlarged text sizes. Long identity values and confirmation
controls retain natural wrapping; there are no fixed content heights.

The signed-out page retains its Google sign-in panel and account-benefits copy.
Keep native checkboxes/buttons/links, targets of at least 44px, visible cobalt
keyboard focus, status/error announcements and the existing heading focus target.
No decorative motion was added. Forced colors uses system borders, text, controls
and focus; switches revert to native checkboxes and the Google artwork gives way
to its existing text label. The official Google button asset is unchanged, and no
new raster assets were created.

## Preserved behavior

Google remains the only public sign-in provider; Owner access stays separate.
The existing loading, unconfigured, provider-error, expired-session and retry
states remain. Session state stays in memory, and authenticated writes retain
their existing CSRF and origin protections. This redesign changes no OAuth,
storage, rate-limit or server behavior.

The site no longer offers event saving or calls the saved-event endpoints.
Existing private saved rows and legacy backend endpoints are retained without a
data migration or service restart. Email preferences start off. Including learning remains dependent on
the weekly digest choice, saving remains explicit, and confirmation is required
before delivery. Unavailable delivery remains visible. Confirmation/unsubscribe
links and their explicit actions are unchanged.

Sign out and the two-step account-deletion confirmation retain their existing
handlers, busy/error states and recent-sign-in requirement. Opening deletion focuses
Keep my account; cancellation restores focus to Delete my account. Deletion concerns the
CommunIT account only. Account data remains separate from website analytics.
See [Google accounts and optional community email](google-accounts.md) for the
security, consent, privacy and operating contract.

The return control now reads “Back to events” with a decorative arrow; its handler
is unchanged. Preserve shared Back/history/Escape, heading focus and scroll
restoration, Sources nesting, in-memory submission drafts, native event links and
section destinations. Static snapshots retain unavailable account
messaging and make no account API calls; prototypes keep their previous behavior.

## Earlier layout evidence

Composition and styles live in `frontend/src/accounts.tsx` and `accounts.css`.
The direction is recorded in `.impeccable/surfaces/google-accounts.md`. Original
files are preserved under `data/account-layout-2026-12-05/before/`; build and browser
artifacts are under `data/account-layout-2026-12-05/`, with finish-review captures
under `.impeccable/review/account-layout/after/`. Demonstration states use synthetic
accounts and events.

For the earlier ruled layout, the build and all ten account browser checks passed. Fourteen
synthetic state captures reported no overflow or browser errors. The 900–1099px
gutter correction is verified by the fresh 1024px capture; independent finish
verdict: **ship**. Final checks are recorded in `tests.log` and
`visual-checks.json` under the evidence directory.

This is local frontend work only. It does not activate email, change the backend,
restart services, alter database targets or deploy the site. Global `DESIGN.md`
and its design sidecar remain unchanged.

The later Saved events removal is recorded under
`data/saved-events-removed-2026-12-05/`. Its account copy, list/load state, saved-action
context/props and unused CSS were removed together. Profile, preferences, Google
sign-in, owner entry, explicit deletion, Share and calendar remain available.

Removal verification: production build and 67 unique browser checks passed across
runs, including the disposable browser/API account flow. Eight additional rendered
states reported no overflow, browser errors, saved requests or mutations. Primary
visual verdict: ship. Detailed results: `data/saved-events-removed-2026-12-05/verification.json`.


## Supplied account format verification

The later HTML-based layout is implemented in `frontend/src/accounts.tsx` and
`accounts.css`. Prechange source and renders, copied existing browser suites,
logs and the verification summary are under `data/account-format-2026-12-05/`.
Final captures and the review are under `.impeccable/review/account-format/`.
The HTML is a layout reference; its personal sample values and demo JavaScript
were not copied into the app.

Production build and 33 unique existing account/username browser checks passed
across runs. One 320px check timed out under concurrent load, and the interrupted
initial run did not complete the last 1440px check; both passed unchanged in an
isolated rerun. Fourteen final synthetic states cover desktop/tablet/phone,
long/RTL identity and names, enlarged text, forced colors, empty/error username,
setup, deletion confirmation and signed-out views. They report no overflow,
browser errors or saved-event requests. Explicit synthetic checks also verify
Change focus/selection without a write, escaped preview, profile edit/clear,
keyboard preferences, deletion cancel focus and sign-out.

Independent scoped source/visual review: **SHIP**. The narrow enlarged data-column
finding was corrected and the reviewer accepted the refreshed captures. Declared
CSS contrast ratios are at least 5.91:1 for the reviewed text pairs; these are
calculations from CSS values, not sampled screenshot pixels. Review evidence and
limitations are recorded in the review file. Scoped docs match the source;
incumbent global `DESIGN.md` and its sidecar remain unchanged.

All verification account requests were mocked. Local frontend only: no backend
restart, real account mutation, mail, installed-service change or deployment.
The existing frontend/API listeners remained PID 3261/53489 at verification.


## Background matched to Submit event

The user then requested the same background as event submission. Account and
submission pages now share the exact main/no-filters CSS rule: fixed 100svh
`#b7c9f4 → #e7effa` at 45% → paper at 85%, with no repeat and a Canvas fallback
in forced colors. The account introduction and signed-out benefits follow the
same blue-muted foreground for contrast. Cards, layout and controls are unchanged.
Implementation uses shared normal/forced-color selectors in `event-submissions.css`
and two inherited muted-text rules in `accounts.css`. Evidence:
`data/account-background-2026-12-05/`, `.impeccable/review/account-background/`.

Build and four mocked account render states passed at 1440/390px, signed out and
320px forced colors. The computed image, size, attachment and base color match
Submit event exactly. No overflow, browser errors, writes or saved-event requests.
