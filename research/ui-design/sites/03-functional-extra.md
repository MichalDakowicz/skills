# Functional products: Uber, Citymapper, Spotify, Superhuman, Raycast, Things 3, Figma

Evidence labels: a URL number like [S3] points to Sources. `(seen)` = I looked at it in a capture or App Store screenshot. `(inference)` = my own conclusion. `(from memory)` = not opened. Contrast ratios are computed from captured colours.

## Top findings

1. **Rank information by the moment, then cut from the bottom.** Uber gave its lock-screen view a written order: P0 time to pickup, P1 licence plate and car photo, P1 driver name and photo, P2 trip progress. It then used that order to settle design and engineering arguments. Rider cancellations at pickup fell 2.13%, driver cancellations 2.26% [S2]. Write a P0/P1/P2 list per state, not per screen.
2. **Explain a wait step by step and people stay.** Uber's shared-ride product showed each background step ("finding riders going your way", "finding a car") with an info icon for how the ETA is worked out. An A/B test showed 11% fewer cancellations after request [S1]. A bare spinner is the weakest option for any wait where the system does several real things.
3. **A progress bar may be non-linear if it is honest about the end.** Uber reserves the last 20% of the bar for the last 2 minutes, whatever the total wait [S2]. The bar gets precise exactly when the person has to act.
4. **Show the certainty of a number, not only the number.** Citymapper puts a small yellow signal mark on live times and leaves it off timetable times, writes `~24 min` and `£14+` for estimates, and lists the next three departures ("in 0, 4, 8 mins") so one missed train is not a surprise (seen) [S5, C2].
5. **Upgrade data in place.** I caught Citymapper mid-load: a route row first read "Every 3 min", then the same slot read "in 0, 4, 8 mins" with the live mark. Same row height, same order, nothing jumped (seen) [C2]. Render the good-enough answer first, then replace it in the same box.
6. **Hiding a control costs more than the space it saves, once people use it all day.** Figma's redesign tried floating panels, blend mode behind an icon, "clip content" in a dropdown, and optional labels. All four were reversed after use: they slowed people down, forced a wait for a tooltip, added a click, or broke accessibility [S11].
7. **Teach the shortcut at the place where the slow way is used.** Raycast moved its hidden action menu into a permanent bottom bar that prints the current action and its key [S8]. Superhuman shows the shortcut inside the command palette [S6]. The slow path becomes the lesson for the fast path.
8. **Required first steps with good defaults beat checklists and tooltips.** At Superhuman, checklists, tooltips and nudges had "zero impact". Full-screen, unskippable steps with smart defaults went from 30% to over 98% completion. Teaching the two keys that finish the job (`e` done, `h` remind) instead of navigation keys (`j`/`k`) lifted self-serve activation from 40% to 50% [S7].
9. **Speed is a budget plus prediction, not faster animation.** Superhuman treats 100ms as the ceiling, aims under 50ms, and prerenders the threads you will likely open next [S6b]. Figma preloads the frames reachable within a few clicks [S13]. Raycast keeps its view rendered at full size behind a small window so expansion has nothing to load [S9].
10. **Dragging the "create" button to where the item belongs removes a form.** In Things you drop the plus on a day, a heading or the Inbox, and the date or project is already set [S14, S15]. Position is an input. It needs a plain tap version too, because nobody discovers it alone.

## State of the captures

- All seven sites were captured. Nothing was a bot wall, but several are poor evidence.
- **Spotify**: desktop shows the real web player with a cookie sheet over the bottom third. The 390px capture is only a black page with a cookie sheet that overflows to the right.
- **Superhuman** and **Figma**: cookie boxes cover a large part of the 390px views. **Uber**: later frames show a sticky "See prices" bar. **Raycast**: scroll-revealed parts were caught almost invisible.
- These are marketing pages. For real app screens I used the App Store sheets (2026-12) and extra captures.
- `base.uber.com` rendered blank in the browser and returned only a title as text. I use the open-source Base Web tokens instead [S3]. So nothing here is a quote from Base's motion or layout guidance.
- Spotify's own article on its Now Playing bar (spotify.design) now redirects to a 404. The KTH page with the 2010 Spotify latency paper is gone too. I read a Spotify engineer's slides instead [S10].
- Added under `_captures/`: `citymapper-directions` (live route results, 1440 and 390), `citymapper-lockscreen`, `citymapper-london`, `spotify-playlist`, `functional-extra-store/<name>.png`.

## 1. Uber

**Core loop, about 4 taps:** Where to? -> pick a suggested place -> ride type (one already selected) -> confirm pickup spot. Then wait, ride, rate (seen in store order; tap count is inference).

