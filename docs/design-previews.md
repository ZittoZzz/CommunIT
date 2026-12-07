> **Archived November 28, 2026.** Minimal/Expressive/Compact comparison source and checks are preserved in the [dated archive](../archive/design-experiments/2026-11-28/README.md). Main Intro/Explore remains on 5173; old flags and query choices no longer activate comparisons. The narrative below is a historical record, not current startup guidance. See the [cleanup reminder](design-cleanup.md).

# Three design previews

November 26, 2026 · Asia/Manila. The user selected **Compact**, now implemented as the main design on [port 5173](http://127.0.0.1:5173) and recorded in the canonical [design system](../DESIGN.md). Minimal and Expressive remain comparison proposals on port 5174.

The user requested three directions after reviewing the first redesign, then explicitly requested another port. The comparison runs on 5174 using the same saved-event API as the main Compact app on 5173. [Startup and shutdown](../RUN_LOCAL.md#archived-design-alternatives) are documented separately.

| Preview | Main change | Open |
| --- | --- | --- |
| Minimal | Open rows, quiet white surfaces, finer typography and flat outlined topic geometry. | [Minimal](http://127.0.0.1:5174/?design=minimal) |
| Expressive | Larger titles and covers, fuller topic sculptures and a cobalt weekly summary. | [Expressive](http://127.0.0.1:5174/?design=expressive) |
| Compact | Shorter rows, smaller reserved covers, aligned separators and a shorter detail lead. | [Compact](http://127.0.0.1:5174/?design=compact) |

All three retain CommunIT, the 60/40 desktop structure, dates before titles, supported event facts, existing filters, native scrolling, the sticky notice, reduced motion and phone Back behavior. The user-facing comparison bar is development-only. It changes a scoped visual attribute on one mounted board, without cloning markup or remounting the app. URL changes use browser history, and direct links select the same design on reload. A missing or invalid design defaults to Minimal on the opt-in server. Normal development and production ignore the design query.

Thumbnail artwork stays static beneath the full-row selection target. Fine-pointer hover animates only the large detail cover; reduced motion disables that interaction. The preview review corrected a small-cover caption overlap in Minimal and removed the inherited row-wide hover trigger within comparison styles. Canonical styles on 5173 were not changed.

Implementation: `frontend/src/main.tsx` conditionally imports `design-previews.tsx` and `design-previews.css` only with development mode and `VITE_DESIGN_PREVIEWS=1`. Compact now comes directly from the canonical `styles.css`, without a preview attribute or duplicated override block. The other proposals retain their prior gallery base in development-only styles. No new runtime dependencies, backend changes, discovery, database writes or production deployment.

Verification artifacts are under ignored `data/design-previews/`: production build, six focused switching/navigation browser tests, saved-API captures and checks at 1440, 1024, 390 and 320px for every direction. Captures include both phone detail sizes. The browser checks cover overflow, complete default filter labels, touch chips, reduced motion, Back focus and the absence of comparison UI on port 5173. Production output is inspected to ensure comparison markup/styles are excluded. These checks use Chromium; physical devices, screen-reader audio and other engines are outside this preview verification.

The comparison-round Impeccable verdict was **ship — ready for user comparison**. Its one pointer-scope finding was resolved and checked in all three variants. After the user selected Compact, a separate adoption review confirmed pixel-identical renders between the selected preview and the main app at 1440, 1024, 390 and 320px, including both phone detail captures. That review's verdict was **ship**. Adoption evidence is under ignored `data/compact-adoption/`; DESIGN.md and its sidecar now describe Compact.
