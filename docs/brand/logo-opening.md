# CommunIT logo opening

The current opening is scoped to the main first entrance, once per tab session. It preserves the supplied C/i/t geometry and existing warm-to-paper canvas. The SVG geometry is mirrored in `frontend/src/brand-loading.tsx` so its three parts can animate separately; keep it aligned with `frontend/public/brand/communit-cit.svg` when the logo changes.

References inspected: [Framer](https://www.framer.com/) and [Mobbin](https://mobbin.com/). The direction takes their strong focal hierarchy and generous space as references, then uses CommunIT’s own logo assembly and a measured move into its header. It does not copy either product’s loading implementation.

Sequence: C stroke 850ms; junior/senior arrival 620ms, delayed 170/290ms; masked wordmark 650ms, delayed 350ms. At data/font/visible-hero-artwork readiness after 2200ms, or at 5000ms regardless of network, the complete mark and name travel to the real header bounds over 600ms. No skip control or simulated percentage. Reduced motion/forced colors are static; resizing during travel ends it immediately. Header visibility, page scrolling and inert state are restored on cleanup.

Evidence: `.impeccable/review/brand-opening-v2/`. The controlled animation captures document visual states, not frame-rate performance. Real browser checks cover sessions, automatic completion, keyboard access, delayed requests, direct links, reduced motion and header alignment/resizing at 1440 and 320px.


## Startup contention optimization · December 5, 2026

The user selected preserving the draw while reducing competing startup work. The
fixed opening layer contains layout and paint. The main board's below-fold list,
calendar and course JSX mounts after `brand-name-arrive` finishes (1000ms total),
during the existing opaque hold. Event/course data fetching and hero artwork
loading still begin immediately in the mounted parents and hero. No new timer,
network wait, animation duration, skip control or session-key change was added.
Reduced motion and forced colors never defer this content. Live quiet-preference
changes, the bounded handoff and inactive opening also release it if the animation
completion event is unavailable. Direct reading links still bypass the opening.

The stable entrance context is memoized. Card reveal height comes from the first
positive IntersectionObserver entry rather than a synchronous layout read after
each opacity write. If necessary the observer reconnects once with the measured
threshold; it evaluates the same entry immediately. Preserve the smaller of 20%
or 80px, 48px bottom margin, once-per-item reveal, focus/pointer reveal and cleanup
guard for queued callbacks.

Paired static-build comparisons used the same saved public JSON and original poster
bytes, four fresh contexts per variant at each of 1440px and 390px in alternating
A/B and B/A order. Median desktop long-task overlap with the first 1000ms of the
draw fell 371→85ms (77%); forced-layout time reported in overlapping long animation
frames fell 138→23ms (83%). Mobile forced-layout time fell 80→18ms (78%). Content
work moves into the stationary-logo hold; total opening remains about 2.9 seconds.
These are Chromium SwiftShader measurements, not physical-device smoothness proof.
Substantial and variable frame gaps remain. Do not claim the stutter is resolved.

Evidence and reproduction scripts: `data/loading-screen-optimization-2026-12-05/`.
Normal/static builds and browser checks cover assembly release, immediate requests,
card thresholds, slow assets, bounded completion, keyboard, direct links, section
history and the navbar handoff. The scoped review is
`.impeccable/review/loading-screen-optimization/review.md`. This change is local
only: the user explicitly asked not to update Vercel.
