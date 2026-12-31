# References, self-sourced inspiration, critique loops, landing pages

Marks: a bracketed number is a source I opened (see Sources). `(snippet)` = seen only in search results. `(inference)` = my own reasoning. `(from memory)` = known, not checked here.

## Top findings

1. **A reference is a set of decisions, not a picture.** Write the decisions down as numbers and rules before writing code. A board or screenshot used as "make it look like this" copies the surface and loses the reason. (inference, supported by copywork practice [20])
2. **Measure, do not eyeball.** Vision models fail on small spatial differences (four VLMs averaged 58% on trivial overlap and line-crossing tasks, fine once shapes were well spaced [11]) and large images are silently downscaled to a 1568 px or 2576 px long edge [10]. Use computed styles, DOM rects, crops and pixel diff for anything that must be exact.
3. **Single examples cause fixation.** Use at least three references with different jobs (structure, type and colour, motion or voice), and at least one from outside software. (fixation: snippet [S1]; the role split is inference)
4. **Make variants in parallel before refining one.** Parallel prototyping gave better rated, more diverse results than serial iteration [S2, snippet]. For an agent: 3 directions that differ in composition, type and colour, then pick, then refine.
5. **Judge by pairs, per dimension, in both orders.** A multi-dimensional VLM judge agreed with human preference 69.5% of the time against 48.5% for one score [8]. LLM judges have real position bias that grows harder to control when candidates are close [13].
6. **Model taste is weak on close calls.** Zero-shot vision models were near chance at picking the better of two UIs in one benchmark [14]; another study found agreement rises with the human score gap and is very poor on "ease of use" [15]. A model judge can catch bad; it cannot reliably rank good against slightly better.
7. **Critique rounds pay off early; keep the best, not the last.** Three rounds of visual critique gave up to 17.8% gain, while "refine it" without a critic gave 1.5% [8]. Keep every round's screenshot and ship the best one.
8. **Critique against the written intent, or it regresses to the mean.** Models drift to dominant conventions [16]. Freeze 2-3 signature moves before critique; a critic may sharpen them, never delete them. (inference)
9. **A landing page must say what the thing is before it asks for anything.** Users leave within 10-20 seconds without a clear value proposition [23], and a prominent "Get started" stops new visitors from reading on [22].
10. **Show the real product.** People study images that carry information and ignore decorative and stock ones [24]. A live or real-screen demo beats an abstract illustration when there is a UI to show.

## 1. Following references

### How designers separate principle from surface

- **Copywork (master copy):** recreate a better design pixel for pixel, because it forces you to remake every decision (font, size, layout, imagery) [20]. It is practice, not a deliverable. For an agent it is also a calibration tool: rebuild one section of the reference, diff it, and the diff shows which decisions you did not see. (the last sentence is inference)
- **Kleon's "steal like an artist":** good theft studies, credits, transforms and remixes many sources; bad theft skims, plagiarises, imitates and rips off one [S3, snippet]. Usable test: "Can I name what I took from each source and what I changed?"
- **Style tiles:** fonts, colours and interface elements without layout, "when a moodboard is too vague and a comp is too literal" [21]. This is the right intermediate artefact for an agent: cheap, comparable, and it separates the look from the structure.

Three layers to sort every observation into (inference):

| Layer | Examples | Transferability |
|---|---|---|
| Principle | one loud colour used only for action; type does the hero work; dense rows, generous page margins | Take freely |
| System | type scale ratio, spacing unit, radius family, motion curve and duration | Take, re-derive values for this product |
| Surface | exact hex, logo, mascot, illustration, copy, a signature shape or animation | Take only from the user's own brand |

Why the split works: a principle still makes sense after the content changes; surface only makes sense on the original.

### Fidelity levels, and reading intent without asking

