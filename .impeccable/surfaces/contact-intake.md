---
version: 1
slug: contact-intake
primary_target: frontend/src/contact-page.tsx
related_targets: [frontend/src/contact.tsx, frontend/src/contact.css, frontend/src/event-submissions.tsx, frontend/src/submission-captcha.tsx, frontend/src/owner-messages.tsx]
---

# Contact and corrections

Mode: Operate. Ordinary extension of the existing submission-page design.

## Direction contract

THESIS: Let visitors send a message inside CommunIT, with a clear receipt and the correct event attached.

OWN-WORLD: Reuse the submission page’s Manrope, cobalt controls, paper form sheet, pale-blue backdrop, native inputs and focus treatment.

STORY: Open Contact us or Report a correction; inspect the attached event ID; write a message, optionally leave a reply address, complete CAPTCHA, and send. Return to the original reading position. Failed sends retain the draft. Messages remain private in the owner inbox.

FIRST VIEWPORT: Existing compact masthead and Back control, introduction left and form right on desktop; one column on phones. Form begins with message type and, for corrections, the event ID; optional identity follows the message. Send sits below the CAPTCHA.

FORM: Established submission-page pattern; seed: none (pinned). Preserve the existing CommunIT interface. No new visual system or imagery.

FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance

User copy constraint: remove the signed-in CAPTCHA exemption sentence; do not replace it with account-specific explanation.