**On screen, and left out**

| Moment | Shown | Left out |
|---|---|---|
| Destination | Two fields, Home, Work, recent places, keyboard already open | Map, prices, ride types |
| Choose ride | Route on map, about 3 options, each with price, arrival time, minutes away, seats | Driver, car model, fare breakdown |
| Confirm pickup | Zoomed map, one pin, one line of address, one button | Price and ride options |
| Waiting | Car position, walk time, **plate in the largest type**, driver photo, message field | Everything about booking |
| Rate | Face, five stars, three tip amounts | Map detail |

- Each screen answers one question and has one full-width black button whose label repeats the choice: "Choose UberX", "Confirm pickup" (seen).
- **Order chosen for a technical reason:** asking for the destination first gives GPS time to settle before the pickup point is set [S4]. Spend the user's typing time on slow work.
- **Navigation:** the map stays; a bottom sheet changes on top of it. People keep their place because the route never leaves (seen).
- **Two shapes carry the flow:** circle = start, square = end, joined by a line. The same pair appears in the form, on the map, and on the website (seen).
- **Waiting:** see Top findings 2 and 3. The Dynamic Island design went through several rounds so drop-off time would not be read as the phone's clock [S2]. Check a number against its neighbours, not alone.
- **When the app is not running:** version one relied on the app being alive; testers saw stale or never-ending trips. Updates now come from the server by push [S2]. A live view needs an end state and a "last updated" answer.
- **One-handed:** choices and buttons sit in the lower half; search is at the top but the keyboard brings suggestions near the thumb (seen).
- **Look with the logo covered:** black, white, grey map, small white cars, circle-line-square. Blue means "you" and safety.
- **Values** (web capture): UberMove 36/44 bold for headings; UberMoveText 14/20, 16/24, 18/24; 48px buttons with 8px radius; 36px pills with full radius; #111111 on white = 18.9:1; no shadows on the page.
- **Motion tokens** [S3]: linear for colour and opacity; `cubic-bezier(.22,1,.36,1)` for entering; `(.64,0,.78,0)` for leaving; `(.83,0,.17,1)` for moving; steps of 100 to 1000ms, plus 1500 to 7000ms for long loops.
- **Dark pattern:** the US FTC's 2025 complaint says cancelling Uber One could take up to 23 screens and 32 actions, and calls out small grey text for key terms [S16]. These are allegations; Uber denies them. Test: count steps to leave against steps to join.
- **Transfer:** one question per screen; name the choice in the button; keep the shared object (map, document, order) fixed and change only the sheet.

## 2. Citymapper

**Core loop, about 3 taps:** Get Me Home (or a destination) -> pick a route -> GO (seen; count is inference).

- **Different modes side by side.** Walk 45 min / 189 cal, Cycle 27 min / £1.65, Cab 27 min / £14+. Three small cells, then transit routes (seen). Each mode shows the second number people care about for *that* mode: calories for walking, money for a cab. A forced uniform "price" column would be worse.
- **The row is a sentence made of signs.** Line badges in the operator's real colours, price, large duration, then departures in grey. The duration is 20px/700; everything else is 14px (captured). You can scan the right edge only.
- **Left out of the list:** transfer stations, stop names, walking parts, line names. They appear one level down with details that save real time: best entrance, best carriage, next three trains (seen).
- **Uncertainty words** (seen, [S5, S5c]):

| Situation | Notation |
|---|---|
| Live | yellow signal mark + "in 0, 4, 8 mins" |
| Timetable only | "Every 3 min", no mark |
| Estimate | `~24`, `£14+` |
| Confirmed schedule | "15:50 (On Time)" |
| Risky | tag "tight transfer" |

