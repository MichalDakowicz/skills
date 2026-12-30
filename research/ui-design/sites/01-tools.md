# Five tool products: T3 Code, Linear, Vercel, Notion, Arc (and Dia)

Studied 2026-12-30. Values marked "measured" come from computed styles or frames of the live site at 1440x900 (mobile: 390x844), or from the T3 Code source. Opinion is marked `(inference)`. Motion frames, app screens and the 2024 Arc hero are in `_captures/tools-motion/`.

## Top findings

1. **Build the page around one physical rule, not a set of effects.** T3 Code: "everything lies where it was dropped". Vercel: one light source behind a triangle. Linear: a dim room with a lit screen. Every tilt, glow and fade follows from the rule, which is why it reads as designed. Write that rule as one sentence before writing CSS.
2. **The hero object should be the product's real cast doing something true.** T3 Code's logos are the agents you can plug in. They float in the hero, fall on first scroll, land on the letters of the next headlines and can be thrown. The motion says "bring your own agents" without copy. Decorative particles would say nothing.
3. **Split the motion budget by how often a thing happens.** The same T3 team ships a physics engine on the homepage and sets panel animation to 0 ms by default in the app. Linear's hero takes about 2.9 s to assemble while its app highlights in 0 s. Rare moments get the show, repeated actions get none.
4. **Instant in, soft out.** Linear's tokens: `highlightFadeIn: 0s`, `highlightFadeOut: .15s`. Response feels immediate and the exit still feels finished. This is the cheapest "alive but fast" rule here.
5. **You have a novelty budget; spend it in one place.** Arc spent it on tabs, bookmarks and spaces at once. Only 5.52% of daily users used more than one Space regularly, 4.17% used Live Folders, 0.4% used Calendar Preview. Dia kept the browser familiar and spent its budget on chat, where no convention existed yet.
6. **Navigation recedes once you have arrived.** Linear's 2026 refresh dimmed the sidebar, shrank tabs and icons and cut separators: "Don't compete for attention you haven't earned." Test: blur a screenshot. The content must be brighter or more contrasted than the chrome.
7. **Colour is a status language in the app and a brand gesture outside it.** In T3 Code's thread list only states that carry news have colour (Done green, Approval amber, Working blue). Ordinary rows show grey relative time. If every row has a coloured badge, none of them alerts.
8. **Model the user's inbox, not the database.** T3 Code sorts work by whether it needs you: Pinned, Active, Working, Snoozed, Settled. Running work sinks out of the way and returns to the top when it finishes, fails or asks. This decides the feel of the app more than any styling.
9. **Speed is a data decision that design then spends.** Linear and Notion keep a local copy so the screen draws from the device. Linear then designs without spinners. A UI that waits for the server cannot be made to feel like Linear with shorter transitions.
10. **Show a situation, not a screenshot.** The best demos carry a believable story: a ride app's "Trip summary" project (Linear), a page that types itself from an empty state (Notion), one prompt travelling phone to Linux box to Mac mini (T3 Code). Specific content does more than device frames.

---

## 1. T3 Code

**Audience and subject.** Developers who already pay for several coding agents and run them on several machines. MIT-licensed, 117,976 GitHub stars on the study date.

**Recognisable with the logo covered:** true black, huge tight white type, and physical objects at slight angles, with jokes in the copy ("Steal our code", "Tolerated by over 500,000 devs", "Our mobile app wins awards, theirs are still loading"). The voice is as distinctive as the visuals.

**Hero composition.** Copy on the left half. On the right a desktop window tilted -4deg and cropped by the screen edge, a phone at +6.5deg in front of it, and six agent tiles at different sizes and angles that overlap both. Depth comes from overlap and size, not shadow or blur. The two small tiles "hold on to the left edge of the window" (source comment), which ties floating things to solid ones. The primary button is as wide as the three secondary buttons under it, so the block reads as one shape.

**Values (measured and source)**

