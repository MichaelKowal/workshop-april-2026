# Contributing

This repo is a workshop exercise, so "contributing" mostly means "what we
do during the workshop and afterward when people keep tinkering." Much of
the guidance here is about **collaborating with AI** — that's the whole
point of the bootcamp.

## The AI collaboration loop

1. **Give it context.** Before prompting, confirm the AI has seen
   `AGENTS.md`, the relevant doc in `docs/`, and the product brief
   (`docs/the-brief.md`). If you're using Claude Code, it reads `CLAUDE.md`
   and AGENTS.md automatically. For Copilot / Cursor, paste the relevant
   files or pin them as context.
2. **Prompt with intent, not keystrokes.** Describe what the user should be
   able to do, not what lines to write. Let the AI draft; you review.
3. **Review every diff.** Don't autoaccept. The AI will confidently write
   wrong code — your job is to catch it.
4. **Run the checks.** `npm run typecheck` and `npm test` must both pass
   before commit.
5. **Commit with a trailer.** See below.

## What reviews should check

- **Does the change match the brief?** If not, either update the brief
  first or push back on the change.
- **Does it follow the conventions?** File naming, function components,
  strict types, error handling at boundaries.
- **Does it leak?** Map views must be destroyed. Event listeners must be
  removed. Timers must be cleared.
- **Are errors handled?** Not swallowed. Not ignored.
- **Did the AI invent an API?** Check the ArcGIS JS SDK primer or the real
  docs. LLMs hallucinate method names.
- **Are tests updated?** New feature → Playwright test covering it.

## How to commit AI-generated code

Use a `Co-Authored-By` trailer so the history reflects who (or what) wrote
the code:

```
git commit -m "$(cat <<'EOF'
Add note popup when user clicks a pin

- Wire up view.on('click') → hitTest → openPopup
- Add PopupTemplate to the field-notes GraphicsLayer
- Cover with a Playwright test

Co-Authored-By: Claude <noreply@anthropic.com>
EOF
)"
```

Use whichever trailer is appropriate for the tool (`Claude`, `Copilot`,
`Cursor`, etc.). The important thing is that the provenance is on the
record.

## Using the `docs/` folder

The docs are the AI's memory between sessions. When you discover a
convention that's worth enforcing, add it to the appropriate file. When
the brief changes, update `docs/the-brief.md` before writing code.

Treat the docs as a first-class deliverable of the workshop. A feature
that's in the code but not in the docs will drift; a convention that's
in the docs gets enforced by every subsequent AI prompt.

## Running things locally

```bash
npm install
npm run dev       # dev server on :5173
npm run typecheck # strict mode, no emit
npm test          # Playwright end-to-end
npm run build     # production build
```

## Branch / PR flow (post-workshop)

- Main branch is `main`. Always shippable.
- Feature branches: `feature/<short-slug>`.
- Open PRs against `main`. The GitHub Actions AI PR review workflow will
  take a pass. A human reviewer still has to approve before merge.
- Squash-merge to keep history linear.
