# Mothlight: a programming course

A free JavaScript course that runs in the browser, and its landing page. Marks: [E] evidence, [I] inferred, [A] assumption, [?] open.

## 1. Field, read in about 20 minutes

- Learners finish guided tracks and still cannot start a program alone. They "follow instructions to win the prize". [E: HN 3951154, 8673348]
- What they praise: no installation, starts at once, gets past the blank screen, builds muscle memory. [E: HN 14441737, 3483481, 5469998]
- 30 tutorials compared: most give practice with instant feedback, few say **when and why** to use an idea, few adapt to what a person knows. The paper asks for precise, contextual feedback. [E: Kim and Ko, SIGCSE 2017]
- Worked examples that lose support step by step beat a blank page. Checks of understanding every few minutes. New ideas in small numbers, because working memory is small. [E: Wilson, *Teaching Tech Together*, ch. 2 to 4]
- Lost streaks and guilt messages drive people away; a day missed for travel wiped 1,000 days. [E: HN 40903998, 13298636, 31969282]
- Beginner errors that stop people most: a name typed two ways, an open bracket, a lost quote, a text "5" added to a number, a loop that never ends. [I: from teaching literature, not measured here]
- How the known products run the loop: text left, editor right, Run, green tick, next (Codecademy, freeCodeCamp, Boot.dev, Brilliant). It is the convention, so the skeleton stays. [I]
- Comments are 2012 to 2024 and one site's readers. Teen voices are missing. [?]

**Clichés of the landing pages:** "Learn to code" plus an AI promise; learner counts and employer logos; three path cards; salary table; wizard, robot or bear mascot; XP, leagues and streaks; sale countdown; dark navy or purple with a neon accent; code window with three dots. [E: pages of Boot.dev, Scrimba, freeCodeCamp, Exercism, Brilliant, read 2026-12-30; colours from memory]

## 2. Function plan

**Job stories**
1. When I have fifteen minutes, I want to be in the next exercise at once, so I can learn before the time is gone. [I]
2. When my code breaks and I do not know why, I want to see where and in words I understand, so I can fix it myself and not feel stupid. [E: feedback gap above; feeling is A]
3. When I come back after two weeks, I want my code and place as I left them, with no telling-off, so I can go on. [E: streak complaints]

Decides: opening means the next step; error help is the best-made part; no counts of days anywhere.

**Objects:** Course > Unit > Lesson > Step (read, guess, write). Each step holds **my code**. Each kind of error is a **Moth**, with the line of mine it last landed on. Settings.
Decides: three places in the header (Course, Moths, Blank sheet) and no more.

**Core loop** (many times an hour): read the task, type, run, read the result, change, run, go on.

| Step | Keys | Decisions | Cut |
|---|---|---|---|
| Open app | 0 | 0 | no home screen, straight to the step |
| Start typing | 0 on desktop, 1 tap on phone | 0 | editor has focus on write steps |
| Run | Ctrl+Enter | 0 | same button, same place on every step |
| Fix | typing | what to change | moth on the line, sentence under it |
| Go on | Ctrl+Enter again | 0 | the Run button becomes Next when all goals are met |

**Screens:** `#/l/<lesson>/<n>` step; `#/l/<lesson>/end` stopping place; `#/course`; `#/moths` and `#/moths/<id>`; `#/sheet` blank sheet; `#/rest` done for today. Settings is a dialog.

**Breadboards**
- Write: [task, goals] > type > (Run) > all goals met: (Next) | error: moth on line, what happened, try this > (Run) | stuck: (Hint) x2-3 > (Show a solution) > (Put it in the editor).
- Return: open > the step I was on, my code in it > ... > last step (Next) > [stopping place] > (Next lesson) or (Done for today) > lamp out.

**States of the step screen**

| State | Question | First | Second | Third | Left out |
|---|---|---|---|---|---|
| Fresh | what do I do? | task sentence | goals | editor with starter | progress in per cent |
| Running | did it hear me? | button "Running" after 150 ms | old output dimmed | | spinner |
| Error | where, what, now what? | moth on the line | sentence in plain words | the browser's own message, small | red screen, "wrong" |
| Ran, goal open | what is different? | goal that is open, wanted and got | output | hint | score |
| Endless loop | did I break it? | "I stopped it after 2 seconds, nothing is broken" | the loop line | what to check | |
| Done | what next? | Next in the same spot | why this is useful | | confetti |
| Changed since run | is this output still true? | "from before your last change" | | | clearing it |
| Cannot save | will I lose it? | loud bar with what to do | | | silence |
| Return | am I in trouble? | the step, my code | | | days away |

