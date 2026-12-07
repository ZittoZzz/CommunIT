# Event Focus prototype

Open http://127.0.0.1:5173/prototypes/event-focus.html with the local preview running. This independent prototype was requested December 2, 2026: “modern and minimal” with events as the star. It is not adopted on the main app.

The compact masthead and introduction lead directly into a chronological event feed. Authentic posters, full titles and dates carry the visual emphasis. Filters start collapsed, with search, interest, attendance and Upcoming/Past available through the existing Filters control. Rows have no surrounding card shell. The phone layout places posters left of wrapping titles and facts. Light and dark appearances use neutral surfaces with the established cobalt action color.

Mode: Operate. Code-first simplification of the existing ExploreBoard, retaining Manrope, brand, data and interaction model. This is a distillation of the current design rather than a new brand world. There is no large hero, sidebar, logo opening, decorative showcase or comparison banner. Prototype identification and Current site are in the footer. No functionality, saved fact or evidence handling was removed; secondary browsing controls remain in their normal disclosure.

## Implementation

- Entry: `frontend/prototypes/event-focus.html`.
- Presentation: `frontend/src/event-focus.tsx` and `frontend/src/event-focus.css`.
- Reuses App, AppearanceBoard, SourceSharingBoard and ExploreBoard. No shared component or production entry edits.
- Existing selection, filters, cache/loading/Retry, native scrolling, reading, Sources, theme, sharing, corrections/contact, history, focus and Back restoration remain in the shared implementation.
- No new fonts or raster assets. Event covers remain uncropped in reserved slots.

## Local visual rules

| Token | Light | Dark |
| --- | --- | --- |
| Canvas | `#ffffff` | `#16181b` |
| Surface | `#f6f7f8` | `#22252a` |
| Ink | `#202328` | `#f0f1f3` |
| Muted | `#626771` | `#adb2bc` |
| Divider | `#e3e5e8` | `#34383f` |
| Action | `#2457d6` | `#9bb8ff` |
| Evidence tint | `#edf2ff` | `#252f44` |

The 1160px outer container has 32px desktop side padding; phones use 20px, or 16px at 360px and below. Desktop date lane is 100px. Posters are 176px desktop, 152px tablet, 96px phone and 76px on narrow phones. Event titles are 25px desktop / 19px phone, 750 weight, fully wrapping. Intro is 34px / 28px. Metadata and controls remain at least 12px. No new motion is added; the shared disclosure, search-response and reading feedback retain reduced-motion/forced-colors behavior. Canonical DESIGN.md and sidecar are unchanged.

## Verification

TypeScript/main build and the explicit prototype build pass. Four-width interaction checks (1440, 1024, 390 and 320px) cover correct poster/title columns, first event visibility, no horizontal overflow, collapsed filters and opening, interest selection, search empty/reset, section tabs, closing/reopening the tray, Sources/Back, light/dark, forced colors, event reading and Back scroll/focus restoration, with no runtime exceptions. Eight principal text color pairs exceed 4.5:1.

Final settled captures are `.impeccable/review/event-focus/light-*`, `board-*`, `dark-*`, `dark-board-*` and `detail-*`. The Impeccable `shot` and `first-viewport` command captures show transient loading because they inspect before this local API completes; the `viewport/` captures and its missing-selector failures are not used as final visual evidence. The interaction checks wait for actual event content, fonts and image decoding and verify visibility and the working event action. Scripts, build artifacts and reports: `data/event-focus/`.

Independent reviewer disposition: **ship**, scoped to the five supplied desktop/phone/dark/detail captures and source inspection. No material fixes. Runtime verification is from the parent agent's checks, not the reviewer. The initial phone-column problem found during implementation was fixed before this review.

Existing Vite 5173 → API 5002 and explicit isolated `data/amber-slate/preview.sqlite3` reverified. No collection, database write commands, backend edits, service/schedule changes, deployment, commit or push. Ordinary API reads retain existing maintenance behavior on the isolated copy.

Hook triage: both generated build HTML files include the pre-existing 13-vertex legacy selected-date underline from `frontend/src/styles.css:116`. Neither mounted presentation renders its `.event-card` selector. A rule-only, exact-file `organic-clip-path` exception was persisted through `impeccable hooks ignore-value` for these two generated artifacts; application-source checks remain enabled.