| Aspect | Value |
|---|---|
| Colour | bg `#000`, cards `#0d0d0d`/`#111`, text `#f5f5f5`, muted `#a3a3a3` (8.3:1), borders white at 8% and 14%. One accent hue 264: button `oklch(.571 .21 264)`, accent `oklch(.68 .17 264)`; ok `oklch(72% .16 150)`, warn `oklch(76% .15 75)` |
| Type | System font first (`-apple-system`, then Inter). H1 86px/600, line height 1.0, tracking -0.045em. One headline at 178.6px with -0.06em and line height .86. Body 17 to 18px. Mono only for real commands (`claude auth login`) |
| Shape | Tiles radius 25% of their own size, so they look the same object at any scale. Buttons 48px high, radius 10px. Cards 16px |
| Layout | Second headline line indented 0.7em, a cheap signature that breaks the left edge |
| Entrance | `rise` 16px, 0.7s, `cubic-bezier(.2,.7,.2,1)`, delays 0/90/180/240 ms. Marks: 0.9s from 28px down, 20deg, 60% scale. Usable at about 0.4 s, settled at about 0.9 s |

**How the product is shown.** The hero uses real screenshots. The prompt box is live HTML at headline size: "I like your proposal. Have [Astra] review it and [Neon] build it on [Mac mini]". On scroll it shrinks into the "Your phone" row of a swimlane diagram and the work flows between machines. That is a sequence diagram made emotional: rows are computers, columns are time.

**The motion engineering is the lesson** (`logoPhysics.ts`):
- Each letter has its own collision box, measured from the font in use, so logos sit on letters and drop into the gaps.
- Phone and tiles hang "on a nail": still until something hits them, then they swing at most 1.2deg (large) or 3deg (small).
- Logos are gently rolled upright while falling, so most land the right way up. Physics is art-directed.
- The loop stops 500 ms after everything rests, so an idle page costs nothing. Reduced motion skips the script entirely, so its code is not run.
- Touch is never captured: "Touch stays free for scrolling."

**Responsive.** The hero scales as one picture: `--u: min(.0695vw, 1px)` and every size is `calc(var(--u) * n)`. Phones get a different composition: tiles in a row above the headline, and the swimlane becomes a vertical chain of boxes. Translated headlines shrink through a `--fit` factor so they never collide with the art.

```css
.hero { --u: min(0.0695vw, 1px); }           /* 1 unit = 1px at 1440 wide */
h1    { font-size: calc(var(--u) * 86); width: calc(var(--u) * 740); }
.phone{ rotate: 6.5deg; width: calc(var(--u) * 286); }
@media (max-width: 900px) { /* recompose, do not keep shrinking */ }
```

**Why the app works**
- **Navigation:** one thread list across all projects and machines, plus Search. A thread row has three lines: project and time, title, branch and agent. The right panel and terminal open beside the thread, never over it.
- **Every way in has a way out and a way to see it.** The contributor guide gives "snooze, find snoozed threads, unsnooze" as the test for a complete feature. Excellent generic check.
- **Undo instead of confirm:** settle, snooze, archive and unpin show a 5 s Undo toast, also on `mod+z`. Quitting needs a 1.2 s hold or two presses within 500 ms.
- **Batch by gesture:** press a row's Settle button and drag to settle the rows below it, `Esc` cancels.
- **Keyboard:** `mod+K` searches message contents too, `F6` cycles areas and each area remembers its last focus, the arrow keys move without opening. Holding Cmd shows numbers 1 to 9, and the numbers stay put while held even if new activity reorders the list. That protects muscle memory in a live list.
- **Density:** 32px controls on desktop, 36px below 640px wide, 44px "touch" sizes, 11px and 10px text steps for metadata, 46rem reading column, 17.5rem details panel. Prompt text is at least 16px on phones because iOS zooms smaller inputs.
- **Teaching placeholder:** "Ask anything. @ files, $ skills, / commands" explains the whole input grammar in eight words.
- **Speed as policy:** benchmarks for server, web, mobile and network traffic, with CI limits on payload and startup code. CSS animation that repaints continuously is discouraged because such animations "peg the GPU on high-refresh displays".

**Weakness.** The settings vocabulary is heavy (settle, snooze, archive, working, groups, environments, worktrees). Snark works for this audience and would hurt in health or banking. Low-contrast greys exist in the tokens (`#525252` on black is 2.7:1). On the homepage the falling logos cover letters of the headline for a moment.

**Transferable principles**
- Find the 3 to 8 real things your product connects, handles or produces and give them bodies.
- Art-direct physics: limits on swing, upright bias, a sleep condition, no touch capture.
- Let one element travel between sections. It turns a stack of sections into one story.

