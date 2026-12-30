# Type, colour, space

For setting tokens. If the project has tokens, use them and read only the parts on contrast and wide screens.

## Type

**Choose by hearing the product's words.** Name the voice in three words that belong to the subject, not to software ("punctual, municipal, dry"). Pick three faces of different kinds that could speak like that. Set the real headline, a button and a paragraph in each. Choose from the picture, never from the name of the font.

- One face with character for display, one plain face for everything people read or press. Or one family with a wide range of weights and widths. Two similar sans faces look like a mistake.
- In an app, the character face goes on the name, screen titles and big numbers. Fields, lists and buttons stay in the plain face.
- Check that the face has every letter the audience needs (Polish, Turkish, Vietnamese...) and that its licence allows use on the web. Self-host it.
- Look at the largest headline at full size for bad letter pairs, and correct a gap or a collision by hand.
- Use the face boldly. The largest text on a landing page is at least four times the body size. In a dense tool, steps of about 1.2 are enough.

| Size | Line height | Tracking |
|---|---|---|
| Body, 15 to 18 px | 1.45 to 1.6 | 0 |
| 24 to 32 px | 1.15 to 1.25 | -0.01em |
| 40 to 64 px | 1.0 to 1.1 | -0.02 to -0.04em |
| 72 px and up | 0.86 to 1.0 | -0.04 to -0.06em |

Wide faces and serifs need less negative tracking, condensed capitals none. Capitals with accents need a line height of 0.95 or more. Set tracking in `em`, so that it follows the size. Lines of text hold 45 to 75 characters. `text-wrap: balance` for headlines, `tabular-nums` for numbers that change or line up. Test at 200% zoom: sizes made only of `vw` do not grow.

A loud picture wants a calmer headline. Without a picture the type is the picture: go large.

## Colour

1. Pick the **owner**: one hue that really occurs in the subject and that competitors do not all use. Say where it comes from.
2. Give it **one job sentence**: "green = playing now". If you cannot finish the sentence, use weight or size for emphasis instead.
3. Decide **how much**. In an app the accent marks actions and state. On a landing page it may cover whole sections, and a new full ground per section keeps a long page alive.
4. Add at most one opposite colour. Success, warning and error are a separate set and never the only sign of a state.

Set lightness by role in OKLCH, then turn the hue freely. These values hold for every hue in the light theme (worst measured case):

| Role | Lightness, chroma | Contrast |
|---|---|---|
| Ground | .975, .008 | |
| Text | .22, .03 | 16 on ground |
| Quiet text | .48, .025 | 6 on ground |
| Accent as text | .50, .15 | 4.7 on ground |
| Accent under white text | .52 or darker, .17 | 4.5 |
| Bright fill under dark text | .80 to .92, .14 | 8.4 |
| Border of a control | .62, .02 | 3.3 |

- Yellow and lime turn to mud when dark. Use them bright, with dark text.
- Tint the neutrals slightly toward the owner; pure grey next to a strong colour looks dead.
- Strong light tints leave sRGB and get clipped. Look at the result, not at the numbers.
- If the brand colour covers the surface, the main button takes a different one: near-black, white or the opposite hue.
- Choose every fill as a pair with its text colour.

**Dark theme** is designed again, not inverted: ground about L .17, raised surfaces lighter instead of shadowed, text L .93, quiet text L .72, large colour fields darker, accents a little lighter and less saturated.

Follow the system, and let a visible switch overrule it:

```css
:root {
  --h: 25;
  color-scheme: light dark;
  --ground: light-dark(oklch(.975 .008 var(--h)), oklch(.17 .015 var(--h)));
  --ink: light-dark(oklch(.22 .03 var(--h)), oklch(.93 .01 var(--h)));
}
:root[data-theme="light"] { color-scheme: light }
:root[data-theme="dark"] { color-scheme: dark }
```

`light-dark()` takes colours only. A whole shadow inside it is dropped without a message: write the shadow once and put `light-dark()` around its colour.

**Contrast** is 4.5 for text, 3 for large text (24 px, or 18.7 px bold) and for the edges of controls. On a flat colour you can compute it. On a photo, texture, gradient or a colour taken from content, only the pixels tell the truth: pairs that pass on paper have failed there. `look.mjs` hides the text and measures what lies behind each letter. When a colour fails, move its lightness and keep its hue. Turning it grey solves the number and loses the design.

## Space and shape

- Space inside a group is at most half the space between groups. Most "messy" layouts break only this.
- Lay out by the shape of the content: a schedule is a timetable, a comparison is two facing columns, a catalogue is a wall of equal frames. Cards are for things that are really separate objects.
- Vary neighbouring sections in at least one of: ground colour, density, alignment.
- Pick one way to show depth (lines, soft shadow, hard edge, lighter surface) and one radius logic. A box inside a box: outer radius = inner radius + padding.
- One thing per screen may break the grid. It works because the rest keeps it.

## Wide screens

Checking only 390 and 1440 hides the most common hole: content that stays small on a 2000 px screen. For **every section** write what happens to extra width:

| Answer | Fits |
|---|---|
| More columns | Lists, posters, cards, notes |
| Larger content | Headlines, one big picture, a demo |
| A second area | Detail beside a list, notes beside text |
| A maximum width, with the ground colour running full | Reading, forms, settings |

```css
.page { display: grid; grid-template-columns: minmax(1rem, 1fr) minmax(0, 76rem) minmax(1rem, 1fr) }
.page > * { grid-column: 2 }
.page > .bleed { grid-column: 1 / -1 }
```

- Columns with different amounts of content leave a hole under the short one. Give both a ground, equalise them, or put something there that belongs there.
- If the headline grows with the window, the text and buttons near it must grow or move with it. Tiny text under a giant headline looks lost.
- Items per screen: compare with the known products at the same width. Far fewer needs a reason.

**Check:** 390, 768, 1440, 1920 and 2560 in both themes, and overflow at 320, 900 and 1024 too.
