# Design system: one look for the whole app

Visual coherence comes from deciding the look once, before any screen is built, and
making every screen use it. `design-system.md` is that decision. The orchestrator's
builders and testers treat it as the design source.

This applies `ui-design` to the whole app: register and direction card
(its `references/direction.md`), then the colour count and one push of `references/critique.md`.
For an app `functional-ui-design` leads and takes the look from it.

## What goes in the `DS` item

| Key | Holds | Rule |
|-----|-------|------|
| `direction` | a name and one line on the feel | from the chosen references or direction |
| `references` | each reference and what to take from it | user's first; prior art second |
| `signature-moves` | exactly 2 | the sign and the response from the direction card; how loud follows the register |
| `themes` | light, dark or both | both needs a value for every colour token in each |
| `breakpoints` | the widths the tester checks | at least the narrowest phone and one desktop |
| `font` | chosen on purpose | system stack is fine if weights are used boldly |
| `type-scale` | 5–6 sizes | no in-between sizes anywhere in the app |
| `spacing` | a 4px-based scale | no off-scale values |
| `radius` | 1–2 values, where each applies | |
| `accent`, `neutrals`, `danger` | hexes per theme | the accent follows the register: confident when balanced or expressive, in quiet it may be none; neutral surfaces and chrome |
| `elevation` | where shadows are allowed | usually popovers and dialogs only |
| `motion` | durations and easing | state changes only; no bounce, no pulsing |
| `icons` | one set, stroke, sizes | no emoji as icons |

Add keys the app needs (`charts`, `illustration`, `sound`, `haptics`).

## Components (`C-xx`)

List every component the screens use: controls, list rows, navigation, dialogs,
toasts, empty states, form fields, charts. Each one has:

- `variants`: the sizes and kinds that exist. No variant appears on a screen that is
  not listed here.
- `states`: default, hover, focus, active, disabled, plus selected, loading, error,
  dragging where they apply. A component with no hover (touch-only) says
  `n/a: touch only` for it.
- `tokens`: the spacing, radius and colour tokens it uses.

Every screen's `components:` must point at these. A screen that needs something new
means a new `C-xx`, never a one-off.

## Screens must be complete

For every screen in `screens.md`:

- **Every required state is drawn in words**: what is shown, the exact copy, what
  the primary action does in that state. "Show an error" is not enough; "inline banner
  'Couldn't load. Retry' above the list, cached rows stay" is.
- **Wireframe**: an ASCII sketch for the narrowest and widest breakpoint, showing what
  the narrow layout hides or collapses.
- **One focal point and one primary action** per screen (`primary-action:`).
- **Final copy**: titles, buttons, empty and error messages. Copy follows one voice
  (add a `voice` key to `DS`: for example "short, plain, no exclamation marks").

## The reference screen

Task 1 of milestone 1 builds the tokens, the base components and **one real screen**
(the screen of the core loop) in every required state, both themes and every
breakpoint. The user approves it with screenshots before any other UI task starts.
From then on, the tester compares every screen to it. This is what keeps forty screens
built by different models looking like one app.

## References from the user

- Links and app names: one line each in `references`, saying what to take.
- Screenshots in the repo: put them in `docs/blueprint/refs/` and link them.
- Pictures in Brief: read them with `brief_get_picture` and describe what to take,
  with `ref:brief:<id>`. If the user wants the image in the repo, ask them to drop the
  file into `docs/blueprint/refs/`; do not invent a copy.
- Never copy a product's brand (logo, name, exact palette and layout together). Take
  conventions and qualities, not identity.
