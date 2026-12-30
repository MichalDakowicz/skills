# UX planning maps and seamless navigation
## Top findings
1. **An object map is the highest-value planning artifact for an agent.** Objects, their relationships and the actions on each one give you the screens, the navigation items, the URLs and the empty states almost mechanically, and they can be read straight out of a brief or a database schema with little invention.
2. **Research-style maps (empathy, journey, mental model) are the ones an agent can most easily fake.** NN/g allows hypothesis versions, but every note must trace to evidence or be labelled an assumption, and "mapping from memory" risks turning team belief into "evidence" later. Tag every line, and if almost all lines are assumptions, do not draw the map.
3. **A breadboard (places, affordances, connections, all in words) is the right format for an agent's flow design.** It is plain text, it exposes missing steps, and it cannot slide into premature visual design.
4. **Back means "the previous thing I perceived", not the previous URL.** Baymard: 59% of e-commerce sites break at least one Back expectation (overlays, filtering/sorting, accordion steps, list position). Anything that looks like a new view needs a history entry.
5. **Visible navigation beats hidden navigation, and the penalty is worse on desktop.** NN/g: desktop users used a hidden menu 27% of the time against 48-50% for visible or combined, and were at least 39% slower. Never put desktop primary navigation behind a hamburger.
6. **Each tab keeps its own navigation state, tabs navigate and never act, and they stay visible** (Apple HIG). Losing your place when switching tabs is one of the clearest "broken" feelings.
7. **Container choice follows one question first: does the user need the screen underneath?** No and the task is long: page. Yes: inline, side panel or non-modal. Modal only for a short, blocking thing, mainly to prevent irreversible loss.
8. **Client-side routing silently removes three things the browser did for free:** scroll restoration, focus reset and the page announcement. They must be rebuilt, and a focused heading tested best with screen reader users (Fable/Gatsby).
9. **A deep link must build a believable history.** Android: a deep-linked screen gets a synthetic back stack as if the user had walked there, and "Up" never leaves the app. On the web, give deep pages a parent link that works with no history.
10. **Plan in this order: objects, then tasks, then places, then states, then layout.** Skipping to screens is how apps end up with two ways to do one thing and no way to do another (inference).

## Part 1. Maps and planning
### The honesty rule for all of them
An agent has no users. It has a brief, a codebase, maybe competitor products and reviews. Tag every line:
- `[E]` evidence: the user said it, or it is in the code, data or a cited page.
- `[I]` inferred from evidence or a well-known platform convention.
- `[A]` assumption. Invented. Must be checkable.
- `[?]` open question that changes the design. Ask it, or pick a reversible default.

Rules (inference, built on NN/g hypothesis mapping):
- Never write quotes, percentages, personas with names and ages, or emotion curves without `[E]`.
- If more than about two thirds of a map is `[A]`, replace it with a list of questions.
- A map must change a decision. After drawing it, write one line: `Decides: ...`. If you cannot, delete it.

