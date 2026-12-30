# skills

Collection of useful [Claude Code](https://claude.com/claude-code) skills.

## Layout

```
skills/
├── .claude-plugin/
│   ├── marketplace.json   # lets Claude Code install this repo as a plugin marketplace
│   └── plugin.json        # plugin manifest (skills/ is auto-discovered)
├── skills/                # one folder per skill
│   └── <skill-name>/
│       ├── SKILL.md       # required: frontmatter + instructions
│       ├── references/    # optional: docs loaded on demand
│       ├── scripts/       # optional: helper scripts the skill runs
│       └── assets/        # optional: templates, files used in output
├── mods/                  # one folder per mod (each its own plugin)
│   └── <mod-name>/
│       ├── .claude-plugin/plugin.json
│       ├── hooks/hooks.json   # names the one hooks module
│       ├── hooks/register.tsx # the mod: register(on) adds hooks
│       ├── types/index.d.ts   # optional: $.state contract
│       └── tests/*.test.tsx   # optional: run by `claude plugin test`
├── template/
│   ├── SKILL.md           # starting point for new skills
│   └── mod/               # starting point for new mods
└── scripts/
    ├── new-skill.py       # scaffold a new skill from the template
    ├── new-mod.py         # scaffold a new mod and list it in marketplace.json
    ├── validate.py        # check skills' frontmatter and mods' manifests
    └── install.py         # copy/link skills into ~/.claude/skills
```

## Skills

| Skill | Description |
|-------|-------------|
| [blueprint](skills/blueprint/SKILL.md) | Turn an app idea, Brief notes and design references into a hole-free spec in `docs/blueprint/`: vision, features, flows, screens with every state, a design system with tokens, components and a reference screen, data model, architecture, decisions, questions, test plan, tasks with dependencies and routing hints, and milestone goals. `scripts/check_blueprint.py` checks coverage (every feature has flows, screens, tasks and tests; every screen every state; every UI task depends on the design system) and prints the coverage matrix, parallel waves and ready tasks; an Opus spec review finds the rest. Questions go to chat and Brief without stalling work; later notes become change requests. Sits between kickoff and orchestrator. |
| [blueprint-audit](skills/blueprint-audit/SKILL.md) | The same doc set rebuilt from an existing codebase: read-only mapping agents, `built:` and `evidence:` on every item, every gap written as a `hole:` (missing states, design drift, untested features, Brief notes never built), then the user picks which holes become a hardening milestone for the orchestrator. |
| [deslop-ui](skills/deslop-ui/SKILL.md) | Build or fix UIs so they look designed, not AI-generated, without stripping their character. Fix mode keeps what gives a UI its identity, fixes only what is broken and lifts 1–2 brand elements; build mode plans a focal point, prior art and 2 signature moves, dosed by an intensity table (confident, not loud). Rules for lists that replace cards, FAQ, anchored popover menus and row-action placement, 4px spacing, bold type hierarchy, motion and mobile; bans known AI tells (purple gradients, card overuse, emoji icons, pulsing dots, glows, eyebrows). Checks with `scripts/scan.py` and before/after screenshots. |
| [fleet](skills/fleet/SKILL.md) | Plan, split and route each task with `delegate_task` to a set model by task type across Claude (Opus 5.6, Sonnet 5.6, Haiku), Antigravity (Gemini Carbon, Neon, Hydrogen, Claude 5.5 as fallback), Codex (Sol, Terra) and OpenCode's free models for the smallest work. Native Claude 5.6 first, agy Claude 5.5 when native is out or its slots are busy. UI work only to Claude, plan approved before code. Never Astra or Luna. |
| [functional-ui-design](skills/functional-ui-design/SKILL.md) | Plan, build and check the interface of something people use again and again (app, tool, dashboard, editor, player, chat, shop, course, settings): expected functions, the known layout of the category, the core loop, states, then a walk through every control. Takes only the look from ui-design. |
| [glossary](skills/glossary/SKILL.md) | Use and curate a shared product vocabulary during development and conversation. |
| [make-glossary](skills/make-glossary/SKILL.md) | Build a project glossary from code and product documents, and add pointers to agent instructions. |
| [what](skills/what/SKILL.md) | Explain a product concept using the glossary and its implementation. |
| [kickoff](skills/kickoff/SKILL.md) | Set up a new project with few questions: reuses your global defaults (`~/.claude/kickoff/defaults.json`, updated each run), asks only the gaps, then writes a strict `CLAUDE.md` working agreement (no AI credit), `AGENTS.md`, and a monorepo structure. |
| [orchestrator](skills/orchestrator/SKILL.md) | Run a project as a non-coding orchestrator: Sonnet builders, Haiku visual QA, Opus gap auditor, own verification, agreed goal with checkable done-bars it must fully meet, round limit that asks the user, task list + optional Brief tracking (modes `markdown`, `both`, `brief`), engine `solo` or `fleet`, builds milestone by milestone from a `blueprint` when present, questions park only what they block, project facts, goal and handoff in `docs/orchestrator/`. |
| [ui-design](skills/ui-design/SKILL.md) | Give a website, landing page or app its look and character: an idea taken from its audience and subject, type, colour, real pictures and motion, with or without a reference. Invents no features. `scripts/look.mjs` takes pictures at five widths in light and dark and lists sideways overflow, small targets and weak contrast. |

## Mods

Mods change Claude Code itself (panes, bands, themes, slash commands, tool-call hooks) through a hooks module. Each one is its own plugin in this marketplace.

| Mod | Description |
|-----|-------------|
| [orchestrator-pane](mods/orchestrator-pane/hooks/register.tsx) | A two-line band above the prompt with the [orchestrator](skills/orchestrator/SKILL.md) progress at a glance (a done-bar bar, each area coloured by how far along it is, the task total) over the handoff's next step, read live from `docs/orchestrator/`. It finds that folder in the session's folder, one above it, or a git worktree's main checkout, and shows whenever it is found or the orchestrator skill starts. `/orchestrator-pane` (or the band's `▾`) opens the open bars and task sections under it and closes them again; `/orchestrator-pane <folder>` reads another project, `auto` searches again, `hide` hides the band. The command prints nothing in the chat (it answers with a toast) and runs at once, even mid-turn. Desktop and mobile draw the band as styled SVG. |

