# 3D glass event listing · local prototype

The final aligned listing was published December10 at18:36 PHT to
https://communit-ph.tech/#events, with runtime poster colors. Release evidence:
`data/listing-glass-live-2026-12-10/review.md`. This local fixture preview remains
available and retains its earlier homepage/calendar prototype features.

Open http://127.0.0.1:5200/#events and move the mouse across a listing card.
Compare http://127.0.0.1:5200/?listing=before#events.

The main chronological listing combines the artwork emphasis of DICE with the
color atmosphere of Apple Invites. Desktop posters are184px, evenly inset within
one continuous glass face. Sampled poster colors wash beneath the white reading
area;22px titles, distinct time/topic treatments and a centered arrow provide
hierarchy. Phones place organizer/location beneath the poster and title.
The page gray (#dfe1df), soft visible poster shadows and existing tilt remain. There is
no ribbing, rear plate or bevel. Dark text stays above the material.

The23 saved public posters have static sampled palette rules at the end of
`listing-glass.css`; provenance is in `poster-glass/palettes.json` under the
evidence directory. Unmatched events use a blue fallback. This is a fixture
prototype, not a production runtime color sampler. No extra image request or
JavaScript observer is needed.

`listing-glass.css` works with the saved application's existing pointer tilt,
reveal, reset and navigation. The highlight follows the existing tilt variable;
there is no extra pointer handler, animation loop, library or canvas. The original
full-card link remains clickable over the poster and padding. Touch and reduced
motion retain a static depth treatment. Reduced transparency/unsupported blur
use opaque #f3f4f3, and forced colors uses the saved system styling.

The luminous weekly highlight cards are copied from preview5199. Calendar behavior
belongs to that frozen build; later changes to other prototypes are not merged.
Main source, live deployment and earlier previews are unchanged.

Start from the repository root:

```sh
python3 frontend/prototypes/event-listing-glass/serve.py
```

The server binds only `127.0.0.1:5200`, serves the isolated build in
`data/event-listing-glass-2026-12-10/build`, and uses saved public events and cached
artwork. It runs detached for this review; process details and output are in
`data/event-listing-glass-2026-12-10/server.json` and `server.log`. No build is needed
for this CSS overlay. Accounts are synthetic; real sign-in, writes and email are
disabled. The preview clock uses the saved December 10 release.

Latest refinement: `data/event-listing-glass-2026-12-10/alignment-polish/review.md`.
Earlier evidence: `data/event-listing-glass-2026-12-10/review.md`. Responsive, link/Back,
keyboard, search, quiet-mode and real pointer checks cover Chromium desktop,
tablet and phone layouts. Current text contrast is checked against the darkest
gradient stop. Physical-device motion and other browsers remain untested.
