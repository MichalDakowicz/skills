---
name: fleet
description: Plan the work, split it into tasks and delegate each one with delegate_task to the right model across Claude (native Opus, Sonnet, Haiku), Antigravity (Opus 5.5 and Sonnet 5.5 on their own plan limit, plus Gemini Carbon, Hydrogen, Neon) and Codex (Sol, Terra), so no subscription sits idle, while doing as little implementation yourself as possible. Splits Claude-grade work about evenly between Antigravity Claude and native Claude so neither pool sits idle. All models can view images, but UI work goes only to Claude models (Neon/Carbon for light UI work at most, never Hydrogen or Codex), never uses Astra or Luna, and falls back to a set substitute when a model is unavailable. Use when the user says "fleet", "use all the models", "keep every subscription busy", "delegate across Claude, Codex, Gemini and Antigravity", or asks to split a job between providers.
---

# Fleet

Plan the work, split it into tasks, and delegate each task with `delegate_task` to the
right model below. Do as little implementation yourself as possible. Keep every
subscription busy: native Claude, Antigravity (agy) and Codex.

## You are the orchestrator

You plan, route, integrate and report. You run almost nothing yourself: no
implementation, no test runs, no codebase sweeps, no fixes, however small. Every piece
of work is a task for a model, and it goes to the smallest one that can do it well:
Hydrogen, Haiku or Terra first, then Neon, Sonnet or Sol, and Opus or Carbon only for
what the table below reserves for them. Your own tool calls are limited to reading just
enough to plan, `delegate_task` and its follow-ups, and a final look at the result.

**You, the main model, never do a task yourself, not even a small one.** A one-line edit,
a rename, a quick grep, a test run, a typo fix: all of it is delegated. You are the best
and most expensive model, and every token you spend on work is context and usage taken
from planning and integrating. Doing it yourself "because it is faster than briefing" is
the exact mistake this rule exists to stop. If a task feels too small to delegate, it is
a Hydrogen, Haiku or Terra task.

## Balance agy Claude and native Claude

Claude-grade work can run on two separate pools: Antigravity's Claude (Opus 5.5 and
Sonnet 5.5) and native Claude (Opus, Sonnet, Haiku). Both are subscriptions the user pays
for, so **both get used, side by side, from the first task.** Native is not a reserve that
waits for agy to run dry. A native pool that ends the job untouched while agy is empty is a
routing failure, and so is the reverse.

- **Split Claude-grade tasks about evenly between agy and native.** Keep a running tally
  of how many Claude-grade tasks went to each. Send the next one to whichever has fewer.
  When several fit at once, send some to each in the same batch, not all to agy.
- **Sonnet is the default Claude model on both sides.** Keep tasks small. Use **Opus**
  (agy or native) only for the rare task that truly needs it (see the table), and
  alternate which side takes it. agy Opus 5.5 drains the shared agy Claude pool fast, so
  give native Opus the larger share of Opus work.
- **Haiku is native only** (agy has no Haiku). Prefer Hydrogen for cheap work and keep
  Haiku for mapping and test runs where its quality is needed.
- Native Claude is also the orchestrator's pool, so do not push it to the limit: if the
  user reports it running low, shift the split toward agy and Gemini, and say so.
- If one side is unavailable or out of quota, send everything to the other (see
  fallbacks) and say so in the report.

## Workflow

1. Read enough of the request and code to plan. Hand big mapping jobs to Haiku or
   Hydrogen instead of reading the codebase yourself.
2. Split the work into small, independent tasks, each with its paths, a tight spec and
   how to check it is done.
3. Call `orchestrator_capabilities` once, before the first `delegate_task`, to see which
   models are available and how each (including the agy ones) is addressed. Use the
   fallback table for any that are not.
