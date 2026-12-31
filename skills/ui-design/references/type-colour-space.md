# Type, colour, space

For setting tokens. The register on the direction card decides which of these values you take; where a line names none, it holds for all three. If the project has tokens, use them and read only the parts on contrast and wide screens.

## Type

**Choose by hearing the product's words.** Name the voice in three words that belong to the subject, not to software ("punctual, municipal, dry"). Pick three faces of different kinds that could speak like that, at most one of them a fat display serif: that is the machine's present habit. Set the real headline, a button and a paragraph in each. Choose from the picture, never from the name of the font, and write down why this voice.

- **Balanced and expressive:** one face with character for display, one plain face for everything people read or press. In an app the character face goes on the name, screen titles and big numbers; fields, lists and buttons stay plain. Two similar sans faces look like a mistake.
- **Quiet:** one family with a good range of weights, compared as above, in the interface and on the page. Look at its figures first, then at a full screen at 13 or 14 px. The craft is in [quiet.md](quiet.md).
- One of the candidates has rounder shapes (open bowls, soft joins), not rounded stroke ends: those soon look like a toy.
- Check that the face has every letter the audience needs (Polish, Turkish, Vietnamese...) and that its licence allows use on the web. Self-host it.
- Look at the largest headline at full size for bad letter pairs, and correct a gap or a collision by hand.
- The longest real word fits at 320 px in the display size ("Hardware shop" must not become "Hardwa / re"). Make the size smaller there, do not let words break.
- Playful in one place at a time: a face with much character wants calm colour, and strong colour wants a plain face.
- Use size with conviction. The largest text on a landing page is about four times the body size or more; above a large product picture less is enough (44 px at Linear). In a dense tool, steps of about 1.2 and one large thing.

| Size | Line height | Tracking |
|---|---|---|
| Dense tool, 12 to 14 px, one line | 1.4 | 0 to -0.01em |
| Body, 15 to 18 px | 1.45 to 1.6 | 0 |
| 24 to 32 px | 1.15 to 1.25 | -0.01em |
| 40 to 64 px | 1.0 to 1.1 | -0.02 to -0.04em |
| 72 px and up | 0.86 to 1.0 | -0.04 to -0.06em |

Wide faces and serifs need less negative tracking, condensed capitals none. Capitals with accents need a line height of 0.95 or more. Set tracking in `em`, so that it follows the size. Lines of text hold 45 to 75 characters. `text-wrap: balance` for headlines, `tabular-nums` for numbers that change or line up. Test at 200% zoom: sizes made only of `vw` do not grow.

A loud picture wants a calmer headline. Without a picture the type is the picture: go large. In quiet that is rare, because the product is the picture.

## Colour

The colours are those of a product for adults, unless it is for children, is a game, or the user or the brand asks for more. Confident, not sweet.

1. Pick the **owner** (balanced and expressive; in quiet it may be none, and that is a decision, not a gap): one hue that really occurs in the subject and that competitors do not all use. Say where it comes from. If you arrive at pink with deep green, look again: that is the machine's present habit.
2. Give it **one job sentence**: "green = playing now". If you cannot finish the sentence, use weight or size for emphasis instead.
3. **Few hues:** neutrals and the owner. A second hue only with a job sentence of its own. Status colours (success, warning, error) are a separate set and never the only sign of a state. They and real pictures do not count.
4. **Area decides strength.** Bright and saturated only where it is small: main action, state, a mark, a word. Large areas are neutral, very pale or deep. Never a large field that is light **and** saturated (pink, mint, yellow, orange). A mark that repeats in every row adds up to a large area: give it the pale value and keep the bright one for one place.
5. **Landing page:** expressive has at most one or two sections with a full colour ground, deep rather than bright, balanced at most one, quiet none (a deep neutral is allowed). The others differ by light against dark, density, layout and picture.
6. **Colours people give their own things** (notes, labels, calendars): a muted set, shown as a pale tint or a small mark. Only the swatches in the picker are stronger, or nobody can tell them apart. In sample data most items have no colour.

The page is alive through real pictures, contrast of size and of light and dark, depth, detail and controls that answer. More hues do not do it. **Careless is wrong in every register:** thin contrast, weak hierarchy, a headline without conviction, a wordmark in the default setting. Balanced and expressive also keep the accent in words and buttons. In quiet, grey is the material and gets the same care as a colour.

Set lightness by role in OKLCH, then turn the hue freely. These values are for balanced and expressive and hold for every hue in the light theme (worst measured case):

| Role | Lightness, chroma | Contrast |
|---|---|---|
| Ground | .975, .008 | |
| Text | .22, .03 | 16 on ground |
| Quiet text | .48, .025 | 6 on ground |
| Accent as text | .50, .15 | 4.7 on ground |
| Accent under white text | .52 or darker, .17 | 4.5 |
| Bright fill under dark text, small areas only | .80 to .92, .12 | 8.8 |
| Mark that repeats, under dark text | .90, .055 | 12 |
| Pale tint for a card or a section | .955, .025 | 5.7 with quiet text |
| Deep ground under pale text (.96, .012) | .27 to .38, up to .09 | 8.3 |
| Border of a control | .62, .02 | 3.3 |

- Yellow and lime turn to mud when dark. Use them bright and small, with dark text, and take a dark neutral for the deep ground.
- Tint the neutrals slightly toward the owner; pure grey next to a strong colour looks dead. Not in quiet, where nothing strong stands beside them. A ground you would call pink or green is no longer neutral.
- Strong light tints leave sRGB and get clipped. Look at the result, not at the numbers.
- If the brand colour covers the surface, the main button takes a different one: white, near-black or a bright step of the same hue.
- Choose every fill as a pair with its text colour.

