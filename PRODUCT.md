# CommunIT

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

People finding Philippine community technology events, in person and online, plus selected international learning benefits usable remotely or locally. The confirmed priority for the November 26, 2026 redesign is **fast event discovery with expressive details**.

## Product Purpose

Help visitors find an event, understand its supported schedule and attendance facts, and reach the organizer's event page. Preserve uncertainty when source evidence is incomplete.

## Operating Context

An existing React/TypeScript directory backed by the public listings API. Visitors browse the compact Upcoming list, jump to a date through the calendar, and open an event for full reading. Events, Courses and Sources navigation leads to the corresponding sections. Main centers navbar search between the brand at left and existing navigation at right; below 1100px, search fills a second row beneath them. Its attached Filters button exposes Interest and Attendance, with a separate sticky calendar. Calendar dates reflect matching events; courses stay separate. Past links remain readable only while within the two-day retention rule. On phones, Back restores board position and focus.

Search updates matches after a 350ms typing pause, respecting composition, while the input responds immediately. Typing and facet changes do not request scrolling. Enter applies the draft and reveals results; Show results also closes Filters and focuses the events heading. Interest and Attendance apply immediately with the current draft. Clear all resets pending and applied refinements immediately. Leaving the search/popover region or navigating away cancels uncommitted typing, preserving the applied search on Back. Short filtered lists retain enough height to limit page clamping near the listing top without animating their height.

## Capabilities and Constraints

- Preserve event classification, Manila dates, the 45-day listing window, and retained evidence. Within each day, known starts run earliest first, then events with no stated time; equal-time ties retain source order. Unresolved dates remain outside public listing eligibility. The main directory lists Philippine community events by date. Broad international events are excluded from listings, caches and permalinks; historical evidence stays internal.
- Exclude ordinary paid training. Verified subsidized programs are eligible; possible sponsorship is not verified subsidy. Preserve unknown pricing and free learning, with no blanket exclusion of paid non-training events.
- Global learning opportunities are a separate secondary section, outside dated-event counts, reached through Courses navigation. Saved taxonomy is retained; the main listing exposes only Interest and Attendance filters without changing eligibility. Use official verified terms, enrollment state and benefit deadlines; never imply a free exam means free certification or open enrollment. Hide stale or expired offers.
- Keep cached-board loading, refresh, keyboard controls, native scrolling, and responsive detail navigation.
- Use isolated saved preview data. This redesign does not authorize discovery, production database writes, deployment, or publishing.
- Optional organizer artwork uses only supported recorded image URLs; generated topic artwork must not imply an official poster.
- Unknown facts remain unknown; no invented events, verification claims, counts, or testimonials.
- Public accounts use Google only and are optional for browsing. Users can edit or clear a public contributor nickname, manage optional email preferences, sign out and delete their account. Saved events and event Save actions are removed. Delivery requires confirmation and configured availability; public digests remain on hold. Local sign-in and submission alerts are configured separately from cloud activation. Static snapshots remain browsing-only. See `docs/google-accounts.md`.

## Brand Commitments

CommunIT with the user-supplied C + i + t concept: an open community circle around a junior i and senior t; browser title Tech Board | CommunIT. Retain the accessible Philippine Time context. The adopted opening says “Find tech events. Meet your community.” and names its scope as “Across the Philippines and online.” The requested references are Framer, Three.js, Skiper UI, and React Bits. Preserve the product's established behavior and brand as its presentation evolves.

## Evidence on Hand

AGENTS.md defines product behavior and data boundaries. PROJECT_CONTEXT.md records previous verified work. RUN_LOCAL.md defines the saved-snapshot preview. Existing application code and supplied prototype provide incumbent evidence. The user confirmed the discovery-first priority in this session.

## Opportunity discovery

Versioned type, audience, cost, mode and region fields apply across publishers. Main provides navbar search and Interest/Attendance refinements beside a sticky calendar. Unknown facts are explicit, and stored audience metadata never substitutes for eligibility. Ongoing learning and certification programs keep their own availability, separate from dated events. Public sources are credits, not visitor categories. Main event submissions save an event name, Philippine date/time and public link to a private owner approval queue, with no automatic publication or URL retrieval. The Submit Event invitation follows dated listings and opens a dedicated page with review guidance. Back and browser history preserve the browsing context and in-memory draft; the owner dashboard requires confirmation for Approve and publish, retains immutable benchmarks, and allows confirmed removal of contributor publications without deleting their review history. Intake remains pending until that explicit action. Contact us and Report a correction open one private in-site form; corrections attach the selected public event ID and never change an event automatically. All contact and event submissions require CAPTCHA, with shared request limits and capped owner alerts. Messages remain reviewable in the private owner inbox even when alerts are suppressed. The former email-draft helper is removed. Internal source mix and confirmation reports guide expansion without inflating event counts.

## Product Principles

- Put usable event information before decoration.
- Make source uncertainty visible and actionable.
- Preserve browsing context through selection and refresh.
- Use expression to support recognition and feedback.

## Accessibility & Inclusion

Native event links, keyboard-operable navigation and dialogs; visible cobalt focus; polite status feedback; touch targets; reduced-motion and forced-colors support; readable mobile metadata without truncation.

## Readiness refinements · December 6, 2026

Reading navigation has a stable light backing over poster colors. Event titles are native links; ordinary selection keeps the existing transition and return behavior. Submission dates show the inclusive Manila-day range and native bounds. Static previews explain unavailable submissions at the invitation. Footer freshness means the most recent individual listing check, never a whole-board verification or capture date. No deployment or email activation is implied.

## Discovery scope · December11,2026

Default unfiltered listing hides explicit audience-only events. Active filtering
can reveal them with their source eligibility intact. Intended audiences, university
organizer affiliation and unknown eligibility alone do not hide an event; public
ticket alternatives stay visible. This is a conservative frontend discovery rule,
not access control or deletion from the API. Weekly features and location counts
include all upcoming records, independent of filters, using existing date criteria.