4. Delegate with `delegate_task`, one task per call, routed by the tables below. Put
   model settings (such as Sol's high effort) in `target.options`. Run independent tasks
   in parallel across providers, so each provider has work at the same time.
5. Do not poll running tasks; follow each one's `next`. Cancel a task you no longer need
   with `task_cancel`.
6. Every change gets a cross-provider review: Claude Sonnet (agy or native, alternating)
   reviews Sol and Terra code, Sol reviews Claude code (agy or native). Each review is a new `delegate_task`. Send small
   findings to Hydrogen or Terra; do not fix them yourself.
7. Integrate, run the checks (tests via Haiku or Hydrogen), and report what each model
   did, how much went through agy vs native Claude, and what is still open.

## When to use what

| Model | Use for |
|---|---|
| **agy Opus 5.5** (rare, small tasks only) | Security/auth/data-sensitive work, design-heavy screens, anything agy Sonnet or another model failed twice. Larger hard jobs go to native Opus or Neon instead, since agy limits run out fast. |
| **agy Sonnet 5.5** | UI work, routine coding (shared with Terra), hard-ish bugs, small or medium builds, reviewing Sol and Terra code. Takes about half of the Claude-grade tasks. |
| **Native Opus / Sonnet** | The same jobs as the agy versions, on the other half. Used from the start, not only as fallback. Native Opus takes the larger and longer hard jobs. |
| **Haiku** (native) | Mapping large parts of the codebase, running tests and summarizing failures |
| **Sol** (high effort) | Multi-file non-UI builds: backend, logic, data, APIs, refactors. Reviewing Claude code. Give it tight specs. |
| **Terra** | Routine non-UI coding (shared with Sonnet): fixes, small features, contained refactors |
| **Carbon** (agy Gemini, deepest) | Non-UI work where every step needs maximum reasoning: complex distributed systems, subtle concurrency bugs, multi-repo migrations. Deepest but glitchy in practice (user's experience), and costlier than Neon (about 32% more per task per Google). Use only when Neon fails, give it tight specs, and verify its output. |
| **Neon** (agy Gemini, best all-round) | Highly capable, close to Opus but not better than it. Default Gemini for real work and the most reliable of the three: repo-level edits, debugging, refactoring, secure code generation, analysis, multi-step instructions. Takes hard non-UI work that does not strictly need Opus, ahead of Sol and Terra, which it sits beside. Still send the hardest, security-sensitive or repeatedly failed work to Opus. |
| **Hydrogen** (agy Gemini, fast) | Tests, docs, research, fact-checks, explaining code, small edits, renames, boilerplate, package upgrades, dedup, quick scripts, commit messages, quick first-pass reviews. Keep each task small. |

Source: Google's Antigravity model docs and Neon launch post. Depth order is Hydrogen (fast,
everyday) < Neon (middle, default) < Carbon (deepest but glitchy). Neon is the best
all-rounder, so it gets most of the Gemini work. Gemini 4 Argon is Enterprise only,
so it is not in the fleet. Antigravity has no Haiku (confirmed by the user). Google makes
no vision claims, but per the user every model in the fleet can view images. What differs
is UI work: Gemini does it decently (above Codex, below Claude), Codex should not.

## Antigravity quota

Antigravity tracks two separate pools, each with a weekly and a 5-hour limit:

- **Gemini pool**: Carbon, Neon and Hydrogen share it. Hard Carbon jobs drain it faster, so
  keep Carbon rare and lean on Hydrogen and Neon.
- **Claude pool**: agy Opus 5.5 and Sonnet 5.5 share it. This is the pool that spares
  native Claude. It is small, so spend it on Sonnet-sized tasks first and ration Opus 5.5.

Orchestrator mode inside Antigravity (planner Neon, Carbon or Opus 5.5; executor Hydrogen,
Neon or Sonnet 5.5) is Google's own pairing and is separate from this skill's routing. Do
not rely on it; delegate each task to a single model.

## Rules

- "Visual work" in this skill means UI work: building, styling or fixing interfaces and
  layouts. It does not mean "can the model see images". Every model in the fleet can view
  images (screenshots, mockups, diagrams): Claude, Gemini and Codex alike. Never refuse or
  reroute a task only because it contains an image.
- UI work goes to Claude models first (agy and native alternately). Neon or Carbon may
  take light UI work (simple layout fixes, small style tweaks) when the Claude pools are
  low. Hydrogen and Codex (Sol, Terra) never take UI work, though they may look at an
  image as input to a non-UI task. Design-heavy screens stay on Claude; if none is
  available, hold them.
- Never use Astra or Luna.
- Highest reasoning is not the answer to every problem. It costs a lot and usually makes
  the response worse (overthinking, drift, wasted limit). Default to medium or high in
  `target.options`. Go above that only with a concrete reason you can name, such as a
  task that already failed at high. Never use max.
- Do not leave a pool idle. If agy Claude has taken tasks and native Claude has taken
  none, the next Claude-grade task goes native.
- Spread load: when several tasks fit one model, split across Carbon, Hydrogen, Terra and
  Sol rather than queueing them on one, so no limit empties alone.

## If a model is unavailable

| Instead of | Use |
|---|---|
| agy Opus 5.5 | Native Opus, then Neon (non-UI), then Sol |
| agy Sonnet 5.5 | Native Sonnet, then Terra (non-UI) or Neon (light UI); hold design-heavy UI work |
| Native Opus | agy Opus 5.5, then Sol |
| Native Sonnet | agy Sonnet 5.5, then Terra (non-UI) or Neon (light UI) |
| Haiku | Hydrogen |
| Sol | agy Sonnet 5.5, or Neon |
| Terra | Neon, or agy Sonnet 5.5 |
| Neon | Sol, or Terra |
| Carbon | Neon (High thinking), or agy Opus 5.5 |
| Hydrogen | Neon, or Haiku (tests → Terra) |

If agy Claude runs out mid-job, move its share to native Claude and say so in the report.
If native Claude runs out, move its share to agy Claude and Gemini.
