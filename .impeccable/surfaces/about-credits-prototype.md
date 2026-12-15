---
version: 1
slug: about-credits-prototype
primary_target: frontend/prototypes/about.html
related_targets: [frontend/prototypes/about.css]
---

# About CommunIT prototype

Mode: Read. Local prototype requested December 9, 2026 after the user chose a
humble, low-key acknowledgment of their work and help from about four people.
The user clarified that they did the core planning, design and development;
their girlfriend helped with UI and logos, Fundr Studious gave feedback and
guidance, and a classmate did pre-launch QA. Personal public names are not yet
supplied; visible placeholders and a preview note identify them. The group's
spelling is retained exactly as supplied pending confirmation.
The existing discussion settles the simple purpose / people / thanks composition.
This extends the established reading-page language; no new visual world or concept
round is needed. Build path: code. No generated imagery or approved visual comp.

## Direction contract

THESIS: A readable note about the project and its people. Specific contributions
carry the credit. A separate Created by section identifies authorship; With help
from lists the three specific supporting contributions without inflated titles.

OWN-WORLD: Existing Manrope, CommunIT C/i/t SVG, #1e252b ink, #596269 muted text,
#2454d3 links, #dfe1df to #faf9f6 fixed page background. Keep the 56px masthead and
44px link targets. Ordinary text and divided rows are the core components.

STORY: Understand the purpose, read what the project hopes to make easier, see
the creator and contributors, and return to events or inspect Sources & method.
The prototype's navigation links explicitly lead to the live site; it contains
no listing data, account interactions or application API requests.

FIRST VIEWPORT: Shared masthead; Back to events; modest About CommunIT heading
and short introduction. The idea and creator credit follow with
clear reading rhythm. Labels sit beside prose on desktop and above it on phones.

FORM: Native links and anchor navigation, no custom history controller. Readable
content is visible immediately. Link hover and focus supply feedback; there is no
entrance animation. Reduced-motion and forced-colors views remain fully usable.

FINISH: Inspect desktop, 820px, 390px and 320px, enlarged text, forced colors,
keyboard navigation and actual link destinations. Run the Impeccable detector and
independent finish review. Keep existing app source, production build inputs and
deployment untouched. Existing DESIGN.md remains the visual authority.

## Implementation and verification

Implemented in `frontend/prototypes/about.html` and `about.css`. Local preview:
`http://127.0.0.1:5174/prototypes/about.html`; navigation explicitly links to the
live website. Personal names and the introduction remain provisional; contribution
labels now reflect the user's descriptions. The initial 11 recorded browser
checks passed before the attribution refinement. The Node 22 normal
build passes and excludes the prototype. Evidence:
`data/about-prototype-2026-12-09/`; captures:
`.impeccable/review/about-credits-prototype/`.

Independent documentation handoff confirms this ordinary extension requires no
DESIGN.md or sidecar update. Pre-existing drift (DESIGN.md newer than
`.impeccable/design.json`) is reported only. The detector's five static
cramped-padding findings have rendered 34/28px section and 20/18px row padding;
the independent finish review confirms these are false positives. The stop-hook
follow-up records one `cramped-padding` exception scoped only to this prototype
HTML, with measured padding and reviewer evidence in the reason. Other detector
rules and files remain active. All artwork is the existing supplied SVG logo;
the existing self-hosted Manrope font and its OFL are reused.

The finish review requested the existing design system's reduced-transparency
masthead rule. It is now opaque paper in that mode; browser emulation confirms
the preference matches, its computed background is `rgb(250, 249, 246)`, and
there is no overflow. Capture: `reduced-transparency.png` in the review directory.

Independent final verdict: **ship the local prototype**. The reviewer inspected
all required captures, then scored the reduced-transparency finding resolved.
The documentation follow-up confirms this brief is complete. Publication and
main-app integration remain outside this prototype's scope.

## Attribution refinement

The user's clarification replaces equal contributor rows with a separate
Created by credit and three supporting acknowledgments. Personal public names
remain open. The user intends to use the project for their résumé; their eventual
credit should use the same preferred professional name as their résumé/portfolio.
No name, profile URL, or group spelling correction has been inferred.

Five focused checks pass: 1440/820/390/320px and doubled text at 320px, including
creator/helper content and overflow. Evidence: `attribution-verification.json` in
the same evidence directory. Captures: the review directory's `attribution/`
subdirectory. Independent review inspected desktop and both phone captures and
returned **ship the revised local prototype**, with no material findings.
