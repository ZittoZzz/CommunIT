# Luminous weekly cards with glass event rows · prototype and deployed design

The approved `palette.css` styling shipped to https://communit-ph.tech at 18:46 PHT
on December 10, 2026. Only weekly CSS changed; this prototype’s calendar reminder,
clock and fixture behavior remain local. Evidence: `data/weekly-colors-live-2026-12-10/review.md`.

Open http://127.0.0.1:5199/?preview=cards.
Compare the original palette at http://127.0.0.1:5199/?preview=cards&palette=before.
The earlier flat palette remains at http://127.0.0.1:5199/?preview=cards&palette=flat.
The full homepage is available at http://127.0.0.1:5199/.

- New this week: soft mint/lime, a lilac corner and pale butter light; dark green text.
- Registration closing soon: warmer peach/coral and golden butter, with the same
  lilac highlight; dark brown text and rust deadline accents.
- Each event row has a translucent white glass surface, 12px background blur,
  a fine white edge and solid dark text. Only the backdrop is blurred.

`palette.css` is an isolated overlay on a copy of the saved calendar-reminder
frontend. It retains the existing gray background, paper-white glow, layout,
posters, slider controls, hover motion, event navigation and separate lilac calendar
reminder. Event rows gain 12px inner padding (10px phones) and 12px corners.
Forced colors uses the saved frontend's system-color treatment. Reduced transparency
and browsers without backdrop-filter get opaque light event panels.
The original comparison uses the same copied build with the overlay omitted.

Start from the repository root:

```sh
python3 frontend/prototypes/weekly-card-colors/serve.py
```

The server binds only `127.0.0.1:5199`. It serves the isolated 19-file build under
`data/weekly-card-colors-2026-12-10/build`, saved public events from the December 10
16:49 PHT release, and existing cached artwork. The preview clock starts at that
saved release and advances during the visit. The small preview label identifies
the snapshot. Accounts are synthetic; sign-in, account writes and email sending
remain disabled. No new build or network asset retrieval is required.

`?preview=cards` lands on the pair; omit it for the normal homepage position.
`?palette=before` restores the earlier blue/lilac palette; `?palette=flat` restores
the prior powder-blue/coral study. These options belong only to this local server.
Existing synthetic `preview_account` states are
also supported. The preview stays local; the approved palette is now deployed. No Git commit or push.

Current browser review: desktop 1365px, tablet 820px, phones 390px/320px and forced
colors. All five groups passed, including wrapping, keyboard focus, desktop
slider/detail/Back, reduced transparency and saved-fixture requests. Gradient
contrast is measured against rendered backgrounds with text hidden. Current
minimum is 6.13:1 across the four normal viewport sizes. Current
evidence and screenshots: `data/weekly-card-colors-2026-12-10/gradient-glass/`.
The parent directory retains the earlier flat-palette review.