---

## 2. Linear

**Recognisable with the logo covered:** a near-black page where interface fragments glow out of darkness and fade at the edges, with small confident type. The page behaves like a photograph of a screen in a dim room.

**Hero composition.** Left-aligned two-line headline, only **44px**, two pills, then a very large app window that starts above the fold and dissolves downward. A composer overlaps the window's right edge and drifts with parallax (40px). The small headline works because the product is the picture. The same 44px over an empty page would look timid.

**Values (measured)**

| Aspect | Value |
|---|---|
| Colour | bg `#08090a`, text `#f7f8f8`, second `#d0d6e0`, muted `#8a8f98` (6.1:1), faint `#62666d` (3.5:1). Indigo `#5e6ad2` is rare: badge, toggle, checkboxes. Bright white, pale blue and acid yellow appear only on customer quote cards |
| Type | Inter Variable with unusual weights **510** and **590** (bold is 680). 44/44, 32/40, 18/28, 15/24, 13/20. Berkeley Mono for small technical labels. Tiempos Headline serif, 128px, only on the Method essay |
| Shape | Radii 4, 6, 8, 12, 16; pills 9999px. Edges are 1px inset white at 5 to 8% plus a hairline shadow |
| Layout | 1344px max, 32px inset, ruled cells with one shared hairline, not separate cards |
| Motion tokens | quick .1s, regular .25s, slow .35s (slow: third-party read of the app stylesheet), highlight in 0s and out .15s. Most hovers: .1 to .16s ease-out-quad |

**Hero choreography (measured with `document.getAnimations()`):** each word 1000 ms, 30 ms apart, starting at 200 ms; buttons at 600 ms; app window rises and un-blurs over 1600 ms from 1000 ms; a light sweep crosses it at 400 to 1150 ms; "New" pill last at 2000 ms, for 1000 ms. The order is claim, action, proof, extra. Cost: at 500 ms the headline is still almost invisible.

**How the product is shown.** Rebuilt in HTML at true size with real 12 to 13px text, then masked with gradients so only the relevant part is lit. The mask is an editorial tool: it says "look here" while keeping the context believable.

**Why the app works**
- **Opinionated model.** "Flexible software lets everyone invent their own workflows, which eventually creates chaos." "Projects should be called projects." "Simple first, then powerful." Defaults are the product.
- **Local-first (third-party analysis by Dennis Brotzky, not Linear):** reads come from memory hydrated from IndexedDB, writes apply locally and sync later, and one changed field re-renders one cell. Heavy tables load on demand, so start-up tracks structure, not issue count. The shell is themed and sized from localStorage before any script loads.
- **Keyboard:** single letters act on the focused issue, two-letter combos navigate, `Cmd+K` does everything, menus teach their shortcut in place. Everything also works by mouse.
- **Layered defaults:** change a view for yourself, "Set as default" for the workspace, "Reset to default" to return. Three clear levels of ownership.
- **No transition on list rows.** Popovers grow out of the control that opened them.
- **Mobile is its own design:** a floating pill with four icons and a separate round action button, swipe on inbox rows, metadata as chips above the keyboard. T3 Code's phone app has the same bar shape.

**Process worth copying**
- **Themes from three inputs.** 98 variables per theme became base colour, accent and contrast in LCH, a perceptual space, with elevation computed. High-contrast themes come free.
- **Stress test the concept** in inbox, list, board, split and fullscreen before building. The 2024 redesign took about six weeks.
- **Old/new toggle in the running app**, so "did we break this or was it always so?" takes one click.
- **Quality Wednesdays:** every engineer fixes one small flaw a week, many in 30 minutes or less, more than 1,000 in two years. The founding example was three buttons where one darkened instantly instead of fading over 150 ms.

**Subject to look.** The user spends all day in the tool, so the site promises focus. Dark, calm and precise is a product claim here, not a mood.

**Weakness.** The look is so copied that it now signals "generic dev SaaS" elsewhere. Section fragments are so dim that some text cannot be read. Captions carry the meaning alone.

**Transferable principles**
- Choose what is lit. Dim or mask the 70% of a product shot that is not the point.
- Weight in small steps (510, 590) gives hierarchy without size jumps. Needs a variable font.
- Put bright colour where other people speak (quotes) and keep your own voice quiet, or the reverse, but decide.

