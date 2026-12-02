# Doc set: formats and ID rules

Every file in `docs/blueprint/` uses the same small grammar, so
`scripts/check_blueprint.py` can cross-check them and the orchestrator can read them.

## Grammar

- **An item** is a heading `### <ID> · <title>` (`##` to `####` all work), followed by
  field lines `- key: value`. The item ends at the next heading.
- **Keys** are lowercase (`priority`, `state.empty`, `done-when`). A key may repeat;
  repeated keys form a list (`- ac:` once per acceptance criterion).
- **Lists of IDs** are comma-separated: `- screens: S-01, S-04`. `—` or `none` means empty.
- **`n/a`** is allowed where a field cannot apply, but always with a reason:
  `- state.offline: n/a: app has no network`.
- **`hole:`** marks a known gap: `- state.empty: hole: renders a blank list`. The check
  fails on every `hole:` until it is replaced by the intended behaviour (with a task)
  or by `n/a: reason`. `blueprint-audit` writes these; you may too while drafting.
- **`built: yes | partial | no`** and **`evidence: file:line`** describe existing code
  (`blueprint-audit`). A feature or screen with `built: yes` needs no task, but still
  needs tests.
- Free text (paragraphs, numbered steps, wireframes in code fences) may follow the
  fields; the script ignores it.
- **IDs** never change and are never reused. A removed item stays with
  `- status: removed` and a reason.

| Prefix | Item | File |
|--------|------|------|
| `F-01` | feature | features.md |
| `FL-01` | flow | flows.md |
| `S-01` | screen | screens.md |
| `DS` | design system foundations (one item) | design-system.md |
| `C-01` | component | design-system.md |
| `E-01` | entity | data-model.md |
| `D-01` | decision | decisions.md |
| `Q-01` | question | questions.md |
| `TP-01` | test | test-plan.md |
| `T-01` | task | tasks.md |
| `M-01` | milestone | milestones.md (and the section headings of tasks.md) |

`source:` values: `user`, `brief:<entry id>`, `ref:<reference name>`, `recommended`,
`recommended, accepted YYYY-MM-DD`.

---

## README.md

```markdown
# Blueprint: {{app name}}

- status: draft | review | frozen
- version: 1
- engine: solo | fleet
- tracking: markdown | both | brief
- brief-project: {{Brief project id | none}}
- next: M-01

One-paragraph pitch.

| File | Holds |
|------|-------|
| [vision.md](vision.md) | … |
… (one row per file)

## Changelog
- v1 YYYY-MM-DD: frozen (N features, M screens, K tasks)
```

## vision.md

Free text, short (one screen): pitch in one sentence; who it is for (1–3 user types,
each with what they want); the problem; the **core loop** (what a user does again and
again); **non-goals** (what this app will not do, so change requests can be rejected
against it); what success looks like for the user.

## features.md

```markdown
### F-03 · Quick add from anywhere
- priority: mvp            # mvp | v1 | later
- milestone: M-02          # not needed for priority later
- entities: E-01
- source: brief:8f2c1a
- ac: typing in the quick-add box and pressing Enter creates an entry at the top of the list
- ac: an empty input does nothing and shows no error
- ac: the new entry survives a reload
- brief: 8f2c1a            # added at Brief sync

Why: one line, from the user's point of view.
```

Acceptance criteria (`ac:`) are observable: a user action and a visible result.

## flows.md

```markdown
### FL-02 · Capture a thought on the phone
- features: F-03, F-05
- screens: S-01, S-03
- errors: offline → entry queued with a "waiting to sync" mark; save fails → inline retry
- entry: home screen widget or app launch

1. User opens the app (S-01, state default).
2. …
```

Every flow names its error paths (`errors:`), or `n/a: reason`.

## screens.md

The file starts with the states every screen must answer, outside any item:

```markdown
- required-states: default, empty, loading, error
```

Add the states the app needs (`offline`, `first-run`, `signed-out`, `read-only`).
Themes and breakpoints come from the design system and are not repeated per screen.

~~~markdown
### S-01 · Inbox
- purpose: see and triage today's captured thoughts
- components: C-01, C-04, C-07
- primary-action: quick add
- state.default: list of entries, newest first, grouped by day
- state.empty: "Nothing here yet" + quick-add box focused, no illustration
- state.loading: 6 skeleton rows at list height, no spinner
- state.error: inline banner "Couldn't load. Retry" above the list, cached rows stay
- state.offline: n/a: local-first, list always available
- copy.title: Inbox