| Level | Signals in the request | What to keep | What to change |
|---|---|---|---|
| L4 clone | "exactly", "same as", "port this", "match the design", a Figma frame of their own product, own old site | everything measurable | only what the platform forces |
| L3 same family | "our other app", "new page for this site", "consistent with" | tokens, components, voice | layout for the new content |
| L2 same feeling | "like Linear but warmer", "vibe of", a third-party URL | 3-5 principles | palette, type, shapes, copy |
| L1 one borrowed idea | "I love how X does Y", a crop or a video of one interaction | that one mechanism | everything else follows the project |

Decision order (inference):
1. **Whose is it?** Own design or repo: default L4/L3. Someone else's: never L4 on surface; default L2.
2. **What did they point at?** A part named ("the sidebar", "that transition") means L1.
3. **Adjectives after "like"** name the axis to move and keep the rest.
4. **A bare image with no words:** if there is an existing codebase, treat it as L2 applied through existing tokens; if it is a full mock of the requested screen, L4 layout.
5. If still ambiguous, build L2 and state the reading in one line ("I took the density and type hierarchy from X, not its colours"). That line lets the user correct it cheaply. Ask only when L4 and L2 would produce entirely different work and the build is large.

"Like Linear but warmer" means: keep Linear's structure and restraint, move the neutral hue from blue-grey to a warm one, warm the accent, and maybe soften radius. It does not mean Linear's logo, gradients or text.

### Reading each input type

- **Screenshot.** Record its pixel size. Infer device pixel ratio (a 2880 px wide desktop shot is usually 1440 at 2x) before stating any size. Crop into regions and look at each at full resolution. Sample colours from pixels with a script, never by eye.
- **Live URL.** Best input. Capture desktop and mobile, viewport by viewport, and dump computed styles (font family, size, weight, line height, tracking, colours, radii, shadows, transitions, keyframes, CSS variables). Hover and focus states need interaction; a static capture misses them.
- **Video.** Extract frames (`ffmpeg -i in.mp4 -vf fps=10 f%03d.png`), find the first and last changed frame of each transition: duration = frames / fps. Track one edge's position across frames to tell ease-out from spring (overshoot). A 10 fps sample cannot resolve a 100 ms transition; use 30-60 fps for micro-interactions. (from memory/inference)
- **Figma file.** With the Figma MCP server: `get_metadata` for the outline of a large selection, `get_design_context` per layer, `get_variable_defs` for tokens, `get_screenshot` to see it [17]. Use variables, not the hex values in generated code, and adapt the generated code to the project's components.
- **A phrase.** Turn it into measurable axes before designing, then capture the named product instead of relying on memory, since products get redesigned (the Linear home captured for this research uses a 44 px, weight-590 headline [C1]). Axes: density, contrast, radius, hue temperature, type personality, motion amount, ornament.

### Deconstruction checklist (measurable output)

Fill it for each reference; unknown is a valid answer, a guess is not.

| Item | Output |
|---|---|
| Type | families; 4-6 sizes; weights; line height / size for body and display; tracking; max line length in characters |
| Colour | background, surface, text, muted, accent hex; share of screen covered by accent (%); contrast ratios |
| Space | base unit; section padding; gap inside vs between groups; container width; columns |
| Shape | radius values by component; border width and alpha; shadow strings |
| Hierarchy | what is first, second, third under an 8 px blur |
| Density | items or rows visible at 1440x900; words above the fold |
| Imagery | product UI, photo, illustration, none; crop and treatment |
| Motion | what moves, trigger, duration ms, easing, distance px |
| Voice | headline length, person, one quoted-in-your-notes sample of tone |
| Signature | the 1-3 things that would identify it with the logo removed |
| Why | for each signature: what job it does for that product and audience |

Worked example from the Linear capture [C1]: dark ground `rgb(8,9,10)`; one family (Inter Variable); hero 44/44 px, weight 590, tracking -0.44 px; muted text `rgb(138,143,152)` at 13 px; radii 9999 (buttons), 6 and 8 (panels); hairline rings `rgba(255,255,255,.08)` instead of big shadows; hover transitions 0.1-0.16 s. Principles: the product UI is the only illustration; hierarchy comes from white versus grey, not colour; the headline is left aligned and small for a hero. A copy would take the dark theme; a good reading takes "the real interface is the hero, everything else gets out of its way".

