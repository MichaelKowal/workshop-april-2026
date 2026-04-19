# Vite + React + TypeScript Quickstart (for AI agents)

How to bootstrap a React + TypeScript project with Vite during the live
build. Pragmatic, not comprehensive.

## Scaffold

From inside this repo (which starts empty):

```bash
npm create vite@latest . -- --template react-ts
```

The `.` means "use the current directory." Vite will prompt if the
directory isn't empty; answer "Ignore files and continue" to keep
`CLAUDE.md`, `docs/`, and `.gitignore` intact.

Then:

```bash
npm install
npm run dev
```

Dev server runs on `http://localhost:5173` with HMR.

## What you get

```
index.html
package.json
tsconfig.json
tsconfig.node.json
vite.config.ts
src/
  main.tsx
  App.tsx
  index.css
  assets/
public/
```

## Scripts (added by the template)

```bash
npm run dev       # dev server, HMR
npm run build     # tsc + vite build -> dist/
npm run preview   # serve dist/ locally
```

## Adding ArcGIS

```bash
npm install @arcgis/core
```

Then wire it up per `docs/arcgis-js-sdk-5-reference.md`. The two things
you WILL forget:

1. `import "@arcgis/core/assets/esri/themes/light/main.css";`
2. Give the map container `height: 100%` or `100vh`.

## Adding Playwright (if tests are wanted)

```bash
npm init playwright@latest
```

Answer: TypeScript, tests in `tests/`, GitHub Actions = no (unless asked).

Run:

```bash
npx playwright test
```

## TypeScript strictness

Default Vite template has `"strict": true` in `tsconfig.json`. Leave it on.
If the ArcGIS SDK types complain, ensure:

```json
{
  "compilerOptions": {
    "moduleResolution": "bundler",
    "allowSyntheticDefaultImports": true
  }
}
```

## Environment variables

Vite exposes env vars prefixed with `VITE_`. Put secrets in `.env`
(gitignored) and access via `import.meta.env.VITE_FOO`.

```
# .env
VITE_ARCGIS_API_KEY=your-key-here
```

```ts
import esriConfig from "@arcgis/core/config";
esriConfig.apiKey = import.meta.env.VITE_ARCGIS_API_KEY;
```

## Common first-hour mistakes

- Running `npm create vite` in a nested folder and then copying files up.
  Just scaffold in `.` with the "ignore" option.
- Forgetting to `npm install` after scaffolding — `npm run dev` will fail
  with "vite: command not found."
- Editing `App.tsx` but opening `index.html` in the browser directly
  (file://) instead of the dev server URL.
- Committing `node_modules/` (the `.gitignore` already excludes it —
  don't remove that rule).
