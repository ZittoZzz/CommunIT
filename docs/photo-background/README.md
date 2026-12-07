# Current hero with photo background

Local prototype: http://127.0.0.1:5173/prototypes/photo-background.html

This comparison uses the main App/AppearanceBoard without changing its content or layout. The supplied streetscape replaces the decorative background planes. At the user’s follow-up request, the white wash is removed: a dark green photographic scrim and warm-white hero text now match the supplied reference. The same photo treatment applies in both appearances; the directory still follows the selected theme. Existing opening, event previews, scrolling, directory and reading behavior remain inherited. Forced colors retains the main app's hidden decorative background.

The image is reused from `frontend/public/prototypes/city-hero/city.png`, with its embedded user-supplied provenance. No new or edited raster is introduced. Prototype-local roles: warm-white `#fffdf5` text, deep-green `#1c3228` fallback, dark-green directional scrim, bright-blue `#9bb8ff` keyboard focus. Root DESIGN.md and sidecar remain unchanged; main entry and earlier prototypes are untouched.

Evidence: `data/photo-background/` and `.impeccable/review/photo-background/`. Browser verification compares the prototype's masthead, copy, preview and cue geometry/text directly with the main page, then checks light/dark and forced colors. Captures wait for the saved preview artwork and fonts; the opening is bypassed only in the verification browser's session storage.

Verification passed: TypeScript and explicit prototype build; exact main/prototype geometry and text at 1440/390px; no overflow or runtime errors; forced-colors background suppression. Four settled light/dark captures were visually inspected. No independent review is claimed for this background-only comparison.

December 3 update: removed the white overlay at the user’s request and matched their dark photographic reference with warm-white foregrounds. Updated desktop/phone geometry comparisons, forced-colors check and build pass. Recheck uses the previously captured saved API response only in the verification browser after the live poster-readiness wait timed out. Updated light/dark captures were inspected.
