# Hero poster hover · December 4, 2026

The user requested more discoverable mouse interaction in the existing hero,
with Framer and Mobbin references. They subsequently removed the hover instruction
text. The final hero has no hint or added copy.

The saved event artwork carries the interaction. On a fine mouse pointer, pictures
rest at .46 opacity with original colors; the existing ribbon follows the pointer
within 22px horizontally and 11px vertically. Hovering a poster suspends the ribbon
at its current phase. Its stationary outer box owns hit testing, while its child
picture lifts 8px, counter-rotates to upright, tilts up to 4 degrees, scales to 1.18
and reaches full opacity. Arrival is 280ms; return is 180ms. No new animation loop
or dependency was added.

The pictures remain decorative, with no false link cursor, actions or tab stops.
All facts and navigation remain available through the event list. Headline, exact
supporting copy, Browse focus behavior, hero dimensions and first-screen listing
glimpse are preserved. Original image ratios and source-image failure removal stay
in place. Touch, reduced-motion and forced-color views retain the prior quiet
presentation. Interruption, press, focus, leave, scroll, window resize/blur, hidden
tabs and preference changes clear the hover. Stored pause preferences still apply.

## References

- [Framer: Hover and Press Effects](https://www.framer.com/academy/lessons/framer-animations-hover-and-press-effects)
  informed the small set of visual properties, stable neighboring layout and clean
  return to rest.
- [Framer: light and hover effects](https://www.framer.com/academy/lessons/light-effects)
  informed short, bounded feedback and contrast preservation.
- [Framer section on Mobbin](https://mobbin.com/explore/sections/67ab623b-f0d7-40ad-871d-56c126fdee3e)
  is a public reference categorized as 3D and Motion. This informed the depth
  direction; its public page does not establish exact hover timing or behavior.
  No private Mobbin flow was accessed or claimed.

## Verification and scope

Production build and 31 relevant main browser checks passed, covering hero interaction,
logo opening, navbar and calendar/navigation. The final hint removal passed a fresh
production build and all six hero checks. Five older hero-motion checks also passed
(four in the initial run; the live preference-change case passed on isolated rerun).
Live desktop/tablet/phone checks cover 1440, 1280, 820, 390 and 320px widths, without
horizontal overflow or changed copy geometry. Art failure and single-artwork states,
keyboard Browse, touch input and live preference changes are covered.

Evidence lives in `data/hero-hover-2026-12-04/` and
`.impeccable/review/hero-hover/`. The Impeccable motion helper did not reliably trigger
fine-pointer hover in this environment. Replacement Playwright captures sample the
actual CSS transition at explicit times and include normal, reduced and exit states.
These verify composition and continuity, not production-device frame rate. Their
reports state the sampling limits. An independent motion reviewer returned **ship** for sampled visual continuity at
1440×900, with no material fixes. This verdict does not claim a frame-rate benchmark;
touch, keyboard, quiet-mode changes and resets are covered separately by browser
checks. Existing DESIGN sidecar drift was not repaired.

Local frontend only. No remote deployment, backend restart, collection, database,
owner data or installed service change. Installed `frontend/dist` was not overwritten.