---

## 3. Vercel and Geist

**Recognisable with the logo covered:** a sheet of near-white or black, one black triangle with light behind it, and very tight thin grotesk type. Swiss poster logic: few elements, exact positions, much empty space.

**Hero composition.** A three-part horizontal line at mid height: claim left, symbol centre, three short lines right. Logos on the bottom edge. No product image at all, because infrastructure has nothing to look at. On mobile it is recomposed: symbol first, centred text, and the three lines become one mono line that scrambles from phrase to phrase.

**Values (measured)**

| Aspect | Value |
|---|---|
| Colour | `#fafafa` page, `#fff` surfaces, `#171717` text, `#4d4d4d` second (8.1:1), blue `#0072f5` for focus and links. Colour lives in product data, not chrome |
| Type | Geist Sans. H1 64px/400 at -0.06em; H2 56px/450 at -0.06em; 24px/450 at -0.04em; text 14 to 16px at 0. Tracking tightens with size. Geist Mono for machine text |
| Shape | Product radius 6px, marketing buttons are pills, menus and modals 12px, fullscreen 16px. 4px grid. Controls 32, 36, 40px |
| Motion | Colour .1 to .15s. The hero text has no entrance: complete in the first frame at 0.2 s. Only the light fades in over 1.2 s |

**One light model, two themes.** In dark mode light spills around the triangle. In light mode the same scene becomes a white halo above and a real shadow below. It was re-lit, not inverted. Good test for any theme pair: does the *idea* survive the switch?

**How the product is shown.** Through customers' products (Notion's chat, Zapier's page, Mintlify's docs) with a number beside each: "Zapier serves over 100 million monthly website visits". For an invisible product, show what stands on it.

**Geist rules an agent can use directly**
- **Colour steps have jobs:** 1 to 3 component background (rest, hover, active), 4 to 6 border (rest, hover, active), 7 to 8 strong fill and its hover, 9 secondary text, 10 primary text. State change is "next step", never a new invented colour.
- **Text styles have jobs:** Label (single line, sits with icons), Copy (multi-line), Heading, Button. 14px is the default for both label and copy; 16 is for roomier views such as modals.
- **Elevation is a named role:** base and small 6px; medium, large, menu and modal 12px; fullscreen 16px. "Favor the lowest elevation that still reads."
- **Draw each border once.** Two overlapping translucent borders darken where they cross.

**Web Interface Guidelines, the least obvious ones:** spinner appears only after 150 to 300 ms and then stays at least 300 to 500 ms; first tooltip in a group is delayed, its neighbours are instant; keep the label when a button loads; do not disable submit before the first try; put filters, tabs and open panels in the URL; hover, active and focus have *more* contrast than rest; child radius never exceeds parent radius; hit area 24px on desktop, 44px on mobile; optical alignment may beat the grid by 1px.

**Dashboard (from changelogs; it is behind login).** On 26 Feb 2026 horizontal tabs became a resizable, hideable sidebar; the same tabs exist at team and project level; projects act "as filters", so one click switches the same page between team and project; mobile got a floating bottom bar for one-handed use. The 2019 redesign put deployment status in the browser tab icon, still one of the best ideas for tools that make people wait.

**Weakness.** Very low information per screen, and light grey labels (`#8f8f8f` on `#fafafa` is 3.1:1). One "Recently shipped" cell stayed empty in our scroll captures because its canvas had not drawn. The site also breaks its own rule against `transition: all` on 11 elements, so treat guidelines as a review tool, not proof.

**Transferable principles**
- If the product is invisible, make one symbol monumental and spend all craft on its light and material.
- When the headline is in the first frame, the hero is fast by design. Animate the thing beside it.

---

## 4. Notion

**Recognisable with the logo covered:** white paper, black ink, a hand-drawn face with eyebrows and nose, and the user's own colour (covers, emoji, tags) as the only decoration.

**Hero composition.** Centred headline, one line of support, two pills, then an app window on a painted, saturated green image that bleeds past the fold. The art supplies emotion while the interface stays plain. White page plus white app without the painting would vanish.

**Values (measured)**

