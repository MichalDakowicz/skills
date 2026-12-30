# Animation: making an interface feel alive

Tags: a URL or a short key from `## Sources` marks something read; `(from memory)` and `(inference)` mark the rest.
Tested code: `C:/skills/research/ui-design/_captures/animation-snippets/` (the scripts import Playwright from a relative `node_modules`; fix that path before rerunning).

## Top findings
1. "Alive" is not "moving". Alive means the interface responds at once, can be redirected mid-motion, keeps the momentum you gave it and grows out of what caused it; "animated" means a fixed clip plays regardless of you (WWDC18, `apple18`).
2. Gate every animation in this order: purpose, frequency, speed. Keyboard actions and things done hundreds of times a day get none, even if it would be pretty (`emil2`, `rauno`, Apple HIG).
3. Split motion into **spatial** (position, size, shape: may spring and overshoot) and **effects** (opacity, colour: never overshoot, and faster). Material 3 ships exactly this split as six tokens (`m3x`, `m3tok`).
4. Bounce is earned by momentum (a flick, a drag release), not by a click. Apple says so; Material 3 Expressive overshoots by default even on taps. Pick one stance per product and write it in the tokens.
5. CSS can now do most of it: `linear()` springs, `@starting-style`, View Transitions (same and cross document) and scroll timelines work in current Chrome, Firefox and Safari. CSS cannot take an initial velocity, so anything released from a finger needs JavaScript.
6. Popover and `display:none` **exit** transitions are effectively Chromium-only. In my test Firefox 162 and WebKit 27.2 removed the popover instantly. Use a 120ms WAAPI fade before `hidePopover()` if the exit matters.
7. Asymmetry is the cheapest quality upgrade: hover highlight in 0s and out 150ms (Linear's own variables), overlays in 200ms and out 120ms.
8. A strong ease-out front-loads the change: with `cubic-bezier(.23,1,.32,1)` and a 220ms popover, opacity was already 0.90 at 80ms. Judge a curve by the frame strip, not by its nominal duration.
9. An agent cannot feel motion but can see it: pause `document.getAnimations()`, seek `currentTime` and screenshot each step (or fake the clock for rAF motion). This catches wrong origin, overlap, ghosting and jumps.
10. One signature moment, taken from the product's subject, on a rare event; everything else quiet. Uniform fade-up on every section is the loudest "generated" tell.

## Alive versus animated
| Animated | Alive | Why |
|---|---|---|
| Starts after release or after a delay | Changes on pointer-down, tracks 1:1 while held | Lag breaks the sense of a tool (`apple18`) |
| Must finish before new input counts | Retargets from the current position and velocity | "Thought and gesture happen in parallel" (`apple18`) |
| Fades in from nowhere | Grows from its trigger, leaves back towards it | Spatial consistency (`apple18`, `emil3`) |
| Same clip every time | Depends on speed, direction, distance, data | Reads as cause and effect (inference) |
| Loops to be noticed | Notices you (cursor, focus, progress), then rests | Attention, not noise (inference) |

Test for any motion: "What did the user or the data just do that caused this?" No answer means decoration. Decoration is allowed once per product, on a surface that is visited rarely (inference).

## The gate
Ask in this order and stop at the first failure.

1. **Purpose.** One of: feedback, spatial relation (where did it come from or go), state change, explanation, delight on a rare event (`emil2`, Vercel guidelines).
2. **Frequency.**
| How often | Motion |
|---|---|
| Keyboard shortcut, command palette, arrow-key highlight, app switcher | none (`emil2`, `rauno`) |
| Tens to hundreds of times a day: row hover, list navigation, context menu | 0ms in; at most 100-150ms out |
| A few times a day: dropdown, modal, toast, drawer | 120-300ms |
| Weekly or once: onboarding, first success, purchase, publish | up to 500-1000ms, this is where delight goes |

The bands are my synthesis (inference) of `emil2`, `rauno`, `nng` and Carbon.

3. **Speed.** Would the user be waiting for it? Input must never be blocked until it ends (Apple HIG "Let people cancel motion").

Also: tooltips get a delay the first time, then siblings open instantly with no animation (`emil3`). Triggering on press (`pointerdown`/`mousedown`) instead of click makes menus feel immediate (Rauno's interface guidelines), but keep `click` for anything destructive or draggable.

## Duration
| Element | Enter | Exit | Basis |
|---|---|---|---|
| Press feedback | 80-120ms | 150ms | `nng` about 100ms; Carbon 70ms fast-01, checklist 90-120ms |
| Toggle, checkbox | 100-150ms | same | `nng`, Carbon fast-02 110ms |
| Tooltip | 125ms | 100ms | `emil3` uses .125s ease-out |
| Dropdown, popover, select | 150-220ms | 100-150ms | `emil2`: 180ms beats 400ms |
| Toast | 240-400ms | 150-240ms | Carbon moderate-02 240ms; Sonner 400ms `ease` |
| Modal | 200-300ms | 150-200ms | `nng`: 300 in, 200-250 out |
| Bottom sheet, side drawer | 350-500ms | follow finger velocity | Vaul 500ms `cubic-bezier(.32,.72,0,1)`, copied from iOS |
| Page or view transition | 200-400ms | shorter than enter | M3 container transform 300 in / 250 out |
| Background dim | 400-700ms | - | Carbon slow-02 700ms |
| Explanatory or hero sequence | 0.6-6s, controllable | - | not UI feedback |

**Distance rule:** duration grows with travel and area, but less than linearly (Carbon, M3). A usable formula (inference): `ms = clamp(120, 90 + 8 * sqrt(px), 500)`; 25px gives 130ms, 400px 250ms, 1600px 410ms.

Scales to copy (`carbon`, `m3and`): Carbon 70, 110, 150, 240, 400, 700ms; Material 3 sixteen steps from 50 to 1000ms.

## Easing
| Job | Curve | Source |
|---|---|---|
| Enter, or responding to input | `cubic-bezier(.23,1,.32,1)` (strong) or M3 `(.05,.7,.1,1)` or Carbon `(0,0,.38,.9)` | `m3and`, `carbon` |
| Already on screen, moving A to B | ease-in-out `(.77,0,.175,1)` or M3 standard `(.2,0,0,1)` | `emil4`, `m3and` |
| Leaving for good | ease-in: M3 `(.3,0,.8,.15)`, Carbon `(.2,0,1,.9)` | `m3and`, `carbon` |
| Leaving but staying nearby (side panel) | standard, slows to rest | `carbon` |
| Hover colour | `ease` | `emil4`, Comeau |
| Spinner, marquee, scroll-linked | `linear` | `apple23` |

The four named curves in the strong set (`.23,1,.32,1`, `.77,0,.175,1`) are `(from memory)` from Emil's material; the built-in keywords are too weak (`emil3`).

## Springs
Why: a spring is continuous in position and velocity, accepts a starting velocity and survives retargeting; a Bézier restarts (`apple23`, `m3x`).

Describe a spring with two numbers a designer can reason about: **duration** (perceptual) and **bounce** (0 to 1), `damping ratio = 1 - bounce`, `stiffness = (2π / duration)^2` at mass 1 (`apple23`).

Apple (`apple23`, `apple18`):
- Default bounce 0. About 0.15 feels brisk, 0.3 visibly bouncy, above 0.4 too much for UI.
- WWDC18: 100% damping for a tap that presents Now Playing, 80% damping for a swipe that dismisses it, because only the swipe has momentum.
- Do not wait for the spring to fully settle before changing UI; use the perceptual duration.

Material 3 tokens (damping ratio, stiffness from androidx source; CSS duration and overshoot computed with my tested generator):
| Token | Expressive | CSS ms / overshoot | Standard | CSS ms / overshoot |
|---|---|---|---|---|
| fast spatial (switch, button) | .6 / 800 | 360 / 9.5% | .9 / 1400 | 170 / 0.2% |
| default spatial (sheet, nav drawer) | .8 / 380 | 420 / 1.5% | .9 / 700 | 230 / 0.2% |
| slow spatial (full screen) | .8 / 200 | 580 / 1.5% | .9 / 300 | 350 / 0.2% |
| fast effects | 1 / 3800 | 150 / 0 | same | |
| default effects | 1 / 1600 | 220 / 0 | same | |
| slow effects | 1 / 800 | 310 / 0 | same | |

Note the pattern: small things get **more** bounce in Expressive (.6) than big things (.8), because a big surface overshooting looks like a mistake and moves many pixels.

Real products ship springs as CSS. Airbnb's captured variables include `--motion-springs-fast` as a `linear()` string with 452ms, `standard` 584ms, `slow` 746ms, and `-bounce` variants overshooting to 1.044. Vercel uses `cubic-bezier(.175,.885,.32,1.1)` at .3s with scale .96 for overlays. Revolut's toast easing is `cubic-bezier(.175,.885,.21,1.65)` (all from `_captures/*/1440-light.json`).

CSS spring limits: the `linear()` curve always starts at zero velocity, so an interrupted CSS transition has a visible kink; and it is time-based (`comeau3`). Motion's duration-based springs ignore velocity too; `visualDuration` or stiffness/damping keep it (Motion transitions docs). Comeau would not use springs for colour or opacity (`comeau2`), matching M3's effects split.

## Origin, continuity, interruption, gesture
- **Origin:** `transform-origin` at the trigger side; Radix and Base UI expose it as a CSS variable (`emil3`). Modals are the exception: they belong to the viewport, keep centre (inference).
- **Never from `scale(0)`:** start at 0.9-0.97 with opacity (`emil3`; Rauno's guidelines say about 0.8 for dialogs). Press to 0.96-0.98, not 0.8.
- **Symmetric path:** what left to the right returns from the right (`apple18`). Direction encodes hierarchy: forward and back must be mirrored.
- **Shared element:** when the same object exists in both states (thumbnail to hero, row to detail), give it one `view-transition-name` or Motion `layoutId`. M3 calls it container transform. Use only when the user would say "that is the same thing".
- **Layout animation:** when siblings move because of an add, remove or sort, move them (View Transitions, FLIP, AutoAnimate), do not teleport. Skip it for keyboard-heavy lists (`rauno` removed it from his bookmarking tool).
- **Interruptible:** prefer CSS transitions over keyframes for anything that can be re-triggered. Sonner switched from keyframes to transitions because toasts jumped when a new one arrived (`emil-sonner`).
- **Velocity hand-off:** pick the snap point from the projected position, not the current one, and start the spring at the release velocity (`apple18`). Projection `(v/1000) * d / (1-d)`, d = 0.998 (from memory, Apple's WWDC18 slide).
- **Flick beats distance:** Sonner dismisses at velocity > 0.11 px/ms even for a short swipe (`emil-sonner`).
- **Rubber-band** past limits, never a hard stop (`apple18`, `emil-drawer`). Formula `(x*dim*0.55)/(dim+0.55*x)` (from memory).
- **When a gesture commits:** light, reversible things (opening search) may trigger during the drag; destructive ones only on release (`rauno`).
- Ignore extra fingers during a drag, and block dragging a sheet for about 100ms after its content scrolls to top (`emil-drawer`).

## Stagger, asymmetry, blur
- **Stagger** only when the order means something (ranking, reading order, steps). 30-60ms per item, total spread capped near 300ms, items usable before they finish, run once per session (inference). Never stagger data the user came to read in a daily app.
- **Asymmetry:** system response is faster than user deliberation: hold-to-confirm fills slowly (1.5-2s linear) and releases in 200ms (from memory, Emil's hold-to-delete pattern, built with `clip-path`, `emil-clip`). Comeau: hover in snappy, hover out relaxed. Overlays: the reverse, exit faster than enter (`nng`).
- **Blur as bridge:** 2-4px blur during a crossfade merges two states into one object (`emil3`). Keep blur small: cost rises with radius and layer size; over 10px is a warning sign (Motion magazine).
- **clip-path** is compositor-friendly and solves jobs opacity cannot: colour-correct tab highlight (duplicate the tab row, clip it to the active pill), image reveals, comparison sliders (`emil4`, `emil-clip`).

## Feedback states
- **Press:** scale .97 in 100ms (`emil3`). For large cards use .99; for icon buttons .92-.96 (inference).
- **Hover:** gate with `@media (hover:hover) and (pointer:fine)`, or touch leaves stuck hovers (Rauno's guidelines). Hover should raise contrast, not only move.
- **Focus:** appears instantly, no transition; keyboard users move fast (inference from the keyboard rule).
- **Drag:** lift (scale 1.02, shadow), follow 1:1, others make room, disable text selection (Vercel guidelines), drop with a spring.
- **Never change font weight on hover or selection** (layout shift, Rauno's guidelines).
- **Theme switch:** disable transitions for one frame, or everything with a hover transition smears (Rauno's guidelines).

## Text, number, icon transitions
- **Label swap** (Copy to Copied): old out 100ms up with blur, new in 180ms from below. Keep the button width fixed. Snippet S8.
- **Numbers:** `font-variant-numeric: tabular-nums` always; roll digits only when the change is the news (balance, score, price), not for a ticking table. Snippet S9, or `@number-flow/react` (6.1 kB gz). The S9 version rolls by position and jumps when the digit count changes.
- **Text morphing** (shared letters stay): `torph` (19.4 kB gz; not tested).
- **Icons:** morph only related pairs (play/pause, menu/close, copy/check). Draw a check with `stroke-dashoffset` over 200-300ms (from memory).
- **Long streaming text:** do not animate per character in a work tool; fade whole chunks at 150ms or not at all (inference).

## The signature moment
Procedure (inference):
1. Write five nouns and five verbs from the subject (a bakery: dough, crumb, oven, ticket, flour; rise, fold, score, proof, stamp).
2. Pick the verb that matches the product's **rare, emotionally loaded** event (first order, lesson complete, deploy).
3. Borrow that verb's physics: proofing dough gives a slow swell with one soft overshoot; a stamp gives a hard, fast hit with 2px of shake and no bounce.
4. Name it, give it one token, use it in one place (two at most: the same motif small in the loader).
5. Check: would it make sense in a competitor's product from another field? If yes, it is generic; redo step 3.
6. Make it skippable, never blocking, with a still version for reduced motion.

Real examples: iOS stretches the icon into the app (`apple18`, `rauno`); Family and Sonner feel coherent because easing and speed match the whole brand ("a bit slower than usual and uses ease", `emil1`); Duolingo's characters blink, nod and lip-sync via Rive state machines (`duo`).

**Personality as tokens.** Choose once, then every component reads the token:
| Personality | bounce | base duration | press | entrance travel |
|---|---|---|---|---|
| Precise tool | 0 | 150ms | .98 | 4px |
| Warm consumer | .15 | 250ms | .97 | 8px |
| Playful / learning | .3 | 350ms | .94 | 16px |
| Editorial / luxury | 0 | 500ms | .99 | 24px, long ease-out |

Values are a starting point (inference), anchored on `apple23` bounce guidance. Carbon's version of the idea is two modes, productive and expressive, with expressive reserved for occasional moments. `apple23`: keep springs consistent with whether the app is serious or playful.

## Landing page versus daily app
| | Landing / marketing | Daily app |
|---|---|---|
| Goal | explain and persuade once | get out of the way |
| Duration | can exceed 300ms (`emil2`) | under 300ms |
| Autoplay | hero demo loop allowed | none except status |
| Scroll | one explanatory scrollytelling section | no scroll effects |
- **Hero demo loop:** show the product doing its core job in 4-8s with real content; pause off screen; pause/stop control if it runs over 5s beside other content (WCAG 2.2.2); muted `<video autoplay muted loop playsinline>` with a still poster for reduced motion (Vercel guidelines). Linear's animation explains how the feature works, which is its purpose (`emil2`).
- **Scroll-driven explanation:** `position: sticky` visual, text steps scroll past, progress drives the visual. Never hijack scroll speed (`nng` warns on scroll-jacking).
- **Choreography:** one leader, followers 50-100ms later; things that belong together move together; at most one focal motion per viewport (inference; Carbon asks for a "unified relationship").
- **Fidgetability** is a feature: something harmless that is fun to repeat (`rauno`).

## Ambient life
Rules (inference unless noted): low amplitude, long period, stops when unseen, never near text being read.
- **Cursor awareness:** eyes, a tilt of 2-6 degrees, a light source. Desktop fine pointer only. Smooth it; raw mouse mapping feels artificial (`emil4`). Snippet S10.
- **Idle characters:** blink every 3-7s at random intervals, breathe 2-4%, react to form focus, success and error. Rive state machines are the right tool (`duo`, `rive`).
- **Time of day:** change palette or illustration by local hour, never layout or contrast below AA.
- **Implicit input:** context can change the interface unasked (`rauno`), e.g. a wake lock and brighter screen when showing a ticket.
- Loops must pause off screen (`IntersectionObserver`, Motion magazine, Rauno's guidelines) and count against WCAG 2.2.2 after 5s.

## Sound and haptics
- **Sound:** off unless the product is a game or learning tool, or the user turns it on; visible mute that persists; only on rare confirmations. Comeau ships sounds on his blog with a disable control and argues rarity gives them impact. Audio needs a user gesture first (Chrome autoplay policy). Never the only signal.
- **Haptics:** `navigator.vibrate` works in Chromium and Firefox desktop/Android engines per BCD, **not in Safari or iOS**. The iOS `<input type="checkbox" switch>` trick is reported dead for programmatic use since iOS 26.5 (`ios-haptics` README; community source). Treat haptics as optional Android polish: `navigator.vibrate?.(10)` on a committed gesture. Apple recommends haptics and audio as supplements to motion (HIG).

## Platform features (BCD 8.1.14, dated 2026-12-17)
| Feature | Chrome | Firefox | Safari | Note |
|---|---|---|---|---|
| View Transitions, same document | 111 | 144 | 18 | wrap with fallback (S5) |
| Cross-document `@view-transition` | 126 | 162 | 18.2 | two lines of CSS; Firefox very new |
| `view-transition-class` | 125 | 144 | 18.2 | style many at once |
| Scroll-driven `animation-timeline` | 115 | 159 | 26 | still use `@supports` |
| `@starting-style` | 117 | 129 | 17.5 | enter from `display:none` |
| `transition-behavior: allow-discrete` | 117 | 129 partial | 17.4 | exit of `display`: see test below |
| `overlay` (keeps popover/dialog in top layer on exit) | 117 | no | no | exit is Chromium-only |
| `linear()` | 113 | 112 | 17.2 | springs |
| `interpolate-size` / `calc-size()` | 129 | no | no | use grid `0fr/1fr` (S6) |
| `@property` | 85 | 128 | 16.4 | animate gradients, counters |
| `sibling-index()` | 138 | 154 | 26.2 | CSS stagger |
| Element-scoped view transitions | 147 | no | no | enhancement only |
| `moveBefore()` | 133 | 144 | no | reparent without restarting |
| `animation-trigger` (scroll-triggered) | 146 | no | no | use IntersectionObserver |

Measured: enter transitions passed in all three engines. Exit of a popover: Chromium kept it visible; WebKit kept a **class-toggled** element with `display` transition but dropped a popover; Firefox dropped both. Cross-document transitions fired in all three and were off under reduced motion.

View transitions freeze a snapshot over the page while running, so keep them short and do not use them for things that must stay interactive or be interrupted (from memory).

## Libraries
| Need | Use | Size gz (bundlephobia) |
|---|---|---|
| States, enter, exit, press, accordion, reveal, page change | CSS / WAAPI | 0 |
| Add, remove, reorder with no code | `@formkit/auto-animate` | 4.0 kB |
| React: layout, `layoutId`, exit on unmount, gestures, velocity springs | `motion` | about 45 kB whole; docs: about 5 kB initial with `LazyMotion`, `animate` mini 3.3 kB |
| Timelines, SplitText, scroll choreography, SVG morph | `gsap` (now free including plugins, Webflow) | 26.8 kB core |
| Physics springs, React | `@react-spring/web` | 19.8 kB |
| Interactive characters, state machines | Rive (`canvas-lite`) | 57 kB plus wasm |
| Play a designer's After Effects clip | `@lottiefiles/dotlottie-web` (or `lottie-web`, 75 kB) | 32 kB plus wasm |
| Framework-free timelines, SVG | `animejs` | 45 kB whole, tree-shakable |

Do not add a library for hover, fade or accordion. One motion library per project (inference). If the project already has one, use it.

## Performance
- Animate `transform`, `opacity`, `filter`, `clip-path`; they can run on the compositor. Layout properties (height, top, margin) are the worst tier (Motion magazine).
- CSS/WAAPI keep running when the main thread is busy; rAF libraries (GSAP) stutter then (`emil1`, Motion magazine). Vercel's tab highlight dropped frames during page load until moved to CSS (`emil1`).
- Do not drive per-frame motion by changing a CSS variable on a parent: it restyles all children. Set `transform` on the element (`emil-drawer`).
- `will-change` only on elements about to move; big layers exhaust mobile GPU memory, marquees are a classic offender (Motion magazine).
- Never `transition: all` (Vercel and Rauno guidelines).
- rAF easing must be frame-rate independent: `k = 1 - exp(-dt/τ)`, not a fixed `0.1` per frame.

## Reduced motion, designed
Replace, do not delete. Motion docs: keep opacity and colour, remove transforms and layout animation; also stop autoplay video and parallax.
| Full | Reduced |
|---|---|
| Sheet slides up | sheet fades in 150ms at final position |
| Shared-element zoom | plain crossfade or instant |
| Rolling number | instant value, optional brief highlight |
| Scroll reveal | content simply there |
| Idle character | still pose that still changes expression with state |
| Celebration burst | static illustration plus colour and text |

Build it in through a `--shift` distance token that becomes `0px` (snippet S2). JavaScript motion must check `matchMedia` itself; CSS rules do not reach it. Do not rely on a global `*{animation:none}`: it breaks `animationend` logic (inference). WCAG 2.3.3 (AAA) asks that interaction-triggered motion can be disabled.

## Generated-looking motion and what to do instead
| Tell | Replace with | How to choose |
|---|---|---|
| Every section fades up on scroll | content present; one section where motion explains | does order or cause matter here? |
| Card lifts and glows on hover | state change that previews the action (arrow advances, thumbnail plays) | what happens on click? |
| Counters counting up from 0 | a real live number, or static big type | is the value changing now? |
| Endless logo marquee | static grid, or pausable if too many | do they need to read them? |
| Floating gradient blobs | ambient motion tied to the subject or cursor | which noun of the product moves? |
| Typewriter headline | headline readable at first paint | never gate the message |
| Same 300ms ease-in-out everywhere | enter, move, exit tokens | job of the motion |
| Bounce on everything | bounce only after momentum or one celebration | who supplied energy? |

The "uniformity is the problem" point is supported by design-blog commentary (search, weak evidence); the table is inference.

## How an agent verifies motion
1. **Frame strip (tested, S11):** trigger, pause animations, seek, screenshot, stitch into one image and look at it. Filter `a.timeline === document.timeline`: seeking a scroll-driven animation with milliseconds throws (found in testing).
2. **rAF or library motion (tested, S11b):** `getAnimations()` cannot see it. Use `page.clock.install()`, `pauseAt`, `runFor(100)` and sample.
3. **Numbers:** print opacity and transform per frame; assert start, end, monotonic (or intended overshoot).
4. **Interrupt test:** reverse at 50% and check the next frame is near the current one, not at an endpoint.
5. **Slow playback:** temporarily multiply duration tokens by 10, or use DevTools Animations at 10% (from memory). Emil checks frame by frame or in slow motion (`emil4`).
6. **Recording:** Playwright `recordVideo` or a screen recording for the user; the agent reads extracted frames (from memory).
7. **Jank (tested, S12):** rAF gap and `long-animation-frame` (Chromium) during the interaction. A deliberate 120ms block showed a 100ms gap and a 121ms long frame; clean run had a 17ms worst gap. Test with CPU throttling.
8. **Reduced motion:** rerun with `reducedMotion: 'reduce'` and assert end state is identical.
9. What none of this proves: that it **feels** right. Say so, and hand the user a recording. Emil also re-reviews the next day.

## Snippets
Results with Playwright: Chromium 161, Firefox 162.0.1, WebKit 27.2, each with and without reduced motion. These are synthetic-input checks, not a feel review, and no real touch device was used.
| # | Snippet | Result |
|---|---|---|
| S1 | spring to `linear()` | pass, all engines |
| S2 | tokens, press, hover, focus | pass, all engines |
| S3 | popover enter and exit, pure CSS | enter passes everywhere; **exit passes Chromium only, fails Firefox and WebKit** (vanishes at once, harmless) |
| S3b | WAAPI exit before `hidePopover()` | pass, all engines |
| S4 | drag, rubber-band, projection, velocity spring | pass, all engines (mouse input) |
| S5 | view transition wrapper; cross-document CSS | pass, all engines |
| S6 | height to auto with grid | pass, all engines |
| S7 | scroll-driven reveal with fallback | pass, all engines |
| S8 | blur bridge swap, double-call safe | pass, all engines |
| S9 | rolling digits | pass, all engines |
| S10 | cursor follow with idle rAF | pass, all engines |
| S11, S11b | frame strip, fake-clock stepping | pass, Chromium |
| S12 | jank probe | pass, Chromium |

**S1, S4, S8, S9, S10** live in `animation-snippets/motion.js` (copy from there, it is the tested text):
- S1 `cssSpring(zeta, omega)` returns `{easing: 'linear(...)', ms}`; `zeta = 1 - bounce`, `omega = 2π / duration`.
- S4 `dragY(el, snaps)`: 1:1 drag, rubber-band, velocity from the last 100ms, projected snap point, spring with bounce only above 300px/s, catchable mid-flight.
- S8 `await swap(el, html)`: 100ms out, 180ms in, 4px blur, safe to call twice. Trusted markup only; the element needs `display:inline-block`.
- S9 `rollNumber(el, n)` with the `.num` CSS: digits only (no separators or minus).
- S10 `lookAt(el, max)`: follows the pointer, frame-rate independent, rAF sleeps when settled, off for touch and reduced motion.
```js
// S4 core
const project = (v, d = 0.998) => (v / 1000) * d / (1 - d);                 // px/s -> extra px
const rubber = (over, dim, c = 0.55) => (over * dim * c) / (dim + c * Math.abs(over));
// S5 view transition with fallback
function transition(update) {
  if (!document.startViewTransition || matchMedia('(prefers-reduced-motion: reduce)').matches) { update(); return; }
  return document.startViewTransition(update);
}
// S3b exit that works outside Chromium (Esc and light dismiss still close instantly there)
async function closeSoft(el) {
  await el.animate({ opacity: 0, scale: .97 }, { duration: 120, easing: 'ease-in' }).finished;
  el.hidePopover();
}
```
```css
/* S2 tokens and feedback */
:root { --ease-out: cubic-bezier(.23,1,.32,1); --t-press: 100ms; --t-fast: 150ms; --t-base: 220ms; --shift: 8px; }
@media (prefers-reduced-motion: reduce) { :root { --shift: 0px; } }
.btn { transition: transform var(--t-fast) var(--ease-out), background-color var(--t-fast) ease; touch-action: manipulation; }
@media (hover: hover) and (pointer: fine) { .btn:hover { background-color: #ffd84d; transition-duration: 0ms, 0ms; } }
.btn:active { transform: scale(.97); transition-duration: var(--t-press); }
.btn:focus-visible { outline: 3px solid #1d4ed8; outline-offset: 3px; }
/* S3 overlay in and out */
.pop { opacity: 0; transform: translateY(calc(var(--shift) * -1)) scale(.96); transform-origin: top left;
  transition: opacity 120ms ease-in, transform 120ms ease-in, display 120ms allow-discrete, overlay 120ms allow-discrete; }
.pop:popover-open { opacity: 1; transform: none;
  transition: opacity var(--t-base) var(--ease-out), transform var(--t-base) var(--ease-out), display var(--t-base) allow-discrete, overlay var(--t-base) allow-discrete; }
@starting-style { .pop:popover-open { opacity: 0; transform: translateY(calc(var(--shift) * -1)) scale(.96); } }
@media (prefers-reduced-motion: reduce) { .pop, .pop:popover-open { scale: 1; transform: none; } }
/* S5 cross-document: both pages */
@media (prefers-reduced-motion: no-preference) { @view-transition { navigation: auto; } }
h1 { view-transition-name: title; }   /* unique per page */
/* S6 height to auto (also toggle aria-expanded) */
.acc > .body { display: grid; grid-template-rows: 0fr; visibility: hidden;
  transition: grid-template-rows var(--t-base) var(--ease-out), visibility var(--t-base); }
.acc > .body > div { overflow: hidden; min-height: 0; }
.acc.open > .body { grid-template-rows: 1fr; visibility: visible; }
/* S7 scroll-driven reveal, content visible by default; declare the timeline after the shorthand */
@keyframes reveal { from { opacity: 0; transform: translateY(32px); } to { opacity: 1; transform: none; } }
@supports (animation-timeline: view()) { @media (prefers-reduced-motion: no-preference) {
  .reveal { animation: reveal linear both; animation-timeline: view(); animation-range: entry 0% entry 60%; } } }
```
```js
// S11 frame strip (Playwright)
await page.evaluate(async () => { trigger(); await new Promise(requestAnimationFrame);
  window.anims = document.getAnimations().filter(a => a.timeline === document.timeline);
  anims.forEach(a => a.pause()); });
for (const t of [0, 40, 80, 120, 160, 220]) {
  await page.evaluate(t => anims.forEach(a => a.currentTime = t), t);
  shots.push((await page.screenshot()).toString('base64'));
}   // then setContent() a flex row of <img>s and screenshot that once
```

## Decision rules for the skills
- [both] If an action is keyboard-initiated or repeated dozens of times an hour, do not animate it.
- [both] If you cannot name the purpose in five words, delete the animation.
- [both] If something opens from a control, set origin and direction from that control; close it back the same way, faster.
- [both] If the property is opacity or colour, no overshoot. If it is position or size, a spring is allowed.
- [both] If the motion follows a flick or drag, use a spring with the release velocity and projected target; bounce 0.2. If it follows a click, bounce 0 unless the personality token says playful.
- [both] If it can be re-triggered before finishing, use transitions or a retargetable spring, never keyframes.
- [both] If support is missing, the fallback is the instant end state, never hidden content.
- [both] If you wrote motion, produce a frame strip and a reduced-motion run before claiming it works.
- [ui] If the product has a rare moment of success, spend the motion budget there with a subject-derived verb; keep the rest under 300ms.
- [ui] If a hero needs explaining, animate the real product doing the job, with pause and a still fallback.
- [ui] If you are about to add fade-up to a section, instead ask what order or cause it shows; otherwise leave it still.
- [ui] If the user gives a reference, extract its duration, easing, bounce, travel distance and which single moment is expressive (record and step frames or read its CSS variables); copy the system, not the clip.
- [functional] If content is data the user came for, it appears at once; animate only what changed (row highlight fading over 1-2s, inference).
- [functional] If an action succeeds optimistically, show the result immediately and animate the confirmation around it, not before it.
- [functional] If loading takes under about 300ms show nothing; above that a skeleton or a fast spinner (faster spinners feel faster, `emil2`).
- [functional] If items are added, removed or re-sorted by pointer, animate the layout; if by keyboard in a fast list, do not.
- [functional] If a gesture is destructive, commit on release only and offer undo.

## Disagreements and open questions
- **Upper limit:** Rauno/Vercel-style guidelines say 200ms for immediacy; Emil says under 300ms; NN/g allows up to 400ms; Sonner (400ms) and Vaul (500ms) by Emil himself exceed his rule, justified by cohesion and iOS fidelity.
- **Exit easing:** Material, Carbon, Comeau and NN/g use ease-in for things leaving; Emil uses ease-out for exits as well. Suggested rule (inference): short fades use ease-out (feels responsive); large surfaces travelling off screen use ease-in or follow the gesture velocity.
- **Exit versus enter duration:** overlays exit faster (NN/g, M3); Comeau makes hover-out slower than hover-in. Both are right: one is dismissal, the other decay.
- **Bounce:** Apple says earned by momentum; Material 3 Expressive recommends overshoot for most situations, 9.5% on small components.
- **Springs versus curves:** Apple and M3 default to springs; Carbon stays with curves and durations; Comeau saves JS springs for where they matter.
- **Hover animation in frequent lists:** Emil and Rauno say remove it; many marketing sites animate every hover. Depends on visit frequency.
- **Hardware acceleration:** Emil (older post) says Framer Motion runs on rAF and can drop frames; Motion now says it uses WAAPI for transforms including `x` and `scale`. Check the version.
- Open: no solid study behind stagger timings or behind the frequency bands; perceived quality claims are mostly practitioner judgement. Real-device touch behaviour of S4 and Safari's real (not Playwright WebKit) popover exit were not checked.

## Sources
- `emil1` https://emilkowal.ski/ui/great-animations : natural, fast, purposeful, performant, interruptible, accessible, cohesive.
- `emil2` https://emilkowal.ski/ui/you-dont-need-animations : frequency, keyboard, 180 vs 400ms, spinner.
- `emil3` https://emilkowal.ski/ui/7-practical-animation-tips : .97 press, no scale(0), tooltip groups, origin, blur.
- `emil4` https://emilkowal.ski/ui/good-vs-great-animations : custom curves, springs for pointer values, clip-path tabs, slow-motion review.
- `emil-drawer` https://emilkowal.ski/ui/building-a-drawer-component : Vaul curve, CSS variable cost, momentum, damping, scroll lock.
- `emil-sonner` https://emilkowal.ski/ui/building-a-toast-component : transitions over keyframes, velocity threshold.
- `emil-clip` https://emilkowal.ski/ui/the-magic-of-clip-path : clip-path techniques.
- `rauno` https://rauno.me/craft/interaction-design : momentum, intent and commit timing, frequency and novelty, fidgetability.
- https://interfaces.rauno.me/ : 200ms, scale ranges, hover media query, pause off screen.
- https://vercel.com/design/guidelines : interruptible, no `transition: all`, video over GIF, drag hygiene.
- `apple18` https://developer.apple.com/videos/play/wwdc2018/803/ : fluid interface principles, damping 100 vs 80, projection.
- `apple23` https://developer.apple.com/videos/play/wwdc2023/10158/ : duration and bounce, continuity, spring maths.
- https://developer.apple.com/design/human-interface-guidelines/motion : brevity, cancel, optional motion.
- `carbon` https://raw.githubusercontent.com/carbon-design-system/carbon-website/main/src/pages/elements/motion/overview.mdx : productive/expressive curves and duration tokens.
- `m3and` https://raw.githubusercontent.com/material-components/material-components-android/master/docs/theming/Motion.md : easing and duration tokens, container transform.
- `m3x` https://m3.material.io/blog/m3-expressive-motion-theming : spatial vs effects, Expressive vs Standard.
- `m3tok` https://github.com/androidx/androidx/tree/androidx-main/compose/material3/material3/src/commonMain/kotlin/androidx/compose/material3/tokens : exact spring values.
- https://www.joshwcomeau.com/animation/css-transitions/ : easing choice, asymmetric hover, performance. Also https://www.joshwcomeau.com/animation/a-friendly-introduction-to-spring-physics/ : spring intuition, not for colour. Also https://www.joshwcomeau.com/animation/linear-timing-function/ : linear() springs and limits.
- https://www.joshwcomeau.com/react/announcing-use-sound-react-hook/ : case for sound, mute control.
- https://www.nngroup.com/articles/animation-duration/ : duration ranges, enter vs exit. Also https://web.dev/articles/animations-guide : transform and opacity.
- https://motion.dev/magazine/web-animation-performance-tier-list : compositor tiers, blur, layers.
- https://motion.dev/docs/react-accessibility , /react-reduce-bundle-size , /react-transitions : reduced motion, sizes, spring options.
- https://developer.chrome.com/docs/web-platform/view-transitions , https://developer.chrome.com/blog/entry-exit-animations , https://developer.chrome.com/docs/css-ui/scroll-driven-animations : platform APIs.
- https://unpkg.com/@mdn/browser-compat-data/data.json : support table.
- https://bundlephobia.com : library sizes. Also https://webflow.com/blog/gsap-becomes-free : GSAP licence.
- https://www.w3.org/WAI/WCAG22/Understanding/animation-from-interactions.html , https://www.w3.org/WAI/WCAG22/Understanding/pause-stop-hide.html : accessibility criteria. Also https://developer.chrome.com/blog/autoplay : audio needs a gesture.
- https://unpkg.com/ios-haptics@3.1.1/README.md : iOS haptic trick patched in 26.5.
- `duo` https://blog.duolingo.com/world-character-visemes : idle behaviour and Rive state machines. Also `rive` https://rive.app/blog/rive-as-a-lottie-alternative : Rive vs Lottie (vendor source).
- `_captures/{airbnb,vercel,revolut,linear}/1440-light.json` : shipped motion tokens.
