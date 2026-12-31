# Mapping agents: prompts and return formats

Each agent starts cold and is read-only. Give it the repo root, its slice of the
question, and the exact return format, so the results can go into the doc set without
rework. Fill `{{…}}`. Run at most 2 at once on native Claude.

Shared header for every prompt:

```
You are a read-only MAPPER on {{app}} at {{root}}. Do not edit, create or delete files,
and do not run anything that changes state (no installs, no migrations, no dev server
restarts). Read CLAUDE.md first. Cite every claim as path:line. If you are not sure,
say "unsure" rather than guess. Skip node_modules, build output and vendored code.
```

## Screens

```
Map every screen / route / page / view of the app.

For each one return:
  - name and route (or entry point), path:line of the component
  - purpose in one line, as a user would put it
  - primary action
  - components used (the app's own, not library internals)
  - states the code handles, each with path:line: default, empty, loading, error,
    offline, signed-out, first-run, permission denied. For each state it does NOT
    handle, say what happens instead (blank list, spinner forever, crash, raw error)
  - copy that looks like a placeholder ("Lorem", "TODO", "Title here")
  - how it behaves at narrow widths (responsive code present or not)
Then list navigation: which screen leads to which, and screens nothing links to.
```

## Design

```
Map the visual system actually in use.

Return:
  - token / theme files, if any (path), and whether components use them
  - colours in use: each distinct value with its count and 2 example locations;
    mark the ones not coming from a token
  - font families, font sizes, font weights, line heights: distinct values with counts
  - spacing values (margin, padding, gap): distinct values with counts; off a 4px grid?
  - radii, shadows, z-index values, transition durations: distinct values with counts
  - themes: light/dark support, and where a component ignores the theme
  - components: each with its variants and the interaction states it styles
    (hover, focus, active, disabled, selected); duplicates that do the same job
  - icon set(s) in use; emoji used as icons
{{if ui-design is installed and the app is running: also run
`node {{ui-design dir}}/scripts/look.mjs {{url}} {{outDir outside the repo}}` on the main screens
and include its findings verbatim}}
```

## Data

```
Map the data layer.

Return:
  - entities / tables / collections: fields with types and constraints, relations
  - validation rules and where they live (client, server, database)
  - migrations: list, and any that look unapplied or out of order
  - auth: how users sign in, sessions, what is protected, access rules (row-level
    security, role checks) and entities that have none
  - where data is cached or persisted on the client, sync and offline handling
  - destructive operations (delete, overwrite) and whether they confirm or can undo
```

## Behaviour

```
Map what the app does, as features a user would name.

Return:
  - features: name, one-line description, entry screen, path:line of the main logic;
    mark half-built ones (stubs, disabled code paths, feature flags off, TODOs)
  - flows: for each main feature, the steps a user takes across screens, and what
    happens on failure at each step (handled / swallowed / crashes)
  - background work: jobs, timers, listeners, sync loops
  - integrations: external services and what breaks if they are down
  - behaviour that looks unintended (double submits, race conditions, stale state),
    as "suspected", with path:line
```

## Tests

```
Map the tests.

Return:
  - test commands from package manifests and CLAUDE.md
  - per feature or module: unit / integration / e2e / visual tests that exist (paths)
  - features and screens with no tests
  - skipped, focused (.only) or commented-out tests
  - flaky signs: sleeps, retries, network calls in unit tests
Do not run the tests; the auditor runs the checks itself.
```

## After they return

- Merge overlapping results; the Screens and Behaviour maps together give the flows.
- Open the cited file for anything that becomes a `hole:`, a high-impact question or a
  `built: yes` on a core feature. Agents misread; the blueprint must not.
- Note what no agent covered (a platform, a package) and map it yourself or with one
  more agent before writing the doc set.
