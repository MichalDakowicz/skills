# Domain research: a Google Keep replacement and its landing page

Written 2026-12-30 as raw material for a dry run of the `ui-design` and `functional-ui-design` skills. It does not design the app.

Marks: a URL means I read it. `(from memory)` means I know it and opened no page. `(inference)` is my own reading. `(seen)` means I looked at a capture or store screenshot.

Limits of this research: Reddit refused automated search, so there is no first-hand Reddit sampling. Capterra was behind a bot wall, as was Simplenote's site. The Stashpad capture failed. Notion, Samsung Notes and Stashpad are from memory only. App Store review text and some store screenshots are years old.

## Top findings

1. **Keep's core asset is speed plus a wall you can see.** A 9to5Google editor calls it his scratchpad that "need[s] to be fast above all else" and says the grid is why he stays while every other app is a list. https://9to5google.com/2026/01/03/recap-google-keep-2025/
2. **The shared shopping list is the stickiest job.** It is what brings a second person in, and it shows up again and again as the reason to stay ("Keep is an easy way to sync our shopping list to my partner and that's it", https://news.ycombinator.com/item?id=9977540).
3. **2026 left an opening.** Keep's own reminders moved into Google Tasks, Keep stopped sending the notifications, and location reminders were removed. https://9to5google.com/2026/01/15/google-keep-reminders-migration-tasks-wide/
4. **The top structural complaints:** the pile turns to mess once it grows, a checklist converts the whole note (no prose plus checkboxes), images sit only at the top, the web lags behind mobile, and there is no lock. https://tech.yahoo.com/general/articles/google-keep-missing-6-basic-163023640.html
5. **People keep scraps outside proper tools** because capture is light, content is unconstrained and the scrap stays in sight. "If it's not in my face, I'll forget it." (Bernstein et al., https://people.csail.mit.edu/msbernst/papers/TOIS-final-with-refs.pdf). The design problem is visibility over time, not filing.
6. **Ticked items are memory, not rubbish.** Sunk to the bottom, they answer "what do we usually get". https://www.lesswrong.com/posts/SbE7ouHYwMhoY4fzD/keep-move-checked-items-to-bottom
7. **The premium end of the category has converged** on a big serif or grotesk promise, a floating collage of saved things, and "organize nothing". A new landing page with that formula will look like mymind, Sublime or Cosmos (seen).
8. **The unclaimed middle (inference):** a fast, warm, shared, household-grade scrap board. Competitors are mostly either solo aesthetic collections, solo developer scratchpads, or work documents.
9. **Masonry is still the hard technical problem.** `display: grid-lanes` is supported in Safari 26.4+ but disabled by default in Chrome, Edge and Firefox. https://caniuse.com/css-grid-lanes
10. **Trust is a feature.** Users report vanished, duplicated or account-deleted notes, and Keep shows only the last-edited date. Undo, visible history and export are part of the emotional product.

## 1. What people use Keep for

| Job | How it goes | Must not lose | Evidence |
|---|---|---|---|
| Catch a thought | widget or button, type a line, leave | no title needed, no save button | recap article above |
| Shopping list | checklist shared with partner or family, ticked in the aisle | live sync, big ticks, voice add | https://itunes.apple.com store description; HN 9977540, 42138015 |
| Running to-dos | pinned checklist on the home screen | tick from the widget | https://calmara.app/blog/google-keep-vs-calmara (competitor page, weak) |
| Parking links and photos | share sheet into Keep | one-step share, OCR search | store description |
| Reference cards | address, wifi code, sizes, pinned | glanceable card, colour | store screenshot shows an address as a red card (seen) |
| Drawing, voice memo | quick capture widget offers text, list, audio, drawing, photo | transcription | store screenshots (seen) |
| Wrist and voice | "add shampoo to my shopping list", read it on a watch | voice add | https://news.ycombinator.com/item?id=36323092 |

One HN user sums up the trust boundary: blazing fast, widget, assistant, but "I don't fully trust it to always be around", so only short-lived things go in. https://news.ycombinator.com/item?id=34138186

## 2. Loves and complaints

**Loves**
- Fast, free, light, with widgets. https://news.ycombinator.com/item?id=34143597 ("blazing fast home screen widget")
- Watching items get ticked live: "It's cool to watch items be checked off the list in real time." https://apps.apple.com/us/app/google-keep-notes-and-lists/id1029207872?see-all=reviews
- The colourful grid. https://9to5google.com/2026/01/03/recap-google-keep-2025/

**Complaints**
- Reminders: moved to Tasks, needs Tasks or Calendar to notify, title editable only there, no location trigger. https://android.gadgethacks.com/news/google-keep-loses-key-reminder-features-in-tasks-migration/
- A Play review complains of duplicate calendar notifications that cannot be turned off. https://play.google.com/store/apps/details?id=com.google.android.keep&hl=en
- Same page: the character limit forces splitting notes, and the edited date replaces the original one. The limit is about 20,000 characters (19,999 cited in https://support.google.com/assistant/answer/14171370?hl=en).
- Mess at scale, no mixing of text and checkboxes, no note links, images only on top, no tables or PDFs, slow search, no lock, poor sharing outward. https://tech.yahoo.com/general/articles/google-keep-missing-6-basic-163023640.html
- "A stack of digital sticky notes", weak organisation. https://tech.yahoo.com/apps/articles/google-keeps-recent-improvements-arent-082710291.html
- Stale look and no formatting on web for years ("Antiquated" review, App Store page above).
- Shared list breakage: lists vanishing, a collaborator's edits not arriving, crashes on add (2018 review). Notes deleted when the owner's school account was deleted (2025 review). Notes mass-duplicating into checklists (2022 review). Same App Store page.
- The label filter is forgotten on relaunch (2021 review).
- Offline edits produce a "Fix conflicting edits" picker where you choose one version. https://support.google.com/keep/answer/6102239?hl=en

People also build their way around the limits: an Android Police writer makes coloured header images to get custom categories. https://www.androidpolice.com/google-keep-tweaks-made-my-notes-easier-to-find/ (inference: identity per category is a real want).

**For a school or family setting (inference):** children are among the users (an App Store reviewer says she is 14 and uses it for homework). A real launch for under-16s needs data minimisation, no third-party analytics and care over sharing with strangers. For a dry run, use invented sample data only.

## 3. Current Keep UI

**Views and structure** (seen in store screenshots, plus help pages)
- Home: search pill with menu, single/multi-column toggle and avatar. Sections "Pinned" then "Others". Masonry cards with 8px-ish corners, thin grey outline for white notes. Bottom bar with checklist, drawing, mic, image. Floating + button.
- Sidebar: Notes, Reminders, labels, Create/Edit labels, Archive, Trash, Settings.
- Open note: the whole screen takes the note colour. Top right pin, reminder, archive. Title, body or checklist with drag handles, "+ List item", collaborator avatars, "Edited" time.
- Drawing: full canvas with select, eraser, pens, undo/redo.
- Material 3 Expressive (2025): thicker search bar, buttons in rounded containers, "Sort by" on home. https://9to5google.com/2025/07/24/google-keep-material-3-expressive/
- Web app: 9to5Google says keep.google.com "definitely needs a modernization".

**Organising:** labels (maximum 50), colours and backgrounds, pin. On shared notes, labels, colours and pins are personal. https://support.google.com/keep/answer/6191044?hl=en
Colours are about a dozen soft tints with names like Coral, Peach, Sand, Mint, Sage, Fog, Storm, Dusk, Blossom, Clay, Chalk, plus illustrated backgrounds (from memory). Dark mode swaps them for deep muted versions. https://9to5google.com/2019/07/09/google-keep-dark-mode-web/ (from search summary)

**Web keyboard** https://support.google.com/keep/answer/12862970?hl=en
`c` new note, `l` new list, `/` search, `j/k` next/previous, `Shift+j/k` move note, `n/p` list item, `x` select, `Enter` open, `e` archive, `#` trash, `f` pin, `Ctrl+g` grid/list, `Esc` finish, `Ctrl+]`/`[` indent, `?` help. Keep these; switchers have them in their hands.

**The official marketing** (seen: workspace.google.com/products/keep): white, Google blue buttons, grey skeleton-bar illustrations, "Capture what's important and get things done", "Shopping lists, to-do's, or brainstorm ideas?". It shows no real person's mess. This is the easiest thing to beat.

## 4. Core loop and step counts

Counts are from memory of the current apps plus the sources. Verify them on a device before quoting them.

| Task | Keep on Android | Target for v1 |
|---|---|---|
| New text note from home screen | widget tap, type, back = 2 taps + typing | 1 tap + typing, autosave |
| New note inside the app | + then type choice = 2 taps; 1 with "Create text notes by default" (the recap article confirms the setting exists because the new button made it two steps) | 0 to 1: a composer already there |
| New checklist | + then List = 2, then Enter per item | type `- ` or one key |
| Add to the shared list | open app, open list, tap "+ List item", type = 3 taps | 1 from widget or pinned strip |
| Tick in the shop | widget tick = 1; in app 2 to 3 | 1, with undo |
| Set a reminder | open note, bell, choose time, save = 3 to 4; then a second app notifies | type "tomorrow 9" and accept a chip |
| Share with a person | note, menu, Collaborator, email, save = 4 + typing | link or remembered household, 2 |
| Archive | swipe or `e` = 1 | 1 with undo |
| Find it later | search, type, scan cards = 2 + reading | search as you type with colour, image and list filters |

**Journey from thought to finding it again**
1. A thought arrives while the hands or the head are busy.
2. Capture. Every decision asked here (title, folder, colour, type) is where the thought gets lost (inference, supported by "lightweight entry" in Bernstein).
3. It lands on top of the wall. Seeing it is the reminder.
4. It sinks as newer notes arrive. This is where Keep fails.
5. Recall is by partial memory: the colour, roughly when, a picture, "the one with the list". An HN builder says he forgets the keywords to search for (https://news.ycombinator.com/item?id=46847487). So search needs colour, type, person and time, not only words.
6. Act: tick, copy, call, turn into something longer.
7. Retire: archive or delete, and feel good about it. Or it rots and becomes guilt.

## 5. Competitors: look and interaction

| App | Landing page (seen unless noted) | In-app idea worth knowing |
|---|---|---|
| Apple Notes | capture hit the wrong guide page, so none | quiet white document with a floating tool pill; circular yellow ticks; text, checklists, scans and drawings mixed in one note (store shots, seen); maths solves inline (Yahoo article) |
| Bear | centred, red mark, little bear and sparkle doodles, "Markdown notes you'll love", "Write naturally" | typography as the product, inline tags, themes; store art says "For every kind of mind" |
| Things (craft reference) | pale blue-grey, huge icon, calm, awards, device family | the to-do "transforms into a clear white piece of paper" when opened; a draggable + button you drop where the item should go; type anywhere to search. https://culturedcode.com/things/features/ |
| mymind | orange sun-glow, huge serif "Remember everything. Organize nothing.", coloured word pills, manifesto | AI sorting, no folders, search by colour and date; store shots in saturated orange and black |
| Cosmos | off-white, scattered floating object thumbnails, "Find your next lamp with character" | visual collection, discovery |
| Craft | sky, torn-paper collage, serif headline, pastel doc cards | documents as cards with covers |
| Sublime | giant tight lowercase headline over mossy stone 3D lettering and a butterfly, "a second brain with a soul" | curation as gardening |
| Obsidian | near-black, violet button, graph, "Sharpen your thinking" | local files, links, graph |
| Antinote ($5, iOS due January 2027) | black, mint icon, feature tour as live demo | one scrap at a time, swipe between, auto-delete, maths and variables, global hotkey; "Antinote is for temporary". https://antinote.io/ |
| Tot | loud purple and magenta, seven coloured dots | exactly seven slots, colour is the navigation; a limit as the feature |
| Drafts | blue with a circuit of icons, "Where Text Starts" | opens to a blank page, actions send text elsewhere |
| Amplenote | cream, monospace headline with highlighter, a quoted user | notes, tasks and calendar linked |
| Stashpad (from memory) | dark, speed-focused | chat-like stream, keyboard first |
| Notion (from memory) | black and white with hand-drawn faces | blocks; too heavy for a scrap |
| Samsung Notes (from memory) | device marketing | pen-first pages with covers |
| Simplenote | bot wall | plain synced text (from memory) |

**Borrow:** Things for how an item opens and how controls feel; Tot for constraint as identity; Antinote for showing features by doing them; Bear for text that looks good with no effort.

**Category clichés, with a replacement for each**

| Cliché | Do instead |
|---|---|
| "Your second brain", "Capture ideas", "Organize your life" | name a real moment: "Milk. The plumber's number. That song." |
| Floating collage of pastel cards and stock photos | one believable household's board on one real Tuesday, with typos and ticks |
| Lightbulb, brain, sparkle | marks from the physical act: tear, pin hole, strike-through |
| Grey skeleton bars in illustrations | real sentences |
| "Simple. Fast. Beautiful." | show the capture happening, with a visible timer or keystroke count |
| AI organises it for you | promise what stays put and what comes back, and when |
| Black with a violet or mint glow (developer scratchpads) | pick the ground colour from the chosen artefact |

Choose by asking: could this sentence or picture sit on mymind's page unchanged? If yes, it is not specific enough.

**Unclaimed positions (inference, from the set above only)**
- A household board that two or more people trust, with visible "who added, who ticked".
- Honest forgetting: notes that age in view and ask once before leaving.
- "Comes back to you": time-based resurfacing inside the app itself, now that Keep hands reminders to another app.
- Playful and tactile for ordinary people, not for productivity enthusiasts.
- Exit as a promise: plain export, and nothing lost when an account goes.

## 6. Emotional reality

- Scraps hold mismatched things together: half a name plus a phone number, a tracking code, a poem. Forcing a schema breaks them (Bernstein, section 7.2).
- Scraps play five roles: temporary storage, archive, work in progress, reminding, unusual data (same paper). A v1 card must serve all five without asking which.
- People place notes "in the way" of routines to make them visible (same paper, citing Bellotti).
- The note pile as graveyard: "my notes went in and died" (https://news.ycombinator.com/item?id=18837457); "stuff you don't even know you forgot" (https://news.ycombinator.com/item?id=23606789).
- Home lists are also social: artefacts and their placement shape relations within a family (Taylor and Swan, abstract: https://www.microsoft.com/en-us/research/?p=151872).

(inference) Feelings to design for: relief when it is out of your head; mild shame at the mess; small dread of an unsorted pile; the pleasure of crossing off; the sting of "I know I wrote it down"; warmth when someone else adds "ice cream" to your list.
(inference) Rule of thumb: never count the mess at the user (no "143 unsorted"). Celebrate the small win at the moment of ticking, briefly.

## 7. Artefacts, rituals and words

All from memory or inference; seeds, not facts.

- **Surfaces:** fridge door with magnets, cork board with pins, hallway chalkboard, monitor edge, dashboard, back of the hand, margin, inside cover.
- **Objects:** till receipt (long thermal strip, fades with time), back of an envelope, torn-off corner, index card, sticky note curling at one edge, perforated pad by the phone, luggage tag, cloakroom ticket, carbon-copy order pad, spike that holds paid bills in a cafe, kitchen order rail, seed packet, matchbook.
- **Rituals:** checking pockets before the wash, writing the list at the table before going out, "add it to the list" shouted across the flat, crossing off with a hard line, emptying the bag on Friday, clearing the fridge door in January.
- **Words:** jot, scribble, scrap, pin, stick, stash, tear off, cross out, "don't forget", "we're out of", "call her back".
- **Physics to steal:** paper tears, curls, fades and stacks; magnets snap; receipts grow downward; a spike keeps order of arrival; a strike-through has a direction and a speed.

Choose one artefact system and let it decide shape, motion, sound and copy. Mixing corkboard, receipt and notebook gives costume, not concept (inference).

## 8. What a small honest v1 needs

**Must**
1. Instant capture: composer open on load, autosave, offline.
2. One note type that mixes text lines and checkboxes (answers the biggest structural complaint).
3. Wall with pin, newest first, stable positions.
4. Colour (a small set, each with a defined meaning-free identity in light and dark).
5. Search as you type, plus filters for colour, has-list, has-image.
6. Archive and trash with undo.
7. Ticked items sink, stay as suggestions.
8. Phone and desktop layouts; full keyboard use on desktop.

**Strongly wanted:** shared list with live ticks (auth and permissions, so a risk area), in-app "bring this back" times, image attach, export.

**Say no to in v1:** drawing, voice transcription, OCR, AI sorting, location reminders, labels if colour plus search suffices, folders, rich text beyond lists. Name the omissions honestly on the landing page.

**Dry-run note (inference):** reminders with real push and sharing with real accounts are the expensive parts. A local-only build can still test both skills if sharing is simulated and labelled as such.

## 9. Hard UI problems

**Masonry order**
- CSS columns fill top to bottom then across, so reading order and tab order contradict recency. WebKit notes the same about Multicolumn. https://webkit.org/blog/17758/when-will-css-grid-lanes-arrive-how-long-until-we-can-use-it/
- Grid Lanes places each item in the shortest lane, so tabbing goes across visible content. https://webkit.org/blog/17660/introducing-css-grid-lanes/ Ship a fallback:
```css
.wall { display: grid; grid-template-columns: repeat(auto-fill, minmax(240px, 1fr)); gap: 16px; align-items: start; }
@supports (display: grid-lanes) { .wall { display: grid-lanes; } }
```
The fallback leaves gaps under short cards but keeps DOM order equal to visual order. If the look demands packing, place cards into columns with JavaScript and keep DOM order by recency.
- Editing a note must not reshuffle the wall. Recompute order on leaving the view, not on keystroke. Keep "Sort by" separate from manual order.

**Keyboard in a masonry**
- Use one tab stop for the wall (roving tabindex). Arrow keys go to the geometrically nearest card in that direction, `j/k` follow recency. Focus returns to the same card after closing it. After archive, focus the next card and offer undo (`z`).

**Note growth**
- Cap card height (about 8 to 12 lines or 320px), fade, and show "6 more, 4 ticked". Long lists must stay tickable without opening.
- Show a one-line note large and a long one small: size by length gives the wall rhythm (the store screenshot does this with an address, seen).
- Editor grows from the card in place; on the phone it becomes a sheet with the same colour.

**Colour and dark mode**
- Store a token name, never a hex. Define each colour twice: light tint with near-black ink, deep low-chroma ground with near-white ink. Check 4.5:1 for all pairs, including ticked grey text.
- Never use colour as the only signal: give each a name, and optionally a shape or texture.
- A white note on a white page needs an edge; decide what "no colour" looks like first.

**Mobile capture**
- The field must focus with the keyboard up on open. iOS web will only raise the keyboard from a user gesture (from memory), so put the composer where one thumb tap hits it, at the bottom.
- Drafts survive a killed tab: write locally on each input.
- Keyboard covers the toolbar: anchor tools above it with `visualViewport`.
- A scroll must not open the keyboard (a long-standing Keep iOS complaint in the App Store reviews).

**Sync and sharing:** merge checklist changes per item, never ask the user to pick a whole version. Show who ticked what, quietly.

## 10. Six seed directions

1. **The receipt.** One thermal strip that grows downward; lists tear off when done; monochrome with one stamp ink; old entries visibly fade, never vanish.
2. **The fridge door.** A spatial board where things stay exactly where you stuck them, magnets and all, shared by a household, with handwriting-sized type and snappy magnet physics.
3. **The spike.** A cafe order rail: every thought is a ticket, you work it off and spike it; loud condensed type, high contrast, keyboard fast.
4. **The tide.** No grid: a calm river of time where notes drift down and the ones you asked for wash back up in the morning; big serif, slow motion, two colours.
5. **The pocket.** Phone first, a small fixed number of pockets you can rummage through, and a weekly "empty your pockets" ritual to keep or toss; chunky, tactile, playful.
6. **The margin.** A typographic ledger for one dense column: coloured marginal marks instead of coloured cards, proofreader's strikes and circles as gestures; editorial and sharp.

## Decision rules for the skills

- [functional] If the app is for capture, count taps and decisions from intent to first character. More than one tap, or any required field, is a defect.
- [functional] If users fear losing things, ship undo for every destructive action and show where archived items went.
- [functional] If a list gets reused, sink ticked items and offer them as suggestions; do not delete them.
- [functional] If cards can be rearranged by the system, only do it when the user is not looking at them.
- [functional] If the layout is masonry, test: tab through 12 cards and watch focus. If it jumps below the fold before covering the visible row, change the placement.
- [functional] If a data model offers "text or checklist", ask whether one model with a per-line checkbox does both.
- [both] If users choose colours, design them as paired light/dark tokens and compute contrast for both.
- [both] If there is no reference, pick one physical artefact of the subject and derive surface, edge, motion, empty state and verbs from it.
- [both] If there are references, take one mechanism from each and write down why it fits; never take a whole look.
- [ui] If the category converges on a formula (here: huge serif promise plus floating collage), list it first, then give a replacement for each element.
- [ui] If showing a product on a landing page, use one consistent invented person or household with specific, imperfect content; no skeleton bars.
- [ui] If the product is fast, prove it on the page with a working composer the visitor can type into (local only, nothing sent).
- [both] If competitors charge or lock in, state export and deletion plainly in the copy.

## Disagreements and open questions

- Simplicity versus features: 9to5Google's editor and many HN users want Keep to stay light; Android Police writers want headers, tables, links and locks. A v1 should side with light and fix only the mixed-note limit.
- Grid versus list: the grid is loved for being scannable, and it is also where order and long notes break down.
- "Organize nothing" (mymind, Antinote) versus colour and labels as identity (the header-image workaround).
- Temporary versus permanent: Antinote says temporary is its own product; Keep users store wifi codes for years. Does the wall need two zones?
- Is the dry run a web app only? Widgets and voice, both central to Keep loyalty, then cannot be matched, and the landing page should not imply them.
- Open: real device step counts, current Keep web appearance after sign-in, exact current palette, Reddit sentiment.

## Sources

- https://9to5google.com/2026/01/03/recap-google-keep-2025/ : 2025 changes, why the grid and speed matter
- https://9to5google.com/2025/07/24/google-keep-material-3-expressive/ : current Android visual changes
- https://9to5google.com/2026/01/15/google-keep-reminders-migration-tasks-wide/ : what the Tasks migration changed
- https://android.gadgethacks.com/news/google-keep-loses-key-reminder-features-in-tasks-migration/ : reminder losses
- https://tech.yahoo.com/general/articles/google-keep-missing-6-basic-163023640.html : feature gaps
- https://tech.yahoo.com/apps/articles/google-keeps-recent-improvements-arent-082710291.html : organisation complaints
- https://www.androidpolice.com/google-keep-tweaks-made-my-notes-easier-to-find/ : colour and header workarounds
- https://apps.apple.com/us/app/google-keep-notes-and-lists/id1029207872?see-all=reviews : loves and failures from reviews
- https://play.google.com/store/apps/details?id=com.google.android.keep&hl=en : limit, dates, notification complaints
- https://support.google.com/keep/answer/3187168?hl=en : reminder flow
- https://support.google.com/keep/answer/6191044?hl=en : labels, colours, pins
- https://support.google.com/keep/answer/12862970?hl=en : keyboard shortcuts
- https://support.google.com/keep/answer/6102239?hl=en : sync conflicts
- https://support.google.com/assistant/answer/14171370?hl=en : note and share limits
- https://workspace.google.com/products/keep/ : official marketing look and copy
- https://itunes.apple.com/search?term=google+keep+app&entity=software&country=us : description and screenshots (same API used for Apple Notes, mymind, Bear, Things)
- https://news.ycombinator.com/ items cited inline (via hn.algolia.com) : real usage and trust
- https://www.lesswrong.com/posts/SbE7ouHYwMhoY4fzD/keep-move-checked-items-to-bottom : ticked items as memory
- https://people.csail.mit.edu/msbernst/papers/TOIS-final-with-refs.pdf : information scraps study
- https://www.microsoft.com/en-us/research/?p=151872 : home organising systems (abstract only)
- https://webkit.org/blog/17660/introducing-css-grid-lanes/ , https://webkit.org/blog/17758/when-will-css-grid-lanes-arrive-how-long-until-we-can-use-it/ , https://caniuse.com/css-grid-lanes : masonry status and fallback
- https://en.wikipedia.org/wiki/Google_Keep : pin and reminder history
- https://culturedcode.com/things/features/ , https://antinote.io/ , https://mymind.com/ , https://tot.rocks/ : interaction and copy
- Captures in `C:/skills/research/ui-design/_captures/`: keep-site, keepweb-mobile, bear, things, mymind, cosmos, craft, obsidian, sublime, antinote, tot, drafts, amplenote (the Apple Notes, Simplenote and Stashpad captures failed and were removed)
