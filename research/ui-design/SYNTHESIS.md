# Synthesis: what the two skills should teach

Merged from the files in `claude/`, `gemini/` and `sites/`. Source links live in those files. "Agreed" means Claude and Gemini reached it independently. Numbers marked (i) are inference and must be tested before they become rules.

## 1. The five ideas everything else hangs on

1. **Keep the skeleton familiar, make the skin original.** People judge a page in 17 to 50 ms and like simple plus typical best. Navigation, forms and controls stay conventional. Originality goes into type, colour, imagery, motion and one set piece. (agreed)
2. **Character and play are separate dials.** High stakes turn play down, never character. Wise: huge type, flooding green, a completely sober transfer form. "Serious" must never become "grey".
3. **Frequency decides motion and delight.** Rare moments get surprise. Frequent actions get better feel (instant, physical, no surprise). Keyboard actions get no animation. (agreed)
4. **A concept is a noun plus a rule, taken from the product's own world.** "[noun] that [verb]s, because [fact about the subject]." Only adjectives means there is no idea yet.
5. **Ban lists move the default, they do not remove it.** Direction first with positive specifics. Tells are checked last, on a screenshot, each with a replacement. (agreed, measured)

## 2. Why existing skills fall short

- 11 of 18 tested skills left more AI tells on Opus 5.6 than no skill (vendor benchmark, counts 14 tells, not quality).
- After cream was banned, 20 of 24 headlines used the same two fonts. "Bold" is already a cliche: weight 900, hard offset shadows, tilted stickers.
- No skill read covers daily-use apps, reference handling, and checks for "memorable" or "usable" together.
- The quality words in a skill become a style. Several concrete tests work better than one repeated adjective.

What to take from them: external random pick between concepts (Impeccable), named-axis variants and worst-case data (Emil Kowalski), checkable rules (Vercel), swap and token tests (interface-design), plan checked for similarity before code (Anthropic).

## 3. Method for ui-design

### A. No reference
1. **Brief in one breath:** who, where, in what mood, the one job, what they fear.
2. **Mine the world:** nouns (tools, materials, places, containers, sounds, things feared), rituals, insider words, real colours, motions. Add maker facts.
3. **Seven candidate concepts** as noun + verb + because, from at least three families (object, place, ritual or behaviour, publication, screen tradition). Exclude the category's standard page and its exact opposite.
4. **Filter:** swap test (a competitor could use it unchanged: drop), dullest-screen test (does it survive settings and a long list), can code really make its imagery.
5. **Draw at random** among survivors with a real random command, then one fit sentence. Redraw only if it cannot carry the product's facts.
6. **Pick a route to character** (one lead, at most one support): living material, object on stage, a cast, one owned colour, drawn world, toy with real response, borrowed interface, motion grammar, type as picture, voice. With no assets, the realistic leads are living material, cast, owned colour, toy, type.
7. **Direction card** before code: concept line; five places the signature appears; what goes plain to pay for it; colour strategy and pairs in OKLCH; type; hero or main screen; motion personality; play levels; what is left out on purpose.

### B. With references
1. Decide fidelity: clone of own product, same family, same feeling (default for third-party), one borrowed idea. State the reading in one line.
2. Measure, do not eyeball: computed styles, both widths, crops at full size, frames of motion.
3. For each trait: principle (take freely), system (take, re-derive values), surface (never take from others).
4. Give each reference one role: skeleton, skin, moves, voice. One skin only. Never average.
5. Write "They do X so that Y; ours is Z". Then run steps 2 and 7 of A so the subject still speaks.
6. Accessibility and the task beat the reference: keep its intent, change its mechanism, say so.

### C. Build and critique
1. Tokens first, then components.
2. Render at 1440 and 390 and look. List your own defaults this time (fonts, ground, radius, labels, button shape), including ones no list names.
3. Separate critic with a fresh view: keep list first, then defects, then one "too timid, push this".
4. At most 2 to 3 rounds. Compare pairs. Ship the best round, not the last.

## 4. Method for functional-ui-design

1. **Job stories** (3), every line tagged evidence, inferred, assumption or question. A map mostly made of assumptions becomes questions instead.
2. **Object map** to navigation, URLs and empty states.
3. **Core loop:** the action done 50 times a day, written as keys, points, waits and decisions. Cut decisions before clicks.
4. **Screen map with URLs, breadboards** of the top tasks, states per screen, state chart when async.
5. **Then** the ui-design direction card, with character placed where it costs no speed: palette, type, identity marks, state responses, empties, endings, voice.
6. **Self-test in a real browser:** core loop five times, stress data (0, 1, 10,000, 120-character name), keyboard only, slow and failing network, Back and reload, 390 px.

Every map ends with "Decides: ...", or it is deleted.

| Project | Minimum plan |
|---|---|
| Landing page | one job story, one action, visitor questions in order (these become sections) |
| Small app | 3 job stories, object map, screen map, 2 breadboards, states |
| Medium app | plus v1 cut, roles, step counts for daily tasks, state charts |

## 5. How the skills work together

- `ui-design` owns concept, look, motion language, landing pages, references, critique.
- `functional-ui-design` owns jobs, objects, navigation, flows, states, input, speed, self-test. It calls the direction card from `ui-design` at step 5.
- App plus landing page: function first, then one direction card for both. **One signature element crosses at full strength**; the site may be one play level louder, never promise a feel the app lacks.
- SKILL.md short; one reference file per step, loaded only when that step starts. The tell list loads only at the final check.

## 6. Numbers worth keeping

