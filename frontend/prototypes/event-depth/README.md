# Event poster depth, lilac invitation and recommendations

The approved design shipped to https://communit-ph.tech on December 10, 2026
at 19:10 PHT. Release evidence: `data/event-depth-live-2026-12-10/review.md`.
This local fixture preview remains available, including its synthetic accounts
and saved clock; those preview-only behaviors were excluded from production.

Open http://127.0.0.1:5201/?event=1f9e70098f7151f4bc2c5252&preview_account=pending

Move the pointer across the poster. Scroll below About to see the lilac glass
notice and the new recommendation cards. The saved Digital Frontiers event has
no poster, so it retains the existing painting. To try real event artwork:
http://127.0.0.1:5201/?event=64271d19bd21d4ea0ad81412&preview_account=guest

Add `&depth=before` to compare the latest deployed design. Synthetic account
states: `pending` (default), `guest`, `subscribed`, `unsubscribed`, `unavailable`,
`disabled`, `unconfigured`, `error`. State persists in a local preview cookie.
No account changes, Google sign-in, backend or mail sending is available.

The page uses saved public events/artwork, with the clock starting at December 10,
2026, 16:49 PHT. A small label identifies the preview. It binds only to loopback.

```sh
python3 frontend/prototypes/event-depth/build.py
python3 frontend/prototypes/event-depth/serve.py
```

The isolated frontend is under `data/event-depth-2026-12-10/frontend`, copied
from the saved latest weekly-colors release. `runtime.patch` records the three
integration-file changes against that source; `poster-depth.tsx` and `depth.css`
are copied into it by the build script. To recreate the isolated source, copy
`data/weekly-colors-live-2026-12-10/candidate/frontend` without node_modules into
that directory, apply `runtime.patch` with `patch -p1` there, and run the build.
The existing repository Node 22 and node_modules are reused. No dependencies added.

The stationary poster wrapper holds the pointer area; only the inner face tilts.
Rotation is bounded to 8° vertically / 10° horizontally. Entry settles in 160ms,
return in 420ms. Scroll, blur, resize, cancellation and preference changes reset
it; no continuous loop. Touch, reduced motion and forced colors stay flat.
The lilac notice preserves existing subscription-aware copy/actions and uses
44% white glass, with opaque and system-color alternatives. Recommendations use
real artwork and exact existing links, with three columns on wide screens and
stacked rows on smaller screens. No fictional event metadata was added.

Build, 14 responsive/account/navigation groups, four artwork/reset checks and
rendered notice contrast checks pass. Independent motion review: ship for the
local prototype; real-time frame pacing and physical devices remain unmeasured.
Evidence: `data/event-depth-2026-12-10/review.md`.
