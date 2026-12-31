# Existing UI design skills, and the tells of AI-generated UI

Researched 2026-12-30. Sources are numbered `[n]` and listed at the end. `(inference)` marks my own reasoning, `(from memory)` marks things I did not open.

## Top findings

1. **A ban list moves the default, it does not remove it.** In one test a design skill removed cream backgrounds (32/36 pages down to 0/24), then 20 of 24 headlines landed in the same two fonts (Schibsted Grotesk, Archivo) and 18 of 24 at weight 800+ [14]. In Slop Bench, Anthropic's frontend-design cut eyebrow pills (48% of pages to 4%) while side accent stripes (which it never names) rose (28% to 48%) and gradients rose (12% to 36%) [17].
2. **Popular skills can make output worse, and the effect depends on the model.** Across 2,600 built pages, 11 of 18 skills left more AI tells on Opus 5.6 than no skill (9.3); Google's DESIGN.md spec (4.8) and one sentence, "Avoid unnecessary secondary labels and descriptions. Let the layout do the explaining." (7.6), beat it [16]. Caveat: the score counts 14 tells, not quality.
3. **The strongest anti-convergence procedure found is: derive many directions from the audience's world, then let an external random draw pick one.** Impeccable lists seven concrete candidates, bans the category page and its predictable opposite from the list, and a script assigns which one to build [5]. This removes the model's taste function from the final selection, which is where convergence happens.
4. **Models cannot roll their own dice, but a seed helps.** Temperature barely changes design diversity [21]; asking the model to generate a random string and derive choices from it raises diversity [23]; asking for five directions and building one raises diversity but weakens the link between page and brief, so a fit check has to follow [21].
5. **The measured gap is creative range, not correctness.** Changing the product domain barely changes the design (0.581 distinctiveness vs 0.902 for human designers), while models already meet over 90% of brief criteria [20].
6. **Specific beats general.** "Make it clean" or "don't use cream" shifts to another fixed palette; an explicit spec (hex values, type, radius, structure) is followed precisely, and proposing 4 directions before building breaks the default [3]. For Opus 5.5, naming specific patterns works, but you must look at the first result and extend the list [4].
7. **A screenshot critic works, plain "improve it" does not.** Refinement without feedback gained 1.5%; with a visual critic, +10% to +18%, with sharply diminishing returns after two or three rounds [24]. Self-grading is lenient, so use a separate evaluator with calibrated examples, and keep earlier versions because a middle one is sometimes best [22].
8. **The wording of the quality bar becomes a style.** Anthropic found that "the best designs are museum quality" in the grading criteria pushed outputs toward one visual convergence [22]. Any adjective a skill repeats ("bold", "editorial", "alive") is itself a steer (inference).
9. **Anthropic's own skill swung from maximalism to restraint** (Dec 2025 "pick an extreme", gradient meshes, custom cursors; now "spend your boldness in one place" and remove one accessory) [1][2]. For a user who wants bold and alive work, competing with it means keeping the current planning process without inheriting its quietness (inference).
10. **The second-generation tells are now as recognisable as the first:** cream + serif + terracotta, near-black + one acid accent, broadsheet hairlines with mono labels; a third cluster (heavy grotesk, hard offset shadows, flat saturated ink, black boxes) is already listed by Impeccable [6][10].

## Topic A: existing skills

### Anthropic frontend-design [1][2]

- **Structure:** one SKILL.md, no other files. About 580 words (Dec 2025), 1,330 (June 2026), 1,500 (Sept 2026).
- **Method now:** ground in the subject; plan (4-6 hex colours, type roles, ASCII wireframes, principles); review the plan against the brief ("work through a similar prompt to see if you arrive somewhere similar"); build; screenshot and critique. Includes a UX writing section.
- **How it changed:** v1 said "commit to a BOLD aesthetic direction", named extremes, encouraged textures and staggered reveals, and banned Inter and purple. June 2026 added three default looks and the two-pass plan. September 2026 lists five (adds the SaaS card kit and "template chrome") and three banned typographic habits.
- **Best idea:** the similarity check on the plan, before any code, and "where the brief pins a direction, follow it exactly".
- **Failure modes:** no reference handling; no functional-app guidance (states, navigation, density); "brainstorm and check" is all done by the same model with no external variation; unnamed tells rise [17]; an issue reports pill buttons on 10 of 21 pages with no design direction [27].
- **Reported:** Slop Bench: helps Opus 5.5 slightly (12.5 to 10.7), GPT-6.2 Sol more (19.0 to 14.6), does nothing for Opus 5.6 (9.3 to 9.6) [16]. Rams, a code-quality score: 91.9 vs 85.8 with no skill over five briefs [18].
- **Related guidance:** the November 2025 blog blames "distributional convergence" and gives a ~400 token prompt covering typography, colour, motion, backgrounds [2]. It already noted Space Grotesk as the next attractor after banning Inter.