```js
// run in the page: ranked type styles of what is actually visible
const c={};for(const e of document.querySelectorAll('body *')){
 if(![...e.childNodes].some(n=>n.nodeType===3&&n.textContent.trim()))continue;
 const s=getComputedStyle(e),k=[s.fontFamily.split(',')[0],s.fontSize,s.fontWeight,s.lineHeight,s.letterSpacing,s.color].join(' | ');
 c[k]=(c[k]||0)+1}
console.table(Object.entries(c).sort((a,b)=>b[1]-a[1]).slice(0,15))
```

### Combining several references

Give each a role and let only that role cross over (inference):
- **Skeleton** (layout, information architecture): from the closest product by task.
- **Skin** (type, colour, shape): from one source only. Two skins average into mud.
- **Moves** (one interaction or motion idea): from anywhere.
- **Voice** (copy, imagery attitude): often best from outside software.

Conflict rules, in this order: (1) accessibility and the user's task, (2) the existing brand, (3) the role owner of that decision, (4) otherwise pick one side fully. Never interpolate two type systems or two radius families. If a reference's move hurts usability (8 px grey text, scroll hijack, hover-only actions), keep its intent and change the mechanism: low-emphasis text becomes a smaller weight at 4.5:1; hover-only actions become visible on touch. Say what was changed and why.

### Legal and ethical line

- A website's overall look can be claimed as trade dress in the US; courts have accepted the idea at pleading stage, the law is unsettled, and the claimant must list the concrete elements [18]. Protection needs distinctiveness and non-functionality [S4, snippet]. So functional patterns (tables, command palettes, pricing columns) are safe; a distinctive whole (colour plus shape plus type plus imagery plus layout together) is the risk.
- Agent rules (inference, not legal advice): never take logos, mascots, illustrations, photos, icons drawn for that brand, or copy; do not ship paid fonts without a licence; do not make a page that a visitor could mistake for another company. A clone of a third party for learning stays local and unpublished.
- Swap test for lookalikes: put your logo on their page and theirs on yours. If nobody would notice, it is too close.

### How models misread screenshots, and the fix

| Failure | Fix |
|---|---|
| Downscaling: 1920x1080 is processed at 1456x819 on the standard tier [10] | crop before viewing; keep crops under the limit; never measure from a full-page image |
| Coordinates are approximate [10] | get rects from `getBoundingClientRect()` |
| Overlapping or nearly touching elements misjudged [11] | zoomed crop with space around it; check overlap numerically |
| Counting is approximate [10] | count DOM nodes |
| Near-identical colours, 1 px borders, 12 vs 13 px, weight 500 vs 600 (inference) | read computed styles |
| Font guessed from appearance (inference) | read `font-family` or the network font requests |
| "Looks aligned" (inference) | compare left edges of rects; flag differences of 1-3 px |

Verification loop for L3/L4: render at the reference's width and DPR, then (a) 50% opacity overlay or side by side, (b) pixel diff (`odiff` handles antialiasing and differing layouts [25]; its diff image shows where to look), (c) computed-style table diff per key element. For L2/L1 do not pixel diff; check the principle list instead.

## 2. No reference: finding your own

### Where to look

Plain `curl` check run today (HTTP status and rough content only) [G]:

| Source | Tool access | Use for |
|---|---|---|
| onepagelove.com, godly.website, awwwards.com | 200, outbound site links in HTML | marketing pages |
| saaslandingpage.com, httpster.net, minimal.gallery | 200, some links | SaaS and editorial pages |
| brutalistwebsites.com | 200, many direct links | pushing away from the middle |
| fontsinuse.com | 200, many images | type pairings tied to real projects |
| mobbin.com, pageflows.com | 200, but full library needs login (from memory) | app flows |
| land-book, lapa.ninja, siteinspire, are.na API | 403 or 429 to a bare client | use a real browser or skip |

