# Holes: the coverage check and the spec review

A hole is anything a builder would have to invent, or that nobody would build. Two
passes find them: a script for the mechanical ones, an Opus reviewer for the rest.

## 1. The script

```bash
python <blueprint skill dir>/scripts/check_blueprint.py docs/blueprint            # holes, exit 1 if any
python <blueprint skill dir>/scripts/check_blueprint.py docs/blueprint --matrix   # feature coverage table
python <blueprint skill dir>/scripts/check_blueprint.py docs/blueprint --waves    # parallel task waves
python <blueprint skill dir>/scripts/check_blueprint.py docs/blueprint --ready    # tasks that can start now
```

What it checks:

| Area | Errors |
|------|--------|
| IDs | duplicates; references to IDs that do not exist |
| Features | an `mvp`/`v1` feature without a milestone, a flow, a covering task, a test, or `ac:` lines; a covering task in a later milestone than the feature |
| Flows | no `features`, `screens` or `errors` |
| Screens | not reached by any flow; a required state missing, empty, or `n/a` without a reason; no `components`; no `purpose`; no task covers it; no test covers it |
| Design system | no `DS` item; missing `direction`, `references`, `signature-moves`, `themes`, `breakpoints`, `font`, `type-scale`, `spacing`, `radius`, `accent`; a component without `states` |
| Tasks | missing `covers`, `route`, `size`, `done-when`, `paths`; size other than s/m; unknown route; dependency cycle; a dependency in a later milestone; a `ui` task that does not depend on the DS task; the DS task not in the first milestone |
| Milestones | no `goal`, or a missing bar key (`works`, `looks`, `feels`, `holds`, `shipped`) |
| Questions | an open high-impact question that blocks nothing; a provisional one without `recommended` |
| Text | `{{`, `TODO`, `TBD`, `FIXME`, `lorem`, `???` anywhere; any value starting with `hole:` |

Features and screens marked `built: yes` (from `blueprint-audit`) need no task, but
still need a test.

Warnings (printed, not failing): a component no screen uses, an entity no feature or
task uses, a feature with no entities.

## 2. The spec review

When the script passes, run one Opus subagent, read-only:

```
You are a SPEC REVIEWER for {{app}}. Read every file in {{root}}/docs/blueprint/ and
CLAUDE.md. Do not edit anything. Your job: find what a builder would have to invent,
and what would make the finished app broken, inconsistent or ugly.

Hunt for:
- flows that dead-end, loop, or skip a step (how does the user get back? what after
  success? what on cancel?)
- states the screens do not describe: first run, after deleting the last item, very
  long text, hundreds of items, slow network, permission denied, session expired
- data the screens show that the data model does not hold, or rules the model
  states that no screen enforces
- features whose acceptance criteria cannot be observed or contradict each other
- auth, privacy and security gaps: who can see and change what; deleting an account
- cross-device and offline behaviour the architecture claims but no flow describes
- design-system holes: a screen that needs a component, state or variant not listed;
  colours or sizes outside the tokens; two screens that solve the same thing
  differently; copy in more than one voice
- tasks that are too big, missing, in the wrong order, or whose paths overlap with a
  task that can run at the same time
- milestones that do not end in something usable, or bars that cannot be proven
- anything that contradicts vision.md (scope creep) or decisions.md

Return a numbered list:
  N. [blocker | major | minor] title
     Where: file and ID
     Hole: what is missing or contradicts what
     Fix direction: what the spec should say (not code)
Do not pad the list. If something is fine, leave it out.
```

Fix blocker and major findings in the docs (new items keep the ID rules), rerun the
script, and repeat the review when the fixes were large. At most 3 rounds; then show
the user what remains and ask. Minor findings are fixed when cheap, otherwise listed
in the freeze summary.

## Common holes to check yourself while drafting

- Every list has empty, loading, error, one item, many items, and very long items.
- Every destructive action has a confirmation or an undo, and says which.
- Every form has validation messages, a disabled state while saving, and what happens
  on failure.
- Every screen says what happens on the narrowest breakpoint.
- Sign-in, sign-out, session expired, account deletion and data export, when there
  are accounts.
- First run: what the user sees before they have any data.
- Settings: every setting named in a feature appears on a screen.
