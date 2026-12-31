# Critique

After the first render, and once more after the changes. Work from pictures, never from the code. Run `look.mjs`, open the sheet, then the single pictures at full size.

If you can start a subagent, give it the pictures and one line about the product, not your reasons. It sees what is there, you see what you meant. Check its measurable claims before acting on them.

## Each round, in this order

**1. Keep.** Name two or three things that are specific to this product and work. No later fix may remove or tame them.

**2. Defects.** First what people came for, then the rest:

- Can someone who knows this kind of product do the main thing at once? Do it now.
- Blur the picture, or squint. The first thing you see must be the most important. Three equal blobs, or everything shouting, is a defect.
- Compare the number of items on the screen with the known products.
- Anything there that nobody asked for and no known product has? Take it out. It may become one line in the report.
- Every set state (pinned, selected, done, unread) visible and grouped?
- Corners against the line "Shape" on the card: anything left at 0 to 6 px, a fill that hits the edge of its pane, an inner corner rounder than the outer one?
- **Open `zoom.png` and look at every join.** A step, a gap, a double line, a corner where something shines through, a marker that does not fill its track evenly, a focus ring cut off or lying on its neighbour, text not in the middle? No whole-page picture shows these, and people notice them. What it did not pick: `--zoom "selector, selector"`.
- Holes, collisions, covered text, bad line breaks, at every width and in both themes.
- The longest real text, no content, a lot of content.
- **Which visible change still jumps?** Pictures cannot show it, so press everything once and compare with the motion list ([motion.md](motion.md), section 7). Does anything move that nobody touched, or feel slow?
- What `look.mjs` lists. It counts a hit area as the pointer meets it. A small target or a contrast slightly under the line still counts.

**Count the colours** on the main screen, pictures left out, and write it down: "Register: ___. Hues: ___. Largest coloured area: ___, its strength: ___. Would this pass as a product for children? ___. If so, and it is not one, I turn down ___." `look.mjs` prints the hues and the share of strong colour for every picture. What is usual:

| | Strong | Hues | Look by eye for |
|---|---|---|---|
| Quiet | 0 to 1% | none or one | ground and surfaces without a tint, no deep coloured field, no row of pills |
| Balanced | 1 to 5% | one, a second with its own job | one field at most, and deep |
| Expressive | up to about 10% | one to three | nothing large that is light and strong. From 20% it looks like a product for children |

A deep or tinted ground is not in that share, so a loud page can show 1%. **Is the picture louder than its register on the card?** Then turn it down there. Is it quieter? That is only a fault if it is also vague or empty.

Fix the cause with the smallest change. If a strong colour fails contrast, change its lightness, not its hue.

**3. One push.** Write: "The most timid thing here is ___. Push it to ___." Then do it, inside the register:

- **Balanced, expressive:** larger type, a harder contrast of light and dark, a bolder crop, the main function given more room, a better picture.
- **Quiet:** precision (columns, lines, spacing, figures), a clearer contrast of size, the product picture larger and sharper, more real content, one interaction that feels exact. Never colour, never a louder face. "Timid" here means weak order or a vague word, not the lack of a colour.

A push never adds a function, a hue or a bright field. Never skip this: repairs alone make every page tidy and dull, and a quiet one invisible.

**4. What did the push cost?** Look again. Does the most important thing still stand out? Is the main task still as quick? Is the content still in its order of importance? If not, take the push back or move it to a quieter place, such as the opening or the end. In an app the push goes to the frame, the empty state or the finished moment, not to people's own content.

Two rounds, a third only if the second found a real defect. Compare each round with the **first** as well. Ship the best one, not the last.

## Four questions for the whole

- **Whose is it?** Hide logo and name at 390 px. "You still know it is us because ___." A colour alone does not count. Best answer: how it speaks and how its main action feels. In quiet also: which facts it shows and in which order.
- **Costume?** Without the sign and the pictures, would you still know whom it is for, by its words, its order and how it answers?
- **The fifth visit?** What is annoying by then? In an app this matters more than the first look.
- **Is it alive?** Simple is only one part of beauty. Is there variety in size and in light, fine detail, a precise accent (in quiet: precise lines and figures)? Before removing something as too much, name what it costs. If you would only lose character, keep it.

## Last: signs of the machine

Only now, on the final pictures. These are defaults, not crimes: if the subject asks for one, or the user did, keep it. Otherwise replace it, do not only delete it. First list what **you** always do (your fonts, ground, radius, labels, button shape), including things not named here.

| You see | Do instead |
|---|---|
| Small spaced-out capitals above every heading | Delete, unless it tells category or status |
| Three equal cards with icons | One large and two small, a list, or the function itself |
| Cream ground, elegant serif, rust accent; or near-black with one acid colour | A ground and an owner colour you can name a source for |
| Heavy grotesk, hard offset shadows, tilted stickers, black boxes, all at once | Keep the one that carries the voice, make the others plain |
| Pink (hue about 5) with deep green (about 165) and a fat novelty face. Two unrelated products came out like this | An owner from this subject, one hue in a deep and a bright step, and a calm colour beside a loud face |
| A fat display serif with high contrast for headlines (Shrikhand, Chonburi, Abril Fatface). Three products of different kinds came out like this | A face of another kind that speaks the three voice words. It stays only if you can say why this voice |
| Large pastel or candy fields, a new colour for every section or card | Neutral ground, one deep field, colour only where it means something |
| Violet gradients, glows, glass panels, floating blobs | One deep or quiet ground, or a real picture |
| Row of big numbers | One true number with its source, or the product at work |
| One coloured edge on a card to show state | A label, an icon with text, or a pale tint |
| Every section fades up, every card lifts | Content is there; only what the user touched moves |
| 4 px on everything, panes hard from edge to edge, sections as full-width blocks | The radius table in [type-colour-space.md](type-colour-space.md), panes with a gap, sections set in. Sharp only with the reason on the card |
| Same radius, same shadow on everything; or everything a pill | Values by role: small things small, large areas large |
| Drawn scenery behind the interface | Plain colour, and a real picture inside a frame |

In the quiet register the signs in [quiet.md](quiet.md), section 5, count as well.

Then look once more at your "keep" list. All of it still there?
