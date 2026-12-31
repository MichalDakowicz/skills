# Beauty and craft: decisions an agent can execute

Marks: a URL or [n] points to Sources. `(capture)` = seen in `_captures/`. `(computed)` = I ran the numbers. `(inference)` = my judgement. `(from memory)` = known, page not opened.

## Top findings

1. **First impressions are set by complexity and typicality together, and very fast.** Both moved beauty ratings at 17 ms; the best cell was low complexity plus high prototypicality. Pages of low prototypicality were rated unattractive whether simple or busy [1]. So: keep the page's skeleton recognisable and put the originality in the skin and one set piece.
2. **"Most advanced yet acceptable" is a budget.** Typicality and novelty both drive preference and work against each other [3][4]. Pick one or two dimensions to break (type, colour, imagery, composition, motion) and keep navigation and control conventions (inference).
3. **Beauty is not only simplicity.** The validated VisAWI facets are Simplicity, Diversity, Colorfulness and Craftsmanship [5]. A page that is only clean scores on one of four; an agent should check all four, not strip things out.
4. **Craftsmanship is measurable detail.** Concentric radii, one light source, layered hue-tinted shadows, tabular numbers, balanced headings, optical padding [6][7][8].
5. **Display type on strong sites is set far tighter than defaults.** Hero tracking -0.045 to -0.06em and line-height 0.86 to 1.0 on t3.codes, Vercel and Arc (capture). Browser defaults (0, about 1.2) read as unfinished.
6. **The most characterful pages get there with one loud face plus one quiet one, or one colour used at full area.** Wise: heavy caps display, green on whole sections, green-tinted text and tinted alpha fills instead of grey (capture).
7. **The hero image that works is an artefact of the subject, not an illustration of an idea.** Real product UI, a live calculator (Wise), user signatures (Arc's farewell), a wall of posters (Netflix), a photo with UI laid over it (Revolut) (capture).
8. **In OKLCH you can fix lightness per role and rotate hue freely.** With the L values below, contrast stays in a known band at every hue (computed). White text on an accent fill needs L ≤ 0.52; at L 0.58 it fails on some hues.
9. **Agents draw bad figures because they type coordinates without seeing them.** Build from a grid and primitives, or from data and maths, and render and look [9][10]. No freehand people, animals or hands.
10. **Attractive screens hide usability faults, but only small ones** [11]. Beauty buys tolerance; it never excuses a broken task, and a screenshot review must not replace using the thing.

## 1. Evidence on visual appeal

| Finding | What the agent does with it | Limit |
|---|---|---|
| Fluency: the easier a stimulus is processed, the more positive the response. Figure-ground contrast, symmetry, less information, repetition and prototypicality raise fluency [2] | Strong figure-ground on the one thing that matters; repeat a motif so later screens feel "already known" | Experts tolerate and want more complexity than novices [2]. Meaningfulness predicted preference better than complexity in one study cited there |
| Appeal judged at 50 ms is stable (Lindgaard 2006; [12], summarised in [1]) | The first viewport, with no reading, must already say what kind of thing this is | Passive screenshot viewing, not use [1] |
| Low complexity + high prototypicality wins; complexity related linearly and negatively to beauty, not as Berlyne's inverted U [1] | Few large regions above the fold. Richness goes inside regions (texture, type detail, product UI), not into more regions (inference) | Authors suggest websites already sit on the far side of the U; one site category tested |
| MAYA: novelty is liked while it does not damage typicality [3][4] | Novelty budget, below | Later work disputes the suppression effect, per search summaries of [3] |
| Aesthetic-usability effect: pretty is perceived as easier; large problems break it, and pretty photos become annoying on the second visit [11] | Judge daily-use screens on the fifth visit, not the first | |
| VisAWI: simplicity (unity, clarity, order, balance), diversity (richness, dynamics, novelty), colorfulness (selection, placement, combination), craftsmanship (skilful coherent integration) [5] | Four-question self review | Validated on websites, German sample |

**Four-question review** (from [5]): Can I name the layout's one organising idea? Is there something on the second and third viewport I did not see on the first? Would I recognise the site from a 40px crop showing only colour? Is any radius, gap, shadow or baseline different for no reason?

**Novelty budget** (inference, from [1][3]):
- Marketing page, portfolio, event: break two of type, colour, imagery, composition, motion. Hard.
- Daily-use app: break one, usually colour or type. Layout and controls stay conventional.
- Never break: where navigation is, what a link or button looks like, form behaviour, scroll direction.

## 2. Composition and layout

A centred headline over three equal cards is prototypical and cheap. Replace the parts that carry no information and keep the reading order.

**Start from the content's shape** (inference). Ask what the page's main object is, then take its natural form: a schedule is a timetable, a price is a receipt or a calculator, a catalogue is a wall, a process is a track, a comparison is two columns facing each other.

**Grid.** Use 12 columns and make unequal splits: 7/5, 8/4, 5/7. Let one element break the grid per viewport. A named full-bleed column makes this cheap [13]:

```css
.page{display:grid;grid-template-columns:1fr min(42rem,100% - 2rem) 1fr}
.page>*{grid-column:2}
.page>.bleed{grid-column:1/-1}
.page>.wide{grid-column:1/-1;width:min(76rem,100% - 2rem);justify-self:center}
```

**Moves, with when to use them** (inference unless marked):

| Move | How | Use when | Not when |
|---|---|---|---|
| Asymmetric hero | Headline left on 6 to 7 columns, artefact bleeding off the right edge | There is something real to show | The message is the whole product |
| Cropping | Product window or giant word cut by the viewport or section edge | It implies "more beyond"; t3.codes and Linear crop their UI (capture) | The cut hides a control or a key word |
| Overlap | Element crosses a section boundary with negative margin; give it the shadow that explains it | Joining two ideas | Text would sit on busy content |
| Collage with tilt | 3 to 7 objects, rotation between -8° and 8°, varied size, one dominant (t3.codes, capture) | Many integrations, many artefacts | Data or comparison, which needs alignment |
| Scale jump | Largest text at least 4x the body; skip the middle sizes. t3.codes runs 17px body against 68 to 178px display (capture) | Marketing, editorial | Dense tools, where 1.2 ratio steps are right |
| Poster section | One sentence, one colour, nothing else | Once per page, at the turn of the story | |
| Two-tone paragraph | Key clause in full ink, the rest in muted, same size (Linear, capture) | Feature blurbs, instead of title plus description | |
| Sticky side | Heading stays, evidence scrolls | 3+ pieces of evidence for one claim | Phone width: stack |

**Rhythm between sections.** Write the page as a sequence before building: for each section note ground (light, dark, colour), density (airy, dense) and alignment (left, centre, split). Two neighbours must differ in at least one, and no property should repeat three times running. Editorial pacing: loud, explain, dense proof, breathe, loud (inference).

**Spacing.** Section padding `clamp(4rem, 10vw, 10rem)`; space inside a group at most half the space between groups. Unequal section padding is fine when it marks importance (inference).

**Squint test.** Blur the screenshot 8px. You should see one dominant blob, a second, then texture. Three or four equal blobs means no hierarchy (inference).

**Mobile is a recomposition.** Keep the scale jump and the crop; drop the overlap and tilt; turn equal cards into a list or a snap-scroll row (inference).

## 3. Typography

### Choose for the subject
1. Write three adjectives that belong to the subject, not to software ("stamped, municipal, punctual").
2. Name the printed thing that subject already uses (ticket, seed packet, score sheet, lab label).
3. Pick the classification that thing uses, then a face. Then set the product's real words in it and compare two or three; never choose from the name (inference).

### Free faces (axes checked in Google Fonts metadata [14])

Google Fonts, open licence, self-host through Fontsource (from memory). Every face in this table has latin-ext, so Polish works.

| Voice | Faces | Axes worth using |
|---|---|---|
| Warm, old-style, odd | Fraunces | opsz 9-144, wght, SOFT 0-100, WONK |
| Editorial, news | Newsreader, Source Serif 4, Literata | opsz |
| Fashion, gallery | Instrument Serif (one weight, display only), Bodoni Moda, Libre Caslon Display, Gloock | Bodoni opsz |
| Elastic, any width | Playfair (opsz 5-1200, wdth), Roboto Flex (13 axes), Archivo (wdth 62-125) | wdth, opsz |
| Poster, condensed | Big Shoulders, Sofia Sans Extra Condensed, Anybody (wdth 50-150), Six Caps | wdth |
| Contemporary with quirks | Bricolage Grotesque (opsz, wdth 75-100), Schibsted Grotesk, Familjen Grotesk, Mona Sans | |
| Loud, geometric-wide | Unbounded, Syne, Climate Crisis | |
| Friendly, round | Fredoka, Nunito, Gabarito | |
| Handmade | Caveat, Shantell Sans (BNCE, INFM) | |
| Machine, pixel | Martian Mono (wdth), Tiny5, Silkscreen, Pixelify Sans | |
| Quiet workhorse | Instrument Sans, Figtree, Hanken Grotesk, Onest, Public Sans, Inter (opsz 14-32), Geist | |
| Legibility first | Atkinson Hyperlegible Next, Lexend | |

Fontshare (fontshare.com) is a second free source with less-used faces (Clash Display, Satoshi, General Sans, Cabinet Grotesk: from memory); I could not open its licence text, so read it before shipping.

### Pairing
- One family with a wide axis range often beats two: contrast by opsz, wdth and weight (inference; [15] also advises one family or two clearly distinct).
- Two faces: maximum contrast in voice, similar x-height. Display carries character, text stays plain. Two similar sans faces look like a mistake (from memory).
- A third face only as a functional mono for data or code.

### Numbers for display type

| Size | line-height | letter-spacing |
|---|---|---|
| 14-18px body | 1.45-1.6 | 0 (small caps text: +0.05 to 0.12em [16]) |
| 24-32px | 1.15-1.25 | -0.01em |
| 40-64px | 1.0-1.1 | -0.02 to -0.04em |
| 72px+ | 0.86-1.0 | -0.04 to -0.06em |

Measured hero values (capture): Vercel 64px/1.0/-0.06; t3.codes 104px/1.0/-0.045 and 178px/0.86/-0.06; Arc 66px/1.09/-0.057; Revolut 88px/1.0/-0.024; Linear 44px/1.0/-0.01. Wide or serif faces need less negative tracking; condensed caps want zero or positive (inference). With Polish capitals (Ś, Ż) keep line-height ≥ 0.95 and check for collisions (inference).

Body: 15-25px on the web, line spacing 120-145%, 45-90 characters per line [16].

```css
h1{font-size:clamp(2.75rem,1.2rem + 7vw,8rem);line-height:.95;letter-spacing:-.04em;
   text-wrap:balance;font-optical-sizing:auto}
p{max-width:65ch;text-wrap:pretty}
.num{font-variant-numeric:tabular-nums}
```

`clamp()` with vw can cap a user's text zoom; test at 200% zoom [17].

### Numerals and optical details
- Tabular figures for anything that updates or lines up in a column; proportional in prose. Inter changes some glyph shapes with `tnum` [7].
- Inter has `zero` (slashed), `ss01` (alternate digits), `cv11` (single-storey a) and an opsz axis [18]. Turning on a face's alternates is a free way to stop looking default.
- Big numbers are imagery: a price or count at 120px+ with a small unit (inference).
- `text-box: trim-both cap alphabetic` removes half-leading so padding looks equal; Chrome/Edge 133, Safari 18.2 [19]. Progressive enhancement.
- `hanging-punctuation: first last` for pull quotes, limited support, use `@supports` [20].
- Use real quotes and dashes of the page's language (Polish: „ ”) (from memory).

## 4. Colour

### Why OKLCH
L is perceived lightness and stays consistent across hues, unlike HSL; chroma and hue can change without wrecking contrast; it reaches P3 [21].

### Palette from a subject
1. **Collect physical colours** of the subject: its materials, its paper, its light, its uniform. A bakery: crust, flour, the blue of an enamel sign.
2. **Pick one hue as the owner** and state the area it takes. Conviction means a ground, a whole section or a huge type block, not 2px of link colour. Decide: *flood* (brand page: 30%+ of some viewports) or *signal* (daily tool: under 10%, only actions and state) (inference).
3. **Fix lightness by role, then choose hue and chroma.**

| Role | oklch (light theme) | Worst contrast on paper, any hue (computed) |
|---|---|---|
| paper | L .975, C .008 | |
| ink | L .22, C .03 | 16:1 |
| muted text | L .48, C .025 | 6.0:1 (L .55 falls to 4.47 and fails) |
| accent as text | L .50, C .15 | 4.75:1 |
| accent fill under white text | L .52, C .17 | 4.54:1 (L .58 falls to 3.59) |
| bright fill under dark ink | L .80, C .14 | 8.4:1 |
| control border | L .62, C .02 | 3.36:1 |

Dark theme: bg L .17 C .015, surface L .25, text L .93, muted L .72 gives at least 6.4:1 (computed). High chroma at some hues falls outside sRGB and was clipped in this check; verify final values.

4. **Tint every neutral toward the owner hue** (C .005 to .03), including borders, shadows and text [6]. Or make neutrals as alpha of the ink, as Wise does with `rgba(22,51,0,.08)` (capture).
5. **Add at most one counter-hue** for contrast moments, plus semantic colours, which are a separate set.

```css
:root{--h:145;
 --paper:oklch(.975 .008 var(--h));
 --ink:oklch(.22 .03 var(--h));
 --muted:oklch(.48 .025 var(--h));
 --line:oklch(.22 .03 var(--h) / .12);
 --accent:oklch(.52 .17 var(--h));
 --accent-hover:oklch(from var(--accent) calc(l - .06) c h);
 color-scheme:light}
```

A yellow or lime owner cannot be a dark fill: at L .52 it turns olive. Use it bright with dark ink (L .80 to .92) (inference).

**Choosing the hue** when the subject gives none: list what the obvious competitors use and pick a hue away from them that the subject can still justify (inference). Known agent defaults to choose consciously, not by reflex: cream + serif + terracotta; near-black + one acid accent [15].

**Scales.** Define fixed steps up front (greys 8-10, primary 5-10); do not derive shades ad hoc [22].

**Procedural palettes** for generative art: `a + b*cos(2π(c*t + d))` with a=b=.5 and d=(0,.33,.67) or (.30,.20,.20) [23].

### Dark mode
- Not an inversion. Raise surfaces by lightness, since shadows barely show on dark. Material: base #121212, higher layers get stronger white overlay, accents lighter and less saturated because saturated colour vibrates, text at 87/60/38% white [24].
- A tinted dark (C .015) is warmer than #121212; pure black is right for video and OLED-first media (inference; t3.codes uses #000 and #111, capture).
- Set `color-scheme: dark` and a matching `theme-color` [6].

### Contrast
- Legal floor, WCAG 2.2: 4.5:1 text, 3:1 large text (about 24px, or 18.5px bold); no rounding; logotypes exempt [25]. UI boundaries and icons 3:1 (1.4.11, from memory).
- APCA as a second lens: Lc 90 preferred body, 75 minimum body at 18px, 60 other content text, 45 headlines, 30 floor for any text, 15 floor for visible non-text. It is a WCAG 3 candidate, not a standard [26]. Vercel prefers it [6].
- Rule: pass WCAG 2, and use APCA to catch dark-mode text that passes WCAG and still looks faint (inference).

## 5. Depth, light, texture, shape

**Pick one depth model per product** (inference): flat with hairlines (editorial, tools); layered soft shadows (consumer apps); hard offset shadow with solid borders (playful, print); light and glass (media). Mixing models reads as a kit.

**Shadows** [8]: one light source for the whole page; same x:y offset ratio everywhere (article uses y = 2x); more elevation means larger offset and blur, lower opacity; layer several; tint with the background's hue. Do not animate layered shadows.

```css
--sh:oklch(.35 .06 var(--h));
--e1:0 0 0 1px oklch(from var(--sh) l c h / .07),0 1px 2px oklch(from var(--sh) l c h / .10);
--e2:var(--e1),1px 3px 6px oklch(from var(--sh) l c h / .10),
     3px 8px 20px -4px oklch(from var(--sh) l c h / .12);
```

A 1px ring inside the shadow gives a crisp edge on any background; Linear and Airbnb both do this (capture), and see [7]. Semi-transparent borders plus shadows improve edges [6].

**Radius system.** Choose a personality: 0-2px (print, precision), 6-12px (tool), 16-32px (consumer), pill (actions). Pill buttons with 6-20px containers appear on Linear, Vercel, Revolut (capture). Nested: outer = inner + padding; child never larger than parent [6][7]. When padding exceeds about 24px, treat the surfaces as separate and choose each radius freely (inference). `corner-shape: squircle | bevel | scoop | notch` gives a signature corner; limited support, so it degrades to round [27]. `bevel` = ticket, `scoop` = coupon.

```css
.card{--r:12px;--p:8px;border-radius:calc(var(--r) + var(--p));padding:var(--p)}
.card>*{border-radius:var(--r)}
```

**Image edge:** `outline:1px solid rgb(0 0 0/.1);outline-offset:-1px` (white in dark) [7].

**Texture.** Flat colour at large area often looks synthetic; grain fixes that. SVG `feTurbulence type="fractalNoise" baseFrequency=".65" numOctaves="3"` under a gradient [28]. Paper: baseFrequency .04, 5 octaves, lit with `feDiffuseLighting` surfaceScale 2 [29]. Cost: filters are slow on large or animated areas; prefer one static tiled layer at 3 to 8% opacity with `pointer-events:none` (inference). Texture must come from the subject (paper, film, concrete, screen); otherwise leave it out.

```css
.grain::after{content:"";position:absolute;inset:0;pointer-events:none;opacity:.07;
 background:url("data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' width='200' height='200'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='.8' numOctaves='2' stitchTiles='stitch'/></filter><rect width='100%' height='100%' filter='url(%23n)'/></svg>")}
```

## 6. Imagery made by code

**Ladder, best first** (inference):
1. **The product itself**, built in real HTML with believable data, cropped and large. Add one live interaction (Wise's calculator, capture).
2. **Type as image:** one word at 30vw, clipped, masked or layered behind an object.
3. **The subject's artefacts** rebuilt in CSS: ticket, receipt, label, map, timetable, stamp, waveform. Rectangles and type are what agents draw well.
4. **Data-driven or rule-driven patterns:** contour lines, halftone, truchet tiles, rings, a chart of real numbers. Seeded random, so it is the same each load.
5. **Canvas or shader** fields (noise gradient, flow field) when the subject is flow, sound, weather or light. Pause off-screen, honour reduced motion, ship a static fallback.
6. **Flat geometric illustration** from primitives on a grid.
7. **Real photos** if the user has them or a source with known licence. Never fake a photo with SVG.

**Why SVG figures go wrong:** a model typing coordinates has no grid, so spacing drifts and connectors miss; draw order causes wrong overlaps [9][10]. Rules:
- viewBox 0 0 240 240 (or 24 multiples), every coordinate on an 8-unit grid.
- Only rect, circle, line, and arcs; Béziers only when symmetric.
- 3 to 5 fills from the palette, one stroke width, one light direction.
- Isometric or front-on only, no freehand perspective.
- Compute repeated things in a loop (`<use>`, JS), do not hand-type them [30].
- Render, screenshot, look. If it needs a caption to be recognised, delete it.
- No people, faces, hands or animals unless abstracted to geometry on purpose (a mascot made of two circles and a path is fine).
- Hand-drawn feel: `feTurbulence` + `feDisplacementMap scale≈6` on simple paths [29].

```js
// contour field: seeded, deterministic, looks authored
for (let i = 0; i < 24; i++) {
  const pts = Array.from({length: 73}, (_, k) => {
    const a = k / 72 * 2 * Math.PI;
    const r = 20 + i*14 + 9*Math.sin(3*a + i*.35) + 5*Math.sin(7*a - i*.2);
    return `${(400 + r*Math.cos(a)).toFixed(1)},${(300 + r*Math.sin(a)).toFixed(1)}`;
  });
  svg.insertAdjacentHTML('beforeend',
    `<polygon points="${pts}" fill="none" stroke="currentColor" stroke-width="1" opacity="${1 - i/28}"/>`);
}
```

## 7. Icons and wordmarks

- One icon set, one stroke width, one corner style. Lucide, Phosphor (has weights), Tabler, Material Symbols (variable axes) (from memory). Match stroke to text weight: 1.5px beside 400, 2px beside 600 (inference).
- Icons label actions and objects in apps. As decoration above feature text they add nothing; use a real crop of the feature instead (inference).
- Wordmark recipe (inference): set the name in the display face; tune tracking (-0.02 to -0.05em); change exactly one thing from the subject (a ligature, a swapped dot, a cut terminal, a tilted letter, a unit mark); test at 20px and in one colour. Set it as live text or outlined SVG. A generic rounded square with a letter is the fallback, not the goal.
- The symbol must survive at 16px: one shape, two colours at most.

## 8. Small details checklist

```css
::selection{background:var(--accent);color:#fff}
:focus-visible{outline:2px solid var(--accent);outline-offset:3px}
html{scrollbar-color:var(--muted) var(--paper);-webkit-tap-highlight-color:transparent;
     -webkit-font-smoothing:antialiased;accent-color:var(--accent);caret-color:var(--accent)}
:target{scroll-margin-top:5rem}
```

- Focus ring visible on every focusable element, not hidden under sticky bars; `:focus-within` on grouped controls [6].
- `text-wrap: balance` on headings, `pretty` on paragraphs [7].
- Optical alignment: nudge ±1px when the eye disagrees [6]; slightly less padding on a button's icon side; fix icon imbalance inside the SVG [7].
- Scrollbars: style colour only, keep them usable; test with always-on scrollbars [6].
- Favicons: `favicon.ico` 32x32 (`sizes="32x32"`), `icon.svg` with a `prefers-color-scheme` style, 180px apple-touch-icon, manifest with 192, 512 and maskable 512 (safe circle 409px) [31].
- `theme-color` matches page ground; Open Graph image uses the same type and colour [6].
- Entry motion: split into title, text, actions and stagger; make exits quieter than entries; use interruptible transitions for interactions [7].
- Also design: 404, empty state, loading, print of receipts, selection of an image (inference). These are cheap places for personality.

## 9. From a one-line idea to a unique concept

Applies when there is no reference. With references, run steps 1-2 anyway, then use references for *mechanics* (grid, pacing, type contrast) and the subject for *material* (inference). [15] also asks that choices come from the subject's world and that any part that could sit on any similar page be revised.

1. **Restate** who uses it, where, in what mood, and the one job. "Allotment garden swap app: retired gardeners, outdoors, on a phone, give away surplus."
2. **Mine the world**, at least five each:
   - materials (soil, twine, terracotta, galvanised tin)
   - artefacts (seed packet, plant label, plot map, shed noticeboard)
   - rituals (morning watering, harvest glut, Saturday swap)
   - words insiders use (glut, cutting, plot 14, bolted)
   - colours and light (allotment at 7am)
   - motions (tying, stamping, unrolling)
3. **Make three directions that differ in kind**, not in colour. Force the spread: A from an **artefact** (seed-packet catalogue), B from a **place** (the plot map is the navigation), C from a **behaviour or emotion** (the glut: abundance, items piling up).
4. **Write each as a card:** name; one sentence; owner colour in OKLCH and its area; display + text face; layout idea as ASCII; signature element; one motion; what it risks.
5. **Choose by five questions:** Could a competitor in another field use it unchanged (if yes, drop)? Does the signature element help the job? Does it survive the dullest screen (settings, table)? Can code really make its imagery? Is it readable for this audience in their place (sunlight, age)?
6. **Commit:** one signature element, spent loudly; the rest quiet but crafted. Carry one trace of the concept into small things (button label, empty state, favicon, selection colour).
7. **Do not over-costume.** The metaphor styles the surface and naming; it never renames navigation beyond recognition or imitates paper controls (inference, from MAYA).

With a user available, show the three cards or three quick heroes and let them pick. Without one, choose and say why in two lines.

If the first idea is the category cliché (gardening = green + leaf), keep it as the control and require the other two to beat it (inference).

## Decision rules for the skills

- `[both]` If choosing where to be original, break type, colour or imagery before structure; keep nav and controls conventional.
- `[ui]` If there is no reference, produce three directions of different kinds (artefact, place, behaviour) before any CSS.
- `[ui]` If any section could appear on a competitor in another field unchanged, rebuild it from a subject artefact.
- `[both]` If text is 40px+, set line-height ≤ 1.1 and negative tracking by the table; then look for collisions in the page's language.
- `[ui]` If the page looks flat, first raise the scale jump and give the owner colour area; add effects last.
- `[functional]` If the screen is used daily, accent is signal only (<10%), type steps are small, and character lives in wordmark, empty states, copy, motion feedback and one owned colour.
- `[both]` If defining neutrals, tint them to the owner hue.
- `[both]` If white text sits on an accent, L ≤ .52; if the hue is yellow or lime, use bright fill with dark ink.
- `[both]` If nesting rounded boxes with small padding, outer = inner + padding.
- `[both]` If adding a shadow, use the page's single light direction and elevation tokens; in dark mode use lighter surfaces instead.
- `[ui]` If two neighbouring sections share ground, density and alignment, change one.
- `[both]` If imagery is needed, take the highest rung of the ladder that fits; never draw a figure you would need to label.
- `[both]` If numbers update or align, tabular figures.
- `[both]` After building, run squint test, the four VisAWI questions, 390px screenshot and keyboard tab-through.
- `[functional]` Judge a flourish on the fifth use: if it delays or repeats annoyingly, move it to a rare moment.
- `[both]` If removing something because it is "too much", name what it cost first; if it costs nothing but character, keep it (inference, from the user's stated taste).

## Disagreements and open questions

- **Complexity curve.** Berlyne predicts an inverted U; Tuch found linear "simpler is prettier" for websites [1]; VisAWI says diversity counters boredom [5]. Reconciliation (inference): limit the number of regions and competing focal points, add richness within them.
- **Prototypicality vs "stand out".** The evidence favours typical pages at first glance [1]; distinctiveness pays in memory and brand, which these studies did not measure (inference). Experts and design-literate audiences want more complexity [2].
- **MAYA's suppression effect** is contested in later work (search summaries of [3][4]; I did not open the 2003 abstract).
- **Body text size:** APCA prefers much higher contrast than WCAG requires, while dark-mode practice deliberately lowers text below pure white [24][26].
- **One family or two:** [15] allows either; editorial practice favours two (from memory).
- **Borders vs shadows:** [7] replaces borders with shadows; [6] combines them; flat editorial styles use borders only. Depends on the depth model.
- **Anthropic's `frontend-design`** [15] lists default looks to avoid and asks to remove one element at the end. The user's earlier ban-list skill made results worse, so phrase these as "choose on purpose", and let the final pass add as well as remove.
- Open: no evidence found that grain, overlap or asymmetry raise appeal ratings. Those rules are craft judgement and should be tested with before/after screenshots.

## Sources

1. https://research.google.com/pubs/archive/38315.pdf : Tuch et al. 2012, full text; complexity x prototypicality at 17-50 ms.
2. https://pages.ucsd.edu/~pwinkiel/reber-schwarz-winkielman-beauty-PSPR-2004.pdf : Reber et al., processing fluency theory and objective features.
3. https://research.vu.nl/en/publications/most-advanced-yet-acceptable-typicality-and-novelty-as-joint-pred/ : Hekkert et al. 2003 (seen via search summary only).
4. https://ixdf.org/literature/topics/maya-principle : MAYA definition and practical guidance.
5. https://www.uni-muenster.de/OWMS/uploads/drafts_thielsch/pdf/moshagen_2010.pdf : VisAWI facets and definitions.
6. https://vercel.com/design/guidelines : shadows, borders, radii, tinting, focus, numerals, theme-color.
7. https://jakub.kr/writing/details-that-make-interfaces-feel-better : wrapping, concentric radius, shadow code, image outline, optical padding.
8. https://www.joshwcomeau.com/css/designing-shadows/ : single light source, layering, tinted shadows.
9. https://pub.towardsai.net/stop-fixing-your-ai-svgs-715df70ccca0 : no grid, drift (search summary only).
10. https://arxiv.org/html/2412.11102 : LLMs do not model SVG draw order (search summary only).
11. https://www.nngroup.com/articles/aesthetic-usability-effect/ : effect and its limits.
12. https://www.nature.com/articles/news060109-13 : news on Lindgaard's 50 ms (paywalled; headline and lede only).
13. https://www.joshwcomeau.com/css/full-bleed/ : full-bleed grid.
14. https://fonts.google.com/metadata/fonts : categories, axes, latin-ext for every listed Google face.
15. https://raw.githubusercontent.com/anthropics/skills/main/skills/frontend-design/SKILL.md : competitor's process and defaults list.
16. https://practicaltypography.com/summary-of-key-rules.html : size, leading, measure, caps tracking.
17. https://utopia.fyi/blog/clamp/ : fluid type formula and zoom caveat.
18. https://rsms.me/inter/ : opsz and OpenType features.
19. https://developer.chrome.com/blog/css-text-box-trim : text-box trim and support.
20. https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/hanging-punctuation : limited support.
21. https://evilmartians.com/chronicles/oklch-in-css-why-quit-rgb-hsl : why OKLCH, relative colour.
22. https://www.refactoringui.com/previews/building-your-color-palette : shade counts, predefined scales.
23. https://iquilezles.org/articles/palettes/ : cosine palettes.
24. https://codelabs.developers.google.com/codelabs/design-material-darktheme : dark theme values.
25. https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html : WCAG thresholds.
26. https://git.apcacontrast.com/documentation/APCAeasyIntro : APCA Lc levels and status.
27. https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/corner-shape : corner shapes, limited support.
28. https://css-tricks.com/grainy-gradients/ : SVG noise grain.
29. https://tympanus.net/codrops/2019/02/19/svg-filter-effects-creating-texture-with-feturbulence/ : paper and hand-drawn filters.
30. https://svg-tutorial.com/ : drawing with code, reuse and loops.
31. https://evilmartians.com/chronicles/how-to-favicon-in-2021-six-files-that-fit-most-needs : favicon set.

Captures used: `_captures/{t3codes,linear,vercel,wise,revolut,arc,duolingo,airbnb,notion,netflix}` (1440 light screenshots and JSON type, colour, radius, shadow data).