## Install

**As plugin (recommended):**

```
/plugin marketplace add MichalDakowicz/skills
/plugin install skills@michu-skills
/plugin install orchestrator-pane@michu-skills   # mod
```

From a shell: `claude plugin install orchestrator-pane --marketplace MichalDakowicz/skills`.
In the desktop app: + next to the prompt box → Plugins → Add marketplace `MichalDakowicz/skills` → Add plugin.

**Manual (copy into personal skills dir):**

```bash
python scripts/install.py            # all skills
python scripts/install.py my-skill   # one skill
python scripts/install.py --link     # symlink instead of copy (edits apply live)
python scripts/install.py --agent codex,gemini   # other agents: claude (default), codex, gemini, opencode, antigravity, cursor, copilot, agents, all
```

## Add a skill

```bash
python scripts/new-skill.py my-skill "What it does and when to use it"
```

Then edit `skills/my-skill/SKILL.md`, add a row to the table above, and run:

```bash
python scripts/validate.py
```

### SKILL.md rules

- Folder name = `name` in frontmatter, kebab-case.
- `description` says **what** the skill does and **when** to trigger it — Claude picks skills from this line alone.
- Keep `SKILL.md` focused; push long material into `references/` and point to it.

## Add a mod

```bash
python scripts/new-mod.py my-mod "What it does"
```

Then edit `mods/my-mod/hooks/register.tsx`, add a row to the Mods table, and check it:

```bash
claude plugin validate mods/my-mod
```

```bash
claude plugin test mods/my-mod
```

```bash
python scripts/validate.py
```

While developing, run a session with `claude --plugin-dir mods/my-mod`; saving the module hot-reloads it.

## License

[MIT](LICENSE)
