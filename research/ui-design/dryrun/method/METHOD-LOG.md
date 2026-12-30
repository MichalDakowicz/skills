# Method log

Result: "Stop Press", concept drawn at random: a newspaper bill that shouts. Built by one agent, three critique rounds.

## Step by step

**1 Function plan.** Changed the build: *cut decisions before clicks* removed the title field and the note-or-list choice. *One anchor never moves* made the composer a fixed third of the screen instead of a box on top of the wall. *Nothing left out means not designed* (last column of the state table) was the fastest way to drop dates, sort menus and sync status. "Can go wrong" is not in the method; I added it and it shaped storage (one record per note).
Missing: `claude/08` section 7 (artefacts, rituals, words) is not named in any step, and step 2 needs exactly that. I followed the brief and mined from my own knowledge.

**2 Concept.** *Noun + verb + because* and *three families* worked: seven candidates in minutes, and the "because" killed weak ones by itself. The filter was harsh: 3 of 7 survived. The dullest-screen test (a 40-line list on a phone) did more than the swap test. A third filter is missing and I had to invent it: **does the idea add a decision or a delay to the core loop?** It removed "pocket".
Contradiction: section 9 says A, B, C differ in kind and "choose by five questions"; the brief says draw. I followed the brief.

**3 Direction card.** The best page in the method. *One physical rule* ("words fill the measure; fewer words, bigger type") later answered questions the card did not foresee: password lines under a headline, list items, empty states. *What goes plain to pay for it* led to no icons at all. *One job sentence for the accent* kept blue to one meaning. The OKLCH role table worked first time for text; it does not warn that light tints at C .10 to .14 leave sRGB (pink, orange clip).
Unclear: play score, see below.

**4 App.** Used: roving Tab stop, undo over confirm, freeze a list while the user aims, frequency gate, `popover`, 16px inputs, real links. *If a success is visible, add no toast* removed a "Ticked. Undo" message I had built.
Contradictions: (a) "keyboard actions get no animation", but filing a note is the signature moment and always starts from a key. I treated it by daily count: 200 ms, never blocking. (b) `claude/08` offers grid with gaps or JS columns; its "do not reshuffle" and "newest first" cannot both hold when a note is added. Settled: lay out again only when the user puts something up, never on edit or tick.
Of the snippets I used only the popover timing and the frame strip. Springs, drag, digits, blur swap, cursor: not needed.

**5 Landing page.** *Demo is the headline*, *keep the order of questions, change the form* and *type is the picture: 700+, 15% of width* gave the hero. *Honest omissions* became the "Corrections and clarifications" column, the best copy on the page. *Signature crosses an edge* gave the notes hanging over the pink. Missing: a rule that a claim must be true on **both** devices. "The cursor is already in it" was false on phones.

**6 Critique.**
- Round 1. Keep: set lines, pink sheet, words instead of icons. Defects: lines ran 1 to 4% past the measure (letter-spacing inherited in px), a hole beside pinned notes, a bad line break in the claim, a password in small type under a huge label.
- Round 2. Defects: struck chips unreadable, opening a note made it *smaller*, touch overlaps. **Push:** items grow as fewer are left. The best idea in the app, and it came only from the forced question "what is too timid".
- Round 3, with the tells. The direction sits in the "third cluster": flat colour fields, black boxes, heavy grotesk, and Archivo by name. Tried Anybody instead: more odd, less readable at narrow widths. Kept Archivo. Added a real screenshot of the app.

**7 Self-test.** Found what looking could not: undo lost focus, the archive link lost its query, the landing field moved while typing, small tick targets on touch. The **frame strip** found that the signature motion was invisible for lines that end at the narrowest width; now weight moves too.
The size probe reports false failures: it cannot see hit areas grown with `::before`. It should use `elementFromPoint`.

## The three questions
- **Random draw: helped.** I would have picked the envelope, which is a picture of an object. The bill is a rule for content, so it reached every state. The gain came from drawing among *filtered* candidates. One case, no proof.
- **Critique: better, not blander.** Every round added loudness somewhere. Reasons: the keep list, and the compulsory push. Without the push, round 2 would have been only repairs.
- **Play score: sensible answer, weak instrument.** Peak 3, loop 2 fits. But frequency is ambiguous (notes are written daily *or* many times an hour, which gives 2 or 1), and the level changed nothing I built: the concept and the frequency gate decided. A lookup "loop = feel, rare = surprise" does the same work.

## Read and not needed
`claude/02` section 6 (code illustration) and texture; most of `claude/06` easing sources; `claude/05` bulk selection, network delay test (no network here); Clippy-style material. SYNTHESIS sections 2 and 10 are about the research, not for a builder.

## Tell the next agent instead
1. Prefer a concept that is a **rule for the content** over one that is an object to draw. Test: what does it do to a password, a 40-line list, an empty screen?
2. Name the mining input (`claude/08` section 7) in step 2.
3. Before choosing type and colour, read one line, not the list: "the current default for *bold* is flat colour plus heavy grotesk". At the last round it is too late to act on.
4. Prototype the signature with real content before the plan is final. The specimen (three faces, seven notes) decided more than the card did.
5. Take a frame strip of the signature motion in its **worst** case, not a typical one.
6. In every critique: keep, defects, push. Never skip the push.
