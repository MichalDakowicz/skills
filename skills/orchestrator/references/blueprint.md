# Building from a blueprint

`docs/blueprint/` is written by the `blueprint` skill (new apps) or `blueprint-audit`
(existing apps). Its formats are in the blueprint skill's
[doc-set.md](../../blueprint/references/doc-set.md). This file says how the
orchestrator uses it.

## The check script

`check_blueprint.py` lives in the blueprint skill's `scripts/` folder. If you do not
know where it is installed, find it (Glob `**/blueprint/scripts/check_blueprint.py`
under the user's Claude folder or the plugin folders). Run it from the project root:

| When | Command |
|------|---------|
| session start, after any edit to the blueprint | `python <path>/check_blueprint.py docs/blueprint` |
| planning units | `… --ready --milestone M-xx` |
| deciding what runs in parallel | `… --waves` |
| recaps and the goal review | `… --matrix` |

Holes at session start are reported to the user before any unit starts. They are
fixed in the blueprint (by the rules of the blueprint skill), not worked around in code.

## First run

Pre-fill `project.md` from the blueprint README and confirm it with the user:

| `project.md` | From |
|--------------|------|
| Design source | `docs/blueprint/design-system.md`, `screens.md`, and the reference screen once approved |
| Task list | `docs/blueprint/tasks.md` |
| Brief | `brief-project:` |
| Engine | `engine:` |
| Tracking | `tracking:` |

## Goal per milestone

The README's `next:` names the milestone. Draft its goal from `milestones.md`:

- Statement: the milestone's `goal:`.
- In scope: the tasks under its `## M-xx` section. Not in this goal: later milestones.
- Bars: its `works`, `looks`, `feels`, `holds` and `shipped` lines, each made
  checkable with a proof. Add one Looks bar per screen the milestone touches ("S-03 in
  every required state, both themes, every breakpoint, matches the reference") and one
  Works bar per TP item it covers.
- The user approves it as usual. When it is achieved, set `next:` to the following
  milestone.

## Units

One task is one unit. Pick from `--ready`; tasks in the same wave with disjoint
`paths` may run as parallel builders in worktrees.

**Builder input** (add to the builder prompt in [roles.md](roles.md)):

- the task's `done-when`, as the acceptance criteria, and its `paths`, as the allowed
  paths;
- the full text of every item in `covers`: features with their `ac:` lines, screens
  with every `state.*`, copy and wireframe, components with variants and states,
  entities with their rules;
- the `DS` foundations, and the reference screen once it exists;
- the decisions that touch these items.

Builders build only what these items say. Anything they need that the items do not
answer is a question, not an invention.

## The design-system task

The task that covers `DS` comes first. When it passes your checks, the tester
screenshots the reference screen in every required state, both themes and every
breakpoint, and you show them to the user. **No other `route: ui` task starts until
the user approves it.** Record the approval as a decision and add
`- reference: <path to the screen or screenshots>` to the `DS` item. From then on the
tester compares every screen with it.

## Closing a unit

- Tick the task in `tasks.md` with the evidence and sha, as [tracking.md](tracking.md)
  says.
- When every task covering a feature is ticked, the feature is built: finish its Brief
  entry (tracking `both`).
- Tick goal bars as usual.

## Gaps found while building

- **A builder's QUESTIONS** and spec gaps found by the tester or auditor that the
  blueprint does not answer become `Q-xx` items in `docs/blueprint/questions.md`
  (impact high or low), asked per [the question rules](../SKILL.md#questions-while-building).
- **A missing state, flow or component** is a hole in the blueprint: add it there
  (with `hole:` until the user settles it), rerun the check, then build it.
- **New Brief notes and new ideas** are change requests: triage them by the blueprint
  skill's rules ([questions.md](../../blueprint/references/questions.md#change-requests))
  before they become units. Changing the active goal still needs the user's OK.