**Neutrals for quiet,** chroma 0 to .005. Contrast is on the worst ground of the row "selected":

| Role | Light | Dark | Contrast light, dark |
|---|---|---|---|
| Ground | 1 or .985 | .15 | |
| Side area; raised | .97; 1 with a line | .18; .21 | |
| Darker ground under round panes; pane | .955; 1 | .13; .185 | |
| Hover; selected | .955; .93 | .24; .27 | |
| Line; edge of a control | .91; .62 | .27; .54 | edge 3, 3 |
| Text, also ground of the main button | .21 | .95 | 14, 13 |
| Second text | .44 | .78 | 6.3, 7.5 |
| Third text: units, dates, headings of columns. Not on a ground stronger than "selected", take the second text there | .52 | .65 | 4.5, 4.7 |
| Status as text, chroma .11 to .15 | .50 | .75 | measure |

**Dark theme** is designed again, not inverted. Balanced and expressive: ground about L .17, raised surfaces lighter instead of shadowed, text L .93, quiet text L .72, large colour fields about L .27, tints on cards .30 with chroma .035, repeated marks .40 with .085, accents a little lighter and less saturated.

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

**Contrast** is 4.5 for text, 3 for large text (24 px, or 18.7 px bold) and for the edges of controls. On a flat colour you can compute it. On a photo, texture, gradient or a colour taken from content, only the pixels tell the truth: pairs that pass on paper have failed there. `look.mjs` hides the text and measures what lies behind each letter. When a colour fails, move its lightness and keep its hue.

## Space and shape

- Space inside a group is at most half the space between groups. Most "messy" layouts break only this.
- Lay out by the shape of the content: a schedule is a timetable, a comparison is two facing columns, a catalogue is a wall of equal frames. Cards are for things that are really separate objects.
- Vary neighbouring sections in at least one of: light against dark, density, alignment.
- Pick one way to show depth (lines, soft shadow, hard edge, lighter surface).
- One thing per screen may break the grid. It works because the rest keeps it.

## Radius

**Round is the normal case.** Sharp is a decision with a reason on the card (print, data sheet, a brand that is sharp), and even then controls have 4 to 6. Set these as tokens by role, in px:

| Role | Quiet | Balanced | Expressive |
|---|---|---|---|
| Chip, segmented control, switch | full | full | full |
| Main button, search in one line | 10 to 12, or full | full | full |
| Field, other buttons, entry in the navigation, selected row | 8 to 10 | 12 | 12 to 16 |
| Menu, popover, message | 12 to 14 | 14 | 16 |
| Card, pane, detail, picture in a list | 14 to 16 | 16 to 20 | 20 to 24 |
| Dialog, sheet, product window on a page | 16 to 22 | 20 to 24 | 24 |
| Large picture, coloured section on a page | 24 to 32 | 28 to 32 | 32 |
| Day cell, tick box, small tile, key cap | 25 to 30% of its size | the same | the same |

- **Nested:** outer = inner + padding. Panes of 14 with a gap of 8 stand in a window of 22.
- **Soft is more than corners.** The fill of a selected or hovered row has round ends and stops short of the edge of its pane. Panes are round surfaces with a gap of 6 to 10 on a ground one step darker, instead of lines from edge to edge. Pictures and coloured sections on a page are round areas 16 to 24 px in from the window edge, unless they are meant to bleed. Lines that show a value have round ends.
- **Joins:** selected or hovered rows with round ends keep 1 to 2 px between them, or they merge into one shape. A field in a framed box has one focus ring, on the box (`.box:has(:focus-visible)`), and the inner one is switched off by a selector at least as strong as the global ring's.
- **Neither a toy nor a bubble.** On small and dense things the radius stays under a third of the height, or it is a full pill in one line. No pill for a text field of several lines, not a pill for everything: two shapes of control are enough. Rows of a table stay straight, the surface around them is round. Fewer containers, and those rounder: a round box for every group is still wrong.
- Gaps and round ends cost width. Look afterwards for texts that are now cut off.
- `corner-shape: squircle` is an extra for surfaces from 14 px, behind `@supports`, with about 1.6 times the radius: with the same number it looks **squarer**. Never on pills, they lose their half circle. Tested in Chromium 161 and WebKit 27.2; Firefox 162 shows the normal corner.

**One surface is one shape.** Never make a fill larger with a shadow, a second element or a border of the same colour: the pieces round to different pixels and leave a step at the end.
- A selected or hovered table row: fill on the cells, round ends on the first and last, or one absolutely placed layer. Not on the `tr`, above all with `border-collapse`, which puts row edges on half pixels.
- Row heights and the positions of lines are whole pixels.
- A line under a selection ends with it or is hidden there, the line of the next row too. Hover counts as well.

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

- A short group above a long one (two pinned notes above sixty) leaves its row almost empty at 2560. Let its items grow wider, or put the group beside the rest.
- Columns with different amounts of content leave a hole under the short one. Give both a ground, equalise them, or put something there that belongs there.
- If the headline grows with the window, the text and buttons near it must grow or move with it. Tiny text under a giant headline looks lost.
- Items per screen: compare with the known products at the same width. Far fewer needs a reason.

**Check:** 390, 768, 1440, 1920 and 2560 in both themes, and overflow at 320, 900 and 1024 too.
