The approved compact layout and colors shipped to https://communit-ph.tech on
December 10, 2026 at 19:45 PHT. Release evidence:
`data/account-compact-live-2026-12-10/review.md`. This fixture preview remains
available with synthetic accounts and its original-layout comparison.

# Compact account page · December 10, 2026

Open http://127.0.0.1:5202/?view=account&preview_account=owner

The signed-in account layout uses the existing 1240px site alignment. The title
and compact identity share a row. Contributor name and Email preferences sit
beside each other, followed by a shorter data/deletion row. All original content
and controls remain. Below 800px, sections stack in DOM order; longer content,
enlarged text and confirmation states grow naturally without inner scroll areas.
The default owner state fits at 1366×768 and 1153×760, including the footer.

Add `&layout=before` for the original layout. Synthetic states can be selected with
`preview_account=owner`, `pending`, `subscribed`, `unsubscribed`, `unavailable`,
`guest`, `disabled`, `unconfigured`, or `error`. The choice persists in a local
preview cookie. No real identity is used. Form edits and deletion cancellation
work locally; save, sign-in, sign-out and permanent deletion requests are rejected
by the fixture server. No backend or mail delivery is connected.

Start the loopback-only server:

```sh
python3 frontend/prototypes/account-compact/serve.py
```

`compact.css` is a signed-in-only overlay on the saved, deployed event-depth
release in `data/event-depth-live-2026-12-10/candidate/build`. No build is needed.
The server uses saved public events/artwork and a saved December 10 clock for
return-navigation checks. The small sample-account label is server-only.

Evidence: `data/account-compact-2026-12-10/review.md`. Sixteen Chromium scenario
groups pass, including original-copy parity and exact event Back focus/scroll.
Main source, saved release, existing previews and live service remain unchanged.


The latest refinement adds the reference's lilac gradient/white glass to Email
preferences, a red outlined Sign out button, and a faint blue Your account data
panel. Desktop fit, original content, account handlers and responsive layout are
preserved. All 16 layout groups and four color/fallback checks pass; measured
text contrast is at least 4.62:1. Evidence: `color-treatment/` in the review folder.
