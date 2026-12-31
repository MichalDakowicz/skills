# Two design skills: ui-design and functional-ui-design
**Goal:** agents that load these skills make usable, characterful interfaces without a reference from the user, and get the most from references when there are some.
**Not doing:** using or copying `deslop-ui`; a component library; support for one framework only.

## Behaviour
- `ui-design`: looks of websites and UI. Concept, type, colour, imagery, motion language, landing pages, following references, critique.
- `functional-ui-design`: apps people use every day. Jobs, objects, screen map, core loop, navigation, states, input, speed, self-test in a browser. Takes its look from the direction card in `ui-design`.
- Each skill works alone and says when to load the other.
- `SKILL.md` stays short. Details sit in reference files, each opened only at the step that needs it.
- The method comes from `research/ui-design/SYNTHESIS.md`, corrected by what the dry run shows.

## Agreed with the user
- 2026-12-30: order is research, one dry run, then the skills.
- 2026-12-30: dry run is a Google Keep replacement plus its landing page, with no reference from the user.
- 2026-12-30: Gemini only as Neon and Hydrogen, used sparingly.
- 2026-12-30: do not use `deslop-ui`, do not look at `fleet`.

- 2026-12-30: no invented twist or feature unless the user asks for one. The UI of the notes retest is what the skills should reach.

- 2026-12-30: fewer and calmer colours. Alive, but for adults, not "for kids", unless the product is for children or the user asks for bright.

- 2026-12-30: more animation, in the simple places too (tabs, switches, lists), short and never in the way.

- 2026-12-31: not every design colourful. Some mono and muted like Linear or Notion, more professional, where the product asks for it.

- 2026-12-31: rounder shapes by default, in every register.

- 2026-12-31: `deslop-ui` is retired, `ui-design` takes its place.

## Decided by me
- The dry run is built twice by the same model: once from the method, once from the bare request. Without the second one nobody can say what the method adds.
- Local data only, sharing simulated and labelled: accounts are expensive and test nothing about design.
- Plain HTML, CSS and JS without a build step: a throwaway prototype that opens anywhere.
- Research goes into the public repo without third-party screenshots (`_captures/` is ignored).

## Risk
Low. Text and a throwaway prototype. Undo: revert the PR.

## Proof
- P1: the app does its core loop: type, saved, ticked, archived, undone, found, reloaded (recording).
- P2: app and landing page at 390 and 1440, light and dark where offered (screenshots).
- P3: method version and baseline side by side; a fresh judge who does not know which is which says which is better and why (output).
- P4: both skills pass `python scripts/validate.py`, and every reference file named in a `SKILL.md` exists (output).
- P5: a fresh agent that has only the finished skills makes a good result for a different subject (screenshots).
