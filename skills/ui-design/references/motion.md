# Motion

A step with an output, for every app and every page. A change that jumps makes people look for what happened. A change that is shown, briefly, makes the interface feel alive. Working code: [motion-recipes.md](motion-recipes.md).

## 1. What moves

**Every visible change that the user causes is shown as a change.** Something that jumps needs a reason, and only these count:

| Reason | Example |
|---|---|
| Typing, and what follows each letter | text, results during a search, a counter of letters |
| Moving by keys through a list or menu | the highlight is there at once |
| Hundreds of times an hour | next mail, next cell, a tool for professionals |
| The content is the entertainment | the frame around a film or book stays still |
| The person asked for less motion | a short fade instead |

"It is only settings" and "nobody asked for it" are not reasons. A tab in the settings is where people notice.

**The brakes stay on.** Break one and the motion goes:

- **Nothing waits.** The change is complete at once, the motion is played on top. A second press during the motion counts and starts from where things are.
- **Nothing is slow.** Under 300 ms for what happens daily. If it annoys the 200th time, make it shorter before you remove it.
- **Nothing moves by itself.** No loops for decoration, no floating, no waiting for a turn. Sections of a page do not fade up while scrolling.
- **Only what changed moves.** Pressing one thing does not make the rest dance.

## 2. The motion list

An output, like the list of expected functions. Go through the **finished** app, screen by screen, press everything, and write one line for each visible change. What you leave out here will jump.

```
change                          from -> to                            moves                 how long
theme, settings                 "Light" -> "Dark"                     marker travels, colours fade   long, short
note archived                   in the list -> gone                   it fades, neighbours close gap short, long
arrow keys in the list          one row -> the next                   jumps, because: keys           -
```

Go through these. Skip only what the product does not have:

| Change | What people should see |
|---|---|
| Tab, segmented control | the marker travels to the new one, the content comes from that side |
| Entry in the navigation, section | the marker travels, the new view arrives with a short fade from that direction |
| Switch, tick box, radio | the knob travels, the tick is drawn, the dot grows |
| Ticked off | the tick first, then the line goes quiet, then it moves to its new place |
| List: added, removed, moved, filtered | the new one comes in, the old one fades, the neighbours close the gap |
| Details, accordion, error at a field | the space opens, what is below moves down |
| List to detail, and back | the row grows into the detail, and goes back into the row |
| Menu, dialog, drawer, message | in from what opened it. **Out as well**, faster |
| A number | the new one comes from below if it grew, from above if it fell |
| Button: ready, working, done | same width, the words change in place |
| Picture loaded | fades in, once, in a space that was already there |
| Light and dark | the surfaces fade together, the text on them flips halfway |
| Pinned, chosen, coloured | the mark appears, the colour fades |
| Hover and press on everything that can be pressed | tint on hover, small give on press |

**Landing page:** the opening (settled within 1.5 s, headline readable at once), the demo (moves as in the app), one place where movement explains something, and links and buttons that answer. No more.

A list with "jumps" in most lines is not finished. A list where everything takes the long time is not either.

## 3. The character of the movement

All movement in one product belongs together, because it comes from the same few tokens. Choose them on the direction card, as one line: how does this thing move, and which values say that?

```css
:root {
  --out: cubic-bezier(.23, 1, .32, 1);   /* one curve: leaves at once, arrives softly */
  --short: 140ms;                        /* press, tick, marker of small things, everything that leaves */
  --long: 240ms;                         /* what arrives, travels or opens */
  --way: 16px;                           /* how far something new comes from */
}
@media (prefers-reduced-motion: reduce) { :root { --way: 0px } }
```

| Character | short, long | way | Curve |
|---|---|---|---|
| Precise: tools, money, work | 120, 200 ms | 8 px | as above |
| Calm: notes, reading, health, home | 140, 240 ms | 12 to 16 px | as above |
| Weighty: editorial, luxury | 180, 360 ms | 24 px | `cubic-bezier(.16, 1, .3, 1)` |
| Playful: games, young children | 140, 320 ms | 16 px | may overshoot for things that were thrown or won |

**Adult and exact is the normal case: no bounce, no wobble, no elastic.** Overshoot needs a product from the last line or a gesture with a real throw. Colour and opacity never overshoot. No number stands anywhere else in the code; a drawer that covers the screen may take twice the long time.

## 4. How things move

- **Direction has a meaning.** What lies to the right comes from the right. What went out to the left comes back from the left. A menu comes from its button.
- **What is the same thing travels. What is replaced is exchanged.** A few entries close a gap; a whole new list fades once. Cards whose paths would cross fade in at their new place.
- What leaves is faster than what arrives. A press answers within 60 to 100 ms.
- Animate `transform`, `translate`, `scale`, `opacity`, `clip-path`. A small marker may change its width. Never `transition: all`.
- Focus rings appear at once. Hover styles go inside `@media (hover: hover)`.
- **Focus and screen readers do not wait** and never meet two copies of the content: the old one is gone or `inert`.
- The project has a motion library: use it, with these tokens.

## 5. One moment

One moment may be memorable: the one from the direction card, on a rare event or on the function that matters most. Up to 1 s. Take its physics from the subject: a stamp hits hard and stops, ink spreads slowly. Everything else is an answer. It does not replace the list: one loud moment in an app that jumps everywhere else looks stuck on.

## 6. Traps

**The app draws its screen anew,** so the old element is gone and a CSS transition has nothing to start from. This is why most things jump even though the CSS says `transition`. `move` in the recipes measures before and after.

**A popover that fades out in pure CSS** works in Chromium only; elsewhere it vanishes. Use `leave` from the recipes.

**View transitions swallow taps** while they run. Not for tabs, switches, lists, theme or anything people do quickly one after another; use CSS or `element.animate`. For a rare change of page: under 250 ms, and the first touch ends it. That first tap is still lost in Chromium.

```js
function turn(update) {
  if (!document.startViewTransition || matchMedia('(prefers-reduced-motion: reduce)').matches) return update();
  const t = document.startViewTransition(update), end = () => t.skipTransition();
  for (const e of ['pointerdown', 'keydown']) addEventListener(e, end, { once: true, capture: true });
  t.finished.finally(() => { for (const e of ['pointerdown', 'keydown']) removeEventListener(e, end, true); });
}
```

**Loops** that show work in progress stop when off screen, and anything longer than five seconds gets a pause button. **Sound** is off until asked for, with a visible switch, and is never the only signal.

**Reduced motion:** replace, do not delete. Movement becomes a short fade, a rolling number becomes the number, a celebration becomes a picture. JavaScript has to ask `matchMedia` itself.

## 7. Check

1. **Which visible change still jumps?** Go through the list with the pointer and press each thing. Every jump has its reason in the list, or gets fixed. Then the other way round: does anything move that nobody touched?
2. **Twice, fast.** There and back while it still moves, for each kind of motion. Right end state, no lost press, no leap.
3. **Look at the frames.** You cannot feel motion, but you can see it:

```js
const running = document.getAnimations().filter((a) => a.timeline === document.timeline);
running.forEach((a) => a.pause());
// for each time, for example 0, 40, 80, 120, 180: set it, then take a screenshot
running.forEach((a) => { a.currentTime = 80; });
```

Put them side by side: jumps, wrong origin, text covered by a marker, a hole while the old is gone and the new is not there yet, motion so small that nobody sees it. Take the worst case: the longest text, the narrowest card.

4. Again with reduced motion, and in a second browser engine.
5. Give the user a short recording. How it feels is theirs to judge.
