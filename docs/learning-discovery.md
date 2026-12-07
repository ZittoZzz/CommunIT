# Learning opportunity discovery

Applied December 4, 2026 at the user's request: detect new learning and
certification opportunities from official recurring directories, then retain
them for review. Discovery does not publish cards. The separate [automatic review stage](learning-auto-review.md) now verifies and publishes supported programs; unsupported or changed terms stay in the internal queue.

## Applied sources

| Source | Recurring root | Current behavior |
| --- | --- | --- |
| AWS students | `https://builder.aws.com/learn/students` | Enabled; discovers linked rewards, exam preparation and learning resources |
| IBM credentials | `https://skillsbuild.org/digital-credentials` | Enabled; reads individual credential blocks, including audience and duration text |
| GitHub Education | `https://education.github.com/pack` | Enabled; discovers relevant experience links and reads public terms |
| Microsoft credentials | `https://learn.microsoft.com/en-us/credentials/browse/` | Enabled; anonymously renders up to three visible catalog pages and retains Applied Skills links |
| Microsoft Skills Hub | Existing official blog root | Existing enabled watch now writes the durable queue too |
| Cisco learning | `https://www.netacad.com/catalogs/learn` | Disabled: successful public preflight, but no readable entries through the bounded renderer |

These are discovery-source admissions, not program-publication admissions.
The supplied individual AWS, Microsoft, Cisco and IBM examples are not runtime
discovery seeds. The browser follows visible catalog pagination, never private
APIs, account sessions or login forms. PortSwigger is not included in this first
implementation.

The existing **06:00 Asia/Manila** collector inherits the enabled definitions
from `sources.community.json`. Its database remains
`data/search-motion/local-preview.sqlite3`; installed units and schedule are unchanged.
Discovery itself cannot publish, withdraw or refresh public events/programs.
The subsequently added independent automatic review stage publishes three supported
programs. Main now serves the learning-review preview and reads scheduled automatic
learning results through an explicit read-only overlay; see
[automatic review operation](learning-auto-review.md).

## Candidate lifecycle

1. Fetch an approved recurring directory through the existing public client,
   preserving robots restrictions, public DNS checks, host bounds and cooldowns.
2. Extract separate entries with their directory URL, observed text and actual
   outgoing link. IBM entries without a public start link receive a stable
   internal fragment identity; that fragment is not claimed to exist on the site.
3. Use a bounded, Manila-day-rotated detail budget. Directory-only entries remain
   explicitly unverified. IBM short links are recorded, not crawled. Microsoft
   reserves three of its seven page slots for rendering; up to four details are
   read per run. Other new watches allow at most five pages and 80 candidates.
4. Deduplicate canonical candidate URLs across acquisition routes. Store source
   observations, first/last-seen timestamps, evidence revisions and review history
   separately from public opportunity/event tables.
5. New or changed evidence enters `needs_review`. Unchanged evidence preserves a
   `dismissed` or `reviewed` disposition. A new source observation also requests
   review. No state in this queue means "published".

Failed root reads preserve candidates and observation timestamps. Failed or
budget-deferred detail reads do not erase earlier primary evidence or refresh its
timestamp. Reports distinguish last directory observation from
`primary_observed_at` and flag each as stale after seven days. Missing entries in
a bounded catalog slice do not establish withdrawal. Changed snapshots trigger
review; the detector does not interpret them as approved benefit changes.

Reviewers must establish the exact benefit, requirements, costs, availability,
deadline and Philippine access. A course/badge does not establish a certification
or free exam. GitHub account-only stock remains unknown even if public terms
mention vouchers. Publishing still requires the existing dedicated verifier and
program/source-admission workflow. ISC2's existing-code-holder restriction and
the public opportunity seven-day freshness gate are unchanged.

## Review locally

The initial qualification and repeat normal collection are stored in
`data/learning-discovery-2026-12-04/qualification.sqlite3`. They found **103 unique
internal candidates**, including the requested AWS, Microsoft and IBM examples,
plus GitHub Foundations. Cisco produced zero candidates and an explicit error.
The repeat applied collection observed the same 100 new-directory candidates
with **zero duplicates and zero evidence changes**; three existing Skills Hub
leads account for the remainder. No public offers/events were created.

Generate the current isolated review report:

```bash
.venv/bin/python -m backend.opportunity_report \
  --database data/learning-discovery-2026-12-04/qualification.sqlite3 \
  --config data/learning-discovery-2026-12-04/sources.json \
  --output data/learning-discovery-2026-12-04/review.json
```

After the next daily run, use the scheduled database and its profile to inspect
the operational queue:

```bash
.venv/bin/python -m backend.opportunity_report \
  --database data/search-motion/local-preview.sqlite3 \
  --config data/local-preview-sources.json \
  --output data/learning-discovery-2026-12-04/scheduled-review.json
```

`needs_confirmation` includes pending candidates; `learning_candidates` includes
all dispositions and evidence. These fields remain internal. To record a human
review, use the candidate ID and revision from the latest report:

```bash
.venv/bin/python -m backend.learning_candidates \
  --database data/learning-discovery-2026-12-04/qualification.sqlite3 \
  --candidate CANDIDATE_ID --revision REVISION_NUMBER \
  --status dismissed --note 'Evidence-backed reason for this decision.'
```

Allowed states are `needs_review`, `dismissed` and `reviewed`. The command rejects
stale revisions under a SQLite write transaction and never creates public cards.

## Validation and limits

276 focused backend tests pass, covering persistence, deduplication, atomic
failure, changed-evidence review, stale evidence, source/profile isolation,
bounded reads, access errors, report fallback and publication prevention,
alongside existing collector, program, retention and source/API regressions.
Live qualification and a repeat normal collection exercised the actual roots.
Microsoft is explicitly partial because directory and detail reads are bounded;
complete catalog coverage is not claimed. Cisco remains disabled pending a new
permitted reader and fresh qualification.

The Microsoft renderer uses the existing frontend Playwright/Chromium install
and local Node (or Node on PATH). Missing dependencies and unreadable pages fail
explicitly. Public-page HTML and initial discovery reports are under the ignored
`data/learning-discovery-2026-12-04/` directory. The tracked qualification summary
is `docs/learning-discovery-2026-12-04.json`.
