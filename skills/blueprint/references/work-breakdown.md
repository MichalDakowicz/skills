# Work breakdown: tasks, milestones, routing, engine

## Milestones

Each milestone ends in something a user could actually use, not a layer.

| Milestone | Holds |
|-----------|-------|
| **M-01 · Walking skeleton** | design system + reference screen, app shell and navigation, the thinnest version of the core loop end to end (UI → logic → storage), the checks from `CLAUDE.md` green |
| **M-02 · MVP** | every `priority: mvp` feature, with all its screens in all states |
| **M-03 · v1** | every `priority: v1` feature |

Large apps may split M-02 into several milestones by area (for example M-02 Capture,
M-03 Organise). Keep each one at about 5–25 tasks so one orchestrator goal can finish
it. `priority: later` features get no milestone and no tasks; they stay in
`features.md` so the next change request can pick them up.

Every milestone gets five bar keys in `milestones.md` (works, looks, feels, holds,
shipped). Write them as checkable statements naming flows, screens and commands; the
orchestrator turns them into goal bars with proofs.

## Tasks

- **One verifiable slice.** A task changes something you can see or test on its own.
  Prefer vertical slices (one feature through UI, logic and storage) over horizontal
  layers. Foundations are the exception: design system, data layer, auth, app shell.
- **Size.** `s`: a handful of files, one screen or one module. `m`: up to a feature's
  worth. Anything bigger is split.
- **`done-when`** is observable: a screen in its states, a passing test, a command's
  output. It names the TP items or ac lines it proves.
- **`covers`** lists every F, S, C, E and DS item the task implements. The script uses
  it to find features and screens nobody builds.
- **`paths`** are the files the builder may touch. Keep paths of tasks that can run at
  the same time disjoint; shared files (routes, schema, tokens) belong to one task,
  and the others depend on it.
- **Tests are part of the task** that builds the feature. Separate test tasks only for
  cross-cutting suites (the e2e run of a milestone's flows, the visual pass).
- **`depends`** only on real prerequisites. Fewer dependencies mean more parallel work.

### Order inside a milestone

1. Design system and reference screen (M-01 only; every `route: ui` task depends on
   it, directly or through another task).
2. Foundations the milestone needs (schema, API skeleton, auth).
3. Feature slices, in parallel where paths do not overlap.
4. Cross-cutting tests for the milestone.

`check_blueprint.py --waves` prints the tasks grouped into waves that can run in
parallel; `--ready` prints the tasks whose dependencies are all ticked and that no
open question blocks.

## Routing hints

`route` says what kind of work a task is. The orchestrator maps it to a model through
the engine. Add `model:` only when a task clearly needs something else.

| route | Engine solo (orchestrator roles) | Engine fleet (fleet skill table) |
|-------|----------------------------------|----------------------------------|
| `ui` | Sonnet builder, using ui-design (apps: functional-ui-design leads) | Claude only, plan approved before code: Sonnet (native 5.6 first, agy 5.5 when native is out or busy), Opus for design-heavy screens |
| `logic` | Sonnet builder | Sol, Neon or Terra by size |
| `data` | Sonnet builder; Opus for migrations and security rules | Sol or Neon; Claude Opus for auth and row-level security |
| `api` | Sonnet builder | Sol or Neon |
| `infra` | Sonnet builder, user OK for anything touching production | Sol or Neon, same OK |
| `test` | Haiku runs, Sonnet writes | Haiku or Hydrogen runs, oc DeepSeek, Hydrogen or Terra writes |
| `docs` | Haiku or Sonnet | oc DeepSeek, then Hydrogen |

The fleet skill's own rules (native Claude first, agy Claude as fallback, routing
rows, UI plan first, cross-provider review) still apply in fleet mode. Its table wins where this one is less specific.

## Engine

Set `engine:` in the README, recommended in the freeze summary:

- **fleet** when the `fleet` skill is installed and `delegate_task` is available in
  the session, and the app has real non-UI work (backend, data, sync, integrations)
  to spread across providers.
- **solo** when the app is mostly UI, when fleet's tools are missing, or when the user
  says so.

A task can override it with `engine:` (for example a UI-heavy milestone in a fleet
project). The orchestrator reads both.
