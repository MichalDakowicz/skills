# Method log: Mothlight, a programming course

Order of work: plan, concept, draw, card, moths alone, runner and errors alone, course checked by machine, app, landing page, three rounds, self-test.

## What changed what I did
1. **Function plan.**
   - "Cut decisions before clicks" removed the home screen. Opening the app is the next step, and one button and one key do both Run and Next.
   - The state table with "left out" was the most useful page. It gave me "from before your last change", the loud "cannot save" bar and the calm endless-loop text before any code existed.
   - Marks [E][I][A][?] stopped me writing "beginners feel stupid" as a fact.
2. **Concept.**
   - "[noun] that [verb]s, because [fact]" killed the plain mascot idea. A moth with no verb is a logo; a moth that lands on a line is an interface.
   - The dullest-screen test removed the signal box and the music tracker for real reasons (no lists, no sound in class).
3. **Direction card.**
   - The physical rule ("code is a sheet under a lamp at night") decided pegs, sag, washing line, where moths fly from, and dark mode as "lamp off".
   - "Give the accent one job sentence" kept errors from becoming red.
   - "Pairs in OKLCH, checked before CSS" worked at the first try: no contrast fixes later.
   - "What goes plain to pay for it" kept icons, cards and a second effect out.
4. **App.**
   - "Frequency decides motion" changed the signature: a kind flies in only the first time it is met, after that it is simply there.
   - "One anchor never moves" fixed the sheet and the Run button at the same pixels in all states.
   - "Personality not in the controls" (synthesis 11) is right: buttons are ordinary, the moth is not.
5. **Landing page.** "The demo is the headline" and "never promise a feel the app lacks" led to importing the app's own editor, runner and moths. The demo cannot lie.
6. **Critique.** See below.
7. **Self-test.** Found the 390 px header overflow that made Run untappable. No screenshot showed it, because the phone view just zooms out.

## Unclear, wrong, contradictory, missing
- **Contradiction:** "keyboard actions get no animation" against "make the response to the core action the best thing in the app". In a keyboard app the core action is a key. I settled it with first time or not. The rule should say: no animation on the *input*; a *result* may move if it is new.
- **Play score:** "Peak 4" for an app for minors is a poor answer; I took 3 by hand. It also does not say which action to count: runs (many an hour) or lessons (daily). They give different caps. The loop cap of 1 was right in practice.
- **The swap test is vague.** Any coding course could borrow the moth. What works is asking whether the idea is tied to *this product's* own mechanism (here, the error guide).
- **Light or dark:** the research says follow the system, the concept says lamp at night. No rule for when a concept may override a setting. I made Lamp the default and put the switch in view. A real person must judge that.
- **Missing: teaching.** Nothing about content, feedback wording, hints or proving that exercises are right. For products whose value is content, the plan needs a content step and a machine check.
- **Missing: engine before UI.** Firefox and Safari give no message or line for grammar errors in a Worker. Found only because I tested the risky part alone, in three browsers, before any UI. The method should say: name the technical risk that would sink the concept, and prove it first.
- **Missing: signature against content.** Twice the moth covered the text it should explain. A rule is needed: the signature may overlap edges and empty space, never the content it points at.
- "Swap test", "cover test" and "squint test" are three names in five files. One list with one line each would do.
- Research files are cited by section number but steps also need `04` and `sites/`; finding the parts cost more time than reading them.

## Read and not needed
Generative palettes, shaders and grain (`02` section 5 and 6); springs, drag and view-transition snippets (`06`); bulk selection, drag and drop, sync conflicts (`05` section 6 and 8); most landing page conversion studies. I wrote the flight myself; no snippet covered a path.

## The random draw
Helped. I leaned to the pen plotter, because code that draws looks good in a hero. It would have shaped the output, not the moment people quit. The moth forced me to spend the character on errors, which is a better product. It worked because the filter came first: every survivor could have been built.

## The rounds: better or blander
Better each time, and louder, not calmer.
- R1 to R2: moth moved from the edge of the sheet onto the broken line; three plain columns became sheets on a line; headline larger. Lost nothing.
- R2 to R3: side stripes replaced, the end screen got its moth at full size, phone layouts fixed. Round 3 shipped.
- "One place that is too timid" did this. Without it, rounds 2 and 3 would only have been bug fixing.
- The tell list in the last round found two real reflexes (side stripes on hints and open goals). Earlier it would have scared me off the tilted logbook page, which belongs to the subject.
- I was my own critic. The same eyes made and judged this; the rounds may look better to me than they are.

## What I would tell the next agent
1. Draw the signature alone first, on the real ground, at 44 px and at 400 px. If it fails there, change the concept that hour.
2. Prove the riskiest part without UI, in three browsers.
3. Write the state table before the screen, and the sentences in it before the CSS.
4. Fix the plain-first order: function, risk, signature, screens, landing page.
5. Check `scrollWidth` at 320, 390, 900 and 1024 after every layout change, by script.
6. Import the app into the landing page instead of rebuilding it.
