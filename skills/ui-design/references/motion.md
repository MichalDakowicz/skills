# Motion

For anything that moves. Motion that answers the user makes an interface feel alive. Motion that plays by itself makes it feel slow.

## 1. The gate

For each thing you want to move, ask in this order and stop at the first no.

1. **What caused it?** The user or the data just did something, or the motion explains something that words cannot.
2. **How often does it happen?**

| How often | Motion |
|---|---|
| Keys, moving through a list, command menu, typing | None for the input itself |
| Many times a day: hover, small menus | At once in, up to 150 ms out |
| A few times a day: dialog, drawer, message | 150 to 300 ms |
| Rare: first success, finished, published | Up to 1 s. This is where joy belongs |

A key press never waits for motion. Its **result** may move the first time it is new, as when a finished lesson lands in the list.

3. **Can it be interrupted?** Input always works while something moves.
4. **Is it still good the 200th time?** If not: shorter, rarer or gone.

While the content itself is the entertainment (film, book, game), the interface stays still.

## 2. Values

| What | In | Out |
|---|---|---|
| Press | 80 to 120 ms, scale .97 | 150 ms |
| Menu, popover | 150 to 220 ms | 100 to 150 ms |
| Dialog | 200 to 300 ms | 150 to 200 ms |
| Drawer | 300 to 500 ms | faster, or follows the finger |

- Things that arrive slow down at the end: `cubic-bezier(.23, 1, .32, 1)`. The built-in `ease` words are weak.
- Position and size may overshoot a little. Colour and opacity never.
- Things grow from what opened them and go back there. What travels gets moved, what is replaced gets swapped.
- Animate `transform` and `opacity`. Never `transition: all`.
- Focus rings appear at once. Hover styles go inside `@media (hover: hover)`.

Pick the feel once and keep it in tokens: a precise tool has no bounce and short ways, a warm product takes a little longer, a playful one may bounce when something was thrown or achieved.

```css
:root { --out: cubic-bezier(.23, 1, .32, 1); --shift: 8px }
@media (prefers-reduced-motion: reduce) { :root { --shift: 0px } }
.pop { transition: opacity 180ms var(--out), translate 180ms var(--out) }
@starting-style { .pop:popover-open { opacity: 0; translate: 0 calc(var(--shift) * -1) } }
```

## 3. One moment

One moment in the product may be memorable: the one from the direction card, on a rare event or on the function that is the point of the product. Take its physics from the subject: a stamp hits hard and stops, dough swells slowly. Everything else is response.

On a landing page: the headline is readable at once and the page settles within about 1.5 s. Something that shows the product working may run longer beside it. Content is simply there when people scroll to it; one section may move because movement explains it.

## 4. Traps

**A popover that fades out in pure CSS** works in Chromium only; elsewhere it vanishes. If the exit matters:

```js
async function closeSoft(el) {
  const fade = el.animate({ opacity: 0 }, { duration: 120, easing: 'ease-out', fill: 'forwards' });
  await fade.finished;
  el.hidePopover();
  fade.cancel();
}
```

**View transitions swallow taps** while they run. Keep them under 250 ms and let the first touch or key end them. That first tap is still lost in Chromium, so do not use them on anything people do quickly one after another.

```js
function move(update) {
  if (!document.startViewTransition || matchMedia('(prefers-reduced-motion: reduce)').matches) return update();
  const t = document.startViewTransition(update);
  const end = () => t.skipTransition();
  addEventListener('pointerdown', end, { once: true, capture: true });
  addEventListener('keydown', end, { once: true, capture: true });
  t.finished.finally(() => { removeEventListener('pointerdown', end, true); removeEventListener('keydown', end, true); });
}
```

**Loops** stop when off screen, and anything longer than five seconds gets a pause button. **Sound** is off until asked for, with a visible switch, and is never the only signal.

## 5. Reduced motion

Replace, do not delete: movement becomes a short fade, a rolling number becomes the number, a celebration becomes a picture. Show the best still, not an empty frame. JavaScript has to ask `matchMedia` itself.

## 6. Check

You cannot feel motion, but you can see it frame by frame. Start it in a browser, then:

```js
const running = document.getAnimations().filter((a) => a.timeline === document.timeline);
running.forEach((a) => a.pause());
// for each time, for example 0, 40, 80, 120, 180: set it, then take a screenshot
running.forEach((a) => { a.currentTime = 80; });
```

Put the frames side by side and look for jumps, wrong origin, overlaps, and motion so small that nobody sees it. Take the **worst** case: the longest text, the narrowest card, reversed halfway. Repeat with reduced motion. Then tell the user that how it feels is theirs to judge.