### Impeccable (pbakaus, ~133k stars) [5][6][7]

- **Structure:** ~8 KB SKILL.md that routes to about 45 reference files (one per command: bolder, quieter, critique, audit, animate, harden, onboard, plus iOS/Android variants), a CLI with a detector (69 rules [10]), screenshots, a decision page in the browser, and durable PRODUCT.md and DESIGN.md.
- **Method:** classify the surface mode (Persuade, Operate, Read, Experience), which sets how much ambition is allowed. New visual world: list seven concrete systems, artifacts, places or rituals the audience knows, from at least three material families; a script rolls the assignment and adds outside "challengers"; the user picks on a rendered page. Then a six-line direction contract (THESIS, OWN-WORLD, STORY, FIRST VIEWPORT, FORM, FINISH) and a mechanical "craft floor" loaded only just before editing UI.
- **Best ideas:** (a) external assignment; (b) "if someone could guess your aesthetic from the category alone, or from category-plus-avoidance, rework"; (c) four colour strategies (Restrained, Committed with one colour on 30-60% of the surface, Full palette, Drenched), chosen before picking colours; (d) light or dark decided by writing one sentence about the physical scene of use; (e) craft floor separate from direction, so checks do not flatten the design.
- **Failure modes:** very heavy process; needs a network call to its own service for the roll; absolute bans caused trouble (a proposal to demote the "no eyebrow, ever" rule because it rejected eyebrows that carried real information [28]).
- **Reported:** great for fixing existing pages (a no-skill page audited 10/20, then polished) [19]; on Claude Opus 5.5 in Slop Bench worse than nothing (14.1 vs 12.5) at $5.64 a page, on GPT-6.2 Sol second best (8.1 vs 19.0) [16]. An HN user says it misses plain eyebrow labels [30].

### taste-skill (Leonxlnx, ~135k stars) [8]

- **Structure (v2.6):** short SKILL.md, ~45 references, asset packs, scripts (`style.mjs` deals layouts from "trade, distinctive facts, desired action"; `look.mjs` screenshots; `gate.mjs` runs as a Stop hook at 1440, 390 and 320 px, 2-4 minutes a run).
- **Method:** pick from a dealt set of real layout files instead of inventing; study three peer sites and "borrow a relationship, then close them"; a finish gate the agent cannot skip.
- **Best ideas:** code-dealt variety; "change distance / change scale midway" as scroll rhythm; "animate the affected object"; recording history so projects do not repeat.
- **Failure modes:** forces at least eight sections on marketing pages (invites filler) (inference); composition lints need a licence system to stop rejecting intentional scenes; slow and expensive (about 40 minutes a page in Slop Bench, $7).
- **Reported:** worst on Opus 5.5 (19.0, invented figures on 20% of pages), good on GLM 5.4 (6.4) [16]. Paralect: strong headline type, common layout, random stock photo [19]. v2.6 changed heavily in mid December, so older reviews describe a different skill.

### UI UX Pro Max (~176k stars) [9]

- **Structure:** SKILL.md plus CSV databases (styles, palettes, font pairings, 141 UX guidelines, per-stack notes) and a Python search script.
- **Method:** retrieval. Query product type, get a design system; priority-ordered rules from accessibility down.
- **Best idea:** priority order (accessibility, touch, performance before style) and on-demand lookup instead of loading everything.
- **Failure mode:** a lookup table keyed on product type gives the same answer to the same category, which is convergence by design (inference). "Most conventional page in the test", with a fake "6,000+ designers" strip [19].
- **Reported:** sharply conflicting. Rams code score: first (95), though Claude never opened its data files [18]. Slop Bench: at or near last on most models [16].

### Emil Kowalski's skills (~69k stars) [11]