For apps behind a login: App Store screenshots through the iTunes search API, help-centre pages, design blogs (brief). The most reliable method is: web search for the best-regarded products in the domain and adjacent ones, then capture their live sites.

Non-software sources, chosen from the product's world (inference): a timetable for scheduling; a lab notebook for research tools; record sleeves, wayfinding signage, food packaging, museum labels, sports broadcast graphics, field guides, receipts. Why: they carry a specific grid, type attitude and colour logic that no SaaS template has, so borrowing from them cannot average into the middle.

### How many, and how not to average

Procedure (inference unless marked):
1. Write one sentence: who uses it, doing what, where, in what mood.
2. Collect about 8, keep 3: one domain leader (for conventions users expect), one adjacent excellent product (for craft), one non-software source (for identity). A fourth only for a specific interaction.
3. Deconstruct each with the checklist. Do not look at all screenshots and then design from the impression; that is averaging.
4. Name the category's default look and decide consciously which defaults to keep (navigation position, form behaviour) and which to break (palette, type, hero composition).
5. Assign each decision to exactly one source. No decision is the mean of two.
6. Commit to 2-3 **signature moves**, written down, derived from the non-software source.
7. Produce 3 directions that differ on at least composition, type and colour, as style tiles or hero-only builds [21][S2]. Pick by pairwise comparison.

Contextual examples beat lists: in an experiment with 182 people, examples shown as a flat list went with more fixation and worse performance than examples placed in a map of the design space [19]. So note for each reference where it sits on 2-3 axes (dense/airy, quiet/loud, tool/editorial) and pick a position that the three do not all share.

## 3. Critique loops

### Methods and what each catches

| Method | Procedure for an agent | Catches |
|---|---|---|
| Squint | blur screenshot 8 px (`filter:blur(8px)` on `html`); name first three blobs; they must match intended priority | flat or competing hierarchy |
| Five-second [26] | fresh context sees one screenshot and answers: what is it, for whom, what can I do, what did you remember | unclear purpose, forgettable look |
| Cover the logo (from memory) | hide name and logo; could this be any company? | generic identity |
| Swap (from memory) | would a competitor's content fit unchanged? if yes, the design says nothing about this product | template thinking |
| Heuristic evaluation [27] | one task, one device at a time against Nielsen's 10; several independent evaluators (3-5 for humans) because each misses things | usability |
| Feldman (from memory, steps confirmed by snippet) | describe, analyse, interpret, then judge | premature verdicts; force description before opinion |
| Liz Lerman [28] | strengths first ("statements of meaning"), maker asks questions, neutral questions, opinions by permission | critique that destroys what works |

Adaptation of Lerman for agents (inference): the first critique output is **"keep list"**: 2-3 things that are specific and working. Later fixes may not remove them. Then the maker states what it is unsure of, then problems.

A five-second test on a human is about impression, not reading [26]; give the model critic only the screenshot and no spec, or it will "see" the intent.

### Judge design

- Separate the maker from the critic (fresh context, sees screenshot and one-line brief, not the code or the reasoning). (inference)
- Score dimensions separately: hierarchy, task clarity, craft (alignment, spacing, contrast), distinctiveness, fit to brief [8].
- To choose between versions, compare pairs, run both orders, call a disagreement a tie [13].
- Expert pairwise comparison is the method a serious design benchmark chose as primary; it rejected automatic image metrics as weakly aligned with preference [9].
- Give the critic concrete examples when possible. Few-shot critiques selected by visual and task similarity improved LLM feedback 55% on the UICrit data [29]; an added refine step on comments and boxes closed about half the gap to humans on one metric, but sometimes removed valid comments [30].
- Require every finding to carry a region, an observation that can be checked, and a fix. Verify measurable claims ("low contrast", "misaligned") by measurement before acting, because the critic has the same blind spots as the maker.

