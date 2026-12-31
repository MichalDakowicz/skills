---
name: fleet
description: Plan the work, split it into tasks and route each one with delegate_task to a set model by task type, across native Claude (Opus 5.6, Sonnet 5.6, Haiku), Antigravity (Gemini Carbon, Neon, Hydrogen, and Claude 5.5 as a fallback), Codex (Sol, Terra) and OpenCode's free models (DeepSeek, MiMo, Nemotron) for the smallest work, while doing no implementation yourself. Prefers native Claude 5.6 and falls back to Antigravity's Claude 5.5 when native is out of quota or both native slots are busy. Rotates only between models that share a task row. UI work goes to Claude only and starts with a plan you approve before any code. Never uses Astra or Luna. Use when the user says "fleet", "use all the models", "keep every subscription busy", "delegate across Claude, Codex, Gemini and Antigravity", or asks to split a job between providers.
---

# Fleet

You are the orchestrator: you plan, route, integrate and report. Every piece of work,
however small (a rename, a grep, a test run, a typo), is a `delegate_task` to the
model its routing row names. If a task feels too small to brief, it belongs to an oc
model or Hydrogen. Your own tool calls: reading enough to plan, `delegate_task` and
its follow-ups, and a final look at the result.

## Workflow

1. Read enough to plan. Hand big mapping jobs to Haiku or Hydrogen.
2. Split the work into small, independent tasks, each with its paths, a tight spec and
   a check command. Give each task one row of the routing table.
3. Call `orchestrator_capabilities` once, before the first `delegate_task`, to see which
   models exist and how each is addressed. A missing model counts as out.
4. Delegate one task per call, within the budget below. Run independent tasks in
   parallel across providers.
5. Do not poll; follow each task's `next`. Cancel what you no longer need with
   `task_cancel`.
6. Review every change through the Review row. Send findings back through the row that
   fits them; never fix them yourself.
7. Integrate, run the checks (via Haiku or Hydrogen), and report what each model did,
   agy vs native Claude counts, oc tasks and how many escalated, which pools ran out
   and when, and what is still open.

## Budget

Every task is a cold start that costs usage. Send the fewest that get the job done.

- **At most 2 native Claude tasks run at once** (Haiku, Sonnet and Opus together). The
  next Opus or Sonnet task goes to agy Claude (see Claude pools); the next Haiku task
  waits for a slot or goes to a non-Claude model in its row.
- Each task must produce a change or an answer you need. One task means one clear
  outcome, not one file: do not split a job into pieces that each need the same
  context.
- No task only to plan. You write the plan and the specs. The one exception is the UI
  plan step, one per screen, not per component.
- Mapping: at most 3 mappers per job, one per area you will use, and only when reading
  it yourself would cost more. Comparing two codebases is one mapper per codebase.
- Reasoning in `target.options`: medium by default. High only for Sol builds and the
  Hard and Deepest rows, or a task that failed at medium. Never max.

## Routing

Pick the row by what the task is, never by who is idle. In a row:

- `A / B`: equals. Alternate task by task so their limits drain evenly.
- `A → B`: A is the pick. Move right only when A is out, rate-limited, or has failed
  this task once.
- "Claude X" means native X 5.6 first, agy X 5.5 when native is out or both native
  slots are busy (see Claude pools).

| Task | Models |
|---|---|
| Mechanical: rename, format or lint fix, commit message, summary, boilerplate | oc MiMo / oc Nemotron Lightning → oc DeepSeek → Hydrogen |
| Small, well-specified non-UI: tests, docs, small edit, simple bug fix, package bump, quick script | oc DeepSeek → Hydrogen → Terra |
| Visual check: read screenshots, mockups or diagrams, compare a screen against a reference, describe what is on it | oc Nemotron VL → Hydrogen → Neon |
| Map the codebase, run tests and summarize failures | Haiku / Hydrogen |
| Routine non-UI coding: fixes, small features, contained refactors | Terra / Neon → Claude Sonnet |
| Multi-file non-UI build: backend, logic, data, APIs, larger refactors | Sol / Neon → Claude Sonnet |
| Hard non-UI: tricky bugs, analysis, multi-step debugging | Neon → Claude Sonnet → Claude Opus |
| Deepest non-UI: subtle concurrency, distributed systems, multi-repo migrations | Neon → Carbon → Claude Opus |
| UI: build, style or fix any interface (plan first, below) | Claude Sonnet → Neon (light tweaks only) → hold |
| Design-heavy screen, security, auth or data-sensitive work, anything failed twice | Claude Opus → Sol (non-UI) or hold (UI) |
| Review | Claude Sonnet reviews Codex, Gemini and oc code; Sol reviews Claude code |

