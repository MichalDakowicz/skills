# Character: Stripe, Teenage Engineering, !Boring, Family, Headspace, Gumroad, Monzo (plus PostHog and Playdate)

Studied 30 December 2026 from live captures (1440 and 390 px), timed frames of the heroes, computed styles, and the teams' own writing. "Measured" means I read it from the live page or its pixels that day. `(inference)` is my judgement. `(search snippet)` means I could not open the page behind it.

Capture status: all seven loaded, no bot walls. Gumroad scrolls inside an inner container, so the standard capture only had one screen; the rest is in `_captures/gumroad/1440-inner-0N.png`. Hero frames over time are `_captures/<name>/frame-0..5.png` for six of the sites. PostHog, Playdate, Poolsuite and Oatly were added.

## Top findings

1. **Character is one noun plus one rule, repeated, not a mood.** Stripe: a ribbon of light that text passes through. Gumroad: a coin inked in black. Headspace: a circle that wears a face. Monzo: a coral card. TE: a machine photographed like evidence. If you can only describe the idea with adjectives ("bold, playful, modern"), there is no idea yet.
2. **The noun comes from the product's own world**, so it could not be moved to another brand. Every one of the seven passes a swap test: put the hero on a competitor's site and it stops making sense. This is the clearest gap with AI-made "bold" sites, whose blobs, grids and thick borders fit any product.
3. **The loud thing is small in area.** Strongly saturated pixels in the first viewport, measured: Stripe 20%, Playdate 14%, Monzo 11%, Headspace 10%, Family 9%, Gumroad 8%, !Boring 3%, TE 1%. Everything around it is close to plain: one type family, neutral ground, one button style.
4. **Bold sites keep the primary button out of the brand colour when the brand colour is already loud.** Monzo's buttons are navy, Gumroad's black, Headspace's blue against its orange, Family's near-black. The button then wins by contrast with the show, and it also solves readability (white on Monzo coral is only 3.26:1).
5. **The heading is often lighter than you expect.** Stripe's hero is weight 300, Gumroad's 96 px headline is 400, TE's type is 100. When an image carries the character, calm type makes it louder. When type is the image (!Boring 76 px at 700, Playdate's sticker), it goes very heavy. Choose one of the two.
6. **Let the signature element touch the content.** Stripe's wave recolours the headline as it passes. Family's crowd is cut by the screen edges on both sides. Gumroad's coins slip under cards. The bank card sits inside Monzo's photos. A decoration that sits politely in its own box reads as stock.
7. **Delight has two different currencies.** Family: novelty wears out, so spend surprises on rare actions. !Boring: feel does not wear out, so spend craft on the action people repeat. Both are right: rare moment gets a surprise, frequent action gets better response and no surprise.
8. **Spend one good joke on a chore nobody designs.** TE's cookie notice is a yellow hazard sign with a hand on it. PostHog's is titled "Legally-required cookie banner". Copy, a small drawing and zero layout risk: the cheapest personality available.
9. **Dose play by channel, not by taste.** Monzo's public guide sets humour to none in operational messages and customer service, medium in marketing, and highest on social. Copy that model: write the off switch before writing the jokes.
10. **Copies look cheap because they take the finish and skip the rule.** A published "TE style" recipe prescribes monospace type, `#ff6600` and black-ruled cells. The real site uses a hairline proportional sans, an orange token of `#f05a24`, and lets the orange on screen come from parts of real products.

## The seven

### 1. Stripe: a ribbon of light that carries money

**With the logo covered:** a pleated, printed-looking ribbon in pale blue, violet, pink and orange falls from the top right across a white page with hairline rails, and the headline changes colour where it crosses.

**Where it came from.** Stripe drew slanted stripes behind its pages for years; its 2017 post describes building them as CSS Grid cells inside one tilted container. The ribbon is the grown-up version of the name (inference). A summary of the 2026 redesign talk says the team iterated on the wave for years, built a tool with controls for blur, grain, rotation, scale, thickness, texture and colour mix, and moved from flat pictures to an object with form, then tested text legibility on top in live code.

