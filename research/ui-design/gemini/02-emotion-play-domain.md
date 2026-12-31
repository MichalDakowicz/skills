# Emotion, Play, and Domain Fit in UI Design

## Top findings

1. **Usability is the gatekeeper of emotion, not its rival.** Under Aarron Walter's hierarchy and NN/g's delight model, surface embellishments (mascots, confetti, witty copy) fail and breed resentment unless the product is already functional, reliable, and usable; deep delight comes from frictionless flow, while the aesthetic-usability effect makes clean visuals buy patience rather than pardon broken workflows.
2. **Frequency kills surface delight faster than bad taste does.** By the 100th use, blocking or slow animations turn into speed bumps; IBM Carbon solves this by splitting motion into fast *productive* motion (`70–150 ms` for repeated controls) and rare *expressive* motion (`240–400 ms+` for major milestones), matching what we measured in `_captures/` (Linear and Vercel at `100–150 ms` vs. Duolingo at `300–500 ms`).
3. **Stress flips every playful rule into hostility.** In health, money loss, grief, and frequent error states, Mailchimp's rule ("users have stopped smiling") and Eric Meyer's *Inadvertent Algorithmic Cruelty* show that cheerful defaults, celebration confetti, and witty puns feel like mockery; designers must design for *stress cases* first and default automated retrospectives or alerts to opt-in and calm technology.
4. **Lowering streak friction beats raising ambition for habit retention.** Duolingo found that tying streaks to "intense" daily goals prevented ~40% of 2-day active learners from starting a streak; decoupling the streak to require just one lesson boosted 7+ day streaks by over 40% and Day-14 retention by 3.3%, with 7-day streakers 2.4x more likely to return the next day.
5. **White-hat vs. black-hat motivation determines whether users stay or resent you.** Yu-kai Chou's Octalysis framework distinguishes empowering top drives (meaning, mastery, creativity) from pressuring bottom drives (scarcity, unpredictability, loss aversion); over-reliance on black-hat loops crosses into Deceptive.design categories (*Addictive design*, *Confirmshaming*, *Nagging*, *Currency confusion*) and triggers user exit once pressure lifts.
6. **Mascots work best as silent emotional punctuation, not chatty narrators.** Mailchimp's rule for Freddie ("smiles, winks, and sometimes high-fives, but he does not talk") avoids Clippy-style irritation while preserving brand warmth in empty states and rare wins.
7. **Playfulness is safe in high-trust domains when contained to non-critical surfaces.** Wise breaks the "navy-suit bank" cliché using vibrant lime (`rgb(159, 232, 112)`) and bold display type while keeping transfer math sober, tabular, and transparent upfront; T3 Code pairs `#000` dev-tool restraint with tilted floating app icons and `"Steal our code"` copy.
8. **Tone of voice produces measurable shifts in perceived friendliness without changing layout.** NN/g's 4-dimension model (formal/casual, serious/funny, respectful/irreverent, matter-of-fact/enthusiastic) shifted user Likert ratings by 0.5–1.0 points (*p* < 0.05) on otherwise identical pages—proving copy is a primary UI parameter, not garnish.
9. **Age and culture invert "universal" defaults for density, play, and metaphors.** NN/g finds children 3–12 reject designs aimed even one school grade below them and require distinct 3–5 / 6–8 / 9–12 tiers; adults 25–60 lose web-use speed at ~0.8%/year and blame themselves for low-contrast, tiny-target UIs; Chinese users reject sparse Western minimalism as lacking substance yet still suffer errors from excessive clutter; Duolingo's "on fire" idiom failed cross-culturally until replaced with a phoenix mascot.
10. **Delight decays along the Kano curve.** Today's *Attractive* delighter (dark mode, instant optimistic UI, haptic confirmation) becomes tomorrow's *One-dimensional* expectation and next year's *Must-be* baseline, requiring continuous reassessment rather than permanent novelty.

---

## 1. Emotional Design Foundations: Norman, Walter, and Kano

### Don Norman's Three Levels & the Aesthetic-Usability Effect

Human brains process interfaces simultaneously across three levels (Norman, 2003):
- **Visceral (immediate gut reaction):** Driven by colour, shape, texture, and initial polish. Kurosu & Kashimura (1995) demonstrated that apparent usability correlates more strongly with apparent beauty than with inherent usability; Sonderegger & Sauer (2010) showed in lab testing of functionally identical mobile phones that the more attractive prototype yielded higher perceived usability and faster task completion times.
  - Shape & colour semantics: Demirbilek & Sener (2003) note rounded, smooth forms signal comfort and friendliness, while sharp, angular forms cue tension or precision; warm hues (`red`, `yellow`, `orange`) arouse energy and action, whereas cool hues (`blue`, `green`) cultivate trust and calm.