- **Structure:** 17 narrow skills (emil-design-eng, animate, gestures, choreograph, prototype, break-ui, ui-research, learn-taste), each one file.
- **Method:** decision sequence before code. Should it animate? (100+ times a day or keyboard-initiated: no animation; rare moments: delight budget.) Name the purpose. Cheapest tool. Exact curves from tables or existing tokens.
- **Best ideas:** the frequency gate; `prototype` (variants must differ on a named axis: layout, density, personality, motion, interaction model; "if two differ only in accent colour or copy, they are one"); `break-ui` (realistic worst-case data behind a toggle); `ui-research` ("take the reason, not the look"); `learn-taste` (turn user corrections into rules with a why).
- **Failure mode:** motion and craft only; does not change layout, colour or type [19].
- **Reported:** strong on Opus 5.5 (7.0 vs 12.5), no help on GPT (20.0 vs 19.0) [16].

### Vercel web-interface-guidelines / web-design-guidelines [12]

- **Structure:** one flat rule list (`command.md`, 8 KB). The skill wrapper pins a commit hash and SHA-256 of the rules.
- **Method:** review only; output terse `file:line` findings.
- **Best idea:** every rule is checkable in code (`transition: all` never, `tabular-nums` on number columns, never block paste, focus not covered by sticky headers).
- **Failure mode:** no direction at all. Use it as a floor, not as design.

### interface-design (Dammyjay93, ~6k stars) [13]

- **Structure:** one 30 KB SKILL.md, two commands, example system files. Product UI only, not marketing.
- **Method:** who, verb, feel; then four outputs before any direction: domain concepts (5+), colour world (5+ colours that exist in that place), one signature, three defaults being rejected. Ends with swap, squint, signature and token tests. Saves `.interface-design/system.md`.
- **Best ideas:** the tests. Swap test: replace your typeface or layout with the usual one; if nothing would feel different, you defaulted there. Token test: read CSS variable names aloud; do they belong to this product? It also admits process is not enough: "intent lives in prose, but code generation pulls from patterns".
- **Failure mode:** long prose, no external check, no motion depth for "alive" work (inference).

### userinterface-wiki (raphaelsalaja) [15]

- 152 rules in 12 categories with short ids (`physics-active-state`, `staging-one-focal-point`), outputs `file:line`. Good format for review. Reference file, not a method. It says exits use `ease-in`; Emil says never `ease-in` on UI.

### v0 and Lovable system prompts (leaked copies, authenticity not verified) [29]

- **v0:** hard numbers: exactly 3-5 colours, at most 2 families, body line-height 1.4-1.6, no purple or violet unless asked, avoid gradients, flexbox first. Reliable floor, and a recipe for sameness (inference).
- **Lovable:** "the design system is everything": no raw colours in components, semantic tokens only, customise shadcn variants; on first message write what the request evokes and which existing designs to draw on. Best idea: **edit the tokens first, then components**.

### Others seen in benchmarks [16][19]

unslop, anti-ui-slop, Refero (reference library), Hallmark (50 "material" themes, one 8 KB file read per build, three tiers of gates: floor, reflex which may be overruled with a recorded reason, finish), huashu-design (builds three directions; $4.20 in one test, and direction B fell back to cream-serif), Google DESIGN.md (write, lint, build). Refactoring-UI-style skills: I did not open one.

### What none of them do well (inference, from reading the above)

1. **Measure quality.** Benchmarks count tells or code defects. No skill verifies "memorable" or "usable" with anything but the author's own judgement; a zero-tell page can be empty.
2. **Real apps.** Navigation, flows, multi-screen consistency, keyboard speed, density over time get a paragraph at most. Marketing pages dominate.
3. **References.** Guidance is one line ("borrow a relationship", "take the reason, not the look", "a cited product sets the craft bar, not the world"). None gives a full extraction procedure that separates what to keep, adapt and drop.
4. **Alive by default.** The trend is toward one orchestrated moment. Few give a motion system that responds to the user across a whole product while respecting frequency.
5. **Cross-run memory that works for the user**, and working without heavy tooling.
6. **Model awareness.** The same skill helps one model and hurts another [16]; none tells the agent to check what its own defaults currently are. A cheap probe: build or sketch the no-thought version first, list its choices, then diverge from those.

## Topic B: the tells

### First generation (2023-2025) [2][25][26]

Inter or system font everywhere; indigo/violet and purple-to-blue gradients; gradient hero text; centred hero with a pill badge above it; three identical icon-topped feature cards; glassmorphism; coloured glows; emoji as icons; permanent dark mode with grey body text; untouched shadcn; coloured left or top card borders; numbered 1-2-3 steps; stat banner rows. A Reddit-mining study found the loudest complaint is not one feature but that sites are recognisable as a whole; shadcn/Tailwind defaults and "AI purple" led, while bento, glass and aurora were rarely named [26].

