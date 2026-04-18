# Workshop — April 2026

**VertiGIS AI Bootcamp exercise repo — April 22, 2026.**

This is the starting scaffold for the hands-on exercise. You'll clone it
during the workshop, then extend it into one of three apps (decided by
vote on Day 1): Field Notes, Earthquake / Weather Dashboard, or Scavenger
Hunt.

The scaffold is deliberately app-agnostic. It gives you a working React +
TypeScript + Vite + ArcGIS JS SDK skeleton with a blank map, a documented
set of conventions, and CI wired up so you can focus on the product.

## Quick start

```bash
npm install
npm run dev          # http://localhost:5173
```

You should see a blank streets-vector map centered on the US.

## What's in here

| Path              | What it is |
|-------------------|------------|
| `src/`            | App source — entry, map helper, top-level component |
| `docs/`           | The context the AI had while scaffolding this repo. **Read this first.** |
| `AGENTS.md`       | Instructions for AI coding tools (Claude Code, Copilot, Cursor) |
| `CONTRIBUTING.md` | Human-facing contribution guide, heavy on AI collaboration |
| `tests/`          | Playwright end-to-end tests |
| `.github/workflows/` | CI: AI PR review (stub), Playwright |

## Scripts

```bash
npm run dev         # dev server with HMR
npm run build       # production build to dist/
npm run preview     # serve dist/ for smoke testing
npm run typecheck   # strict TypeScript check
npm test            # Playwright end-to-end
```

## Context for the AI

Before you prompt an AI assistant against this repo, skim:

- `AGENTS.md` — stack, conventions, what to avoid.
- `docs/README.md` — why the `docs/` folder exists.
- `docs/the-brief.md` — the product spec (placeholder until Day 1 vote).

The AI will do better work when it has the same context you do.

## License

MIT — see [LICENSE](./LICENSE).