Running example: **Jot**, a small personal notes app. Brief: "write notes fast, find them later, group them".
### 1.1 Jobs to be done (job stories)
- **Question:** why would anyone open this, and in what situation?
- **Pays off:** at the very start, and whenever a feature list has no priority. Skip for a change to an established flow.
- **Honest version:** the situation usually comes from the brief `[E]` or is a guess `[A]`. Do not invent a persona to carry it. (Format "When..., I want to..., so I can..." from memory.)
```
JOB: When <situation>, I want to <motivation>, so I can <outcome>.

J1 When a thought hits me mid-task, I want to capture it without choosing where it goes,
   so I can get back to what I was doing. [I from "write notes fast"]
J2 When I need something I wrote weeks ago, I want to find it from a half-remembered word,
   so I can use it. [E "find them later"]
J3 When notes on one project pile up, I want to group them, so I can see them together. [E]
Decides: capture is 1 action from anywhere; filing is optional and happens later.
```
### 1.2 Empathy map
- **Question:** what do we know about one type of user's mindset? Four quadrants: says, thinks, feels, does; not chronological (NN/g).
- **Pays off:** only when there is real material (interviews, support tickets, reviews). For an agent with none, almost never.
- **Honest version:** built from app-store reviews of comparable apps, citing each. A sparse quadrant stays empty.
```
USER: person keeping work notes. Source: brief only.
SAYS  : (empty, no quotes exist)
THINKS: "will I find this again?" [A]
FEELS : rushed while capturing [A]
DOES  : writes short fragments, rarely titles them [A]
Verdict: 0 evidence. Do not use; turn into questions: do they title notes? how many per week?
```
### 1.3 Journey map
- **Question:** what happens to one person over time toward one goal, and where does it hurt? Lanes: phases, actions, thoughts, emotions, opportunities (NN/g).
- **Pays off:** multi-session or multi-channel experiences (onboarding, purchase, return after a week). Not for a single screen.
- **Honest version:** phases and actions only. Drop the emotion curve unless sourced. Label the whole thing "hypothesis map".
```
HYPOTHESIS MAP. Actor: new Jot user. Goal: trust it with real notes.
Phase    | Action                    | Risk of dropping out                  | Response
Arrive   | open app, empty screen    | does not know what to do [I]          | cursor already in a new note
Capture  | type, leave               | unsure it saved [I]                   | visible "Saved" state
Return   | come back next day        | cannot see yesterday's note [A]       | open on recent list
Retrieve | search half-remembered    | no match, gives up [A]                | search body, tolerate typos
Decides: first run has no tour; autosave is visible; Recent is the home screen.
```
### 1.4 Experience map
- **Question:** how do people achieve this goal in general, across any product? Product-agnostic (NN/g).
- **Pays off:** entering a space you do not understand, or looking for where a product could fit. Rarely for UI work.
- **Honest version:** from competitor teardowns and public writing, each step sourced.
```
Goal: "not lose a thought". Product-agnostic.
notice thought > pick a place (paper, chat to self, notes app) > jot > forget > hunt > reuse or rewrite
Weak point: "pick a place" (friction) and "hunt" (scattered places). [A]
Decides: compete on those two steps, not on formatting.
```
### 1.5 Service blueprint
- **Question:** what has to happen behind the screen for each step to work? Layers split by the lines of interaction, visibility and internal interaction, plus physical/digital evidence (NN/g).
- **Pays off:** sync, email, payments, moderation, support, staff handoffs. It is the one map an agent can fill almost entirely from code `[E]`. Skip for a purely local app.
```
Step          | Capture note       | Open on second device      | Delete
Evidence      | "Saved" label      | note appears               | undo toast
User action   | types              | opens app                  | taps delete
--- line of interaction ---
Frontstage    | local write, label | show cache, then refresh   | hide row
--- line of visibility ---
Backstage     | queue, sync API    | fetch since cursor         | soft delete, purge 30d
Support       | database           | auth, database             | cron
Fail point    | offline: queue [I] | conflict: keep both [I]    | purge too early
Decides: UI needs offline and conflict states.
```
### 1.6 Task analysis (HTA)
- **Question:** what are all the steps and sub-steps to reach a goal, and in what order or condition (the "plans")? (NN/g)
- **Pays off:** repeated, high-frequency or complex tasks. It is where speed problems show: count steps.
- **Honest version:** an expert walkthrough of the steps the UI requires `[E]`; how often people do it is `[A]`.
```
0 File a note into a notebook            Plan: 1, 2, then 3.1 or 3.2
  1 find the note        [1.1 open search  1.2 type  1.3 pick]
  2 open "Move to"       (shortcut M)
  3 choose target        [3.1 pick existing  3.2 type new name, Enter creates]
Count: 5 actions. Frequency: weekly [A].
Decides: creating a notebook lives inside "Move to", not on a separate screen.
```
### 1.7 User story mapping
- **Question:** what is the whole product, and what is the thinnest end-to-end version? Activities across the top, steps under them, details stacked by priority (NN/g).
- **Pays off:** new apps and large features; choosing v1. Skip for a single feature. It maps interactions, not feelings.
```
ACTIVITY  Capture            Find                 Organise            Share
STEPS     new, type, save    browse, search       move, tag, delete   export
v1 ------ quick new,         recent list,         notebooks, trash    -
          autosave           text search
v2        paste image        filters              tags                export .md
later     voice              saved searches       bulk edit           public link
Decides: v1 is one full row across activities, not all of "Capture" first.
```
### 1.8 User flow and wireflow
- **Question:** which path, with which branches, gets a task done? A wireflow draws it with simplified screens and arrows from the actual hotspot (NN/g).
- **Pays off:** branching flows (auth, checkout, import). Wireflows suit apps where one screen changes with input; they work less well across many static pages (NN/g).
- **Honest version:** draw the unhappy paths. They are the part that is usually missing.
```
FLOW delete note
[note] -Delete-> (soft delete) -> [list] + toast "Deleted. Undo" 8s
   toast Undo -> [note] restored
   offline    -> queued, same UI
[trash] -Delete forever-> <confirm modal> -yes-> gone
WIREFLOW
[ List: rows ]--tap row-->[ Editor: (<) title, body, (...) ]--(...)-->[ Sheet: Move | Delete ]
```
### 1.9 Breadboarding and fat-marker sketches (Shape Up)
- **Question:** where does it live, how do you get there, what is on it, where does it take you?
- **Pays off:** every non-trivial feature. This should be an agent's default sketch.
- **Method:** places (screens, dialogs, menus), affordances (buttons, fields, copy), connection lines; words only. Use a fat-marker sketch only when 2D arrangement is the actual problem. Chapter warns people get attached to incidental layout.
```
Recent
------
[search field] -> Search results
[+ New] -> Editor
note rows -> Editor

Editor
------
title, body (autosave)  "Saved"
Move to... -> Move picker
Delete -> Recent (toast: Undo)

Move picker
-----------
filter/create field
notebook list -> Editor

FAT MARKER (only for: where does the list go on tablet)
| nav |  list  |       note        |
```
Note: a Desmos retrospective found these sometimes too thin for a team to start building from. An agent building it itself should add a state list (1.13) before coding.
### 1.10 Sitemap / screen map
- **Question:** what places exist and how are they nested?
- **Pays off:** more than about 5 screens, or any content site. From code, it is the route table `[E]`.
```
/                Recent (start)
/n/:id           Note
/nb              Notebooks
/nb/:id          Notes in notebook
/search?q=       Results
/trash
/settings
(overlay) move picker, command palette
Depth max: 3. Decides: 4 top destinations (Recent, Notebooks, Search, Settings); Trash sits under Settings.
```
### 1.11 Object-oriented UX (ORCA)
- **Question:** what things does this product consist of? ORCA: Objects, Relationships, Calls-to-action, Attributes.
- **Method:** forage nouns from the brief; for each object list core content, metadata and nested objects; map relationships; list actions per object; prioritise for MVP (A List Apart).
- **Pays off:** every app with data. Skip for a landing page.
```
OBJECT    CONTENT       METADATA                RELATES                  ACTIONS (on it)
Note      title, body   updated, pinned         in 0..1 Notebook; n Tags new, edit, pin, move, delete, restore
Notebook  name          colour, count           has n Notes              new, rename, delete (notes survive)
Tag       name          count                   on n Notes               add, remove, rename
Checks: every object has list, one, empty and deleted state. Every relation is a link both ways.
Not objects: "Search", "Recent", "Trash" are views of Note.
```
### 1.12 Mental model diagram and concept map
- **Mental model diagram (Indi Young):** towers of user behaviours grouped into mental spaces, features aligned underneath to find gaps. Its input is interviews. An agent without them should not claim one.
- **Concept map:** nodes joined by labelled verbs. Use it to untangle confusing domain vocabulary before naming things (from memory).
- **What the agent really needs:** the expectations users bring from other products. NN/g: people form models from other sites, and it is usually better to conform than to teach.
```
BORROWED EXPECTATIONS (instead of a diagram)
"notes app" -> newest on top; autosave; no Save button; swipe to delete; search at top [I]
We differ on: (nothing) / if we differ, say how the UI teaches it.
CONCEPT MAP
Note --lives in--> Notebook     Note --labelled by--> Tag     Trash --is a view of--> Note
Decides: never call Notebook "folder" in one place and "notebook" in another.
```
### 1.13 State charts
- **Question:** what states can this thing be in, and what moves it between them? Statecharts are state machines with hierarchy to avoid state explosion (statecharts.dev).
- **Pays off:** anything async, offline, multi-step or with more than two booleans. Honest by nature: it comes from the logic `[E]`.
```
EDITOR
loading -> ready | notFound | error(retry)
ready.sync: clean -edit-> dirty -800ms-> saving -ok-> clean
                                        saving -fail-> dirty(offline, retry)
ready.sync: saving -409-> conflict -keep mine|theirs|both-> clean
leave(dirty|saving) -> flush; if it fails keep local draft
Decides: UI for each leaf: skeleton, not-found page, "Saved"/"Saving"/"Offline", conflict panel.
```
### Minimum sets and order
This is a recommendation (inference). Keep the whole plan on one or two screens of text.
| Project | Make, in this order | Add only if |
|---|---|---|
| Landing page | 1) one job story and the one action wanted, 2) visitor question list in order (becomes section order), 3) breadboard of CTA to result, including form states | multi-page: sitemap |
| Small app (1-3 objects) | 1) job stories (3), 2) object map, 3) screen map with URLs, 4) breadboard of the top 2 tasks, 5) states per screen | async or offline: state chart |
| Medium app (4-10 objects, roles) | 1) job stories per role, 2) object map, 3) story map with v1 cut, 4) navigation and screen map, 5) breadboards or wireflows of top 5 tasks, 6) HTA of the 1-2 daily tasks, 7) state charts | backend handoffs: service blueprint; long onboarding: hypothesis journey map |
Why this order: objects constrain navigation, tasks test it, states complete it, layout comes last.