The sheet of code is the anchor. It never moves between states.

## 3. Concept

**Mined:** relay, logbook, tape, desk-checking with a pencil, punched cards, loom, plotter, turtle, stepping line by line, brackets, stack, printout, "off by one", "it works on my machine", the feared red text. Maker fact: in 1947 the operators of the Harvard Mark II taped a moth into the logbook, "First actual case of bug being found". The word was older: Edison used it in 1878. [E: Wikipedia, Bug (engineering)]

| # | Family | Candidate | Filter |
|---|---|---|---|
| 1 | object | pen plotter that draws exactly what it is told, because a computer does what you wrote, not what you meant | stays |
| 2 | place | signal box that sets one route, because an `if` is a set of points | out: silent on text, lists, values |
| 3 | ritual | pencil that runs the program first, because programmers once desk-checked by hand | stays |
| 4 | object | loom that weaves a row per pass, because punched cards were a stored program | stays |
| 5 | publication | service manual that pulls a line apart, because reading code is knowing each mark | stays |
| 6 | creature | **moth that lands on the line that broke, because the first bug in a computer's logbook was a real one** | stays |
| 7 | screen tradition | music tracker that loops, because a loop can be heard | out: useless with sound off in class |

```
2026-12-30T16:53:38.232Z survivors: plotter | pencil desk-check | loom | service manual | moth -> drawn 5 moth
```
Fit: the moment that makes beginners quit is the error, and this puts the most character there. A moth on a sheet is something to look at and name, not a mark of failure.

## 4. Direction card (updated after building)

- **Concept line:** a moth that lands on the line that broke, because the first bug in a computer's logbook was a real one.
- **Physical rule:** on this page, code is a sheet hung under a lamp at night. What goes wrong lands on it, can be looked at, and leaves when it is fixed.
- **Route:** C, a cast (twelve moths from one drawing system). Support: J, voice.
- **Each wing shows its error:** open bracket, two loose quote marks, rings for the endless loop, see-through wings for `undefined`, two halves that do not match for a wrong kind. The picture helps to recognise the error.
- **Signature in five places:** on the broken line; in the explanation under it; the Moths guide; the lamp and its cord (the light switch); the end of a lesson, where its moth sits at full size, and Done for today, where the lamp goes out.
- **Goes plain to pay for it:** one text face, one button shape, no cards inside cards, no icons beside headings, no gradients except lamplight, no second mascot.
- **Colour:** night olive and hawk-moth pink. The elephant hawk-moth is olive and pink [E: Wikipedia]; the field is navy and purple. Job of pink: "where your hand goes next". Errors are not red.

| Pair | OKLCH | Ratio |
|---|---|---|
| text on night | .945 .022 108 on .225 .032 118 | 14.5 |
| muted on night | .77 .034 112 | 8.3 |
| pink on night | .77 .145 355 | 7.7 |
| ink on sheet | .24 .03 120 on .968 .014 105 | 14.9 |
| muted on sheet | .47 .03 118 | 6.2 |
| white on pink button | .99 .006 100 on .50 .19 357 | 6.5 |
| text on unlit sheet | .93 .02 108 on .265 .026 118 | 12.4 |
| ink on day ground | .24 .035 122 on .885 .036 122 | 11.7 |

- **Light:** Lamp (dark room, lit sheet; default), Dark (lamp off), Day. Three scenes, lit again, not swapped.
- **Type:** Grenze 700 for headings and moth names: a pen-cut face between roman and blackletter, narrow, with a hooked g. Atkinson Hyperlegible Next for text and Mono for code, because telling 0 from O and 1 from l is part of learning to code. All OFL.
- **Motion personality:** a moth: quick, slightly off course, then completely still. Flight only when it means something: the first time a kind lands, and when it is fixed. A kind met before is simply there.
- **Play level:** S 1 (effort lost), M +1, A +1, C +1. Peak = clamp(2+1+1+1-1) = 4, brought down to 3 for minors. Loop: many runs an hour, cap 1. Landing page: 3.
- **Voice:** a calm person beside you with a torch. Says what happened, where, what to try. Never "oops", never "wrong".
- **Left out on purpose:** points, streaks, ranks, days, certificates, learner numbers, sound, accounts, sharing, AI chat, ordering puzzles.
- **Cover test:** "You still know it is us because of the moth sitting on a line of code on a lit sheet."

**Course:** Unit 1, "Making the computer do things", 8 lessons, all real. Units 2 to 5 are an outline marked "not written yet".
**Landing page order:** what it is and try it (hero, live broken line) > what landed (twelve moths) > how a lesson goes > what is in the course > what it will never do > 1947 > start.
