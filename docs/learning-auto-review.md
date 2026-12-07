# Automatic learning review

The collector now runs an independent, bounded review after learning discovery. It automatically publishes the three admitted programs when fresh public evidence matches the versioned terms in `backend/learning_review_policies.json`:

- AWS Student Rewards: student benefit; 18+, eligible institution and SheerID verification, profile completion, one-time 12-month subscription. A separate $100 foundational exam voucher requires 21 badges and a claim. Philippine access follows the program's explicit excluded-country list; account/institution eligibility still needs verification.
- Microsoft Applied Skills: Azure management tasks: free online assessment credential, not AZ-900. The current credential page supplies the tasks and lab access; Microsoft's official Applied Skills article supplies the assessment-cost statement. No certification-exam voucher is inferred.
- IBM SkillsBuild Getting Started with Generative AI: approximately three hours, all learners, free online course and digital credential. Catalog card, credential instructions and SkillsBuild access/cost terms are checked together.

AWS and Microsoft are pinned first. Benefit labels remain separate from certification-exam claims. Existing ISC2, TESDA and manually reviewed Ignite terms are unchanged.

## What is automated

An enabled directory must first discover the candidate. The review engine does not seed discovery with individual program URLs, accept a watch's proposed offer, or publish the whole catalog. It independently fetches the admitted official program/terms pages through the normal public Client (robots, host restrictions and rate limits included). There are at most two additional distinct page reads per supported policy; IBM reuses its catalog response for two scopes. No account login or enrollment occurs.

Each page must have the exact canonical identity and heading. Normalized text from the admitted content scopes must match the policy's approved SHA-256 fingerprints. This is a conservative, deterministic terms check, not an AI judgment or a keyword-based approval. Whitespace and styling changes do not matter; changes to scoped text require a policy review, even when benign. AWS's public collapsed FAQ answers are included explicitly; hidden account templates elsewhere are excluded. Policy fingerprints are never regenerated automatically from live pages.

Successful reviews save the offer, original quotes, policy/version, verification timestamp and append-only review history atomically. Repeated checks update freshness without duplicating offers. Readable changed/missing terms suspend publication immediately. Transport failures retain a previously approved offer only within its original seven-day lifetime; they never extend that lifetime or revive a suspended offer. Manual dismissals take precedence, including after discovery changes. Unsupported candidates remain in the internal confirmation queue.

GitHub Foundations remains pending because public `while supplies last` terms do not establish an account's voucher availability. Cisco remains disabled because its recurring catalog did not produce readable qualifying entries. Neither is labeled currently available.

## Daily collection and the preview

The existing 06:00 Asia/Manila collector inherits `auto_review` policies from `sources.community.json`. No new timer is needed, and the installed timer/service and its working database were not redirected.

The preview keeps events and manual offers in `data/learning-auto-review-2026-12-04/preview.sqlite3`. Its API explicitly sets:

```
CTF_LEARNING_REVIEW_DATABASE=/home/miguel/Documents/GitHub/CommunIT/data/search-motion/local-preview.sqlite3
```

`/api/opportunities` reads only automatic learning results from that scheduled database using SQLite `mode=ro`. Before the scheduled job's first review of a policy, the preview's verified snapshot is used. After any scheduled attempt, that policy's scheduled result is authoritative, including holds, dismissals and expiry. An unreadable configured database hides automatic offers instead of reviving old approvals. Event data, unrelated offers and manual entries are never imported. Loading the page performs no collection. A reload reads the latest saved results.

Omit this environment variable for ordinary isolated previews. Reading an old scheduled snapshot does not migrate it; the next normal collector run initializes the additive review tables.

## Inspecting and extending review

Use the existing read-only report:

```bash
.venv/bin/python -m backend.opportunity_report \
  --database data/learning-auto-review-2026-12-04/preview.sqlite3 \
  --config data/learning-auto-review-2026-12-04/sources.json \
  --output data/learning-auto-review-2026-12-04/review.json
```

`learning_candidates[].automatic_reviews` records the decision, reason, policy version, last attempt and last successful verification. Published candidates leave `needs_confirmation`; held or unsupported candidates stay there. For current scheduled results, point this command at the scheduled database and `data/local-preview-sources.json`. The public website does not expose the review queue.

To admit another program or changed terms, inspect its official identity, cost, benefit, eligibility, remote/PH access and availability; update the scoped policy and version, preserve evidence, add adverse-case tests, and opt in only the matching recurring directory. Never blindly regenerate fingerprints, change a candidate's disposition to force publication, or infer that a free course includes a free exam.

Qualification evidence: `data/learning-auto-review-2026-12-04/collection.json`, original public page captures (`*.txt`), activation metadata, API snapshots and browser captures. Scoped official fixtures live in `tests/fixtures/learning_review/`; they test the exact accepted terms and mutations of cost, age, geography, closure and identity.
