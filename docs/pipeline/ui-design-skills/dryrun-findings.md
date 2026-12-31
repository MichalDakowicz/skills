# What the dry runs teach the skills

Input for slice 5. The user's own judgement outranks the agents' logs.

## The user on Stop Press (notes, with the method), 2026-12-30
Tested both notes apps by hand. As an idea it is the more thought-through design, which is good. Against it: small gaps in the finished product and missing functions, even basic ones.

| What the user found | Cause in the method | Rule for the skills |
|---|---|---|
| Too much emotional design | The concept was allowed to set the size of every note, so everything shouts | The concept colours the app, it does not rank its content. In the daily app the signature gets one place at full strength. Then look: does the most important thing still stand out from the rest? |
| Landing page breaks on wide screens: two short notes stay small and leave a big dark hole (about 2000 px) | Checks only at 390 and 1440 | Check 390, 768, 1440, 1920 and 2560, both themes. Say for every section what happens to the extra width: more columns, a maximum width, or bigger content |
| Pinned notes are not visibly separate | "Pinned means wider" was treated as enough | Every state the user can set must be visible and grouped at a glance, on the screen where it matters |
| The hover menu hides after pressing More | Hover actions were tested as pictures, not as a sequence | A control stays while anything it opened is open, or while focus is inside. Test each hover control as a path: hover, press, move into the menu, choose, press Esc |
| Unintuitive writing field | "Nothing to choose first" was read as "show nothing" | Cutting decisions must not hide abilities. The field shows what it can do and what it will become |
| No plain lists, a dash always becomes a tick box | One line type chosen for elegance | See the expected-functions list below |
| Not clear what is a header and what is content, or what happens with no header | The first line silently became the title | Structure is visible while typing: name the parts, and decide and show the case where a part is empty |
| Basic functions missing | Research said "say no in v1", the plan followed | Expected-functions list below |

**New step in the function plan: expected functions.** List what every known product in the category lets people do. For each: in, or out with a reason the user would accept. A concept or "small v1" is no reason to drop something people do every week. For notes: title, plain text, bulleted list, tick list, pin, colour, label, reminder, picture, search, archive, undo.

**New step before finishing: gap walk.** For each control: every state, what it opens, what closes it, what happens to it meanwhile. For each input: empty, one part filled, pasted text, very long. For each state the user can set: where they see it. The builder's own 120 checks passed and still missed all of the above, because they tested what was built and not what a person expects.

## The user on Lamp Street (streaming, with the method), 2026-12-30
Tested it by hand. Drawing the backgrounds and the interface in code is a good try but not good looking at this scope. Media behind windows is an interesting idea, but unusable in this form: it is an art gallery that is hard to browse, not a streaming service.

| What the user found | Cause | Rule for the skills |
|---|---|---|
| It is a gallery, not a streaming service | The concept formula "[noun] that [verb]s" pulls towards props. The builder drew the noun (bricks, frames, sills, a door) and laid the app out like the object | **Translate, never depict.** The concept gives behaviour, tone, type, colour and one detail. It does not give the layout or build scenery. Costume test: remove the scenery. Does an idea remain? Here: "your place stays lit", which works as a small light on a normal row |
| Hard to browse | Four titles per screen row, all in different shapes, bars across the pictures, a title font per show, 12 titles spread over 3 screens | **Skeleton of the category first.** Write down how the known products lay out this job and keep it: for streaming a large feature, dense rows of equal posters, genres, preview on hover, details without losing your place. Depart in one place, with a gain for the user you can name |
| (same) | The dullest-screen test was done with 12 titles | **Scale test:** the concept must work with a real amount of content (500 titles, 300 notes, 80 lessons). Count items per screen against the known products; far fewer needs a reason |
| Drawn pictures do not look good enough | The brief demanded pictures made in code (my mistake), and the research encouraged it | **Picture ladder:** 1. the user's own, 2. free-licensed photos, film stills or art with the licence noted, 3. an image generator if there is one, 4. type, colour and crop without a picture. Code drawing only for what code does well: diagrams, simple geometry, icons, grain, gradients. Never scenes, people, rooms or film art |

**Both method apps failed in the same way:** the concept won against the job. Synthesis rule 1 ("familiar skeleton, original skin") was written down and then overruled by the concept step, because only the concept step had a procedure. So for apps the order is: expected functions, category skeleton, core loop, and only then character, poured into that skeleton. The concept may be strong on the landing page. In the app it is a seasoning.

