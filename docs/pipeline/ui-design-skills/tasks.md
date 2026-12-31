---
status: active
---
# Two design skills
## Now
Main checkout, branch `feat/ui-design-skills`.
| Slice | Role | Brief | Folder, port | Waits for |
|---|---|---|---|---|
| 8c | runner | in chat: commit 5j, 5k, 5l and docs, push | skills, docs | commit |
| 7i | senior | in chat: issue tracker with its page, no hint about the look | `research/ui-design/dryrun/retest-issues/`, 4824 | does it choose quiet by itself? |

Decision: the films of Bobine (24 MB) stay out of git, the repo is a skills repo that people clone.

Draft PR #18 is open, CI green (9 s). Not in it: `research/ui-design/BRIEF.md` (holds a private path; delete it or clean line 50) and the retest folders.

7e and 7f stopped at a server restart on 2026-12-31 and were resumed with SendMessage. If they are gone: new senior, "read what is in the folder first and finish it".

User, 2026-12-31: agents must not play sound. Every test browser starts muted (Chromium `--mute-audio`, Firefox `media.volume_scale` 0.0); put this into each brief that touches Bobine.

Everything up to 5i is committed and pushed (c04830c), CI green.

Next: a fresh agent builds a work tool with its page from the user's kind of sentence, without a hint about the look (does it choose quiet by itself?), show it, then commit, merge, clean-up, card to the user, `status: done`. With the last commit: `skills/blueprint/references/design-system.md` asks for "one confident accent", make it follow the register. After the merge: install `ui-design` and `functional-ui-design` the way the other skills are installed, then remove `deslop-ui` (copies in `.claude`, `.codex`, `.gemini`, `.gemini/config`, `.agents`, `.config/opencode`, `.copilot`; compare with the repo version before deleting; `.claude-school/skills` is a junction to `.claude/skills`).
Waiting for the user: nothing (their view of the two courses is welcome).
## Slices
- [x] 1. Finish the synthesis with the last two site studies
- [x] 2. Dry runs, six builds: notes, streaming (asked for by the user on 2026-12-30), course (same), each with the method and bare
- [x] 3. Proof of all three pairs, results in `dryrun-findings.md`, pictures in `evidence/dryrun/`
- [x] 3c. Blind Gemini judge dropped: the user judges the builds directly, and Gemini is to be used sparingly
- [x] 4. The user judged notes and streaming; liked Dogwatch (bare) most
- [x] 5. Both skills written, example swapped so that nobody copies the streaming idea, four course rules added, README rows, validate.py clean, covers P4
- [x] 5d. No invented functions by default (user's rule), look.mjs and control fixes from the notes retest, read and accepted
- [x] 5f. Grown-up colour, the seven rules from the notes check, four unclear spots from 7c, `look.mjs` counts hues
- [x] 5h. `look.mjs`: no crash on a page covered by pictures, hidden text skipped, 4 tests pass
- [x] 5g. Motion as a required output, `assets/motion.js` with recipes, tested in three engines (test not in CI, it needs Playwright)
- [x] 6. CI: `.github/workflows/ci.yml`, first real run green on PR #18
- [x] 7. Retests with the finished skills, covers P5: notes and streaming (rechecked after fixes, two small limits noted), checked against every point in `dryrun-findings.md` and against Dogear and Dogwatch
- [x] 7c. A fresh agent planned "a habit tracker, unique and really good looking" with the skills: only known functions, no invention. Its four unclear spots went to 5f
- [x] 5j. Register first (quiet, balanced, expressive), new `quiet.md`, tried on two invoice tools (`evidence/dryrun/quiet/`), read and accepted, not committed
- [x] 5m. `deslop-ui` retired in the repo, references in orchestrator, blueprint, blueprint-audit and fleet moved, not committed
- [x] 5l. Rounder shapes by default, values by role and register, tried on Folio and Net 30 (`evidence/dryrun/quiet/*-round-*`), accepted
- [x] 5k. All eight faults from the review fixed, 21 tests pass, not committed
- [x] 5i. Last fixes from the habit tracker, `look.mjs` muted, 14 tests pass
- [x] 7f, 7g. "Redletter", a habit tracker built by a fresh agent from the skills and one sentence: no invention, one hue, movement everywhere, look accepted; faults in `dryrun-findings.md`. The prototype stays as built, as an honest result
- [ ] 8. PR, merge, clean-up
