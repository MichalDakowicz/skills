# Animation & Motion Research for UI Design

## Top findings

1. **Frequency of interaction vetoes animation.** Actions triggered dozens or hundreds of times a day (command menus, keyboard list navigation, context menus) feel slower with even 100ms transitions; zero animation is faster and more trustworthy ([Emil Kowalski](https://emilkowal.ski/ui/you-dont-need-animations), [Rauno Freiberg](https://rauno.me/craft/interaction-design)).
2. **Production teams compile springs into CSS `linear()`.** Airbnb's captured stylesheet exposes spring tokens (`--motion-springs-snappy-duration: 293.86ms`, `--motion-springs-fast-bounce-easing: linear(0, ..., 1.0437, 1)`) so springs run off the main thread in pure CSS without JS runtime overhead ([_captures/airbnb](file:///C:/skills/research/ui-design/_captures/airbnb/1440-light.json), [MDN `linear()`](https://developer.mozilla.org/en-US/docs/Web/CSS/easing-function/linear)).
3. **Animating a CSS custom property on a drag container drops frames.** Updating `--swipe-amount` triggers style recalculation on every child; setting `el.style.transform` directly fixes drag jank on lists of 20+ items ([Emil Kowalski, Vaul](https://emilkowal.ski/ui/building-a-drawer-component)).
4. **Never use built-in `ease-in` or `scale(0)` for UI entrances.** `ease-in` starts slow and feels broken; `scale(0)` looks synthetic. Enter from `scale(0.93–0.97)` with `ease-out` (or `cubic-bezier(0.16, 1, 0.3, 1)`), anchored at the trigger's `transform-origin` ([Emil Kowalski](https://emilkowal.ski/ui/7-practical-animation-tips), [_captures/arc](file:///C:/skills/research/ui-design/_captures/arc/1440-light.json)).
5. **CSS `animation` is uninterruptible; CSS `transition` and physics springs interrupt cleanly.** Rapidly toggling a modal or tab mid-flight snaps harshly under `@keyframes`, whereas CSS transitions and `stiffness`/`damping` (or Motion `visualDuration`) springs redirect smoothly from current position and velocity ([Emil Kowalski](https://emilkowal.ski/ui/great-animations), [Motion](https://motion.dev/docs/react-transitions)).
6. **Split motion into *Productive* vs *Expressive* tiers.** Carbon and Revolut separate fast, invisible task motion (`70–240ms`) from rare, dramatic brand or alert moments (`400–900ms`) so daily workflows stay crisp while milestones feel alive ([Carbon](https://carbondesignsystem.com/elements/motion/overview/), [_captures/revolut](file:///C:/skills/research/ui-design/_captures/revolut/1440-light.json)).
7. **Scrolljacking with readable text is the highest-friction scroll pattern.** NN/g testing found users refresh, drag the scrollbar, or abandon sites that alter scroll rate/direction while asking them to read text, especially on mobile ([NN/g](https://www.nngroup.com/articles/scrolljacking-101/)).
8. **A `2px` blur bridges awkward icon/label swaps.** Adding `filter: blur(2px)` during a fast opacity crossfade tricks the eye into seeing continuous morphing instead of two overlapping states ([Emil Kowalski](https://emilkowal.ski/ui/7-practical-animation-tips)).
9. **Rive `.riv` files run 10–15x smaller than Lottie JSON and carry their own state machines.** Duolingo cut asset sizes ~15x while replacing linear playback with cursor/data-reactive characters; GSAP and all its plugins are also 100% free following Webflow's acquisition ([Rive](https://rive.app/blog/rive-as-a-lottie-alternative)).
10. **Blind agents can verify motion deterministically with WAAPI + Playwright.** Pausing `document.getAnimations()`, scrubbing `currentTime` across `[0, 0.25, 0.5, 1] * duration`, and capturing screenshots with `{ animations: 'allow' }` produces a verifiable frame strip without guesswork ([Playwright](https://playwright.dev/docs/api/class-page#page-screenshot)).

---

## 1. Existence Test and Purpose

Before adding motion, run this 3-gate test:
- **Purpose gate:** Motion must solve a concrete problem: show spatial origin/continuity, give immediate input feedback, explain how a system works, or mark a rare milestone ([Emil Kowalski](https://emilkowal.ski/ui/you-dont-need-animations)).
- **Frequency gate:** Daily/high-frequency actions (command palettes like Raycast, arrow-key list selection, desktop right-click menus) get **0ms** on open; subtle `100–150ms` fade-out on close is the ceiling ([Rauno Freiberg](https://rauno.me/craft/interaction-design)).
- **Speed gate:** In daily-use apps, keep UI transitions **under 300ms** (micro-interactions `90–180ms`); landing/marketing storytelling can stretch to `320–700ms` if it does not block scrolling or reading ([Emil Kowalski](https://emilkowal.ski/ui/great-animations), [Carbon](https://carbondesignsystem.com/elements/motion/overview/)).

## 2. The 12 Principles Applied to UI

Issara Willenskomer (*UX in Motion*) reframed Disney's *Illusion of Life* for usability around four pillars: **Expectation, Continuity, Narrative, Relationship** (from memory, corroborated via search summaries). Practical UI mapping:
- **Squash & Stretch -> Tactile Compliance:** Button press `scale(0.97)` on `:active`, rubber-band overscroll; keep deformation <5% in productivity apps.
- **Anticipation -> Affordance & Hover:** Subtle pre-action hint (e.g., chevron rotation or slight lift) without adding click latency.
- **Staging & Obscuration -> Focus Hierarchy:** Dimming/blurring backdrops (`backdrop-filter`) so the active sheet owns attention.
- **Slow In / Slow Out -> Asymmetric Easing:** Never linear for spatial movement; fast start (`ease-out`) on entry, crisp exit.
- **Follow Through & Overlapping Action -> Staggered Settlement:** Backdrop fades `50ms` slower than modal drop; secondary labels settle slightly after primary container.
- **Arcs -> Curved Paths:** Card-to-fullscreen or add-to-cart trajectories bend via Motion `arc()` or CSS `offset-path` rather than robotic diagonals ([Motion](https://motion.dev/docs/react-animation)).
- **Timing, Exaggeration, Appeal -> Brand Voice:** Error shakes (`±6px` damped) exaggerate cleanly; celebratory moments carry brand personality without delaying task flow.

## 3. Durations, Easings, and Motion Tokens by Size & Distance

Duration scales sub-linearly with **element size** and **travel distance**, and splits into **Productive** (daily tools) vs **Expressive** (hero/brand/alerts) ([Carbon](https://carbondesignsystem.com/elements/motion/overview/), [M3](https://m3.material.io/styles/motion/easing-and-duration/tokens-specs)):

| Scope / Element Size | Duration | Recommended Curve (`cubic-bezier`) | Real-Site Reference |
|---|---|---|---|
| Micro-feedback (hover, color, toggle, focus) | `70–150ms` | `(0.2, 0, 0.38, 0.9)` or `(0.25, 0.46, 0.45, 0.94)` | Linear `100–150ms`, Vercel `100–150ms`, Notion `20–150ms` |
| Small overlay (tooltip, dropdown, select) | `125–200ms` | `(0.16, 1, 0.3, 1)` or `(0.22, 1, 0.36, 1)` | Arc `150ms`, Notion `180ms`, Vercel `200ms` |
| Medium container (modal, drawer, card expand) | `240–360ms` | `(0.2, 0, 0, 1)` or `(0.32, 0.72, 0, 1)` (iOS sheet) | Airbnb `250ms`, Vaul/iOS `500ms`, Arc `280–360ms` |
| Large / Page / Hero entrance | `320–700ms` | `(0.05, 0.7, 0.1, 1)` or brand curve | Notion hero `320ms`, Revolut `450ms`, T3Codes `700ms` |
| Exit (element leaves permanently) | `75%` of enter (`100–200ms`) | `(0.2, 0, 1, 0.9)` or `(0.3, 0, 1, 1)` | Carbon exit / M3 accelerate |

*Note:* Carbon adds an important exception: if an off-screen panel stays parked just outside the viewport ready to return (e.g., a collapsible sidebar), use **standard** easing rather than exit-accelerate so it feels parked nearby rather than dismissed ([Carbon](https://carbondesignsystem.com/elements/motion/overview/)).

```css
/* Snippet 1: Motion personality tokens (Productive vs Expressive + @property) */
@property --glow-progress {
  syntax: "<percentage>";
  inherits: false;
  initial-value: 0%;
}
:root {
  --dur-instant: 100ms;
  --dur-ui: 180ms;
  --dur-panel: 280ms;
  --dur-hero: 450ms;
  --ease-out-expo: cubic-bezier(0.16, 1, 0.3, 1);
  --ease-swift: cubic-bezier(0.175, 0.885, 0.32, 1.1); /* subtle overshoot, Vercel pattern */
  --ease-exit: cubic-bezier(0.2, 0, 1, 0.9);
  --ease-spring-snappy: linear(
    0, 0.255 12.5%, 0.643 25%, 0.906 37.5%, 1.021 50%, 1.044 62.5%, 1.03 75%, 1.012 87.5%, 1
  );
}
```

## 4. Springs vs Curves

- **Physics springs (`stiffness`, `damping`, `mass`)** have no fixed duration and preserve **initial velocity** from a drag or interrupted animation. Use them for gestures, shared-layout repositions, and draggable sheets ([Josh Comeau](https://www.joshwcomeau.com/animation/a-friendly-introduction-to-spring-physics/), [Motion](https://motion.dev/docs/react-transitions)). Typical starting presets `(inference)`: snappy UI `{ stiffness: 450, damping: 32, mass: 1 }`; playful bounce `{ stiffness: 300, damping: 18, mass: 1 }`; heavy modal `{ stiffness: 260, damping: 28, mass: 1.2 }`.
- **Time-based springs (`duration` + `bounce`)** are easier to coordinate with other timers (`bounce: 0` = critically damped; `0.15–0.25` = crisp snap; `<0` = overdamped molasses). Beware: in Motion, `duration` + `bounce` springs start from rest and ignore velocity; use `visualDuration` instead when you want both predictable settle timing *and* velocity handoff ([Motion](https://motion.dev/docs/react-transitions)).
- **CSS curves (`cubic-bezier` or compiled `linear()`)** beat JS springs for opacity, color, filter, and non-gestural hover/enter transitions because they run on the browser's compositor thread and survive busy main threads during route loads ([Emil Kowalski](https://emilkowal.ski/ui/great-animations), [Josh Comeau](https://www.joshwcomeau.com/animation/a-friendly-introduction-to-spring-physics/)).

```tsx
// Snippet 2: Velocity-preserving visualDuration spring + global reduced-motion config
import { MotionConfig, motion } from "motion/react";

export function AppMotion({ children }: { children: React.ReactNode }) {
  return (
    <MotionConfig reducedMotion="user">
      <motion.div
        layout
        transition={{ type: "spring", visualDuration: 0.28, bounce: 0.15 }}
      >
        {children}
      </motion.div>
    </MotionConfig>
  );
}
```

## 5. Choreography: Enter/Exit, Stagger, Origin, Interruptibility, Continuity

- **Enter vs Exit:** Enter slightly slower with strong deceleration (`ease-out-expo`), from `scale(0.93–0.97)` + `opacity: 0` + small `translateY(6–12px)`. Exit faster (`~120–160ms`), often fade-only or smaller travel so departing UI never blocks the next click ([Emil Kowalski](https://emilkowal.ski/ui/7-practical-animation-tips)).
- **Stagger:** Offset list/grid children by `25–50ms` each and **cap total stagger delay** at `~250ms` (`delay: Math.min(index * 40, 240)ms`) so item #15 doesn't wait a full second to appear `(inference)`. Tooltips delay *only* the first hover (`~400ms`); subsequent tooltips in the same bar open at `0ms` delay and `0ms` transition (`[data-instant]`) ([Emil Kowalski](https://emilkowal.ski/ui/7-practical-animation-tips)).
- **Origin & Interruptibility:** Always bind `transform-origin` to the trigger (`--radix-popover-content-transform-origin` or `--transform-origin`), never default `center`. Prefer CSS transitions or Motion `animate` + `AnimatePresence` over CSS `@keyframes` for toggleable UI so mid-flight Esc/click reverses smoothly ([Emil Kowalski](https://emilkowal.ski/ui/great-animations)).
- **Continuity & Shared Elements:** Match `view-transition-name` across DOM states (or `layoutId` in Motion) for thumbnail-to-detail hero morphs, keeping header/nav pinned while content crossfades ([MDN View Transitions](https://developer.mozilla.org/en-US/docs/Web/API/View_Transition_API)).

```css
/* Snippet 3: Origin-aware popover/dialog entry + exit with @starting-style */
.popover[popover] {
  transform-origin: var(--transform-origin, top left);
  opacity: 0;
  transform: scale(0.95) translateY(-4px);
  transition:
    opacity 160ms var(--ease-out-expo),
    transform 180ms var(--ease-out-expo),
    display 180ms allow-discrete,
    overlay 180ms allow-discrete;
}
.popover[popover]:popover-open {
  opacity: 1;
  transform: scale(1) translateY(0);
  @starting-style {
    opacity: 0;
    transform: scale(0.95) translateY(-4px);
  }
}
```

```css
/* Snippet 4: Cross-document MPA + same-document SPA View Transitions */
@view-transition { navigation: auto; }
.product-card-img { view-transition-name: hero-photo; }
::view-transition-group(hero-photo) {
  animation-duration: 320ms;
  animation-timing-function: var(--ease-out-expo);
}
```

## 6. Gestures, Micro-Feedback, Morphs, Loading, Celebrations

- **Gestures (WWDC 2018 + Vaul):** Map finger delta `1:1` immediately during drag (zero deadzone after touch slop). On release, **project** final position using release velocity (`projected = pos + vel * 0.15`) to decide snap vs dismiss, and pass release velocity into the settling spring. Apply **rubber-banding** (`delta / (1 + Math.abs(delta) * 0.008)`) past boundaries. For scrollable drawers, block drag for `100ms` after hitting scroll-top and ignore secondary touch points ([Rauno Freiberg](https://rauno.me/craft/interaction-design), [Emil Kowalski, Vaul](https://emilkowal.ski/ui/building-a-drawer-component)).
- **Press, Hover, Focus:** Add `scale(0.97)` on `:active` for buttons; keep hover transitions `100–150ms` (or `0ms` on high-frequency table rows); keep `:focus-visible` outlines instant (`0ms`) for keyboard speed `(inference)`. Only commit destructive swipes (closing an app/item) on `pointerup`, whereas peek/reveal overlays can trigger mid-swipe ([Rauno Freiberg](https://rauno.me/craft/interaction-design)).
- **Number, Text, Icon Morphs:** Always pair animated numbers with `font-variant-numeric: tabular-nums` so neighboring layout doesn't jitter ([NumberFlow](https://number-flow.barvian.me/)). For button label/icon changes (Copy -> Copied), crossfade with `filter: blur(2px)` over `160ms`.
- **Loading & Progress:** Faster spinner rotation (`~600–750ms/rev`) increases perceived speed ([Emil Kowalski](https://emilkowal.ski/ui/great-animations)); skeleton shimmers run slower (`1500–2200ms linear infinite`, seen in Revolut and Notion captures) so they don't feel frantic. Prefer optimistic UI + determinate bars when progress is measurable.
- **Celebrations:** Reserve confetti, mascot state machines, and spring overshoots for high-meaning milestones (onboarding complete, streak saved, first deploy) — never block the next action or trigger on routine saves.

```css
/* Snippet 5: Tactile press + 2px blur-crossfade state swap */
.btn-tactile {
  transition: transform 120ms cubic-bezier(0.16, 1, 0.3, 1);
}
.btn-tactile:active { transform: scale(0.97); }

.state-swap[data-state="entering"] {
  animation: blur-in 160ms cubic-bezier(0.16, 1, 0.3, 1) forwards;
}
@keyframes blur-in {
  from { opacity: 0; filter: blur(2px); transform: scale(0.96); }
  to   { opacity: 1; filter: blur(0);   transform: scale(1); }
}
```

```ts
// Snippet 6: Direct-transform drag with rubber-band damping + velocity projection
export function attachDragDismiss(el: HTMLElement, onClose: () => void) {
  let startY = 0, y = 0, lastY = 0, lastT = 0, vel = 0, activeId: number | null = null;
  const rubber = (d: number) => (d < 0 ? d / (1 + Math.abs(d) * 0.012) : d); // damp upward overdrag
  el.onpointerdown = (e) => {
    if (activeId !== null) return; // ignore multi-touch jump
    activeId = e.pointerId; el.setPointerCapture(activeId);
    startY = e.clientY; lastY = e.clientY; lastT = performance.now();
    el.style.transition = "none";
  };
  el.onpointermove = (e) => {
    if (e.pointerId !== activeId) return;
    const now = performance.now(), dt = Math.max(now - lastT, 1);
    vel = (e.clientY - lastY) / dt; // px/ms
    lastY = e.clientY; lastT = now;
    y = rubber(e.clientY - startY);
    el.style.transform = `translate3d(0, ${y}px, 0)`; // direct style avoids child CSS-var recalc
  };
  el.onpointerup = () => {
    activeId = null;
    const projected = y + vel * 150;
    el.style.transition = "transform 360ms cubic-bezier(0.32, 0.72, 0, 1)";
    if (projected > 140 || vel > 0.65) { el.style.transform = "translate3d(0, 100%, 0)"; onClose(); }
    else { el.style.transform = "translate3d(0, 0, 0)"; }
  };
}
```

```tsx
// Snippet 7: Jitter-free animated currency/metric counter with NumberFlow
import NumberFlow from "@number-flow/react";
export function PriceCounter({ value }: { value: number }) {
  return (
    <NumberFlow
      value={value}
      format={{ style: "currency", currency: "USD" }}
      style={{ fontVariantNumeric: "tabular-nums" }}
      transformTiming={{ duration: 450, easing: "cubic-bezier(0.16, 1, 0.3, 1)" }}
      opacityTiming={{ duration: 200, easing: "ease-out" }}
    />
  );
}
```

## 7. Scroll-Driven Storytelling, Ambient Life, and Their Costs

- **Scroll-driven failure cases (NN/g):** Never alter scroll speed or hijack vertical input into horizontal motion over readable copy; never scrolljack above the fold or on mobile without an immediate escape hatch (sticky nav + jump links) ([NN/g](https://www.nngroup.com/articles/scrolljacking-101/)). Prefer additive CSS `animation-timeline: view()` reveals over scroll-rate overrides.
- **Ambient life & power cost:** Continuous WebGL shaders, canvas particles, and cursor trackers burn battery and starve 120Hz scrolling. Rules `(inference)`: (1) pause offscreen animations with `IntersectionObserver` and `document.hidden`; (2) cap canvas `devicePixelRatio` at `2`; (3) prefer CSS compositor orbits (Notion runs 64s linear icon orbits) or GPU Rive `.riv` over per-frame React/SVG DOM updates; (4) disable under `prefers-reduced-motion: reduce`.

```css
/* Snippet 8: Safe CSS scroll-driven reveal + intrinsic height disclosure */
:root { interpolate-size: allow-keywords; }
.accordion-panel { height: 0; overflow: clip; transition: height 240ms var(--ease-out-expo); }
.accordion-panel[data-open="true"] { height: auto; }

@media (prefers-reduced-motion: no-preference) {
  .story-figure {
    animation: reveal-soft linear both;
    animation-timeline: view();
    animation-range: entry 0% entry 35%;
  }
}
@keyframes reveal-soft {
  from { opacity: 0; transform: translateY(16px) scale(0.98); }
  to   { opacity: 1; transform: none; }
}
```

## 8. Modern CSS vs Libraries & Browser Support (Late 2026)

| CSS Feature | Baseline / Browser Support (Late 2026) | Fallback / Scope Note |
|---|---|---|
| `linear()` easing | **Baseline Widely Available** (since Dec 2023; Chrome 113+, Safari 17.2+, Firefox 112+) | Safe everywhere for compiled spring curves ([MDN](https://developer.mozilla.org/en-US/docs/Web/CSS/easing-function/linear)). |
| `@property` | **Baseline 2024** (Chrome 85+, Safari 16.4+, Firefox 128+) | Animate gradients/angles cleanly; avoid animating CSS vars inherited by huge subtrees ([MDN](https://developer.mozilla.org/en-US/docs/Web/CSS/@property)). |
| `@starting-style` | **Baseline 2024** (Chrome 117+, Safari 17.5+, Firefox 129+) | Pair with `transition-behavior: allow-discrete` for `display: none` / `[popover]` ([MDN](https://developer.mozilla.org/en-US/docs/Web/CSS/@starting-style)). |
| View Transitions (SPA & MPA) | **Baseline** (SPA: Chrome 111+, Safari 18+, FF 144+; MPA `@view-transition`: Chrome 126+, Safari 18.2+, FF 162+) | Guard SPA calls with `if (!document.startViewTransition)` ([webstatus.dev / Chrome](https://developer.chrome.com/docs/web-platform/view-transitions/)). |
| `animation-timeline` (`scroll()`/`view()`) | **Baseline Oct 2026** (Chrome 115+, Safari 26+, Firefox 159+) | Wrap in `@supports (animation-timeline: view())` and `prefers-reduced-motion: no-preference` ([MDN](https://developer.mozilla.org/en-US/docs/Web/CSS/CSS_scroll-driven_animations)). |
| `interpolate-size: allow-keywords` | **Limited** (Chrome/Edge 129+; Safari & Firefox still experimental) | Progressive enhancement only; older engines snap `height: auto` cleanly ([MDN](https://developer.mozilla.org/en-US/docs/Web/CSS/interpolate-size)). |

**When plain CSS is enough:** Hovers, focus, state crossfades, popovers (`@starting-style`), MPA page morphs (`@view-transition`), and simple scroll progress (`scroll()`). **Reach for a library only when you need:**

| Library | Gzipped Size | Best For | Avoid / Watch Out |
|---|---|---|---|
| **Motion** (`motion/react` / `motion/mini`) | `3.3 KB` (`mini` WAAPI) / `~5 KB` (`LazyMotion` + `m`) / `33 KB+` (`motion`) | React exit (`AnimatePresence`), shared `layoutId`, velocity springs, gestures | `rAF`-driven layout drops frames if main thread is blocked during page nav ([Motion](https://motion.dev/docs/react-animation)). |
| **GSAP** (all plugins now free) | `~26.8 KB` core | Complex multi-step timelines, SVG `MorphSVG`/`DrawSVG`, scrubbed pinned marketing scenes | Overkill for simple app UI; keep `ScrollTrigger` off readable body copy. |
| **Anime.js v4** | `~13.3 KB` (`animate`) / `~44.6 KB` full | Framework-agnostic timelines, staggered grids, SVG paths | Don't duplicate what CSS transitions already handle. |
| **AutoAnimate** | `~2.3 KB` `(from memory)` | Drop-in 1-line list add/remove/reorder in React/Vue/Svelte | Needs explicit width/basis on `flex-grow` children; add `scrollbar-gutter: stable` ([AutoAnimate](https://auto-animate.formkit.com/)). |
| **Rive** vs **Lottie** | Rive `.riv` 10–15x smaller than Lottie JSON | **Rive:** interactive characters, cursor-tracking, data-bound state machines. **Lottie:** linear After Effects exports | Lottie JSON bloats RAM; AE expressions fail on native mobile players ([Rive](https://rive.app/blog/rive-as-a-lottie-alternative)). |
| **React Spring** | `~19.5 KB` (poor tree-shaking) | Legacy codebases already using it | Low maintenance activity; prefer Motion `LazyMotion` or CSS `linear()` ([Bundlephobia](https://bundlephobia.com/package/@react-spring/web)). |

## 9. Performance, `prefers-reduced-motion`, and AI Clichés

- **120Hz budget:** ProMotion/120Hz displays give **8.33ms per frame** (half of 60Hz's 16.6ms). Animate only compositor properties (`transform`, `opacity`, `clip-path`, `filter`) — never `width`, `height`, `top`, `left`, or `box-shadow` in hot loops ([web.dev](https://web.dev/articles/animations-guide)). Apply `will-change: transform` sparingly right before gesture/anim start and remove after.
- **`prefers-reduced-motion` done well:** "Reduced" does **not** mean "no feedback." Replace spatial movement (slides, zooms, parallax, `x`/`y` shifts) with **opacity crossfades (`150ms`)**, disable scrolljacking/auto-playing loops, and swap animated `<picture>` sources via `media="(prefers-reduced-motion: no-preference)"` ([web.dev](https://web.dev/articles/prefers-reduced-motion), [Emil Kowalski](https://emilkowal.ski/ui/great-animations)).
- **AI animation clichés vs deliberate craft:**
  - *Cliché:* Every section uses identical `opacity: 0; translateY(24px)` on scroll. *Instead:* Animate only focal hero/interactive demonstrations; keep copy immediately readable.
  - *Cliché:* `scale(0)` pop-ins, slow `800ms` hero staggers, or bouncing/floating ambient badges and pulsing status dots everywhere. *Instead:* Enter from `scale(0.95)`, cap UI transitions `<300ms`, and reserve continuous pulse solely for live telemetry (recording/streaming).
  - *Cliché:* Animating keyboard-navigated command menus or list highlights. *Instead:* Make keyboard focus/selection instant (`0ms`).

## 10. How an Agent Without Eyes Verifies Animation

1. **Deterministic WAAPI frame strips (Playwright):** Trigger the interaction with `{ animations: 'allow' }`, immediately `pause()` all `document.getAnimations()`, and scrub `animation.currentTime` across `[0, 0.25, 0.5, 0.75, 1] * totalDuration`, taking screenshots at each step to inspect origin, overlap, clipping, and overshoot.
2. **Slowed video / trace inspection:** Set `animation.playbackRate = 0.2` (or CDP `Animation.setPlaybackRate`) during Playwright video capture when checking complex timelines.
3. **Automated invariants:** Assert in `page.evaluate` that (a) `prefers-reduced-motion: reduce` removes `translate`/`scale` motion while preserving visibility, (b) animations don't trigger Layout/Reflow (`PerformanceObserver` `layout-shift` == 0), and (c) settled `getBoundingClientRect()` matches target state.

```ts
// Snippet 9: Headless agent verification — frame-strip capture + reduced-motion assertion
await page.emulateMedia({ reducedMotion: "no-preference" });
await page.click("[data-testid='open-popover']");
const animCount = await page.evaluate(() => document.getAnimations().length);
if (animCount === 0) throw new Error("Expected active popover animation");

for (const pct of [0, 0.25, 0.5, 1]) {
  await page.evaluate((p) => {
    for (const a of document.getAnimations()) {
      a.pause();
      const dur = Number(a.effect?.getComputedTiming().duration ?? 200);
      a.currentTime = dur * p;
    }
  }, pct);
  await page.screenshot({ path: `frame-${pct * 100}.png`, animations: "allow" });
}
await page.emulateMedia({ reducedMotion: "reduce" });
```

---

## Decision rules for the skills

- `[functional]` **IF** an interaction is keyboard-triggered or executed 20+ times/day (command menu, row highlight, context menu) **THEN** use `0ms` entrance; at most a `100–150ms` opacity fade-out on close.
- `[both]` **IF** an element enters or exits the viewport (popover, dialog, toast, dropdown) **THEN** use `ease-out` (`cubic-bezier(0.16, 1, 0.3, 1)`), start from `scale(0.93–0.97)` (never `scale(0)`), and anchor `transform-origin` to its trigger.
- `[both]` **IF** a transition can be interrupted mid-flight by user input **THEN** use CSS `transition` or a physics/visualDuration spring (`stiffness`/`damping` or `visualDuration`), never CSS `@keyframes`.
- `[ui]` **IF** designing a landing page **THEN** limit scroll-driven motion to `view()` reveals on visuals/diagrams (never hijack scroll rate over readable text or on mobile) and ensure all copy is legible at `0ms` under `prefers-reduced-motion: reduce`.
- `[both]` **IF** an animation only changes opacity, color, or non-gestural transform **THEN** use pure CSS (`linear()` for spring curves, `@starting-style` for mount transitions) so it runs on the compositor even when the main thread is busy.
- `[functional]` **IF** implementing pointer drag or swipe-to-dismiss **THEN** update `el.style.transform` directly (never a parent CSS variable), damp over-drag with rubber-banding, and commit destructive actions only on `pointerup` using velocity projection (`pos + vel * 0.15`).
- `[both]` **IF** swapping two icon/label states looks choppy **THEN** crossfade with `filter: blur(2px)` over `150–180ms` and `scale(0.97)` on `:active`.
- `[both]` **IF** animating numbers or live metrics **THEN** enforce `font-variant-numeric: tabular-nums` and separate transform timing from opacity timing (`NumberFlow` or WAAPI).
- `[ui]` **IF** you need interactive characters, cursor-tracking graphics, or data-bound vector scenes **THEN** use Rive (`.riv`) instead of Lottie JSON or heavy DOM/SVG loops.
- `[both]` **IF** `prefers-reduced-motion: reduce` is active **THEN** swap spatial slides/zooms/parallax for `150ms` opacity crossfades and halt ambient loops rather than stripping state-change feedback entirely.
- `[both]` **IF** verifying motion without human eyes **THEN** freeze `document.getAnimations()`, step `currentTime` across `[0, 0.25, 0.5, 1]`, capture `{ animations: 'allow' }` screenshots, and assert `layout-shift === 0`.

## Disagreements and open questions

- **When to use springs vs CSS `cubic-bezier`:** Josh Comeau and Emil Kowalski advocate springs for natural physical motion, yet Emil notes Motion's `rAF`-driven layout animations dropped frames on Vercel during page navigation, where CSS/WAAPI stayed smooth; Airbnb bridges both by compiling springs into CSS `linear()`.
- **Scroll-driven storytelling:** Marketing teams favor pinned scroll sequences (Apple product pages), whereas NN/g usability studies show task-oriented users treat altered scroll rates over text as broken pages.
- **Browser gap on `interpolate-size`:** Even in late 2026, `interpolate-size: allow-keywords` works in Chromium but lacks universal Baseline support, leaving teams choosing between progressive enhancement, `grid-template-rows: 0fr -> 1fr` (used by Arc), or Motion layout animations.

## Sources

- [Emil Kowalski — Great Animations](https://emilkowal.ski/ui/great-animations) — Purpose, speed (`<300ms`), compositor vs `rAF`, interruptibility, reduced-motion crossfade.
- [Emil Kowalski — You Don't Need Animations](https://emilkowal.ski/ui/you-dont-need-animations) — Frequency-of-use veto (Raycast/keyboard nav), spatial consistency, tooltip timing.
- [Emil Kowalski — 7 Practical Animation Tips](https://emilkowal.ski/ui/7-practical-animation-tips) — `scale(0.97)` press, avoid `scale(0)`, `transform-origin`, `[data-instant]` tooltips, `2px` blur morph.
- [Emil Kowalski — Building a Drawer Component (Vaul)](https://emilkowal.ski/ui/building-a-drawer-component) — Direct `transform` vs CSS var jank, `100ms` scroll-top guard, multi-touch guard, `0.32, 0.72, 0, 1` iOS sheet curve.
- [Rauno Freiberg — Invisible Details of Interaction Design](https://rauno.me/craft/interaction-design) — Kinetic physics, swipe-commit on end vs mid-gesture, Fitts's Law, macOS/iOS frequency rules.
- [Josh W. Comeau — A Friendly Introduction to Spring Physics](https://www.joshwcomeau.com/animation/a-friendly-introduction-to-spring-physics/) — Mass, tension/stiffness, friction/damping mental model and when to stick with CSS.
- [Carbon Design System — Motion Overview](https://carbondesignsystem.com/elements/motion/overview/) — Productive vs Expressive split, `70–700ms` token scale, parked-sidebar vs permanent-exit easing.
- [Material Design 3 — Motion Easing & Duration](https://m3.material.io/styles/motion/easing-and-duration/tokens-specs) — `50–1000ms` ladder and standard/emphasized decelerate & accelerate curves.
- [Nielsen Norman Group — Scrolljacking 101](https://www.nngroup.com/articles/scrolljacking-101/) — Usability study findings on altered scroll rate/direction, mobile friction, sticky nav escape hatches.
- [web.dev — High-performance CSS animations](https://web.dev/articles/animations-guide) — Compositor-only `transform`/`opacity`, `will-change` restraint, DevTools paint/layout debugging.
- [web.dev — prefers-reduced-motion](https://web.dev/articles/prefers-reduced-motion) — Vestibular risks, `matchMedia` listeners, `<picture media>` gating.
- [MDN — View Transition API](https://developer.mozilla.org/en-US/docs/Web/API/View_Transition_API) & [Chrome View Transitions](https://developer.chrome.com/docs/web-platform/view-transitions/) — SPA/MPA APIs, `@view-transition`, browser version support.
- [MDN — `@starting-style`](https://developer.mozilla.org/en-US/docs/Web/CSS/@starting-style), [`linear()`](https://developer.mozilla.org/en-US/docs/Web/CSS/easing-function/linear), [`interpolate-size`](https://developer.mozilla.org/en-US/docs/Web/CSS/interpolate-size), [`@property`](https://developer.mozilla.org/en-US/docs/Web/CSS/@property), [CSS scroll-driven animations](https://developer.mozilla.org/en-US/docs/Web/CSS/CSS_scroll-driven_animations) — Syntax, edge cases, Baseline status.
- [Motion Docs — Transitions & React Animation](https://motion.dev/docs/react-transitions) — `duration`/`bounce` vs `visualDuration` vs `stiffness`/`damping`/`mass`, `LazyMotion` sizes.
- [NumberFlow](https://number-flow.barvian.me/), [AutoAnimate](https://auto-animate.formkit.com/), [Rive vs Lottie](https://rive.app/blog/rive-as-a-lottie-alternative) — `tabular-nums` + timing split, flex-basis gotchas, Rive `.riv` 10–15x size reduction & Duolingo case study.
- [Playwright Screenshot Docs](https://playwright.dev/docs/api/class-page#page-screenshot) — `animations: 'allow'` vs `'disabled'` and WAAPI `getAnimations()` control.
- Local site captures (`1440-light.json`): [airbnb](file:///C:/skills/research/ui-design/_captures/airbnb/1440-light.json), [linear](file:///C:/skills/research/ui-design/_captures/linear/1440-light.json), [vercel](file:///C:/skills/research/ui-design/_captures/vercel/1440-light.json), [notion](file:///C:/skills/research/ui-design/_captures/notion/1440-light.json), [revolut](file:///C:/skills/research/ui-design/_captures/revolut/1440-light.json), [arc](file:///C:/skills/research/ui-design/_captures/arc/1440-light.json), [wise](file:///C:/skills/research/ui-design/_captures/wise/1440-light.json), [t3codes](file:///C:/skills/research/ui-design/_captures/t3codes/1440-light.json).
