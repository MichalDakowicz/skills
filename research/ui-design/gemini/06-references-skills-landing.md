# References, UI Agent Skills, and Landing Pages

## Top findings

1. **Extract principles, not pixels, by splitting every reference into 7 measurable layers.** Senior designers avoid flat clones by pulling structural grid, type scale, brightness deltas, density, motion physics, and tone separately—never copying layout + palette + copy from one site.
2. **Existing AI design skills still fail on functional apps, real-data layout breaking, and live visual verification.** Most skills (Anthropic `frontend-design`, `v0`, `Lovable`, `ui-ux-pro-max`) either govern marketing aesthetics without checking rendered pixels or check accessibility without guiding visual direction; only `impeccable`, `taste-skill`, and `emilkowalski/skills` close parts of the render-and-correct loop.
3. **Bans alone produce sterile pages; pair every "don't" with a generative replacement and a trigger.** Both `impeccable` and Anthropic `frontend-design` explicitly state that the user's brief overrides anti-default bans, while `taste-design` and `frontend-design` warn against inventing fake metrics (`99.98% uptime`) just to fill a grid.
4. **Live URLs yield exact tokens; screenshots yield only approximate palettes and topology unless paired with DOM inspection.** Tools like `dembrandt` and Stitch's `extract-design-md` extract computed CSS, hover states, and WCAG pairs from a URL via Playwright/Chrome, whereas static screenshots cause LLMs to hallucinate spacing and hex codes.
5. **The `DESIGN.md` pattern (YAML tokens + prose rationale) is emerging as the shared contract across agents.** Google Labs' `design.md`, `impeccable`, and Emil Kowalski's `learn-taste` all pair exact tokens with *why* rules exist so future edits do not drift.
6. **Combine 3+ references by role—one for topology/layout, one for color/surface, one for type/voice—and resolve conflicts with a primary driver.** Mixing references blindly creates incoherent temperature clashes (e.g., warm neutrals with cool dark surfaces); one reference must own each layer.
7. **On landing pages, 1-second load speed converts 3× higher than 5 seconds and 5× higher than 10 seconds (Portent, 27,000+ landing pages).** Heavy hero animations and unoptimized media destroy more conversion than subtle layout tweaks recover.
8. **Winning landing page heroes match product legibility, not one template.** Across our 10 site captures, Airbnb drops straight into search, Wise puts a live calculator at the fold (and drops lifestyle cards on mobile), Vercel uses a 3-column split around its logo mark, and Linear/Notion/T3 Code lead with crisp product UI.
9. **Separate `Persuade` (landing) copy and motion budgets from `Operate` (daily app) rules.** High-frequency app triggers (opened 100+/day) need 0ms instant response (`emil-design-eng`), whereas marketing heroes spend a single orchestrated motion budget.
10. **Source non-software references by structural problem, not mood.** Print/Swiss grids solve hierarchy and measure; architecture solves wayfinding and zoning; film solves lighting/z-depth and cuts; packaging solves unboxing, restraint, and focal contrast.

---

## A. Following references

### Deconstructing a reference into 7 separable layers
Novice copying lifts nouns (exact card shadows, rounded corners, accent hex); professional deconstruction extracts systemic rules across seven layers:
1. **Structure & topology:** Container width (centered max-width vs. full-bleed), column cadence, asymmetric splits, and how sections transition. Example: Linear (`_captures/linear/1440-light.json`) uses edge-aligned hero copy over a full-bleed app preview; Vercel (`_captures/vercel/1440-light-00.png`) splits the hero into 3 horizontal zones (headline left, iconic mark center, 3-line audience qualifier right) anchored by a 6-logo footer bar.
2. **Type system:** Family count (≤2), display-to-body ratio, weight contrast, tracking, and line length. Measured in `_captures/linear/1440-light.json`: single family `Inter Variable`, display `44px / 590 weight / -0.44px` tracking, body `15px / 24px lh / -0.165px`. In `_captures/wise/1440-light.json`: two contrasting voices—compressed heavy `Wise Sans` (`58px / 800 weight`) paired with `Inter` (`16px / 24px lh`).
3. **Color & surface physics:** Ground polarity, neutral temperature, container-to-ground brightness delta, and border vs. shadow strategy. Anthony Hobday's study of ~100 well-designed sites found container-to-background HSB brightness differences stay within **≤12% on dark** and **≤7% on light** surfaces, with neutrals tinted <5% saturation consistently warm or cool—never mixed. Linear dark mode uses `rgb(8,9,10)` + `1px` inset hairline borders (`rgba(255,255,255,0.08)`), avoiding drop shadows on dark grounds.
4. **Rhythm & spacing:** Mathematical progression (`4/8px` base), outer-to-inner container padding (`outer >= inner`, Hobday), and vertical contrast between section breaks so adjacent bands do not feel monotonous.
5. **Density:** Items per viewport and whitespace ratio (`taste-design` frames this on a 1–10 dial: 1–3 gallery airy, 4–7 daily app balanced, 8–10 cockpit dense).
6. **Motion & response:** Trigger frequency, easing curves (`cubic-bezier(0.23, 1, 0.32, 1)` ease-out for enter vs. 0ms for 100+/day commands in `emil-design-eng`), and whether depth/blur/clip-path are structural or decorative.
7. **Tone & copy:** Sentence vs. title case, concreteness, and whether the brand speaks in claims ("Shipping is hard"), utilities ("Send money globally"), or editorial wit ("Steal our code" in `_captures/t3codes/1440-light-00.png`).