Evidence on aesthetic judgement is mixed: MLLMs were useful for relative ranking on several factors but weak at predicting exact scores and ease of use [15]; a trained model (UIClip) matched designer rankings better than the general baselines it was tested against [31]; zero-shot models were near chance on design-quality pairs in another study [14]. Usability therefore needs an actual walkthrough (click, type, tab), not a picture.

### How many rounds, and keeping it from going bland

- Default: 2 rounds, a third only if round 2 found a real defect. Three cycles is what was measured [8]; most benefit beyond that is unproven. Stop when the new version does not win the pairwise check.
- Self-refine generally helps across language tasks [32], but the visual result must be re-rendered each round: feedback without the render gained almost nothing [8].
- Anti-blanding rules (inference):
  1. Freeze the keep list and signature moves before round 1.
  2. Every critique round must include one finding of the form "too timid: push this" (bigger display type, stronger accent area, more characterful motion).
  3. A fix changes the smallest thing: if a bold colour fails contrast, darken the text or the colour, do not turn it grey.
  4. Each round, compare with the **first** version on distinctiveness. If it lost, revert that dimension.
  5. Separate passes: defects (fix all) and taste (at most 3 changes).

## 4. Landing pages

### Section jobs and order

| Order | Section | Its one job | Drop when |
|---|---|---|---|
| 1 | Hero | what it is, for whom, one next step, the thing itself | never |
| 2 | Proof | why believe it | there is no real proof |
| 3 | Mechanism / demo | how it works, shown | the hero already is a full demo |
| 4 | Benefits tied to problems (2-4) | answer "what changes for me" | very small utilities |
| 5 | Objections / FAQ / pricing | remove the reasons to not act | nothing to object to |
| 6 | Final CTA | catch the reader who finished | never on long pages |

A study of 100+ developer-tool pages found: mostly centred heroes with a product visual below, logos right after, problem-oriented feature stories working better than feature lists, curated testimonials low on the page, a distinct final CTA, and little flashy interaction [3]. It describes what is common, not what was A/B tested. Julian Shapiro gives a similar template and warns that the further you depart, the more confused the average visitor gets [4].

Pacing: in NN/g eyetracking, 57% of viewing time was above the fold and 74% in the first two screens [5]. So screens 1-2 carry the whole argument; later screens reward the interested. Alternate dense and quiet sections, and change composition at least every two screens (second sentence is inference).

### Hero types and when

| Hero | Choose when |
|---|---|
| Real product screen or looping clip | there is a UI and it is good |
| Live embedded demo (type, drop a file, drag) | narrow tool, result visible in seconds [3] |
| Code snippet with copy button | library, CLI, API [3] |
| Big type only | the claim is the news; strong voice; no UI yet |
| Real photograph of the object or people | physical product, place, service |
| Output gallery | the product makes things (decks, images, sites) |

Honest demonstration: use real screens with realistic sample data; do not draw a UI that does not exist; label concept renders; crop to the part being talked about rather than shrinking a whole dashboard to illegibility; give one interaction the visitor controls. Decorative and stock imagery gets ignored [24].

### Copy, proof, CTA

- Header test: if the visitor reads only this line, do they know what is sold? Slogans such as "Supercharge your collaboration" fail [4]. Formula to draft from: bad alternative, then what you do instead, as an action [4]. Then add voice; personality may sit on top of clarity, not replace it.
- Proof without invention: only facts found in the repo or given by the user. Ladder: named users and quotes; real numbers (downloads, stars, uptime); a verifiable artefact (open source, changelog with dates, security details); the founder's own reason for building it. If none exists, omit the section and demonstrate. Never write placeholder testimonials, logos or "10,000+ teams"; fake reviews and testimonials are banned by a 2024 US FTC rule (from memory). Mark gaps with a visible `TODO(user)` that cannot ship silently.
- CTA: the label says what happens next. A generic "Get Started" made users in NN/g studies think it was how to learn about the product and dropped them into sign-up flows [22]. Prefer "Start a free board", "Download for Windows", "Read the docs". One primary action per view; a secondary one visibly quieter [3].

