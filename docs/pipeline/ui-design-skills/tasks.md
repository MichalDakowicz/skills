---
status: active
---
# Two design skills
## Now
Main checkout, branch `feat/ui-design-skills`.
| Slice | Role | Brief | Folder, port | Waits for |
|---|---|---|---|---|
| 7a | verifier | briefs/7-verifier.md, notes | `research/ui-design/dryrun/retest-notes/`, 4830 | proof |
| 5e | runner | in chat: README ui-design row, commit skills and docs, push | README, skills, docs | commit |
| 7b | senior | briefs/7-retest.md, streaming | `research/ui-design/dryrun/retest-streaming/`, 4822 | build |

Draft PR #18 is open, CI green (9 s). Not in it: `research/ui-design/BRIEF.md` (holds a private path; delete it or clean line 50) and the retest folders.

7a and 7b stopped at the 5-hour limit and were resumed with SendMessage. If they are gone: new senior, same brief, "read what is in the folder first and finish it".

Next: verifier for the two retests against `dryrun-findings.md`, fix the skills with what the retests show, blind Gemini judge, card to the user, merge.
Waiting for the user: nothing (their view of the two courses is welcome).
## Slices
- [x] 1. Finish the synthesis with the last two site studies
- [x] 2. Dry runs, six builds: notes, streaming (asked for by the user on 2026-12-30), course (same), each with the method and bare
- [x] 3. Proof of all three pairs, results in `dryrun-findings.md`, pictures in `evidence/dryrun/`
- [ ] 3c. One blind Gemini judge for old and new versions together, after the retests, covers P3
- [x] 4. The user judged notes and streaming; liked Dogwatch (bare) most
- [x] 5. Both skills written, example swapped so that nobody copies the streaming idea, four course rules added, README rows, validate.py clean, covers P4
- [x] 5d. No invented functions by default (user's rule), look.mjs and control fixes from the notes retest, read and accepted
- [x] 6. CI: `.github/workflows/ci.yml`, first real run green on PR #18
- [ ] 7. Retests with the finished skills, covers P5: notes and streaming, checked against every point in `dryrun-findings.md` and against Dogear and Dogwatch
- [ ] 8. PR, merge, clean-up
