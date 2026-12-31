# Controls

Read the part you need: fields and editors, forms, menus and hover, lists, search, shortcuts, touch.

## Where an action goes

| How often, on what | Place |
|---|---|
| The core action | one main button, always in the same spot, with a key |
| Often, on an item | on the item: visible, or on hover **and** focus, and always visible on touch |
| Rarely, on an item | "..." menu. The same menu on right click |
| On several items | a bar that appears with the number selected |
| Destructive | last in the menu and apart from the rest, never beside the common action |

A state at its default may be hidden. A changed one is visible with its value, on the screen where it matters. Things that people group (pinned, late, done) stand under a heading of their own. Being a bit larger is not a visible state.

Buttons are named with verbs and what they act on: "Delete habit", not "OK".

## Writing fields and editors

**Before the first letter**
- In an app for capture the field has focus when the app opens, and every letter arrives, including those typed while it still loads. On a phone the keyboard may need a tap, so put the field where the thumb is.
- The empty field shows what it can do and what it will become: a hint with real examples, and small visible buttons for list, tick list, picture or date. A blank box says "text only".

**While typing**
- The parts have names people can see: a title line that looks like a title and says "Title" when empty, then the text. All of them are there from the start, so that each can be filled first. Decide and show what happens when one is missing. If the first line becomes the title by itself, show that at once.
- Offer a plain list and a tick list as two things. `- ` makes a bullet, `[] ` makes a tick box.
- Enter continues the list. Enter on an empty line ends it. Backspace at the start removes the bullet and keeps the text. Ctrl+Z straight after an automatic change gives back the typed characters.
- Do not react to Enter while `event.isComposing` is true. Japanese, Chinese and Korean words are confirmed with it.
- Typing, pasting, dropping, importing and sharing go through **one parser**, in every field of the app. Pasted text keeps lists and links and loses fonts and colours. Lists in plain text count too (`- red`, `[ ] pack`), also in a new, empty item.
- Text that is highlighted by painting it behind a textarea: look at it in dark mode too, the colours come from two layers.
- One undo history covers text, format, ticks, moves and deletes.

**Leaving**
- Save by itself after each short pause and when the page is hidden. Keep a local copy that survives a crash. Quiet when it works, loud when it fails.
- Leaving a new, empty item removes it, also after a reload. One where only the type, a colour or a format was chosen is still empty. Leaving one that holds a single letter keeps it.
- Closing brings the person back to the same item with the same scroll.

**On the phone:** text at 16 px or more, otherwise iOS zooms in. Tools sit directly above the keyboard: `interactive-widget=resizes-content` in the viewport tag does this in Chrome, Safari needs `visualViewport`.

## Forms
- One column, labels above the fields. A placeholder is an example, not a label.
- Ask only what you cannot know, guess or ask later. Never ask twice.
- Accept what people type (spaces in numbers, "tomorrow 9") and show how you understood it: "Fri 3 May, 9:00".
- Check a field when the person leaves it. Once it shows an error, check on every key, so that the fix is seen at once.
- The error stands at the field and says what to do. The send button stays active. Pressing it with errors moves the focus to the first one.
- After sending: the button is blocked, keeps its label and shows that it works. A double click sends once. If it fails, all input is still there.
- Set `type`, `inputmode`, `autocomplete` and `enterkeyhint`. Pasting works everywhere, above all for passwords and codes.
- In text over several lines, Enter is a new line and Ctrl/Cmd+Enter sends.

## Menus and hover, as paths
**A control stays as long as something it opened is open, or focus is inside.** The usual fault: a bar shows on `:hover` or `:focus-within`, its menu is attached to `document.body`, and the bar disappears as the pointer enters the menu.

Keep the menu inside the item. `popover` draws it above everything without moving it in the document:

```html
<li class="card">
  <div class="bar">
    <button popovertarget="menu-7">More</button>
    <div class="menu" id="menu-7" popover><button>Archive</button><button>Delete</button></div>
  </div>
</li>
```
```css
.card .bar { opacity: 0; }
.card:hover .bar,
.card:focus-within .bar,
.card:has(:popover-open, [aria-expanded="true"]) .bar { opacity: 1; }
@media (hover: none) { .card .bar { opacity: 1; } }
.menu { margin: 0; inset: auto; position-area: bottom span-right; position-try-fallbacks: flip-block; }
```
- With a menu from a library that goes to `body`, the part with `[aria-expanded="true"]` does the work.
- Use `popovertarget`, not `togglePopover()` in a click handler: the press outside closes the menu first and the click opens it again.
- A popover outside an open modal dialog is inert: put the menu inside the dialog.
- Right click: open on `contextmenu` and ignore that first release, or Firefox closes the menu with it. Tell the opening click from a later one by where the press began, not by a time.
- The element gives no menu role and no arrow keys. Tab works. If you add `role="menu"`, add the arrow keys too.
- Older browsers without `position-area` need a fallback position.

Menus: under about 12 entries, by frequency, the key printed beside each, one level. Tooltips repeat a name or a key. Whoever cannot hover must not miss anything.

Hover and selection appear at once and fade in about 150 ms.

**How controls change:** the marker of a tab or segmented control travels, a switch slides, a menu opens and closes, a list closes its gaps. Tested code is in `motion-recipes.md` of `ui-design`. If the app draws a part anew after each press, a CSS transition there does nothing and the focus is lost: change the elements that are there.

