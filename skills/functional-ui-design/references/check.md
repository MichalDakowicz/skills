# Step 6: walk it and check it

First as a person, then by machine. Fix what you find, or name it in your report. A fresh reader who did not build it finds more. If you can start a second agent, give it the app, the names of three known products and this file, and not your plan.

## 1. Expected functions
Take the list from the plan. **Do** each one in the running app. Reading the code is not a check. Then ask: what would I do next in the product I know, and can I do it here?

Then the other way round: is there a function, page or integration that the user did not ask for and none of the three products has? Take it out. It may become one line in the report.

## 2. Gap walk
Every control, one after the other, with the real pointer and in sequence. A picture of an open menu proves nothing about the way there.
Walk every item a second time after it is finished, and after leaving and coming back.

| Thing | Ask |
|---|---|
| Every control | What are all its states? What does it open? What closes that? What happens to the control meanwhile? |
| Every hover control | Hover, press, move **into** the menu, choose. Again, and press Esc. Again, and press outside. Is it there on touch? |
| Every field | Empty. Only one part filled. Pasted text with lists and links, into each field. Very long. Leave it halfway and come back |
| Every state the user can set | Where do I see it? Can I tell ten of them from the others at one glance? How do I take it back? |
| Every action | Way in, way out, where it shows, keys, undo |
| Every visible change | Does it still jump? Is there a reason in the motion list? Press twice, fast: right end, nothing lost, focus where it belongs? |
| Every list | Add, change, reorder, remove the first, the last and the only one. Where is the focus then? |

For a capture app this is the first test: load the page, type a sentence **at once** without clicking, and compare every letter. Repeat with a slow start.

At 320 px type a sentence into every field, search included, and read it back on the screen. Look for two texts in one row that touch.

Search for something with one letter wrong.

## 3. Core loop
Five times in a row, then with keys only. Note clicks, keys, decisions and waits. The second time should be cheaper than the first. After every step with keys, compare `document.activeElement` with **where the focus should be**. "Not lost" is not enough: focus on the page itself passes many tests.

## 4. A real amount
Fill it with what a person has after a year: 300 notes, 500 films, 80 lessons, 3 years of entries. Also none, one, and a name of 120 letters without a space.
- Can you still find one thing in a few seconds?
- How many items fit on the screen, against the known products?
- Does the look still work, or is it only pretty with twelve?

## 5. Order of importance
Look at the home screen at half size or blurred by 8 px.
- What stands out first? It should be the most important content or the core action.
- Does the character take one place, or does everything shout?
- **Costume test:** imagine the special colours, pictures and names away. Is the app still good, and can you still tell whom it is for, by its words, its order and how the main action answers?

If the look wins against the content, make it smaller. Not the content.

## 6. By machine
`ui-design` ships `scripts/look.mjs`. It needs Playwright in the project:

```
node <folder of ui-design>/scripts/look.mjs <address> <output folder> [--steps file.mjs] [--zoom "selector, selector"]
```
It takes pictures at 390, 768, 1440, 1920 and 2560 px, light and dark, with a contact sheet. It measures sideways overflow, targets under 24 px as they can really be hit, covered controls and contrast on the pixels. `zoom.png` shows ends and corners enlarged: look for steps, gaps and double lines. The steps file opens a dialog or signs in first. Run it for every screen, **filled**, Settings and archive included, and look at the pictures. At 2560 those need an answer too: groups side by side, or a limited column placed on purpose. It does not test 44 px on touch, keys or paths.

**Without it,** do the same by hand:
- [ ] Pictures at 390, 768, 1440, 1920 and 2560, in both themes. At 1920 and above: what does the extra width do in each part? Is there a hole?
- [ ] `document.documentElement.scrollWidth` is not larger than the window at 320, 390, 900 and 1024. Read the number in an ordinary narrow window. A phone view zooms out and hides the fault.
- [ ] Targets: 44 px on touch, never under 24. Test with `document.elementFromPoint` around the edge, because an enlarged area does not show in the size of the element.
- [ ] Contrast 4.5:1 for text, 3:1 for large text and icons. If there is a picture or texture behind it, measure the pixels, not the colour in the code.
- [ ] Light and dark both exist, or one was chosen on purpose and the user knows. The setting of the system counts unless a visible switch says otherwise.

## 7. What breaks it
Only what applies:
- slow (2 s) and failing network, offline, reload while editing;
- a double click on every button that sends something;
- storage blocked or full, data from the previous version;
- two tabs at once;
- Back, reload and a cold link for every screen (`navigation.md`);
- keyboard on the phone: does it cover the field or the button?
- text at 200%, reduced motion, `hover: none`;
- a second browser engine.

Force each state from `states-and-speed.md` that your product has, and look at it. For a player use the list in `players.md`.

## 8. Report
Tell the user, in a few lines: what works and how you know, what you left out and why, what is only simulated, what you did not check. Ideas for something new, one or two, one line each, as proposals. Do not call something tested that you only read.
