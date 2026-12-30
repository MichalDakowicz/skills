# Functional app UI: usable every day and still beautiful
Scope: daily-use apps. Navigation and UX maps are out of scope. `(from memory)` = known but not opened; `(inference)` = my own judgement.

## Top findings
1. **Design the 50-times-a-day action first and count it.** Write it as a sequence of keys, pointings and decisions (KLM: point 1.1 s, hand move 0.4 s, mental decision 1.35 s). A removed decision is worth more than a removed click. ([KLM](https://en.wikipedia.org/wiki/Keystroke-level_model))
2. **Speed is part of the look.** Acknowledge input within 100 ms, keep INP at 200 ms or less, show no loader under about 1 s; if a loader does appear, delay it 150-300 ms and then hold it 300-500 ms so it cannot flash.
3. **Remove animation from high-frequency keyboard actions.** Command menus, list selection and context menus should appear instantly; spend motion on rare moments and on spatial changes. An "alive" app is alive in the places the user visits rarely enough to enjoy. ([Rauno](https://rauno.me/craft/interaction-design))
4. **Undo beats confirm for anything reversible**, because habituated users click through warnings. Keep confirmation for irreversible or large-blast actions, name the object and count, and label buttons with verbs.
5. **A state is not designed until it is distinguishable.** "Loading", "none yet", "none match your filter", "failed to load", "no permission" and "offline" must each look and read differently. Showing "no records" while still loading destroys trust.
6. **Lists and tables for finding and comparing; cards only for browsing mixed content.** Cards are less scannable, hide ranking and take more room. ([NN/g](https://www.nngroup.com/articles/cards-component/))
7. **Every gesture needs a visible twin.** Drag, swipe, right-click, hover and shortcuts are accelerators only. WCAG 2.5.7 requires a non-drag single-pointer route, which is separate from keyboard access.
8. **Character in a dense tool lives in tokens, type, identity marks and rare moments, not in spacing or decoration on the work surface.** Linear rebuilt its theme from 3 variables (base, accent, contrast) in LCH and added a display face for headings while the body stayed plain.
9. **Never mix autosave and explicit save in one form.** Autosave the switches and documents, submit the text-field forms, and always keep the user's input when a save fails.
10. **Run the app before calling it done**, with 0, 1 and 10,000 items, a 120-character unbroken name, keyboard only, 2 s latency, offline, and 390 px (script at the end).

## 1. Core loop first
Procedure before drawing any screen:
1. Name the core action in one sentence ("log a set", "close a ticket", "reply to a message") and who does it how many times a day.
2. Write today's sequence: every point, click, keypress, wait and **decision**. Estimate with KLM (P 1.1 s, B 0.1 s, H 0.4 s, K about 0.2 s, M 1.35 s).
3. Set a budget `(inference)`: from the app's home, the core action needs at most 1 navigation step and 0 decisions the system could have made; by keyboard, 1 key to start and Enter to finish.
4. Cut in this order: decisions (default from last use), navigation (act in place), hand switches between mouse and keyboard, waits, clicks.

Cheapening moves, strongest first `(inference)`:
- Prefill from history (last project, last weight, last recipient).
- Put the input where the result appears (quick-add row at the end of the list, inline edit), with no modal.
- After completing one, move focus to the next item (triage "done and next").
- Stay in the create form after submit for batch entry, with Ctrl/Cmd+Enter.
- A single-key shortcut on the focused item (see section 6 for the WCAG condition).

Visual consequence: the core action is the one primary-styled control, in a fixed position on every screen where it applies. Squint test: blur a screenshot 8 px; that control and the current item must still be the first blobs you see `(inference)`.

## 2. Density and hierarchy
- Density is decided by task: monitoring and triage want many rows; reading, deciding about money and first-time setup want air. One app can hold both.
- Starting sizes for pointer-first tools `(inference)`: row 28-36 px, UI text 13-14 px, secondary 12 px minimum, 8 px spacing steps with 4 px inside controls. Linear's sidebar in its own product mock sits at about a 28 px row pitch (measured on the capture). On touch, rows go to 44 px or more.
- Make density a user choice (compact/comfortable) only when rows are the product. Otherwise pick one good default.
- Hierarchy inside a row: at most 3 levels (title, metadata, status). Decide the attribute priority before layout, then place high priority top-left; identical positions across rows so eyes can compare ([NN/g list entries](https://www.nngroup.com/articles/list-entries/)).
- Rank by weight and lightness before size. Dense screens have no room for a big type scale.
- Dim the chrome, not the content. Linear darkened text and neutral icons and limited how much brand colour bleeds into neutrals ([redesign notes](https://linear.app/now/how-we-redesigned-the-linear-ui)).
- `font-variant-numeric: tabular-nums` wherever numbers are compared; right-align number columns.
- Borders and backgrounds are not free: group by proximity first, add a container when proximity fails (common region is stronger than proximity, so one stray card outranks its neighbours).

## 3. Choosing the container
| User's main job | Use | Not when |
|---|---|---|
| Compare several attributes across items | Table | under 3 attributes, or phone width |
| Find a known item, scan in order | One-column list | attributes need column comparison |
| Move items through a few stages | Board | more than about 7 stages, or thousands of items `(inference)` |
| Choose by appearance (photos, designs) | Grid of thumbnails | the name is the identifier |
| Browse mixed item types, dashboard | Cards | searching, ranking, comparing |
| Work through items one after another, reading each | Master-detail (split view) | detail needs full width to edit |
| Time or dependency is the question | Calendar or timeline | order is priority, not time |

Offer a second view of the same data only if a real user job needs it (Linear ships list, board, timeline, split, fullscreen; a small app should ship one).

**Tables** ([NN/g](https://www.nngroup.com/articles/data-tables/)): four jobs to support: find, compare, view/edit one row, act on rows. First column is a human-readable identifier, not an ID. Freeze header row and first column when it scrolls. Active filters must be visible. Hiding and reordering columns needs a menu route as well as drag.

**Editing one record:** prefer a non-modal side panel; a modal hides the neighbouring rows people copy values from, and accordions get left open. Edit in place only if the table is narrow and edit mode looks clearly different.

**Master-detail:** selection lives in the URL; up/down changes the detail without moving focus out of the list; Enter or Tab moves into the detail; Escape returns. On narrow screens it becomes two screens, and Back restores scroll and selection.

**Boards:** every card has a "Move to…" menu; column headers show counts; empty columns still accept drops and show a one-line hint `(inference)`.

**10,000 items:** virtualise or `content-visibility: auto`; give a total count; make search and filter the main route; say when results are capped ("Showing first 500 of 10,240. Narrow the search."). Prefer pagination or "Load more" when people need to return to a position; infinite scroll for feeds only `(inference)`.

## 4. Editors and direct manipulation
- What you edit should look like what you get; edit where the thing is shown.
- Pointer-down to visual response under 100 ms: that is the limit for feeling you are manipulating the object ([NN/g response times](https://www.nngroup.com/articles/response-times-3-important-limits/)). Never wait for a server inside a drag or keystroke.
- Selection always has a visible state, and the actions for it sit next to it or in a fixed inspector, not both at random.
- Undo stack covers everything, including deletes and moves, not just text. In multiplayer, undo must not wipe other people's later work: Figma's test is "undo a lot, copy something, redo to the present; the document must not change" ([Figma](https://www.figma.com/blog/how-figmas-multiplayer-technology-works/)).
- Escape backs out one layer at a time: cancel drag, close popover, leave text edit, clear selection.
- Disable text selection and hover effects while dragging (Vercel: apply `inert` to the dragged element).

## 5. Forms and validation
- One column, labels above fields, visible labels always; placeholder is an example, never the label.
- Ask less. Do not re-ask what was already entered in the same process (WCAG 3.3.7). Do not block paste or password managers (3.3.8).
- Validate a field **after the user leaves it**, not while first typing; once it shows an error, revalidate live so the fix is rewarded `(inference for the second half)`. Exception: live feedback for password rules and username availability ([NN/g](https://www.nngroup.com/articles/errors-forms-design-guidelines/)).
- Native `:user-invalid` already has this timing (Baseline since 2023).
- Errors sit next to the field, with icon and text, never in a tooltip or toast, never summary-only. On submit, focus the first invalid field. After 3 failures on one field, offer help: the form is at fault.
- **Keep submit enabled** until the request starts, then disable, keep the label, add a spinner, send an idempotency key. Disabled buttons give no explanation and are often unfocusable. (Vercel and Primer agree.)
- Do not block keystrokes in "numeric" fields; accept and explain. Trim trailing whitespace.
- `<textarea>`: Enter is a new line, Ctrl/Cmd+Enter submits. Menu items that open more input end with "…".
```html
<label for="amt">Amount</label>
<input id="amt" name="amount" inputmode="decimal" enterkeyhint="done" autocomplete="off" required>
```
```css
input:user-invalid { border-color: var(--danger); }
input, select, textarea { font-size: max(16px, 1em); } /* stops iOS focus zoom */
```
## 6. Selection, bulk actions, drag, menus, shortcuts
**Action placement** `(inference unless noted)`:
| Frequency and scope | Place |
|---|---|
| Core action | Primary button, fixed spot, shortcut |
| Common, per item | Visible on the row, or on hover **and** focus **and** always on touch |
| Rare, per item | "…" menu plus the same items on right-click |
| On selection | Bulk bar that appears with the count |
| Destructive | Last in the menu, separated, red text, never next to the common action |
| Anything | Command palette (Ctrl/Cmd+K) in apps with more than about 20 commands |

**Bulk selection:** checkbox per row (visible on touch and when any row is selected); click selects, Shift+click selects a range, Ctrl/Cmd+click toggles; Space toggles the focused row, Shift+arrows extend; Escape clears. The bar shows "12 selected" and offers "Select all 340" when the page holds only part. After a bulk action say what happened and offer one Undo for the whole batch. Partial failure: "338 archived, 2 failed", with the 2 still selected.

**Drag and drop** ([Atlassian](https://atlassian.design/components/pragmatic-drag-and-drop/accessibility-guidelines)): give each draggable a button opening a menu ("Move to top", "Move up", "Move to column…"); announce the result in a live region with name, old and new place; return focus to the same item. Atlassian advises against arrow-key "pick up and move" as the main accessible route, because it assumes you can see the layout.
```js
row.querySelector('.move-up').onclick = () => {
  row.previousElementSibling?.before(row);
  live.textContent = `${row.dataset.name} moved to position ${[...row.parentNode.children].indexOf(row) + 1}`;
  row.querySelector('.move-up').focus();
};
```
**Context menus** ([NN/g](https://www.nngroup.com/articles/contextual-menus/)): under 10-12 items, ordered by frequency, show shortcut hints, at most one submenu level, the same commands reachable elsewhere, a visible "…" so people know the menu exists.

**Shortcuts and discoverability:**
- Teach in place: shortcut printed in menu items, tooltips and the palette; `?` opens the sheet.
- Single-letter shortcuts must be switchable off or remappable, or active only when the component has focus (WCAG 2.1.4; voice users trigger them by talking). They must never fire while typing in a field.
- Do not steal browser or OS combinations; show ⌘ on Mac and Ctrl elsewhere.
- One palette for every command; the shortcut both opens and closes it; it restores previous focus; match fuzzily and against synonyms ("archive" finds "Mark done") ([Superhuman](https://blog.superhuman.com/how-to-build-a-remarkable-command-palette/)). The palette is an addition, never the only route.

## 7. Search and filter
- `/` or Ctrl/Cmd+K focuses search. Filter a local list on every keystroke; for server search, debounce about 150-300 ms and ignore stale responses `(inference)`.
- Keep the previous results on screen, slightly dimmed, while the new ones load. Do not blank the list on each letter.
- Active filters are removable chips with a "Clear all"; show the result count; put filters and sort in the URL.
- No results: repeat the query, name the filters in force, offer "Clear filters" and, where sensible, "Create '<query>'".
- Combobox behaviour ([APG](https://www.w3.org/WAI/ARIA/apg/patterns/combobox/)): DOM focus stays in the input, `aria-activedescendant` marks the option, Escape closes the popup without changing the value.

## 8. Every state
Carbon splits empty states into three families: no data yet, result of a user action, and error/permission/config ([Carbon](https://carbondesignsystem.com/patterns/empty-states-pattern/)).
| State | Show | Never |
|---|---|---|
| First run | What will live here, one primary action, optional sample data clearly marked and removable | A tour; three equal buttons |
| Cleared (inbox zero) | A short reward, next useful step. This is a good place for personality | First-run copy |
| Empty by filter | The filter named, "Clear filters" | "You have no items" |
| Loading | Skeleton shaped like the content, or nothing under 1 s | The empty state |
| Partial | Items as they arrive; a local message for the part that failed | A full-page error for a secondary widget |
| Error | What failed, in plain words, Retry, what was preserved | Raw codes; an empty list |
| Offline | A persistent quiet bar; reading works from cache; writes queue with a "pending" mark per item | A blocking modal |
| Sync conflict | Both versions, who and when, keep mine / keep theirs / keep both; nothing discarded silently | Silent overwrite of text |
| No permission | That it exists (if safe to reveal), who can grant access, a request button | A blank page or generic 404 where access is the issue |
| Stale session | A banner asking to refresh, with unsaved input kept | A failing button with no reason |
| Long names | Wrap titles to 2 lines, then ellipsis; full text reachable; `min-width: 0` on flex children; `overflow-wrap: anywhere` | Layout pushed sideways |
| 1 item | Correct plural ("1 task"), layout that does not look broken | A grid with one stretched card |
| 10,000 items | Virtualised, counted, searchable | Rendering all rows |

Carbon: an empty state **replaces** the table, headers and all, and offers one most important action. Primer ([degraded experiences](https://primer.style/product/ui-patterns/degraded-experiences/)): if the user's data exists but cannot be fetched, never show the ordinary empty state, because they will think it was deleted; split the page into primary content (failure means error page) and secondary (hide or note it); never remove the global navigation, the comment box or submit buttons; hide an unknown count, do not print 0.
```css
.row > * { min-width: 0; }
.title { display: -webkit-box; -webkit-box-orient: vertical; -webkit-line-clamp: 2;
         overflow: hidden; overflow-wrap: anywhere; }
```
**Sync conflicts** `(inference, built on the Figma model)`: for structured fields, last-writer-wins per property is usually right and invisible: two people changing different fields never conflict. For free text, never drop a version: merge with a CRDT or keep both. While your own write is unacknowledged, ignore older server values for that property, otherwise the UI flickers back.

Local-first is the ideal to borrow even partly: "no spinners", the network is optional, the local copy answers first ([Ink & Switch](https://www.inkandswitch.com/essay/local-first/)).

## 9. Latency, optimistic UI, saving
| Expected wait | Feedback |
|---|---|
| under 100 ms | Just the result |
| 100 ms - 1 s | The control's own pressed or pending state; no spinner or skeleton |
| 1 - 3 s | Skeleton for a page or list shape; spinner inside the one control or module |
| 3 - 10 s | Determinate progress if knowable, with what is happening |
| over 10 s | Percent or step count, cancel, run in background, notify on completion |

Sources: NN/g response times and skeletons, Primer loading. Superhuman targets under 100 ms, ideally under 50 ms, by storing data locally.
- Skeletons must match final geometry exactly; a header-and-footer "frame" skeleton is no better than a spinner. No skeletons for buttons, inputs, menus or toasts (Carbon).
- Loading indicators go where the content will be, one per region, one screen-reader announcement per group.
- **Optimistic UI** when success is very likely, the action is reversible and the client can compute the result: toggle, rename, reorder, send message. **Wait for the server** for payments, permissions, deletions that cannot be restored, and anything with server-assigned meaning. On failure: roll back, say what failed, offer Retry, keep the typed input.
- **Autosave** for documents and switches; **explicit Save** for forms of text fields, radios, checkbox groups and native selects (Primer: typing may not be finished, arrow keys on radios and selects change values). Warn on leaving with unsaved changes (`beforeunload`).
- Autosave trust signals: a quiet, fixed-place status ("Saving…", "Saved", "Offline, saved on this device", "Could not save, retrying"), a local draft that survives reload, and version history for documents `(inference)`. Silence is fine when saved is normal; failure must be loud.

**Undo vs confirm** ([A List Apart](https://alistapart.com/article/neveruseawarning/), [NN/g](https://www.nngroup.com/articles/confirmation-dialog/)):
1. Can it be restored? Do it at once, offer Undo (soft delete, delayed send, trash).
2. Irreversible or affects others or costs money? Confirm: "Delete project 'Atlas' and its 214 tasks?" with "Delete project" / "Keep project", initial focus on the safe one.
3. Rare and catastrophic? Require typing the name. If used often it becomes reflex and stops protecting.
4. Never confirm routine actions.

## 10. Notifications and feedback placement
- Feedback appears where the eye is: the changed row is the success message. No "Saved successfully" toast for a change already visible.
- Inline message next to the control for local results; page banner for page or system problems; dialog only when the user must decide; push or email for long jobs.
- Toasts: GitHub's accessibility team recommends against them (timing, DOM order, keyboard reach). If you keep one for Undo: it must not auto-dismiss while hovered or focused, the undo must also exist elsewhere (Ctrl/Cmd+Z, trash), and it must be announced politely ([Primer](https://primer.style/accessibility/patterns/accessible-notifications-and-messages/)).
- Live region must exist in the DOM before the text changes `(from memory)`.

## 11. Onboarding and settings
- Tutorials interrupt, get skipped, are forgotten and did not improve task performance in NN/g's studies. Use contextual, pull-based help and empty states that lead straight into the real action ([NN/g](https://www.nngroup.com/articles/onboarding-tutorials/)).
- Onboard by doing: the first screen is the core action with real or sample data; ask only what changes the first result; ask for permissions at the moment they are needed `(inference)`.
- A setting must earn its place `(inference)`: add it only when reasonable users genuinely disagree and the app cannot infer the answer (from system theme, locale, last use). Remember view choices silently instead of adding a preference screen.

## 12. Touch, phone, safe areas
- WCAG 2.5.8 (AA) minimum: 24x24 CSS px, or a 24 px circle per undersized target not touching neighbours. That is the floor. Use 44 px on touch (Vercel); Android guidance is 48 dp `(from memory)`. Grow the hit area, not the icon.
- Hoober's 1,333 observations (2013): 49% one-handed, 36% cradled, 15% two-handed, and people switch constantly ([UXmatters](https://www.uxmatters.com/mt/archives/2013/02/how-do-users-really-hold-mobile-devices.php)). Put the core action low; do not put a destructive one where the thumb rests; do not assume one grip.
- Nothing may depend on hover. Gate hover reveals behind `@media (hover: hover)`.
- Keyboard: correct `type`, `inputmode`, `enterkeyhint`, `autocomplete`; 16 px input text; no autofocus on mobile unless the screen is only an input.
- The on-screen keyboard by default resizes only the visual viewport, so a `position: fixed` bottom bar can end up behind it. Chrome on Android accepts `interactive-widget=resizes-content` ([Chrome](https://developer.chrome.com/blog/viewport-resize-behavior)); iOS needs `visualViewport` handling `(from memory)`.
```html
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover, interactive-widget=resizes-content">
```
```css
.bottom-bar { padding-bottom: calc(8px + env(safe-area-inset-bottom)); }
.app { height: 100dvh; }
@media (pointer: coarse) { button, .row { min-height: 44px; } }
```
## 13. Responsive restructure
Do not shrink; re-compose `(inference except where noted)`.
| Desktop | Phone |
|---|---|
| Sidebar | Bottom tab bar (3-5) or drawer |
| Table | Two-line list rows with the 2-3 top attributes; full record on tap; horizontal scroll only when comparison is the job |
| Master-detail | Two screens |
| Side panel / inspector | Bottom sheet or full screen |
| Toolbar | Bottom action bar with the top 2-3 plus "…" |
| Hover actions | "…" button, long-press or swipe as extras |
| Board | One column at a time with a stage switcher |

WCAG 1.4.10: no two-dimensional scrolling at 320 px wide, except content that needs it (data tables, maps, canvases, toolbars); each cell must still reflow. Use container queries for components that live in resizable panes.

## 14. Accessibility that changes design
WCAG 2.2 items agents miss ([what is new](https://www.w3.org/WAI/standards-guidelines/wcag/new-in-22/)):
- **2.4.11** focused element not entirely hidden by sticky headers, footers, cookie bars: `html { scroll-padding-block: 64px 80px; }`.
- **2.5.7** drag alternative. **2.5.8** 24 px targets.
- **3.2.6** help in the same place on every page. **3.3.7** no redundant entry. **3.3.8** no memory puzzle to sign in.
- 2.4.13 focus appearance is AAA, but use a 2 px high-contrast `:focus-visible` ring anyway.

ARIA APG rules:
- A composite widget (tabs, toolbar, grid, listbox, menu, radio group) is **one Tab stop**; arrows move inside it (roving `tabindex` or `aria-activedescendant`) ([keyboard interface](https://www.w3.org/WAI/ARIA/apg/practices/keyboard-interface/)).
- Use `role="grid"` only if you implement its arrows, Home/End and Ctrl+Home/End. A plain `<table>` or `<ul>` with buttons is better than a half grid.
- Dialog: focus moves in, is trapped, Escape closes, focus returns to the opener. For long content focus a static element at the top; for irreversible actions focus the least destructive button ([dialog](https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/)).
- After deleting the focused item, move focus to the next one, never to `<body>`.

## 15. Modern popovers, menus, dialogs
| Need | Use |
|---|---|
| Blocks the page (decision, focused task) | `<dialog>` with `showModal()`: top layer, inert page, Escape, `::backdrop` |
| Menu, picker, small panel | `popover` (auto): top layer, light dismiss; always non-modal |
| Persistent, script-controlled | `popover="manual"` |
| Hover or focus preview | `popover="hint"` with `interestfor` (check support) |
```html
<button popovertarget="m" style="anchor-name:--m">Actions…</button>
<div id="m" popover style="position-anchor:--m; position-area:bottom span-right; margin:0; position-try-fallbacks:flip-block">
  <button>Rename…</button><button>Duplicate</button>
</div>
<dialog id="d" closedby="any" aria-labelledby="h">
  <h2 id="h">Share link</h2><form method="dialog"><button autofocus>Close</button></form>
</dialog>
```
- `popovertarget` handles focus order and expanded state, but gives **no role**: add menu semantics and arrow keys only if it really is a menu ([MDN](https://developer.mozilla.org/en-US/docs/Web/API/Popover_API)).
- `closedby="any"` adds click-outside to a dialog; do not use it on a form with unsaved input. Anchor positioning and `closedby` support: check current tables `(from memory)`.
- Set `autofocus` explicitly; `overscroll-behavior: contain` on scrolling overlays.
- Never stack modals; a dialog that opens a dialog usually wants to be a page or panel `(inference)`.

## 16. Platform conventions
- Follow the platform for what muscle memory owns: text editing keys, Back, scroll, Enter/Escape, link behaviour (real `<a>`, so middle-click works), share sheet, system theme and reduced motion.
- Dialog button order: on the web, pick primary-right and keep it everywhere; native Windows puts it left of Cancel `(from memory)`.
- Android Back must close the top sheet or menu before leaving the screen. Preserve scroll position on Back.
- Put your personality in colour, type, illustration, sound and copy, not in new gestures.

## 17. Character without hurting use
Where to spend it `(inference, supported by Linear, Superhuman, Rauno)`:
1. **Palette with a point of view.** Tinted neutrals plus one strong accent reserved for primary action, selection and focus. Generate surfaces in OKLCH/LCH so elevations stay even.
2. **Type.** A characterful display face for titles, big numbers and empty states; a quiet, tabular-figure face for rows.
3. **Identity marks in data.** Colour and icon per project, person or type. T3 Code's lists (capture) get their life from small coloured project marks and status words with icons on a near-black surface. This is colour that helps find things.
4. **Status with shape and word**, not colour alone.
5. **One signature interaction** tied to the core action: a satisfying completion tick, a count that rolls. Under 200 ms, non-blocking, interruptible, and test it on the 50th repeat, not the first.
6. **Rare moments:** first run, inbox zero, milestone, 404. Go bold here.
7. **The command palette** as a set piece: Superhuman makes it large, central, monospaced.
8. **Voice** in labels and empty states; stay plain in errors, money and data loss.

Motion rule: frequency decides. Hundreds of times a day, no animation; a few times a day, 120-200 ms; rarely, expressive. Keyboard-triggered changes are instant; touch gestures follow the finger.

Contrast test: remove the logo from a screenshot. If it could be any app, add character at items 1-3 first, since they cost no speed `(inference)`.

## 18. Design systems and component kits
| System | Take from it |
|---|---|
| [Linear](https://linear.app/now/how-we-redesigned-the-linear-ui) | 3-variable theming in LCH, calm chrome, high content contrast |
| [Vercel guidelines](https://vercel.com/design/guidelines) | The best compact checklist of interaction details |
| [Primer](https://primer.style/product/ui-patterns/saving/) | Saving, loading, degraded states, the case against toasts |
| [Carbon](https://carbondesignsystem.com/patterns/loading-pattern/) | Empty-state and loading taxonomy |
| Polaris | Resource list and index table with bulk actions `(from memory)` |
| [Radix Colors](https://www.radix-ui.com/colors/docs/palette-composition/understanding-the-scale) | 12-step scale with a job per step: 1-2 backgrounds, 3-5 component states, 6-8 borders, 9-10 solids, 11-12 text |
| Radix / Base UI | Unstyled behaviour; use for combobox, menu, dialog `(from memory for features)` |
| [shadcn](https://ui.shadcn.com/docs/theming) | Semantic token pairs (`--primary` / `--primary-foreground`) you override |

**Use a kit without looking like it** `(inference)`. Keep its behaviour, replace its skin, in this order:
1. Tokens: neutrals tinted toward your hue, your accent, both themes.
2. Fonts and type scale.
3. Radius as a decision (sharp, soft or pill), applied concentrically (child ≤ parent).
4. Density: control height, padding, row height.
5. Depth model: borders, layered shadows or surface steps. Pick one.
6. Icon set and stroke weight.
7. Compose your own domain components (the ticket row, the set logger) from primitives; the default card-grid dashboard is what reads as a template.

Check: the diff should touch CSS variables and a few component variants, not fork every component.

## Decision rules for the skills
- `[functional]` If the app is used daily, then write the core action's step list before any layout and keep it as the first test.
- `[functional]` If a choice can be defaulted from last use, then default it and allow changing it.
- `[functional]` If the user compares attributes, use a table; finds by name, a list; browses by look, a grid; browses mixed types, cards.
- `[functional]` If records are edited while referring to others, use a side panel, not a modal.
- `[functional]` If an action is restorable, do it at once with Undo; if not, confirm with the object's name and a verb button.
- `[functional]` If success is near certain and reversible, update optimistically with rollback; if money, access or permanent loss, wait and show progress.
- `[functional]` If a wait is under 1 s, show no loader; if a loader appears, delay 150-300 ms and hold 300-500 ms.
- `[functional]` If data exists but failed to load, show an error with Retry, never the empty state.
- `[functional]` If there is a drag, swipe, hover or right-click, then add a visible control doing the same.
- `[functional]` If a form has text fields, use explicit save; if it is a switch or a document, autosave with visible failure.
- `[functional]` If a success is visible on screen, add no toast.
- `[functional]` If you are about to add a setting, first try a default, inference or remembered choice.
- `[functional]` If a shortcut is a single letter, make it disableable and dead inside inputs, and print it next to its command.
- `[functional]` If width is under about 640 px, re-compose (list, two screens, sheet, bottom bar), do not scale down.
- `[both]` If an interaction repeats many times a day or comes from the keyboard, do not animate it; if rare, animate with character.
- `[both]` If the screen feels generic, add character through palette, type and identity marks before adding containers or effects.
- `[both]` If text can come from a user, design for 2 words and 200 characters without spaces.
- `[both]` If a target is under 44 px on touch, grow its hit area; never under 24 px anywhere.
- `[both]` If using a component kit, replace tokens, type, radius, density and depth before shipping.
- `[ui]` If motion conveys cause or place, keep it under `prefers-reduced-motion: no-preference` and keep it interruptible.

## Self-test (agent runs this on its own app in a real browser)
Report a table: check, result, evidence (screenshot or number). A failed check is fixed or named.

**A. Core loop.** Do the core action 5 times in a row from the home screen. Record clicks, keys, pointings, decisions, waits. Repeat by keyboard only. Fail if the second time is no cheaper than the first where history could prefill, or if focus is lost between repeats.

**B. Stress content.** Seed (through the app's own seed or API, on a test account) 0, 1, then 10,000 items; one title `'W'.repeat(120)`, one long sentence, one emoji-and-RTL string, one empty optional field, one huge and one negative number. Screenshot each main screen. In DOM-only apps, run:
```js
// overflow and small targets
(() => {
  const name = e => e.tagName.toLowerCase() + (e.id ? '#' + e.id : '') + ' ' + (e.textContent || e.ariaLabel || '').trim().slice(0, 30);
  const all = [...document.querySelectorAll('body *')];
  const seen = e => e.checkVisibility() && e.getBoundingClientRect().width > 0;
  const min = matchMedia('(pointer: coarse)').matches || innerWidth < 500 ? 44 : 24;
  return {
    pageScrollsSideways: document.documentElement.scrollWidth > innerWidth,
    offscreen: all.filter(e => seen(e) && e.getBoundingClientRect().right > innerWidth + 1).slice(0, 10).map(name),
    small: all.filter(e => e.matches('button,a[href],input,select,textarea,[role=button]') && seen(e))
      .filter(e => { const r = e.getBoundingClientRect(); return r.width < min || r.height < min; }).slice(0, 20).map(name),
    zoomInputs: innerWidth < 500 ? all.filter(e => e.matches('input,select,textarea') && seen(e) && parseFloat(getComputedStyle(e).fontSize) < 16).map(name) : [],
    unnamed: all.filter(e => e.matches('button,a[href]') && seen(e) && !(e.textContent.trim() || e.ariaLabel || e.title || e.getAttribute('aria-labelledby') || e.querySelector('img[alt]:not([alt=""])'))).map(e => e.outerHTML.slice(0, 80)),
  };
})()
```
Small inline text links are exempt from the size rule; judge those by eye.

**C. Keyboard only.** Unplug the mouse in your head: Tab, Shift+Tab, Enter, Space, arrows, Escape only. Complete the core action, create, edit, delete, undo, filter, open and close every overlay. After each step evaluate `document.activeElement.outerHTML.slice(0,120)`. Fail on: focus on `body` after an action, invisible ring, focus hidden under a sticky bar, focus not returned after closing, more than one Tab stop per toolbar or tab list, drag-only action.

**D. Slow and broken network.** Inject, then repeat the core action (in-page version for fetch-based apps; with Playwright use `page.route` to delay or abort, and `context.setOffline(true)`):
```js
window.__net = { delay: 2000, fail: false };
if (!window.__realFetch) {
  window.__realFetch = fetch;
  window.fetch = async (...a) => {
    await new Promise(r => setTimeout(r, window.__net.delay));
    if (window.__net.fail) throw new TypeError('Failed to fetch');
    return window.__realFetch(...a);
  };
}
```
Check: feedback within 100 ms of the click; double click creates one item; the list never flashes "empty" before data; with `fail = true` the typed input survives, the optimistic change rolls back, Retry exists; reload mid-edit keeps the draft. Set `delay = 100` and confirm no spinner flashes. The patch dies on full reload, so test first load with Playwright routing or DevTools throttling.

**E. Phone, 390 px** (also 320 px for reflow). Screenshot every main screen and state. Core action reachable in the lower half; keyboard open does not cover the input or submit; no hover-only action; bottom bar respects the safe area; long-name seed still fits.

**F. States tour.** Force each row of the section 8 table and screenshot it. Any two that look the same while meaning different things: fail.

**G. Look.** Light and dark, reduced motion on. 8 px blur test for the primary action. Logo-removed test for character. Repeat the signature animation 10 times; if you want it gone, shorten or remove it.

## Disagreements and open questions
- **Toasts:** Primer says avoid them; Vercel's list assumes them (with `aria-live`), and much undo UX is built on them. My position: only with a second undo route.
- **Autosave:** Primer wants explicit save for text inputs; document and issue editors autosave text and users expect it. Split by object: a document autosaves, a settings form submits.
- **Irrelevant menu items:** NN/g says disable rather than hide; Primer and Vercel warn that disabled controls explain nothing and may be unfocusable. Disable in menus with a reason; keep form submit enabled.
- **Skeletons:** NN/g and Carbon like animated or shaped skeletons; NN/g also notes shimmer can distract, and local-first argues the right count of skeletons is zero.
- **Optimistic UI:** Vercel says default to it when success is likely; local-first notes it still exposes the network on failure and is not the same as local data.
- **Target size:** WCAG 24 px vs 44-48 platform guidance. Dense desktop tools can sit near 28-32; touch cannot.
- **Arrow-key drag:** common in libraries; Atlassian advises menus instead.
- **Command palette:** Superhuman treats it as central; small apps gain little and it can hide poor visible IA `(inference)`.
- **Open:** no good public numbers opened here for debounce timing, density versus error rate, or how much delight animation users tolerate over months. Apple HIG and Material pages did not yield readable text, so platform claims are thinner than the rest.

## Sources
- https://en.wikipedia.org/wiki/Keystroke-level_model - operator times for counting steps · https://www.nngroup.com/articles/response-times-3-important-limits/ - 0.1 / 1 / 10 s limits
- https://www.nngroup.com/articles/skeleton-screens/ - skeleton vs spinner vs progress by duration · https://web.dev/articles/inp - 200 / 500 ms responsiveness thresholds
- https://blog.superhuman.com/superhuman-is-built-for-speed/ - 100 ms rule, local storage · https://blog.superhuman.com/how-to-build-a-remarkable-command-palette/ - palette rules, synonyms, focus restore
- https://rauno.me/craft/interaction-design - frequency and novelty decide animation; gesture triggering; Fitts · https://vercel.com/design/guidelines - loader timing, hit targets, forms, optimistic updates, drag, URL state
- https://linear.app/now/how-we-redesigned-the-linear-ui - LCH 3-variable themes, density and chrome · https://www.nngroup.com/articles/data-tables/ - table tasks, side panel vs modal, batch actions
- https://www.nngroup.com/articles/cards-component/ - when cards lose to lists · https://www.nngroup.com/articles/list-entries/ - attribute priority and consistent rows
- https://www.nngroup.com/articles/contextual-menus/ - menu contents and discoverability · https://www.nngroup.com/articles/errors-forms-design-guidelines/ - validation timing and error placement
- https://www.nngroup.com/articles/confirmation-dialog/ - when and how to confirm · https://alistapart.com/article/neveruseawarning/ - undo over warnings, habituation
- https://www.nngroup.com/articles/empty-state-interface-design/ - false "no records" harm, learning cues · https://www.nngroup.com/articles/onboarding-tutorials/ - tutorials vs pull help
- https://carbondesignsystem.com/patterns/empty-states-pattern/ - empty-state types and anatomy · https://carbondesignsystem.com/patterns/loading-pattern/ - what may and may not be a skeleton
- https://primer.style/product/ui-patterns/saving/ - explicit vs automatic save · https://primer.style/product/ui-patterns/loading/ - duration bands
- https://primer.style/product/ui-patterns/degraded-experiences/ - partial failure · https://primer.style/accessibility/patterns/accessible-notifications-and-messages/ - toast problems and alternatives
- https://atlassian.design/components/pragmatic-drag-and-drop/accessibility-guidelines - drag alternatives · https://www.figma.com/blog/how-figmas-multiplayer-technology-works/ - per-property conflicts, flicker, multiplayer undo
- https://www.inkandswitch.com/essay/local-first/ - local-first ideals · https://www.w3.org/WAI/standards-guidelines/wcag/new-in-22/ - the 2.2 additions
- https://www.w3.org/WAI/WCAG22/Understanding/dragging-movements.html - pointer alternative is separate from keyboard · https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html - 24 px and exceptions
- https://www.w3.org/WAI/WCAG22/Understanding/focus-not-obscured-minimum.html - sticky content · https://www.w3.org/WAI/WCAG22/Understanding/character-key-shortcuts.html - single-key shortcuts
- https://www.w3.org/WAI/WCAG22/Understanding/reflow.html - 320 px and table exception · https://www.w3.org/WAI/ARIA/apg/practices/keyboard-interface/ - one Tab stop per composite
- https://www.w3.org/WAI/ARIA/apg/patterns/grid/ , /combobox/ , /dialog-modal/ - keyboard contracts · https://developer.mozilla.org/en-US/docs/Web/API/Popover_API - popover types, non-modal, interest invokers
- https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/dialog - showModal, closedby, focus · https://developer.mozilla.org/en-US/docs/Web/CSS/env - safe-area insets
- https://developer.mozilla.org/en-US/docs/Web/CSS/:user-invalid and /HTML/Reference/Global_attributes/enterkeyhint - input behaviour · https://developer.chrome.com/blog/viewport-resize-behavior - on-screen keyboard and viewports
- https://www.uxmatters.com/mt/archives/2013/02/how-do-users-really-hold-mobile-devices.php - grip data · https://www.radix-ui.com/colors/docs/palette-composition/understanding-the-scale - 12-step roles
- https://ui.shadcn.com/docs/theming - token pairs · Captures `_captures/linear`, `_captures/t3codes` - row pitch, identity marks in dense lists