### Separating principle from surface
- **Test every borrowed trait by asking "what job does it do here?"** If a reference uses monospace uppercase labels, ask whether it encodes tabular metadata/code (principle) or just performs a "dev aesthetic" costume (surface).
- **Use Style Tiles / Element Collages as the bridge:** Borrow Samantha Warren's *Style Tiles* and Dan Mall's *Element Collages* before coding whole screens—assemble just the palette, type pairing, button state, and one sample card/control to validate tone without locking into the reference's page layout.
- **Abstract before applying:** Translate `"I like Linear's dark cards"` into `"dark ground (#08090a) + elevated surfaces separated by ≤12% brightness and 1px rgba(255,255,255,0.08) borders instead of drop shadows."`
- **Watch for reference leaking (`impeccable/visualize.md`):** Carrying over a reference's palette, type, and component character is fidelity; copying its hero layout, banner, or content structure verbatim onto a different product is leakage.

### Extracting measurable tokens from references
When converting a reference into implementation tokens (e.g., a W3C DTCG JSON or `DESIGN.md` YAML frontmatter), extract concrete numbers instead of adjectives:
- **Color roles:** Ground, elevated surface (≤7% HSB delta light / ≤12% dark), primary ink, muted ink (tinted from surface hue, ≥4.5:1 contrast), border/hairline, and 1–2 accents.
- **Type scale & measure:** Display font/weight/tracking (`-0.02em` to `-0.04em` on large headings), body font/size/line-height (`≥16px` / `1.5` or `1.4–1.6`), `tabular-nums` on numbers, and `65–75ch` max measure (`craft-floor.md`, `Hobday`).
- **Geometry & depth:** Outer vs. inner radii (`inner = outer - gap`), container padding (`outer >= inner`), button padding (`horizontal ≈ 2 × vertical`, `Hobday`), and elevation mechanism (soft ambient shadow on light vs. hairline border on dark).
- **Motion tokens:** Enter duration (`125–250ms` UI), exit duration (~20% faster than enter), and explicit curves (`cubic-bezier(0.23, 1, 0.32, 1)` ease-out).

