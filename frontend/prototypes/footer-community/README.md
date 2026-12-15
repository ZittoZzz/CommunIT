# CommunIT footer prototype

The approved footer with the requested lilac/mint email panel shipped to
https://communit-ph.tech on December10,2026 at19:48PHT. Release evidence:
`data/footer-community-live-2026-12-10/review.md`. This preview remains fixture-only.

Open http://127.0.0.1:5203/?preview=footer#footer

Comparison: http://127.0.0.1:5203/?preview=footer&footer=before

Event-page footer: http://127.0.0.1:5203/?event=64271d19bd21d4ea0ad81412#footer

The new footer uses a large existing C/i/t brand, pale lilac/warm gradient,
lilac/mint optional-email panel with white glass inset, outlined purple action, compact check date,
Contact, Privacy and copyright/PHT. The footer retains its own readable surface
on poster-coloured event pages. At 760px it stacks; enlarged text can reflow.
Existing account state gates, link handlers, exact Back, timestamps and privacy
visibility remain. The baseline comparison uses the saved pre-footer event-depth build.

References inspected December 10, 2026:
- https://luma.com/ — one clear closing invitation above utility navigation.
- https://www.coterie.com/ — stronger wordmark scale and distinct newsletter area.

Research screenshots stay in `data/footer-community-2026-12-10/references/`;
they are not application assets. No new imagery or dependencies. Existing SVG
is reused exactly.

## Local fixture preview

Saved December 10 public events and cached posters; synthetic account only.
`preview_account=guest` is default. Other values: `pending`, `subscribed`,
`unsubscribed`, `unavailable`, `disabled`, `unconfigured`, `error`.
Choice persists in a preview cookie. All writes and Google sign-in are blocked;
analytics, email, backend and collection are inactive. Contact navigation works,
but the prototype does not submit messages. The clock starts at the saved
December 10, 2026 16:49 PHT value. A label identifies the preview.

From repository root, existing checkout dependencies and Node 22 are reused:

```sh
# First setup only, or deliberately reconstruct the isolated source:
python3 frontend/prototypes/footer-community/setup.py
python3 frontend/prototypes/footer-community/build.py
python3 frontend/prototypes/footer-community/serve.py
```

`setup.py` copies the last saved event-depth release into
`data/footer-community-2026-12-10/frontend`, applies the footer JSX and existing
local account guards, and writes the fixture server. `build.py` overlays
`footer.css` and builds only into this task's `build/`. The server binds 127.0.0.1
port5203. It leaves main source/dist, earlier previews and production untouched.
If 5203 is already running, reuse it; builds are read from disk on request.

Validation/evidence: `data/footer-community-2026-12-10/review.md`.
The approved footer is documented in DESIGN.md; synthetic preview behavior remains local.