## Part 2. Navigation
### Information architecture
- Top-level items are usually nouns (objects) people return to, plus at most one primary verb that sits outside the nav (Apple: tab bars are for navigation, actions belong in toolbars).
- Broad and specific beats deep and vague. NN/g: deep hierarchies are harder to use, and few categories per level force generic labels. Flat works when categories are distinct; very long lists overlap and overwhelm.
- Beyond a few levels, add shortcuts into deep content and breadcrumbs.
- Test a tree without pixels: for each top task write the click path. A task whose first click is a coin toss between two items means the categories overlap (inference, a self tree test).
### Choosing the model
| Situation | Model |
|---|---|
| 1 object, depth 2 | list and detail; no nav chrome beyond a header |
| 2-5 peer areas, used often, phone | bottom tab bar |
| 2-5 areas, web content or simple app, desktop | top tabs / top bar |
| 6+ destinations, or user-created containers (projects, notebooks), desktop | sidebar, max 2 levels |
| deeper than 2 levels | sidebar + list column + detail (split view) |
| one task per visit (kiosk, check-in, settings) | hub and spoke |
| expert, many actions, keyboard | command palette **in addition to** visible nav |
| position itself is the meaning (canvas, map, board) | spatial, with zoom-to-fit, minimap or "back to content" |
- Numbers: more than 5 items is hard to fit in a mobile bar (NN/g); Apple says avoid an overflow "More" tab and keep defaults at 5 or fewer. Material guidance as mirrored by SAP: rail for 3-7 items.
- Hub and spoke costs a return trip between siblings (NN/g). Do not use it for apps where people hop.
- Sidebar (Apple): no more than two levels, do not hide it by default, let people collapse it and reorder, keep critical actions off the bottom.
- Sidebar and tab bar are one model at two widths (Apple `sidebarAdaptable`).
### Command palette
From Superhuman: one shortcut available everywhere that also closes it and returns focus; every command in it; case-insensitive fuzzy match; aliases shown next to the real name; hide only irrelevant commands and boost contextual ones; a half-cut last row signals more. Show the shortcut next to each command and recents on empty query (inference). It is an accelerator: it fails as the only route because it needs recall.
### Breadcrumbs, up and back
- Breadcrumbs show hierarchy, not history; current page last and not linked; one canonical path; not on flat or linear sites; on phones do not wrap, show the parent only (NN/g).
- GOV.UK: every question page in a transaction has an on-page Back link that returns the page as the user last saw it; never combine it with breadcrumbs. So: breadcrumbs for hierarchies, back link for linear flows.
- "Back" in the browser is history. "Up" is the parent. In-app arrows labelled with a destination ("Notebooks") are "up" and should go to the parent even after a deep link (Android; labelling is inference).
- Baymard's example of breakage: an in-page Back that pushes a new entry, so the next system back returns to where you just left. An in-app back should pop history when the previous entry is yours, else `replace` with the parent:
```js
// keep a depth counter in history.state on every push
const goUp = (parent) => history.state?.depth > 0 ? history.back() : location.replace(parent);
```
- Back expectations (Baymard): closes an overlay, gallery or mobile filter screen; undoes the last filter/sort visibly; returns to the previous accordion step; returns to the same list position. Gray areas: embedded wizards (push a step entry if it fills most of the screen, is long, or holds typed data), in-page expansion and "read more" (no entry), instant anchor jumps (entry), smooth scroll (usually not).
### URL as state
- Put in the URL whatever a user would share, bookmark, reload or press Back on: route, selected item, search query, filters, sort, page, tab.
- Keep out: unsaved form text, hover and menu state, toasts, secrets, personal data.
- push or replace (sources disagree on filters): **push** when the user would call it a different view (chose a filter, changed tab, opened an item); **replace** while it is still being formed (typing a query, dragging a slider, correcting a default).
- Validate every URL parameter; an unknown value falls back to the default.
```js
const url = new URL(location.href);
url.searchParams.set('q', q);
history.replaceState(history.state, '', url);   // typing: replace
// on Enter or a filter pick: history.pushState({depth: d + 1}, '', url)
```
### Deep links
- Every object has a URL. Opening it cold must show the object, its context (which notebook) and a way up (Android synthetic back stack).
- Signed out: sign in, then land on the requested URL. Missing or forbidden: a page saying so with a way on, never a silent redirect home (inference).
### Modal, page, side panel, inline
Decide in order (NN/g, Smashing, Baymard, merged; thresholds are inference):
1. Repeated many times on items in a list? **Inline** edit or expand.
2. Needs its own URL, is long, multi-step, has its own navigation, or is the main content? **Page**.
3. Must the user see or copy from what is underneath, or move item to item? **Side panel** (non-modal), with `?item=id` in the URL. On phone it becomes a page.
4. Is it a short, self-contained choice from a button? **Popover or menu**; bottom sheet on phone.
5. Would going on without an answer lose data or do something irreversible, or is this input required to continue? **Modal**.
6. Otherwise: toast or inline message. Prefer undo over "are you sure".
Never: a modal on a modal; a modal for errors (put them next to the field); unprompted modals mid-task (NN/g overlays: user-initiated or truly urgent only). If an overlay needs its own navigation or lots of scrolling, it is a page (NN/g).
Every overlay: Escape and a visible close; focus moves in, background inert, focus returns to the opener (WAI-ARIA APG); destructive confirm focuses the safe button; Back closes it; typed input survives accidental dismissal. Native `<dialog>.showModal()` gives much of the focus handling (from memory).
### Scroll and focus restoration
- Forward to a new place: scroll top. Back/forward: restore the old position. Changing a filter in place: keep the controls in view (inference).
- Restore after the data is there, or the page is too short to scroll. Cache list data and loaded page count, not only the offset.
- Scroll containers inside the page are not restored by the browser; save them per history entry (from memory).
- The Navigation API restores scroll and resets focus by default, after your handler resolves (Chrome; its table lists Firefox 147 and Safari 26.2).
- Multi-page sites: do not break bfcache (no `unload`, `beforeunload` only while dirty); recheck stale data on `pageshow` with `event.persisted`.
- Focus after a client route change: Fable testers found focusing the new heading (`tabindex="-1"`) best; resetting to the app top was overwhelming; magnifier users had problems with large focused wrappers. Gatsby's final advice was a small focused skip link plus a live region. Also set `document.title`.
```js
document.title = `${h1.textContent} - Jot`;
h1.tabIndex = -1; h1.focus({preventScroll: true});
```
### Search as navigation, recents
- Search should reach objects and actions, keep the query in the URL, keep results when you go back, and offer a next step on zero results (create "q", clear filters) (inference).
- One search box per scope. NN/g's mental-model article shows two side-by-side search boxes causing wrong use.
- Recents and pinned are the cheapest navigation for daily apps: people return to a few items (inference). Show 5-10, ordered by last opened, stable while the user is looking at the list.
- Search does not excuse bad IA; hidden navigation pushes people to search (NN/g).
### Orientation cues
Every screen answers: where am I, what is here, where can I go, how do I get back.
- Active item marked by more than colour, with `aria-current="page"`; keep the parent nav item active on child pages.
- One heading matching the label that was clicked; same words in the tab title (inference).
- Keep global nav visible across sections (Apple: hidden tab bar makes people forget where they are). Empty sections stay and explain why they are empty; do not disable or remove tabs (Apple).
- A distinct colour, icon or cover per container helps recognition at a glance and suits a bold style (inference).
### Transitions that explain movement
Motion should state the relationship (mapping from memory of Material motion and iOS conventions):
| Move | Motion |
|---|---|
| list to detail | shared element grows into the page; else slide in from the end |
| back | the exact reverse |
| sibling tabs | cross-fade or short fade-through, no slide for tab taps |
| sequential steps | horizontal, direction matches next/previous |
| overlay | from where it was invoked; sheet from bottom, panel from side |
| delete | row collapses, neighbours close the gap |
Keep about 150-300 ms, never block input, and drop movement under `prefers-reduced-motion` (inference/from memory). The View Transitions API does it cheaply: same-document from Chrome 111, Firefox 144, Safari 18; cross-document with CSS only, both pages opting in.
```js
const go = () => render(route);
document.startViewTransition ? document.startViewTransition(go) : go();
```
```css
@view-transition { navigation: auto; }            /* multi-page sites */
.card.is-opening, .detail-hero { view-transition-name: hero; }  /* unique per page */
@media (prefers-reduced-motion: reduce) {
  ::view-transition-group(*), ::view-transition-old(*), ::view-transition-new(*) { animation: none !important; }
}
```
### Phone, tablet, desktop: restructure, do not shrink
| | Phone | Tablet | Desktop |
|---|---|---|---|
| primary nav | bottom bar (3-5) | rail, or tabs that convert to sidebar | persistent sidebar or top bar |
| list and detail | two screens | two panes | two or three panes |
| overlay | bottom sheet, full page | popover, sheet | popover, side panel, dialog |
| primary action | thumb zone | header or rail | header, shortcut, palette |
- Android's default: bar when width or height is compact, rail otherwise.
- Keep the same destinations, names and URLs at all widths. Resizing or rotating keeps the selection and scroll (inference).
- Mail collapses its sidebar in a small window (Apple): collapse panes in order of least importance.
### What makes navigation feel broken
| Symptom | Fix |
|---|---|
| Back leaves the site when an overlay is open | overlay gets a history entry |
| Back lands at the top of a long list | restore scroll and loaded items |
| Reload loses filters or the open item | URL state |
| In-app back and system back fight | pop, do not push |
| Cannot middle-click or copy a link | real `<a href>`, not `div onClick` |
| Switching tabs resets the section | per-tab stack; re-tap active tab goes to its root/top (from memory) |
| Click gives no response while loading | press state at once, keep old screen, show progress after a short delay |
| Layout jumps as data arrives | reserve space |
| Redirect loop: Back returns into a redirect or submitted form | `replace` after redirects and submits |
| Dead end (error, empty, success screen) | always one forward action and one way out |
| Desktop primary nav in a hamburger | show it |
| Two words for one thing, or one icon for two | glossary |
| Focus lost after route change or dialog close | move and return focus |
### A navigation check an agent can run
For each screen, in a real browser: open its URL cold; reload; press Back; press Back with each overlay open; scroll a list, open an item, go back; do one full task with keyboard only; resize to 390 px. Each is a yes or no.

