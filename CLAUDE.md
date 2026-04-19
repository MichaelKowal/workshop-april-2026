# CLAUDE.md

This is a scaffold. The project will be decided during the VertiGIS AI
Bootcamp Day 1 vibe-coding session.

## For AI agents working in this repo

- Do not assume what this project is. Ask the user, or read
  `docs/the-brief.md` if it exists.
- Document decisions in `docs/` as they're made. Treat that folder as
  the shared memory between sessions.
- Do not invent features, APIs, or requirements that aren't in the brief
  or the code.

## Tech stack (baked into the scaffold)

- Vite + React 18
- TypeScript (`strict: true`)
- ArcGIS JS SDK via `@arcgis/core` (ES-module imports, e.g.
  `import Map from '@arcgis/core/Map'`)
- Playwright for end-to-end tests

## Style

- TypeScript strict mode; no `any` without a real reason.
- No unused imports.
- Tests live under `tests/`.

Extend this file as the project takes shape.
