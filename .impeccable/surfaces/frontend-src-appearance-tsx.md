---
version: 1
slug: "frontend-src-appearance-tsx"
primary_target: "frontend/src/appearance.tsx"
related_targets: ["frontend/src/appearance.css","frontend/src/main.tsx","frontend/public/appearance-init.js"]
---

# CommunIT appearance

Mode: Operate and Read. The user adopted dark mode on main and requested a subtler top-right button and a smooth mode change. Keep the existing directory, data, artwork, layout and navigation. First visit stays light; the tab preference uses communit:theme. Prototype HTML becomes an alias.

## Direction contract

THESIS: Let a quiet appearance control change the reading environment while preserving the visitor's place.
OWN-WORLD: Existing Manrope/cobalt and navy dark palette. A muted 18px sun/moon within a transparent 44px target replaces the outlined text button.
STORY: Start light, switch from the intro or source-page masthead, and keep filters, focus, scroll and event context. Restored preferences paint without entrance animation.
FIRST VIEWPORT: Preserve the existing intro. Keep the control at the far right, with Source/PHT metadata beneath the brand/control row on phones and stacked in the same order as main.
FORM: seed: none (pinned), “apply it to main ... button more subtle ... smooth animation”. Code-led refinement of the approved prototype.
FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance

## Motion thesis

Focal moment: a 620ms circular reveal grows from the pressed appearance button to the farthest viewport corner, easing gently in and out. It reveals the complete new palette rather than interpolating readable text through low-contrast mid-colors. Continuity: DOM, page position and layout remain unchanged; posters keep moving through the palette reveal. Feedback: a small sun/moon fade/rotation, accessible action name, polite state announcement. Budget: one native viewport transition, no per-card animation or dependency; older browsers use a bounded color fade. Rapid toggles cancel superseded transitions and honor the last input. Reduced motion/forced colors/hidden tabs skip the effect.

## Canonical integration and evidence

`main.tsx` mounts AppearanceBoard, which preserves SourceSharingBoard and the mounted IntroBoard. The bootstrap runs before the app module in the main index and all three Vite aliases. `/prototypes/dark-mode.html` is only an alias; no separate prototype TSX/CSS remains. Dark generated artwork uses the night palette, while original posters keep their colors on light backing. Event reading inherits the selected appearance without a toolbar or toggle. Back to the board uses a 36px desktop / 20px phone inset with matching scroll margins.

During the native reveal, `.intro-artwork` uses the named `showcase-artwork` transition group above the root: its old snapshot is hidden and its live new view has no crossfade or geometry animation. Captions remain in the root palette reveal. No appearanceChanging state or pause prop is used; HeroShowcase keeps its existing reading/offscreen/hidden-tab pauses and reduced-motion static state. Glyph opacity uses 260ms ease and rotation/scale uses 380ms cubic-bezier(.16,1,.3,1); the reveal uses 620ms cubic-bezier(.4,0,.2,1), and the color fallback uses 420ms ease-in-out. Keep reduced motion, forced colors, hidden-tab behavior and immediate preference restoration.

Canonical token and motion records are in DESIGN.md, `.impeccable/design-full.md` and `.impeccable/design.json`. Continuity evidence is under ignored `data/showcase-theme-continuity/` and `.impeccable/review/showcase-theme-continuity/{dark,light,reduced}/`. The initial adoption’s build, 51 browser checks, production smoke and **ship** review are historical evidence for the version that deliberately paused posters; they do not validate the later continuity fix. See `.impeccable/review/appearance-adoption/fresh-review.md` for that original review and the newest PROJECT_CONTEXT checkpoint for current verification. No physical-device performance or all-browser verdict is implied. Historical prototype results are separately labeled in `docs/dark-mode-prototype.md`.