| Aspect | Value |
|---|---|
| Colour | `#fff`, warm greys `#f9f9f8`, `#f6f5f4`, `#dfdcd9`, text black at 95%, 90% and 54%. Nine hues with nine steps each for content. `#0075de` survives as the button colour on the older changelog page |
| Type | "Die Grotesk" 80/80 weight 500 (40/40 weight 600 on mobile), 54/56, body 16/24. Inside the product mock: the system font at 14/20, weights 450 and 550. **The marketing face and app face differ on purpose** |
| Shape | Pills for calls to action, 12px cards, 8px controls, 6px small, 4px tags. Shadows are four very faint stacked layers (max 4%) |
| Motion | Window enters in .32s, scale .96 to 1, `cubic-bezier(.22,1,.36,1)`. Small hovers .15 to .2s. App icons orbit once per 64 s |

**How the product is shown: a self-writing demo.** Frames: 0.3 s "It all starts with an idea..." with a blinking caret; 1.8 s typing the title; 3.5 s the `/` menu opens; 6 s bullets; 9 s sidebar, cover and icon arrive. It teaches the main gesture (`/`) in four seconds and shows a page growing from nothing, which is the product's promise. It has a visible pause button, required because it runs longer than 5 s. Customer proof uses the same trick: five company sidebars side by side show that one tool takes many shapes.

**Character as interface.** Built with the studio BUCK from Roman Muradov's drawing: "just eyes, brows, and a nose". The brief was "alert and engaged, but not distracting". States carry meaning: eyebrows wave while thinking, the face falls apart on error. A state machine (Rive) allows any state to blend into any other. The character *replaces* the spinner and error icon, so it earns its place. The studio set it against assistants "represented by sparkles and magic".

**Why the app works**
- **One primitive.** Everything is a block with ID, type, properties, children and parent. "Turn into" changes only the type, and hidden properties survive: a checked to-do turned into a heading and back is still checked. Principle: changing view must never destroy data.
- **Indentation is structure**, not looks, so moving a parent moves its children.
- **Progressive disclosure in place:** an empty page is a cursor. Power is behind `/`, `@` and hover handles.
- **Peak-frequency gestures get the shortest key.** AI was given the spacebar on an empty line instead of a slash command. Early feedback said it was not intuitive; they kept it for access speed.
- **Speed was repaired, not designed in.** Top complaint in 2021 was slowness. SQLite on desktop made page load and navigation 50% faster for most users. The browser version improved navigation 20% (28% Australia, 31% China, 33% India). They dropped IndexedDB because of quotas, bugs and Windows performance.

**Weakness.** Freedom moves design work to the user, exactly the "chaos" Linear warns of. The empty page scares beginners, hence templates. In our capture the cookie dialog covered the demo's right third. The word "agents" now does the job the drawings used to do on the homepage, and the page is less distinctive than its App Store art.

**Transferable principles**
- Let content supply the colour when users make the content. Keep chrome warm-neutral.
- If you use a mascot, give it jobs: thinking, listening, empty, error. No jobs, no mascot.
- Marketing may be louder than the app if the bridge (painting, face, same warm grey) is shared.

---

## 5. Arc, The Browser Company, and why Dia replaced it

**State today.** arc.net says "Thank you for using Arc". Its FAQ says Arc for macOS and Windows was deprecated on December 22. The page moves people to Dia.

**Old Arc (archived homepage, January 2024), logo covered:** flat electric blue, coral-red button, cream, chunky rounded grotesk, wavy section edges, a sticker rotated on the window, and a browser frame in the *user's* colour. It looked like a toy shop or a record label, never like software.

**Farewell page (measured).** `#0b0b0b` hero, "Exposure" serif 48px headings at -0.04em, ABC Oracle 19px/350, team signatures that fade in one by one over about 2.5 s (0.7 s each), scalloped edge kept from the old brand. Each beloved feature is paired with its new name: "Your Spaces are now Profiles", "Your Folders are now nestable Tab Groups". Excellent migration pattern: old word, new word, picture, one sentence. Expo-out `cubic-bezier(.16,1,.3,1)` at .15 to .36s gives a springy, quick feel.

**Dia now.** Golden hero with moving leaf shadows, a huge ornamental "DIA" half hidden behind the window, a white horizon arch that holds the download button. The wordmark is scenery and the claim is a smaller serif line. The arch and button stay fixed while you scroll, so the main action never leaves.

