# What Makes UI Beautiful, Distinctive, and Memorable — vs. AI Slop

## Top findings

1. **AI slop now has two generations, and ban-lists cause the second one.** First-order slop is `Inter` + purple/indigo gradients + uniform rounded cards; when skills ban those, models shift to a second local minimum—warm cream (`#F4F1EA`), terracotta (`#D97757`), italic serif headlines, `01 / 02 / 03` labels, and `A · B · C` middle-dot chrome (Claude), or thick black borders with hard offset shadows and sticker badges (GPT) ([Anthropic `frontend-design` SKILL.md](https://raw.githubusercontent.com/anthropics/skills/main/skills/frontend-design/SKILL.md), [Impeccable Slop](https://impeccable.style/slop)).
2. **Banning `Inter` misses the real failure mode.** Three of ten benchmark captures—Linear (`Inter Variable`), Wise (`Inter` body), and Revolut (`Inter` legal)—ship `Inter` in production without reading as AI slop because their personality comes from display typography, palette polarity, composition, and imagery (`_captures/linear`, `_captures/wise`, `_captures/revolut`).
3. **Visual complexity is judged in 17 ms; familiarity (prototypicality) catches up by 50 ms.** Low visual complexity and recognizable structural patterns drive split-second aesthetic approval via processing fluency ([Tuch et al. 2012](https://research.google/pubs/the-role-of-visual-complexity-and-prototypicality-regarding-first-impression-of-websites-working-towards-understanding-aesthetic-judgments/), [Reber et al. 2004](https://en.wikipedia.org/wiki/Processing_fluency_theory_of_aesthetic_pleasure)). Novelty succeeds only inside a familiar structural frame—Raymond Loewy's MAYA principle ([IxDF](https://ixdf.org/literature/article/design-for-the-future-but-balance-it-with-your-users-present)).
4. **Spend boldness in one place, not everywhere.** Von Restorff isolation fails when every card, badge, and headline competes for attention ([Laws of UX](https://lawsofux.com/von-restorff-effect/), [Anthropic SKILL.md](https://raw.githubusercontent.com/anthropics/skills/main/skills/frontend-design/SKILL.md)). In `_captures/airbnb`, brand coral appears on literally one action button in the viewport; in `_captures/vercel`, a lone black triangle carries the entire hero.
5. **OKLCH eliminates muddy dark modes and contrast guesswork.** Unlike HSL—where yellow and blue at `50%` lightness have wildly different perceived brightness—and LCH—which shifts blue (`270°–330°`) toward purple—OKLCH keeps lightness perceptually constant, unlocks `+30%` Display P3 gamut, and lets CSS derive accessible hover/semantic tokens mathematically ([Evil Martians](https://evilmartians.com/chronicles/oklch-in-css-why-quit-rgb-hsl)).
6. **Three inputs can generate a complete, accessible theme.** Linear replaced 98 hardcoded theme variables with three perceptual-space inputs—base color, accent color, and contrast—cutting chroma in neutral surfaces so the UI stays timeless ([Linear Redesign](https://linear.app/now/how-we-redesigned-the-linear-ui)).
7. **Five hex codes cannot build a real interface.** Color-wheel harmonies (`split complementary`, `triadic`) are nearly useless in UI; real products need 8–10 neutral greys (often tinted subtly toward the brand hue, as in Notion's `oklch(0.98 0.002 67)` paper) plus 5–10 lightness/saturation variations per primary and semantic hue ([Refactoring UI](https://www.refactoringui.com/previews/building-your-color-palette), [Erik Kennedy](https://www.learnui.design/blog/color-in-ui-design-a-practical-framework.html)).
8. **Shadows must obey a single global light source and carry hue, or disappear completely.** Flat single-layer `rgba(0,0,0,0.1)` shadows look like blurry grey dirt; high-craft light UIs stack 4–5 progressive layers tinted ~60% toward the background hue ([Josh Comeau](https://www.joshwcomeau.com/css/designing-shadows/), `_captures/notion`), while crisp technical UIs use zero shadows and `1px` borders or top rim-lights (`_captures/vercel`, `_captures/linear`).
9. **Never animate high-frequency interactions.** Motion should make low-frequency transitions (modals, page-load stagger, drawers) feel physical via `<300ms` `ease-out` or interruptible springs on `transform`/`opacity` only, while command menus, context menus, and keyboard navigation should appear instantly ([Rauno Freiberg](https://rauno.me/craft/interaction-design), [Emil Kowalski](https://emilkowal.ski/ui/great-animations)).
10. **Originality without references comes from extracting a subject's physical world, not picking a style label.** Deriving materials, typography, dominant/accent polarity, and the hero's primary artifact from the product's domain breaks distributional convergence far more reliably than negative prompts ([Anthropic Blog](https://claude.com/resources/articles/improving-frontend-design-through-skills), [Anthropic SKILL.md](https://raw.githubusercontent.com/anthropics/skills/main/skills/frontend-design/SKILL.md)).

---

## 1. Psychology of visual appeal

- **17 ms to 50 ms first impressions:** Lindgaard et al. (2006, *Behaviour & Information Technology*, 25(2):115–126) (from memory, confirmed via search index) showed users form stable aesthetic judgments of websites in 50 ms. Tuch et al. (2012) tested 119 real websites at 17 ms, 33 ms, 50 ms, 500 ms, and 1000 ms and proved that **visual complexity (VC)** impacts appeal as early as **17 ms**, while **prototypicality (PT)** (match to mental schemas for that site category) catches up by **50 ms**. Lowest VC + highest PT scored highest overall ([Tuch et al. 2012](https://research.google/pubs/the-role-of-visual-complexity-and-prototypicality-regarding-first-impression-of-websites-working-towards-understanding-aesthetic-judgments/)).
- **Processing fluency:** Reber, Schwarz & Winkielman (2004, *PSPR*) demonstrated that aesthetic pleasure tracks how effortlessly the brain parses a stimulus—driven by figure-ground contrast, grouping, symmetry/order, and familiarity ([Wikipedia summary](https://en.wikipedia.org/wiki/Processing_fluency_theory_of_aesthetic_pleasure)). **When it breaks:** pure fluency produces bland templates. Great UI keeps *structural fluency* high (nav, controls, contrast) while concentrating *novelty* in brand expression (display type, color polarity, focal imagery) `(inference)`.
- **Prototypicality vs. novelty (MAYA):** Raymond Loewy's **Most Advanced, Yet Acceptable** principle—echoing Vygotsky's Zone of Proximal Development—holds that users reject designs departing too far from their current mental model, even when logically superior (e.g., Apple Newton vs. iPod→iPhone progression). Keep navigation, inputs, and layout grammar inside the user's lower ZPD so no manual is needed; spend novelty on surface craft and one signature interaction ([IxDF](https://ixdf.org/literature/article/design-for-the-future-but-balance-it-with-your-users-present)).
- **Aesthetic-usability effect and its cliff:** Kurosu & Kashimura (1995, 252 participants, 26 ATM UIs) found beauty strongly inflates perceived ease of use. Users forgive *minor* friction on attractive products—but NN/g's Arcadis study shows the cliff: full-bleed hero photos delighted a user on visit one ("pretty awesome once…") and infuriated them on task two when information density was too low ([NN/g](https://www.nngroup.com/articles/aesthetic-usability-effect/)). **Implication:** Marketing pages can lean into atmosphere; daily-use apps (`[functional]`) must never trade scannability or density for mood.
- **Von Restorff (isolation) effect:** In a set of similar items, the single visually distinct item captures attention and memory (von Restorff, 1933). Overusing accents cancels isolation and triggers banner blindness; never encode distinction with color alone (use size, shape, or position too) ([Laws of UX](https://lawsofux.com/von-restorff-effect/)).

---

## 2. Composition, asymmetry, scale contrast, tension, and white space

- **Asymmetry over default centered symmetry:** AI templates default to centered stacks (`badge → H1 → subhead → 2 buttons → 3 cards`). Among the 10 live captures, half of the strongest heroes are **asymmetric**: Linear left-aligns headline and CTAs with an opposite-edge feature pill (`_captures/linear/1440-light-00.png`); Vercel splits a 3-zone Swiss composition (left headline/CTAs, center monolithic triangle, right 3-line stack, `_captures/vercel/1440-light-00.png`); T3 Code anchors headline + award laurels left while letting real desktop/mobile UI bleed off the right edge (`_captures/t3codes/1440-light-00.png`). Centered heroes work only when backed by monumental scale contrast (Wise, Notion) or full-bleed visual theater (Netflix, Arc).
- **Scale contrast:** Weak hierarchy (e.g., 24px H1 vs. 16px body) makes pages feel flat and amateur ([Impeccable Slop](https://impeccable.style/slop)). Use **3x+ jumps** between hero display and body on desktop, and pair contrasting weights (`200`/`400` vs. `700`/`800`, not `400` vs. `600`) ([Anthropic Blog](https://claude.com/resources/articles/improving-frontend-design-through-skills)). Because phones cannot hold dramatic desktop scales, interpolate between a tight mobile scale (`1.2x` at `320px`) and a bold desktop scale (`1.333x`–`1.414x` at `1500px`) with CSS `clamp()` ([Utopia](https://utopia.fyi/blog/designing-with-fluid-type-scales/)).
- **Visual tension:** Controlled friction—overlapping a crisp UI window over painterly art (`_captures/notion`), framing a fashion portrait behind a wireframe phone bezel (`_captures/revolut`), or cropping product screens off the viewport edge (`_captures/t3codes`)—signals human art direction. Anchoring every element cleanly on an underlying CSS grid keeps tension architectural rather than chaotic `(inference)`.
- **White space and container discipline:** White space is an active compositional material, not wasted pixels: Duolingo leaves >60% of its hero pure white so one custom illustration and one green CTA dominate (`_captures/duolingo/1440-light-00.png`). **Squint test:** blur a screenshot by ~8px; the primary headline and primary action must remain the two clearest visual masses `(inference)`. Stop wrapping every group in a bordered card—use spacing, alignment, and hairline dividers first; never nest cards inside cards ([Impeccable Slop](https://impeccable.style/slop)).

### Empirical anchor: how 10 real benchmark sites avoid sameness (`_captures/`)

| Site | Hero geometry | Type voice | Palette & accent | Depth model | Focal hero asset |
|---|---|---|---|---|---|
| **Linear** | Left-aligned + opposite pill | `Inter Variable` (`-0.13px` ls) | `#08090A` obsidian + `lch(10.1 0.69 272)` | `1px` white rim + micro shadow | Real dark workspace UI |
| **Vercel** | 3-zone Swiss asymmetric | `GeistSans` | Pure `#FFF` + `#171717` ink (monochrome) | Zero shadows; `1px` crisp borders | Monolithic black triangle |
| **Wise** | Centered monumental + 2-col split | Condensed caps display + `Inter` | `#163300` forest + `#9FE870` lime | Soft elevation on live widget | Live FX calculator + photo |
| **Notion** | Centered type + framed card | `Die Grotesk` (`420`) + `system-ui` (`450/550`) | Warm paper `oklch(0.98 0.002 67)` + `#000` | 4-layer soft progressive shadow | Painterly art framing real UI |
| **Airbnb** | Functional search bar + photo grid | `Airbnb Cereal VF` | `#FFF` neutral + **1** `#FF385C` coral button | 3-layer soft card/pill shadow | Real listing photos + 3D icons |
| **Revolut** | Full-bleed editorial portrait | `Aeonik Pro` + `Inter` legal | Sky-blue photo + `#000`/`#FFF` pills | None (wireframe bezel overlay) | Fashion portrait + live balance |
| **Duolingo** | 2-col split in >60% white space | `duolingo-sans` bold | `#FFF` + `#58CC02` green + `#1CB0F6` blue | Tactile `4px` bottom-lip buttons | Custom playful character group |
| **T3 Code** | Asymmetric 2-col + edge bleed | `-apple-system` heavy display | `#000` + `#111` + `oklch(0.57 0.21 264)` CTA | Inset bezels + deep drop shadow | Cropped desktop + angled phone |
| **Netflix** | Centered over angled scrim | `Netflix Sans` bold | `#000`/`#232323` + `#E50914` red | Glowing red horizon divider | Tilted cinema poster wall |
| **Arc** | Centered farewell + margin art | Editorial serif + `ABC Oracle` | Pure `#000` + `#FFF` + subtle grey | Scalloped torn-paper edge | Handwritten team signatures |

---

## 3. Typography as personality

- **Choosing and pairing:** Mixing fonts is optional, not mandatory; one versatile family with weight, size, and optical-size contrast often beats a clumsy pair. Almost no UI tolerates more than two families (three only if adding monospace for code/data). Reliable pairing methods: (a) combine two faces by the **same type designer** (shared proportions, e.g., Atlas + Lyon), or (b) pair unmistakably distinct roles—expressive display + quiet body—changing fonts only at structural breaks, never mid-paragraph ([Butterick](https://practicaltypography.com/mixing-fonts.html)). Body-text faces must pass Typewolf's four criteria: true italics, low-to-moderate stroke contrast, open apertures/counters, and generous x-height ([Typewolf](https://www.typewolf.com/open-source-web-fonts)).
- **Variable fonts & optical sizing (`opsz`):** Variable `.woff2` files cut payload and unlock micro-weights for light/dark optical compensation—`_captures/notion` uses `font-weight: 420`, `450`, and `550`! Enable `font-optical-sizing: auto` on faces with an `opsz` axis (e.g., `Fraunces`, `Newsreader`, `Roboto Flex`) so large headlines tighten and sharpen automatically while small UI text stays wide and sturdy. Where `opsz` is absent, pair a dedicated Display cut for headings with the text cut for UI, as Linear does with `Inter Display` + `Inter` ([Linear Redesign](https://linear.app/now/how-we-redesigned-the-linear-ui)).
- **Free, non-overused fonts (2026 verified):**
  - *Fontshare (Indian Type Foundry, commercial-free, verified via [Fontshare API](https://api.fontshare.com/v2/fonts?limit=40)):* **Switzer** (20 styles, crisp neo-grotesque), **General Sans** (14 styles, warm humanist UI), **Cabinet Grotesk** (9 styles, punchy display/UI), **Clash Display** & **Clash Grotesk** (7 styles, modern editorial tech), **Boska** (14 styles, dramatic editorial serif), **Sentient** & **Gambetta** (12 styles, readable warm serifs), **Bespoke Sans / Serif / Slab** (matched superfamily, 12 styles each), **Pilcrow Rounded** (friendly consumer).
  - *Google Fonts (verified via [Typewolf 2026](https://www.typewolf.com/open-source-web-fonts) & search):* **Bricolage Grotesque** (expressive variable grotesk), **Instrument Sans** + **Instrument Serif** (narrow crisp pairing—watch overuse of italic serif alone), **Fraunces** (soft variable serif with `opsz`/`SOFT`/`WONK`), **Syne** (avant-garde display), **Newsreader** (editorial variable serif with `opsz`), **Geist** (precision dev UI, used in `_captures/vercel`), **IBM Plex Sans/Serif/Mono** (technical superfamily), **Archivo Narrow** (condensed impact), **Chivo** / **Karla** / **Spectral** / **Alegreya**.
- **Display & readability settings:**
  - Body text: `15–20px` on web (`13–14px` acceptable in dense pro tools like Linear/Notion/T3 Code, never `<12px` for real copy), `line-height: 1.35–1.55` (120–145% for general text; give serifs slightly more leading), measure `45–75ch` (max `80ch`) ([Butterick](https://practicaltypography.com/summary-of-key-rules.html), [Anthropic SKILL.md](https://raw.githubusercontent.com/anthropics/skills/main/skills/frontend-design/SKILL.md)).
  - Display headlines: tighten `line-height` to `0.95–1.15`, apply subtle negative tracking (`-0.02em` to `-0.04em`—never crushed letters), and set `text-wrap: balance` to eliminate single-word orphan stubs ([Impeccable Slop](https://impeccable.style/slop)).
  - All-caps: restrict to short `<1 line` labels only, with `+0.05em` to `+0.12em` extra letter-spacing ([Butterick](https://practicaltypography.com/summary-of-key-rules.html)). Use `font-variant-numeric: tabular-nums` on every table, metric, and currency readout `(inference)`.

### Ready-to-use commercial-free pairings (non-overused)

| Display face | Body / UI face | Optional Mono | Best fit | Typographic note |
|---|---|---|---|---|
| **Bricolage Grotesque** (Google) | **Instrument Sans** (Google) | `JetBrains Mono` | Creative tools, consumer SaaS | Expressive variable display; narrow crisp UI |
| **Clash Display** (Fontshare) | **Switzer** (Fontshare) | `IBM Plex Mono` | Modern fintech, tech hardware | Tight geometric display paired with 20-style Swiss sans |
| **Boska** (Fontshare) | **General Sans** (Fontshare) | — | Hospitality, publishing, luxury | High-contrast editorial serif without Playfair fatigue |
| **Fraunces** (`opsz`, Google) | **Switzer** or **DM Sans** | — | Food, craft, indie commerce | Set `font-optical-sizing: auto`; tune `SOFT`/`WONK` subtly |
| **Cabinet Grotesk** (Fontshare) | **Geist** (Google) | `Geist Mono` | Dev tools, analytics, dashboards | Punchy headlines with precision data-table metrics |
| **Archivo Narrow** (Google) | **IBM Plex Sans** (Google) | `IBM Plex Mono` | Logistics, finance, sports, utilities | Condensed impact headlines (Wise energy) + industrial legibility |

```css
:root {
  --text-body: clamp(0.95rem, 0.9rem + 0.25vw, 1.0625rem);
  --text-hero: clamp(2.25rem, 1.4rem + 3.8vw, 4.75rem);
}
h1 { font-size: var(--text-hero); line-height: 1.02; letter-spacing: -0.03em; font-optical-sizing: auto; text-wrap: balance; }
p  { font-size: var(--text-body); line-height: 1.48; max-width: 65ch; }
.metric, td { font-variant-numeric: tabular-nums; }
```

---

## 4. Colour: OKLCH, subject-derived palettes, proportions, and dark mode

- **Why OKLCH wins:** `oklch(L C H / a)` uses perceived lightness `L` (`0–1`), chroma `C` (`0–0.37`), and hue `H` (`0–360°`: red ~20, yellow ~90, green ~140, blue ~220, purple ~320). Unlike HSL, rotating `H` preserves visual weight and WCAG contrast; unlike CIE LCH, lowering chroma on blue (`270–330°`) never turns it purple. It natively encodes Display P3 (`+30%` more colors than sRGB), and CSS Color 5 relative syntax derives states cleanly: `oklch(from var(--accent) calc(l + 0.08) c h)`. Any background with `L >= 0.87` guarantees high contrast for dark text ([Evil Martians](https://evilmartians.com/chronicles/oklch-in-css-why-quit-rgb-hsl)). Note Stripe's physics constraint: "impossible colors" exist (e.g., vibrant dark yellow cannot exist on screens), so clamp chroma per hue and enforce uniform lightness curves—Stripe guarantees `4.5:1` small-text contrast for any pair `>=5` steps apart and `3:1` large-text/icon contrast at `>=4` steps ([Stripe](https://stripe.com/blog/accessible-color-systems)).
- **Building a full system from the subject:** Ignore color-wheel triad generators. Pick one domain-grounded primary hue (e.g., Wise's currency-note forest green + electric lime; Airbnb's hospitality coral; T3 Code's focused blue `oklch(0.571 0.21 264)`), then build **8–10 subtly tinted neutrals** (chroma `0.002–0.012` at the brand hue—Notion's warm `oklch(0.98 0.002 67)` paper, Linear's cool `lch(10.15 0.69 272)` slate) plus **12 functional steps** per color using Radix's architecture: `1–2` app/subtle backgrounds, `3–5` UI element normal/hover/active fills, `6–8` subtle/interactive/focus borders, `9–10` peak-chroma solid fills & hover, `11–12` secondary/primary text ([Radix Colors](https://www.radix-ui.com/colors/docs/palette-composition/understanding-the-scale), [Refactoring UI](https://www.refactoringui.com/previews/building-your-color-palette)). When tuning variations by eye, follow real-world shadow physics: **darker = lower brightness + higher saturation + hue shifted slightly toward R/G/B luminosity minima**; lighter = opposite ([Erik Kennedy](https://www.learnui.design/blog/color-in-ui-design-a-practical-framework.html)).
- **Dominant vs. accent proportions:** The textbook `60-30-10` interior-design rule breaks down in real software: modern apps are **85–90% neutral surface/type**, **8–12% structural tiers** (sidebars, borders, subtle fills), and **1–5% high-chroma accent** reserved strictly for primary actions, active states, and brand anchors `(inference, evidenced across _captures/airbnb, linear, vercel, notion)`. Reserve saturated color for scarcity—or commit boldly to a color-drenched brand canvas (Wise's `#163300` deep forest blocks) rather than timid medium pastels everywhere.
- **Dark mode without neon slop:** Avoid pure `#000` + `#FFF` halation in reading-heavy apps (Material/CSS-Tricks recommend off-black `#121212` and off-white text, though cinema/developer brands like `_captures/netflix` and `_captures/t3codes` intentionally use `#000` for high-drama framing with `#111`/`#1D1D1F` elevated surfaces). Convey elevation in dark mode by **stepping surface lightness up** (`L = 0.13 → 0.17 → 0.22`) plus crisp `1px` translucent white rim highlights (`rgba(255,255,255,0.08–0.14)`, as in `_captures/linear`), because black drop shadows vanish on dark canvases. Desaturate accents slightly (`C` down 15–25%) so they don't vibrate, dim bright photos (`filter: brightness(0.85) contrast(1.1)`), and use CSS `color-scheme: light dark` + `light-dark()` ([CSS-Tricks](https://css-tricks.com/a-complete-guide-to-dark-mode-on-the-web/)).

```css
/* OKLCH 3-input theme pattern (Evil Martians + Linear + CSS-Tricks) */
:root {
  color-scheme: light dark;
  --brand-h: 152;
  --bg: light-dark(oklch(0.985 0.004 var(--brand-h)), oklch(0.14 0.008 var(--brand-h)));
  --surface: light-dark(oklch(1 0 0), oklch(0.18 0.009 var(--brand-h)));
  --ink: light-dark(oklch(0.19 0.012 var(--brand-h)), oklch(0.93 0.006 var(--brand-h)));
  --accent: light-dark(oklch(0.54 0.17 var(--brand-h)), oklch(0.72 0.14 var(--brand-h)));
  --accent-hover: oklch(from var(--accent) calc(l - 0.06) calc(c + 0.02) h);
}
@media (color-gamut: p3) {
  :root { --accent: light-dark(oklch(0.54 0.21 var(--brand-h)), oklch(0.72 0.17 var(--brand-h))); }
}
```

---

## 5. Texture, depth, illustration, photography, 3D, iconography, and wordmarks

- **Depth & shadows:** Choose one coherent depth model per product:
  1. *Layered tactile shadows* (light mode): align every shadow to one global light source (same `x:y` ratio, e.g. `1:2`), stack 4–5 exponentially stepped layers (`1px, 2px, 4px, 8px, 16px`), and tint shadows to the background's hue at ~60% saturation—pure black looks muddy, full saturation looks like neon glow ([Josh Comeau](https://www.joshwcomeau.com/css/designing-shadows/); see `_captures/notion`'s 4-layer shadow).
  2. *Crisp structural flat* (technical/dense UI): zero drop shadows; rely on `1px` hairline borders and surface lightness contrast (`_captures/vercel`).
  3. *Luminous rim elevation* (dark mode): `inset 0 1px 0 rgba(255,255,255,0.1)` top specular edge + `1px` outer ring (`_captures/linear`, `_captures/arc`).

```css
/* Light tactile layered shadow (Josh Comeau) vs. dark specular rim (Linear) */
.card-tactile {
  --sh: 220deg 45% 45%;
  box-shadow: 0.5px 1px 1px hsl(var(--sh) / 0.08), 1px 2px 2px hsl(var(--sh) / 0.08),
              2px 4px 4px hsl(var(--sh) / 0.08), 4px 8px 8px hsl(var(--sh) / 0.08);
}
.card-dark-rim {
  background: oklch(0.18 0.008 265);
  box-shadow: 0 0 0 1px oklch(1 0 0 / 0.11), inset 0 1px 0 oklch(1 0 0 / 0.08);
}
```
- **Texture & atmosphere:** Replace flat dead backgrounds with subtle domain-fit atmosphere—fine SVG noise/paper grain at 2–4% opacity, quiet radial lighting tied to an element, or scalloped/organic dividers (`_captures/arc`'s torn-paper wave edge)—without adding decorative gridlines or spotlight halos behind every hero ([Impeccable Slop](https://impeccable.style/slop)).
- **Photography, illustration, and 3D:** Never ship crude inline-SVG mascots or wash photos under a 94% colored overlay ([Impeccable Slop](https://impeccable.style/slop)). Use **full-bleed editorial photography** with clean negative space for typography when selling human/lifestyle trust (`_captures/revolut`, `_captures/wise`); use **real product UI** (cropped, layered, interactive) for software tools (`_captures/linear`, `_captures/t3codes`, `_captures/notion`); use **custom cohesive illustration or 3D icons** only when consistent in lighting and geometry (`_captures/duolingo`, `_captures/airbnb`'s miniature 3D nav icons).
- **Iconography & wordmarks:** Pick one icon set with uniform stroke weight (e.g., `1.5px` at `20px`) and optical grid; never substitute raw Unicode emojis for UI icons or trap every icon in a pastel rounded square above a heading ([Impeccable Slop](https://impeccable.style/slop)). Build a real **wordmark** (distinctive display typography with tuned kerning, optionally paired with a simple geometric mark of ≤3 primitives—like Vercel's triangle, Notion's cube-N, or Wise's arrow-W) instead of putting a generic Lucide sparkle inside a purple gradient square `(inference)`.

---

## 6. Visual styles and movements (and when each fits)

| Style / Movement | Visual DNA | Best fit | Avoid when |
|---|---|---|---|
| **Swiss / International Typographic** | Strict asymmetric CSS grid, sharp sans (`Geist`/`Switzer`), `1px` rules, extreme scale contrast, monochrome + 1 accent (`_captures/vercel`). | Dev tools, infrastructure, analytics, B2B platforms. | Warm consumer lifestyle or playful products. |
| **Atmospheric Dark Precision** | Deep tinted obsidian (`L~0.12`), specular `1px` rim-lights, tight optical sans, live product chrome (`_captures/linear`, `_captures/t3codes`). | Pro creative/engineering tools, IDEs, music/video apps. | Daytime field apps, long-form prose reading. |
| **Editorial Photography + Type** | Full-bleed art-directed photos, generous margins, expressive display type + clean minimal chrome (`_captures/revolut`, `_captures/wise`). | Consumer fintech, travel, fashion, hospitality, media. | No high-res real photography available. |
| **Playful Tactile Vector** | High whitespace, custom character art, rounded display type, physical bottom-lip buttons (`border-bottom: 4px`, `_captures/duolingo`). | Ed-tech, habit trackers, kids/family, consumer social. | Enterprise compliance, legal, or dense data tools. |
| **Warm Material / Paper Craft** | Subtle warm paper surfaces, crisp editorial ink, painterly/organic accents, layered soft shadows (`_captures/notion`, `_captures/arc`). | Writing, knowledge tools, indie craft, food, wellness. | Used as an unmotivated reflex ("Claude beige"). |
| **Structural Brutalism** | Exposed 1px/2px borders, zero/tiny radius, raw mono+grotesk contrast, stark B&W + 1 sharp accent. | Cultural institutions, design studios, indie publishing, zines. | High-trust finance, medical, or accessibility-critical mass forms. |

---

## 7. Current 2025–2026 trends vs. what already looks tired

- **Already tired / fatigued:**
  - *Purple/indigo SaaS gradients & ambient aurora blobs* (even Linear—the original inspiration—abandoned them for crisp monochrome in `_captures/linear`).
  - *Arbitrary feature bento grids* stuffing unrelated bullets into rounded boxes with generic icons; breaks reading flow on mobile.
  - *Heavy frosted glassmorphism* (`backdrop-filter: blur`) stacked over busy backgrounds—causes contrast failures and mobile GPU jank.
  - *Cartoonish neon neo-brutalism* (4px black borders + yellow/pink fills + hard offset shadows)—now a signature GPT template tell ([Impeccable Slop](https://impeccable.style/slop)).
  - *Reflexive "AI editorial"* (beige `#F4F1EA` + terracotta `#D97757` + italic serif + monospace eyebrows)—now the signature Claude template tell ([Anthropic SKILL.md](https://raw.githubusercontent.com/anthropics/skills/main/skills/frontend-design/SKILL.md)).
- **Alive and gaining traction in 2025–2026:**
  - *Real product-as-hero*: interactive calculators (`_captures/wise`), cropped multi-device app screens (`_captures/t3codes`), or live-feeling workspace views (`_captures/linear`, `_captures/notion`) above the fold.
  - *OKLCH & P3 tinted neutrals with surgical accents*: near-achromatic canvases where one vivid accent earns maximum Von Restorff power.
  - *Human imperfection & craft*: handwritten signatures (`_captures/arc`), painterly framing (`_captures/notion`), bespoke 3D/illustrative icons (`_captures/airbnb`), and tactile physical affordances (`_captures/duolingo`).
  - *Frequency-aware, interruptible physics motion*: fast `<300ms` spring/ease-out transitions on rare state changes, zero lag on daily power-user actions ([Rauno Freiberg](https://rauno.me/craft/interaction-design), [Emil Kowalski](https://emilkowal.ski/ui/great-animations)).

---

## 8. AI-made UI tells, why models produce them, and positive alternatives

**Why models produce them:** During sampling, LLMs suffer **distributional convergence** toward the highest-probability median of 2019–2024 web code (Tailwind `bg-indigo-500` tutorials, Next.js/Figma `Inter` defaults, shadcn starter cards) while optimizing for safe, non-offending code that compiles cleanly ([Anthropic Blog](https://claude.com/resources/articles/improving-frontend-design-through-skills)). When prompts simply ban Generation-1 tropes, models jump to the next narrow cluster—Generation-2 "anti-slop slop" ([Anthropic SKILL.md](https://raw.githubusercontent.com/anthropics/skills/main/skills/frontend-design/SKILL.md), [Impeccable Slop](https://impeccable.style/slop)).

| AI Tell (Gen 1 & Gen 2) | Why it appears | Positive alternative & how to choose |
|---|---|---|
| Purple/indigo gradient hero or radial aurora halo | Tailwind docs (`indigo-500`) + 2021 SaaS corpus dominance | Derive a domain-native palette in OKLCH: neutral tinted canvas + 1 vivid accent, or bold brand color-blocking (e.g., Wise forest/lime). |
| Warm `#F4F1EA` cream + `#D97757` terracotta + italic serif | Claude's second-order convergence when avoiding SaaS blue | Match surface temperature and ink to the subject's real materials (cool slate for telemetry, crisp white for marketplace, deep ink for cinema). |
| Thick black borders + hard offset shadows + sticker pills | GPT's neo-brutalist convergence | Use a single coherent depth model: 4-layer tinted shadows (tactile), crisp `1px` borders (Swiss), or `1px` top rim-light (dark precision). |
| `Inter`-only flat hierarchy or reflex `Space Grotesk` | Highest-frequency web font / first fallback in anti-Inter prompts | Pick a deliberate display + body pair (or optical-size variable family) matched to tone; enforce `3x+` hero-to-body scale contrast. |
| Centered `badge → gradient H1 → 2 buttons → 3 identical cards` | Highest-probability landing-page DOM skeleton | Use asymmetric 2- or 3-zone hero; open with the subject's signature artifact (live UI, interactive control, or editorial photo). |
| Single-word italic/colored accent inside headline | Model substitute for real typographic hierarchy | Let size, weight, tight leading (`1.0–1.1`), and strong plain copy carry the headline without decorative word-highlighting. |
| `ALL-CAPS` eyebrows, `01 / 02 / 03` on non-sequences, `A · B · C` dots, `→` on every button | Template chrome added regardless of content | Use structural markers only when encoding real information (actual sequence, real category); write active verb CTAs ("Send invite", not "Get started →"). |
| Nested cards, icon-tile boxes above headings, thick side-tab accent borders | Over-boxing content instead of managing whitespace | Group with spacing, alignment, and `1px` hairlines; reserve elevation/containers for interactive or distinct semantic surfaces. |
| Pulsing green status dots, bouncing modals, scroll-fade on every section | Cliché "add motion" reflex | One orchestrated load/reveal moment + fast (`<300ms`) interruptible state transitions on `transform`/`opacity`; zero animation on high-frequency keyboard actions. |
| Emoji icons, crude hand-coded SVG mascots, "Unlock/Elevate/Supercharge" copy | Token-level filler when assets/copy aren't specified | Use one clean stroke-matched icon set, real cropped UI or photography, and concrete user-perspective copy naming actual outcomes. |

---

## 9. Procedure: generating an original visual concept from a one-line prompt (no reference)

Execute these six steps *before* writing code `(synthesized from Anthropic SKILL.md, Impeccable, Linear, Evil Martians, and Butterick)`:

1. **Extract the subject's physical world (30 seconds):** From the one-line idea, write 3 concrete nouns from its real-world material culture (e.g., *sourdough bakery POS* → kraft paper, oven steel, flour dust; *satellite telemetry* → radar phosphor, anodized aluminum, flight strip). Never start from "modern SaaS."
2. **Classify the primary job:** Pick one dominant mode (from [Impeccable](https://impeccable.style/)): **Persuade** (landing/marketing → bold scale, storytelling, one focal proof), **Operate** (daily app/dashboard → high fluency, scannable density, fast keyboard/state feedback), **Read** (docs/editorial → 45–75ch measure, calm leading, generous margins), or **Experience** (creative/showcase → kinetic/visual centerpiece).
3. **Commit to ONE signature move:** Decide the single memorable visual decision—e.g., *condensed all-caps display type + color-blocked hero* OR *cropped live workspace bleeding off the right edge* OR *tactile 3D-lipped physical controls*—and keep every supporting element quiet around it.
4. **Derive a 3-input OKLCH palette:** Choose (a) neutral canvas tint & polarity (light/dark, `C: 0.002–0.012`), (b) one high-chroma accent (`C: 0.14–0.24`), and (c) contrast target (`>=4.5:1` body, `>=3:1` large/UI). Expand into 8–10 neutrals and Radix-style functional steps; choose exactly one depth system (layered tinted shadow, `1px` crisp border, or dark specular rim).
5. **Select typography & fluid scale:** Pick 1 optical-size variable family or 2 clearly distinct faces from non-overused open-source catalogs matching step 1; set fluid `clamp()` tokens (`1.2x` mobile → `1.333x+` desktop), tight display leading, and `45–75ch` prose measure.
6. **Run the Anti-Convergence Swap Test:** Before coding, ask: *"If I swapped the product name to a generic AI startup, would this exact palette, layout, and chrome still show up?"* Check against both Gen-1 (purple/Inter/3-card) and Gen-2 (cream-terracotta/italic-serif/brutalist-stickers) clusters. Revise any reflexive default, build, then visually inspect a rendered screenshot with the 8px squint test and remove one unnecessary ornament.

### Worked example (one-line prompt → concrete concept)

- **Prompt:** *"A live roast-profile logger for small specialty coffee roasters."*
- **Step 1 (Materials):** Cast-iron roaster drum, thermal copper probe, kraft batch tag, digital thermocouple readout.
- **Step 2 (Job):** **Operate** (high-frequency tool used beside a loud, hot roaster—scannable at arm's length, zero distracting animation).
- **Step 3 (Signature move):** Oversized live temperature & Rate-of-Rise curve with tabular monospace readouts anchoring an asymmetric 70/30 workspace, paired with tactile color-coded roast-stage markers.
- **Step 4 (OKLCH palette):** Dark cast-iron canvas `oklch(0.15 0.008 45)` + elevated drum surface `oklch(0.20 0.010 45)` + warm off-white ink `oklch(0.94 0.012 75)` + single thermal-amber accent `oklch(0.74 0.16 62)` for active heat/crack events; `1px` specular rim depth (avoids both purple SaaS and Claude's light cream/terracotta editorial blog cliché!).
- **Step 5 (Typography):** `Cabinet Grotesk` for bold batch headers + `IBM Plex Sans` for controls + `IBM Plex Mono` (`tabular-nums`) for live seconds/degrees.
- **Step 6 (Swap test):** A generic SaaS startup would never pair cast-iron dark surfaces with arm's-length thermal telemetry and instant zero-lag keyboard logging. Passes.

---

## Decision rules for the skills

- `[both]` **If** the user provides no visual reference, **then** run the 6-step subject-extraction procedure and write a 5-line design plan (material cues, job mode, 1 signature move, OKLCH tokens, type roles) before writing any markup or CSS.
- `[both]` **If** a proposed palette or layout matches Gen-1 slop (purple/indigo gradient + Inter + 3-card centered stack) or Gen-2 slop (`#F4F1EA` cream + `#D97757` terracotta + italic serif + `01/02/03` + `A · B · C`, or thick black borders + sticker badges) *without* the brief asking for it, **then** reject and re-derive from the subject's physical materials.
- `[both]` **If** generating colors, **then** author tokens in `oklch(L C H)` with 8–10 subtly hue-tinted neutrals (`C <= 0.012`), 1 high-chroma accent occupying `<5%` of UI chrome, and verified `>=4.5:1` text / `>=3:1` UI contrast.
- `[both]` **If** designing dark mode, **then** step elevated surfaces up in `L` (`0.12 → 0.16 → 0.21`) with `1px` translucent white rim borders, lower accent chroma 15–25%, dim bright photos (`brightness(0.85)`), and avoid drop shadows on dark backgrounds.
- `[ui]` **If** building a hero section, **then** default to an asymmetric 2- or 3-zone composition opening with the product's signature artifact (real UI, interactive widget, or editorial photo) and a `>=3x` hero-to-body size ratio; use centered layout only with monumental scale or full-bleed media.
- `[functional]` **If** designing a daily-use app or dashboard, **then** prioritize structural prototypicality (familiar nav, clear labels, high scannability) over decorative hero banners, and reserve aesthetic personality for typography, surface craft, color restraint, and crisp state feedback.
- `[both]` **If** choosing shadows, **then** pick one system per project: either 4–5 layered hue-tinted shadows sharing one `x:y` light angle (light tactile UI), zero shadows with `1px` borders (Swiss/dense UI), or `1px` inset top rim-light (dark precision UI).
- `[both]` **If** choosing typography, **then** cap at 2 families (plus optional mono for code/data), enforce `45–75ch` body measure, `1.35–1.55` body leading, `0.95–1.15` display leading, `text-wrap: balance` on headings, and `tabular-nums` on numbers.
- `[functional]` **If** adding motion to an action triggered repeatedly via keyboard or mouse (command palette, context menu, list selection, tab switch), **then** render it instantaneously with zero entrance delay; reserve `<300ms` `ease-out`/spring animations on `transform`/`opacity` for infrequent spatial transitions (modals, drawers, page-load reveal) and honor `prefers-reduced-motion`.
- `[both]` **If** auditing a finished screenshot, **then** apply the 8px blur squint test (headline and primary CTA must be the clearest blobs), check for nested cards, icon-tile boxes, orphan heading words, and cut one decorative element that carries no information.
- `[both]` **If** writing UI copy, empty states, or CTAs, **then** name user-visible outcomes in active voice ("Save changes", "Send invite"), keep action verbs identical across button → confirmation toast, avoid filler claims ("Elevate/Supercharge/World-class"), and never add decorative `→` arrows or middle-dot `A · B · C` strings unless structurally needed ([Anthropic SKILL.md](https://raw.githubusercontent.com/anthropics/skills/main/skills/frontend-design/SKILL.md)).
- `[ui]` **If** creating a logo/wordmark without brand assets, **then** set the product name in tuned display typography (optionally paired with a clean geometric SVG mark of `<=3` primitives) rather than placing a generic stock icon inside a rounded gradient badge.

---

## Disagreements and open questions

- **Prototypicality vs. distinctiveness:** Tuch et al. (2012) found highest first-impression scores for *high prototypicality + low complexity*, whereas Anthropic's `frontend-design` pushes for *unexpected, high-risk visual choices*. **Working resolution:** keep *interaction & layout structure* prototypical (especially in `[functional]` apps), while concentrating distinctiveness in brand voice (type, color polarity, focal imagery, one signature move).
- **Ban-lists vs. positive grounding:** Anthropic's Nov 2025 blog explicitly banned `Inter` and `Roboto`, yet their later `SKILL.md` admits ban-lists just trigger second-order convergence (`Space Grotesk`, cream/terracotta), and 3/10 live benchmarks use `Inter`. **Open question:** Should the skill ban zero fonts outright and instead gate font choice on a mandatory display/body contrast check?
- **Pure black (`#000`) in dark mode:** Material Design and CSS-Tricks warn against `#000` (halation/harshness, recommending `#121212`), yet T3 Code and Netflix ship `#000` backgrounds effectively by pairing them with `#111`/`#232323` elevated surfaces and off-white (`#F5F5F5`) text. Context (cinema/OLED drama vs. extended reading) decides.
- **Color math vs. designer eye:** Evil Martians and Stripe emphasize mathematical OKLCH/CIELAB curves; Refactoring UI and Erik Kennedy warn "trust your eyes, not the numbers." Both are right: OKLCH gets you 90% there programmatically (crucial for AI agents that cannot "see" during codegen), and screenshot inspection closes the final 10%.

---

## Sources

- [NN/g — The Aesthetic-Usability Effect](https://www.nngroup.com/articles/aesthetic-usability-effect/) — Kurosu & Kashimura (1995) ATM study, limits of beauty on repeated tasks (Arcadis), and research masking (FitBit).
- [Google Research — Tuch et al. (2012)](https://research.google/pubs/the-role-of-visual-complexity-and-prototypicality-regarding-first-impression-of-websites-working-towards-understanding-aesthetic-judgments/) — 17 ms/33 ms/50 ms exposure experiments proving visual complexity precedes prototypicality in first impressions.
- [Wikipedia — Processing Fluency Theory of Aesthetic Pleasure](https://en.wikipedia.org/wiki/Processing_fluency_theory_of_aesthetic_pleasure) — Reber, Schwarz & Winkielman (2004) foundation linking cognitive processing ease to perceived beauty.
- [Laws of UX — Von Restorff Effect](https://lawsofux.com/von-restorff-effect/) — Isolation effect (1933), restraint against competing accents, and color-blindness/motion caveats.
- [Interaction Design Foundation — The MAYA Principle](https://ixdf.org/literature/article/design-for-the-future-but-balance-it-with-your-users-present) — Raymond Loewy's novelty-familiarity balance linked to Vygotsky's Zone of Proximal Development.
- [Anthropic — Improving Frontend Design Through Skills](https://claude.com/resources/articles/improving-frontend-design-through-skills) — Distributional convergence, prompting at the right altitude, and second-order convergence on `Space Grotesk`.
- [Anthropic — `frontend-design` SKILL.md](https://raw.githubusercontent.com/anthropics/skills/main/skills/frontend-design/SKILL.md) — Current second-order AI slop clusters (`#F4F1EA` cream, `#D97757` terracotta, broadsheet hairlines, template chrome) and subject-first planning.
- [Impeccable — 69 AI Design Tells](https://impeccable.style/slop) — Exhaustive taxonomy of source/browser/design-review AI slop patterns and Claude vs. GPT vs. 2022 site signatures.
- [Evil Martians — OKLCH in CSS](https://evilmartians.com/chronicles/oklch-in-css-why-quit-rgb-hsl) — Perceptual lightness, P3 gamut (+30%), LCH blue-shift bug (`270–330°`), relative color syntax, and `L >= 0.87` dark-text contrast rule.
- [Stripe — Designing Accessible Color Systems](https://stripe.com/blog/accessible-color-systems) — Perceptually uniform lightness curves, impossible colors (dark yellow), and 5-step/4-step contrast guarantees.
- [Linear — How We Redesigned the Linear UI (Part II)](https://linear.app/now/how-we-redesigned-the-linear-ui) — Reducing 98 theme variables to 3 LCH inputs (base, accent, contrast), lowering chroma, and pairing `Inter Display` + `Inter`.
- [Radix Colors — Understanding the Scale](https://www.radix-ui.com/colors/docs/palette-composition/understanding-the-scale) — 12-step functional color mapping (backgrounds, interactive states, borders, peak-chroma solids, text).
- [Learn UI Design — Color in UI Design (Erik Kennedy)](https://www.learnui.design/blog/color-in-ui-design-a-practical-framework.html) — Critique of color-wheel harmonies and physical shadow rules for deriving darker/lighter color variations.
- [Refactoring UI — Building Your Color Palette](https://www.refactoringui.com/previews/building-your-color-palette) — Why 5 hex codes fail; building 8–10 greys and 5–10 shades per primary/semantic hue from the edges inward.
- [Josh W. Comeau — Designing Beautiful Shadows in CSS](https://www.joshwcomeau.com/css/designing-shadows/) — Global light source ratio, 4–5 layered shadows, and hue-matched ~60%-saturation shadow coloring.
- [Butterick's Practical Typography — Key Rules](https://practicaltypography.com/summary-of-key-rules.html) & [Mixing Fonts](https://practicaltypography.com/mixing-fonts.html) — Concrete web type numbers (15–25px, 120–145% leading, 45–90ch, 5–12% caps tracking) and same-designer pairing.
- [Utopia — Designing with Fluid Type Scales](https://utopia.fyi/blog/designing-with-fluid-type-scales/) — Interpolating conservative mobile (`1.2x`) to dramatic desktop (`1.333x`) scales smoothly across viewports.
- [Typewolf — 40 Best Open-Source Google Fonts (2026)](https://www.typewolf.com/open-source-web-fonts) & [Fontshare API](https://api.fontshare.com/v2/fonts?limit=40) — Body-text legibility criteria and verified catalog of non-overused commercial-free faces.
- [Rauno Freiberg — Invisible Details of Interaction Design](https://rauno.me/craft/interaction-design) & [Emil Kowalski — Great Animations](https://emilkowal.ski/ui/great-animations) — Frequency/novelty rule against animating keyboard/daily actions, `<300ms` ease-out/springs, `transform`/`opacity` compositing, and interruptibility.
- [CSS-Tricks — Light and Dark Modes Guide](https://css-tricks.com/a-complete-guide-to-dark-mode-on-the-web/) — CSS `light-dark()`, off-black `#121212` contrast balance, dark-mode image dimming, and desaturated accents.
- **Empirical captures (`C:/skills/research/ui-design/_captures/`):** Visual and computed-CSS audit of `airbnb`, `arc`, `duolingo`, `linear`, `netflix`, `notion`, `revolut`, `t3codes`, `vercel`, and `wise`.
