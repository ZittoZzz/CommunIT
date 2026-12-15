# Confirmation and weekly digest emails

Operate confirmation and Read digest extend the existing account email design. Primary target:
`backend/account_email_templates.py`; related: `backend/account_mail.py` and
`backend/account_mail_worker.py`. December 10: the user supplied the lilac signup
email preview and requested that treatment for both actual email templates.
User approved deployment after local review. Both templates are live as of
December 10 at 13:41 UTC; evidence: data/lilac-email-live-2026-12-10/.

## Direction contract

THESIS: One recognizable CommunIT letter for confirming a subscription and reading
the week's community opportunities, with readable links instead of raw token URLs.

OWN-WORLD: The supplied lilac/mint account preview: #ece2ff to #d9c7fa with
#e5f3ce at the foot, a pale white inset, plum #38235e/#51416d and #603b8d actions.
Keep the original C/i/t PNG; Manrope falls back to Arial/Helvetica in email clients.

STORY: Confirm with one clear action, expiry and ignore-if-unrequested guidance;
or scan dated event links, saved markers and optional learning links, then manage
preferences or unsubscribe. No new claims, tracking, account actions or selection rules.

FIRST VIEWPORT: A fluid 600px lilac frame with 16px rim, 12px white inset and
28px identity; a 30px title and 16px intro lead into readable linked rows or a
48px-minimum outlined confirmation action. Ruled footer, generous section gaps,
20px inset phone gutters. Static, image-optional and readable without head styles.

FORM: Code-led existing-system extension, seed: none (pinned): “redesign it with
lilac treatment same with the confirmation use the lilac treatment”. Preserve
plain text, subjects, item selection/order/caps, token fragments and delivery controls.
Remote images are optional branding; essential content and links are live text.

FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance

Use synthetic previews only. Compare to DESIGN.md and the existing account
capture; preserve the global system. The existing 64px logo's provenance is in
`docs/brand/community-logo.md`. Browser renders do not certify actual inbox clients.
