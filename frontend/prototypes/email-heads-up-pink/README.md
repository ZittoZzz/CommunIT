# Email heads-up color prototype

Local preview of the email invitation beside **About this event**, using the
saved December 10 deployed build and three saved public events.

- Pink: <http://127.0.0.1:5196/?event=64271d19bd21d4ea0ad81412>
- Original: <http://127.0.0.1:5196/?event=64271d19bd21d4ea0ad81412&email_color=before>
- Synthetic account states: append `&preview_account=pending`, `subscribed`,
  `unsubscribed` or `guest`. Subscribed accounts have no invitation.

Open **Prototype colors** at the bottom left. Choose Pink, Peach, Butter, Lilac,
Sky or Original. Change **Compare on an event** to see the same panel against
another genuine poster-derived background, then press **View preview**.
Color changes are immediate; View preview closes the picker and reveals the
invitation. Escape closes only the picker and returns focus to its trigger.

| Choice | Opaque panel | Heading |
| --- | --- | --- |
| Pink | `#ffd1e2` | `#511c36` |
| Peach | `#ffdcc8` | `#592b1b` |
| Butter | `#ffe69a` | `#4e3814` |
| Lilac | `#e1d7ff` | `#38235e` |
| Sky | `#cbe7ff` | `#193b59` |

Each colored option keeps the outlined action, 20px internal padding (16px on
phones), and 16px corners. Colors remain fixed inside the cream About paper;
they do not adapt to or depend on the event image. Original removes all
invitation overrides, including padding. The main registration action, footer,
copy, disclosure and account navigation stay as deployed. Forced colors uses
system colors; swatches retain visible names and native radio indicators.

The selected color persists within the tab through event changes, account Back
and reload. Direct links accept `email_color=pink|peach|butter|lilac|sky|before`.
`email_preview=invitation` reveals the invitation once, then removes that flag.
Review controls live outside the app root and are never part of the main build.

Start from the repository root:

```sh
python3 frontend/prototypes/email-heads-up-pink/serve.py
```

The server listens only on loopback, reuses
`data/event-updates-live-2026-12-10/candidate/build`, and adds the stylesheets and
picker script. It reads three saved public fixtures and local artwork from
`data/email-heads-up-pink-2026-12-10/`; there is no backend. Authentication,
account writes and mail are unavailable; account states are synthetic.
The build and fixtures must remain available to restart the preview.

Checks and captures: `data/email-heads-up-pink-2026-12-10/`. Recheck with:

```sh
.tools/node/bin/node data/email-heads-up-pink-2026-12-10/check.mjs
.tools/node/bin/node data/email-heads-up-pink-2026-12-10/check-options.mjs
```

This is prototype only. Main source, the saved build, the existing 5195 preview
and production are unchanged. No rebuild or deployment is required to view it.
