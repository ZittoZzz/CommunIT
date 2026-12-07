# City photo hero prototype · December 2, 2026

Open **http://127.0.0.1:5173/prototypes/city-hero.html** with the existing Vite preview. This is a separate, unadopted hero comparison requested with a streetscape photograph and Luma's Manila hero screenshot. The normal main entry and earlier prototypes are unchanged.

## Composition and implementation

`frontend/src/city-hero.tsx` supplies a custom opening to the existing IntroBoard and mounts the normal App/AppearanceBoard. The exact user-supplied image fills the scene, with a blurred duplicate and dark photographic scrim behind the copy. A sharp tower remains on the right at desktop sizes. Phones retain the tower above the lower copy. Image framing excludes the attached screenshot's carousel arrows, border and pagination through CSS cropping; no pixels were generated or retouched.

The full-screen hero retains the existing headline, description, CommunIT mark, Sources, appearance control, Philippine Time label and noninteractive scroll invitation. The existing directory, filters, saved data, loading/error handling, event reading and return behavior remain shared. The prototype bypasses the logo opening to expose its requested hero immediately. The photo is static in both appearances; forced colors removes it. The scroll invitation uses the existing 48px hide/return rule and quiet-mode behavior. No subscription form or new product capability is introduced.

## Local design map

Canonical DESIGN.md, `.impeccable/design-full.md` and `.impeccable/design.json` remain authoritative for the shared app and are not rewritten. This experiment inherits Manrope, the existing SVG brand and directory tokens. Hero-only roles: foreground `#fffdf5`, photographic fallback `#283b30`, mobile ground `#172e26`, keyboard focus `#9bb8ff`. Desktop type is capped at 64px for purpose and 44px for community; phone text scales to 32px/27px at 320px. Header/footer share the existing 1440px maximum and responsive gutters. Desktop content is 1120px maximum; body copy is 390px maximum. Blur is static 28px and bounded to the clipped decorative background. The development direction contract lives in `.impeccable/surfaces/frontend-src-city-hero-tsx.md`.

## Assets

`frontend/public/prototypes/city-hero/city.png` is the first image attached to this request, extracted losslessly from this conversation. Its origin is embedded in PNG metadata. The Luma screenshot is retained only as development reference at `.impeccable/reference/city-hero/luma-reference.png`. No photographer credit or publication license was supplied; this task creates a local prototype only. The supplied 575×553 source visibly limits sharpness on large displays.

## Verification

- TypeScript/main build passed; separate Vite prototype-entry build passed.
- Impeccable first-viewport checks passed at 1440×900 and 390×844; final hero-only captures also include 320×844.
- Four-width interaction checks passed at 1440, 1024, 390 and 320px: image loading, masthead transparency, Sources/Back, appearance, forced colors, search empty/reset, section tabs, event reading, Back focus/scroll, no horizontal overflow or page exceptions.
- New CSS/TSX detector returned no findings; design hooks are clear.
- Independent review disposition: **ship** after both material fixes were scored resolved: phone masthead contrast (reviewed samples approximately 7.6–8.0:1) and restored scroll-cue behavior. The verdict pass covers those two fixes.
- Cue checks pass in normal, reduced-motion and forced-colors modes: hides after 48px, returns near the top, preserves layout space; 180ms fade/6px movement in normal mode, immediate in quiet modes.

Evidence: `.impeccable/review/city-hero/` and ignored `data/city-hero/`. Browser capture uses the existing Chromium executable through `IMPECCABLE_BROWSER`. Full-page first-viewport captures show the shared directory's initial loading state; hero-only captures and interaction checks are the evidence for this task.

Existing 5173 → 5002 was verified. API process explicitly selects `data/local-run-2026-12-02/preview.sqlite3`. No collection, backend edit, database write command, service change, deployment, commit or push was performed. Normal API reads may invoke existing maintenance.