**How it is carried (measured)**
- Type: Sohne variable at weight 300 nearly everywhere. Hero 48/55.2 px, tracking -0.96 px, stylistic set `ss01`. Headline and subhead are one paragraph at the same size: the first sentence is navy, the rest slate. Two colours do the work that two sizes usually do.
- Colour: navy `#061b31`, slate `#50617a`, action violet `#533afd` (6.2:1 on white), page wash `#f8fafd`. The hot colours live only inside the art.
- Shape: 4 px radius on buttons and small parts, 6 px on tiles. The sober corners make the ribbon look more liquid.
- Imagery: every tile holds a piece of real interface (a till, a checkout, a usage meter), and the ribbon's colours leak in behind it.
- Motion: slow drift, visible only when you compare frames about 1.5 s apart. Interface transitions use `0.3s cubic-bezier(0.25, 1, 0.5, 1)`. With reduced motion on, two shots 2.5 s apart were pixel-identical, so the wave stops.
- Small details: "Global GDP running on Stripe" with eight decimals, ticking up while you watch (1.77518563% to 1.77518568% across my frames). It is a boast shown as an instrument. Button padding is 15.5 px top and 16.5 px bottom to centre the typeface by eye.

**The headline trick, rebuilt and tested.** The page contains the `h1` twice. The real one sits under the canvas. A copy with `aria-hidden` sits above it with `mix-blend-mode: hard-light` and a half-transparent blue, so letters read slate on white and violet over the ribbon.

```html
<div class="hero"><h1>Text</h1><canvas></canvas><h1 aria-hidden="true">Text</h1></div>
<style>
.hero{position:relative;isolation:isolate;overflow:hidden;background:#fff}
.hero canvas{position:absolute;inset:0;width:100%;height:100%;z-index:1;pointer-events:none}
.hero h1{position:absolute;left:60px;top:90px;margin:0;color:#81b81a}   /* odd green on purpose: the blend turns it slate */
.hero h1[aria-hidden]{z-index:2;color:rgb(0 14 255/.5);mix-blend-mode:hard-light;pointer-events:none;user-select:none}
</style>
```
A ribbon needs no WebGL. About 260 thin Bézier strokes on a 2D canvas, each a little further along and with hue `210 + 190*i/n`, give one folded sheet. It draws in roughly ten lines and worked in my test. It still lacks Stripe's pleats, grain and soft edges, which are what stop it looking like a screensaver; vary the opacity in bands and blur one edge.

**Kept plain:** white ground, one weight, no icons in the hero, two buttons, grey hairline rails.
**Where it bends:** text over moving colour is a real risk. They pay for it with the blend trick and by keeping the subject mostly to the right. Tiny 10 px text inside the product pictures is decoration, not content.
**What makes a copy cheap:** a blurred blob gradient behind centred text. Stripe's has edges, folds and direction. Purple alone is not Stripe; the orange is what makes the violet work.

### 2. Teenage Engineering: the product is the interface

**With the logo covered:** one machine, lit like a museum piece, on black or flat grey, edge to edge; a tiny lowercase caption; a header that is a row of line drawings.

**Where it came from.** Founder Jesper Kouthoofd, son of an architect who drew and a mother in banking (Highsnobiety), works inside fixed systems: simple geometry and the RAL colour chart, because RAL "has only two blues". Colours have jobs: "If it's orange or red, it means recording" (SFMOMA). "I stick to rules and try to understand them, because then I can become free again."

**How it is carried (measured)**
- Type: own cut `te-20` at weight 100 and 300; the header drawing names Univers Next Thin as its base. Lowercase for speech, small capitals for spec lists. 16 px for links; 9 px sizes exist.
- Colour tokens: `#0f0e12` black, `#f5f5f5` white, `#e5e5e5` grey, orange `#f05a24`, yellow `#fab413`, blue `#0071bb`, green `#006837`, red `#b81d13`. They are used almost nowhere on the page: first-screen saturation is about 1%, all of it LEDs and one red key on the product.
- Shape: no radius, no shadow, no filled button on the desktop homepage. The whole header is one 980-unit drawing scaled to the window (`--base-design-width: 980`), so it behaves like a printed faceplate.
- Header icons are objects, not symbols: a propeller for products, a milk carton for store, an empty frame for latest, a rotary dial and a magnifier for finder. Same line weight throughout. A block of small Japanese text sits there as pure texture and an honest company statement.
- Copy: "louder, thinner and 100 times better", followed by a long capitals list of the improvements, including "new font", "new packaging" and "printed manual included". The joke is that they do it literally.
- Product humour: a cow whose four stomachs show delay effects; a medieval drum machine with Latin labels.