- **Behavioral (experience during use):** Driven by responsiveness, feedback clarity, and task competence. Positive emotional cues plus usable feedback build user self-efficacy (Buker et al., 2024).
- **Reflective (meaning and identity after use):** Driven by brand prestige, personal narrative, and how the product makes the user feel about themselves. Even an end-of-life product can honour this level: Arc's deprecation page (`_captures/arc`) uses warm editorial light type (`ABC Oracle` weight `350`), handwritten team signatures around a scalloped dark card, and calm gratitude instead of a cold `410 Gone` notice.

### Aarron Walter's Hierarchy & NN/g Surface vs. Deep Delight

Walter adapts Maslow's pyramid strictly bottom-up: **Functional → Reliable → Usable → Pleasurable**. You cannot skip tiers. Alongside Norman's three levels, Patrick W. Jordan's *Four Pleasures* (cited in Wikipedia's *Emotional Design* entry) explain how products generate positive emotion:
- **Physio-pleasure:** Sensory delight from touch, sound, and tactile response (e.g., crisp button presses, haptics).
- **Socio-pleasure:** Enjoyment from connection with others (shared milestones, reaction animations).
- **Psycho-pleasure:** Satisfaction from completing a task smoothly with minimal cognitive friction.
- **Ideo-pleasure:** Alignment with personal values and aesthetics (craft, ethical restraint, sustainability).

NN/g splits UI delight into two operational modes:
- **Surface delight:** Isolated embellishments—micro-animations, witty microcopy, illustrations, sound cues. Effective only once the base holds; on slow or broken sites (e.g., NN/g's case studies of *The Clove Club* and *Ithaca Bakery*, where heavy animations and cryptic navigation stalled basic tasks), surface flair turns into resentment due to human **negativity bias**.
- **Deep delight:** Holistic immersion ("flow"), where the interface acts like a surgeon's knowledgeable assistant—handing the right tool at the exact moment needed without getting in the way (e.g., Unroll.me's three-action inbox triage, or Yelp surfacing advanced controls only on hover/map toggle).

### Kano Model Dynamics

Noriaki Kano classifies product attributes into five buckets:
1. **Must-be:** Baseline expectations (working undo, legible error text, safe checkout). Present = neutral; absent = severe anger.
2. **One-dimensional:** Linear satisfaction (speed, reliability, clarity). Faster = happier.
3. **Attractive (Delighters):** Unexpected positives (a birthday balloon animation in Messages, an occasional celebratory sprite). Absent = neutral; present = strong joy.
4. **Indifferent:** Unnoticed internals.
5. **Reverse:** Features whose *presence* causes dissatisfaction—e.g., bloated extra controls for simple-tool users, or forced playful pleasantries when a user wants fast resolution.

Crucially, **Attractive delighters decay into One-dimensional features and eventually Must-be baselines** (e.g., dark mode, inline password validation, instant search).

---

## 2. Delight That Survives the 100th Use vs. Delight That Annoys

The core trap in UI delight is designing for the **1st impression demo** instead of the **100th daily repetition**.