## Decision rules for the skills
- [both] Before designing screens, write the objects, their relations and the actions on each. Derive nav items and URLs from them.
- [both] Tag every planning line `[E]`, `[I]`, `[A]` or `[?]`. No invented quotes, numbers or emotions.
- [both] Draw a map only if you can finish "Decides: ...".
- [functional] Sketch flows as breadboards (places, affordances, connections). Draw visual layout only when arrangement is the problem.
- [functional] Every screen lists its states (loading, empty, error, partial, offline, not found) before coding; more than two interacting flags means a state chart.
- [functional] For each daily task count actions; remove any that only choose, confirm or navigate when a default or undo would do.
- [ui] Landing page: one job, one action, sections ordered as the visitor's questions.
- [both] 2-5 peer areas: tabs/bottom bar. 6+ or user containers: sidebar, 2 levels. Deeper: split view. One task per visit: hub.
- [both] Desktop primary navigation is visible.
- [functional] Command palette only as a second route, available everywhere, fuzzy, with aliases.
- [both] If it looks like a new view, Back must return from it.
- [functional] Share/reload/Back-worthy state goes in the URL; push for a new view, replace while forming it.
- [functional] In-app back pops own history, else replaces with the parent.
- [functional] Every object has a URL that works cold, with a way up.
- [both] Inline for repeated edits; page for long or linkable work; side panel to keep reference; modal only to block data loss or gather required input.
- [functional] Delete with undo; confirm only the irreversible.
- [both] On route change: scroll (top forward, restore back), focus heading or skip link, set title, mark `aria-current`.
- [both] Motion shows the relationship and reverses on back; honour reduced motion.
- [both] Restructure per width; keep destinations, names and URLs.
- [both] Before finishing, run the navigation check in a real browser.

