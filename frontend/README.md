# CommunIT frontend

React 19, TypeScript and Vite power the event board, calendar, event and course reading pages, Sources page and optional account/owner interfaces. Start with the root [local setup guide](../RUN_LOCAL.md).

## Commands

Run from the repository root with Node.js 22.12+:

```bash
npm --prefix frontend ci
VITE_API_TARGET=http://127.0.0.1:5001 npm --prefix frontend run dev -- --port 5173 --strictPort
npm --prefix frontend run test:beta
```

The development server proxies `/api` to the explicitly selected backend. The beta command builds into ignored `data/beta-build/`, starts its own preview on port 5180 and uses mocked API responses. It stops that preview when finished.

`npm --prefix frontend run build` normally writes `frontend/dist/`. Use `-- --outDir ../data/my-build` for an isolated output. `test:e2e` exposes a broader inventory, including historical UI checks and suites that require their own configuration; it is not the current release gate.

## Code map

- `src/main.tsx` mounts the current `WarmApp` presentation and routes owner visits.
- `src/App.tsx` contains the shared data/navigation controller and `PresentedApp` entry.
- `src/source-sharing.tsx` coordinates Sources, course, account and submission reading routes.
- `src/use-event-opening.ts` handles event/course view transitions and navigation guards.
- `src/public-data.ts` selects API or static-snapshot data.
- `e2e/` contains browser checks; `playwright.beta.config.ts` selects the maintained main-app gate.
- `scripts/` contains static snapshot capture, build, serving and metadata utilities.

Some shared modules retain earlier design names. `IntroBoard` remains a type dependency, and the legacy renderer/desk dependencies remain attached to the shared controller. Do not remove them by filename alone. Preserve the explicit CSS import order and font preload.

## Public assets and static builds

Production copies only the assets allowlisted in `vite.config.ts`. The learning images under `public/prototypes/learning-cards/` are current production assets; their URLs and provenance remain intact. Standalone prototype HTML pages have been retired.

Follow [static snapshot deployment](../docs/vercel-static-preview.md) for the separate frontend-only build. It generates homepage/event metadata from an existing public snapshot. The normal API build and the static build have different configuration and deployment contracts.