| Topic | Value |
|---|---|
| Accent fill under white text | OKLCH L at most .52; yellow and lime take dark ink at L .80 to .92 |
| Accent | choose as a pair with its text colour; test 4.5:1 |
| Loud colour in a first screen | 1 to 20% of pixels on strong sites, or one deliberate full flood |
| Display type 72px+ | line height .86 to 1.0, tracking -.04 to -.06em; Polish capitals need .95 or more |
| Picture loud | headline weight 300 to 500. No picture: type is the picture, 700+ and very large |
| UI motion | press 80 to 120 ms, popover 150 to 220, modal 200 to 300, exits shorter |
| Overshoot | position and size only, never colour or opacity; small pops, not travel |
| Loader | none under 1 s; delay 150 to 300 ms, hold 300 to 500 |
| Touch | 44px target, 24px absolute floor; a third of one-handed users use the left thumb |
| Desktop navigation | visible; hiding it cost 39% time in one study |

## 7. Play level

Peak = clamp(2 + mood + audience + sameness - stakes, 0, 4). Loop = the lower of Peak and a frequency cap (1 many times an hour, 2 daily, 3 if motivation is the product). (i, untested)
Always 0: errors with loss, consent, payment, deletion.
Every flourish passes the 200th-time test. Minors: no guilt, no public ranking by default, no reading of emotions, visible stopping points.

## 8. Disagreements and how they are settled for now

| Question | Positions | Working answer |
|---|---|---|
| How much accent? | Gemini under 5%; Claude allows floods | by surface: signal in the daily app, flood allowed on the landing page |
| Journey maps without research | Gemini: waste; Claude: small hypothesis map | steps and risks only, no invented feelings, must decide something |
| Play level | Gemini: fixed table by domain; Claude: score | score, with the table as a sanity check |
| Where delight goes | rare moments (Family) or everyday action (!Boring) | surprise on rare, feel on frequent |
| Toasts | Primer avoids; many rely on them for undo | allowed for Undo if undo exists elsewhere too |
| Reduced motion | kill everything, or replace | replace movement with fades, keep feedback |
| Popover exit in pure CSS | Gemini gives it as safe; Claude's test shows Chromium only | WAAPI fade before closing |
| Exit easing | ease-in, or never | short fades ease-out, large travel ease-in or follow the finger |
| Who picks the concept | model, user, dice | dice after filtering; the user when present |

## 9. Checks that must be in the skills

- **Cover test:** hide logo and name at 390 px. "You still know it is us because of ___." A colour alone or "clean" fails.
- **Swap test:** a competitor's name in the header. If it still makes sense, the idea is too general.
- **Squint test:** 8 px blur, the primary action or content is the first blob.
- **Four beauties:** simplicity, variety, colour, craft. Stripping down serves only the first.
- **Five seconds:** a fresh reader says what it is, for whom, what to do.
- **Fifth use and 200th use:** what grates?
- **Frame strip** for motion, plus reduced-motion run.
- **Honesty:** no invented numbers, quotes or logos; sample data adds up.
- **Before cutting something as "too much":** name what it cost. If only character is lost, keep it.

## 10. What nobody could verify

Whether critique rounds make designs converge; whether the play score works; whether random draws beat a model's own pick for UI; how motion feels. The dry run tests the first three in a small way, and the user judges the last.

## 11. Added after the last two site studies

Sources: `sites/01-tools.md` (T3 Code, Linear, Vercel, Notion, Arc and Dia), `sites/03-functional-extra.md` (Uber, Citymapper, Spotify, Superhuman, Raycast, Things, Figma).

**For the concept**
- Write one physical rule before CSS: "On this page, things behave like ___." T3: everything lies where it was dropped. Linear: a lit screen in a dark room. Vercel: one light behind one form. An effect that does not follow from the rule goes.
- The hero's cast is the 3 to 8 real things the product connects, handles or makes. If the product has a visible interface, show it. If it is invisible, use one monumental symbol or the results people get.
- Novelty is a budget: spend it on the one thing only this product does. Arc spent it on basic navigation, and 5.52% of daily users used more than one Space.
- None of the seven functional products puts personality into its controls. It sits in illustration, content, the empty moment or one signature object. This is how to be bold and usable at once.
- Give the accent one job sentence ("green = playing now"). Cannot finish the sentence: use weight or size.
- Demo data comes from one story: a person, a goal, an obstacle.
- Re-light the scene for dark mode instead of swapping variables.

**For function**
- Per state of the core loop write: the question the person has, what is shown first, second and third, and what is left out. Nothing left out means not designed.
- One anchor never moves (map, list, player, search field), at the same pixel in loading, full, empty and failed.
- Give live, estimated and old values their own notation. Better data later: same box, no jump.
- A setting at its default may be hidden; a changed one stays visible with its value. Figma reversed four choices that hid controls.
- Per action list: way in, way out, way to see it, keyboard path, undo. A gap is an unfinished feature.
- Register every action once; button, key, palette and help read from that table.
- Hover and selection appear at once and leave over 150 ms.
- Bare letter keys mean "act" or "search", once for the whole app.
- Decide what reopening does: resume, reset after a while, or show what is running.
- Teach at most the two actions that finish the job, on safe sample data. Checklists and tooltips had no effect at Superhuman.
- If a list can reorder by itself, freeze it while the user aims.

**Numbers**
- Hero: headline readable by 300 ms, action by 500, settled by 1.5 s. A longer show runs beside finished text.
- Motion by daily count: over 50 no entrance, 5 to 50 up to 150 ms, under 5 up to 300 (i).
- Undo offered 5 to 10 s.

**Settled differences**
- Animate things that travel, swap things that are replaced (Things against Superhuman).
- Resume long work, reset short errands (Figma against Raycast).
- The bright and grey two-tone sentence is now a shared cliche.
