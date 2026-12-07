---
version: 1
slug: "frontend-src-first-open-screen-tsx"
primary_target: "frontend/src/first-open-screen.tsx"
related_targets: ["frontend/src/first-open-screen.css","frontend/src/use-welcome.ts","frontend/src/intro-board.tsx"]
---

# CommunIT logo opening

Mode: Operate. A first-load state inside the established IntroBoard, requested November 29, 2026. Inherits CommunIT tokens and its code-first preference. No concept tournament or identity replacement.

## Direction contract
THESIS: People and opportunities come together on one community board, expressed through the two notes of the existing CommunIT logo.
OWN-WORLD: Exact cobalt/white logo geometry and Manrope wordmark on the established off-white/navy canvas. No map, onboarding copy, new emblem or decorative scene.
STORY: Watch two separate notes settle onto their shared board; the CommunIT name appears, then the existing hero explains discovery and community.
FIRST VIEWPORT: Centered 112px logo and 32px wordmark with generous space. A quiet 44px Skip intro control at the upper right. No duplicate masthead/footer or primary Continue action.
FORM: seed: none (pinned) — “maybe just an animation for the logo that has semblance to our goals”. Notes arrive from opposite directions, board gathers behind them, note details resolve and wordmark appears. A single 2200ms sequence, followed by an 800ms logo-to-masthead handoff. Original mark is exact at rest. Respect reduced motion/forced colors, pause hidden tabs, preserve direct-link bypass and one-shot per-tab behavior using welcome:v2 so prior rejected-map sessions see the new version.
FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance

The user rejected both map versions. They remain historical evidence under data/ph-opening and data/ph-onboarding; rejected map source is preserved under data/logo-opening/rejected-map. No raster assets or new dependencies. Existing DESIGN.md/full-guide/sidecar tokens and canonical hero remain intact.

Finish review: independent logo motion reviewer returned **ship** for the current desktop/phone/320px/short/dark/reduced layouts and sampled assembly/handoff frames. No material UI fixes requested. Evidence is in ignored `data/logo-opening/`; deterministic samples are not playback FPS or real-poster continuity evidence. Existing design-system files are preserved because this extends their tokens and exact brand geometry.

## Logo-to-page continuity refinement

Requested after the user saw the page pop in. Focal moment: the assembled mark/name become the same masthead identity. Continuity: prepare the normal hero and artwork behind an inert opening, then transfer mark/name to measured final bounds as the hero reveals. Feedback: Skip begins the same transfer, preserving keyboard focus; scrolling or resizing settles it. Budget: one 800ms WAAPI sequence using small identity transforms, bounded opacity and overlay background color; no new library, request or scrolling-ancestor transform. Reduced motion and forced colors retain immediate handoff. Evidence: `data/logo-handoff/`; fresh independent motion verdict **ship** for the sampled desktop/phone/dark/reduced transfer and landing, with no material fixes. Final build and 24 distinct browser checks passed across staged runs. Existing DESIGN.md/token sidecars remain intact.
