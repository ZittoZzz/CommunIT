# Consistent mobile event listing

Approved refinement deployed to https://communit-ph.tech on December10,2026
at20:36:54PHT. Release evidence: `data/mobile-listing-live-2026-12-10/review.md`.
This local preview remains fixture-only.

Preview: http://127.0.0.1:5204/#events
Before: http://127.0.0.1:5204/?layout=before#events

At widths through760px, cards use80px square posters with every text field in one
column on the right: time/title, organizer, location and topic. Titles are17px;
padding and column gap12px. The32px decorative arrow occupies the bottom-right;
the entire card remains its existing large link target. Heights follow content.
Posters center vertically beside all text. Untagged events put the arrow beside
location, removing the unused topic row.
This replaces the rejected full-width metadata rows. Desktop, glass/palette/tilt,
calendar behavior and navigation are preserved.

Runtime changes: `frontend/src/explore-board.tsx` and `listing-card-glass.css`.
The preview serves the current main build with saved public events/posters and
synthetic accounts. Writes/sign-in/mail are rejected. No backend is required.
It needs the existing saved footer release and weekly-home media in `data/`.

From the repository root, using Node 22+:

```sh
npm --prefix frontend run build -- --outDir ../data/mobile-listing-2026-12-10/build
python3 frontend/prototypes/mobile-listing/serve.py
```

Reuse port5204 if already running; builds are read on request. Its task-owned PID
is recorded in `data/mobile-listing-2026-12-10/server.json`; verify the command
before stopping only that process. Other previews remain untouched.

Current evidence: `data/mobile-listing-2026-12-10/centered/review.md`,
checks.json, interactions.json and captures/ in that directory. Prior pass evidence
remains in its parent directory. Chromium viewport/touch
emulation only; physical devices and Safari remain untested.
