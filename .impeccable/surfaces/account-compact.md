# Compact account preview

Operate surface; layout refinement of the existing account page. Primary target:
`frontend/prototypes/account-compact/compact.css`; server:
`frontend/prototypes/account-compact/serve.py`.

The user requested keeping the page together to reduce scrolling. Preserve
Manrope, the blue-to-paper background, paper panels, existing colors, 44px actions,
native focus and all account content/behavior. No new imagery or visual identity.

At wide sizes, align the heading beside a compact identity panel, then place the
contributor and email forms side by side, with shorter data/deletion panels below.
Keep source/focus order. Below 800px stack naturally; do not crop content, impose
fixed heights, hide explanatory text, add tabs or create nested scrolling.
Long names, enlarged text, unavailable delivery, errors and confirmation may grow.

Local-only CSS overlay on the December 10 event-depth release. Demonstration
identity and all account state are synthetic. Default owner state fits 1366×768
and 1153×760. Sixteen Chromium groups pass; final source and rendered review by
the primary agent. Independent reviewer tools were unavailable; no independent
visual approval is claimed. Evidence: `data/account-compact-2026-12-10/review.md`.


User-directed color refinement: Email preferences reuses the lilac/mint gradient
and white glass from the deployed event invitation; use plum type and purple save
and checked states. Sign out is a red outlined 44px button; owner access stays
separate. Account data has a faint #eef5fc blue surface. Preserve desktop fit,
opaque and system-color fallbacks, explicit saves and all confirmation behavior.


Approved design deployed December10 at19:45 PHT. Production implementation is
appended in `frontend/src/accounts.css`; prototype server/label/clock/accounts
remain local. Release evidence: `data/account-compact-live-2026-12-10/review.md`.
This supersedes the local-only status above. All16 candidate, four exact-design,
12 recovery, three public navigation and three synthetic live-asset checks pass.