For the retest of streaming: open films with free licences (for example the Blender open movies) give real posters, stills and video. Check each licence.

## The user on Dogwatch (streaming, WITHOUT the method), 2026-12-30
"Looks good as an idea and as a product", it has its place, is interesting, serves a purpose, the UI is lively and usable. Small gaps. **So the bare model beat the method on streaming.** The skills must add to what the model already does well, and never get in its way.

| What Dogwatch does (seen) | Lamp Street did | Rule for the skills |
|---|---|---|
| The idea is a **use**: short films for a short break. It shows up as a function ("How long have you got?" builds a set that fits, then stops), in the name, the lengths and the voice | The idea is a **thing**: a house with windows | **Ask for a purpose before a picture:** "for whom, at which moment, and what can it do there that others do not?" An idea that becomes a function is stronger than one that becomes decoration. This comes before any noun |
| Known skeleton: large feature with Play, rows, poster grid, plain title page, plain player | Layout built from the object | Confirms: category skeleton first |
| Pictures drawn in code work here: they are the **content**, one consistent style, equal frames, each with its own lettering and nothing on top | Pictures cut by bars, plus drawn walls, frames, doors | **Corrects the picture ladder:** the fault is drawing the *interface and its background*. Drawn art as content is allowed when it is simple, flat, in one style and looked at closely. Real pictures stay the first choice where the subject is real |
| The interface takes its ground colour from the chosen title, controls stay ordinary | The wall takes the colour, behind bricks | Colour from content, on plain surfaces, is lively and costs no usability |
| Landing: big confident type, a new full colour per section, every section shows a real function you can use | One long house | Vary the ground, prove each claim with something that works |
| The mascot appears in few places (logo, hero, end) | The object is everywhere | One sign, few places |

**For the retest:** compare with the bare version too, not only with the old method. A skill that does not beat it has no reason to exist.

## From the independent check of notes and streaming, 2026-12-30
- **The vanishing hover bar is in both notes apps,** built by different agents: the bar shows on `:hover` or `:focus-within`, but its menu is moved to `document.body`, so both end as soon as the pointer enters the menu. Fix to teach: keep the bar while its trigger has `aria-expanded="true"` (`.card:has([aria-expanded="true"]) .bar`), or keep the menu inside the card's tree.
- **Baseline notes loses what you type right after opening:** letters act as shortcuts because nothing has focus. Stop Press got this right. Rule: for a capture app type at once after load, as the first test, and check that every letter arrived.
- **Search finds nothing for a typo** in both streaming apps. Rule: search tolerates one wrong or missing letter, or offers the nearest titles.
- **Neither notes app has a plain bulleted list.** Pasted "- " lines behave differently in two fields of the same app. Rule: one parser for every way in.
- **2560 px:** both notes apps leave most of the screen empty under small cards. The landing hole of Stop Press shows at 1920, 2000 and 2560.
- **Hover-only card buttons are invisible on touch** in the baseline. Rule: `@media (hover: none)` shows them or gives a menu button.
- A dark version was missing on one landing page and in one app without a word about it. Rule: offer both or state one on purpose.

## From the method logs
- Keep: one physical rule before CSS; "too timid, push this" in every critique round (both builders say it kept the design from going bland); the state table with "left out"; "[noun] that [verb]s, because"; one job sentence for the accent.
- The push needs a counterweight: after each push ask what it cost the content's order of importance and the core task. Stop Press got its loudest feature from a push.
- Third concept filter: does the idea add a decision or a delay to the core loop?
- Before choosing type and colour, one line: the current default for "bold" is flat colour plus heavy grotesk. The full tell list stays at the end.
- Play score: weak. Changed nothing for notes, gave the top level to a video player. Replace with: rare moments get surprise, frequent ones get feel, and none while the content itself is the entertainment.
- Measure contrast on real pixels once there is texture, tiles or light.
- Try the signature with real content before the plan is final. Take frame strips of its worst case.
- For products about content, build the content engine first, then the frame.
- Target-size check must use `elementFromPoint`, else enlarged hit areas count as failures. Focus checks must name where the focus should be.
- A claim on the landing page must be true on phone and desktop.
- Missing topics: media players; an editor or writing field in detail.
- Sections nobody needed: first-party research notes, half of the state list for fixed catalogues, most snippets.
- View transitions block taps for about 300 ms in Chromium: end the move on the first touch or key.

