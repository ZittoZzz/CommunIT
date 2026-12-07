# Amber & slate theme prototype

Open **http://127.0.0.1:5173/prototypes/amber-slate.html** on the existing Vite preview. This is a separate theme study requested December 2, 2026; it is not adopted by the main app or included as an entry in its normal production build.

The supplied cat photograph is treated as a color reference: warm cream fur, charcoal markings, slate upholstery and amber eyes. Values are visually derived and contrast-adjusted, not claimed as exact sampled pixels. This narrow color study retains the established composition, Manrope typography, event artwork, cobalt/white brand asset, content and shared behavior. The masthead has a Current site link; the directory footer identifies the prototype.

| Role | Light | Dark |
| --- | --- | --- |
| Intro paper | `#f3efe6` | `#182124` |
| Directory canvas | `#faf8f2` | `#1c2629` |
| Control/card surface | `#fffdf7` | `#263236` |
| Text | `#242c2e` | `#f0ece2` |
| Secondary text | `#545d5f` | `#b8c2c0` |
| Amber action/focus | `#754b19` | `#e1b46c` |
| Action foreground | `#fffaf0` | `#242c2e` |
| Slate plane | `#d3dbd7` | `#2c3d40` |
| Amber plane | `#e5cba1` | `#443b2e` |
| Geography ink/tint | `#48616a` / `#dfe7e5` | `#bad0d2` / `#2c3d40` |

`frontend/src/amber-slate.css` scopes overrides to the prototype HTML's `data-palette` attribute and excludes forced colors. The entry reuses App, AppearanceBoard and IntroBoard. Shared theme/session behavior, reduced motion, search, tabs, filters, source reading and event navigation remain in their existing implementations. No generated imagery, data rewrites, collection or backend code changes.

Verification: TypeScript/main build and separate prototype build; 1440, 1024, 390 and 320px interaction checks with Sources/Back, light/dark, forced colors, search/empty/reset, section tabs, event reading and Back focus/scroll restoration; no horizontal overflow or page errors. Eighteen palette foreground/background pairs pass 4.5:1, including small text on both intro planes and date/action labels. Evidence: `data/amber-slate/` and `.impeccable/review/amber-slate/`.

The previously running API was absent. The preview API on 5002 now serves a newly created isolated copy at `data/amber-slate/preview.sqlite3`, copied read-only from `data/local-run-2026-12-02/preview.sqlite3`. Existing Vite 5173 points at 5002. Startup and listing reads retain ordinary maintenance semantics on this new copy only. Main database, scheduled collection, installed services and deployment were not changed. Root DESIGN.md and canonical design metadata remain authoritative for the main app.