### Mobile

- Hero must show name, claim, action and a glimpse of the product within 390x844; check the screenshot, not the CSS. (inference)
- Do not shrink desktop screenshots; supply a cropped or mobile capture so UI text stays about 11 px or more. (inference)
- Replace hover reveals with visible content; keep horizontal carousels for optional material only, since sideways content is easily missed [S5, snippet].

### Departing from the template and still converting

Keep the **order of questions** (what, why believe, how, what about, act); change the **form** of the answers. Convention belongs in navigation, buttons and forms; invention belongs in hero composition, type, demonstration and motion. (inference) Examples: the demo is the headline; a single continuous artefact (a timeline, a receipt, a map) carries all sections; a real document annotated in the margin; a playable toy version. Test each with the five-second prompt [26] before keeping it. A dated vendor-neutral caveat: evidence that unusual layouts hurt conversion is mostly practitioner opinion, not controlled testing.

## Decision rules for the skills

- If the user gives a reference, then write the deconstruction table before any code. `[both]`
- If the reference is the user's own product, then default to tokens and components from it; if third party, then take principles and system, never surface. `[both]`
- If the request names a part or interaction, then borrow only that. `[both]`
- If intent is unclear, then build the middle reading (same feeling) and state it in one line. `[both]`
- If a live URL exists, then read computed styles; do not estimate from pixels. `[both]`
- If only an image exists, then determine its DPR, crop regions, and sample colours by script. `[both]`
- If the input is video, then extract frames and report duration and easing as numbers. `[both]`
- If a Figma link exists, then read variables first and map them to project tokens. `[both]`
- If several references, then assign skeleton, skin, moves, voice; one skin only. `[both]`
- If a reference pattern breaks accessibility or the task, then keep its intent, change its mechanism, and say so. `[both]`
- If no reference, then pick domain leader + adjacent craft product + non-software source, and write 2-3 signature moves. `[ui]`
- If no reference for an app, then take conventions (navigation, shortcuts, forms) from the domain leader and identity from elsewhere. `[functional]`
- If the design is new (not an L4 port), then make 3 different directions before refining one. `[ui]`
- If choosing between versions, then compare pairwise per dimension in both orders; disagreement is a tie. `[both]`
- If critiquing, then start with a keep list, verify measurable claims by measurement, and include one "push further" finding. `[both]`
- If a new round does not beat the best so far, then stop and ship the best. `[both]`
- If the screen is part of an app, then run the task by clicking and keyboard; a screenshot score is not a usability check. `[functional]`
- If the page has no real proof, then demonstrate instead; never invent numbers, quotes or logos. `[ui]`
- If the headline alone does not say what it is, then rewrite it before styling further. `[ui]`
- If the CTA says "Get started", then replace it with the concrete next step. `[ui]`
- If there is a working UI, then the hero shows it; if not, then type or a labelled concept, not fake screens. `[ui]`
- If the user asks for exactness, then finish with overlay or pixel diff and list remaining differences. `[both]`

## Disagreements and open questions

- **Judge reliability.** Some studies report model-human agreement on web pages around human-human levels (snippets, not opened, so not relied on here); others find near-chance on design pairs [14] or weakness on specific factors [15]. Treat judge results as filters, not verdicts.
- **Template or departure.** Shapiro [4] and the devtool survey [3] favour the template; the homogenisation work [16] and UI-Bench, where weaker tools converged on generic templates and stronger ones showed distinctive type and colour [9], favour departure. The reconciliation (keep question order, vary form) is mine and untested.
- **Centred hero.** Common in devtools [3]; that very commonness is why it reads as generic. No conversion data found either way.
- **Testimonials.** [3] calls one friend's sentence enough; that is only honest if the friend really used the product and the relationship is not hidden.
- **Copying as learning** is endorsed [20], while fixation research warns that examples narrow ideas [19][S1]. Likely both: copy to learn, diverge before shipping.
- **Open:** no study found that measures style convergence across repeated self-critique rounds. Worth testing in the skill's own evals: rate distinctiveness of round 0 against round 3.
- **Open:** squint, logo-cover and swap tests are practitioner heuristics without validation that I found.

