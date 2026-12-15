---
version: 1
slug: "event-submissions"
primary_target: "frontend/src/event-submissions.tsx"
related_targets: ["frontend/src/event-submissions.css", "frontend/src/owner-submissions.tsx", "frontend/src/warm-discovery.tsx", "frontend/src/owner.tsx"]
---

# Event submissions

Mode: Operate. Local extension of the adopted CommunIT design.

## Direction contract

December 8 mobile refinement: at 600px and below, replace the solid right-aligned
action with a left-aligned Submit Event text link and arrow beneath the copy.
Keep a 44px tap target, keyboard focus, system-color fallback and the existing
submission route. Preserve the pale-blue invitation, figures, factual copy and
desktop button. Evidence: `data/mobile-submission-link-2026-12-08/`.

THESIS: After browsing the list, a visitor can suggest a missing event with three facts and understand it awaits review.
OWN-WORLD: Inherit paper, ink, Manrope, cobalt actions, eight-pixel control corners and visible focus. The listing invitation reuses the logo’s two figures and the latest reference’s flat pale-blue surface, in a compact horizontal strip that is noticeably shorter than event cards, with a small logo, two text lines and a right-aligned action. The i hops and t waves continuously while visible; reduced motion keeps the original static logo. The form stays restrained on opaque paper, against a fixed CommunIT cobalt-tinted blue-to-paper page gradient.
STORY: “Good events bring us together.”, “Know one we’re missing? Help the community find it.” and Submit Event open a separate reading page at /?view=submit-event. Name, Philippine start date/time and public link go to private owner review. Back, Escape and history restore the browsing context; drafts remain in memory. Owner filters pending/approved/rejected; confirmed approval publishes the event and saves its benchmark reference.
FIRST VIEWPORT: The compact invitation closes the event listing inside #results, after all date groups, keeping the event cards’ outer edges but a much shorter height. Its “Help us grow” timeline heading takes the place of a date, using the same 16px bold type, dot and dashed rail. Keep 20px from the final event to this heading, 8px before its card and 56px before Learning & certification. The dedicated page uses the familiar transparent masthead and “Back to events” control with no extra top gap, a 44px target and 12px before the content. Its content and footer align to the 1240px masthead and 40/24/16px gutters, then a strong left-aligned heading and restrained review guidance beside a paper form. On phones the introduction precedes the form, with fuller review guidance below. Queue rows remain unchanged.
FORM: seed: none (pinned). User asks for a separate page like event details with a serious mood. Use editorial hierarchy, generous separation and a bordered paper surface; no decorative illustration, badges or extra fields. Collect only the original three facts.
FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance

Static snapshots explain unavailability without API calls. No auto-fetching links; publication requires owner confirmation. Preserve input on errors; clear it only after confirmed acceptance. No secrets or submission contents in analytics or browser storage.

Final review, December 4, 2026: **ship**. Evidence: `.impeccable/review/event-submission-page/`; desktop, phone, compact, supplied screenshot width and forced-colors captures reviewed.

December 4 invitation refinement: friendly paper-white panel with the original logo’s two people, 28px desktop / 24px phone heading and magnetic Submit Event. The panel mirrors event-row shift/tilt; a stationary approach zone settles it before magnetic button movement. Preserve all form, navigation, draft and private-review behavior. Evidence: `.impeccable/review/community-invitation/` and `data/community-invitation-2026-12-04/`.

Final invitation review: **ship** for the paper-white surface, responsive layout and sampled motion. The independent reviewer found no material fixes; normal entry/exit and reduced-motion captures, fixed host geometry and four clickable action edges were checked. Build and 13 submission browser checks passed.

Latest user refinement: metallic blue now fills the whole invitation, with restrained silver highlights and a hairline edge; this supersedes the white invitation surface. Dark text retains at least 7.55:1 contrast across gradient stops. Desktop/390px/320px captures and forced colors checked; no geometry or motion changes. Evidence: `.impeccable/review/submission-metal-surface/`.

Latest placement refinement: the same card now marks the end of the listing, as the final direct child of #results outside date groups. It follows event-card insets (28px desktop, 20px phone), with no detached section margins or separate width calculation. Loading, error and empty states retain the invitation. Build and all 22 submission/calendar browser checks passed; 320/390/825/1100/1440px captures show exact event-card edge alignment, 20px/56px separation and no overflow or runtime errors. Visual review: ship. Evidence: `.impeccable/review/submission-list-end/`, `data/submission-list-end-2026-12-04/`.

Timeline label refinement: added “Help us grow” in the date-label position with the same dot/rail, kept outside the card's motion frame. Build and four invitation checks passed; desktop/390px/320px reviewed. Visual review: ship. Evidence: `.impeccable/review/submission-timeline-label/`, `data/submission-timeline-label-2026-12-04/`.

Latest row refinement: event-image slot sizes, 8px/10px padding, 24/16/12px image gaps and 20px/18px title typography now match the listings. The user restored small figures inside those reserved slots (56×70px desktop, 40×50px phones), centered without changing the text alignment. Submit Event sits below the supporting copy. The i hops and the t waves continuously while visible, with static reduced motion and paused hidden/offscreen loops. Build, four invitation checks and four-width layout review passed. Evidence: `.impeccable/review/submission-event-layout/` and `.impeccable/review/submission-figures/`.

Latest compact reference supersedes the event-sized layout and metallic fill: a pale-blue strip (#e7effa), subtle blue edge and brighter action, with small animated i/t at left, the original copy and a right-side action. The readability follow-up uses 16px/14px text and a 40px visible button inside a 60px hit area. Desktop is 76px tall; phones wrap naturally with the action below. The title/copy remain verbatim. Five-width and forced-colors review: ship. Evidence: `.impeccable/review/submission-compact/`, `data/submission-compact-2026-12-04/`.

December 5 page refinement: the shared 1240px alignment, zero extra gap before Back, 44px Back target, 12px content gap and fixed CommunIT blue-to-paper gradient replace the 1120px grey page. Navbar styling, paper form and all behaviors remain. Primary-agent rendered review: ship across six widths and accessibility/states; six form/navigation checks passed. Evidence: `.impeccable/review/submission-gradient/`, `data/submission-gradient-2026-12-05/`.

December 10 local intake change: every event submission requires CAPTCHA, including accounts. Remove the previous signed-in exemption sentence without replacement account-specific copy. Preserve contributor-credit guidance, visual hierarchy and draft/history behavior. Contact and correction messages use the same CAPTCHA component and shared attempt/alert limits; see contact-intake.md.