## From the course build with the method (Mothlight), log only, not yet judged by the user
- Prove the technical risk that would sink the product first, without UI, in three browsers. Here: Firefox and Safari hide grammar errors inside a Worker.
- Where the value is the content (lessons, recipes, questions): plan the content as its own step and check it by machine (every solution passes, no starter passes).
- The signature may overlap edges and empty space, never the content it points at.
- "No animation on keyboard actions" means the input. A result may move the first time it is new.
- An idea tied to the product's own mechanism is safe from being borrowed (moths are the error guide). A better test than putting a competitor's name in the header.
- A concept may not override the system's light or dark setting without the switch in plain view.
- Import the app's own parts into the landing page: the demo cannot lie.
- Check `scrollWidth` by script at 320, 390, 900 and 1024: a phone view zooms out and hides an overflow.

## From the independent check of the courses, 2026-12-30
The bare version (Omnibus) had no functional failure. The method version (Mothlight) had three. To add to `functional-ui-design` (skeleton "Courses", gap walk):
- A finished step looked unsolved when opened again. Walk every item a second time after it is done, and after leaving and coming back.
- Code to read looked the same as code to write. What can be edited must look different from what can only be read.
- Showing the solution overwrote the learner's own code without a way back. Anything that replaces a person's work offers it back, also after a reload.
- Extra width at 2560 went into an editor of 1090 x 1050 px for two lines, or stayed empty under a 152 px one. Size a pane by its content.

## The user on "Oh, and" (notes, with the finished skills), 2026-12-30
"This actually looks amazing for the UI, the idea is also there", but: **if the user did not ask the AI to come up with a twist or a feature, it should not happen automatically.** This replaces the rule taken from Dogwatch ("ask for a purpose, turn it into a function"): that method applies only when the user asks for something new. Default: what was asked, plus the expected functions, with a bold and specific look. New ideas go into the report as proposals.

Later the same day, on the designs in general: colour makes them alive, **but there are too many colours and they are too bright, "like the design is for kids"**. Cause: the skills recommend a new full ground per section, give values for bright fills and ask for a stronger colour field in every critique, without any limit. Default from now on: few hues, bright only in small areas, large areas neutral, pale or deep. Still not grey or timid. Seen at the same time: two agents chose the same pink (hue 5) with deep green (hue 165) for two unrelated products.

And: **"the design still lacks animation, even in simple places like changing the tab in settings".** Cause: `motion.md` says when not to animate and never what has to move. Default from now on: every visible change the user causes is shown as a change; what jumps needs a reason. The motion list becomes an output, with tested recipes.

2026-12-31, after Redletter: **"all the designs I have seen for now go for a colorful look, some should be more mono, more muted like Linear or Notion, more professional".** Cause: the skills know one register only. From now on the register (quiet, balanced, expressive) is decided first, from who uses the product and for how long; in doubt the quieter one.

2026-12-31, after Folio and Net 30: **"the designs are more square than they should be, all around".** Cause: no radius values in the skills, so builders took 4 px. From now on a scale by role, clearly rounder; sharp needs a reason. The agent of the issue tracker got this as a message, so that build does not prove it.

Same day, with a crop of Folio's selected row: **"look out for things like this"**, a step of one pixel where a row's background and the shadow that widens it do not line up. Pictures of whole pages hide it, so `look.mjs` gets a zoom sheet.

## From the retests with the finished skills (builder's words), to fix in the skills
Notes ("Oh, and"), built and self-checked:
- `look.mjs` reports everything behind an open dialog or menu (119 contrast lines). It should skip what is inert or covered by a modal.
- `grid-lanes` has no fallback with packed columns. Say that the fallback leaves gaps, or how to place cards in columns while the Tab order stays right.
- `light-dark()` takes colours only: a whole shadow inside it fails silently.
- Check the kerning of a display face at full size.
- Painted text behind a textarea (highlighting) must be checked in dark mode.
- Moving the dragged element in the document loses the pointer.
- Store pictures as bytes, not Blobs: private WebKit windows refuse Blobs.
- Rules that changed the build: type at once and with a slow start, what a line can turn into, the object never becomes the layout, one job per colour, one push.

### Independent check of "Oh, and" (2026-12-30, Chromium, desktop and phone sizes)
Holds: title and text told apart, bullets and tick lists as two things, pinned section, hover menus as paths, search with a typo, no console errors, no sideways scroll at 320 or 390.

