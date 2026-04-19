# Workshop — April 2026

VertiGIS AI Bootcamp exercise repo. Minimal starting scaffold for the
hands-on build session. The project itself gets decided during Day 1 — this
repo starts as a blank canvas.

## Quick start

```bash
npm install
npm run dev          # http://localhost:5173
```

You should see a blank streets-vector map centered on the US.

## Scripts

```bash
npm run dev         # dev server with HMR
npm run build       # production build to dist/
npm run preview     # serve dist/ for smoke testing
npm run typecheck   # strict TypeScript check
npm test            # Playwright end-to-end
```

## Stack

Vite + React 18 + TypeScript (strict). ArcGIS JS SDK via `@arcgis/core`.
Playwright for end-to-end tests.

## License

MIT — see [LICENSE](./LICENSE).