- **GO mode changes by stage, not by page.** The lock screen keeps one card with a fixed frame, and the content changes [S5]: walking = next turn plus whether you have time to spare; waiting = next departure, best carriage, delays; riding = stops left. "Arrive 10:04" stays bottom right in all of them (seen).
- **Notification rule:** "We'll not send you unnecessary alerts." The one they do send is "get off" [S5b]. Good test: would missing this alert cost the user something they cannot undo?
- **Off-route is not an error.** It reroutes by itself [S5].
- **"More trips in the next hour"** shows that leaving later can be faster [S5c]. For time-based choices, show the neighbours of the best answer.
- **AI used narrowly:** two routes picked with a reason and coloured tags, "Classic" results kept, and no location sent to the AI provider [S5d].
- **One-handed:** round GO button at the lower right of the map; swipeable steps with dots (seen).
- **Look with the logo covered:** full-bleed green #37AB2E, line-drawn round characters with an arrow for a face, rounded bold type (proxima-soft), a bathtub that takes "0 min". Humour sits in pictures and copy, never in the numbers.
- **Values:** cards 20px radius; hover lift `transform .3s cubic-bezier(.2,.8,.1,1)`; colour changes 100ms; route rows about 82px tall.
- **Weakness:** white on that green is 2.99:1, and the price text is the same green on white at 14px. Both fail the 4.5:1 text rule. Keep the bright green for areas and large type; use the darker green in its own palette (#24711F) for small text.
- **Transfer:** give the state of the data its own mark; keep a fixed answer (arrival time) in a fixed corner through every stage.

## 3. Spotify

**Core loop, 2 taps:** open -> tap play on something already on screen. Playing continues while you do anything else (inference from screens).

- **Two jobs run at once:** listening (long, passive) and browsing (short, active). The design keeps them apart: a player that survives navigation, and content that scrolls under it. The phone mini player was changed in 2021 to float and take the colour of the current song (search result from Android Headlines and 9to5Google, not opened).
- **One colour, one meaning.** On dark grey, green #1ED760 marks play and the current song. It is not used for ordinary links or headings in the product (seen; 9.8:1 on #121212). On the full player the play button is white, because artwork colour is behind it.
- **Artwork is the interface.** Page headers take their colour from the cover and fade into #121212 (seen). The app looks different every minute with no decoration of its own.
- **Shape tells type:** square = song or album, circle = artist (seen on web). No labels needed.
- **Left out of a song row:** duration, album, play count on phone. Only cover, title, artist, one menu (seen). The desktop table adds album, date and time because there is room.
- **Speed:** a Spotify engineer's 2010 slides give 200ms as what people feel as instant, 265ms as the median time to start a track, and say the target is monitored in the client. How much to buffer is decided by simulating the last 15 minutes of transfer rates, trading stutter against delay [S10]. For media, a later start is better than a stop. A search summary of the same team's slides says the next track is fetched near the end of the current one (not opened).
- **Constraint design:** Spotify Lite was tested for reading on small, low-resolution and cracked screens [S10b].
- **Input:** touch and swipe on phone; on desktop `Space` play/pause, `Ctrl/Cmd+K` search, right arrow add to queue, `Ctrl+/` for the list [S10c].
- **State across devices:** the queue shows where sound comes from ("Kitchen Speaker") in green (seen). If the effect happens elsewhere, name the place.
- **Look with the logo covered:** black frame, grey rounded panels with 8px gaps, heavy tight sans, colour only from covers, one green circle.
- **Values:** SpotifyMixUI 14 and 16px, titles 24/700; cover radius 6px; 56px play circle; `.15s cubic-bezier(.3,0,0,1)` for colour and scale; hover button `.2s ease-out`; heavy shadow `0 8px 24px rgba(0,0,0,.5)` only on floating parts.
- **Weakness:** the home page serves the business too. Music, podcasts, audiobooks, video and events compete for the same space, so the thing you came to resume can move. Shuffle, Smart Shuffle and Autoplay are easy to confuse; in 2025 Spotify added switches to turn the last two off [S10d]. If automation picks for the user, show it in the list as different and let them stop it.
- **Transfer:** find out if your app has a long-running thing (a call, timer, upload, build). If so, give it one permanent, small, controllable home outside page navigation.

## 4. Superhuman

**Core loop, 1 key per email:** read -> `E` done or `H` remind -> next one. Reply and send are extra keys.

- **One decision at a time.** The inbox is split into named streams with counts (Important 6, VIP 5, Review 3), so each stream needs one kind of attention (seen). On the phone the stream tabs are at the bottom above the navigation, near the thumb.
- **Every action exists three ways:** button, shortcut, command. They define shortcut and command in the same code [S6].
- **Command palette rules** [S6]:
  - Same key everywhere, and the same key closes it and returns focus to where it was.
  - If `Cmd+K` already means "link" in an editor, first press = link, second press = palette.
  - Shows 5 commands, and the last is cut off on purpose so people scroll.
  - Fuzzy match, drop scores under a threshold (they use 0.0015), take the best score across title and aliases.
  - Show the alias that matched: type "archive", see "Mark Done (Archive)". It teaches your word without punishing theirs.
  - Rare commands get score x 0.5; some are hidden until typed; context raises or lowers scores.
- **Speed:** local database, prerendered threads, constant measuring, few animations; the renderer shows an email in 1 to 2 frames, under 32ms [S6b].
- **Errors as undo:** after sending, `Z` undoes. The notice teaches the key at the moment it matters, really does it, and undo stays available for 10 more seconds after "Got it" [S7].
- **Practice area:** a fake inbox to clear with real keys. In the first version, mouse clicks on buttons made them jiggle instead of work [S7].
- **"Get Me To Zero":** one step archives everything older than a date. Scary, but 57% of new users accept [S7]. People cannot adopt a new system on top of old mess.
- **Reminders have written answers:** "tomorrow: Thu, 8:00 AM", "in 2 days: Sat 8:00 AM", and "if no reply" as a default condition (seen). Show the resolved value next to every relative choice.
- **Look with the logo covered:** the product is nearly plain (white, thin rules, light text), and emotion comes from a large landscape photo at the empty moment (seen on the welcome screen; full-photo inbox zero is from memory). Purple #714CB6 is for send and confirm.
- **Values** (site): Super Sans VF at unusual weights 360 and 440; 39/46.8 with -1.07px tracking; 8, 12, 16px radius; ink #292827 on #F7F5F2.
- **Weaknesses:** read tracking was on by default for senders and invisible to recipients, with location, until criticism in 2019 [S17]. "Recent Opens" is still a headline feature in the store (seen). The people harmed were not users, so no user metric showed it. Also: a site about saving time greets you with a cookie sheet and an AI sales chat covering the same corner (seen).
- **Transfer:** find the one decision repeated 50 times a day and make it one key or one thumb swipe with undo, never a confirm dialog.

## 5. Raycast

**Core loop, about 5 keys:** hotkey -> 2 or 3 letters -> `Enter` -> gone.

- **It appears, serves and leaves.** The interface is a guest on top of other work. Success is time until it closes.
- **Fixed grammar everywhere** [S8b]: `Enter` = main action, `Cmd+Enter` = second, `Cmd+K` = all actions, `Esc` = one step back, `Cmd+Esc` = home. Extensions must use the shared navigation and are rejected if they fake it [S9c]. Learn once, use in thousands of tools.
- **Bottom bar:** left = where you are, and toasts; right = main action with its key, then "Actions" with its key (seen) [S8]. Status and next step always live in the same line.
- **Ranking order** [S8b]: exact alias, alias prefix, fuzzy title, subtitle and keywords, then how often and how recently you picked it. Personal habit is the *tie breaker*, not the boss, and "Reset Ranking" exists. That is why the list feels both personal and predictable (inference).
- **No results is not a dead end:** fallback commands take the typed text (search the web, ask AI) [S8c].
- **Memory of place with an expiry:** you choose if it reopens where you were or at home, immediately or up to 180 seconds later [S8c]. Excellent default question: *after how long does "where I was" become "in my way"?*
- **Loading and errors** [S9b, S9c]: draw the frame at once with a loading bar; never return an empty list before data arrives, because "No results" would flash; if the network fails and there is a cache, show the cache and a toast; validate a field on blur and clear the error on change; update one toast from "working" to "done" instead of stacking.
- **Native feel** [S9]: no hand cursor on controls, no hover highlight on most of them, settings in a real window, tooltips that can leave the window. They render before showing, warm up the emoji font at startup, and admit the cost: 350 to 450 MB against 200 to 300 MB before, and a short delay for cold windows.
- **Look with the logo covered:** red diagonal light on near-black, keyboard keys as objects, keycaps with four inset shadows. The tool itself is quiet, translucent grey.
- **Values:** Inter 14/500 with +0.2px tracking; UI rows 13px; radius 6, 8, 11, 12px; window about 750px wide in the demo with 38px rows; key press `.2s`, `cubic-bezier(.23,1,.32,1)`.
- **Weakness:** no visible map of what it can do; new users must know what to type. On the site, secondary text drops to 3.75:1 (#6A6B6C) and even 2.03:1 (#434345).
- **Transfer:** one input, one list, one main action, with the keys printed. Works for admin tools and pickers, not for exploring or comparing.

## 6. Things 3

**Core loop:** phone: tap plus -> type -> Save (2 taps). Mac: `Cmd+N` or global `Ctrl+Space` -> type -> `Cmd+Return`. Then each morning: open Today and tick.

- **Lists are answers to "when?"**: Today, This Evening, Upcoming, Anytime, Someday. Not priority levels or status columns. Start date and deadline are separate fields [S15], so "when I work on it" and "when it is due" do not fight.
- **Empty fields are not shown.** An open to-do is a white sheet with title and notes. Date, tag, checklist and deadline are small icons in the corner until used [S14]. A closed row carries only small marks for what exists (note, list, tag) (seen).
- **Left out:** priority, assignee, status, progress percent, comments, counts of overdue shame. One red badge at most (seen).
- **Keeping your place:** the row itself opens into a card while the rest of the list fades back [S15]. Nothing slides in from the side, no modal, no new page. A WIRED review quoted by the makers says the "unfolding animations keep your place" [S14]. The animation code is their own [S14].
- **Drag and select:** drag the plus (finding 10); swipe down the circles to select many; hold and the group gathers under the finger [S14].
- **Type Travel:** on the Mac just start typing, no shortcut, and search opens [S12, S14]. Works because the list has no other use for bare letters. It is the opposite choice from Superhuman, where bare letters are commands.
- **Forgiving date input:** "Tom", "Sat", "in fou", "Wed 8pm" [S14]. Results show while typing.
- **Keys with a pattern:** `Ctrl+]` and `Ctrl+[` move the start date by a day; add Shift for a week; `.` and `,` do the same for the deadline [S12]. One idea gives eight shortcuts.
- **Sync with priorities:** a new reminder is pushed to all devices at once, other changes wait for the normal round [S14]. Not all data needs to be equally live.
- **Look with the logo covered:** white, a bold black title with one small coloured icon (yellow star, red calendar, teal layers), blue plus, project progress as a tiny pie. Colour is in the icons, not in the surfaces. That is why it is calm but not grey.
- **Values** (site): blue #4F91FB and #5C9CF5; body #303336; cards 18px radius on #F2F5F7; shadow `0 2px 8px rgba(0,0,0,.1), 0 0 2px rgba(0,0,0,.1)`.
- **Weakness:** the best gestures are invisible, and the project name under a task is very pale (seen; not measured). Blue links are 2.55:1 on the page background. The 2017 review missed attachments and a web API [S15]; an AI connection (MCP) arrived only in December 2026 [S14b]. Focus means slow to add.
- **Transfer:** open details in place; show icons only for what exists; name views after the question they answer.

## 7. Figma

**Core loop:** pick tool with one key -> drag -> adjust in the right panel -> no save step. Others see it live.

- **Layout:** objects left, canvas centre, properties right, tools bottom centre. The canvas gets all colour; the tool is white, grey and black (seen).
- **The reversals** [S11] are the best public evidence on density:

| Tried | What happened | Final |
|---|---|---|
| Floating panels | Cramped small screens, designs showed behind them, rulers moved away, slower | Attached, resizable; floating only in "Minimize UI" and lighter products |
| Blend mode behind an icon | Had to wait for a tooltip to know the state | Hidden while default; a visible dropdown once changed |
| Clip content in a menu | One extra click, often | Checkbox |
| Optional short labels | Hurt accessibility | Full labels that match the screen-reader labels |

- The blend mode answer is a general rule: **default = hidden, changed = visible with its value.**
- **Everything applies at once.** A change shows locally before the server agrees; incoming values that conflict with your unconfirmed change are ignored, so the object does not flicker back [S13b]. Conflicts resolve per property, last one wins.
- **Undo is defined by a promise:** undo many steps, copy something, redo to now, and the document must be unchanged [S13b]. Your undo must not wipe what others did since.
- **Offline is an icon, not a wall.** An icon and tooltip in the toolbar show the connection state (search summary of the help page). Edits are written to disk as small changes and merged later, with a version checkpoint before and after the merge so it can be reverted [S13c]. A 100ms stutter at each save was judged unacceptable.
- **Speed matches what the user sees:** a small page should open fast even in a huge file. Loading by page cut the slowest 5% of loads by 33% [S13]. Rendering puts your own edits before other people's [S13d].
- **Presence:** named, coloured cursors on the work itself (seen). Who and where, with no list to read.
- **Phone:** a viewer, not an editor: Recents, Search, Activity, Mirror (seen). A small honest role is better than a cramped full tool.
- **Rollout:** old interface could be switched back on during beta, because "you have a work deadline for Friday" [S11].
- **Look with the logo covered:** blue selection boxes with square handles, coloured name flags, black pill buttons, light sans, big plain text over loud user work.
- **Values** (site): figmaSans 16/400 and 320, 30/36 at -0.66px, 72/72 at -1.44px; figmaMono labels; `.18s ease-out` nearly everywhere; radius 8 and 24px and pills; shadow `0 24px 70px rgba(0,0,0,.1)`.
- **Weakness:** the panel keeps growing; before the redesign the team said adding features felt like "playing Tetris" [S11]. The first view of the site at capture time was grey boxes and a half-typed sentence, with the cookie box on top (seen).
- **Transfer:** the user's work is the loudest thing; controls show state without hover; local change first, network after.

## 8. What repeats across all seven

I kept only things with evidence in each product (table is partly inference).

| Principle | Uber | Citymapper | Spotify | Superhuman | Raycast | Things | Figma |
|---|---|---|---|---|---|---|---|
| **A fixed anchor** that never moves | map | map, arrival time | player | mail list | search field and bottom bar | the list | canvas |
| **Start with a guess**, not a blank | Home, Work, recents | Get Me Home | recent covers | sorted streams | favourites, history | Today | recent files |
| **One loud thing** | black button | GO | green play | send | selected row | blue plus | the user's work |
| **Show an answer first, refine later** | ETA range, then car | timetable, then live | buffered start | prerendered mail | cached results | local data | page by page |
| **Details one level down, in place** | sheet | steps | player | thread | action panel | card | right panel |
| **Real values, not labels** | "2 min away" | "in 0, 4, 8" | time left | "Thu, 8:00 AM" | key names | "Sat" | pixel values |
| **Brand shows at quiet moments** | cars, shapes | characters | cover colours | photo | red light, keys | icons | cursors |

The last row matters most for good looks: **none of them put personality into the controls.** It lives in illustration, content, the empty moment, or one object. The controls stay plain so they are fast. That is how to be bold and usable at once.

## 9. Where they contradict each other, and why

| Question | Side A | Side B | What decides |
|---|---|---|---|
| Animate? | Things: every change moves | Superhuman: as little as possible | How often per minute, and does the object change place? Move things that travel; swap things that are only replaced |
| Bare letters | Superhuman: commands | Things: search | Is the main verb "act on this" or "go to that"? Pick one for the whole app |
| Hide or show controls | Things hides empty fields | Figma puts them back | Few fields, used sometimes: hide. Many fields, set all day: show |
| Teach | Superhuman: forced lesson | Uber, Citymapper: no lesson | New habit with long payoff: teach. Used in a hurry on a street: must be obvious |
| Order of results | Spotify: changes to keep it fresh | Raycast: stable, learned slowly | Discovery wants change. Muscle memory needs stability |
| Reopen where? | Figma, Spotify: where you were | Raycast: home after a delay; Uber: the active trip | Long work: resume. Short errand: reset. Something running: show that |
| Density | Citymapper: many options | Uber: about three | Is the choice the product, or an obstacle before it? |
| Alerts | Citymapper: almost none | Uber: constant live card | A card that updates silently is not an alert. Interrupt only when the person must move |
| Hover effects | Spotify: play button on hover | Raycast: almost none | Mouse browsing against keyboard. Never the only way to an action |

## 10. What an AI-made version would get wrong

(inference, based on common generated output against the evidence above)

- **Uber:** search, map, promo cards and ride list on one screen; a spinner saying "Finding your driver..."; plate number small and grey. *Fix:* write the table from section 1 first, one question per screen, largest type for what is compared with the real world.
- **Citymapper:** equal cards with icon, title, description and badge; "12 min" with no hint if live; one brand colour on every line. *Fix:* one row per route, right-aligned duration, operator colours kept, a mark for live data, same slot for both states.
- **Spotify:** green on headings, links, borders and charts; neon gradient; player rebuilt on each route so sound stops. *Fix:* green only for playing, colour from artwork, player mounted above the router.
- **Superhuman:** a palette with 8 navigation links added to a normal mail app; confirm dialog before archive; animated list. *Fix:* register all actions in one table that feeds button, key and palette; optimistic change plus undo; next item selected at once.
- **Raycast:** a centred glass box with glow and three fake results; "No results found" flash; no keys printed; `Esc` closes everything. *Fix:* bottom bar with real actions, `Esc` one step, fallback rows, keep old results until new ones exist.
- **Things:** a dashboard with stats, priority chips in four colours, a modal with ten fields. *Fix:* one list, title first, fields as icons, card opens in the row.
- **Figma:** floating rounded panels because they look modern, icon-only controls with tooltips, full-page loader. *Fix:* attached panels, visible values, load the current page first.

Common to all: the generated version designs the **filled, finished state of one screen**. These products are good in the seconds *between* states.

## Code patterns worth lifting

Progress that is precise at the end (Uber's rule; the code is mine):
```js
// last 20% of the bar = last 2 minutes. total and left in seconds.
const progress = (total, left) => total <= 120 ? 1 - left / total
  : left <= 120 ? 1 - 0.2 * (left / 120)
  : 0.8 * (total - left) / (total - 120);
// If the ETA grows, hold the bar and say why. Do not run it backwards. (inference)
```

Upgrade in place (Citymapper's pattern):
```html
<p class="departs" data-source="schedule">Every 3 min</p>
<p class="departs" data-source="live"><svg aria-label="Live">...</svg>in 0, 4, 8 min</p>
<style>.departs{min-height:1lh;font-variant-numeric:tabular-nums}</style>
```

One table for every action (Superhuman's rule):
```ts
{ id:'done', title:'Mark done', aliases:['archive'], key:'e',
  when: ctx => ctx.selection.length > 0, weight:1, run, undo }
// button label, tooltip key, palette row and shortcut list all read from this
```

No false "empty" (Raycast's rule): `data === undefined` -> frame plus loading bar; `data.length === 0` -> empty view with a next step; `error && cache` -> cache plus toast; `error && !cache` -> message plus retry.

## Decision rules for the skills

- [functional] Before layout, write one table: each state of the core loop, the question the person has then, P0/P1/P2 information, and what is left out. If nothing is left out, the state is not designed.
- [functional] If the person compares a value with the real world (plate, platform, table number, code), make it the largest text in that state.
- [functional] If a wait is over about 2 seconds and has real steps, name the step that is running. If steps are not known, say what is known and the usual time. Never invent steps.
- [functional] If a value can be live, estimated or old, give each its own notation and write it down once. Do not rely on colour alone.
- [functional] If better data will arrive, reserve its box now and swap the content. Order and height must not change under a finger.
- [functional] If a setting is at its default, it may be hidden. If it was changed, show it with its value.
- [functional] If a control is used many times an hour, no menu and no tooltip may stand between the person and its state.
- [functional] If an action can be undone, do it at once and offer undo for about 10 seconds with its key. Confirm only what cannot be undone.
- [functional] If an app has a long-running thing, mount its control outside page navigation, with pause/stop and where it is happening.
- [functional] If people use it on the move with one hand: main action in the lower part, about three options visible, suggestions before typing.
- [functional] If people use it for hours at a desk: attached panels, visible labels, one key grammar (main, second, all actions, back, home), printed next to the actions.
- [functional] Choose the meaning of bare letter keys once: act or search. Ignore them inside text fields.
- [functional] Search order: exact alias, prefix, fuzzy title, keywords, then habit as tie breaker. Show the alias that matched. Offer something useful for no match.
- [functional] Decide the reopen rule: resume, reset after N seconds, or show what is running.
- [functional] If a new habit is needed, teach at most the two actions that finish the job, by doing them on safe sample data. Otherwise skip the tour and use good defaults.
- [functional] Interrupt only if missing the message costs something that cannot be undone soon. Everything else updates silently in a fixed place.
- [functional] Steps to leave, cancel or refuse must not exceed steps to join. Consider people affected who are not users.
- [both] If an object moves or grows, animate that same object from its old place. If content is only replaced, swap it or fade in 100 to 200ms. If it happens many times a minute, do not animate it.
- [both] Give the accent colour one job sentence ("green = playing now"). If you cannot finish the sentence, use weight or size instead.
- [both] If the user's content is colourful, keep the frame neutral and let content give the colour. If content is only text and numbers, bring colour as a full surface (Citymapper), a photo (Superhuman) or bold icons (Things).
- [both] Put personality in the empty moment, the illustration, the one signature object or the copy. Keep controls and numbers plain.
- [both] If a bright brand colour fails 4.5:1 with its text, keep it for areas and large type and add a darker version for small text. Do not make the brand duller.
- [ui] Build recognition from something the product does (circle-line-square route, keycap, cursor flag, live mark), not from a decorative background.
- [ui] A product site should let the core action start in the first view, as Uber and Citymapper do with their two-field forms. Cookie and chat boxes must not cover it or each other.

**Check before finishing:** screenshot loading, partial, live, stale, empty, failed and done. The anchor must be at the same pixel in all of them. Then blur one 8px: the first shape you see must be the P0 item or the main action.

## Disagreements and open questions

- **How fast is instant?** Superhuman: under 50ms wanted, 100 the limit. Spotify slides: 200ms. Both fit if typing and selecting use the first and starting media the second (inference).
- **Do steps shown during a wait need to be true?** Uber's article presents them as explanation. Research on effort shown to users is often used to defend fake progress. Recommendation: only real events; a false step is found out on the second use.
- **Forced onboarding:** the 98% completion is partly automatic, since people had to finish or leave, as the author says himself. The better evidence is the activation change from 40% to 50%. It comes from a paid tool with motivated users.
- **Uber's figures** are self-reported, without error ranges.
- **Superhuman's "keyboard is faster than mouse in almost all cases"** is a company claim. I did not check the studies.
- **Not verified:** Base's own guidance on motion and one-handed use; Spotify's reasoning for the Now Playing bar; real animation timing in Things, Uber and Citymapper apps (I saw stills only); how each app shows a payment failure or no driver found.
- **Store screenshots are staged**, and some Uber ones look older than the current app (square buttons). Layout is good evidence, exact current styling is not.

## Sources

- [S1] https://www.uber.com/en-GB/blog/applied-behavioral-science-at-scale/ : waiting theory, granular steps, 11% result.
- [S2] https://www.uber.com/gb/en/blog/live-activity-on-ios/ : information priority, 20% / 2 min curve, server updates, results.
- [S3] https://raw.githubusercontent.com/uber/baseweb/main/src/themes/shared/animation.ts : motion tokens with comments on use.
- [S4] https://time.com/4554138/uber-app-update-2016/ : destination first and GPS warm-up. Also https://techcrunch.com/2023/02/22/uber-redesigns-app-for-simpler-more-personalized-experience/ : later home screen.
- [S5] https://citymapper.com/i/2553/citymapper-introduces-ios-lock-screen-navigation : content per stage.
- [S5b] https://citymapper.com/i/517/go-your-personal-trip-assistant : GO and the single alert.
- [S5c] https://citymapper.com/i/2571/pick-the-best-time-to-leave-and-spend-less-time-waiting : next hour of trips, tight transfers.
- [S5d] https://citymapper.com/news/2838/citymapper-now-uses-ai-powers-to-help-you-choose-the-best-route : narrow AI use.
- [C2] https://citymapper.com/directions (King's Cross to London Eye), captured 2026-12-30 in `_captures/citymapper-directions` : live and timetable rows.
- [S6] https://blog.superhuman.com/how-to-build-a-remarkable-command-palette/ : palette rules and scoring.
- [S6b] https://blog.superhuman.com/superhuman-is-built-for-speed/ : latency targets, prerendering.
- [S7] https://review.firstround.com/superhuman-onboarding-playbook/ : onboarding experiments with numbers.
- [S8] https://www.raycast.com/blog/a-fresh-look-and-feel : bottom bar, bigger search, compact mode.
- [S8b] https://manual.raycast.com/search-bar.md and https://manual.raycast.com/keyboard-shortcuts.md : ranking and key grammar.
- [S8c] https://manual.raycast.com/settings.md : pop to root, escape, fallbacks.
- [S9] https://www.raycast.com/blog/a-technical-deep-dive-into-the-new-raycast : native feel, rendering tricks, memory.
- [S9b] https://developers.raycast.com/information/best-practices : errors, loading, validation. [S9c] https://developers.raycast.com/basics/prepare-an-extension-for-store : navigation rule, flickering empty state. Toasts: https://developers.raycast.com/api-reference/feedback/toast
- [S10] https://www.slideshare.net/slideshow/codebits/5756482 : 200ms, 265ms, buffer simulation.
- [S10b] https://engineering.atspotify.com/2020/12/how-we-built-it-spotify-lite-one-year-later : design for weak devices.
- [S10c] https://support.spotify.com/us/article/keyboard-shortcuts/ : desktop keys.
- [S10d] https://techcrunch.com/2025/05/07/spotifys-latest-update-gives-users-more-control-over-their-listening-experience : queue and autoplay controls.
- [S11] https://www.figma.com/blog/our-approach-to-designing-ui3/ : reversals and reasons.
- [S12] https://culturedcode.com/things/support/articles/2785159/ : Things shortcuts.
- [S13] https://www.figma.com/blog/speeding-up-file-load-times-one-page-at-a-time/ : load by page, 33%.
- [S13b] https://www.figma.com/blog/how-figmas-multiplayer-technology-works/ : local first, no flicker, undo.
- [S13c] https://www.figma.com/blog/behind-the-feature-autosave/ : offline changes, checkpoints.
- [S13d] https://www.figma.com/blog/keeping-figma-fast/ : own edits rendered first, tests on older laptops.
- [S14] https://culturedcode.com/things/features/ : plus button, open card, Type Travel, dates, sync. [S14b] https://culturedcode.com/things/blog/ : December 2026 MCP release.
- [S15] https://www.macstories.net/reviews/things-3-beauty-and-delight-in-a-task-manager/ : independent review, tasks as objects, limits.
- [S16] https://www.ftc.gov/news-events/news/press-releases/2025/04/ftc-takes-action-against-uber-deceptive-billing-cancellation-practices : allegations on cancelling.
- [S17] https://mikeindustries.com/blog/archive/2019/06/superhuman-is-spying-on-you : read tracking critique.
- App Store screenshots through the iTunes lookup service, December 2026 (`_captures/functional-extra-store/`).