| Dimension | Survives the 100th Use | Annoys by the 10th Use |
| :--- | :--- | :--- |
| **Motion timing** | Carbon `productive` tokens: `70 ms` (buttons/toggles), `110 ms` (fades), `150 ms` (small expansions), using `cubic-bezier(0.2, 0, 0.38, 0.9)`. Linear and Vercel transitions sit at `100–150 ms`. | Blocking `400–700 ms` entrances on daily modals, drawers, or list saves; bouncy overshoot on every hover. |
| **Celebration** | Non-blocking peripheral feedback + Undo (Asana's bottom-left confirmation toast with Undo, plus a *sporadic* flying unicorn that never blocks the next click). | Full-screen confetti, modal popups, or forced wait animations on routine task completion. |
| **Copy** | Crisp verbs (`Save`, `Send money`); dry wit reserved for empty states, release notes, or non-critical secondary links. | Cute synonyms on primary navigation, jokes in recurring errors, or `"Oops! Something went wrong"` on failed saves. |
| **Sound** | Narrow-band, soft transients (Slack's rounded chimes, Stripe's crisp confirmation ping), ascending pitch for success / soft dull thud for error (Duolingo), plus global mute. | Loud startup/click chimes, harsh high frequencies in headphones, or unmutable workplace audio. |
| **Haptics** | Apple HIG system semantics mapped 1:1 to causality (`success`, `warning`, `failure`, light/medium impact) only on moments needing tactile confirmation. | Vibrating on every scroll tick, hover, or routine keystroke—numbing tactile signal value. |
| **Easter eggs** | Outside the critical path (command palette commands, subtle secondary CTA copy like T3 Code's `"Steal our code"` next to OS downloads). | Hidden labels, mystery-meat navigation, or randomized layout shifts (parodied by NN/g's April Fools' piece on "forced exploration"). |

### IBM Carbon Motion Split (Ready-to-Use CSS Tokens)

Reserve `expressive` motion exclusively for rare milestones, onboarding, or major state changes; keep repeated work in `productive`:

```css
:root {
  /* Repeated UI controls (survives 100th use) */
  --ease-productive-standard: cubic-bezier(0.2, 0, 0.38, 0.9);
  --ease-productive-exit: cubic-bezier(0.2, 0, 1, 0.9);
  --dur-micro: 110ms;
  --dur-panel: 150ms;

  /* Rare milestones, empty-state reveals, primary hero moments */
  --ease-expressive-standard: cubic-bezier(0.4, 0.14, 0.3, 1);
  --dur-milestone: 400ms;
}
@media (prefers-reduced-motion: reduce) {
  * { transition-duration: 0.01ms !important; animation-duration: 0.01ms !important; }
}
```

### Mascots, Streaks, and Celebrations

- **The Silent Mascot Rule (Mailchimp):** *"Freddie smiles, winks, and sometimes high-fives, but he does not talk. Don't write in his voice."* Use mascots as visual emotional anchors in onboarding, empty states, and rare milestones—never as talking popups blocking input.
- **Streak Architecture (Duolingo A/B Evidence):** Learners who hit a 7-day streak are **2.4x** more likely to return the next day. Earlier, Duolingo required users to hit their daily XP goal to keep a streak, which blocked ~40% of two-day-active "intense goal" learners from ever forming a streak. **Separating the streak (1 lesson = streak extended) from the daily goal** raised Day-14 retention by **3.3%**, raised daily learners on a 7+ day streak by **over 40%**, and pushed 7+ day streakers from ~1/3 to over half of daily learners.
- **Humane Streak Guardrails:** Pair streaks with Streak Freezes, grace periods, and zero-shame welcome-back states so missed days don't trigger permanent abandonment.

---

## 3. Ethics of Gamification, Stress Cases, and Calm Technology

### White-Hat vs. Black-Hat Gamification (Yu-kai Chou's Octalysis)

Chou maps motivation across 8 Core Drives. The top drives are **White Hat** (*Epic Meaning & Calling*, *Development & Accomplishment*, *Empowerment of Creativity & Feedback*): users feel capable and in control. The bottom drives are **Black Hat** (*Scarcity & Impatience*, *Unpredictability & Curiosity*, *Loss & Avoidance*): they trigger urgency and obsession, often leaving users anxious or resentful once they step away. Meanwhile, **Left-Brain (extrinsic)** rewards (points, coupons) suffer post-removal motivation drops below baseline, whereas **Right-Brain (intrinsic)** loops (creativity, social relatedness) sustain themselves.

### Deceptive Design Red Lines (Deceptive.design Taxonomy)

When playfulness crosses into coercion, it falls into actionable legal/ethical violations cataloged by Harry Brignull's Deceptive.design:
- **Addictive design:** Exploiting late-night streak anxiety or slot-machine variable rewards to force compulsive checking.
- **Confirmshaming:** Guilt-tripping decline buttons (`"No thanks, I prefer paying full price"`).
- **Currency confusion:** Hiding real-money cost behind gems, coins, or streak-repair tokens.
- **Forced action & Nagging:** Mandatory spin-the-wheel popups or repeated interruptions to accept upsells/notifications.
- **Hard to cancel:** Using loss-aversion warnings about erased streaks or badges to obstruct subscription cancellation.

### Designing for Stress Cases, Grief, and Errors

Eric Meyer (*Inadvertent Algorithmic Cruelty*, 2014) showed how Facebook's automated *"Here's what your year looked like!"* festive confetti banner surfaced a photo of his daughter who had died earlier that year—because engagement-weighted algorithms are "thoughtless."
- **Never auto-celebrate personal history:** Require explicit opt-in (`"Preview your year?" Yes / Not now / Never`) before rendering automated memory cards or retrospectives, and honour `"Never"` permanently.
- **NN/g Error-Message Rules:** Place errors directly next to the offending field; never rely on colour alone; avoid premature validation on empty focus-blur; preserve all user input so they never retype; offer one-click suggestions (e.g., ZIP-to-city fix); and **ban blaming words** (`invalid`, `illegal`, `incorrect`). Reserve whimsical downtime art (Twitter's *Fail Whale*) strictly for rare, low-stakes total outages where data and money are safe.

### Calm Technology in High-Stakes Contexts (Amber Case)

In healthcare, finance, and crisis tools, attention is scarce and adrenaline is high. Apply Amber Case's principles:
1. **Use the periphery:** Surface ambient status lights, quiet trend lines, or subtle badges instead of screaming red banners for routine variance.
2. **Status Tone vs. Status Shout:** Use soft non-intrusive updates for normal state changes; reserve blocking modals (*Status Shouts*) strictly for irreversible deletion, security threats, or true clinical/financial emergencies.
3. **Work even when failing:** Degrade gracefully offline or under server loss (show cached balances/records with timestamps instead of locking users out behind a cryptic error modal).
4. **Deliberate friction for irreversible risk:** Slow down large money transfers or destructive actions with calm, explicit confirmation summaries rather than one-tap gamified buttons.

---

## 4. Brand Personality to Concrete UI Parameters

Combine **Jennifer Aaker's 5 Brand Personality Dimensions** (*Sincerity, Excitement, Competence, Sophistication, Ruggedness*) with **NN/g's 4 Tone of Voice Dimensions** (*Formal–Casual, Serious–Funny, Respectful–Irreverent, Matter-of-fact–Enthusiastic*) and **2–3 anti-tone words** (e.g., *"authoritative without being pedantic"*), then map directly into tokens. Values below are anchored in the 10 `_captures/` sites; cross-archetype defaults are `(inference)`:

| Personality Archetype | Radius Tokens | Font & Weight | Colour & Surface | Motion Character | Copy Tone | Density |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **Competence / Precision** *(Linear, Vercel)* | `4–8 px` controls (`6 px` dominant); `9999 px` only on tiny pills | Neutral sans (`Inter Variable`, `GeistSans`), `400–510` | Deep `#08090a` or `#fff`, `1px` hairline borders, 1 restrained accent | `100–150 ms` ease-out; zero overshoot (`productive`) | Matter-of-fact, terse, zero exclamation marks | Medium-high; compact rows, keyboard-first |
| **Sincere / Warm Utility** *(Notion, Airbnb)* | `8–12 px` cards (Notion), `14–20 px` photo cards (Airbnb); `9999 px` CTAs | Humanist grotesk (`Die Grotesk 420`, `Cereal 400/700`) | Warm paper `#f6f5f4` or `#fff` + warm accent (`#ff385c`) | `180–250 ms` smooth ease (`cubic-bezier(0.2,0,0,1)`) | Casual, plainspoken, encouraging, dry warmth | Medium; generous breathing room |
| **Challenger Competence** *(Wise, Revolut, T3 Code)* | `10 px` buttons & `25%` squircles (T3); `9999 px` pills (Wise/Revolut) | Strong geometric/inter (`600` Wise, `500` Aeonik) | High-contrast dark/forest (`rgb(22,51,0)`) + electric accent (`#9fe870`) | Dual speed: `150–180 ms` buttons; `550 ms` spring overshoot on decorative tiles | Confident, transparent, lightly irreverent (`"Steal our code"`) | Medium; clean hero + dense proof cards |
| **Excitement / Playful** *(Duolingo)* | `12 px` chunky `48 px`-tall 3D-lipped buttons | Bold rounded (`duolingo-sans 700` across UI) | High-saturation primaries (`#58cc02`, `#1cb0f6`) on `#fff` | `300–500 ms` expressive spring (`cubic-bezier(0.22,1,0.36,1)`) | Casual, enthusiastic, celebratory, mascot-led | Low; single clear action per viewport |
| **Sophisticated / Editorial** *(Arc farewell, luxury)* | `0–8 px` frames; `60 px` pill CTAs on Arc | Light/book editorial (`ABC Oracle 350`, serif display) | High-contrast ink/paper, muted alphas (`rgba(0,0,0,0.03)`) | `250–700 ms` unhurried fades (`farewell-fade-in 0.7s`) | Respectful, reflective, unhurried | Low; spacious editorial framing |

### Example: Translating Two Emotional Targets into Token Blocks

```css
/* Target A: Competence / Precision (Dev tool, Fintech core, Legal) */
[data-personality="precision"] {
  --radius-control: 6px;
  --radius-card: 8px;
  --font-weight-ui: 450;
  --font-weight-heading: 600;
  --dur-hover: 110ms;
  --dur-panel: 150ms;
  --ease-ui: cubic-bezier(0.2, 0, 0.38, 0.9);
  --play-level: 1;
}

/* Target B: Excitement / Playful (Consumer EdTech, Kids, Light Social) */
[data-personality="playful"] {
  --radius-control: 12px;
  --radius-card: 16px;
  --font-weight-ui: 700;
  --font-weight-heading: 800;
  --dur-hover: 200ms;
  --dur-milestone: 400ms;
  --ease-ui: cubic-bezier(0.22, 1, 0.36, 1);
  --play-level: 4;
}
```

---

## 5. Domain Emotion & Playfulness Matrix (15 Domains)

| Domain | What Users Fear | What They Want to Feel | Visual Direction | Motion Character | Play (0–5) | Safe Way to Break the Cliché |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **Banking / Fintech** | Losing money, hidden fees, fraud, lockouts | Safe, in control, respected, unfooled | High-contrast ink/paper or deep forest/navy, `tabular-nums`, upfront fee math | Deterministic `120–180 ms`; deliberate friction on large sends | 1 | Use Wise's electric lime + forest green or Revolut lifestyle framing while keeping calculators dead-sober |
| **Health / Medical** | Misdiagnosis, panic, stigma, privacy leaks | Calm, cared for, understood, unhurried | Warm off-whites, muted sage/slate, >=16 px type, zero flashing non-emergency reds | Gentle `250–350 ms` ease; zero bounce or startling shakes | 0–1 | Swap sterile hospital blue for warm paper tones and calm peripheral status indicators |
| **Dev Tools** | Lock-in, latency, breaking prod, bloat | Fast, sharp, competent, unblocked | `#08090a` dark or stark light, `4–8 px` radii, monospace metadata, `1px` hairlines | Snap-fast `70–150 ms`; instant optimistic UI (`Linear`, `Vercel`) | 1–2 | Keep the app workspace surgical; put dry wit in marketing/empty states (T3 Code's `"Steal our code"`) |
| **Kids (3–12)** | Confusion, failure, feeling "babied" | Capable, delighted, curious, rewarded | Big touch targets, high chroma, concrete spatial metaphors; strict 3–5 / 6–8 / 9–12 tiers | Expressive, bouncy, multi-sensory (kids actively expect sound + animation) | 5 | Replace noisy rainbow clutter with tactile storybook craft, clear audio cues, and zero ad traps |
| **Education / Learning** | Looking foolish, boredom, quitting | Progressing, clever, encouraged | Clean `#fff` ground + bright anchor accent, chunky `12 px` controls, clear tracks | Expressive `300–450 ms` on milestones; fast `120 ms` on quiz answers | 4 | Decouple 1-lesson habit streaks from daily goals and transform the mascot on milestones |
| **Notes / Knowledge** | Losing thoughts, retrieval chaos, clutter | Clear-headed, creative, organised | Warm paper `#f6f5f4`, subtle `8 px` cards, low-chrome canvas, `400–450` body weight | Quiet `150–200 ms` fades; smooth drag/reorder physics | 2 | Support user-owned warmth (covers, emoji icons like Notion) without forcing mascot chatter onto writing |
| **Travel / Hospitality** | Scams, hidden fees, stranded plans | Excited, reassured, welcomed | Rich photography, `14–20 px` rounded cards, warm coral/terracotta accents, upfront totals | Smooth `250 ms` card/map transitions (`cubic-bezier(0.2,0,0,1)`) | 3 | Pair tactile 3D category icons (Airbnb) with hyper-scannable date/price cards over generic banners |
| **Streaming / Media** | Choice paralysis, spoilers, buffering | Immersed, anticipated, relaxed | Dark cinema `#000`/`#232323`, poster-first grid, minimal chrome, crisp red/white CTAs | Smooth `200–250 ms` poster scale & quiet preview fades | 3 | Offer mood-driven ambient transitions instead of auto-playing loud trailers on hover |
| **E-commerce** | Bad fit, surprise shipping, remorse | Confident, inspired, fairly treated | Crisp product photos, upfront shipping/return rules, subtle wishlist feedback | Crisp `150–200 ms` cart/heart micro-confirmations | 2–3 | Replace fake countdown timers with honest stock counts and tactile size/comparison helpers |
| **Legal / Compliance** | Missing a clause, liability, dense jargon | Protected, certain, unconfused | Stark paper contrast, structured hierarchy, `4–6 px` corners, generous line height | Minimal `100–150 ms` validation; zero decorative motion | 0 | Break stuffy serif walls with plain-English margin summaries and inline clause-diff previews |
| **Games** | Unfair loss, grind, pay-to-win | Immersed, powerful, in flow | Diegetic HUD, bold silhouette hierarchy, cohesive world palette & custom display | Tuned game-feel springs, anticipation/follow-through, synced audio + haptics | 5 | Break hyper-saturated slot-machine UI with calm typographic menus outside active play |
| **Productivity / Tasks** | Overwhelm, missed deadlines, nagware | In flow, accomplished, unburdened | Low-distraction neutrals, crisp status pills, keyboard shortcuts, compact rows | `100–150 ms` list actions + rare non-blocking celebration (Asana unicorn) | 2 | Celebrate completion via gentle undo toast + rare surprise instead of guilt-tripping red overdue badges |
| **Social / Messaging** | Harassment, silence, privacy slip | Connected, expressive, safe | Conversational bubbles, live presence, warm neutrals + expressive reaction accents | Snappy `150 ms` send + playful typing/reaction springs | 3–4 | Give explicit opt-outs for public vanity counts and automated memories while keeping 1:1 warmth |
| **Creative Tools** | Losing work, tool fighting intent | Expressive, fluid, limitless | Neutral grey/dark chrome (`#1e1e1e`/`#f5f5f5`) so user artwork owns all colour | Zero-latency `60fps` canvas; `100 ms` tool switches | 2–3 | Put playfulness into live brush/shader previews and subtle haptics rather than loud toolbars |
| **Government / Civic** | Dead ends, rejection, losing forms | Respected, guided, un-intimidated | WCAG AAA contrast, `16–18 px+` body text, explicit step trackers, zero visual noise | Near-zero (`100 ms` focus/validation); `prefers-reduced-motion` default | 0 | Break bureaucratic coldness with warm plain-English guidance and forgiving input parsing (hyphens/spaces) |

*(Play 0–5 ratings and cliché-breakers synthesize NN/g, Calm Tech, Meyer, and `_captures/` observations and are `(inference)`.)*

---

## 6. Microcopy, Voice, Age, and Culture

### Microcopy and Voice Control (Mailchimp & NN/g)

- **Voice stays constant; tone adapts to user emotion.** In NN/g's empirical study (50 participants, 4 industries), shifting only copy across the 4 tone dimensions on identical layouts shifted user friendliness/formality ratings by **0.5–1.0 points on a 5-point Likert scale** (*p* < 0.05).
- **Error tone progression (NN/g):**
  - *Formal, serious, matter-of-fact:* `"We apologize, but we are experiencing a problem."` (banking, legal, health)
  - *Casual, respectful, matter-of-fact:* `"We're sorry, but we're experiencing a problem on our end."` (dev tools, SaaS)
  - *Casual, enthusiastic (risky on frequent errors):* `"Oops! We're sorry, but we're experiencing a problem on our end."`
  - *Funny, irreverent (ban on real failures):* `"What did you do!? You broke it! (Just kidding...)"`
- **Practical copy rules (Mailchimp):** Write in active voice; demystify jargon without patronizing; keep primary actions literal; drop humour the moment the user is blocked, scared, or paying money.

### Age Differences (NN/g Empirical Studies)

- **Children (3–12, n=125 across US, Israel, China):** Never design for "kids" broadly—segment strictly into **3–5** (pre-readers, concrete spatial metaphors, `14 pt+` type, huge tap targets, no scrolling), **6–8** (beginning readers, pair play, explicit back buttons), and **9–12** (scanners, `12 pt`, search-capable). Kids react angrily to content even *one grade* too young (`"for babies"`), actively expect sound and clickable characters, cannot tell ads from content, and use text-only footers rarely (a safe place to hide parent/account links).
- **Older Adults (65+, n=123 across US, Canada, Australia, Germany, Japan):** Web usability declines **~0.8% per year between ages 25 and 60**. Seniors are not technophobes—many install ad blockers and delete time-wasting apps—but they suffer from tiny targets, faint low-contrast grey text, startling audio, rigid date/phone formats, and self-blame (`"I fat-fingered that"`). Many feel alienated by youth-obsessed UIs ("quest to be cool"). Use high contrast, >=16 px readable text, tolerant input parsing, and adjacent plain-English error fixes.

### Cultural Differences (NN/g China Study & Duolingo)

- **Density vs. Minimalism:** In NN/g's comparison of native Chinese users and expats across 14 sites, Chinese users tolerated complexity better and rejected ultra-minimalist Western layouts as empty (`"just playing with words, with no real meat"`). Yet usability testing proved excessive clutter and ad-editorial mixing still caused hesitation and missed features for Chinese users too. Localize for East Asia with **structured, information-rich aggregation** rather than empty hero minimalism—while keeping navigation standard and predictable.
- **Metaphors & Colour:** Duolingo's *"on fire"* streak idiom failed to translate outside US culture until redesigned around the universal phoenix myth (`Fire Duo`). High-saturation palettes and celebratory badges signal vitality in East Asian consumer apps where Western B2B equates low saturation with competence.

---

## 7. Agent Questionnaire: Choosing the Emotional Target Alone

Run this 6-step check before picking tokens or writing UI copy:

1. **Consequence of failure:** Does an error risk money, health, legal standing, or irreversible data loss?
   - *Yes:* Cap Play at `0–1`, enforce Calm Tech alerts, ban error humour, add deliberate confirmation friction.
   - *No:* Proceed to Question 2.
2. **Interaction cadence:** Will a user trigger this flow 10+ times per session, or rarely (onboarding / weekly / milestone)?
   - *High-frequency:* Use `productive` motion (`100–150 ms`), non-blocking inline feedback, zero celebratory modals.
   - *Rare milestone:* Allow `expressive` motion (`250–400 ms`) or peripheral celebration.
3. **Worst-day stress check:** Could a user open this screen while grieving, broke, panicked, or sick?
   - *Yes:* Default retrospectives/reminders to opt-in, suppress automated cheerfulness, provide calm offline/error fallbacks.
4. **Audience age & cultural density:** Is the audience kids (`3–5` / `6–8` / `9–12`), general adult, or `65+`? Western sparse or East Asian structured-dense?
   - Set minimum type size (`12–16 px+`), tap target size, ad/promo separation, and card density accordingly.
5. **Personality & Tone lock:** Pick 1 primary Aaker dimension, 4 NN/g tone slider positions, 3 target tone words, and 2 **anti-tone words** → derive `radius`, `font-weight`, `saturation`, and `motion` tokens.
6. **Safe cliché-breaker:** Pick *one* non-critical surface (accent hue, editorial display font, empty state, or secondary marketing copy) to break category sameness while keeping core workflows fast and trustworthy.

### Quick Scoring Map (From Questionnaire to Defaults)

| Score Profile | Play Level | Motion Mode | Copy Rule | Mascot / Sound |
| :--- | :--- | :--- | :--- | :--- |
| High risk + High stress + Adult/65+ | `0–1` | `productive` (`100–150 ms`) or reduced | Formal/casual, serious, respectful, matter-of-fact | None; mute by default |
| Low risk + High frequency (daily work) | `1–2` | `productive` (`100–150 ms`) + rare milestone | Casual, matter-of-fact, dry wit in empty states only | Silent visual empty state; soft optional ticks |
| Low risk + Milestone / Consumer / Travel | `3–4` | Mixed (`150 ms` controls, `300 ms` cards/wins) | Casual, warm, enthusiastic on wins, serious on errors | Reactive mascot; muted-by-default or soft chimes |
| Kids (`3–5` / `6–8` / `9–12`) or Games | `5` | `expressive` springs (`250–450 ms`) | Concrete, encouraging, grade-matched reading level | Interactive mascot + causal sound/haptics |

---

## Decision rules for the skills

- `[both]` **IF** the user is in a high-stress state (error, billing failure, health scare, grief, data loss), **THEN** set humour and irreverence to zero, drop `"Oops!"`, preserve user input, and display the fix plainly next to the offending control.
- `[functional]` **IF** an interaction occurs more than ~5 times per session, **THEN** cap transition duration at `100–150 ms`, never block the next input, and keep celebratory animations rare and peripheral (or omitted).
- `[ui]` **IF** designing a brand personality without user references, **THEN** complete the 6-question emotional target first, pick 3 tone words + 2 anti-tone words, and derive `radius`, `font-weight`, `saturation`, and `motion` tokens directly from that profile.
- `[both]` **IF** adding gamification (streaks, points, badges), **THEN** anchor on White-Hat drives (progress, mastery, creativity), decouple habit streaks from punitive maximum goals, and prohibit *Confirmshaming*, *Currency confusion*, *Forced action*, and *Hard to cancel* traps.
- `[both]` **IF** adding a mascot, **THEN** limit it to silent visual punctuation (empty states, onboarding, rare milestones) and never write core instructions or error dialogs in the mascot's voice.
- `[both]` **IF** adding UI sound or haptics, **THEN** map ascending/descending cues strictly 1:1 to real state changes, keep workplace/default audio muted or soft, and honour `prefers-reduced-motion` with static equivalents.
- `[ui]` **IF** breaking a serious domain's visual cliché (banking, legal, dev tools), **THEN** change one high-level framing layer (accent colour, editorial type, or marketing microcopy) while keeping core numbers (`tabular-nums`), errors, and confirmations calm and deterministic.
- `[both]` **IF** targeting children (3–12) or older adults (65+), **THEN** segment children strictly (`3–5` / `6–8` / `9–12`) with zero disguised ads, and for `65+` enforce high contrast, `>=16 px` readable type, generous targets, forgiving input parsing, and zero startling audio.
- `[ui]` **IF** localizing between Western and East Asian audiences, **THEN** adjust information density (structured aggregation vs. linear whitespace) and test cultural idioms/metaphors (e.g., streaks, colours) instead of translating English copy literally.

---

## Disagreements and open questions

- **Minimalism vs. Density across cultures:** Western design systems equate whitespace with clarity and trust, while NN/g's China study shows Chinese users dismiss minimalist layouts as lacking substance—yet still make more errors on cluttered sites. Where the optimal density sweet spot sits for global vs. localized SaaS apps remains unresolved.
- **Helpful nudges vs. Compulsive streaks:** Duolingo's A/B tests show streaks boost retention (2.4x next-day return at Day 7), while Deceptive.design and critics classify anxiety-inducing loss-aversion loops as *Addictive design*. No quantitative threshold yet separates "healthy habit scaffolding" from "compulsive manipulation."
- **Aesthetic-usability durability:** Sonderegger & Sauer (2010) found attractiveness persisted and boosted task speed in short lab tests, whereas NN/g argues surface delight decays fast when workflows break. Long-term longitudinal data on when visual polish stops compensating for friction is scarce.

---

## Sources

- https://www.nngroup.com/articles/theory-user-delight/ — Walter's hierarchy, surface vs. deep delight, negativity bias, and failure examples.
- https://www.nngroup.com/articles/tone-of-voice-dimensions/ — NN/g's 4 tone dimensions, error-tone spectrum, anti-tone words, and 0.5–1.0 Likert effect size.
- https://www.nngroup.com/articles/error-message-guidelines/ — Error proximity, non-blaming wording, input preservation, and rare novelty in total downtime.
- https://www.nngroup.com/articles/microinteractions/ — Trigger-feedback definition, system status, undo support, and Asana unicorn vs. Trello case.
- https://www.nngroup.com/articles/childrens-websites-usability-issues/ — Empirical testing of 125 children (3–12): narrow age tiers, ad blindness, audio/motion expectations.
- https://www.nngroup.com/articles/usability-for-senior-citizens/ — 123 adults 65+ studies: 0.8%/year decline (ages 25–60), self-blame, forgiving inputs, anti-"cool" exclusion.
- https://www.nngroup.com/articles/china-website-complexity/ — Cross-cultural comparison showing Chinese preference for density alongside universal usability failure modes.
- https://styleguide.mailchimp.com/voice-and-tone/ — Voice vs. tone, dropping humor in distress, and the silent-mascot rule for Freddie.
- https://carbondesignsystem.com/guidelines/motion/overview/ — Productive vs. expressive motion split, exact cubic-bezier curves, and 70–700 ms duration tokens.
- https://blog.duolingo.com/improving-the-streak/ — A/B data on decoupling 1-lesson streaks from daily goals (+40% 7+ day streaks, +3.3% D14 retention, 2.4x return).
- https://blog.duolingo.com/streak-milestone-design-animation/ — Cross-cultural failure of the "on fire" idiom and redesigning milestones as Fire Duo phoenix power-ups.
- https://calmtech.com/ — Amber Case's 8 Calm Technology principles, periphery attention, Status Tones vs. Shouts, and popup restraint.
- https://meyerweb.com/eric/thoughts/2014/12/24/inadvertent-algorithmic-cruelty/ — Grief, thoughtless algorithms, opt-in retrospectives, and designing for worst-case stress.
- https://yukaichou.com/gamification-examples/octalysis-complete-gamification-framework/ — Octalysis 8 Core Drives, White Hat vs. Black Hat motivation, and extrinsic decay.
- https://www.deceptive.design/types — Taxonomy of 18 deceptive patterns including Addictive design, Confirmshaming, Currency confusion, and Forced action.
- https://en.wikipedia.org/wiki/Kano_model — Kano's 5 quality categories (including Reverse quality) and attribute decay from delighter to must-be.
- https://en.wikipedia.org/wiki/Emotional_Design — Norman's visceral/behavioral/reflective levels, Jordan's four pleasures, and shape/colour psychology.
- https://en.wikipedia.org/wiki/Aesthetic%E2%80%93usability_effect — Kurosu & Kashimura (1995), Sonderegger & Sauer (2010), and ERP neural value evidence.
- Local `_captures/` (duolingo, linear, wise, revolut, notion, airbnb, netflix, t3codes, arc, vercel) — Computed radii, weights, colours, and transition timings from screenshots and JSONs.
