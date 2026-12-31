# Design of the two skills (input for slice 5)

Sources in order of weight: the user's verdicts in `dryrun-findings.md`, then the method logs and the verifier's report, then `research/ui-design/SYNTHESIS.md`.

## The order that was wrong and is now fixed
For anything people use: **job, expected functions, category skeleton, core loop, then character inside that skeleton, then gap walk.** For a landing page: visitor's questions, one idea that may lead, real product shown, then checks. A rule without a procedure loses to one that has a procedure, so each of these is a step with an output, not a principle.

## functional-ui-design
`SKILL.md` (under 150 lines): when to use, the order, the output of each step, which file to open when, done-list.

| File | Opened at | Holds |
|---|---|---|
| `references/plan.md` | step 1 | job stories, expected-functions list with reasons for each "out", objects, screen map with URLs, state table |
| `references/skeletons.md` | step 2 | proven layouts by kind of app (notes, streaming, course, list tool, dashboard, chat, editor, map, shop, settings), items per screen, what must not be changed, where a departure pays |
| `references/navigation.md` | more than one screen | models, back, URLs, focus and scroll, phone and desktop |
| `references/controls.md` | building | writing fields and editors, forms, menus and hover as paths, selection, search, shortcuts, touch, popovers |
| `references/states-and-speed.md` | building | loading, empty, error, offline, saving, undo, optimistic changes |
| `references/players.md` | audio or video | player rules |
| `references/check.md` | before finishing | gap walk, scale test, width list, keyboard, self-test, how to measure |

## ui-design
`SKILL.md` (under 150 lines): when to use, with or without a reference, app or page, the order, done-list.

| File | Opened at | Holds |
|---|---|---|
| `references/direction.md` | no reference | subject to idea; translate, never depict; costume test; how loud by surface; direction card |
| `references/references.md` | reference given | fidelity, measuring, one role per reference |
| `references/type-colour-space.md` | setting tokens | faces, sizes, OKLCH roles, pairs, contrast on pixels, wide screens |
| `references/pictures.md` | any picture | the picture ladder, sources and licences, what code may draw |
| `references/motion.md` | any motion | frequency gate, times, curves, reduced motion, tested snippets |
| `references/landing.md` | landing page | order of questions, hero, proof, honesty |
| `references/critique.md` | after the first render | keep, defects, one push and what the push costs, the tell list last |

## Working together
- App: `functional-ui-design` leads, and takes only `direction.md`, `type-colour-space.md`, `pictures.md` and `motion.md` from `ui-design` at the character step.
- Landing page or website: `ui-design` leads. It opens `skeletons.md` only if visitors do a task there.
- App plus page: function first, one direction card for both, the page may be louder.

## Loudness, replaces the play score
| Surface | How loud the idea may be |
|---|---|
| Landing page, first visit, finished moment | it may lead |
| Home screen of an app | one place, content keeps its order of importance |
| Repeated task, reading, watching, writing | type, colour, feel of controls. No scenery |
| Errors with loss, payment, consent, deletion | none |

## Proof that the skills are worth having
The retests of notes and streaming, by fresh agents with only the finished skills, against every line in the user's tables **and against the bare versions** (Dogear, Dogwatch). The bare Dogwatch beat the method, so the skills have to stay light: they set the order, ask the questions the model skips and check the result. They do not replace its taste.
