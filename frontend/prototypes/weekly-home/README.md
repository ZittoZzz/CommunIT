# Weekly homepage · retained local prototype

The approved design is now live at https://communit-ph.tech. Production release
evidence: `data/weekly-home-live-2026-12-10/review.md`. This retained preview still
uses saved fixtures; it is not the live data feed.

Open [the prototype](http://127.0.0.1:5197/) or [the saved deployed opening](http://127.0.0.1:5197/?homepage=before).

The full hero is followed by two rounded weekly notices and then the
normal listing/calendar. New this week uses the existing pale-blue #e7eefc surface; Registration closing
soon uses lilac. Both use the listing's poster/copy layout: date or cutoff above
the title, visible eligibility, organizer and location. Closing entries also show
the actual event date below the title. The cutoff sits beside the poster,
inside the event link. Time and timezone stay together when wrapping. No added count, explanatory subtitle or Pause/Play control.
Numbered slider controls are centered below, outside each colored surface. Whole rows open details; Back restores the
same slide, focused link and scroll. The registration heading has no corner clock. One closing event has no pagination.

Native horizontal scroll snapping supports swiping. Seven-second untouched
advance remains; hover suspends it, while focus/touch/wheel/manual page selection
stops it for the current result set. No resume control is shown, as requested.
Hidden routes/documents, offscreen sliders and quiet modes do not auto advance.
Inactive slides are inert. Quiet-mode manual navigation is instant. The carousel
is a named group inside its section, avoiding duplicate region landmarks.

Posters top-align with the event copy. Complete rows center vertically within
the tallest-slide track, keeping pagination stationary without bottom-heavy
space on short entries. Phone metadata is13px; eligibility is650weight and
precedes the organizer. Full titles and factual precision remain intact.

Both cards get one 380ms hover shake of the child surface, bounded to 2px and
0.35 degrees. The wrapper stays stationary; press/focus cancels motion. Touch,
reduced motion and forced colors stay static. No looping shake or layout shift.

## Paper-white glow

Both notice surfaces now emit a soft #faf9f6 bloom matching the page's paper
background. Two diffuse shadows sit behind both opaque cards and share their existing shake and scroll;
they never track the cursor or cover the card contents. Phone spread is smaller.
Forced colors removes the decorative light; reduced motion leaves it static.

Inspiration: [Aceternity Spotlight Logo Cloud](https://ui.aceternity.com/blocks/logo-clouds/spotlight-logo-cloud)
for ambient falloff, and [Card Spotlight](https://ui.aceternity.com/components/card-spotlight)
for keeping illumination local to a card. No component code or dependency was imported.

## Hero and first-visit opening

The hero now reads “What’s on in Philippine tech.” Its subtext is “Meetups,
workshops and competitions across the Philippines.” The opening reveals “Find your next community” together beneath a compact,
stationary identity. Only “ity” changes to “IT”, with “commun” staying fixed.
The phrase fades as the logo and wordmark settle into the navbar. The normal
sequence takes about 2.3 seconds when assets are ready (1.8s phrase, 500ms handoff). Hero artwork
and the Browse events action remain.

The opening runs once per browser session, using the existing session marker.
[Replay the opening](http://127.0.0.1:5197/?intro=preview) or
[skip it for review](http://127.0.0.1:5197/?intro=skip).
Event and auxiliary deep links retain their opening exclusions. Quiet modes show
the complete phrase without typing or an added delay. Loading remains bounded to
five seconds plus the 500ms handoff; underlying content stays inert
until the overlay leaves.

## Data and deadline rules

This is a visibly dated snapshot, not a live event feed. Event records come from
`data/event-updates-live-2026-12-10/events-after.json`, saved at 12:52 PHT on
December 10. The preview clock starts at that snapshot time and advances normally
during the visit. Reload starts the same review scenario again. Learning program
fixtures come from the saved December 6 share-preview artifact.

New this week uses `first_seen` during Monday–Sunday in Asia/Manila. It means
newly listed on CommunIT, not newly announced. Missing, invalid and future
timestamps are excluded. Existing event eligibility and search filters apply.

Registration closing soon requires an explicit parseable cutoff within seven
days, an open/approval registration state, a safe deadline source URL and a quote
identifying a registration/RSVP cutoff. A verified event-page check must be no
more than 72 hours old relative to the preview clock. Required/expired reviews
and date conflicts exclude a record. The 72-hour threshold is a conservative
prototype policy, not a claim that availability is continuously verified.
Date-only cutoffs retain their precision. Event starts and submission deadlines
do not supply registration deadlines. Empty deadline sections disappear.

The real saved example is Career Growth 2026: Unwrap the Future, with an organizer
RSVP cutoff of December 13 at 9 AM PHT, a December 19 event date, and explicit PUP
student eligibility. The source disclosure retains the saved check timestamp.
No organizer page was rechecked for this prototype; the saved evidence supports
the review scenario. The 23 available original posters are cached locally, with
origin URLs and SHA-256 values in `data/weekly-home-2026-12-10/media.json`.

## Start and rebuild

From the repository root:

```sh
python3 frontend/prototypes/weekly-home/serve.py
```

To rebuild after a prototype source change:

```sh
python3 frontend/prototypes/weekly-home/build.py
```

The builder copies only the saved deployed source to the isolated
`data/weekly-home-2026-12-10/frontend` directory, applies guarded replacements and
adds `weekly-home.tsx` / `weekly-home.css`, plus isolated copies of `warm-hero.tsx`,
`brand-loading.tsx` and `brand-loading.css`. It uses the existing frontend
dependencies and Node 22 from `.tools/node/bin`. Main `frontend/src` and the
saved build are hashed before/after and remain unchanged.

`prepare.py` prepares saved public JSON and caches the exact organizer artwork
referenced in it; it reuses already cached files. It does not collect events.
Ordinary rebuild/start does not need network access.

The server binds loopback only and has no backend. Account sessions are synthetic,
Google sign-in is disabled and mutation methods return 405. No email is sent.
Analytics is disabled. Production, other previews, private stores and services
are untouched. No deployment, Git commit or push is part of this work.

## Verification

```sh
.tools/node/bin/node frontend/prototypes/weekly-home/slider-check.mjs
.tools/node/bin/node frontend/prototypes/weekly-home/opening-check.mjs
```

Browser results and build logs are under `data/weekly-home-2026-12-10/`.
Current finishing pass: 32 browser groups pass, with a stronger forced-color
text-wrapping check after correction. All28 measured slide rows top-align and
center within stable track heights. Evidence: `data/weekly-home-2026-12-10/polish-review.md`.
Screenshots: `.impeccable/review/weekly-home/polished-cards/`. Earlier four
normal/reduced hover groups remain documented in `blue-verification.json`;
this pass preserves the existing motion implementation.
The opening checks cover 12 focused browser groups: first/repeat
visits, four hero widths, normal/reduced/forced phone openings, deep event links,
section arrival, bounded slow data and a motion-preference change. See
`data/weekly-home-2026-12-10/short-opening-review.md` and
`.impeccable/review/weekly-home/short-opening/`. Earlier typing-opening evidence
is retained under `opening-review.md` and `new-opening/`.
Hover capture and sampled CSS animation frames: `.impeccable/review/weekly-home/blue-shake-motion/`.
Multi-deadline screenshots use test-only clones, never served as real listings.
The older `check.mjs` is historical; use `slider-check.mjs` for current checks.
`?review=still` makes existing offscreen card reveals fully opaque for full-page
review captures; it does not change layout, content or interactions. Normal
preview behavior is at `/`.

The prototype extends the incumbent DESIGN.md. Existing design-sidecar drift
reported by Impeccable is outside this prototype and was not repaired.