### Second generation (2026) [1][3][6][10]

1. Warm cream (~#F4F1EA), high-contrast serif (Fraunces, Playfair, Instrument Serif), italic accent word, terracotta or amber.
2. Near-black with one acid-green or vermilion accent.
3. Broadsheet: hairlines, zero radius, dense columns, italic display serif, small tracked mono labels.
4. Card kit: one radius everywhere, same soft shadow, decorative gradient washes.
5. Chrome that appears whatever the subject: tracked uppercase eyebrow over every heading, `A · B · C` meta lines, `WORD — fragment` labels, #0B0B0B as black, mono for small data, `→` on links.

### Third cluster, appearing now [6][10][14]

Flat saturated colour fields, black boxes, hard offset shadows, heavy condensed or very heavy grotesk headlines (Schibsted, Archivo), tilted paper card, big-number row, giant wordmark, captioned archive photo. Impeccable's gallery describes the Claude default as "beige paper, italic serif headline, editorial labels" and the GPT default as "bold borders, hard shadows, sticker badges" [10].

**This matters for a "bold, full of character" brief:** the obvious way to be bold and not cream is already a recognisable default (inference). Boldness has to come from subject-specific material, not from weight 900 and offset shadows.

### Instead of each tell: how to choose

| Tell | Decide by asking | Typical better answer |
|---|---|---|
| Stock accent colour | What colours physically exist in this subject's world? | A colour with a nameable source, then a strategy: how much of the surface it owns |
| Reflex font | What printed or screen object does this audience read daily? | A face tied to that object; workhorse UI face is correct for tools [6] |
| Eyebrow label | Does it carry category, status or location the reader needs? | Keep if yes; else delete and let the heading work |
| Three equal cards | Are the three things equal and comparable? | If not, one dominant plus two subordinate, or a table, or a demo |
| Stat row | Are the numbers real and the reason the visitor came? | Otherwise show the thing itself working. Never invent numbers |
| Centred hero | What is the most characteristic object or action here? | Open with that, live if possible [1] |
| Side stripe | What state is it signalling? | Full border, tint, or labelled icon [6] |
| Fade-up on every section | What changed, and did the user cause it? | Motion on the affected object; one authored arrival moment |
| Light/dark by habit | Who, where, what ambient light? | Let that sentence decide [6] |

### Why models converge

- Sampling favours the high-probability centre; safe choices dominate web training data [2].
- A short brief leaves a large space open, and every unspecified choice is filled the same way. In one prompt's enumerated design space the most probable structure held about 3% [20]. Changing the prompt changes the content but the unspecified choices are resolved identically [31].
- Shared scaffolding: Tailwind, shadcn, templates (reported, secondary). DesignArena-type observation: each major model has its own house style (secondary, not verified).
- Code consistency training: a commenter's hypothesis that models are rewarded for consistent code, and UI is written as code [30]. Unproven.
- Users accept the first plausible output (design fixation); a CHI-style paper proposes "productive friction": question assumptions and show alternatives before finalising [32].

### Why ban lists alone make it worse or just shift it

- Measured substitution: [14] (cream to two grotesks and heavy weights), [17] (eyebrow pills down, stripes and gradients up), [2] (Space Grotesk replaced Inter).
- Vendor guidance: generic negatives move to a different fixed palette [3]; Anthropic's general best practice is to say what to do instead of what not to do [33].
- Naming the forbidden thing can raise it slightly: models told to avoid an entity mentioned it marginally more often, on small older open models, so weak evidence for current ones [34].
- A list only covers yesterday's defaults, and judges still found new tells: after removing the targets, 9 of 60 judge votes still said AI-made, citing the new ones [14].
- Bans remove legitimate devices along with reflex ones (information-bearing eyebrows [28], intentional composition needing exemptions [8]). The design gets safer and emptier (inference).
- **Where bans do work:** named, specific, few, checked against the actual render, and iterated [4][27]. So: a ban belongs in the final check, never in the direction step (inference).

### What gets models out

1. **Specify the alternative** (hex, faces, radius, structure) [3].
2. **Propose several directions before code; a human or a random draw picks** [3][5].
3. **Derive candidates from the audience's world, at least three material families, excluding the category page and its opposite** [5].
4. **Named-axis variants** so they cannot be tints of one idea [11].
5. **Seed:** have the model write a long random string and derive picks from it [23]; in an agent, better to run a real random command (inference).
6. **Sample attributes explicitly** (layout, type class, colour strategy, imagery, motion) instead of asking for "diverse". A mined-attribute pipeline raised page diversity (Vendi 2.16 to 3.96 on GPT-5.5); temperature or "be diverse" does not say what should vary [31].
7. **Re-check fit after diverging**, because diversity instructions loosen the link to the brief [21].
8. **Remove words, not only styles:** the one-line "no unnecessary labels and descriptions" rule was the cheapest large win [16].
9. **Render, screenshot, critique, at most 2-3 rounds, keep the best** [22][24].
10. **Real content and assets.** Invented stats, logos and testimonials appear with several skills [16][19].

A seeded draw, one line:

```bash
node -e "console.log(1 + require('crypto').randomInt(7))"   # which of the 7 candidates to build
```

A squint check in any browser tool: run `document.body.style.filter='blur(8px)'`, screenshot, and confirm the primary action is still among the first things you see.

## Decision rules for the skills

1. `[both]` If the user gave a direction or brand, follow it exactly, including looks on the default list. Spend divergence only on the free axes.
2. `[ui]` If no reference exists, write seven candidate worlds (object, publication, place, ritual or screen tradition the audience knows), from at least three families; exclude the category's standard page and its obvious opposite; pick by random draw; then check fit in one sentence and redraw only if it cannot carry the product's facts.
3. `[both]` Before code, write: thesis (and the category default it refuses), palette with hex and colour strategy, type, first viewport or main screen, one signature. If a line reads like a mood ("modern, clean"), it is not decided.
4. `[both]` Run the guess test: if the look can be predicted from the category, or from category plus "avoid the usual", rework.
5. `[both]` Never fix a tell by naming only what to remove. Answer the table's question and write the replacement.
6. `[both]` Keep direction and checking apart: direction with positive specifics first; the tell list only as a last pass on screenshots.
7. `[both]` After the first render, list what your defaults were this time (computed fonts, background, radius, label pattern, button shape) and check the list, including things no rule names.
8. `[both]` Cut every label, subtitle and caption that repeats what layout already says. Keep those carrying category, status, unit or location.
9. `[both]` Never invent numbers, customers, quotes or claims; label sample data.
10. `[both]` Screenshot at 1440 and 390; critique with concrete questions; stop after three rounds; compare with round one and keep the better. Use a fresh subagent as critic when available.
11. `[both]` Phrase the quality bar with several concrete tests, not one repeated adjective.
12. `[ui]` For "bold", choose how much of the surface the colour owns (30-60% or all of it) and where scale contrast comes from; do not reach for weight 900, hard shadows and tilted cards by reflex.
13. `[functional]` Classify the screen first: operate or read screens get precision, familiar patterns and workhorse type; character goes into state responses, empty and success moments, copy and colour with a job.
14. `[both]` Animation frequency gate: 100+ times a day or keyboard-triggered, none; tens of times, barely perceptible; occasional, standard with `ease-out`; rare or first time, delight allowed.
15. `[functional]` Before calling it done, feed worst-case realistic data (long names, zero, one, thousands, missing fields, non-Latin text).
16. `[both]` With references: open them, measure real values, record for each borrowed thing the reason it works there and whether that constraint exists here. Combine at least two sources, one from outside the category.
17. `[functional]` When exploring, variants differ on a named axis (layout, density, interaction model, motion), not on accent colour.
18. `[both]` When the user corrects the design, save the rule with its reason in the project's design file, and have a lint check where the rule is mechanical.
19. `[both]` Keep SKILL.md short with references loaded at the step that needs them; load the mechanical floor only just before editing UI.

## Disagreements and open questions

- **Does a skill help at all?** Rams: frontend-design and UI UX Pro Max raise code-quality scores [18]. Slop Bench: most skills add tells on Opus 5.6 [16]. Different metrics, both narrow, both run by parties with something to sell. Neither measures whether people find the result good.
- **Do bans work?** Anthropic says naming patterns works on Opus 5.5 [4] and also that generic negatives just shift the palette on 4.8 and Sonnet 5 [3]. Reconciled: specific names plus iteration work for those names; the unnamed neighbours still move (inference).
- **Bold or restrained?** Old Anthropic skill and Impeccable's Persuade mode push commitment [1][6]; current Anthropic says boldness in one place [1]; harness work prized originality over craft [22].
- **Eyebrows:** banned outright by several, defended when they carry information [28].
- **Exit easing:** `ease-in` [15] vs never [11].
- **Who picks:** dice (Impeccable), the user (Anthropic docs), or the model. No head-to-head test found.
- **Open:** no evidence found comparing ban lists against positive procedures under controlled conditions; no evidence that in-head seeds help UI specifically (SSoT was tested on text tasks); how long any of these findings survive the next model.

## Sources

1. https://raw.githubusercontent.com/anthropics/skills/main/skills/frontend-design/SKILL.md (history via commits API: 00756142 Dec 2025, 2235be7c June 2026, 41bbe19d Sept 2026): current and older skill text.
2. https://claude.com/blog/improving-frontend-design-through-skills and https://github.com/anthropics/claude-cookbooks/blob/main/coding/prompting_for_frontend_aesthetics.ipynb : convergence explanation, the 400-token prompt.
3. https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/prompting-claude-opus-4-8 (same advice on .../prompting-claude-sonnet-5): house style, two methods that work.
4. https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/prompting-claude-opus-5-5 : naming patterns works, general negatives swap defaults.
5. https://github.com/pbakaus/impeccable (SKILL.md, reference/new-work.md, new-work-world.md): routing, seven candidates, rolled assignment.
6. https://raw.githubusercontent.com/pbakaus/impeccable/HEAD/.agent/skills/impeccable/reference/craft-floor.md : craft floor, category defaults.
7. https://api.github.com/repos/pbakaus/impeccable : stars and activity (same API for other repos).
8. https://github.com/Leonxlnx/taste-skill (SKILL.md, references/gate.md, README): kit, dealt layouts, gate.
9. https://github.com/nextlevelbuilder/ui-ux-pro-max-skill : database structure, priority table.
10. https://impeccable.style/slop/ : 69 tells, per-model looks.
11. https://github.com/emilkowalski/skills (emil-design-eng, prototype, break-ui, ui-research, learn-taste): decision gate, divergence, stress data.
12. https://github.com/vercel-labs/web-interface-guidelines and https://github.com/vercel-labs/agent-skills : rule list, pinned wrapper.
13. https://github.com/Dammyjay93/interface-design : domain exploration, four tests.
14. https://www.regards.design/blog/why-ai-websites-look-the-same : substitution measurement (vendor, small).
15. https://github.com/raphaelsalaja/userinterface-wiki : rule-id format.
16. https://daily.dev/slop-bench.md and https://github.com/dailydotdev/slop-bench : 2,600-page benchmark tables, one-line prompt.
17. https://raw.githubusercontent.com/dailydotdev/slop-bench/HEAD/reports/prod-1/tells.csv : per-tell percentages by setup (Claude Code rows quoted; 25 pages per setup).
18. https://www.rams.ai/guides/claude-design-skills : code-quality scores per skill.
19. https://www.paralect.com/skills/top-design-skills : same-brief test of eight packs.
20. https://arxiv.org/html/2610.11539v2 : Design Creativity Bench.
21. https://github.com/junjpark/llm-design-project : nudges raise diversity and weaken brief fidelity; temperature does little (summary only, exact figures not read).
22. https://anthropic.com/engineering/harness-design-long-running-apps : criteria, evaluator, "museum quality".
23. https://pub.sakana.ai/ssot/ : String Seed of Thought.
24. https://arxiv.org/html/2604.05839 : visual critic refinement numbers.
25. https://www.adriankrebs.ch/blog/design-slop/ : 1,590 Show HN pages scored; 22% heavy, 46% clean.
26. https://github.com/JCarterJohnson/vibecoded-design-tells : Reddit-mined tell ranking.
27. https://github.com/anthropics/skills/issues/1808 and pull 1806 : pill button eval.
28. https://github.com/pbakaus/impeccable/issues/1653 : eyebrow ban proposal.
29. https://github.com/x1xhlol/system-prompts-and-models-of-ai-tools : v0 and Lovable prompts.
30. https://hn.algolia.com/ (comments 49533455, 49062523, 49122138, 49117565): user reports.
31. https://arxiv.org/html/2610.21185 : Mine-Sample-Render.
32. https://arxiv.org/html/2603.13036 : homogenization in vibe coding, productive friction.
33. https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/claude-prompting-best-practices : say what to do; frontend snippet.
34. https://arxiv.org/abs/2402.07896 : pink elephant problem (read through search result text only).