**What Arc got right**
- The frame took your theme colour, so work and personal looked different at a glance. Colour as orientation, not decoration.
- Vertical tabs, pinned things apart from temporary ones, Peek for looking without leaving. These ideas survived the product.
- "Heartfelt intensity" is the first company value, and it is visible in the work.

**Why it lost (the founder's letter and Dia's design essay)**
- **Novelty tax:** "too different, with too many new things to learn, for too little reward". Retention was strong, but it behaved like a specialist tool while the company wanted a mass product.
- **No cohesion.** Usage by daily users: more than one Space 5.52%, Live Folders 4.17%, Calendar Preview on Hover 0.4%. In Dia, chat with tabs reached 40% and personalisation 37%.
- **Bloat and speed:** "We built too much, too quickly." Dia dropped the old architecture and got speed and security as foundations.
- A saxophone (powerful, hard to learn) had to become a piano (anyone can press a key).

**Dia's design method**
- **Tuesday-morning test:** could anyone switch at 10am on a Tuesday and still get their work done?
- **Familiar, then elevated:** keep the known pattern, add craft that is noticed but needs no learning (page colour flows into the active tab).
- **One obvious way** per task. Controls appear on intent: bookmark and site settings show on URL hover. Hidden features appear only for those who use them: the profile selector shows only if you have profiles.
- **Expression follows novelty:** the overall design is restrained; animation and colour go to chat, the new part.

**The twist.** The 2026 farewell page sells Dia with vertical tabs, themes, nested groups, pinned tabs, link routing and Peek: Arc's features, back as options in a familiar product. So the ideas were not wrong. Their *order* was `(inference)`.

**Weakness.** Arc's brand promised delight on every surface, so nothing told users what mattered first. Dia's site risks the opposite: gorgeous editorial marketing for a browser whose core looks ordinary on purpose `(inference)`.

**Transferable principles**
- Count new concepts a user meets in the first session. Above one or two, move the rest behind discovery `(inference; the number is mine)`.
- Measure every beloved feature by share of daily users before giving it permanent space.

---

## Comparison