Faults, and the rule each one becomes in the skills:
| Fault | Rule, file |
|---|---|
| Search field on a phone is 7 px wide at 320 and 77 px at 390 once text is in it | An opened search takes the whole row. Type into every field at 320 and read back what you typed. `controls.md`, `check.md` |
| Pressing "Tick list" and leaving saves a blank note after a reload | An item with only a type, colour or format chosen is still empty, also after a reload. `controls.md` |
| Focus lands on another button after choosing a colour or a reminder; on the page body after Undo and after Delete | Focus returns to the control that opened the menu, even if the item was drawn again; after Undo to the restored item; after Delete to the neighbour. `controls.md` |
| `- red` and `[ ] pack` pasted as plain text into a new note stay literal | The parser also reads plain-text lists, in a new item too. `controls.md` |
| The title field appears only after the first letter of the text | Every named part can be filled first. `controls.md` |
| Two pinned notes leave seven of nine columns empty at 2560 | A short group above a long one needs an answer for wide screens. `type-colour-space.md` |
| "Hardwa / re shop" at 320 | The longest real word fits the display size at 320. `type-colour-space.md` |

The prototype itself stays as it is: it is a test, not a product.

### Independent check of "Bobine" (streaming, 2026-12-30, Chromium)
Look: neutrals, one brass accent, the films bring the colour. Six frames in a row at 1440, eight at 1920. Search with typos, My list, going back to the same place and speed with 500 titles hold. No invented function of weight.

Faults: the resume place moves back 4 s with every reload; segmented controls in Settings jump, because the rule for the theme change replaces the marker's transition; the first navigation after opening jumps and loses the focus; focus leaves the player into the hidden page; two controls off the screen at 320; two licences not confirmed by the linked page; play discs over faces; films shown at up to 2.7 times their size.

Recheck after the fixes (2026-12-31): resume time stable, Settings markers travel, first navigation moves and keeps the focus, player keeps the focus, all controls reachable at 320, play marks off faces. Left as known limits of the prototype: a jump to 98% followed by leaving marks a film as seen; the linked page of Gran Dillama shows no licence text, only the end card of the film does (CC BY 3.0, according to the builder).

### "Redletter" (habit tracker), built from the final skills with the user's sentence only: the builder's notes on the skill text
- `look.mjs` counts colour fringes of text as hues (3 instead of 1 at 390 px).
- `motion.js`: an empty `textarea` with `data-move` counts as a marker; no word on two areas changing at once; a slide-in can widen the page at 320 px.
- The second half of a double click on Save hits what lies under the closing dialog.
- Safari does not focus clicked buttons, so focus cannot return to them by itself.
- "All of today's items without scrolling, up to eight" ignores headings.
- Archive and reorder are not on marketing pages: use help pages, or the skeleton list.
- App plus page needs nearly all reference files.

Independent check (Chromium): nothing invented, nothing basic missing, one hue plus small dots, every segment in Settings slides, fast double presses lose nothing, export and import give identical data. Faults: the label on a chosen segment vanishes for a moment during a theme change; missed, not due, paused and "before it existed" look too much alike; Settings leaves 44% empty at 2560; focus is lost after Undo from the detail view and after the last "Month after"; "Nothing planned today." while a weekly habit is open.

All three retests chose a fat high-contrast display face (Shrikhand, Chonburi, Abril Fatface).

### "Snag" (issue tracker), built from one sentence: the independent check
Passed: nothing invented or missing, 0% strong colour, round by role, no one-pixel faults, no errors, 600 issues load in 181 ms, the page tells the truth. The agent chose the quiet register by itself; rounder shapes and the zoom hints came to it as messages.

Faults, general ones went into the skills (5p):
- The sliding marker in the navigation covers the labels it passes: the hover fill needed `isolation` on the link, against our own rule.
- The theme change passes a grey frame with weak text, as in Redletter.
- Focus falls to the page after clearing filters, deleting the only result, an empty start, and once after board to list.
- Enter opens an issue, but the title is 12 Tabs away. A double click on a row opens and closes it.
- The navigation says 19, the board 24, because the board adds finished issues.
- 320 px: number and "Blocked by" touch. The form on the landing page keeps nothing and does not say so.

Not checked: touch, Firefox and Safari, screen reader, saved views, people, two tabs.

## Open conflict
The Stop Press log says: prefer a concept that is a rule for the content. The user found the result too much. Working answer: a concept may be a rule for the content on the landing page. In the app it must leave size, order and emphasis to meaning.