## Sources

Opened:
- [3] https://evilmartians.com/chronicles/we-studied-100-devtool-landing-pages-here-is-what-actually-works-in-2025 : devtool landing page patterns.
- [4] https://www.julian.com/guide/startup/landing-pages : page template, header test, value-prop method.
- [5] https://www.nngroup.com/articles/scrolling-and-attention/ : 57% above fold, 74% in two screens.
- [8] https://arxiv.org/html/2604.05839 : critic-in-the-loop, three cycles, judge agreement.
- [9] https://arxiv.org/html/2508.20410 : UI-Bench, expert pairwise, what separated strong tools.
- [10] https://platform.claude.com/docs/en/build-with-claude/vision : downscaling limits, stated vision limitations.
- [11] https://arxiv.org/abs/2407.06581 : "Vision language models are blind" (older models; direction matters more than the number).
- [13] https://arxiv.org/abs/2406.07791 : position bias in LLM judges.
- [14] https://arxiv.org/html/2606.05697v1 : PerceptUI; zero-shot models near chance on design-quality pairs.
- [15] https://arxiv.org/html/2510.08783 : multimodal models as UI judges.
- [16] https://arxiv.org/html/2603.13036v1 : homogenisation in vibe-coded web design (position and risk analysis).
- [17] https://developers.figma.com/docs/figma-mcp-server/tools-and-prompts/ : Figma MCP tools.
- [18] https://www.fr.com/insights/thought-leadership/blogs/website-owners-may-allege-protectable-trade-dress-website-design/ : website trade dress (2014).
- [19] https://arxiv.org/abs/2401.11022 : example presentation and fixation (abstract).
- [20] https://www.smashingmagazine.com/2017/02/improving-ui-design-skills-copywork/ : copywork.
- [21] https://styletil.es/ : style tiles.
- [22] https://www.nngroup.com/articles/get-started/ : harm of "Get Started".
- [23] https://www.nngroup.com/articles/how-long-do-users-stay-on-web-pages/ : 10-20 second decision.
- [24] https://www.nngroup.com/articles/photos-as-web-content/ : informative vs decorative images.
- [25] https://github.com/dmtrKovalenko/odiff : pixel diff tool.
- [26] https://www.nngroup.com/articles/testing-visual-design/ : five-second, first-click, preference tests.
- [27] https://www.nngroup.com/articles/how-to-conduct-a-heuristic-evaluation/ : heuristic evaluation.
- [28] https://lizlerman.com/critical-response-process/ : four-step critique.
- [29] https://arxiv.org/html/2407.08850v2 : UICrit dataset, 55% feedback gain.
- [30] https://arxiv.org/html/2412.16829 : iterative visual prompting for critique.
- [31] https://arxiv.org/abs/2404.12500 : UIClip (abstract).
- [32] https://arxiv.org/abs/2303.17651 : Self-Refine (abstract).
- [C1] local capture `_captures/linear/1440-light-00.png` and `1440-light.json`.
- [G] plain HTTP requests to the gallery sites listed in section 2.

Snippets only:
- [S1] https://www.designsociety.org/download-publication/24262/ : example exposure and fixation.
- [S2] https://cs303.stanford.edu/papers/ParallelPrototyping2010-final.pdf : Dow et al., parallel prototyping.
- [S3] https://en.wikipedia.com/wiki/Steal_Like_an_Artist : good vs bad theft.
- [S4] https://jipel.law.nyu.edu/vol-3-no-2-3-brown/ : trade dress requirements.
- [S5] https://cxl.com/visual-cues/ : horizontal content often missed.