```text
desktop                          mobile
+---------+------------------+   +-----------------+
| nav     | Inbox      [+]   |   | Inbox       [+] |
|         | ---------------- |   | --------------- |
```
~~~

Copy is final, not placeholder. Every `state.*` value says what the user sees.

## design-system.md

One `DS` item, then references, then components. Rules for what goes in it:
[design-system.md](design-system.md).

```markdown
### DS · Foundations
- direction: calm ledger: quiet chrome, bold numbers, one blue accent
- references: Things 3 (spacing, calm), Linear (list density, keyboard)
- signature-moves: heavy tabular numbers; accent full stop in the wordmark
- themes: light, dark
- breakpoints: 375, 768, 1280
- font: Inter (UI), JetBrains Mono (numbers)
- type-scale: 12, 14, 16, 20, 28, 40
- spacing: 4, 8, 12, 16, 24, 32, 48
- radius: 6 (controls), 10 (panels)
- accent: #2F6BFF (light), #5B8CFF (dark)
- neutrals: #0B0D12 … #F7F8FA (9 steps, listed below)
- danger: #D93A3A
- elevation: none on lists; one shadow for popovers
- motion: 120ms ease-out for state changes, no bounce
- icons: Lucide, 1.5px stroke, 16/20px

### C-04 · List row
- variants: default, compact
- states: default, hover, focus, selected, dragging, disabled
- tokens: spacing 12/16, radius 6, accent on selected left edge
```

## data-model.md

```markdown
### E-01 · Entry
- fields: id (uuid), text (string, 1–2000), created_at, project_id → E-02, state (open|done|parked)
- rules: text is trimmed; deleting a project archives its entries, never deletes them
- owner: user (row-level: owner only)
```

## architecture.md

Free text with short sections: stack (from `CLAUDE.md`), modules and their boundaries,
where state lives, APIs (endpoint list or contract), auth, sync/offline, background
jobs, third-party services, environments. No secrets, no personal hosts.

## decisions.md

```markdown
### D-04 · Sync uses Supabase realtime
- status: final            # final | provisional | superseded
- source: user
- date: 2026-12-02
- answers: Q-02
- supersedes: —

One or two lines of reasoning.
```

## questions.md

Format and rules: [questions.md](questions.md).

## test-plan.md

```markdown
### TP-03 · Quick add end to end
- covers: F-03, S-01
- level: e2e               # unit | integration | e2e | visual | manual
- how: built-in browser: add, reload, entry still first; empty input does nothing
```

Every screen is also covered by the **visual pass** (`- covers: S-xx` with
`level: visual`): each state × each theme × each breakpoint, compared to the reference
screen. One TP item may cover several screens.

## tasks.md

Section headings are milestones; each task is a checkbox line, so the orchestrator
ticks it and the orchestrator-pane mod counts it. Fields are indented under it.

```markdown
## M-01 · Walking skeleton

- [ ] **T-01** · Design tokens, base components and reference screen
  - covers: DS, C-01, C-04, S-01
  - route: ui
  - size: m
  - depends: —
  - paths: packages/tokens/**, apps/web/src/components/**, apps/web/src/screens/Inbox*
  - done-when: S-01 renders in all required states, both themes, 375 and 1280, from tokens only; user approved it
- [ ] **T-02** · Entry storage and list query
  - covers: E-01, F-01
  - route: data
  - size: s
  - depends: —
  - paths: apps/web/src/data/**
  - done-when: entries persist across reload; unit tests for trim and ordering
```

Keys: `covers`, `route` (`ui`, `logic`, `data`, `api`, `infra`, `test`, `docs`),
`size` (`s` or `m`; split anything bigger), `depends`, `paths`, `done-when`. Optional:
`engine` (`solo` | `fleet`, overrides the README for this task), `model` (a hint such
as `agy-sonnet`, `sol`, `haiku`). When a task is done the orchestrator ticks it and
appends `— verified: … (sha)` to the checkbox line, as its tracking rules say.

## milestones.md

```markdown
### M-01 · Walking skeleton
- goal: the inbox runs end to end on web with the final look: add, list, reload
- works: add and list entries on web; data survives reload; all checks green
- looks: S-01 matches the reference screen in every state, both themes, 375 and 1280
- feels: keyboard: focus lands in quick add; Enter adds; visible focus rings
- holds: empty and over-long input handled; gap audit has no blocker or major
- shipped: committed, PR open, tasks ticked, no TODO in scope
```

The five bar keys are the orchestrator's goal areas (Works, Looks, Feels, Holds up,
Shipped). The orchestrator turns them into `goal.md` bars with proofs when it starts
the milestone, and the user approves them there.
