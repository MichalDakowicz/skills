# Navigation

Open this when there is a second screen, a panel or a dialog.

**Output:** the table of screens and addresses from the plan, each with "Back leads to ...".

## Choose the model

| Situation | Model |
|---|---|
| One kind of thing, list and detail | no navigation beyond a header |
| 2 to 5 areas of equal rank | bottom bar on the phone, top bar on the desktop |
| 6 or more, or places that people create themselves (projects, notebooks) | sidebar, two levels at most |
| Deeper than two levels | sidebar, list, detail side by side |
| One errand per visit | a start page with doors, back to it after each |
| Position is the meaning (map, canvas) | movement in space, with "show everything" |
| Many commands, daily use | command palette **in addition** |

- Destinations are nouns. "New" is an action and stands apart from them.
- On the desktop the main navigation is visible. Hidden menus were used about half as often there and made people at least 39% slower (Nielsen Norman Group).
- The same names, order and addresses at every width. Only the form changes.
- One word per thing, the same in menu, heading, button and tab title.
- An empty area stays in the navigation and explains itself.

## Page, panel, popover or dialog?
Take the first line that fits.

1. Repeated on many items in a list: **in place**.
2. Long, has steps, or somebody would want to send the link: **page**.
3. People need to see what is behind it, or go from item to item: **side panel**, with its item in the address. A page on the phone.
4. A short choice that belongs to a button: **popover or menu**. On the phone a bottom sheet.
5. Going on without an answer would destroy something: **dialog**.

No dialog on top of a dialog. An overlay that needs its own navigation is a page.

## Back
Back means "the thing I saw before this", not "the address before this". Anything that looks like a new view needs its own history entry, overlays included if they fill most of the screen.

| Action | History |
|---|---|
| Open an item, change the tab, choose a filter | new entry |
| Typing a search, dragging a slider, correcting a default | replace the entry |
| Redirect, or a form that was sent | replace the entry |
| Open a small menu or tooltip | none |

The app's own back arrow goes back in history if the last entry is yours. If the page was opened cold, it goes to the parent. It never adds an entry, otherwise the next Back returns to where the person just was. On Android, Back closes the top sheet first.

## The address
- In it: the item, tab, search, filters, sorting, page. Whatever people would reload, save or send.
- Not in it: unsaved text, open menus, secrets, personal data.
- An unknown value falls back to the default instead of breaking the page.
- Every item opens cold: it shows itself, where it belongs and a way up. Signed out: sign in, then land there. Gone or forbidden: say so and offer a way on.
- Links are real `<a href>`, so a middle click and "copy link" work.

## What the browser no longer does for you
With routing in the client, three things are lost and must be rebuilt:

1. **Scroll.** Forward: to the top. Back: to the old position, after the data is there. Remember loaded pages as well as the offset. Areas that scroll by themselves need their own memory.
2. **Focus.** New page: the heading, with `tabindex="-1"`. Closed overlay: the control that opened it. Deleted item: the next one in the list, never the empty page. Item opened with Enter in a side panel: its title or the panel's heading, and Esc goes back to the row.
3. **Title.** Change `document.title` with the screen.

Each area keeps its own place. Leaving a tab and coming back shows it as it was. A second tap on the active tab goes to its top.

## Phone and desktop

| Desktop | Phone |
|---|---|
| Sidebar | bottom bar with 3 to 5, or a drawer for containers |
| List and detail | two screens |
| Side panel | page or bottom sheet |
| Table | rows of two lines with the 2 or 3 values that matter. Sideways scroll only when comparing is the job |
| Toolbar | the top 2 or 3 at the bottom, then "..." |
| Hover actions | "..." button on the row, long press as an extra |
| Board | one column with a switch |

Tablets and small windows drop the least important pane first. Turning the device or resizing keeps the selection and the scroll.

On the phone, main actions sit low and dangerous ones do not lie where the thumb rests. People change hands all the time, so do not build for the right thumb only. Leave room for the bottom edge with `env(safe-area-inset-bottom)`.

## Movement between views
A new view is shown as a change: the marker in the navigation travels, and the view arrives with a short fade from that side. If something travels, move that same thing and reverse it on Back. For tabs and sections use CSS or `element.animate` (`motion-recipes.md` of `ui-design`), not view transitions. A view transition swallows clicks while it runs. Call `transition.skipTransition()` on the first `pointerdown` or `keydown`: that press is still lost in Chromium, the next one works. So use none for moves people make many times an hour. Times and curves are in `motion.md` of `ui-design`.

## Check
For each screen: open its address cold, reload it, press Back. After a cold start make the **first** change of view, with the mouse and with keys: does it move like the later ones, and is the focus on the new heading? Press Back with each overlay open. Scroll a list, open an item, go back: same place? Send yourself the address of a filtered list.
