# CommunIT logo opening

Updated November 29, 2026, Asia/Manila. The user rejected the map loading/welcome treatments and requested a logo animation related to CommunIT's goals.

The existing mark supplies the animation: two separate notes arrive from opposite directions and settle onto their shared board, suggesting people and opportunities finding a common place. The note details and CommunIT name resolve, followed by the existing hero. The final SVG shapes, positions and fills match `frontend/public/communit.svg`; the logo has not been redesigned.

The sequence lasts **2200ms of visible-tab time**, followed by an **800ms** logo-to-masthead handoff. A quiet **Skip intro** action starts the handoff early. There is no map, onboarding headline, main Continue button, duplicate masthead or footer. This is a brand opening, independent of request timing; actual loading/error/Retry remain in the directory.

Completion writes `communit:welcome:v2 = seen` in sessionStorage. The new version lets sessions that saw the rejected map see its replacement. Reloads after completion skip the animation; direct event/source routes bypass it. Storage denial still permits completion in the mounted app. Hidden tabs pause the sequence and artwork. Reduced motion/forced colors show the finished mark and use an immediate handoff. Skip moves focus to the hero heading; focused brand links transfer to the hero brand on automatic completion. Saved light/dark appearance is inherited; the normal appearance control remains in the hero.

The archived map hero remains untouched. The now-unused active map geometry was moved to ignored `data/logo-opening/rejected-map/ph-land.ts`, alongside the rejected opening component/CSS. Earlier evidence in `data/ph-opening/` and `data/ph-onboarding/` is historical. No new raster, library, request or backend path.

References remain the user's Framer, Three.js, Skiper UI and React Bits craft references, consulted in the original task. This revision uses the supplied code-native brand geometry and existing palette/type tokens. DESIGN.md/full-guide/sidecar remain intact; the current contract is `.impeccable/surfaces/frontend-src-first-open-screen-tsx.md`.

Current captures and checks: ignored `data/logo-opening/`, including desktop/phone/320px/short/dark/reduced states, assembly and exit frames, and layout measurements. Frame capture extends only the auto-completion timer to sample CSS phases deterministically; tests exercise real timing. Samples do not establish device FPS or real-event poster continuity.

The hero and directory now mount behind the opening in their final layout, hidden and inert until handoff. Its existing image loader prepares the showcase from the same public board; poster movement pauses while concealed. The assembled mark and wordmark travel to the measured masthead bounds over 800ms while the background and hero reveal underneath. The stage waits until the logo is clearing the phone headline. The masthead takes over at the matching final geometry; no hero remount or second entrance occurs. Resize, wheel or touch during the handoff settles the page immediately. No scrolling ancestor is transformed.

Current handoff evidence supersedes the crossfade captures: `data/logo-handoff/`. Controlled frames freeze completion timers and seek the actual WAAPI animations; real timing is covered separately by browser checks. Skill normal/reduced captures are also retained. The normal measuring tool scrubs logo geometry differently from the custom frame sequence, so its geometric jump flags are not treated as either proof of a defect or proof of smoothness. Inspect both evidence sets and source; neither is a device FPS benchmark.
