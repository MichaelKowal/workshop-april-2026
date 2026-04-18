# Project Conventions

Short rules, plain English. Follow them unless there's a good reason not to.

## File layout

```
src/
├── main.tsx         Entry point (createRoot + StrictMode). Don't touch unless you're setting up providers.
├── App.tsx          Top-level component. Composes screens/panels.
├── map.ts           Pure map setup helpers. No React, no JSX.
├── components/      Reusable React components, one per file.
├── hooks/           Custom React hooks.
├── lib/             Pure utility functions — no React, no side effects at import time.
└── types.ts         Shared TypeScript types. App-specific domain types live here.
```

If a feature grows beyond a couple of files, give it its own folder under
`src/features/` with its own `index.ts` re-exporting the public surface.

## Naming

- **Files:** `kebab-case.ts` or `PascalCase.tsx` — components use PascalCase,
  everything else uses kebab-case.
- **Components:** `PascalCase` (`MapPanel`, `NoteList`).
- **Hooks:** `camelCase` starting with `use` (`useMap`, `useNotes`).
- **Types/interfaces:** `PascalCase` (`Note`, `Quake`, `MapHandles`).
- **Constants:** `SCREAMING_SNAKE_CASE` at module scope.

## React patterns

- **Function components only.** No class components.
- **Hooks at the top of the component body**, never conditionally.
- **Derive state — don't duplicate it.** If you can compute something from
  existing state, do that instead of storing it.
- **Keys must be stable.** Don't use array index unless the list is
  truly static.

## State management

For this workshop scale: **`useState` and `useReducer` are enough.**

- No Redux, no Zustand, no MobX. If state needs to cross many components,
  use React Context — but measure first; prop drilling two levels deep is
  fine.
- For async data, `useEffect` + `useState` is fine. No TanStack Query unless
  the app actually needs caching and invalidation.

## Error handling

- **Never swallow errors silently.** At minimum, `console.error` them.
- **Show user-visible errors for user-facing operations.** A failed
  "add note" should surface a message; a failed background fetch can just
  log.
- **Wrap async code in try/catch at the boundary** (event handlers,
  effects) — not deep inside pure helpers.

```ts
async function loadQuakes() {
  try {
    const res = await fetch(URL);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return await res.json();
  } catch (err) {
    console.error('Failed to load quakes:', err);
    throw err; // re-throw so the caller can show a UI error
  }
}
```

## TypeScript

- **`strict: true` is on.** No `any` unless you're bridging to an untyped
  library and it's isolated to one file.
- **Prefer `interface` for object shapes, `type` for unions and primitives.**
- **No non-null assertions (`!`) unless commented why.** Usually you can
  narrow with a conditional instead.

## Commits

- One logical change per commit.
- Present-tense imperative: "Add note popup" not "Added" or "Adds".
- Reference the AI if it wrote most of it; see `CONTRIBUTING.md`.

## Testing

- Playwright smoke tests live in `tests/`.
- Unit tests are optional for the workshop — Playwright covers the critical
  paths.
- New feature → at least one Playwright test that exercises it end-to-end.
