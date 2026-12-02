# Questions: ask without stalling, settle without guessing

Used by `blueprint` while it drafts and by the `orchestrator` while it builds. The aim
is that the user can answer whenever they like, in chat or from their phone through
Brief, and no agent sits idle waiting.

## Format (`questions.md`)

```markdown
### Q-02 · Should entries sync between phone and web?
- impact: high              # high | low
- blocks: F-04, T-12, T-13  # what cannot be built until it is answered
- recommended: yes, through Supabase realtime
- options: yes, Supabase / local only / later milestone
- status: open              # open | provisional | answered | dropped
- asked: chat 2026-12-02; brief 8f2c1a
- answer: —

Context: one or two lines, so the user can answer without opening the repo.
```

## Impact decides what waits

| Impact | Examples | While open |
|--------|----------|------------|
| **high** | which features exist, the data model, accounts and sync, payments, the design direction, anything that changes several screens or is expensive to undo | everything in `blocks` is parked; all other work continues |
| **low** | a radius, the wording of an empty state, the order of menu items, a default sort, an icon choice | the recommended answer is used, the question gets `status: provisional`, and a `D-xx` with `status: provisional` records it |

When unsure, it is high. The design direction, the MVP cut and anything touching
security or user data are always high.

## Asking

- **In chat** when the user is in the conversation: one `AskUserQuestion` round with
  the open questions, recommended option first.
- **In Brief** as well, when tracking is `both` or `brief`, so it can be answered from
  anywhere ([brief.md](brief.md#questions)).
- Write `asked:` with where and when. Never ask the same thing twice in one place.

## Checking for answers

- Blueprint: between files and before the freeze.
- Orchestrator: between units and at session start: chat, then `brief_check_answers`.
- Record an answer the user actually gave (`status: answered`, `answer:`), add or
  update the `D-xx`, and in Brief call `brief_answer_question` only for a real answer
  from the user.
- **A provisional default the user overrides** is a change request: the tasks built on
  it reopen (untick them with a note) and the affected items are updated.
- An answer unblocks its parked items; the orchestrator picks them up in the next plan.

## Change requests

A change to a frozen blueprint, from a new Brief note, a chat message or an answer
that overturns a default:

1. **Triage** it: `fits` (adjust an existing item), `new` (new F with flows, screens,
   tests, tasks and a milestone), `conflicts` (with vision, a decision or another
   feature → a high-impact question) or `reject` (a non-goal; tell the user why and
   leave the note in Brief as is).
2. **Edit** every affected file. New tasks go into the right milestone; finished tasks
   it changes are unticked with `— reopened: <reason> (CR vN)`.
3. **Log** it: README changelog line, version + 1, a `D-xx` with the source.
4. **Check**: run `check_blueprint.py`; a large change also gets a spec review.
5. **Report**: what changed, which tasks were added or reopened, and whether the
   orchestrator's active goal is affected. Changing the goal needs the user's OK, as
   the orchestrator's goal rules say.