**What is shared**
- One neutral base and at most one chrome accent. Extra colour belongs to users, customers or status.
- Type does the branding: tight tracking that grows with size (-0.01em Linear, -0.045em T3, -0.06em Vercel), line height about 1.0 for display.
- Real interface text at real size in the marketing, mostly live HTML and not images (T3's hero is the exception).
- A two-tone sentence: first half bright, second half grey (Linear, Vercel, T3). **It is now a shared cliche.** Use it only when the grey half could be deleted without loss.
- Local data, command search, keyboard and undo in the apps.
- Phone apps converge on a floating bottom pill with 3 to 5 icons and a separate create button (T3 Code, Linear; Vercel's dashboard also uses a floating bottom bar).

**Where they deliberately differ**

| Question | T3 Code | Linear | Vercel | Notion | Arc / Dia |
|---|---|---|---|---|---|
| Physical rule | Dropped objects | Lit screen in the dark | One light, one form | Ink on paper | Toy, then magazine |
| H1 size | 86 | 44 | 64 | 80 | Name as artwork |
| Hero proof | Agents and two devices | One deep app view | None, then customers | App builds itself | Window in a scene |
| Voice | Cocky, funny | Calm, exact | Terse | Warm, plain | Poetic |
| Hero text appears | 0.1 to 0.7 s | 0.2 to 1.4 s | First frame | First frame | Fades with scene |
| App philosophy | Inbox of agents | Strong opinions | Predictable system | One flexible block | Familiar plus chat |

**Marketing site against app**

| | Marketing | App |
|---|---|---|
| Type | 44 to 178px | 10 to 16px, 13 to 14 is the centre |
| Motion | 0.7 to 1.6 s, choreographed | 0 to 0.25 s, 0 for repeated actions |
| Controls | 40 to 48px high, often pills | 24 to 36px, radius 6 to 8 |
| Colour | Scene, one accent | Status and user content |
| Shared on purpose | Neutral ramp, font (not Notion), voice, one gesture | same |

**What makes a copy look cheap, and what to do instead**
- **T3 Code:** random tilted icons with no meaning, everything tilted, endless floating. Instead: tilt at most three kinds of object, keep text level (T3 tilts only quotes and phone captions), let things come to rest.
- **Linear:** dark page, purple glow, grey text too dim to read, generic "Task 1" rows. Instead: write one believable project and light only the important part.
- **Vercel:** empty space around a weak symbol, thin type without the tight tracking. Instead: earn the space with one form that has real material and light, or put a product there.
- **Notion:** stock doodles, emoji as icons, pale cards on white. Instead: one illustrator's hand (or one drawing system) with jobs in the UI, and one saturated image.
- **Arc / Dia:** gradients and stickers over an ordinary layout, or novelty in basic navigation. Instead: let the user's own choice colour the frame, and be original in one place.

## Decision rules for the skills

1. `[ui]` Before CSS, write: "On this page, things behave like ___." If a proposed effect does not follow from the sentence, drop it or change the sentence.
2. `[ui]` If the product has a visible interface, make it the hero and keep the headline moderate (40 to 56px). If it is invisible, use one monumental symbol or the results customers get.
3. `[ui]` If the product connects or handles named things, those things are the hero's cast. Vary their size at least 2:1, and overlap two or more with solid content.
4. `[ui]` If you tilt objects, use fixed angles between 3 and 15deg, mix directions, larger objects tilt less. Navigation and body text stay level.
5. `[ui]` Tracking by size: 0 up to 18px, about -0.02em at 24 to 32, -0.03 to -0.045em at 48 to 90, up to -0.06em above. Check for touching letters. Use less on serif and wide faces, and none on small text.
6. `[ui]` Hero timing: headline readable by 300 ms, action by 500 ms, all settled by 1.5 s. If you want a longer show, start it *beside* finished text, as Vercel does.
7. `[ui]` If a demo loops or runs over 5 s, add a pause control and a good still first frame. Under reduced motion, show the *finished* state.
8. `[ui]` For dark and light themes, re-light the scene in each. Do not only swap variables.
9. `[ui]` Demo data: name one customer, one goal and one obstacle first, then fill all fields from that story. No "Lorem", no "Project A".
10. `[ui]` On mobile, recompose at the point where the hero stops working. Move art above or behind text, turn diagrams into a vertical chain. Do not shrink the desktop picture past that.
11. `[functional]` Ask of each animated thing "how many times a day?" Over 50: no entrance animation. 5 to 50: up to 150 ms. Under 5: up to 300 ms. First run or success moment: be generous. (Thresholds are `(inference)` from the T3 and Linear values.)
12. `[functional]` Hover and selection appear at once and leave over 150 ms:
    ```css
    .row { transition: background-color .15s ease-out; }
    .row:hover, .row[aria-selected=true] { background: var(--hover); transition-duration: 0s; }
    ```
13. `[functional]` In lists, sort by "needs me", not by date or type. Work in progress moves away and returns by itself. Every hidden state has a visible count and a way back.
14. `[functional]` Give colour only to states that ask for something or report news. Everything else is grey text. Always add a word or icon.
15. `[functional]` For each new action, list: way in, way out, way to see it, keyboard path, undo. A missing item is an unfinished feature.
16. `[functional]` If an action can be reversed, do it at once and offer Undo for 5 s or more. Confirm only what cannot be reversed.
17. `[functional]` If a list can reorder while the user aims, freeze positions while a modifier key or pointer is active.
18. `[functional]` If success is likely, update at once, sync behind, roll back with a message. If you must wait, show nothing for 150 to 300 ms, then keep the indicator for at least 300 ms.
19. `[functional]` List what users must learn. Spend novelty on the thing only your product does. All other parts use the most common pattern, made nicer.
20. `[functional]` Use a strong default workflow for teams who share work. Use flexible blocks for people who make their own space. If unsure, choose the default and allow per-user changes with "Reset".
21. `[functional]` Make changing views lossless. Switching list to board, or type to type, keeps every hidden field.
22. `[functional]` Phone version of a dense tool: 3 to 5 destinations in reach of the thumb, create as a separate button, inputs at 16px or more, 44px targets.
23. `[both]` Tokens by role and state: background rest/hover/active, border rest/hover/active, strong fill and hover, text secondary/primary. Compute them from base, accent and contrast in OKLCH or LCH.
24. `[both]` The app inherits from the brand: font or neutral ramp, one gesture, voice. It does not inherit display size, scene or choreography.
25. `[both]` Match humour to risk. Jokes in marketing and empty states are fine for expert, low-risk tools. Errors, money, health and data loss stay plain.
26. `[both]` When given a reference, extract its physical rule, its proof strategy and its motion split. Then ask what those would be for *this* subject. Never carry over the palette and font as a pair.

## Disagreements and open questions

- **One sweep or small steps?** Saarinen (2024): design debt is best paid in large sweeps, because partial updates feel disjointed. The 2026 Linear team shipped increments behind flags. Likely both: large when the structure changes, small when only the tone changes `(inference)`.
- **Opinionated or flexible?** Linear and Notion say opposite things and both succeed. The deciding factor seems to be who bears the cost of disorder: a team, or one person `(inference)`.
- **How calm is too calm?** Linear says a good refresh goes unnoticed. That suits an app opened daily by people who chose it. It is bad advice for a first visit.
- **Is novelty bad?** Arc's numbers are for a mass-market aim. For a small paid expert tool the same retention could be a success. The usage numbers also mix learnability with real need.
- **Does motion cost sales?** No team here published figures on hero animation. Linear's late headline is a risk that a well-known brand can take.
- **IndexedDB or SQLite?** Linear is reported to use the first; Notion left it. Data shape and Windows share matter. Most apps get far with optimistic updates alone, as the Linear analysis itself says.
- **Not checked:** the Linear, Vercel and Notion apps behind login (only marketing mocks, App Store images and documents), Safari, real scroll smoothness, and whether Vercel's guideline list is measured or taste.

## Sources

- https://t3.codes/ : values, frames over time and by scroll position
- https://github.com/pingdotgg/t3code : `AGENTS.md`, `docs/internals/10_web-ui.md`, `16_performance-regressions.md`, `docs/user/thread-sidebar.md`, `keyboard-focus.md`, `keybindings.md`, `appearance.md`, `apps/marketing/src/lib/logoPhysics.ts`, `components/home/*.astro`, `apps/web/src/index.css`, `components/ui/button.tsx`
- https://linear.app/ , /method , /changelog , /docs/conceptual-model , /quality : values and captures
- https://linear.app/now/a-design-reset : why redesign, concept cars
- https://linear.app/now/how-we-redesigned-the-linear-ui : LCH themes, stress tests, six weeks
- https://linear.app/now/behind-the-latest-design-refresh : dimmer chrome, warmer greys, in-app toggle
- https://linear.app/now/quality-wednesdays : weekly polish and the 150 ms example
- https://linear.app/now/design-for-the-ai-age : chat is a weak form; the workbench idea
- https://linear.app/method/introduction : opinionated principles
- https://linear.app/docs/display-options : personal and workspace defaults
- https://performance.dev/how-is-linear-so-fast-a-technical-breakdown : third-party technical breakdown, motion tokens
- https://www.figma.com/blog/karri-saarinens-10-rules-for-crafting-products-that-stand-out/ : spec as baseline, opinionated design
- https://vercel.com/ (light and dark) : values, frames
- https://vercel.com/design/guidelines : interface rules (read through a summarising fetch, plus captures)
- https://vercel.com/geist/colors , /typography , /materials , /button : colour steps, text roles, elevation
- https://vercel.com/font : Geist and its Swiss roots
- https://vercel.com/blog/dashboard-redesign (2019) and https://vercel.com/changelog/dashboard-navigation-redesign-rollout (2026) : navigation and speed
- https://www.notion.com/ , /releases : values, demo frames
- https://www.notion.com/blog/data-model-behind-notion : blocks, lossless "Turn into"
- https://www.notion.com/blog/faster-page-load-navigation and /how-we-sped-up-notion-in-the-browser-with-wasm-sqlite : speed figures
- https://www.notion.com/blog/behind-the-scenes-notion-ai : spacebar decision
- https://buck.co/work/notion-ai : the face and its states
- https://arc.net/ (farewell page) and its January 2024 copy at web.archive.org : old and new look
- https://browsercompany.substack.com/p/letter-to-arc-members-2025 : usage numbers, novelty tax (read through a summarising fetch)
- https://browsercompany.substack.com/p/the-strategy-behind-dias-design : Tuesday-morning test, novelty budget
- https://thebrowser.company/values/ , https://www.diabrowser.com/ : tone, Dia's hero
- App Store listings for Linear, Notion and T3 Code : phone app screens
