# Motion recipes

For the changes that jump most often, without a library. If the project has a motion library, use that and take only the behaviour from here.

**Copy [assets/motion.js](../assets/motion.js) into the project and import from it.** Do not retype it and do not read it first: this page is enough to use it. Tested in Chromium, Firefox and WebKit: twice and fast, pressed during movement, with keys, with reduced motion (`scripts/motion.test.mjs`).

**The one idea:** do the change first, at once and completely. Then play the way there on top of it. The end state is plain HTML and CSS, so nothing can end up wrong, a second press never waits, and focus and screen readers are at the goal before the eye is.

## 1. The functions
| Call | What it does | When |
|---|---|---|
| `move(box, change)` | runs `change()`, then every `[data-move]` in `box` travels from where it was seen; new ones arrive, missing ones fade | markers, lists, sorting, moving to another group |
| `arrive(el, x, y, time)` | short fade from a side: `x`, `y` are -1, 0 or 1. Or `arrive(el, 'left')` from an edge of the window | a new view or tab content, a number, a message; a drawer |
| `leave(el, change, to)` | a dead copy goes, the real one is free at once. `to`: nothing (fades), an edge like `'bottom'`, or a function that returns a rectangle | everything that closes |
| `grow(el, from)` | `el` opens out of the rectangle `from` | row to detail |
| `tabs(list)` | marker, side of the content, arrow keys | tabs, section 2 |

```css
:root { --out: cubic-bezier(.23, 1, .32, 1); --short: 140ms; --long: 240ms; --way: 16px }   /* from the direction card */
@media (prefers-reduced-motion: reduce) { :root { --way: 0px } }
```
- **`[data-move]` needs a name that is unique and stays the same** for the same thing: the id of the note, not its position. One may lie inside another: a row in a card.
- An **empty** element with `data-move` that is not a field or a picture counts as a marker and changes its size as well. Inline elements cannot travel: `display: inline-block` (look at the line breaks). Known limit: a card that gets shorter does so at once, while its rows still travel.
- `box` is a frame around the list, not the list itself. **Two areas change together** (open and done, a list and its counter): the box is their common parent, with one `change` for both. `change` must be finished when it returns: wait for the server or the database before or after, not inside.
- **A dragged copy** takes over `data-move` from the original while it is dragged (the original has none then), so that on release the thing travels from where the copy was. Keep the copy inside `box`.
- For a moment the copy is in the document. Code that looks for open or listed things by class skips it with `:not([inert] *)`. The copy of something that opens stands in `body`: style it by its own class, not through its parents.
- **Style what leaves by class, not by id.** Ids are taken off the copy, so that `getElementById` and `window.menu` find one thing. An id that a style rule names stays on, and is there twice for a moment. Ids inside an SVG stay as well. Films, sound and embedded pages leave as a still picture or an empty box.
- **A bar with `position: fixed` inside the view:** `arrive` then only fades, because anything that travels becomes the frame of its fixed children. For `move`, `grow` and drawers keep fixed parts outside.
- **One longer moment:** the functions read their tokens from `:root`, so `--long` set on an element changes only its CSS transitions. For `arrive`, add a token on `:root` (`--moment: 600ms`) and pass its name: `arrive(el, 0, 1, '--moment')`.

## 2. Tabs and segmented controls
The marker lies in the chosen tab, in plain CSS. It is always right, also after a resize or a late font. `move` lets it travel.
```html
<div class="tabs" role="tablist" aria-label="Period">
  <button role="tab" id="t1" aria-controls="p1" aria-selected="true">Day<i data-move="period"></i></button>
  <button role="tab" id="t2" aria-controls="p2" aria-selected="false" tabindex="-1">Week</button></div>
<div class="panels"><section role="tabpanel" id="p1" aria-labelledby="t1">...</section><section role="tabpanel" id="p2" aria-labelledby="t2" hidden>...</section></div>
```
```css
.tabs { display: flex; position: relative; isolation: isolate }
@property --on { syntax: '<percentage>'; inherits: false; initial-value: 0% }   /* the choice fades, not the colour: section 7, theme */
.tabs [role=tab] { position: relative; border: 0; background: none; color: color-mix(in oklab, var(--on-main) var(--on), var(--quiet)); transition: --on var(--short) }
.tabs [aria-selected=true] { --on: 100% }
.tabs i { position: absolute; z-index: -1; top: 0; left: 0; width: 100%; height: 100%; border-radius: 99px; background: var(--main) }
.panels { overflow-x: clip }
```
```js
tabs(document.querySelector('.tabs'));
```
- **No `isolation`, `z-index` or `scale` on the single tab.** Each makes a layer of its own, and the marker then slides over the labels it passes instead of under them. The trap: a hover fill in `::before` with `z-index: -2` needs `isolation` on the link. Make the fill the link's own background instead, translucent: `color-mix(in oklab, var(--ink) calc(var(--hover) * .08), transparent)` (section 7). Press feedback here is colour.
- A choice without panels (theme, view, unit) is the same with `aria-pressed` and without `arrive`.
- The chosen entry in the **navigation** too: marker in the link, `move(nav, change)`, then `arrive(main, 0, side)`. Change the links that are there. If they are drawn anew, their focus is lost and the label colours jump.

## 3. Lists: add, remove, tick off, sort, filter
```js
move(frame, () => list.prepend(newRow));   // the others make room, the new one comes in
move(frame, () => row.remove());           // it fades, the others close the gap
move(frame, () => draw(items));            // or draw everything anew: the names in data-move are what counts
```
- Set the focus after `move`, on the next entry. Ticking off: save at once, let the tick be seen for about 150 ms, then `move`.
- If a sort, a filter or another layout throws nearly everything around, nobody can follow. Draw, then `arrive(list)` once.
- Letters typed into a search and arrow keys: call `draw()` without `move`.

