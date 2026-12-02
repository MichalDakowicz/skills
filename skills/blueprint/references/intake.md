# Intake: survey, "what I understood", question rounds

## Raw material, in order of weight

1. What the user said in this conversation.
2. Brief entries for the project, including notes, answered questions, docs and
   pictures ([brief.md](brief.md)).
3. Design material in the repo and the references the user names.
4. `CLAUDE.md`: stack, platforms, testing methods, rules. The blueprint never
   contradicts it; if it must, that is a question.
5. Prior art you know: 1–3 established products per main screen type. Use their
   conventions for layout and actions; do not invent layout for a solved problem.

Read every open Brief entry. Ideas often hide in one-liners ("would be nice if it
remembered the last project"). Each becomes a candidate feature, a design note, a
question or a non-goal, and keeps its `brief:<id>` as its source.

## The "what I understood" block

Show it in chat before any question round. Keep it to one screen:

```
Tally: a counter app for habits you track by hand.          (user + brief:3a1f)
For: people who count things during the day (reps, cups, pages).
Core loop: open → tap the counter → see today's total and the streak.
Candidate features (12):
  mvp?  counters with +/−                    brief:3a1f
  mvp?  daily reset with history             user
  v1?   themes per counter                   brief:91c0
  ?     widgets                              brief:77d2 (platform unclear)
References: Streaks (layout), Things 3 (calm), your screenshot brief:5b10
Gaps: accounts? sync between phone and web? what happens at midnight in another zone?
```

The user corrects it in a sentence or two; then the question rounds cover the gaps.

## Question rounds

At most three `AskUserQuestion` calls, up to four questions each, the most important
first. Every question has a recommended option, marked "(Recommended)" and placed
first. Skip any question the material already settles. Skip a whole round if nothing
in it is open.

**Round 1: Product**
- Who is it for, if the material leaves it open.
- The core loop, if there are two plausible ones.
- The MVP cut (multiSelect over candidate features; recommended = the smallest set
  that makes the core loop work end to end).
- Platforms, if `CLAUDE.md` does not say.

**Round 2: Design**
- "Which references should it look and feel like?" Options: the references you found,
  "I'll paste links or screenshots", "propose directions". Pasted references get a line
  each in `design-system.md`: what to take from it (spacing, density, colour, type,
  motion), and what not to take.
- With no references: 2–3 **directions**, each with a name, 1–2 prior-art apps, the
  accent and type mood, and one sentence on why it fits the users. Recommended = the
  one closest to the core loop.
- Theme support (light, dark, both) and the leading platform when the layouts differ.

**Round 3: Data and edges** (only those that apply)
- accounts and sign-in; sync between devices; offline; sharing or collaboration;
  roles; payments; notifications; import/export; data deletion and retention.

Everything not asked gets a recommended default, is written into the docs with
`source: recommended`, and appears in the freeze summary, where the user can change it.

## When the user is away or prefers async

Put the same questions into Brief ([brief.md](brief.md#questions)), record each in
`questions.md`, and keep drafting with the recommended answer marked `provisional`.
High-impact questions park only what they block
([questions.md](questions.md)). Check for answers between files and before the freeze.
