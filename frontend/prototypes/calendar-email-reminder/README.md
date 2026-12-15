# Calendar email reminder · local prototype

Open http://127.0.0.1:5198/#events. The reminder stays visible when the phone calendar is collapsed.
Compare the saved deployed version at http://127.0.0.1:5198/?reminder=before#events.

A compact opaque lilac (#e1d7ff) note sits in its own panel below the calendar,
aligned to its outer edges with a 12px gap. The copy is “A weekly heads-up on new events.” with one quiet
“Get email updates” text link. Plum text, 12px corners and a 44px link target keep
it legible and subordinate to the dates. There is no additional heading or motion.
The existing account navigation preserves calendar disclosure/month, focus and
outer/inner scroll on Back. On small/short screens, the calendar scrolls within the shared height budget while
the separate reminder keeps its natural height. The calendar toggle stays reachable.

Confirmed subscribers see no reminder; pending subscribers see confirmation
copy. When delivery is unavailable the note says so and offers preferences.
Disabled, unconfigured, loading and failed account reads omit the reminder.

Use `?preview_account=pending#events`, `subscribed`, `unsubscribed`, `unavailable`,
`disabled`, `unconfigured` or `error` to inspect synthetic states. The default guest
state demonstrates email availability; it is not a statement about live service
configuration. Accounts are fixtures, sign-in is disabled, account mutation is
blocked in the prototype client and every server write method returns 405.
No real email is sent.

From the repository root:

```sh
python3 frontend/prototypes/calendar-email-reminder/build.py
python3 frontend/prototypes/calendar-email-reminder/serve.py
```

The server binds loopback only on 5198. Stop it with Ctrl+C (or terminate only its
recorded PID). Leave other previews running. The build uses existing Node 22 at
`.tools/node/bin` and `frontend/node_modules`; it copies the saved December 10
weekly-home release into `data/calendar-email-reminder-2026-12-10/frontend`.
Only copied accounts/calendar/listing-tools files and new CSS change. Date clicks
commit the closed calendar and remeasure both panels before calculating the jump. Main source, installed
local build and saved release source/build are hash-checked and preserved.

Saved public events are from the 16:49 PHT weekly-home release; the preview clock
starts there and advances normally. Artwork and learning fixtures reuse the
existing cached weekly-home assets. No backend, private database, collection or
network asset retrieval is needed. A small local-preview label identifies the
fixture context. Previous previews and live deployment are unchanged.

Verification:

```sh
.tools/node/bin/node frontend/prototypes/calendar-email-reminder/separate-check.mjs
```

Results: `data/calendar-email-reminder-2026-12-10/separate-final-checks.json`; captures:
`.impeccable/review/calendar-email-reminder/separate/`. The original nested version
and its evidence remain historical; `separate-review.md` records the current design. Real sign-in/delivery and physical
devices are outside this prototype. No deployment, Git commit or push.