## 4. What opens and closes: menu, popover, dialog, drawer, message
In by CSS, out by `leave`, for each way of closing (choice, Esc, press outside). The real element is gone at once, so a quick second press opens it again.
```css
.pop, dialog { transition: opacity var(--short) var(--out), translate var(--short) var(--out) }
dialog { transition-duration: var(--long) }
@starting-style { .pop:popover-open, dialog[open] { opacity: 0; translate: 0 calc(var(--way) / -2) } }
dialog::backdrop { background: rgb(0 0 0 / .4); transition: background-color var(--long) } @starting-style { dialog[open]::backdrop { background: transparent } }
```
```js
pop.addEventListener('beforetoggle', e => { if (e.newState === 'closed') leave(pop); });
const shut = dialog => leave(dialog, () => dialog.close());
dialog.addEventListener('cancel', e => { if (e.target !== dialog) return; e.preventDefault(); shut(dialog); });   // Esc. A file field inside sends a cancel too
```
A **drawer or bottom panel** slides in from its edge and back to it. Pressed again on the way out, it turns where it is. It gets no `@starting-style`:
```js
function openDrawer() { drawer.showPopover(); arrive(drawer, 'left'); }                    // showModal() for a dialog
drawer.addEventListener('beforetoggle', e => { if (e.newState === 'closed') leave(drawer, null, 'left'); });
```
A menu comes from its button, a message from the edge it stands at. Call `leave(el)` before `el.remove()` too.

## 5. List to detail and back
```js
function open(id) { const from = row(id).getBoundingClientRect(); dialog.showModal(); grow(dialog, from); }
function shut(id) { leave(dialog, () => { dialog.close(); draw(); row(id)?.querySelector('a').focus(); }, () => row(id)?.getBoundingClientRect()); }
```
`dialog` stands for whatever shows the detail; a page works the same way, with its scroll position restored inside `change`. No row any more: it only fades. Here the dialog gets no `@starting-style` of its own.

## 6. Unknown height: accordion, details, error at a field
```html
<button aria-expanded="false" aria-controls="more">Delivery</button>
<div class="fold" id="more"><div><div>...</div></div></div>
```
```css
.fold { display: grid; grid-template-rows: 0fr; visibility: hidden; transition: grid-template-rows var(--long) var(--out), visibility var(--long) }
.fold > div { min-height: 0; overflow: hidden }                                 /* no padding here: it stays when closed */
.fold > div > div { padding: 4px }                                              /* room for focus rings */
[aria-expanded=true] + .fold { grid-template-rows: 1fr; visibility: visible }
@media (prefers-reduced-motion: reduce) { .fold { transition: none } [aria-expanded=true] + .fold > div { animation: fade var(--short) } }
@keyframes fade { from { opacity: 0 } }
```
```js
button.addEventListener('click', () => button.setAttribute('aria-expanded', button.getAttribute('aria-expanded') !== 'true'));
```
Closed content is out of the Tab order. Borders and padding belong to the innermost `div`. `<details>` moves like this in Chromium only.

## 7. Small ones
```css
.switch::after { transition: translate var(--short) var(--out) }              /* the knob travels */
.box::before { clip-path: inset(0 100% 0 0); transition: clip-path var(--short) var(--out) }
.box:checked::before { clip-path: inset(0) }                                   /* the tick is drawn */
@property --hover { syntax: '<percentage>'; inherits: false; initial-value: 0% }
.button { background: color-mix(in oklab, var(--tint) var(--hover), var(--ground)); transition: scale var(--short) var(--out), --hover var(--short) }
.button:active { scale: .97; transition-duration: 60ms } @media (hover: hover) { .button:hover { --hover: 100% } }
```
**Theme:** surfaces fade, and what stands on them flips halfway. If both fade, they pass the same grey and the text vanishes.
```css
@property --ground { syntax: '<color>'; inherits: true; initial-value: white }  /* the same line for each colour token */
@property --main { syntax: '<color>'; inherits: true; initial-value: black }
@property --ink { syntax: '<color>'; inherits: true; initial-value: black }
@property --quiet { syntax: '<color>'; inherits: true; initial-value: gray }
@property --on-main { syntax: '<color>'; inherits: true; initial-value: white }
:root { --flip: var(--short) steps(2, jump-none);
  transition: --ground var(--short) linear, --main var(--short) linear, --ink var(--flip), --quiet var(--flip), --on-main var(--flip) }
```
- **Nothing that uses these tokens has a `color` or `background-color` transition of its own.** It would start again with every step of the token and lag behind: the label is then missing on its marker. Fade a percentage instead, as in `--on` and `--hover`.
- No extra rule for the time of the change (`.theming * { transition: ... }`): it replaces the marker's own transition, and the marker jumps.
- Known limit: quiet text is under 4.5:1 for about 90 ms, other text under 20 ms (measured with a warm light and dark pair).
```js
count.textContent = n; arrive(count, 0, n > old ? .5 : -.5, '--short');        // a number, and "Save" to "Saved"
const seen = new Set();                                                        // pictures: only the first time. Not on window, load never gets there
document.addEventListener('load', e => { const i = e.target; if (i.tagName === 'IMG' && !seen.has(i.src)) { seen.add(i.src); arrive(i); } }, true);
```

## 8. Why it still jumps
- **The app draws anew.** A CSS transition needs the same element before and after. After `innerHTML` or `replaceChildren` everything is new. Change the element that is there, or wrap the drawing in `move`.
- **It was `display: none`,** or the change comes in two steps (first the class, later the data). Use `arrive`; wrap the step that moves things.
- **It runs, but nobody sees it.** Look at the frames (`motion.md`, section 7).