**Kept plain:** everything that is not the object. No headline, no claim, no button on the first screen.
**Where it breaks:** the homepage never says what a thing is or costs. Thin light text over photos is hard to read. On a phone the drawn header becomes three dots and a bag, so the best idea is lost exactly where most people are. It works because fans arrive already wanting the object; an unknown product cannot copy it.
**What makes a copy cheap:** monospace labels, fake serial numbers, orange accents and screw heads around ordinary text. A published guide to TE's design gives a similar recipe (monospace only, `#ff6600`, 1 px black cells) and it does not match the live site. The real method is: one great picture, very few words, and constraint.

### 3. (Not Boring) Software: a toy box that does chores

**With the logo covered:** the word !BORING stands alone, then 3D toys fall on it and knock it over (frames 1 to 5, about six seconds). Below: chunky 3D app icons on beige tiles and a calm sentence.

**Where it came from.** Andy Allen's vow "I will not make any more boring software", taken from the painter John Baldessari, who burned his early work. He argues that apps were designed to offend nobody, like light beer, and that small makers should do what big ones cannot. Furniture and video games are the references. The `!` is a programmer's "not" (inference), so the name states the rule.

**How it is carried (measured)**
- Type: Founders Grotesk 700 at 76 px for shouts, 600 and 400 at the same 44/52.8 px for statement and answer; JetBrains Mono 12 px capitals, 1 px tracking, for catalogue numbers (`APPx006`). The numbers turn apps into collectibles.
- Colour: page is black, white, `#e0e0e0`; the toys use raw "normal map" colours (violet, mint, magenta), the colours 3D software shows while you are still working. A tool's by-product became the palette.
- Shape: low-poly models inspired by PS1-era games rather than photorealism (RevenueCat). 4 px button corners.
- Motion: real falling and stacking. The hero is a Spline scene, not video.
- Feel: their checkbox essay is the best recipe here. Hold anywhere on the screen, instant build-up, reversal if you let go early, burst in the colours of the chosen skin, sound that swells then lands, matching vibration. "Every action needs a windup."
- Sound: 8 to 12 variations of each click with small changes in pitch, volume and timing, picked at random. That is why it does not become annoying. Opposite actions get mirrored sounds. Always offer a sound switch.

**Kept plain:** each app does one thing with "No menus". The page grid is two columns of text at most. They sell skins, not features.
**Where it breaks:** the falling toys bury the name. The transparent header runs straight over body text while scrolling. Labels in `#aaaaaa` are 2.3:1. The first `h1` is empty in the page. With reduced motion requested, the toys still end in a heap after falling. Fine for a portfolio piece; wrong for a bank.
**What makes a copy cheap:** glossy 3D blobs that float forever and touch nothing. Weight, collision and coming to rest are the point.

### 4. Family: calm pages, a crowd at the door

**With the logo covered:** a blue flower-shaped creature with a square face and thin black legs, plus a red scalloped one and a yellow cone, packed in from both screen edges around a quiet centred headline.

**Where it came from.** The subject is frightening (keys, loss, scams), so the character is friendliness. The square face inside a petalled body is the square logo (inference, visible by comparing them). Benji Taylor's essay "Family Values" gives three ranked ideas: simplicity, fluidity, delight.

**How it is carried (measured)**
- Type: custom "Family" face at 500: 68/74.8 px with -1.36 px tracking, 44/48 px with -1.35 px; Inter for text at 17/26. Rounded joins in the headings echo the creatures.
- Colour: warm neutrals, not greys: heading `#343433`, body `#494440`, surfaces `#fbfaf9` and `#f6f4ef`; inks `#ff5310`, `#ffcf7b`, `#44c67f`, `#018dff`. **Each section owns one colour**, used only for its small label and tick marks: gold, green, orange, blue in turn.
- Shape: pills at 32 px radius for actions, 10 to 12 px for small tiles, 72 px on phone frames.
- Motion: long, soft settle `transform 1s cubic-bezier(0.19, 1, 0.22, 1)` for scenes and the same curve at 0.22 s for controls. One curve, two speeds. Creatures sway, coins turn; nothing loops fast.
- After the crowd, the page goes almost silent. A creature returns once, asleep and balanced on stones, beside the security section, where reassurance is the job.

