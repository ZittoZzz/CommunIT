> Adopted as the main design on December 3, 2026. Open `/` for the canonical site; the prototype route shares the same component. Earlier prototype-only scope statements below are historical.

# Neutral discovery prototype

Open http://127.0.0.1:5173/prototypes/warm-discovery.html using the existing preview setup in root RUN_LOCAL.md.

The latest December 3 correction replaces the rejected stone-gray treatment with a quiet warm canvas, bordered poster-right cards and the supplied reference layout. Search and working date chips remain above the list; visible interest and attendance choices sit in the right sidebar. Selected choices toggle off on a second tap. The board lists upcoming events only, without section tabs. The current Manila date is displayed separately; there is no custom date picker. The date chips use Philippine Time and update listing counts. Full-page reading stays. The main site remains unchanged. The established `warm-discovery` route is retained.

- [Current design](DESIGN.md)
- [Current changes, checks and limitations](motion-2026-12-03.md)
- [Historical browsing refinement and BuildHers investigation](refinement-2026-12-03.md)

Source: `frontend/src/warm-discovery.tsx` and `.css`, `frontend/prototypes/warm-discovery.html`, `frontend/public/prototypes/warm-discovery-init.js`. Reuses the existing public API, controller, event reading and Sources presentation. No collection is needed to preview.

Cards now have bounded mouse-following tilt and one reveal per saved ID per page visit. Pointer return from reading leaves no persistent selection border. Native smooth scrolling honors quiet modes and immediate Back restoration.
