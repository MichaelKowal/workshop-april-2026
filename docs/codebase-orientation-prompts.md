# "Your First Afternoon" — Codebase Orientation Prompt Sheet

**Slot:** Day 1, 1:30 – 2:30 (60 min, 10 min scene-setting + 50 min pair work)
**Format:** Pairs, mixed experience. One laptop driving, one reading, swap halfway.
**Goal:** Use AI to UNDERSTAND the codebase, not to generate more of it.

---

## The scene

You watched Christopher build this app in 75 minutes. Now you just joined the team that has to keep it running.

Your tech lead sent you a Slack message:

> "Hey! Welcome to the team. Take the afternoon to get oriented — poke around the repo, get it running, and let me know what questions you have. We'll get you on a real ticket tomorrow."

You've got something no new hire ever has: you watched the code get written. But reading it is different from watching it, and "works" is different from "right."

**Use AI the whole time.** Claude Code, Copilot CLI, whichever. The point isn't "can you read code" — the point is "can you use AI as a navigation tool instead of a code-writing tool."

---

## Ground rules

1. **Do not generate new features.** Not today. Today is reading comprehension.
2. **One tool at a time.** Don't have Claude Code AND Copilot CLI both answering the same question. Pick the one you're more comfortable with and work it.
3. **Show your prompts.** At the 2-minute table readout at the end, the most interesting thing you'll share isn't the answer — it's the prompt that got you there.
4. **When AI is wrong, notice.** You were in the room when this code got written. If AI tells you something that contradicts what you saw, trust your eyes. That contradiction is data.

---

## The five questions

Answer all five in 50 minutes. Keep your answers short — bullet points, not essays. Paste your findings into a shared doc or a scratch file.

### 1. Data flow for a pin-drop (or equivalent primary user action)

*(Field Notes: pin-drop. Earthquake Dashboard: refresh cycle. Scavenger Hunt: solving a clue.)*

> When a user clicks the map and drops a pin, what happens? Trace the data from the click event to whatever gets persisted, and back to what the user sees on the map. Name the files. Name the functions. Name the state shape at each step.

**What counts as a good answer.**
- You can name the click handler file, the state update, the storage write, and the render.
- You noticed at least one place where the data shape changes or gets transformed.
- Bonus: you noticed a step that "shouldn't need to exist" — a redundant transform, a weirdly-named variable, a side effect in the wrong place.

**What does NOT count.**
- "Claude said there's a function called handlePinDrop." Did you open it? Did you read it? Does it actually do what Claude said?

---

### 2. Where would the bug live?

Christopher admitted during the build that he hadn't verified how the app handles a specific edge case. Pick one:

- *(Field Notes)* What happens when you drop a pin, reload the page, and come back? Where in the code does that round-trip happen — and where could it silently break?
- *(Earthquake Dashboard)* What happens when the auto-refresh fires a second time? Where does the existing data get cleared — or does it?
- *(Scavenger Hunt)* What happens when a user denies the geolocation permission prompt? Where is that branch handled — or is it?

> Use AI to locate the files most likely to contain the bug. DO NOT fix anything. Just identify the file, the function, and the line range. In one sentence, describe why that's where the bug would live.

**What counts as a good answer.**
- A file path, a function name, and a one-sentence rationale.
- The rationale references something about the code — not "AI said so."
- You checked AI's answer by opening the file and reading it.

---

### 3. Architecture gut-check

> If a senior engineer walked up and asked, "what's the architecture of this app?", what would you say in 30 seconds? Draw it as a box diagram (or describe it in 4-5 bullet points). Include: where state lives, where side effects live, where the map is controlled from, and what the app does NOT have (no backend? no routing? no auth?).

**What counts as a good answer.**
- You can answer without looking at the code while answering.
- You named at least one thing the app DOESN'T have, not just what it does.
- The diagram or bullets would make sense to someone who hasn't seen this code.

**AI prompt to try.**
> "Read the top-level files and give me a 5-bullet architecture summary of this React app. Don't invent patterns that aren't there — if there's no router, say there's no router."

---

### 4. Add this feature — don't do it, describe it

> Pick ONE fancy-version feature from the workshop spec (e.g., share-extent-via-URL, offline mode, dark mode, clustering). DO NOT implement it. Describe — in 5-8 bullets — what you'd have to change, which files, what new state, what existing code would get refactored, and what would probably break.

**What counts as a good answer.**
- File-level specificity, not hand-waving.
- At least one honest "this would be harder than it sounds" callout.
- You noticed at least one piece of existing code that's in the wrong place for the new feature and would need to move.

---

### 5. The `docs/` folder discovery

> Open the `docs/` folder in the repo. What's in there? What was Christopher using it for during the live build? Why do you think the code works as well as it does, given how fast it was written?

**What counts as a good answer.**
- You figured out on your own that the `docs/` folder was the AI's cheat sheet.
- You can articulate the second-order lesson: "AI is only as good as the context you give it — and context can be an artifact, not a prompt."
- Bonus: you can name one spot in the code where the docs clearly paid off (a library API used correctly, a convention followed).

---

## Debrief (2-minute readout per pair at the table)

Each pair picks their most interesting finding and shares. Rules:

- One minute on the finding.
- One minute on the prompt that got you there.
- NOT "what the app does." We know what the app does. We watched it get built.
- DO share a contradiction — a place where AI told you something the code didn't support, OR a place where the code did something the live build didn't show.

Tables pick one finding to elevate to the full room during the 2:30 transition.

---

## If you're flying through it

Bonus question for pairs finishing early:

> Christopher has to hand this off to a new dev on Monday. Write the README you wish this repo had. One page, markdown, no fluff. Include the one thing a new dev will DEFINITELY get wrong on their first day.

That README becomes a candidate for the real repo README. Best one wins something small and ridiculous.
