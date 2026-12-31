# Method log: streaming service (Lamp Street)

What guidance changed the work, what failed, and what to tell the next agent. One agent built it and also judged it.

## Step 1, function plan
- **"Cut decisions before clicks"** (`05` section 1) put one lit window and one yellow button first and led to "open the app, press Enter". Tested: 1 click or 1 key.
- **State table with "left out"** (synthesis 11) was the most useful planning form. "Browser blocks sound", "reopened a finished episode" and "storage refused" came from filling it in, and became tests.
- **Evidence marks** helped with real complaints. Forum comments about continue-watching, credits and previews shaped three features. Usability studies on streaming: the page I tried was gone.
- Not needed: bulk selection, sync conflicts, forms in `05` sections 6, 8, 9. For a service with a fixed catalogue half of the state list does not apply.
- Missing: nothing in the files covers **media players** (keys, captions against controls, resume rules, sound that needs a click, a sleeping laptop). A player section would have saved the most time.

## Step 2, concept
- **"[noun] that [verb]s, because [fact]"** works. The "because" of the drawn idea decided a rule in the code: the wall takes the average colour of the picture.
- **Dullest-screen test** removed two ideas that I liked and would have regretted (usher, storyteller).
- **The random draw helped a little.** I would have picked this one or the colour ribbon anyway. Its use was that it ended the choosing. All four survivors were good, so a draw after a strict filter costs nothing. It is no evidence that draws beat judgement.
- Unclear: "at least three families" is easy to satisfy on paper. Ask for candidates that would give different home screens.

## Step 3, direction card
- **"Physical rule before CSS"** did the most for coherence: *things behave like windows, they light up, open and go dark*. It answered hover, finished, progress, theme switch and page transition without new ideas.
- **"One job sentence for the accent"** kept yellow off tags, links and headings.
- **"What goes plain to pay for it"** kept controls ordinary.
- **Setting the real words in several faces** changed the font choice; from the name alone I would not have taken Truculenta.
- **Play score:** 2+1+1+1-0 = 5, clamped to 4, "play is the product". That is wrong for a player. The cap for daily use gave 2, which fits. Suggested fix: subtract 1 when the content itself is the entertainment, and set the level to 0 while it plays.
- **Contrast pairs in OKLCH were not enough.** They passed on flat colour and failed on tiles and glow (lowest 3.4). Rule to add: hide the text, screenshot, measure the pixels behind it.

## Step 4, app
- **Order that worked:** pictures first, as one function `scene(second)`. Posters, stills, seek preview, resume frame and landing page all came from it. For any product about content: build the content engine before the interface.
- `02` section 6 (primitives, few fills, no faces, look at the render) is right. "Pegs" instead of people came from it.
- **Synthesis: "personality sits in content or one signature object, not in controls"** settled every argument about the player.
- **Frequency gate** (`06`): hover light 90 ms on, 400 ms off; keyboard focus instant. Good defaults.
- **Snippet S5 (view transition) has a trap that is not in the notes:** in Chromium taps during the move go to the root, so input is blocked for about 300 ms. `pointer-events: none` did not help. I end the move on the first touch or key.
- `05` section 15 (popovers) and most snippets were not needed.

## Step 5, landing page
- **"One continuous artefact carries all sections"** (`07`) gave the page its shape: walk down the house. **"Let the signature touch the content"** (`04`) gave windows that cut into the painted sign.
- **"One interaction the visitor controls"** became the flat you can leave. Its link opens the app at that very second, which also keeps the page honest.
- **"Loud colour 1 to 20% of the first screen"** I did not measure. The wall is a flood by choice, so the number did not help.

## Step 6, critique rounds
| Round | Found | Better or blander |
|---|---|---|
| 1 | action below the fold, stray button, phone over controls, grey glow | better: coloured light, the concept became visible |
| 2 | first visit looked dull, wasted row, text on glow | better for use, slightly calmer |
| 3 (tells open) | copy against picture, end card ghost, landing house too dim | clearly better: the house lights up floor by floor |
- **"Too timid, push this" is why it did not go bland.** Both pushes made the largest gains. Defect lists alone would have ended at round 2 with a tidy page.
- **Tells list last:** it named two things I have (heavy condensed headline, glows). Because it came late I could answer "the subject asks for it" instead of dropping them. Earlier it would have cost the best parts.
- Weak point: critic and maker were the same. "Fresh view" was not really tested.

## Step 7, self-test
- 49 checks. It found: picture waiting up to 400 ms for sound, Tab leaving the player, "Clear filters" not clearing, taps eaten by the transition, a slider of 28 px. None of these was visible in screenshots.
- One check passed wrongly at first (Tab "worked" while focus sat on the page body). Tests of focus must name where focus should be.
- 10,000 items and slow network do not apply to 12 fixed shows and local state.

## Tell the next agent
1. Build the thing people came for first, then the frame around it.
2. Write the physical rule, then ask it every design question.
3. Measure contrast on pixels as soon as there is texture or light.
4. Each round needs one push, not only repairs.
5. Read about 60% of what the brief lists: `05` 1, 12, 14, 17, `02` 3, 4, 6, 9, `04` menu, `07` section 4.