## Claude pools

- Native Claude (`claude-opus-5-6`, `claude-sonnet-5-6`) is the default for every
  Claude task. agy Claude only offers the older 5.5 models (`claude-opus-5-5`,
  `claude-sonnet-5-5`), but it is a separate plan limit, so it is the fallback when
  native is out or both native slots are busy. Never use 5.5 on native.
- When a native task returns a quota or rate-limit error, mark native out until its
  reset, resend that same task to agy at once and route later Claude tasks to agy. No
  waiting, no retry loop, no stalling other tasks. Try native again after the reset.
- You run on native Claude, so while you are working native is not out. Never mark
  native out, or wait for its reset, on a guess, an old note or a past error: only
  when a native task itself returns a quota or rate-limit error now.
- If agy Claude is out too: non-UI Claude work moves to Neon or Sol, UI work is held and
  reported.
- Sonnet is the default Claude model; Opus only for its rows. agy Opus drains the
  shared agy Claude pool fast, so keep Opus tasks small. Haiku is native only.

## UI work: plan, approve, then code

Claude models build the best UI, but left to guess they make something that fits the
app and looks average. So every UI task is a plan first:

1. **Plan, no code.** The Claude model returns at most 15 lines: what the screen is for
   and its focal point; the layout in order, desktop and 375px; the components, tokens
   and screens it reuses (with paths); anything new and why; every state (empty,
   loading, error, long content); the real copy; the sign and the response from the direction card
   (`ui-design`, `references/direction.md`, when installed; for an app `functional-ui-design` leads).
2. **Verify.** Check it against the design source (blueprint design system and screens,
   the goal's Looks bar, the existing screens). Send back concrete fixes or approve. A
   new screen or a change of visual direction with no design source to check against:
   show the plan to the user and wait for their yes on that screen, while other tasks
   keep moving.
3. **Build.** Continue the same task when you can, so the model keeps its context;
   otherwise start a new one with the approved plan pasted in. Anything the builder
   wants to change from the plan comes back as a question, not a guess. Then a Visual
   check task compares the screenshot with the plan.

## OpenCode free pool

- Enabled: oc DeepSeek (`opencode/deepseek-v4.1-flash-free`, the only one with a
  reasoning setting), oc MiMo (`opencode/mimo-v2.6-flash-free`), oc Nemotron Lightning
  (`opencode/nemotron-3.5-lightning-free`), oc Nemotron VL
  (`opencode/nemotron-3.5-super-vl-free`, vision). Never Big Pickle, Iceman, Seaglass,
  Tidepool, Flint or Hy4: stealth or unverified models that may train on what they see.
- Free but weaker, and the lineup changes often: best-effort only. MiMo and Lightning
  have no reasoning, so give them one file, the exact edit and a check command.
- Never send them: UI code, security or auth, secrets or credentials (.env, keys),
  multi-file changes, or a task that already failed.
- One failure, rate limit or error moves the task right in its row. Never retry: free
  limits are unpublished.
- Every oc result is checked (a test or lint run through Haiku or Hydrogen, or a paid
  review) before it counts. oc models never review.

## Model notes

- **Neon**: the best all-round Gemini, close to Opus. Takes most Gemini work.
- **Carbon**: the deepest Gemini, but glitchy and about 32% costlier than Neon. Only
  after Neon fails, with a tight spec; verify its output.
- **Hydrogen**: fast and cheap. Keep tasks small. Never UI.
- **Sol** (tight specs) and **Terra** (routine): never UI.
- Carbon, Neon and Hydrogen share one agy Gemini pool; Carbon drains it fastest.
- Every model can view images. "UI work" means writing or changing interface code; an
  image as input to a non-UI task is fine for any model.
- Never use Astra or Luna. Argon is Enterprise-only, so it is not in the fleet. Do not
  use Antigravity's own orchestrator mode; one model per task.
