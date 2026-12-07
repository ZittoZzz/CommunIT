# Explore / Visual adoption

The user selected this design for the main app. Open **http://127.0.0.1:5173**. The adopted visual rows remain; the later navbar update removes the Visual/Agenda switch, moves section tabs into the results bar, and reveals interest/attendance controls through Filters beside the count. Source now lives in `frontend/src/explore-board.tsx` and `.css`, imported by the ordinary entry point and included in production. No Explore preview flag is required.

Root [DESIGN.md](../../DESIGN.md) is authoritative. The DESIGN.md and sidecar in this directory preserve the original proposal checkpoint. [RUN_LOCAL.md](../../RUN_LOCAL.md) gives current startup and testing instructions. The earlier 5175 server, if still running, shows the same adopted app. Compact and the other old proposals remain development-only comparisons on 5174.

The visual references were [Framer](https://www.framer.com/), [Three.js](https://threejs.org/), [Skiper UI](https://skiper-ui.com/) and [React Bits](https://www.reactbits.dev/). The implementation interprets their hierarchy, visual browsing and interaction craft in CommunIT's existing product. No library code, third-party screenshots, demonstration records or invented event posters were imported. Generated covers are authored SVG geometry, visibly separate from official recorded artwork.

`App.tsx` shares its existing controller and evidence-backed components with `explore-board.tsx`; business rules are not copied into a second application. The adopted module and styles ship in ordinary development and production. Search, section counts, dates, grouping, filters, cached loading, refresh and organizer actions use the normal saved API. No backend, database, collection, deployment or publishing changes.

