# Compact account welcome · December 10, 2026

Approved design deployed at https://communit-ph.tech/?view=account. Release
evidence: `data/account-welcome-live-2026-12-10/review.md`. This local fixture
preview remains available; its unavailable-delivery state is synthetic.

Preview: http://127.0.0.1:5205/?view=account&preview_account=guest
Compare the deployed original with `&layout=before`.

The signed-out page focuses on weekly email updates. The left invitation uses a
soft lilac-white surface, two-tone headline, larger Google action and compact
icon-led delivery/privacy notes. The approved right preview is unchanged. The lilac/mint email
illustration has a native checkbox that previews learning content. This is only
a preview: it sends nothing and saves no preferences. Contributor credit is a
small secondary note; the earlier nickname demo is superseded. Privacy, actual
email capability, Google action, Back and signed-in settings remain.

Main source: `frontend/src/accounts.tsx` and `frontend/src/accounts.css`.
Build and start from the repository root:

```sh
npm --prefix frontend run build -- --outDir ../data/account-welcome-2026-12-10/build
python3 frontend/prototypes/account-welcome/serve.py
```

For a preview that remains available after the launching terminal closes:

```sh
nohup setsid python3 frontend/prototypes/account-welcome/serve.py > data/account-welcome-2026-12-10/server.log 2>&1 < /dev/null &
```

Check port5205 before starting another process. The restored detached server's
PID is recorded in `data/account-welcome-2026-12-10/server.pid`; verify it still
belongs to this script before stopping that process.

Loopback-only port5205 uses saved public events/artwork and synthetic accounts.
All server writes, sign-in and email are rejected. Guest simulates unavailable
email delivery, matching the supplied screenshot. Other fixture states:
`pending`, `subscribed`, `unsubscribed`, `unavailable`, `disabled`, `unconfigured`,
`error`. No backend, credentials or private stores are used. Stop only this
preview process with Ctrl+C; leave the earlier previews running.

Verification: production build,18 account/navigation regressions, six widths,
preview checkbox/no writes, keyboard/reload, capability states, forced colors,
doubled text and touch Back/focus. Default1350×610 fits without scrolling;
expanded learning and phone layouts scroll naturally. Current evidence:
`data/account-welcome-2026-12-10/invitation-polish/review.md`. The approved design is now deployed; no Git commit or push.
