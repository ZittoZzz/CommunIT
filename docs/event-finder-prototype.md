# Clearer opening — adopted on main

November 28, 2026 · Asia/Manila

Open **http://127.0.0.1:5173/** with the normal local Vite/API setup in [RUN_LOCAL.md](../RUN_LOCAL.md). The user requested applying the approved prototype to live code on November 28, 2026. The former prototype HTML now aliases the main entry.

User feedback: the first viewport did not clearly communicate that CommunIT is an event listing site. The user selected **“Find tech events. Meet your community.”** for this prototype.

The prototype gives the finding task the strongest cobalt type, follows it with the smaller community message, and explicitly states **“Across the Philippines and online.”** Supporting copy names meetups, workshops and competitions. **“Scroll to browse events”** makes the next step clear while retaining native scrolling. The existing real-event artwork showcase, identity, background planes and shared directory remain.

The opening now lives in `frontend/src/intro-board.tsx` and `.css`. The existing SourceSharingBoard composition retains Sources & method, event reading and the shared directory. Duplicate prototype TSX/CSS/bootstrap files were removed. The normal production frontend build includes the approved wording and hierarchy; no extra API or collection path was introduced.

Canonical DESIGN.md, its sidecar and the [intro surface brief](../.impeccable/surfaces/frontend-src-intro-board-tsx.md) describe the adopted design. Historical prototype captures remain under ignored `data/event-finder-prototype/`; new adoption evidence lives in `data/event-finder-adoption/` and `.impeccable/review/event-finder-adoption/`.

## Main-app adoption verification

On November 28, 2026, the normal TypeScript/Vite build into `frontend/dist` passed. The running isolated Flask app on 5002 serves those new assets. The intro, showcase and source-page suite passed 20 checks initially; its sole failure was an old headline selector in the reduced-motion check. Updating that selector and rerunning the affected check passed, giving 21 passing checks across the two runs.

Additional main-page checks passed at 1440/1350/1024/390/320px, with native scrolling, filters, event reading, Escape/Back focus and scroll restoration, forced colors and 200% zoom. Populated 1350×605, 390×844 and 320×568 captures match the approved prototype. Independent review returned **ship**. Shared controller, showcase, source-page, API/config and saved-database protection hashes remain unchanged. Final auditing detected concurrent ExploreBoard source/CSS edits after the build and captures; these were preserved and are outside this adoption’s build/capture evidence. No server restart, collection, backend change, deployment or push occurred.

## Original prototype verification (before adoption)

New checks on November 28, 2026:

- TypeScript and default Vite production build passed; prototype entry, wording and CSS are absent from that build.
- All five existing main-intro Chromium checks passed.
- A separate Chromium check used the saved public API response at 1440, 1350, 1024, 390 and 320px. No horizontal overflow; the goal and scroll cue fit each first viewport. Native scrolling, filters/section selection, event reading, Escape/Back focus and scroll restoration, Back to intro, forced colors and 200% zoom passed. No page errors.
- Inspected populated 1350×605, 390×844 and 320×568 captures after saved artwork loaded. The short phone naturally scrolls to reveal the rest of the showcase.
- Protected canonical source/design/config hashes stayed unchanged; `git diff --check` passed. Independent finish review returned **ship as an unadopted prototype**, conditional on the now-passing interaction check.

The Impeccable first-viewport check ran before asynchronous board/artwork loading completed, so its initial captures are not the final populated evidence. Its click check also treats the intentionally plain scroll cue as a dead action; the cue is not a control, per the established design. Final populated captures use the installed Playwright screenshot command with a readiness selector. No screenshot harness was added. Browser checks cover Chromium/emulated widths; physical-device and screen-reader audio checks were not run. No backend suite was needed for these isolated frontend files.

The preceding results describe the separate prototype. New adoption verification is recorded in PROJECT_CONTEXT.md; it must not be inferred from these earlier checks. No external deployment or push was requested.
