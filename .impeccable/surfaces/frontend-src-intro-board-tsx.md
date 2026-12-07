---
version: 1
slug: "frontend-src-intro-board-tsx"
primary_target: "frontend/src/intro-board.tsx"
related_targets: ["frontend/src/intro-board.css", "frontend/src/hero-showcase.tsx", "frontend/src/explore-board.tsx", "frontend/src/explore-board.css", "frontend/src/App.tsx", "frontend/src/main.tsx", "frontend/src/source-sharing.tsx", "frontend/src/appearance.tsx", "frontend/src/appearance.css"]
---

# CommunIT — find events, meet your community

Mode: Operate. IntroBoard supplies the canonical opening and shared Explore directory on port 5173 and in production without an opt-in flag. `main.tsx` mounts AppearanceBoard, which supplies SourceSharingBoard; that wrapper preserves IntroBoard's mounted state and adds the Sources & method masthead link, retained footer invitation and reading page. The user adopted the intro on November 26, 2026 (Asia/Manila), then the clearer event-finding opening on November 28. The older comparison designs are archived; they are not alternate active presentations.

Confirmed priority: fast event discovery with expressive details. Keep the real saved-listing pipeline, CommunIT identity, supported facts, accessible controls, native scrolling and exact reading/Back restoration. The result count and Filters toggle remain at the start of the directory. Filters contains search, interest, attendance and four section tabs on one row from 1200px; narrower layouts wrap without overflow. Closing retains values. Escape dismisses an inner dropdown before the tray.

The FDE Dojo Academy reference informed the earlier opening; bounded observations and approved predecessor captures remain in data/intro-preview/ and docs/intro-preview/README.md. They are not REA Evidence. Later user direction replaced its concentric field with static offset color planes and made event finding explicit. Keep self-hosted Manrope, local branding and existing event artwork. Earlier Framer, Three.js, Skiper UI and React Bits references continue to inform the underlying directory craft.

## Direction contract

THESIS: Make the event-finding task unmistakable, give community as the reason to participate, then invite native scrolling into real listings.

OWN-WORLD: Off-white full-viewport invitation, large cobalt purpose, smaller navy community line and two oversized, offset mint/pale-blue planes echoing the two-note CommunIT mark. The background is static and cropped at viewport edges, with clear space behind the headline. Preserve the cool near-white directory and topic artwork. The user-adopted dark appearance uses the canonical night palette from appearance.css without changing the composition or original poster colors.

STORY: Read “Find tech events. Meet your community.” and “Across the Philippines and online.” Follow the plain “Scroll to browse events” cue into the directory. Open Filters, scan real listings, read a selected event and return to the same card and page position. The masthead link beside Philippine Time and retained board-footer invitation open the same Sources & method page; return restores that opening link and scroll, including zero, with a footer fallback after direct visits or reloads.

FIRST VIEWPORT: Normal-flow CommunIT/PHT masthead, left-aligned copy and decorative poster arc to its right. The top-right Sources link sits before Philippine Time, using underlined 12px/600 text matching the muted timezone color, cobalt hover/focus feedback and a 44px target; phones stack it above the timezone beneath the brand/control row. The CommunIT home link fits its visible logo and wordmark with a 44px minimum height; empty masthead space is not interactive. A quiet transparent 44px sun/moon control occupies the far right of the masthead. “Find tech events.” uses the large cobalt `.intro-purpose` role; “Meet your community.” uses the smaller navy `.intro-community` role. The `.intro-scope` line reads “Across the Philippines and online.” Description: “Browse meetups, workshops and competitions. Find something to learn, people to meet, and a reason to show up.” The plain cobalt 14px/600 cue is “Scroll to browse events”. Phones stack naturally; short or zoomed windows grow beyond the 100svh minimum. The directory begins below the introduction.

FORM: Keep the `.intro-hero` surface, its .86:1.14 desktop copy/artwork columns and the scoped hierarchy recorded in DESIGN.md. Two flat rectangular color planes, uneven in scale and cropped on different edges, sit behind the content with no motion or scroll listener. The cue and showcase captions are noninteractive. Preserve continuous 10.5-second poster passes, seamless wrap, static single-image/reduced-motion states, offscreen/hidden-tab pause and the repeatable directory entrance. Posters keep moving through the native palette reveal in their own live artwork group; captions recolor with the root. Theme changes do not pause or reset the showcase. Native scrolling, reading/Back restoration and focus remain intact. Forced colors hides the background decoration.

FINISH: Keep root DESIGN.md, .impeccable/design.json and this brief aligned with the adopted source. Preserve historical evidence and report only verification actually run. This adoption introduces no raster assets.


## Adoption evidence · November 28, 2026

The event-finding prototype was reviewed before adoption. Its settled 1350px, 390px and 320px captures are retained under `.impeccable/review/event-finder-prototype/`, alongside the historical record in `docs/event-finder-prototype.md`. These are prototype evidence, not fresh checks of the promoted main entry. PROJECT_CONTEXT.md records the verification actually run for adoption.

`/prototypes/event-finder.html` now aliases the main entry. The opening lives only in `frontend/src/intro-board.tsx`/`.css`; there is no separate prototype implementation or data path. SourceSharingBoard, the directory, saved evidence and showcase remain canonical.

The adopted appearance rules and motion live in `.impeccable/surfaces/frontend-src-appearance-tsx.md`. A fresh tab starts light, the canonical tab preference is `communit:theme`, and the dark-mode prototype URL aliases main. Appearance verification is recorded separately in PROJECT_CONTEXT.md.

The directory heading is “The event board.” with “Browse by date, or filter by interest and how you’d like to attend.” underneath. This identifies the browsing surface without repeating the hero’s invitation. Preserve the generous heading row (144px minimum desktop, 104px minimum at 760px and below, growing for wrapped copy), responsive 28–46px desktop / 26px phone title, muted supporting text and Back to intro aligned right. The visible H2 remains the controller’s fallback focus target.

The directory repeats its 650ms fade-and-rise (opacity .35 to 1, translateY 24px to 0, cubic-bezier(.16,1,.3,1)) whenever it enters from below after the visitor has scrolled back to the hero. Observe the stationary directory container and animate its inner content so motion cannot retrigger the observer. Rearm only when the directory is fully below the viewport; filters, list browsing and detail return do not replay it. Cancel the active entrance when leaving for the hero, opening a detail, hiding the tab or changing to reduced motion/forced colors. Quiet modes stay immediately visible.
