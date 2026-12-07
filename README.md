# CommunIT

Find your next community.

CommunIT brings together tech meetups, workshops and competitions across the Philippines, alongside learning and certification benefits available remotely or locally.

[Visit CommunIT](https://communit-ph.vercel.app) · [Run locally](RUN_LOCAL.md) · [Documentation](docs/README.md)

## What you can do

- Browse upcoming events and jump to a date with the calendar.
- Open event details, follow the organizer’s link, share an event or download a calendar entry.
- Explore courses and certification benefits with their eligibility, costs and availability conditions.
- See credited sources and original listing check dates.

Dates use Philippine Time. Unconfirmed prices, schedules and eligibility stay explicit. Refreshing the site reads saved listings; it does not start collection.

## Two ways to run it

| Mode | Data and features |
| --- | --- |
| Public static site | A frozen public snapshot, with browser expiry rules and generated homepage/event share previews. Account, submission and owner features explain their unavailability. |
| Frontend with Flask API | Saved SQLite listings, plus separately configured accounts, submissions and owner tools. Collection runs as a separate maintenance task. |

The public Vercel site uses the static mode. Snapshots preserve original listing check dates; capturing a snapshot is not new organizer verification. New listings and corrected share previews require rebuilding the snapshot. Backend and Azure deployment preparation is documented separately; it is not activated by the static site.

## Try the frontend checks

Use Node.js 22.12+ and npm. From the repository root:

```bash
npm --prefix frontend ci
npm --prefix frontend exec -- playwright install chromium
npm --prefix frontend run test:beta
```

This builds a disposable preview and runs the maintained Chromium checks with fixture data. It needs no database, account credentials or collector. On Linux, Playwright may also need its browser system dependencies.

To browse real saved listings locally, follow [RUN_LOCAL.md](RUN_LOCAL.md). A fresh clone does not include a populated database; the guide explains how to prepare an isolated copy.

## Repository map

| Directory | Contents |
| --- | --- |
| [frontend/](frontend/README.md) | React, TypeScript and Vite application, public assets and browser checks |
| [backend/](backend/README.md) | Flask API, SQLite storage, source adapters and review tools |
| [tests/](tests/README.md) | Backend tests using disposable fixtures |
| [deploy/](deploy/README.md) | Inactive deployment templates and preflight checks |
| [docs/](docs/README.md) | Architecture, feature contracts, operations and historical evidence |

The broad community source profile is [sources.community.json](sources.community.json). The CTF-oriented defaults in [sources.json](sources.json) remain separate. Read [source admission](docs/source-index.md) before changing collection coverage.

## Development

Read [AGENTS.md](AGENTS.md) and the dated [project handoff](PROJECT_CONTEXT.md) before changing behavior. Use the [verification guide](RUN_LOCAL.md#checks) for the relevant checks. Production assets are explicitly listed in `frontend/vite.config.ts`.

Unused standalone prototypes have been removed from the source tree with a local recovery archive. Shared modules and learning artwork with historical names remain where the app still needs them. See the [cleanup record](docs/design-cleanup.md).

Local environment files, databases, recovery archives, build output and dependencies are ignored by Git. Keep credentials and private account/submission data out of source control. Only blank environment templates belong in the repository.

## Assets and licensing

No repository-wide license has been selected. Fonts include their license files; learning artwork and brand assets have provenance records under [docs/brand/](docs/brand/) and `frontend/public/prototypes/learning-cards/provenance.json`. Third-party artwork retains its own terms.