## Dialogs
`<dialog>` with `showModal()` holds the focus and closes on Esc. Check that focus returns to the opener. Safari does not focus a clicked button, so keep the opener yourself and call `opener.focus()` after closing. For something destructive the focus starts on the safe button. A click outside does not close a form that has input in it.

**A double click on the button that closes it** must not hit what lies underneath: for 300 ms after closing, swallow a click at the same spot. Let clicks by key through (`event.detail === 0`). Many people double click a row: the second click must not close what the first one opened.

## Lists and selection
- The whole row opens the item, and it is a link if the item has an address.
- Where the focus goes: after a choice in a menu, back to the control that opened it, even if the item was drawn again. After delete or archive, to the next item. After undo, to the item that came back. After "Clear filters", to the filter button or the search field. After the last item of a result is gone, to the search field or heading. After an empty start or an import, to the heading or first item. After a switch from board to list, to the same item. Never to the page itself.
- A button that its own press switches off ("Next month" in the last month, "Send" while it works) loses the focus if it gets `disabled`. Use `aria-disabled="true"` and ignore further presses, or move the focus on.
- Several items: click selects, Shift+click a range, Ctrl/Cmd+click adds, Esc clears. On touch, tick boxes appear after "Select" or a long press. Say what happened to all, with one undo. If some failed, they stay selected.
- Anything that replaces a person's own work (a template, a solution, an import) offers it back, also after a reload.
- Dragging is an extra. The menu offers "Move up", "Move to ...".
- While the pointer is down, do not move the grabbed element in the document, or it loses the pointer. Move it with `transform`, or move the others, and change the document on release.
- The order does not change while somebody points at it or edits. Sort again when they leave.

**A wall of cards:** the order on the screen is the order of Tab. CSS columns break this. Use a grid, with lanes where they exist:
```css
.wall { display: grid; grid-template-columns: repeat(auto-fill, minmax(240px, 1fr)); gap: 16px; align-items: start; }
@supports (display: grid-lanes) { .wall { display: grid-lanes; } }
```
Without lanes this grid leaves gaps under short cards. If packing matters, let JS measure the cards and position each one in the shortest column, and leave them in the document in reading order. Wrappers for columns would change the order of Tab.

**One Tab stop for a long list,** arrows inside it. Buttons in the inactive items must leave the Tab order too, which is often forgotten:
```js
function rove(list, items) {
  const all = () => [...list.querySelectorAll(items)];
  const set = el => all().forEach(x => {
    for (const part of [x, ...x.querySelectorAll('a, button, input')]) part.tabIndex = x === el ? 0 : -1;
  });
  set(all()[0]);
  list.addEventListener('focusin', e => { const el = e.target.closest(items); if (el) set(el); });
  list.addEventListener('keydown', e => {
    if (!e.target.matches(items)) return;               // typing inside an item stays typing
    const i = all().indexOf(e.target);
    const to = { ArrowDown: i + 1, ArrowUp: i - 1, Home: 0, End: all().length - 1 }[e.key];
    if (to === undefined || !all()[to]) return;
    e.preventDefault();
    all()[to].focus();
  });
  return set;                                           // call it after adding or removing items
}
```

## Search
- On a phone the opened search takes the whole row. Beside other buttons only a few letters of the field are left once text and its clear button are in it.
- It looks through everything a person remembers: title, text, label, person, colour.
- It ignores case and accents and **forgives one wrong, missing, extra or swapped letter**. Exact hits come first. A search library with fuzzy matching is fine, but test it with a typo. Without one, compare word by word:
```js
function near(query, word) {
  const [q, w] = [query, word].map(s => s.toLowerCase().normalize('NFD').replace(/\p{M}/gu, ''));
  if (w.includes(q)) return true;
  if (q.length < 4) return false;            // short words give too many false hits
  let i = 0;
  while (i < q.length && q[i] === w[i]) i++;
  const [a, b] = [q.slice(i), w.slice(i)];
  return b.startsWith(a.slice(1)) || b.slice(1).startsWith(a.slice(1)) || b.slice(1).startsWith(a) ||
    (a[0] === b[1] && a[1] === b[0] && b.slice(2).startsWith(a.slice(2)));
}
```
- Results come with every letter. Old results stay until new ones are there. Late answers to an earlier query are thrown away.
- Nothing found: repeat the query, name the active filters, offer to clear them, show the nearest titles or "Create ...".
- Active filters are visible, removable one by one, and all at once.

## Shortcuts
- Bare letters mean one thing in the whole app: commands, or typing starts a search. In an app for capture they must not be commands on the start screen, because people type there.
- In a tool with one-letter commands, creating is one of them (C or N), and Enter in the title saves.
- They never fire in a field. They can be switched off if they are single letters.
- Print the key where the slow way is: in the menu, in the tooltip. `?` shows all.
- Keep every action in one table (name, other names, key, run, undo). Buttons, menus, palette and help read from it.
- Esc undoes one layer: menu, then editing, then selection.

## Touch
- 44 px for targets, never under 24. Enlarge the area, not the picture.
- Swipe, long press and drag always have a visible twin.
- Nothing needs hover. Look at every screen with `hover: none`.
