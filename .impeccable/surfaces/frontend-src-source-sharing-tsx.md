---
version: 1
slug: "frontend-src-source-sharing-tsx"
primary_target: "frontend/src/source-sharing.tsx"
related_targets: ["frontend/src/source-sharing.css", "frontend/src/use-public-sources.ts", "frontend/src/main.tsx", "frontend/src/intro-board.tsx", "frontend/src/explore-board.tsx", "frontend/src/contact.tsx", "frontend/src/contact.css", "frontend/src/appearance.tsx", "frontend/src/appearance.css"]
---

# Sources & method

Mode: Read. Extend CommunIT's established design with an intro-masthead entry to a separate reading view. The user confirmed that sharing means showing where events come from, without visitor source submissions, approved the composition and reusable source list, then requested adoption into the main files. The canonical main app now uses this wrapper around IntroBoard, with **Sources & method** at `/?view=sources`. Source credits come from explicit public metadata on admitted source records. Preserve the existing intro, directory, event reading and shared controller.

## Direction contract

THESIS: Explain where an event comes from in two depths: a quiet masthead link, then a readable source and method page.

OWN-WORLD: Existing Manrope, navy ink, cobalt links, cool-white canvas and pale-blue evidence surface. Flat source rows with generous line spacing; no logos implying partnerships.

STORY: Follow Sources & method beside Philippine Time; inspect selected real public calendars, understand how facts and uncertainty are handled, then return to the same opening link and browsing position.

FIRST VIEWPORT: Compact CommunIT masthead and Back to the board, 48px page title with a concise description, a blue organizer-page note, then section links and the first source rows. Phones use one column and 32px title (30px below 360px). Primary actions are the real source links. Omit prototype badges and local-preview wording from the adopted page.

FORM: Ordinary local extension of the established directory and reading pattern; no concept roll was required for this extension. Preserve the reading page and quiet masthead entry. The user removed the board-footer invitation on November 29, 2026. The masthead link uses underlined 12px cobalt text and a 44px target before Philippine Time, stacking above the timezone beneath the brand/control row on phones. Source rows, a separate discovery-platform group, method prose and coverage limits. Native navigation and focus/scroll return are the signature interaction; hover uses a short background transition, with reduced-motion support.

ADOPTION: `main.tsx` supplies `AppearanceBoard` to the existing App controller, and that wrapper supplies `SourceSharingBoard` with the shared appearance control. The wrapper keeps IntroBoard mounted while source reading is visible and supplies its masthead navigation. The former `/prototypes/sources.html` entry is a thin alias to the same main entry, not a second implementation. Production builds include the canonical source page. Use `frontend/src/source-sharing.tsx` and `.css` for future refinements.

FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance

## Content boundary

Use `public_listing` on admitted source records, resolved through the selected profile and projected by `/api/public-sources` into only name, context, public URL and destination label. Categories separate community credit from discovery platforms. Missing/null, disabled, excluded and restricted records stay out. No frontend array or source-configuration import. Label the selection rather than implying completeness; no API/ICS endpoints, candidate inventories, collector traces, scores or access-health statuses.

Opening/reopening or Refresh sources reads current configuration without a collection, database read or frontend rebuild. This is not live push while the page is idle. Keep method and limits readable during initial loading, errors and empty responses. Failed refreshes retain the last successful list with explicit feedback; Retry/Refresh retains keyboard focus and blocks repeated loading activation. Cancel inactive requests. Hide empty groups and their section links. Back, Escape and browser history restore the board's filters, opening link's focus and original scroll, including zero; direct visits and full source-page reloads fall back to the masthead link at the top of the board. Keep section jumps within the current history entry. The source-page composition introduces no raster assets. Canonical DESIGN.md and sidecar record the current composition, including the separately adopted night palette supplied by AppearanceBoard.

Optional **Contact us** appears after **Coverage & limits** in the source page's section-link row and remains in its footer, sharing the board/detail footer's 13px cobalt underlined, 44px email link. It and **Report a correction** in event reading use the approved public project-default inbox, with an optional build-time `VITE_CONTACT_EMAIL` override. Correction drafts include the saved event title, same-site event permalink and freeform supporting details. An explicitly blank/invalid override hides the UI; no destination, automatic send or event removal is invented. Preserve visible focus and forced-colors support. RUN_LOCAL records the approved public inbox, override and Vite restart/build steps.

The shared appearance control remains in the source-page masthead. Its navy palette and smooth reveal use `appearance.tsx`/`.css`; source data, loading/retry behavior and navigation do not change when the theme changes. See the appearance brief for control, storage, motion and accessibility rules.
