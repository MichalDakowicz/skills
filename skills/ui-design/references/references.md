# Working from references

For when the user gives a link, a screenshot, a video, a Figma file, or says "like X".

## 1. How close do they want it?

| Signal | Reading | Keep | Change |
|---|---|---|---|
| "exactly", "match", their own Figma frame or old site | Copy of their own work | Everything you can measure | Only what the platform forces |
| "our other app", "a new page for this site" | Same family | Tokens, components, voice | Layout for the new content |
| "like Linear but warmer", someone else's site | **Same feeling. The default for other people's work** | Three to five principles | Type, palette, shapes, words |
| "I love how X does this", a crop, a clip of one move | One borrowed idea | That one mechanism | Everything else follows the project |

Words after "like X" name the thing to move and hold the rest: "warmer" shifts the neutrals and the accent, not the density. A full picture of the wanted screen fixes the layout too. A named product also sets the register: "like Linear" is quiet ([direction.md](direction.md), section 2). Say your reading in one line, so it is cheap to correct: "I take the density and the type hierarchy from X, not its colours."

## 2. Measure

Look at the reference large, in parts, at phone and desktop width. Then get values instead of guessing them:

- **Live page:** computed styles. Paste this in the page to rank the type styles in real use:

```js
const seen = {};
for (const e of document.querySelectorAll('body *')) {
  if (![...e.childNodes].some((n) => n.nodeType === 3 && n.data.trim()) || !e.checkVisibility()) continue;
  const s = getComputedStyle(e);
  const k = [s.fontFamily.split(',')[0], s.fontSize, s.fontWeight, s.lineHeight, s.letterSpacing, s.color].join(' | ');
  seen[k] = (seen[k] || 0) + 1;
}
console.table(Object.entries(seen).sort((a, b) => b[1] - a[1]).slice(0, 15));
```

- **Screenshot:** work out its scale first (2880 px wide is usually 1440 at 2x). Cut it into parts and view each at full size. Read colours from pixels with a script. Say which fonts are a guess.
- **Video:** take single frames, find the first and last that change. Duration is frames divided by frame rate. Ten frames a second cannot show a 100 ms move.
- **Figma:** read the variables first, then the layers, and map them to the project's tokens.
- **Only a name:** open the real product now. It has changed since you learned about it.

## 3. Write down what makes it work

For each reference, three to five lines:

> They do ___ so that ___. Ours is ___.

Example: "They show the real interface as the only picture so that the product proves itself. Ours is the booking calendar with this week's true slots."

The first half is the principle, the last part must come from this product. Sort what you found:

- **Principle** (one loud colour only for actions; dense rows with wide margins): take it freely.
- **System** (size steps, spacing unit, radius family, motion times): take the logic, set your own values.
- **Surface** (exact palette plus shapes together, logo, mascot, illustration, words, a signature animation): only from the user's own brand.

A visitor should never take the result for the other company. If you put your logo on their page and nobody would notice, move further away.

## 4. Several references

Give each one role, and let only that cross over:

| Role | Take from |
|---|---|
| Skeleton: layout and flow | the closest product by task |
| Skin: type, colour, shape | **one** source only |
| Move: one interaction | anywhere |
| Voice: words, attitude of pictures | often something outside software |

When they disagree, choose one side fully. An average of two styles has the strength of neither. Order of precedence: people can use and read it, then the existing brand, then the role above.

If a borrowed thing hurts use (grey 8 px text, actions only on hover, hijacked scrolling), keep its intention, change the means, and tell the user: quiet text becomes smaller or lighter in weight at full contrast.

## 5. Then

Continue with the purpose and the card in [direction.md](direction.md). The reference fills lines of the card, the purpose is still this product's own.

**When exactness was asked:** render at the reference's width and scale, lay both pictures over each other or make a pixel difference, compare the computed styles of the key parts, fix, repeat, and list what still differs. **Otherwise** check your three to five principles instead of pixels: is each one visible in the result?
