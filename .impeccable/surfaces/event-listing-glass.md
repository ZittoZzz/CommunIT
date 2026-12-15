---
version: 1
slug: event-listing-glass
primary_target: frontend/prototypes/event-listing-glass/listing-glass.css
related_targets: [frontend/prototypes/event-listing-glass/serve.py]
---

# 3D glass event listing

Final aligned design deployed December10,18:36 PHT. Production targets:
frontend/src/listing-card-glass.css and frontend/src/listing-card-palette.ts.
Runtime colors replace fixture rules. Evidence:
data/listing-glass-live-2026-12-10/review.md. Prototype5200 remains available.

Mode: Operate. Local refinement of the main chronological event listing. The user
supplied a Spline/TikTok screenshot with beveled/fluted glass and asked for a 3D
treatment that works with the existing tilt. TikTok video access is blocked;
the screenshot is the available reference, not evidence of the video's motion.

Direction chosen for the user: Apple Invites atmosphere plus DICE poster emphasis.
184px desktop posters sit evenly inside a continuous white glass face with colors
sampled from saved artwork.22px titles, distinct time/topic labels and a centered
arrow. Softer image shadows and12px poster depth replace the awkward overlap.
Phones now keep all text right of80px artwork, centered vertically beside the
complete text column. Untagged cards share the location row with the arrow,
omitting the empty topic row. Approved mobile refinement deployed20:36:54PHT;
evidence: data/mobile-listing-live-2026-12-10/review.md. Existing page
gray (#dfe1df), poster shadows and tilt remain. No ribbing, rear plate or bevel.
Keep existing font, factual content, event order, timeline, calendar and actions.
Retain the preceding luminous weekly cards and the frozen build's calendar state.

Motion thesis: the existing pointer tilt reveals the raised poster while the
smooth highlight changes with its existing tilt variable.
Continuity: retain original reveal, reset on exit/press/scroll, and exact Back.
Feedback: a single stationary hit region and existing keyboard focus.
Budget: CSS layers and static fixture palette rules only; no new pointer listener,
loop, downloaded asset, runtime canvas or dependency.
Quiet and coarse-pointer modes retain a static depth treatment. Reduced
transparency gets an opaque face; forced colors uses the existing system styling.

Local server5200, isolated copied build and public fixtures. Prior preview5199,
main/live and private stores stay untouched. `listing=before` omits the listing
overlay. Validate real pointer entry/exit, links including poster/padding hits,
responsive wrapping and quiet modes before handing over the prototype.