## Disagreements and open questions
- **Filters: push or replace?** Baymard says Back should step through filter states; some developer write-ups prefer replace for filters to avoid history spam. Resolution above: push committed changes, replace in-progress ones. Multi-select filter bars are the unclear case.
- **Focus target after navigation.** Heading tested best in the sessions, yet the Gatsby team then recommended a skip link plus live region, mainly for magnifier users. The Navigation API defaults to `autofocus` or `body`, which is weaker than either.
- **Back link vs breadcrumbs.** GOV.UK forbids both together; many apps mix them (breadcrumb on desktop, parent arrow on phone, which is consistent with NN/g's mobile shortening).
- **Modals.** NN/g accepts them for required information and multi-step fragments; Smashing and Primer push long work to pages. Follow the page default.
- **Sidebar vs tab bar on iPad.** Apple now says consider tabs first; Material moves from drawer toward an expanding rail (reported by SAP; check current Material docs).
- **Lightweight sketches.** Shape Up praises low detail; Desmos found it sometimes too little to build from.
- **Open:** no source measures agent-made hypothesis maps against no maps. The claim that some maps are worthless for agents is my inference. Material's own pages (m3.material.io) were not opened.

## Sources
- https://www.nngroup.com/articles/ux-mapping-cheat-sheet/ - empathy, journey, experience maps, blueprint: definitions and timing.
- https://www.nngroup.com/articles/empathy-mapping/ - hypothesis maps, labelling assumptions.
- https://www.nngroup.com/articles/journey-mapping-101/ - components; hypothesis vs research maps.
- https://www.nngroup.com/articles/service-blueprints-definition/ - lines and when to use.
- https://www.nngroup.com/articles/task-analysis/ - HTA and plans.
- https://www.nngroup.com/articles/user-story-mapping/ - activities, steps, details.
- https://www.nngroup.com/articles/wireflows/ - when wireflows fit.
- https://basecamp.com/shapeup/1.3-chapter-04 - breadboards, fat-marker sketches.
- https://engineering.desmos.com/articles/shape-up/ - limits of rough sketches (search summary only).
- https://alistapart.com/article/ooux-a-foundation-for-interaction-design/ - object mapping steps.
- https://medium.com/inclusive-software/how-to-read-a-mental-model-diagram-65527817dfaa - mental model diagram structure (search summary only).
- https://statecharts.dev/ - statecharts.
- https://www.nngroup.com/articles/mental-models/ - borrowed expectations, conform rather than teach.
- https://www.nngroup.com/articles/flat-vs-deep-hierarchy/ - breadth vs depth.
- https://www.nngroup.com/articles/hamburger-menus/ - measured cost of hidden navigation.
- https://www.nngroup.com/articles/mobile-navigation-patterns/ - tab bar, menu, hub (2015).
- https://www.nngroup.com/articles/breadcrumbs/ - breadcrumb rules.
- https://design-system.service.gov.uk/components/back-link/ - back link rules.
- https://baymard.com/research-articles/back-button-expectations - Back expectations and data.
- https://developer.android.com/guide/navigation/principles - back stack, Up vs Back, deep links.
- https://developer.android.com/develop/ui/compose/layouts/adaptive/build-adaptive-navigation - bar vs rail by window size.
- https://www.sap.com/design-system/fiori-design-android/v26-4/components/m3-standard-components/navigation-rail/usage - rail item counts (search summary only).
- https://developer.apple.com/design/human-interface-guidelines/tab-bars - tab rules.
- https://developer.apple.com/design/human-interface-guidelines/sidebars - sidebar rules.
- https://www.nngroup.com/articles/modal-nonmodal-dialog/ - when to use modals.
- https://www.nngroup.com/articles/overuse-of-overlays/ - overlay vs page.
- https://www.smashingmagazine.com/2026/03/modal-separate-page-ux-decision-tree/ - decision tree.
- https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/ - dialog focus rules.
- https://www.gatsbyjs.com/blog/2019-07-11-user-testing-accessible-client-routing/ - route-change focus testing.
- https://developer.chrome.com/docs/web-platform/navigation-api - scroll and focus defaults.
- https://developer.chrome.com/docs/web-platform/view-transitions - API and support.
- https://web.dev/articles/bfcache - instant back and what breaks it.
- https://blog.superhuman.com/how-to-build-a-remarkable-command-palette/ - palette rules.
- https://alfy.blog/2025/10/31/your-url-is-your-state.html - URL state, push vs replace (search summary only).