### Reading different reference inputs
| Input | What an agent can reliably extract | Failure mode & fix |
|---|---|---|
| **Screenshot / image** | Topology, visual hierarchy, density, relative scale, rough palette, mood | LLMs hallucinate hex codes, exact spacing, and font names. Fix: inspect at full and quarter size (`taste-skill`), sample pixels, or pair with an image-to-code/spec step (`impeccable comp-spec`) before coding. |
| **Live URL** | Exact computed fonts, sizes, tracking, CSS variables, radii, hover states, WCAG pairs | Capturing only 1440px desktop misses responsive collapse; bot walls block headless browsers (e.g. `_captures/revolut/390-light.png`). Fix: run DOM/computed-style extractors (`dembrandt` or Stitch's `extract-design-md`) at desktop + 390px mobile, and open the actual PNGs. |
| **Figma file** | Exact variables, semantic token names, auto-layout spacing, component variants | Reading screenshots of Figma instead of variables loses tokens. Fix: query Figma MCP `get_variable_defs` (tokens/scales) + `get_design_context` (node hierarchy/layout) directly. |
| **Vague phrase** (*"like Linear but warmer"*) | Anchor dimensions + delta axis | Agent guesses "warmer" = Anthropic cream/terracotta default (`#F4F1EA` / `#D97757`). Fix: map the anchor's exact structural traits (high density, hairline borders, tight tracking, crisp typography) and shift *only* the requested axis (replace cool `#08090a` / slate neutrals with warm stone/espresso neutrals `#141210` / `#F6F3EE` and warm amber/ochre accent, keeping the same contrast ratios and surface hierarchy). |

### Combining multiple references without creating a Frankenstein UI
- **Assign one reference per layer ("Mix, Match, and Mask"):** Never take two palettes or two type systems. Example: take *topology/density* from Reference A (Airbnb/Linear), *palette & temperature* from Reference B (Wise/editorial print), and *motion physics* from Reference C (Apple/Emil Kowalski).
- **Resolving conflicts:**
  1. **User brief / product truth wins** over any reference (`impeccable`, `frontend-design`).
  2. **Usability & accessibility floor wins** over style: if a reference uses low-contrast gray-on-color or disables zoom/focus rings, enforce WCAG ≥4.5:1 body / ≥3:1 large text and visible `:focus-visible` while preserving hue family (tint muted text from the surface's hue rather than neutral gray).
  3. **Temperature lock:** If two references clash warm vs. cool neutrals, force all neutrals onto one temperature (`Hobday`).
  4. **Same-axis tie-breaker:** Pick the reference whose use scene (ambient light, user frequency, task complexity) matches the target surface (`Persuade` vs. `Operate`).

### Checking fidelity with side-by-side comparison
- **Paired capture + diff loop:** `impeccable` runs `comp-diff` (`side-by-side.png`, `heatmap.png`, `regions/<id>.png` + `report.json`) and enforces a fresh reviewer (`finish-reviewer`) who inventories the reference/comp *before* reading the builder's summary, checking `TYPE` (letterform character/compression), `MATERIAL` (raster/texture vs. faked CSS), and `GROUND` (sampled pixel temperature/value).
- **Playwright visual regression:** Use `expect(page).toHaveScreenshot({ maxDiffPixelRatio, mask })` in a fixed Docker/CI container to avoid OS font anti-aliasing false positives, masking volatile timestamps/avatars, and testing component-level snapshots alongside full-page renders.
- **Un-anchored review order:** Open screenshots and the reference *before* reading any builder-written token summary (`finish-reviewer.md`)—reading the summary first anchors the reviewer on what the builder intended rather than what pixels actually shipped.
- **Quarter-size & blur squint test (`taste-skill` + inference):** Inspect renders at 25% scale (`look.mjs`) or blurred ~8px: if the primary CTA and headline do not read as the dominant visual anchors, hierarchy failed regardless of clean code.
- **Cross-theme & real-content checks:** Verify both desktop (1440px) and mobile (390px) viewports, `prefers-reduced-motion: reduce`, and worst-case copy lengths (1-letter vs. 80-character titles) before declaring fidelity.

### Finding strong references outside software (when given none)
Following `impeccable/new-work-world.md`, derive 5–7 visual worlds from the product's cultural home—asking *"what did this world look like before the web, and what physical object is it?"*—and keep the category cliché out of the list:
- **Print & Swiss Grid (Josef Müller-Brockmann):** Mathematical column ratios, asymmetric tension, 65–75ch reading measure, and strong typographic hierarchy without boxes or cards (great for SaaS docs, editorial tools, finance).
- **Industrial Design & Braun (Dieter Rams):** Tactile control grouping, matte neutral chassis + single functional accent color (one orange/green action button on stone grey), zero ornament (great for audio, hardware companions, dense developer/productivity apps).
- **Architecture & Wayfinding:** Clear zoning between public overview ("lobby") and deep settings ("back rooms"), persistent landmarks/breadcrumbs, and scale hierarchy (great for multi-pane workspaces and enterprise tools).
- **Film & Cinematography:** Lighting contrast, foreground/midground/background z-depth, rule-of-thirds focal framing, and match-cut spatial transitions (great for onboarding, hero storytelling, and media apps).
- **Packaging & Print Ephemera (labels, tickets, vinyl sleeves, field manuals):** Bold single-face display type, honest tabular specs, die-cut/perforated transitions (see Arc's scalloped transition in `_captures/arc/1440-light-00.png`), and zero filler copy.

---

## B. Existing agent skills and prompts for UI

| Skill / Prompt | Structure & Mechanism | What It Instructs | What Works | What Fails / Gaps |
|---|---|---|---|---|
| **Anthropic `frontend-design`** (`anthropics/skills`) | Single `SKILL.md`, prompt-only. Two-pass workflow: compact token/ASCII plan → self-review → code. | Commit to a bold aesthetic; 1–2 distinct fonts; <80ch line length; spend boldness in one place; plain active copy. Names 5 AI defaults (cream `#F4F1EA` + `#D97757`, dark+acid, broadsheet, SaaS cards, template chrome). | Fast, zero dependencies; helps non-designers escape generic Tailwind gray; strong copy principles ("Publish" → "Published"). | Prompt-only: no browser/DOM check or linting. HN/Reddit critics note it drifts back to templates under complex prompts, pushes scroll-heavy animations & custom controls over platform ergonomics, and ignores React/non-web stacks. |
| **`pbakaus/impeccable`** | `SKILL.md` + 24 sub-commands + 63 deterministic slop rules (`detect`) + Node engine + Playwright screenshot + `comp-diff` + isolated dual-agent `critique` & `finish-reviewer`. | Separates 4 modes (`Persuade`, `Operate`, `Read`, `Experience`); rolls catalog worlds (`concept-seed`) to break ruts; enforces `craft-floor.md` bans; tracks raster provenance (`embed-prompt`). | Highest visual craft floor; catches fake CSS substitutes for raster art; forces real browser verification at desktop + mobile and un-anchored review. | Heavy process ceremony (many phase gates, networked `roll` endpoint); geared heavily toward bespoke marketing/experience builds—heavyweight for quick product feature work. |
| **`emilkowalski/skills`** (`emil-design-eng`, `learn-taste`) | Modular skills + concrete CSS/Motion value tables + `learn-taste` session diff harvester. | Gates animation by frequency (100+/day = 0ms; keyboard = never); bans `ease-in` on enter & `scale(0)`; gives exact curves (`0.23,1,0.32,1`), durations (<300ms), `visibility: hidden` exits. `learn-taste` turns 5 user-correction signals into `DESIGN.md`/lint rules. | Unmatched motion ergonomics and real engineering fixes (retargeting, pointer/hover media queries, interruptibility). `learn-taste` builds durable taste over time. | Narrower scope: focuses on component craft, gestures, and polish rather than whole-page art direction or IA. |
| **`nextlevelbuilder/ui-ux-pro-max-skill`** | `SKILL.md` + Python CLI (`search.py`) querying curated CSV/JSON tables (80 styles, 194 palettes, 74 font pairings, 141 UX rules, 23 stacks) + 3 dials (`variance`, `motion`, `density`). | Priority-ordered UX rules (1. Accessibility → 2. Touch 44px → 3. CLS <0.1 → ... → 10. Charts); persists `MASTER.md` + DTCG `tokens.json`. `density >= 7` triggers app-shell layout. | Great structured lookup across 23 frameworks (including SwiftUI/Flutter/WPF); enforces measurable priorities and persistent token files. | Lookup-table approach can feel mechanical/combinatorial; lacks a built-in screenshot inspection loop to verify rendered output. |
| **`Leonxlnx/taste-skill`** (v2.6) | `design-taste-frontend` + `taste-copywriting` + Stop hook (`gate.mjs`) + `style.mjs` + `look.mjs` Chrome inspector. | 3-second hero clarity; 8+ distinct sections on full sites; study 3 peers; B2 plain copy; quarter-size + full-size browser review; strict anti-fake-data rule. | Strong bridge between copywriting, layout rhythm, and actual Chrome screenshot verification without cloud dependencies. | Opinionated marketing/site bias (8-section quota doesn't fit tools/apps, though dashboards are exempt). |
| **Vercel `web-design-guidelines`** | Thin `SKILL.md` pointing to pinned `command.md` ruleset; outputs terse `file:line` findings. | ~70 concrete implementation checks: `:focus-visible`, `min-w-0` for flex truncation, `tabular-nums`, `text-wrap: balance`, `touch-action: manipulation`, URL state sync, `translate="no"`, hydration safety. | Zero-fluff, high-signal pre-ship quality gate for real web apps. | Zero aesthetic, layout, or copy persuasion guidance—cannot design a page from scratch. |
| **Google `design.md` + `stitch-skills` & `dembrandt`** | Standardized `DESIGN.md` spec (YAML tokens + prose *why*) + `lint`/`diff` CLI + URL extractors (`dembrandt`, `extract-design-md`). | `taste-design` enforces 1 accent (<80% sat), bans `Inter`/pure `#000000`/fake uptime stats/`LABEL // YEAR`; `dembrandt` extracts DTCG, Tailwind `@theme`, WCAG checks, and CI drift gates. | Solves cross-session drift and token extraction from live URLs; `npx @google/design.md lint` checks WCAG mechanically. | `taste-design` relies on blunt universal bans (e.g., banning `Inter` and centered heroes globally, which contradicts Linear's real-world success). |
| **`v0`, `Lovable`, `Bolt` system prompts** | Massive monolithic system prompts focused on framework, routing, DB (Supabase), and tool calling. | `v0`: 3–5 colors max, ≤2 fonts, body ≥14px, `1.4–1.6` lh, no prominent purple, no opposing-temp gradients, real `GenerateImage` assets. `Lovable`/`Bolt`: SEO tags, small components, Vite/WebContainer limits, "beautiful and responsive" platitudes. | Reliable scaffolding and full-stack wiring. | Visual direction is shallow (mostly token caps or vague adjectives); without user references or skills, outputs converge on standard shadcn SaaS kits. |

### What no existing skill does well
1. **Everyday functional app ergonomics + distinct character together:** Compliance tools (`web-design-guidelines`) lack visual character; creative skills (`frontend-design`, `taste-skill`, `impeccable`) optimize for landing/experience pages or add heavy art-direction ceremony that slows down shipping dense daily workflows (navigation, multi-pane layouts, keyboard-first flows, tables, empty/loading/error states, worst-case strings). Only `impeccable/critique-rubric.md` encodes working-memory limits (≤4 visible options per decision point, ≤5 top-level nav items), and it runs only during critique—not during build.
2. **Real-data stress testing during visual verification:** Only `emilkowalski/skills` even lists a `break-ui` concept; almost no design skill systematically tests rendered UI against 1-word vs. 120-character names, 0-item vs. 500-item lists, slow networks, and mid-animation interruption in one loop.
3. **Adaptive reference blending without over-constraining:** No skill smoothly bridges *"user gave 2 URLs + a vague mood"* → *"extract measurable tokens from URLs + resolve conflicts + build + side-by-side verify"* without either copying flatly or ignoring the reference's real tokens.
4. **Honest asset sourcing without stock slop or heavy pipelines:** `v0` assumes `GenerateImage`, `taste-design` falls back to `picsum.photos`, and `impeccable` uses a multi-step `plate` provenance pipeline—no lightweight skill cleanly guides when to use real product UI, CSS/SVG diagrams, or raster media.

---

## C. Landing pages

### Section job and proven order
Across Evil Martians' study of **100+ dev-tool landing pages** and Harry Dry's **10-step conversion framework**, high-converting pages split into two jobs—**earn attention above the fold, earn the sale below it**:
1. **Hero (Above the fold):** Answer *"What is this, who is it for, and why care?"* within **3–5 seconds**, paired with an honest product visual and primary CTA. (Linear, Notion, Wise, T3 Code, and Duolingo all resolve this cleanly in viewport `00`.)
2. **Immediate Trust Block:** Recognizable B2B customer logos (Vercel places 6 enterprise logos at the bottom edge of the hero itself), OR solo-user traction (`★ 108k+ GitHub stars` and MacStories Award in T3 Code's hero; `18,000+ reviews` in Harry Dry's Privy example).
3. **Concrete Value / Features (Problem → Solution):** Evil Martians found listing raw functions is the weakest narrative, and action-oriented hooks ("Ship in seconds") underperform **problem-oriented** stories that name a real user pain before showing the mechanism. Vary section formats across the page—Evil Martians catalogs 9 working layouts: full screenshots + short captions, alternating chess blocks, text + icons (best for non-UI SDKs), scrollable belts, bento grids, tabbed persona/stage switchers (Build / Deploy / Monitor), step-by-step command flows, bespoke rich cards, and short video demos.
4. **"How It Works" / Integrations / Real Outputs:** Essential when "magic" (AI, sync, automation) hides what happens, or when ecosystem compatibility decides adoption.
5. **Deep Social Proof:** Outcome-specific customer quotes with real names/roles/metrics (*"how it changed our workflow"*), not *"Great tool!"* Match proof format to audience: B2B buyers look for recognizable customer logo belts + named engineering leaders (Linear quotes Coinbase's Senior Director in `_captures/linear/1440-light.json`); solo builders look for peer reviews, awards, or star counts.
6. **Pricing / Offer & Risk Reversal:** Keep tiers scannable (2–3 options max, highlighting the default choice) or put transparent starting price + cancellation terms directly in the hero when price is a primary objection (Netflix puts `"Starts at 37 zł. Cancel anytime."` directly under its H1). Anchor price against the cost of the status quo and place risk-reversal copy beside the buy button.
7. **FAQ (Objection Handling):** Reframe lingering buyer blockers (setup effort, migration, security, billing) as direct Q&As rather than dumping unplaced features.
8. **Final CTA + Human Anchor (Optional Founder Note):** Re-state the promised outcome next to the repeat CTA; Evil Martians notes devs convert well on zero-friction terminal/doc CTAs alongside the main signup, while Harry Dry recommends closing consumer/founder-led pages with a short 4-beat founder note (empathy → problem → ownership → outcome).

### Hero types that work (verified across `_captures/`)
- **Headline + Product UI / Interactive Canvas:** Linear (`1440-light-00.png`) and Notion (`1440-light-00.png`) place crisp copy above a large, real UI frame; Linear adds a subtle `"New: Workbench →"` chip without clutter.
- **Live Interactive Utility at the Fold:** Wise (`1440-light-00.png` & `390-light-00.png`) embeds a working currency converter (`2,000.00 PLN → 446.96 EUR`) right at the fold; Airbnb (`1440-light-00.png`) skips hero copy completely and opens straight into the working search bar + photo listings.
- **Asymmetric 3-Zone / Split Brand Sculpture:** Vercel (`1440-light-00.png`) puts headline+CTAs left, luminous geometric mark center, 3-line qualification right, and logos along the bottom; Duolingo (`1440-light-00.png`) puts illustration left and bold claim + stacked 3D buttons right; Revolut (`1440-light-00.png`) overlays a transparent app card directly onto editorial portrait photography.
- **Code / CLI Snippet Hero:** Best for SDKs/libraries where the API *is* the UX (Tailwind, Bun in Evil Martians).
- **Single-Field Email Capture Hero:** Netflix (`1440-light-00.png`) pairs clear pricing with an inline email input + `Get Started >` button, deferring details to onboarding (Harry Dry).

### Showing the product honestly, copy, proof, pricing, and CTAs
- **Show reality over abstract vectors:** Harry Dry and Evil Martians agree: real UI screenshots, clickable demos, or real outputs beat generic isometric illustrations. When generating synthetic demos, label them clearly and never fabricate metrics (`taste-design`, `impeccable`).
- **Copy rules:** Plain, specific language outperforms clever slogans (*"Where your teams plan, build, and review software"* — Linear). Harry Dry identifies 3 reliable headline formulas: (1) explain literally what you do when the product is novel, (2) hook the #1 customer objection when crowded, or (3) own your niche with conviction. Pair with a 1-sentence subtitle explaining *how* it delivers that value, and keep hero copy to ≤1–2 short lines.
- **CTAs:** Emphasize value or concrete outcome over vague `"Submit"`/`"Continue"` (`"Get Started"`, `"Deploy now"`, `"Open an account"`, `"Download for Windows"`). Harry Dry notes 3 high-converting patterns: value-first labels (fulfilling the headline promise), objection-handling microcopy right beside the button (`"No credit card required"`, `"Cancel anytime"`), and inline single-field email capture + CTA (as on Netflix). If offering 2 CTAs (e.g., `Start building` + `View docs` / `Talk to sales`), make the secondary visibly lighter/outlined so they don't compete.

### Mobile and speed
- **Mobile is a layout re-architecture, not a squished desktop:** In `_captures/wise/390-light-00.png`, Wise hides its secondary CTA and lifestyle card so the **live calculator fits inside the first 390px screen**. In `_captures/linear/390-light-00.png`, Linear keeps both CTAs and the crisp app screenshot legible without horizontal overflow.
- **Mobile ergonomics floor (`web-design-guidelines`, `ui-ux-pro-max`):** Minimum `44×44px` touch targets with ≥8px spacing, `touch-action: manipulation` (removes 300ms double-tap delay), `overscroll-behavior: contain` inside drawers/modals, `env(safe-area-inset-*)` on full-bleed screens, and `autoFocus` disabled on mobile so the virtual keyboard doesn't cover the hero.
- **Speed directly multiplies conversion:** Portent's study of 100M pageviews across 27,000+ landing pages (20 sites) found **1-second load times convert 3× higher than 5-second loads and 5× higher than 10-second loads** in B2B lead generation (and e-commerce drops from 3.05% at 1s to 1.12% at 3s). Practical mandates:
  - Defer/async non-critical JS and delay non-essential analytics until `DOM ready` or `Window Loaded` (`Portent`).
  - Self-host or `<link rel="preload" as="font">` critical fonts with `font-display: swap` (`web-design-guidelines`).
  - Compress images to WebP/AVIF, reserve explicit `width`/`height` (`CLS < 0.1`), lazy-load below the fold, and use `fetchpriority="high"` on the hero visual.
  - Prefer muted H.264/AV1 `<video autoplay muted loop playsinline>` with a still fallback over heavy animated GIFs or CPU-bound JS canvas effects (`web-design-guidelines`).

### How to break the standard template and still convert
Standard AI landing pages look identical because they stack *centered H1 → centered subhead → 3 identical icon cards → alternating left/right → 3 pricing cards*. Break the template safely by keeping **comprehension & action clarity fixed** while varying the **carrier and rhythm**:
- **Put the real utility in the hero** (Wise calculator, Airbnb search) instead of explaining it first.
- **Break symmetry above the fold** (Vercel 3-column split, T3 Code split + award laurel + floating provider icons) while keeping a clear top-left-to-CTA reading path.
- **Vary section scale and pacing** (`taste-skill`, `Evil Martians`): follow a tight text hero with a full-bleed product stage, then a dense bento or tabbed showcase, then a quiet founder quote—never repeating the same card padding in every band.
- **Inject voice in microcopy and transitions** (`t3codes` `"Steal our code"`, Arc's handwritten signatures + scalloped tear edge) **without** obscuring what the primary button does.
- **Replace decorative filler with specific proof:** Swap *"Empowering next-gen teams"* + 3 generic icon cards + `"99.98% uptime"` for one specific customer pain, one real screenshot or interactive widget, and one concrete metric or customer quote (`taste-design`, `Evil Martians`).

---

## Decision rules for the skills

- `[ui]` **If** the user gives a vague reference (*"like Linear, but warmer"*), **then** lock the anchor's measurable structure (density, border/shadow strategy, type hierarchy) and shift *only* the named delta (warm stone neutrals + warm accent), keeping contrast ≥4.5:1.
- `[both]` **If** the user provides a live URL as a reference, **then** inspect computed styles/tokens via DOM/Playwright *and* open desktop + 390px mobile screenshots before writing code—never guess hexes or spacing from memory.
- `[both]` **If** the user provides a Figma URL, **then** query variables and layout context via Figma MCP (`get_variable_defs` / `get_design_context`) first instead of eyeballing exported PNGs.
- `[both]` **If** combining multiple references, **then** assign each reference to exactly one layer (layout/topology vs. color/surface vs. typography vs. motion) and lock neutrals to one temperature (warm or cool, <5% saturation).
- `[both]` **If** a reference conflicts with WCAG contrast (≥4.5:1 body, ≥3:1 large) or keyboard focus visibility, **then** preserve the reference's hue family while adjusting lightness/opacity until accessible—never sacrifice legibility for fidelity.
- `[ui]` **If** the user gives no reference, **then** derive 3+ visual directions from non-software domains in the subject's world (print, architecture, industrial hardware, film, packaging) and ban the category's default template from the options.
- `[functional]` **If** an element is triggered >100 times/day or via keyboard shortcut (command palettes, tabs, quick actions), **then** use 0ms instant transitions; reserve easing (`cubic-bezier(0.23, 1, 0.32, 1)`, 125–250ms) for pointer-driven popovers/drawers and rare states.
- `[ui]` **If** building a dark-mode surface, **then** separate elevated containers using ≤12% HSB brightness steps and `1px` translucent borders (`rgba(255,255,255,0.08)`) instead of drop shadows.
- `[both]` **If** styling nested rounded containers, **then** set `innerRadius = max(0, outerRadius - paddingGap)` and keep `outerPadding >= innerPadding`.
- `[ui]` **If** designing a landing page hero, **then** ensure a 3-second stranger test passes (clear offer + who + concrete next action + honest product visual/utility), cap hero copy to 1 headline + 1 short subhead, and never invent fake stats or customer quotes.
- `[ui]` **If** adapting a landing page to 390px mobile, **then** prioritize placing the headline, primary CTA, and core interactive utility/product visual in the first viewport—dropping secondary badges or decorative photos rather than pushing the product below 2 scrolls.
- `[both]` **If** a rendered page is ready for review, **then** inspect desktop and mobile captures side-by-side against the brief/reference at both 100% and ~25% scale before reporting done, testing worst-case text lengths and `prefers-reduced-motion`.
- `[functional]` **If** designing an `Operate` screen (dashboard, settings, workflow tool), **then** cap simultaneous visible choices at ≤4 per decision point and ≤5 top-level nav items, hiding secondary options behind progressive disclosure rather than flat grids.
- `[ui]` **If** a landing page has 3+ feature sections, **then** vary the layout format between adjacent sections (e.g., full-bleed UI → bento grid → tabbed workflow → quiet quote) instead of repeating identical card rows.
- `[both]` **If** user corrections establish a recurring visual preference across components (e.g., shadow vs. border, duration, spacing), **then** record the rule *with its why* in `DESIGN.md` (or a lint check) so later sessions do not regress.
- `[ui]` **If** a landing page hero uses two CTAs (e.g., primary signup + secondary docs/demo), **then** style the primary action solid with high contrast and the secondary outlined/ghosted so they never compete visually (`Evil Martians`).
- `[ui]` **If** pricing or free-trial terms are a top buyer objection, **then** surface the starting price or risk reversal (`"No credit card required"`, `"Cancel anytime"`) directly beside the hero CTA or pricing button rather than burying it in footnotes (`Netflix`, `Harry Dry`).
- `[functional]` **If** rendering truncated text inside flex or grid containers, **then** apply `min-w-0` on the flex child and test with both 1-word and 80+ character inputs (`web-design-guidelines`, `emilkowalski/skills`).
- `[both]` **If** using icons alongside text labels, **then** lower the icon's contrast/opacity slightly relative to the label so the icon supports rather than outweighs the typography (`Hobday`).

---

## Disagreements and open questions

1. **Centered vs. Asymmetric Heroes:** Evil Martians found most high-performing 2025 dev-tool pages use centered heroes because they are stable and fast to ship, whereas `taste-design` bans centered heroes whenever variance > 4. *Synthesis:* Centered works when paired with a standout live demo/product frame (Linear, Wise, Notion); asymmetric splits (Vercel, T3 Code, Duolingo) differentiate better when the UI alone isn't self-explanatory.
2. **Hard Bans (`Inter` / Serifs / Shadows) vs. Context-First Design:** `taste-design` bans `Inter`, serifs in dashboards, and all purple/neon globally; Anthropic `frontend-design` and `impeccable` treat these only as unchosen defaults that a user brief or product fit can legitimately earn (e.g. Linear succeeds using `Inter Variable`).
3. **Inline vs. Separate Visual Verification:** `impeccable` insists on spawning an isolated fresh-eyes reviewer agent (`fork_turns: 0`) because the builder suffers from attention gravity; `taste-skill` uses an inline Stop hook (`look.mjs`). Needs testing on cost/latency vs. catch rate in `ui-design` vs. `functional-ui-design`.
4. **How much upfront ceremony fits `functional-ui-design`?** `impeccable`'s multi-phase `concept-seed` + image-comp + plate pipeline shines on brand/landing pages (`Persuade`), but feels overbuilt when adding a settings table or filter drawer to an existing SaaS app (`Operate`).

---

## Sources

- https://raw.githubusercontent.com/anthropics/skills/main/skills/frontend-design/SKILL.md — Anthropic's two-pass planning workflow, 5 named AI visual defaults, and plain-copy rules.
- https://raw.githubusercontent.com/pbakaus/impeccable/main/.agent/skills/impeccable/SKILL.md — Impeccable's 4 surface modes, 24 commands, and workflow architecture.
- https://raw.githubusercontent.com/pbakaus/impeccable/main/.agent/skills/impeccable/reference/new-work-world.md — Method for deriving 7 non-cliché visual worlds from a subject's culture and running challengers.
- https://raw.githubusercontent.com/pbakaus/impeccable/main/.agent/skills/impeccable/reference/visualize.md — Comp-led exploration, reference-leaking guardrails, and raster-vs-CSS plate provenance.
- https://raw.githubusercontent.com/pbakaus/impeccable/main/.agent/skills/impeccable/reference/craft-floor.md — Mechanical craft floor and distinction between category defaults vs. hard bans.
- https://raw.githubusercontent.com/pbakaus/impeccable/main/.agent/skills/impeccable/reference/degraded/finish-reviewer.md — Side-by-side fidelity audit matrix (`TYPE`, `MATERIAL`, `GROUND`, `comp-diff`) and disposition rules.
- https://raw.githubusercontent.com/pbakaus/impeccable/main/.agent/skills/impeccable/reference/critique-rubric.md — Cognitive load checklist, ≤4 working-memory rule, and Nielsen heuristic 0–4 scoring rubric.
- https://raw.githubusercontent.com/pbakaus/impeccable/main/.agent/skills/impeccable/reference/mode-persuade.md — Rules separating real interactive `Persuade` openings from decorative "pictures of a world".
- https://raw.githubusercontent.com/pbakaus/impeccable/main/.agent/skills/impeccable/reference/extract.md — Workflow for consolidating 3+ repeated UI patterns into semantic tokens and shared components.
- https://raw.githubusercontent.com/emilkowalski/skills/main/skills/emil-design-eng/SKILL.md — Frequency-gated animation rules, exact cubic-bezier easings, durations, and exit mechanics.
- https://raw.githubusercontent.com/emilkowalski/skills/main/skills/learn-taste/SKILL.md — Extracting durable `DESIGN.md` rules and lint checks from 5 user-correction signals.
- https://raw.githubusercontent.com/nextlevelbuilder/ui-ux-pro-max-skill/main/.claude/skills/ui-ux-pro-max/SKILL.md — Priority-ranked UX rules, 3 design dials (`variance`, `motion`, `density`), and DTCG token output.
- https://raw.githubusercontent.com/Leonxlnx/taste-skill/main/skills/taste-skill/SKILL.md — 3-second hero clarity, 8-section landing quota, and Chrome quarter-size/full-size inspection.
- https://raw.githubusercontent.com/Leonxlnx/taste-skill/main/skills/taste-copywriting/SKILL.md — Plain-language UI/landing copy rules, label-alone checks, and no-invented-proof rules.
- https://raw.githubusercontent.com/vercel-labs/web-interface-guidelines/main/command.md — ~70 terse `file:line` compliance checks for accessibility, focus, touch, performance, and i18n.
- https://raw.githubusercontent.com/google-labs-code/design.md/main/README.md — `DESIGN.md` YAML+prose format spec with `lint` (WCAG) and `diff` CLI checks.
- https://raw.githubusercontent.com/google-labs-code/stitch-skills/main/plugins/stitch-design/skills/extract-design-md/SKILL.md — Reverse-engineering `DESIGN.md` from source code or live URLs via headless Chrome.
- https://raw.githubusercontent.com/google-labs-code/stitch-skills/main/plugins/stitch-utilities/skills/taste-design/SKILL.md — Opinionated Stitch design rules (1 accent <80% sat, no fabricated stats, asymmetric high-variance heroes).
- https://raw.githubusercontent.com/dembrandt/dembrandt/main/README.md — Playwright CLI/MCP extracting live URLs into DTCG, Tailwind `@theme`, shadcn, WCAG, and CI drift gates.
- https://raw.githubusercontent.com/x1xhlol/system-prompts-and-models-of-ai-tools/main/v0%20Prompts%20and%20Tools/Prompt.txt — `v0`'s built-in color/font/gradient limits (3–5 colors, ≤2 fonts, no prominent purple).
- https://raw.githubusercontent.com/x1xhlol/system-prompts-and-models-of-ai-tools/main/Lovable/Agent%20Prompt.txt — Lovable's Vite/Tailwind/Supabase workflow and automated SEO requirements.
- https://raw.githubusercontent.com/x1xhlol/system-prompts-and-models-of-ai-tools/main/Open%20Source%20prompts/Bolt/Prompt.txt — Bolt's WebContainer stack constraints and database/component scaffolding rules.
- https://anthonyhobday.com/sideprojects/saferules/ — Measurable visual rules (≤12% dark / ≤7% light container delta, nested radii, dark-mode border vs. shadow).
- https://evilmartians.com/chronicles/we-studied-100-devtool-landing-pages-here-is-what-actually-works-in-2025 — Empirical breakdown of 100+ dev-tool landing pages (section order, hero visuals, storytelling).
- https://marketingexamples.com/landing-page/guide — Harry Dry's 10-part above/below-the-fold conversion framework and CTA copy patterns.
- https://www.portent.com/blog/analytics/research-site-speed-hurting-everyones-revenue.htm — Site speed conversion study (27,000+ landing pages, 1s vs. 5s/10s conversion drop-off).
- Local captures `C:/skills/research/ui-design/_captures/{linear,vercel,wise,duolingo,t3codes,arc,notion,revolut,airbnb,netflix}/` — Inspected 1440px/390px screenshots and `linear`/`wise` computed style JSONs.