**The writing, as rules**
- Trays: a sheet over the current screen for one short job; each following sheet has a clearly different height so the step is noticed; the corner icon closes the first and goes back on later ones; dark flows get dark sheets. Full screens are for things that stay.
- "We fly instead of teleport": tab content enters from the side of the tab you pressed.
- Change only what changes. "Continue" to "Confirm" keeps the shared letters "Con" in place. A card that exists on both screens travels; it does not fade out and in.
- A label or empty state that stays the same should not move at all.
- Delight rises as frequency falls. Sending money gets only commas that shift into place; wallet backup gets confetti; the bin gets a tumble and a sound.
- Polish comes first: one neglected corner undoes the rest.

**Where it breaks:** the crowd alone could be a children's app, so the words must say "crypto wallet" at once. Several small texts are weak: blue label text about 3.6:1, muted footer text 3.8:1. Mobile keeps the idea.
**What makes a copy cheap:** a mascot generated once and pasted in one pose. Here there is a family with one drawing system (flat body, dot eyes, black sticks for limbs, no outline) and poses that match the message.

### 5. Headspace: a dot with a face

**With the logo covered:** solid circles wearing two closed-eye arcs and a smile, on yolk yellow, pink and sky blue.

**Where it came from.** The orange dot was reportedly inspired by the robes of Buddhist meditation teachers. The 2024 refresh came after growth from meditation into therapy, so faces gained stress, sadness and "every mood in between". The palette is a stated answer to a "dreary sea of blues and greys". The typeface, by Colophon, is a custom Aperçu whose curves follow the smile, chosen to "flex from playful to clinical" (It's Nice That).

**How it is carried (measured)**
- One curve everywhere: smile, letter bowls, the dipped edge between the white page and the yellow closing section, the lazy horizon in the app art.
- Type: Headspace Apercu, 40/46 px at 700 with -1.2 px tracking, 32 px headings, text 16 to 20 px. No second family.
- Colour: charcoal `#2d2c2b` (never pure black), warm white `#f9f4f2`, yellow `#ffce00` (9.4:1 with charcoal), action blue `#0061ef` (5.3:1 with white), violet `#3b197f`, pink `#ffa1cc`. Blue is reserved for action, the opposite of the warm mascot.
- Shape: circles, 16 to 32 px corners, full pills.
- Motion: a yellow strip repeats "find some headspace"; between phrases sit pairs of eyes that look around and close one at a time. The eyes, not the scrolling, are the idea.
- On phones the word disappears and only the orange dot stays. It is still recognisable. That is the test to pass.
- The last screen is the largest button on the page on a yellow field, with the face rising behind clouds. The page ends on the character, not on a footer.

**Kept plain:** the topic picker is a set of white boxes with one flat icon each; the questions list has hairlines only.
**Where it bends:** strong candy colour near serious mental health content. They handle it by keeping real photos for employers and therapy, and faces for the self-guided parts.
**What makes a copy cheap:** a smile on everything, and always happy. The range of moods is what makes it kind and not childish.

### 6. Gumroad: ink, coins and a comic about earning one dollar

**With the logo covered:** fat pink coins with a black `G`, drawn with a thin black line, tumbling over off-white; further down, long-headed pink people with speech bubbles saying "NEAT!" and "NEW SALE!".

**Where it came from.** The new brand arrived in late 2021, around the company's tenth year. I found no first-hand explanation; its own design posts are gone or empty. Reading the site: money is made tiny and friendly ("Go from 0 to $1") so a first sale feels possible, and the comic tells before-and-after stories of small bets (inference).

**How it is carried (measured)**
- Type: ABC Favorit, weight 400: 96/96 px hero, 48/60 px, 24/32 px, with one tracking value of -0.4 px everywhere. One figure is set at 192 px: last week's creator income, `$1,981,213`. Scale is spent on a true number, not a slogan.
- Colour: `#ff90e8` pink, `#ffc900`, `#23a094`, `#90a8ed`, `#f1f333`, `#dc341e` on `#f4f4f0` with pure black. Pink with black is 10.4:1, so ink is always readable on it. The full palette appears only inside drawings.
- Shape: 1 px black borders. Cards 24 px, controls 4 px, category chips full pills, quotes `24px 24px 24px 4px` so they look like speech bubbles without a tail.
- **It is less brutalist than its reputation.** There is not one `box-shadow` on the page. Hard shadows exist only as drawn edges in pictures and as the button's hover.
- Button hover: three stacked layers. The black face moves -8, -8 px, a red layer moves +8, +8, a yellow one stays. 150 ms `cubic-bezier(0.4, 0, 0.2, 1)`. At rest the button is a plain black rectangle.
- Coins drift with scroll (`parallax-scroll` to -50%).

```css
.cta{position:relative;display:inline-grid;color:#fff;text-decoration:none}          /* tested */
.cta>*,.cta::before,.cta::after{grid-area:1/1;border:1px solid #000;border-radius:4px;transition:translate .15s cubic-bezier(.4,0,.2,1)}
.cta::before{content:"";background:#dc341e}.cta::after{content:"";background:#f1f333}
.cta>span{z-index:1;padding:20px 40px;background:#000}
.cta:is(:hover,:focus-visible)>span{translate:-8px -8px}
.cta:is(:hover,:focus-visible)::before{translate:8px 8px}
```
(The live version reacts to hover through a parent class; I added keyboard focus.)

**Where it breaks:** on a phone one coin runs under the search field and competes with it. The page scrolls inside an inner box. The tagline does not say what can be sold until the next screen.
**What makes a copy cheap:** 3 px borders and black offset shadows on every card, all at rest. Then nothing is special, and the page looks like a template kit. The rules here are thin line at rest, loud only on touch, and drawings by one hand.

### 7. Monzo: one colour, one object

**With the logo covered:** a hot coral card peeks from every photo: next to coffee, in a jacket pocket, on a picnic blanket.

**Where it came from.** The often told story is that designer Hugo Cornejo, short of time, looked at his coral running shoes and used that colour for the first card (search snippet; the article refused access). An accident, kept for more than ten years. A later refresh with the agency Ragged Edge "doubled down" on it and put navy and soft white behind it.

**How it is carried (measured)**
- Colour: coral `#ff4f40`, navy `#091723`, pale mint-white `#f2f8f3`. The extra colours are for bursts only. Coral lives almost only on three things: the wordmark, the card, and whole tiles behind product pictures (I found one small label as an exception).
- Buttons are navy or white pills, 48 px high, radius 128 px. Never coral.
- Type: MonzoSansDisplay 700 to 800 for headings, MonzoSansText for reading; a fluid scale from `--step--2` to `--step-6` with growing ratio. Their refresh post names Oldschool Grotesk as the hero face for its wood-type warmth; I did not see it on the current homepage, which uses the custom sans.
- Shape: the hero photo and tiles have large soft corners (32 to 64 px) that repeat the card and the phone.
- Imagery: warm late light, people mid-movement, real mess. Interface pieces are enlarged and simplified on top ("exaggerated UI").
- Motion: a spring written as a CSS `linear()` curve on reveals, `cubic-bezier(0.22, 0, 0.12, 1)` elsewhere.
- Copy: "Spend your money on life, not your life on money", "Put bills in their place", "no more napkin maths", "if it goes exploring without you".

**Voice rules worth lifting (their public guide).** Kindness, magic and wit are three sliders set per channel. Humour is "a delicate seasoning": one or two jokes, not five; skip the obvious pun; the reader is in on the joke, never the target; no jokes where the news might be bad. Say sorry once, plainly, then fix it. "Tame your bills" beats "pay your bills more easily".

**Where it breaks:** small white text on coral tiles is 3.26:1, below the 4.5:1 needed for normal text; navy on coral gives 5.56:1. Structure is otherwise ordinary, so without the card photos this would be any tidy fintech page.
**What makes a copy cheap:** picking a hot colour and putting it on buttons, links, headings, icons and backgrounds together. Ownership comes from a short list of places plus repetition over years.

## Two more that go further

**PostHog (posthog.com).** The site is a desktop: icons at both sides, wallpaper of grass with a hedgehog, and each page opens in a window you can move and snap. It was chosen for a reason: people compare many docs pages and end up with a dozen identical tabs. The designer admits it is "initially a jarring experience". It works because the visible window is a normal, readable page, and because phones and a "boring mode" drop the metaphor. Lesson: a borrowed interface is allowed when it solves the visitor's actual problem and has a plain exit.

**Playdate (play.date).** The yellow of the console becomes the page: 14% strong colour in the hero, about 65% in the following screens. A grey stage, the object at huge scale, one crooked price sticker in fat condensed type, and one violet button that is not in the product's palette. "BACK IN STOCK / FREE SHIPPING / $199 / FREE ROOT BEAR" does the selling and the joke in one object. It answers TE's weakness: same love for the object, but it tells you what it is and what it costs.

(Poolsuite, a fake 1990s Mac playing summer music, uses the same route as PostHog as pure mood. Right for a radio, wrong as a pattern for a shop.)

## The menu: routes to character

Pick **one** lead route and at most one support route. Costs assume plain HTML, CSS, SVG and canvas.

| Route | Seen in | Choose it when | Do not choose it when | Cost and hard part |
|---|---|---|---|---|
| **A. Living material**: one physical stuff (light, ink, thread, paper, sand) that moves and touches the text | Stripe | The product is invisible: infrastructure, data, finance, AI | You have a strong physical product; long reading pages | Medium. 2D canvas is enough for ribbons, grain and particles. Hard part: edges, texture and a legible text zone. Needs a still frame for reduced motion |
| **B. The object on stage**: product at huge scale, few words | TE, Playdate | There is a real thing, or one screen worth showing big | The product is generic or needs explaining first | Low code, high asset cost. No good photo or render? Draw the object in SVG or CSS with accurate parts, or change route |
| **C. A cast**: 1 to 5 creatures from one drawing system | Family, Headspace | The subject is scary, dull or shameful; retention matters | Expert tools in dense work; luxury | Low to medium in SVG: basic shapes, dot eyes, arcs. Hard part: at least 4 moods and poses that fit the message. Blink and sway are cheap CSS |
| **D. One owned colour on a short list of places** | Monzo | A crowded market where rivals share a colour; many small touchpoints | The category already owns that colour | Very low. Hard part is discipline: write the list of 3 allowed places |
| **E. A drawn world with ink rules** | Gumroad | Creators, education, community; stories to tell | You cannot draw at least 6 consistent scenes | Medium to high in SVG. Fix line weight, palette and head shape first. Without scenes it falls back to template brutalism |
| **F. A toy with real response**: one control or hero that behaves physically | !Boring | One repeated action is the product: habit, timer, sound, camera | Speed-critical work, long forms | Medium. A small spring or gravity loop (about 40 lines) plus sound variants. Hard part: rest state, interruption, keyboard use |
| **G. A borrowed interface**: desktop, receipt, timetable, instrument panel, map | PostHog, Poolsuite | The metaphor fixes a real task, or the audience lived with the original | The metaphor only decorates; mobile-first use | Medium to high: windows, focus, resizing. Always ship the plain mode |
| **H. Motion grammar**: things travel, never teleport | Family | Apps with multi-step flows | One-page static sites | Medium. View Transitions or FLIP for shared elements. Invisible in a screenshot, so pair it with D or C |
| **I. Type is the picture** | Playdate's sticker, !BORING | No assets at all, strong short words, events, opinion | Long names, many languages, formal data | Low. One heavy, unusual face at 15 vw or more, or drawn SVG letters. Everything else stays quiet |
| **J. Voice** as support for any route | Monzo, PostHog, TE | Always available | Never in errors about money, health or loss | Nearly free: labels, empty states, cookie notice, 404, last line of the page |

**With no reference and no assets,** A, C, D, F and I are the realistic routes for an agent. B and E tempt most and fail most, because they depend on pictures the agent does not have (inference).

### Finding the noun when the user gives nothing

1. List 10 **nouns** from the subject's real world: tools, materials, places, containers, sounds, things users hold, things they fear. No adjectives.
2. Add the maker's facts: name, city, founder's trade, first prototype, an accident. Monzo's shoes and Stripe's name are this kind of fact. Ask the user one question: "What object or place would someone in this trade recognise at once?"
3. Drop every noun a competitor could use unchanged. Drop the first obvious one (a coin for finance, a leaf for eco) unless you have a twist, as Gumroad has: a coin so fat and pink that it is about one dollar.
4. Give the survivor a **behaviour verb**: ribbon *tints*, coin *tumbles*, dot *blinks*, card *hides in photos*.
5. Write it as one line: "**[noun] that [verb]s, because [fact about the subject].**" No honest "because": go back to 1.
6. List five places it appears: hero, one control's response, one empty or loading state, one small mark, the end of the page. Fewer than three means it is decoration.
7. List what goes plain to pay for it: one type family, one button style, neutral ground, no second effect.

## What bold sites do that AI-made "bold" sites do not

The right-hand column is my observation of common generated output, not a measurement (inference).

| Real bold sites | AI "bold" |
|---|---|
| One loud thing, 1 to 20% of the first screen | Five medium things: gradient, glow, grid, badge, thick border |
| Loudness has a schedule: loud, quiet for screens, one return, strong ending | Same intensity in every section |
| Colour has a job or a place list | Accent spread evenly over buttons, icons, words and borders |
| Signature is cropped, overlapped or passes through content | Everything complete, centred, inside its own card |
| Objects have weight and stop | Endless float and pulse loops |
| Details are true: live share of GDP, last week's payout, a list of 100 changes | Rounded invented statistics and stock praise |
| One face used across all sizes, in one to three weights | Heavy display face plus monospace labels, regardless of subject |
| Two corner families with a logic (Gumroad: 24 for containers, 4 for controls) | One radius everywhere, or random ones |
| Something is missing on purpose: no headline (TE), no shadow (Gumroad), no menus (!Boring) | Every expected section is present |
| Dull parts get a small gift: cookie notice, nav icons, quote corner | Dull parts are default components |
| The rule survives without its finish: Headspace's dot, Monzo's card | Remove the effects and nothing is left |

## Decision rules for the skills

Numbers here are my thresholds, set from the measurements above (inference), unless a source is named in the sections. The 4.5:1 text contrast is the WCAG AA level (from memory).

- `[both]` Before any styling, write one line: "[noun] that [verb]s, because [fact]". If it contains only adjectives, keep looking.
- `[both]` **Swap test:** put a competitor's name in the header. If the first screen still makes sense, the idea is too general.
- `[both]` **Cover test:** hide the logo and the product name on a 390 px screen. Something specific must remain. If not, carry the signature into mobile first. TE fails here, Headspace passes.
- `[ui]` If the picture is loud, set the headline at weight 300 to 500. If there is no picture, the type becomes the picture: 700 or more, at least 15% of the viewport width per word. Do not do both.
- `[ui]` Aim for 5 to 20% strongly saturated area on the first screen. Above that, make it a deliberate full flood in one colour (Playdate) with a single contrasting action.
- `[both]` If the brand colour covers surfaces, give the primary action a different colour: near-black, or the opposite hue. Check with text contrast of 4.5:1.
- `[both]` Write the place list for the signature colour (at most three kinds of place). If a fourth is needed, choose a neutral.
- `[ui]` Let the signature cross an edge at least once: the viewport, a section, a card or the headline. Then check that no text or control loses contrast at 390, 768 and 1440 px.
- `[ui]` Plan a loudness curve: strong first screen, two to four quiet sections, one return where it supports the message, a strong last screen.
- `[ui]` When art moves behind text, blend a duplicate `aria-hidden` headline or keep a clear zone. Take six frames 1.5 s apart and check the worst one, not the best.
- `[both]` Loops: slow enough that you notice only when comparing frames, or caused by the user. Everything that falls must come to rest within about 6 s without covering the name or the action.
- `[both]` Under reduced motion, show the best still frame, not an empty hero, and not the end of a crash.
- `[functional]` Frequency rule: used many times a day, improve response only (instant press state, 100 to 220 ms, no surprise). Used once or rarely, one surprise is allowed. Safety step completed, celebrate it.
- `[functional]` For a hold or a build-up action: feedback starts on press, runs backwards on early release, ends with one clear hit. Give keyboard users the same action without holding.
- `[functional]` Sound only with a visible switch, 8 to 12 random variations per repeated click, mirrored sounds for opposite actions, and always a visual equivalent.
- `[functional]` Moving between states: keep what is the same fixed, move what exists in both, enter from the side the user pressed. Only truly new content fades in.
- `[functional]` In dense apps carry character through one colour place list, one shape rule, empty and loading states, and voice. Keep the hero-type routes (A, B, E) for the site, sign-in and first run.
- `[both]` Set humour by channel before writing: errors, money, health, legal and support get none; empty states and settings get little; marketing gets one or two lines per page.
- `[both]` Find one chore on the page (cookies, 404, footer, loading) and give it one true, short, funny detail. The buttons there stay perfectly ordinary.
- `[both]` Use a real number with a real source at the largest size on the page, or use no number at all.
- `[both]` From a reference take the **rule**, not the finish. Fill in: "They [do X] so that [Y]; our X is ___." Gumroad's rule is "flat at rest, layered on touch", not "pink with black borders".
- `[ui]` If you choose brutalist line work, use 1 px at rest and offset layers only on hover, focus or in pictures. If everything has a hard shadow, nothing responds.
- `[ui]` If you choose a mascot, define body, eyes, limbs, line and palette in five lines, then draw at least four moods. If you can only make one pose, use a face on the logo shape instead.
- `[both]` A borrowed interface needs three answers: which user problem it solves, what it becomes on a phone, how to leave it. Any answer missing: use a different route.
- `[both]` Name one thing you leave out on purpose. If nothing is missing, the design has no opinion yet.

## Disagreements and open questions

- **Where to spend delight.** Family: value rises as use gets rarer. !Boring: "the mundane, everyday interactions" need it most. My reading: Family means surprise, which fades; Allen means feel, which does not. Test it by asking whether the detail still works on the 200th use.
- **Less or more signals.** Classic advice says change one variable for emphasis. Allen says physical feel needs redundancy: movement, sound and vibration together. Use the first for layout, the second for a single key action.
- **Usable versus strange.** TE and PostHog accept early confusion; Monzo and Stripe do not. The difference is how much visitors already want the thing. An unknown product should be strange in picture and voice, and ordinary in navigation and price.
- **Are these sites good because of the idea or because of years of repetition?** Monzo's coral was close to random. A new product cannot buy those years, but it can start with a place list and never break it.
- **Secondary "style guides" are unreliable.** The TE guide gave monospace type and hex values that differ from the live CSS. A Gumroad guide spoke of hard offset shadows; the page has none. Agents should measure the reference and not quote such files.
- **Not settled:** Gumroad's own reasons and credits; the full origin of Monzo coral (article blocked); whether !Boring respects reduced motion inside its apps; how the real apps feel, since I saw websites and writing, not the apps behind sign-in. Stripe's redesign story comes from a third-party summary of a video, so treat the numbers there as approximate.

## Sources

Opened pages:
- https://benji.org/family-values : Family's three principles, trays, "fly instead of teleport", delight against frequency.
- https://notbor.ing/words/no-more-boring-apps : manifesto, Baldessari, beer and chair comparisons.
- https://notbor.ing/words/the-most-satisfying-checkbox : full breakdown of game feel in a checkbox.
- https://notbor.ing/words/the-sound-of-software : when to use sound, 8 to 12 variations, mirrored sounds, control.
- https://notbor.ing/words/the-joy-of-building-slow : two-person team, skins and icons, how it grew.
- https://www.revenuecat.com/blog/growth/andy-allen-not-boring-software-launched-podcast-2026 : SceneKit, PS1-era models, skins instead of features.
- https://uxtools.co/blog/monitor-stands-have-more-personality-than-software : 3D-printed camera controls, "the kid in the cockpit".
- https://www.sfmoma.org/read/stay-curious-stay-naive-an-interview-with-teenage-engineering-jesper-kouthoofd/ : RAL, colours with jobs, rules as freedom.
- https://www.highsnobiety.com/p/teenage-engineering-interview/ : founder's background, one strong voice, humour in products.
- https://blakecrosley.com/guides/design/teenage-engineering : a secondary guide, used as an example of a recipe that does not match the live site.
- https://stripe.com/blog/connect-front-end-experience : stripes as CSS Grid, CSS 3D, reduced motion, choosing the lightest technique.
- https://stripe.com/blog/globe : why a globe, and "what would you build if you had the time".
- https://summify.io/discover/how-stripe-built-their-new-website-ypzNhw/ : third-party summary of the 2026 redesign talk.
- https://itsnicethat.com/articles/italic-studio-headspace-graphic-design-project-250424 : robes, range of emotions, custom Aperçu.
- https://www.printmag.com/branding-identity-design/headspaces-refreshed-identity-offerings-signal-new-era-of-empowered-well-being/ : smile curves in the type, contrast checks.
- https://nexusstudios.com/work/headspace-case-study/ : scale of the cast: over 150 characters, about 80 minutes of animation.
- https://monzo.com/blog/weve-had-a-little-makeover : palette, type, photography, exaggerated UI, Ragged Edge.
- https://monzo.com/tone-of-voice/ : kindness, magic and wit per channel; when not to joke.
- https://posthog.com/blog/why-os.md : the reason for the desktop metaphor.
- Live pages measured: stripe.com, teenage.engineering (home, /designs, /products/op-1), notbor.ing, family.co, headspace.com, gumroad.com, monzo.com, posthog.com, play.date, poolsuite.net.

Search snippets only: Monzo's shoe story (uxdesign.cc, blocked), Gumroad's launch timing (gumroad.com/blog), PostHog's "boring mode" (posthog.com/handbook/engineering/posthog-com/technical-architecture). Failed: gumroad.com/blog/behind-gumroads-new-design-system (404) and "Exploring Gumroad's New Look" (empty page).
