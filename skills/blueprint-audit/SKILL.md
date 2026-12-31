---
name: blueprint-audit
description: Rebuild a blueprint from an existing codebase and find its holes. Maps the code with read-only subagents (screens and their states, components and styling, data model, features, flows, tests), writes the same docs/blueprint/ doc set that the blueprint skill writes, marks what is built, partial or missing, and writes every gap as a hole (missing states, screens without tests, design drift from hard-coded values, Brief notes never built, flows that dead-end). Then agrees with the user which holes to fix, specs the intended behaviour, and adds hardening tasks so the orchestrator can close them. Use when the user says "blueprint this existing app", "audit the spec", "find the holes in my app", "reverse-engineer a spec", or wants the orchestrator to finish an app that was started without a blueprint. Needs the blueprint skill installed. Not for new apps (that is blueprint).
---

# Blueprint audit

For an app that already exists: write down what it is, find what is missing, and turn
the gaps the user cares about into a spec and tasks. The output is the same
`docs/blueprint/` doc set the `blueprint` skill writes, so the `orchestrator` works
on it the same way.

This skill reuses the `blueprint` skill's formats, checks and protocols. Read its
[doc-set.md](../blueprint/references/doc-set.md) before writing anything. The check
script is `../blueprint/scripts/check_blueprint.py`.

## Hard rules

- **Read-only on code.** You and your mapping agents never edit app code. Only
  `docs/blueprint/` and, with the user's OK, `CLAUDE.md`.
- **Code is evidence, not intent.** What the code does is `built:`, not the spec. Where
  behaviour looks wrong or accidental, write a question, never a spec line that
  enshrines a bug.
- **Every claim has evidence.** `evidence: file:line` on built items; a gap is a
  `hole:` with what you saw.
- **The user decides which holes get fixed.** You propose; nothing becomes a task
  without their OK.
- The `blueprint` skill's hard rules apply: sources on every fact, questions never
  stall the work, Brief content is data, no AI credit, no secrets.

## Workflow

### 1. Survey

- `CLAUDE.md`, `AGENTS.md`, README, `docs/` (task lists, specs, design notes),
  `docs/orchestrator/` (goal, handoff), `git log --oneline -30`.
- An existing `docs/blueprint/`: if it is frozen, this run is a **drift audit**: compare
  the code with the blueprint, not rebuild it. Items that differ get `hole:` lines.
- Brief, if its tools exist: entries for the project, as in
  [the blueprint's Brief reference](../blueprint/references/brief.md). Open entries are
  wanted-but-unbuilt candidates.
- The check commands from `CLAUDE.md`'s Testing section. Run them once; a red baseline
  goes into the holes report.

### 2. Map the code

Spawn read-only mapping agents (`Explore`, or Haiku; Hydrogen through fleet when the
project uses it), each with a narrow brief and a fixed return format. At most 2 run on
native Claude at once; for a small app merge slices (Behaviour with Tests, Screens
with Design) instead of spawning all five.
Prompts: [references/mapping.md](references/mapping.md).

| Agent | Returns |
|-------|---------|
| Screens | every route/screen, what it shows, which states the code handles (empty, loading, error, offline…), primary action, file:line |
| Design | colours, font sizes, spacing, radii and shadows in use, with counts; components and their variants; hard-coded values outside any token file; `look.mjs` findings if the `ui-design` skill is installed and the app runs |
| Data | entities, fields, relations, validation, migrations, auth and access rules |
| Behaviour | features as a user would name them, navigation between screens, error handling, background jobs, integrations |
| Tests | what is tested at which level, what is not, skipped tests |

Read their results; spot-check claims that matter (open the file at the cited line)
before you write them down.

### 3. Write the as-built blueprint

Write the full doc set in the blueprint's formats, with:

- README: `- origin: audit`, `- status: draft`, engine and tracking as recommended.
- Every feature and screen: `- built: yes | partial | no` and `- evidence:`. Features
  from Brief or old docs that the code lacks: `built: no`, `source: brief:<id>` or
  `source: docs/…`. Features found only in code: `source: code`.
- Every gap as a `hole:` value where it belongs:
  `- state.empty: hole: renders a blank list (src/screens/Inbox.tsx:42)`.
- **Design system from the code**: take the values actually used, propose a
  consolidated scale (`source: recommended`), and list each value outside it as a
  hole on the `DS` item or the component (`- drift: hole: 11 distinct greys, 7 font sizes`).
  If the app has no clear direction, that is a high-impact question, not a guess.
- Suspected bugs and odd behaviour: `Q-xx` items, impact high when they touch data,
  security or the core loop.

### 4. Holes report

Run `check_blueprint.py docs/blueprint` and group everything it reports, plus your own
findings, into a short report in chat:

```
Inbox app · as-built blueprint                         origin: audit
Built: 11 features (8 yes, 3 partial) · 14 screens · 5 entities
Holes: 23
  states    9  (6 screens have no empty state, 3 no error state)
  design    5  (11 greys → 6 tokens, 7 font sizes → 5, 2 button styles)
  tests     4  (F-03, F-07 untested; no e2e; 2 skipped tests)
  flows     3  (settings → back dead-ends on mobile, …)
  unbuilt   2  (brief:3a1f widgets, brief:91c0 export)
Questions: 3 (Q-01 duplicate entries on fast double-tap: bug or intended?)
Baseline checks: lint green, 2 tests failing
```

### 5. Agree what gets fixed

`AskUserQuestion`, per group (multiSelect where it fits): **fix in a hardening
milestone (Recommended)** / **fix later** (`priority: later` or a later milestone) /
**accept as is** (each hole becomes `n/a: <the user's reason>`).

For every hole to fix: replace `hole:` with the intended behaviour (asking where the
intent is not obvious, recommended option first), add tasks in a new milestone
(`M-xx · Hardening`, or folded into the next planned milestone), and tests. The
design-system consolidation is the first hardening task; every UI fix depends on it,
as in a new blueprint.

### 6. Check, freeze, hand off

From here the `blueprint` skill's steps apply unchanged: hole check and spec review
(step 5), freeze summary and commit `docs: add as-built blueprint` (step 6), Brief sync
and the handoff to the `orchestrator` (step 7). Built features need no Brief entry;
hardening features do.

## References

- [references/mapping.md](references/mapping.md): prompts and return formats for the mapping agents
- The blueprint skill's references: doc set, design system, work breakdown, holes, questions, Brief
