# AGENTS.md

Context for AI coding assistants (Claude Code, Copilot, Cursor, Aider,
whatever). Read this before touching code.

## Project overview

This is the exercise codebase for the **VertiGIS AI Bootcamp — April 22,
2026**. It's a browser-based ArcGIS JS SDK app that attendees clone and
extend during the workshop. The specific app we're building is voted on
by attendees at the start of Day 1 from three candidates (see
`docs/the-brief.md`). The scaffold is intentionally app-agnostic.

## Stack

- **Runtime:** browser, modern evergreen (ES2022).
- **Framework:** React 18 with hooks. Function components only.
- **Language:** TypeScript 5, `strict: true`.
- **Build:** Vite 5 with `@vitejs/plugin-react`.
- **Mapping:** `@arcgis/core` (ArcGIS JS SDK 4.31+), ES-module imports
  (`import Map from '@arcgis/core/Map'`), CSS loaded from Esri CDN in
  `index.html`.
- **UI components:** Prefer `@esri/calcite-components` over rolling your
  own. Install on demand.
- **State:** `useState` / `useReducer` / Context. No Redux.
- **Testing:** Playwright for end-to-end. Unit tests optional.

## How to run

```bash
npm install
npm run dev          # http://localhost:5173
npm run build        # production build to dist/
npm run typecheck    # tsc --noEmit
npm test             # Playwright end-to-end
```

## Project conventions

Full rules in `docs/project-conventions.md`. Highlights:

- Function components, hooks at top of body.
- `strict` TypeScript — no `any` unless bridging to an untyped lib.
- Error handling at the boundary (event handlers, effects), not buried in
  helpers. Never swallow errors silently.
- File naming: `PascalCase.tsx` for components, `kebab-case.ts` for
  everything else.
- One logical change per commit. Present-tense imperative messages.

## UI conventions

Full rules in `docs/ui-guidelines.md`. Highlights:

- Colors: Esri blue (`#0079c1`), Esri orange (`#e27728`) for graphics.
- Spacing: multiples of 4px.
- Reach for Calcite before hand-rolling a button.

## ArcGIS JS SDK

Primer at `docs/arcgis-js-sdk-primer.md`. Don't re-derive the API from
training data — read the primer first and link out to the real docs
(https://developers.arcgis.com/javascript/latest/) when needed. Import
from specific paths (`@arcgis/core/Map`), not the root namespace.

## What to avoid

- **Don't add heavy dependencies** (Redux, Lodash, Moment, etc.) without
  a real justification. This app is small.
- **Don't modify `index.html` to load the ArcGIS JS SDK via `<script>`** —
  we use the ES-module build exclusively.
- **Don't commit `dist/`, `node_modules/`, `.env`, or any secret.**
- **Don't rewrite `docs/*` without being asked.** Those are the source
  of truth.
- **Don't introduce global state libraries for this scale.**
- **Don't skip `view.destroy()` when unmounting** — it leaks WebGL
  contexts.

## Where to find the product spec

`docs/the-brief.md`. This starts as a placeholder and gets filled in after
the vote. **Always check the brief before adding a feature** — if a change
doesn't map to the brief, flag it to the human before writing the code.

## How to commit AI-generated code

See `CONTRIBUTING.md`. Short version: include a `Co-Authored-By` trailer,
keep commits scoped, and make sure the typecheck and Playwright smoke
test both pass before pushing.
