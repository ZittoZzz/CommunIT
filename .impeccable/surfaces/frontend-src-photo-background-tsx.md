---
version: 1
slug: "frontend-src-photo-background-tsx"
primary_target: "frontend/src/photo-background.tsx"
related_targets: ["frontend/src/photo-background.css","frontend/prototypes/photo-background.html"]
---

# Main hero background-only prototype

Mode: Persuade. User request: another prototype, changing only the current hero background to the previously supplied photograph. Keep the existing main component and canonical design system.

## Direction contract

THESIS: Compare the existing hero against a photographic backdrop without redesigning its content.
OWN-WORLD: Canonical Manrope, mark and event-preview presentation. The user’s follow-up replaces the white wash with a dark green photographic scrim and warm-white hero type, matching their screenshot.
STORY: Visitors see the same invitation and real previews, then browse the same saved directory.
FIRST VIEWPORT: Exact main masthead, copy, preview and cue geometry. Existing opening and motion remain. Photo fills the decorative backdrop with CSS cropping; foreground colors adapt for legibility without changing geometry.
FORM: seed: none (pinned); “just change the current hero bg with the picture”.
FINISH: Background rendering, unchanged geometry/text and light/dark/forced-colors checks, with prototype-local documentation and inherited asset provenance.
