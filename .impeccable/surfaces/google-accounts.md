# Google account extension

Operate surface; code-led extension of the existing CommunIT reading-page system.
User requested public accounts for Azure, Google auth only, email notifications and
suggestions for other account benefits. No new visual identity or system-token change.

THESIS: Keep saved events and explicitly chosen email preferences in one private place.
OWN-WORLD: Existing Manrope, grey/paper ground, cobalt actions, shared logo/glass
masthead, native links, 1240px container and phone gutters. Official Google asset.
STORY: Public Sign in → Google → account; event → save → account → event; preferences
→ email confirmation; unsubscribe; sign out; explicit recent-auth account deletion.
FIRST VIEWPORT: Signed-out purpose and Google action are visible at desktop and phone
sizes. Signed-in identity precedes saved events and preferences; phones stack naturally.
FORM: Existing reading-page extension; no concept roll or new-world approval needed.

Default preferences off. Show unavailable delivery honestly. No new decorative
motion. Preserve native focus, 44px targets, text wrapping, forced colors, all existing
routes, prototype/static exclusions and submission drafts. Demonstration captures
use a synthetic community workshop and fixture@example.com, never a real account.

Source: `frontend/src/accounts.tsx`, `accounts.css`, main/navigation/source-sharing
integration and optional event-detail action. Backend and activation details:
`docs/google-accounts.md`. Evidence and review: `.impeccable/review/google-accounts/`.
Incumbent DESIGN.md and its pre-existing sidecar drift are outside this extension.

## Direction contract — account layout, December 5

THESIS: Saved events lead this personal page; email and account management follow as
quiet settings rows. Replace the detached identity and dominant email card.

OWN-WORLD: Inherit Manrope, dark ink, grey-to-paper canvas, cobalt actions and the
shared masthead. Match its 1240px content width and 40/24/16px gutters. Use rules to
group settings, with one paper panel for the empty saved list.

STORY: Recognize the signed-in identity, return to a saved event or browse for one,
then manage explicit email choices and private account data.

FIRST VIEWPORT: A 40px title and summary precede a compact identity/sign-out row.
Saved events occupy the full width; the empty-state copy and Browse events action
share one row on desktop and stack on phones. Email settings follow below a rule,
with their heading left and native controls right; narrow screens stack naturally.

FORM: Code-led Operate extension of the established reading-page system; no new
visual-world or concept selection. Preserve authentication, consent, routes and
all existing loading, error, confirmation and deletion behavior.

FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance

No new raster assets or global design-system changes. Verify synthetic account
states at desktop, tablet and phone widths, enlarged text and forced colors.

## Contributor nickname setup — December 5, 2026

Operate extension of the same paper, Manrope and cobalt account surface. A native
modal after sign-in protects the choice of a public contributor label. Explain
where the name appears, prefill the server-generated neutral nickname, and offer
Use nickname plus Not now. The latter keeps the assigned name and dismisses the
prompt for this page session. My account retains explicit editing and clearing.

Keep a 480px maximum dialog, 32px padding (24px on small phones), 48px input and
primary action, visible cobalt keyboard focus, native modal inertness plus keyboard
cycling, natural text wrapping and bounded scrolling at enlarged text. Forced colors
uses Canvas/ButtonFace. No new images or animations. Server rejection retains the
draft and focus; successful save completes setup. Static previews remain excluded.

Evidence: `data/account-nicknames-2026-12-05/`; implementation: `accounts.tsx`,
`accounts.css`, the private account store/routes and `account_profile.py`.

## Saved events removed — December 5, 2026

The user removed Saved events and all event-detail Save controls. The account
workspace now begins with Contributor name, followed by Email preferences and
Your account data. Keep the existing ruled settings, identity row, sign-in panel,
1240px alignment and responsive/forced-color behavior. Signed-out copy explains
contributor names and email preferences. No saved-list loading, empty state,
Save/Remove action or Sign in to save invitation remains. This supersedes the
earlier saved-events-first composition. No new assets or design tokens.


## Supplied account format — December 5, 2026

Code-led Operate extension using `CommunIT account page format.html`. Supersedes
ruled two-column signed-in settings with a 720px centered stack of paper cards:
identity, Contributor name, Email preferences, Your account data, Delete account.
Keep Manrope, grey-to-paper ground, shared masthead/footer and cobalt. Avatar
initials stay in the private identity card. The user explicitly renamed the
reference’s Suggest another action to Change; it focuses/selects the editable
username draft. Save username commits, and clearing remains explicit. A React-
escaped, bidi-isolated credit preview does not replace server validation.

THESIS: See how contributions are credited, edit the name, then manage email and
account data in short, distinct sections.
FIRST VIEWPORT: Back, title, identity and contributor controls are visible on a
normal desktop. Phone content wraps in reading order without clipping.
STORY: Change → edit → Save username; choose email preferences → explicit save;
inspect private/public data; open deletion → Keep my account or explicit deletion.

Use 12px cards, 24/20/16px padding, 22/16px section gaps, 48px username input,
44px actions, native labelled checkboxes styled as switches, blue unavailable-mail
note and red deletion boundary. Narrow/enlarged data rows wrap beneath their tags.
Forced colors restores native checkbox appearance and system colors. Preserve
Google sign-in/out, separate owner entry, setup dialog, errors, Back/history/focus,
CSRF, moderation, confirmation and all static/prototype exclusions. No saved-event
function, new backend behavior, fonts, raster assets or global design token changes.

Evidence: `data/account-format-2026-12-05/`; captures/review:
`.impeccable/review/account-format/`. Use synthetic accounts only.


## Background follow-up — December 5, 2026

User requested the same background as Submit event. Share its fixed 100svh
blue-to-paper gradient and forced-color Canvas rule on the main/no-filters account
surface; keep cards, masthead, footer and all controls. Outside-card secondary
copy inherits blue-muted text for contrast. This supersedes only the prior grey
background. Evidence: `data/account-background-2026-12-05/`.


## Account access refinement · December 10, 2026

Account and dashboard page-arrival h1 elements keep programmatic focus without
a control outline. Interactive elements keep their visible keyboard indicators.
The browser owner password form is retired: legacy sign-in, anonymous owner
access, expiry and completed owner logout lead to the Google account page.
The account footer has no separate Owner access link. Existing approved Google
owner grants still open the dashboard. Azure release and evidence:
`data/heading-focus-2026-12-10/review.md`. This supersedes the password-form UI
requirements above; backend authentication and private owner configuration remain.
