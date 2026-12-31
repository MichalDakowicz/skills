# Consumer products: Airbnb, Revolut, Wise, Netflix, Duolingo

Studied 30 December 2026. "Capture" means I measured or saw it in `_captures/<name>/` (existing files, plus new ones listed at the end). Store screens are `store-us-NN.png` / `store-gb-NN.png` in the same folders. They are staged by the companies: good evidence for look and layout, weak evidence for real behaviour. `(inference)` is my reading. `(from memory)` was not checked.

## Top findings

1. **Spend the character budget on one thing, and make it the thing the user came for.** Wise gives its loud display font to headlines *and to money amounts*; everything else is plain Inter. Netflix gives colour to posters, Airbnb to photos and five icons, Revolut to the card and the account wallpaper. Duolingo is the exception: character is the product, so it is everywhere, but only one character per task screen.
2. **Play is decided by the cost of a mistake, not by the industry.** Duolingo's mistakes are free, so it celebrates. Wise and Revolut's are not, so neither celebrates in the send flow. Both put personality in type, colour, material and copy, and keep amount, fee, arrival time and confirm button literal.
3. **Revolut and Wise sell the same thing with opposite proof.** Wise proves by showing its working (rate, fee, arrival, a competitor's price, all editable in the hero). Revolut proves by production value (metal, macro photography, awards). Choose by the user's doubt: "am I being cheated?" needs arithmetic; "is this good enough for me?" needs aspiration.
4. **Tactility is a system, not an effect.** Duolingo: 4px darker bottom edge on anything pressable, 2px grey outline on anything selectable. Airbnb: selected chips look pushed in, unselected ones raised. In both, depth *means* something. Depth on things that cannot be pressed is what makes a copy look cheap.
5. **Airbnb's Lava is not a video and not Lottie.** I decoded it: one keyframe plus changed tiles packed in AVIF atlases, drawn by WebGL to a canvas. 23 to 45 frames at 30 fps, 49 to 135 KB per icon, plays once on selection, and jumps to the last frame under reduced motion. The transferable part is the behaviour: rich object, one-shot, on user action, clean rest frame.
6. **A tiny change of rule beat visual polish.** Duolingo let one lesson extend the streak instead of a full daily goal: +3.3% day-14 retention and +10.5% learners on a streak. The famous phoenix animation gave +1.7% day-7 retention for new learners. Fix the loop first, then animate it.
7. **Waiting is a place for truth or for character, never for a bare spinner.** Lily tilts her head while the AI thinks. Wise's tracker says where the money is (your bank, Wise, their bank) and says so when a transfer bounces. Netflix skeletons are poster-shaped.
8. **Accessibility and boldness are compatible, but it takes a colour pair, not a colour.** Wise puts dark green on lime at 9.45:1. White on the same lime would be 1.47:1. Duolingo puts white on its green at 2.09:1 and fails.
9. **The app is quieter than the site in every case but Duolingo.** Wise's own guidance: white is the most prominent UI colour, then neutral, then greys, then forest green, with bright green only as "an occasional pop".
10. **Every one of these has a point where design works against the user**, and it always sits on the revenue line: Duolingo's battery drains on correct answers, Revolut's "worth zł 38,000 a year", Netflix's opt-out autoplay, Wise's comparison bars that overstate the gap, Airbnb credit tags mixed into results. When you build near money, check that spot first.

## Airbnb

**Recognisable with the logo covered?** Yes. White page, square-ish photos with a 20px radius and a heart in the corner, one floating pill for search, and since 2025 the small dimensional objects (globe, house, luggage cart, balloon, bell). The page itself has almost no brand colour: rausch pink appears on the logo, the round search button and the active tab.

**Hero composition.** There is no marketing hero. The first viewport is the product: category tabs with icons, a three-part search pill (Where / When / Who), then rows of seven listings with total prices already filled in for real dates. The home page answers "what could I get?" before asking anything. The search pill shrinks into the header on scroll and *carries the selected category icon with it* (`airbnb/scroll-mid.png`), so mode stays visible in about 40px.

**Real values (capture)**

| | |
|---|---|
| Type | Airbnb Cereal VF only. Section titles 20px/600 -0.18px; card title 13px/500; metadata 12px/400 `#6C6C6C`; largest visible text 22px. Hierarchy comes from weight and grey, not size |
| Colour | `#222222` text, `#FFFFFF`, `#F7F7F7` footer, `#F2F2F2` round buttons, action `#DA1249` (white on it is 5.04:1) |
| Radius | Tokens 4, 8, 12, 16, 20, 24, 28, 32; photos 20px; pills full |
| Shadow | Always three layers: 1px ring at 2% + tight + soft: `0 0 0 1px #00000005, 0 2px 6px #0000000A, 0 4px 8px #0000001A` |
| Edges | `--edge-effects-*` tokens: inset dark at the bottom, inset white at the sides with `plus-lighter`. This gives chips a physical lip without a gradient |
| Materials | Named blur tokens, "thin" to "extra thick" (`blur(24px) saturate(1.6)` on `rgba(250,250,250,.72)`) |
| Motion | `cubic-bezier(0.2,0,0,1)` at 0.1 to 0.3s for nearly everything. Springs written as CSS `linear(...)` lists: 0.45s without overshoot for the tab underline, 0.55s peaking at 1.155 for a mobile chip |

The two springs show a rule worth keeping: things that *travel* do not overshoot, small things that *pop* do. (inference from the two curves)

**Lava, first hand.** The home page loads five `.lava` files, plus `SharedLavaPlayer.js` and `AirLava.js`. Decoding them gave:

- RIFF container with chunks `ANIM`, `FRAM`, `IMG ` and optional `SIMG` (still image). Header: 180x162px, 30 fps, tile size 32px (house) or 16px (globe).
- `FRAM` is a compressed list: one `K` (keyframe, a whole AVIF of about 3 to 4 KB) followed by `D` frames that list only the tiles that changed and where they sit in one AVIF atlas (2048x349 for the house). The house has 23 frames (0.77s) with 5 to 15 tiles each; the globe 45 frames (1.5s) with one tile each.
- One shared WebGL2 renderer on an OffscreenCanvas serves all icons, device pixel ratio is capped at 2, and it recovers from context loss. A `reduceMotionPolicy` set to automatic jumps to the final frame.
- Sizes: house 106 KB, globe 113 KB, hotel 135 KB, balloon 119 KB, bell 49 KB. About **522 KB for five nav icons**. This is a luxury, and only pays off because the icons carry a business message (Airbnb is no longer only homes).

Why not the obvious formats (inference): vector tools cannot hold rendered texture; transparent video is uneven across browsers; GIF has no soft alpha.

Without Airbnb's pipeline: render the object, export one still for rest (under 5 KB) and one short clip as animated AVIF/WebP, swap in the clip on selection, swap back at the end, and skip the clip under `prefers-reduced-motion`. One file pair per icon, no player.

The designer's own test for the icons is utility first: "They've got a ton of utility, they're a universal language, and they're playful" (Teo Connor, It's Nice That). She adds the aim was to make the Trips tab "not just easy to view, but a pleasure to look at".

**Declarative transitions.** The iOS team tags views with identifiers and declares what each one does: `searchNavigationBarPill: .sharedElement`, `background: .blur`, `whenCard: .anchorTranslation(relativeTo: whereCard)`. The reason given is cultural: animation that takes too long to build "is often the first part of a product experience that gets dropped". On the web, the View Transitions API with `view-transition-name` gives the same model.

**How the product is shown.** Host photography does all of the persuading, so the frame around it is deliberately plain. Rendered icons are kept to categories, services and trip steps. They never sit on top of a photo at the same size, so the two do not compete.

**How the app works**
- *Navigation:* bottom tabs are nouns of a journey: Explore, Wishlists, Trips, Messages, Profile. Categories are chips under search, not tabs, so adding "Hotels" did not change the shell.
- *Core loop:* browse, save, compare, book, then the app becomes an itinerary. Store screen 1 puts "View trip details, starts in 7 days" above browsing: **an upcoming commitment outranks discovery.**
- *Input:* one pill opens three questions in sequence, and all may be left empty. "Any week" is a valid answer.
- *Results:* mobile is a map with a draggable sheet. Map pins are prices, so the map answers the real question. When the sheet covers the map, a floating "Map" button brings it back.
- *Trust:* total price including fees is the default worldwide since April 2025, after a toggle used by almost 17 million guests. Rating shows count ("5.0 (33)"), new listings say "New" rather than showing an empty score.
- *Defaults:* dates are guessed, so every card shows a real price at once.

**Emotional target:** warm anticipation and safety with strangers. Play is small, on the navigation, and disappears by checkout.

**Weakness.** Badges pile up: "Guest favorite", "Superhost", "Featured hotel", "Free cancellation", "Last-minute discount" and "+zł 316 Airbnb credit" in one grid. Most home row cards say "Guest favorite", so it stops separating anything. "Featured hotel" does not say whether placement is paid. Search titles truncate ("Apartment in 1st Arrond..."), making neighbours identical. Critics also ask whether the icons can signal care once AI can produce them overnight (One Thing).

**Transferable**
- If you add a new category to a mature product, change the *object in the navigation*, not the layout.
- Give the resting state of any animated icon as much design as the motion. It is seen 99% of the time.
- If user content is the visual, use one typeface, grey scale and one action colour, and put craft into radius, shadow and spacing.

## Revolut

**Recognisable with the logo covered?** On the site, yes: Aeonik at medium weight, white on full-bleed photography or black, brushed metal objects, and a thin rounded rectangle "phone" drawn over a photo of a person. In the plainer product screens (settings, security), much less so: grey rounded groups on black could be many finance apps.

**Hero composition.** One photograph fills the screen. The headline is short and huge ("Banking & Beyond", 87.6px). The clever part: a 1px outlined phone frame is laid over the person, with only three elements inside: account name, balance, "Accounts" button. The person *is* the app's wallpaper. The same device repeats with other people and account names ("New adventure £1,326"). It shows the interface, the customer and the personalisation feature in one image, with no phone mock-up.

**Real values (capture)**

| | |
|---|---|
| Type | Aeonik Pro 500 for marketing, Inter for UI. 87.6px/1.0 at -2.08px, 51.8px/1.0 at -0.6px, 40/48, body 18/24. Medium weight only: never bold, which reads as calm confidence |
| Colour | `#000`, `#1F1F1F`, `#191C1F`, white, `#C9C9CD`, `#717173`. No brand hue at page level. Colour arrives through cards (magenta to blue), photography and a per-section glow. In-app primary is a periwinkle blue (store screen 6) |
| Shape | Buttons 42px high, fully round; cards 20px; tokens `widget` 16, `nested-widget` 12, `popup` 24. Nested radii are named so inner is always smaller than outer |
| Shadow | None on the marketing page. Depth comes from rendered light |
| Motion | Durations 100/200/300/450/900ms, default `cubic-bezier(0.15,0.5,0.5,1)`, a separate overshooting curve only for toasts: `cubic-bezier(0.175,0.885,0.21,1.65)`. Text swaps by fade + `blur(8px)`; panels open with `clip-path: inset(... round 20px)` |

**How the product is shown.** Never a full screen. Interface pieces are lifted out, shrunk to two or three elements and staged on a material: a balance, a chat bubble holding "$50 Football tickets", a stack of metal currency tiles that ends in the exchange input. **Every feature gets one object with one light source.** The security section gets a steel shield, stocks get coins milled with company logos.

**How the app works**
- *Navigation:* top bar with avatar, search, analytics, cards; one account per page with a wallpaper; row of four round actions (Trade, Add money, Withdraw, More). Bottom tabs exist but were not visible in anything I captured. (from memory)
- *Core loop:* open, see balance, act. The store screens place balance in the optical centre at the largest size, cents smaller (`$5,325.80` with a small `.80`).
- *Payments as chat:* money sent to a friend is a message in a thread, with Request and Send where a text box would be. This is a strong idea because the user recalls people, not transaction IDs.
- *Input:* amount entry shows source account and its balance *in the same view*, the fee line directly under the amount ("No fees"), and arrival above the button ("Usually in seconds"). Answers sit where the doubt appears.
- *Trust:* the security screen leads with three emergencies (Report fraud, Lost card, Lost device) before any settings. **Order help by panic, not by category.**
- *Risk:* the investment screen uses "Capital at risk" as the label above the balance, where other accounts have their name. A legal duty placed in the hierarchy rather than a footer.

**Emotional target:** status and control. Play exists as *ownership* (draw on your card, choose a wallpaper), not as jokes or characters. It takes place where nothing can go wrong.

**Weakness and dark pattern**
- Plan cards claim value "worth zł 38,000¹ a year" with footnotes explaining it is an *average benefit of customers on those plans* and is adjusted from UK data. The claim is large, the definition is tiny.
- "Exchange money at great rates" is the headline; the plan table shows a 1% weekend fee and a €1,000 monthly limit on Standard.
- Five plans times 25+ rows is a comparison nobody finishes. The table starts with all five columns switched on.
- Scope makes screens heavy. Community threads complain of clutter and moved actions after redesigns (search summary only; the forum blocked my visit).
- Description text on black plan cards is `#717173`, 4.31:1, just under AA.
- The site relies on scroll effects: my capture shows a tall white gap where content had not yet appeared. Reveal-on-scroll needs a visible fallback.

**Transferable**
- One object, one light, one claim per section.
- Show interface *fragments* over context at readable size instead of a tiny full phone.
- Make personalisation (wallpaper, card art) the brand's colour source, and keep the shell neutral so any choice works.

## Wise

**Recognisable with the logo covered?** The strongest of the five in print and on web: lime `#9FE870` with forest `#163300`, all-capital heavy Wise Sans with line height below 1, flags in circles, and "tapestry" textures wrapped around inflated icons. Any single one of these is enough.

**Hero composition.** Centred, two lines of capitals ("SEND MONEY GLOBALLY FOR LESS"), one sentence, two buttons, then a *working calculator* in a dark green panel cropped by the fold. On mobile the order holds and the calculator moves up, visible in the first screen. Headline states the benefit; calculator proves it with your own number. On the pricing page the calculator sits beside the headline and a tapestry edge peeks out from under the card like a banknote.

**Real values (capture and archived wise.design)**

| | |
|---|---|
| Type | Wise Sans 800: H1 103.5px desktop with line-height 0.85 (token `display-large: 0.85`); section 58px/54px. Inter for everything else: 44.75px/600 at -1.34px, body 18/26 or 16/24 at +0.16px |
| Two-voice headings | Capitals Wise Sans for *claims* ("NEVER PAY A HIDDEN FEE AGAIN"), Inter semibold in sentence case for *explanations* ("Move your money worldwide", "Disappoint thieves"). Not every heading shouts |
| Colour roles | Bright Green `#9FE870` = accent surface only. Forest `#163300` = text on green, links, interactive. Content `#0E0F0C` / `#454745` / `#6A6C6A`: greys tinted slightly green. Neutral fill `#16330014` (8% forest) instead of a flat grey |
| Sentiment | Negative `#A8200D`, positive `#2F5711`, warning `#EDC843` (background only). Brand green is deliberately *not* the success colour, so "good" and "ours" stay separate |
| Secondary | Orange, yellow, blue, pink plus dark charcoal, gold, maroon, purple, always as complementary pairs. Rule: "Always start and end with green"; add others once green is established |
| Shape | Buttons 48px, 32px or 72px high, all full round; radius tokens 10/16/24/32; flags and avatars always circles |
| Motion | 0.15s for controls, 0.35s `cubic-bezier(0.8,0.05,0.2,0.95)` for larger colour changes. The comparison bars grow once: 1.6s `cubic-bezier(0.34,1.2,0.64,1)`. Amount digits resize over 0.4s as the number gets longer |

**What the team says it learned**
- Special letterforms were first optional extras; in long phrases they became "too expressive", so a skilled designer had to control them and the product could not use them. The fix in October 2023 was to put *some* of that character (J, K, N, R, Z) into the default alphabet. **Bake character into the default so nobody has to remember to add it.** (Kobayashi)
- Contrast alone was not enough: they used APCA and found that some 7:1 pairs still read badly. (Woodhouse)
- A chunky "brutalist" icon set was dropped because it "failed miserably for accessibility". Linear icons won in the UI; the same icons were *inflated* into 3D and wrapped in tapestry for illustration. One shape library, two volumes.
- Results reported by the agency: website conversion +10%, new users taking up account features +34%. Agency claims, no method given.

`wise.design` has changed: it is now a small public gallery (Inspiration / Direction), and "Docs" shows a padlock and gives a 404 to outsiders. The detailed foundations are only in the web archive. The new gallery's grid is worth a look: each foundation is a 64px-radius tile with one large shape, others fade when one is hovered.

**How the app works**
- *Navigation:* four bottom tabs (Home, Card, Recipients, Payments) and four round actions on an account (Add, Convert, Send, Request). Recipients as a top-level tab is the giveaway: repeat sending is the loop.
- *Input:* two linked amounts. Either can be typed: "You send exactly" or "Recipient gets exactly". The label changes to say which one is fixed. This serves two different jobs (I have X; they need Y) with no mode switch.
- *Order of answers under the amount:* paying with (Change), arrives, total fees. Each row has icon, small label, bold answer and a small action on the right. It is a receipt before the purchase.
- *Rate:* a padlock chip, "Guaranteed 24H". One icon removes the main worry about timing.
- *Honesty at the edge:* the card warns that extra Swift fees may apply outside SEPA, next to the button and not in the footer.
- *Waiting:* recipients get a tracking link without needing an account. Wise's first version gave no information when transfers bounced; the fix tells the recipient there is a problem "rather than leaving them in the dark". The share control was hard to find on two platforms and missing on the third.
- *Reassurance names institutions*, not adjectives: regulated by a named bank, FCA reference number, 24/7 support.

**Emotional target:** relief, then a grin. Humour only in marketing headings ("Disappoint thieves"). In the flow, words are flat and exact.

**Weakness**
- The comparison bars overstate. In the capture Wise gets 446.96 EUR and PayPal 429.74, a 3.9% gap, but the PayPal bar is set to finish 9% shorter on desktop (`--bar-final-width: 91%`; 94% on mobile; true ratio 96%). Checked after the animation settled (`wise/bars-settled-*.png`). Doubling the visible gap on a page about honesty risks the one thing it sells.
- The default comparison on the page is one expensive rival, with others behind "Show more providers".
- "Without any hidden fees" and "Additional Swift fees may apply" live a scroll apart.
- Staged data is careless: store screen 1 shows a US flag beside "920 GBP", and a chart puts May after June. In a money product, wrong sample data is a trust bug.
- 16,224px of home page, repeating "Get started" for each feature.

**Transferable**
- Give the loudest type to the number the user cares about.
- Design an accent as a *pair* with its text colour, and forbid other text on it.
- Put the calculator, estimate or preview in the hero if the claim is about cost or speed.

## Revolut and Wise: same domain, two decisions

| Question | Wise | Revolut |
|---|---|---|
| User's doubt | "What are you hiding?" | "Is this good enough to be my main bank?" |
| Proof | A live sum, a rival's price, a named regulator | Awards, 85+ million customers, premium objects |
| Type | Heavy capitals, tight | Medium weight, large, calm |
| Ground | White, lime, forest | Black, sky, metal |
| Colour owner | The brand | The user's card and wallpaper |
| Imagery | Hands, food, receipts, mid-use | Portraits and studio renders |
| Plan structure | Pay per use, show the fee | Five tiers, show the lifestyle |
| Play | Words and texture | Customisation |
| Where neither plays | Amount, fee, arrival, confirm | Same |

**Decision procedure (inference).** (1) Name the user's strongest doubt. (2) If it is about fairness, show the working and use plain light surfaces. If it is about quality or status, show craft and use staged surfaces. (3) List the moments where an error costs money, health or reputation. Those are play-free: no jokes, no confetti, no bouncy confirm. (4) Put personality in what is left: headings, empty states, customisation, illustration, the moment *after* success.

## Netflix

**Recognisable with the logo covered?** Yes, but from content and layout more than style: black ground, rows of tall posters, outlined rank numbers tucked behind posters, one red button. The captured site rendered a fallback font instead of Netflix Sans and was still obvious. That is a useful test: **the structure carries the identity.**

**Hero composition.** A tilted wall of posters, darkened heavily, headline centred, then price and "Cancel anytime", then one email field with one button. The wall says "a lot, and things you know" without a word. A curved red-to-pink light edge closes the hero like a planet horizon and leads to "Trending Now". The email field handles both new and returning members ("create or restart"), so nobody must choose a path.

**Real values (capture)**

| | |
|---|---|
| Type | Netflix Sans. H1 56px/700 line-height 1.25; section 24px/500; body 16px; footer 14px at 70% white. Rank numerals 100px (64px mobile), black fill with a light stroke |
| Colour | `#000`, `#232323`, `#2D2D2D`, white at 100/70/50%, red `#E50914` (white on it 4.79:1) for the button and logo only |
| Radius | 4px buttons and fields, 8px posters, 16px reason cards on the home page. The newer title page uses 16px cards and fully round buttons: two generations live side by side |
| Motion | Hover scale on posters 0.2s ease-in-out; panels 0.25s, `cubic-bezier(0.32,0.94,0.6,1)` in and `cubic-bezier(0.4,0,0.68,0.06)` out. Enter decelerates, exit accelerates |
| Loading | Skeleton tiles pulse over 4s, very slow and dark, so a wall of placeholders does not flicker |

**How the product is shown.** The product is the content. On a title page the background becomes a blurred wash sampled from the show (a warm brown for Stranger Things), the show's own lettering replaces a text heading, and the trailer plays. In the app the header tints to match the featured title. **The shell is a mood ring:** neutral structure, borrowed colour. It is cheap to build: blur the artwork at large scale and darken to about 20% brightness.

**How the app works**
- *Navigation:* mobile is a floating pill with Home, Clips, Search, My Netflix. The 2025 TV redesign moved shortcuts from a hidden side menu to the top, always visible, and gathered Continue Watching, My List and reminders in "My Netflix". Rule: on a remote, a hidden menu costs presses; show the few destinations.
- *Core loop:* open, recognise, play. The stated enemy is decision fatigue: "making choosing easier". Synopsis, awards, runtime, Top 10 history appear while browsing, before a commitment.
- *Two actions only* on the feature: a white Play and a grey My List. In the app red is *not* the main button; it marks brand and progress. Red sells the subscription, white plays the film.
- *Input that teaches:* rating is three choices (Not for me, I like this, Love this!), with the benefit stated ("to shape what you see next").
- *Resume over discover:* saved moments show the exact time ("Starts at 49:20").
- *Low-cost exit as a sales line:* "Cancel anytime" sits under the headline and "How do I cancel?" is a top-level question.
- *Kids:* a separate space with its own profile, not a filter.

**Emotional target:** the lights going down. Play is left to the shows; the interface hides. The only sound of its own is the short opening signature. (from memory)

**Weakness and dark pattern**
- Autoplay. Previews and next episodes start by default. A per-profile switch arrived in 2020 after long complaints, and it is still opt-out and lives in settings, not where the annoyance occurs.
- The hero wall is dimmed so far that it is texture; the actual catalogue can only be judged after signing up or by finding title pages.
- The reason cards use small purple gradient icons unrelated to anything else. This is the weakest part of the page and the part most often copied. (inference)
- Clips adds an endless vertical feed to a product whose stated goal is less deciding.

**Transferable**
- If content is colourful, take the shell's tint from the content.
- Use separate colours for "buy" and "use".
- A repeated oddity in layout (rank numeral behind poster) builds identity more cheaply than decoration, and carries information.

## Duolingo

**Recognisable with the logo covered?** Instantly: feather-round lettering in lower case green, flat thick characters, buttons with a solid lower edge, white space all around.

**Hero composition.** Characters tumble out of a phone on the left, one sentence and two buttons on the right. "GET STARTED" goes straight to "I want to learn...", with no account needed. Every following section repeats a scheme: one character *using* a piece of the interface as a physical object (a phone as a treadmill, a plinth, a trampoline).

**Real values (capture)**

| | |
|---|---|
| Type | Feather (custom, lower case, 48 to 64px, -0.02em) for brand headings only; duolingo-sans (DIN-like) for everything functional. Buttons 15px/700 capitals +0.8px |
| Colour | Green `#58CC02`, blue `#1CB0F6` for secondary and selected, orange streak, red wrong, purple/teal per subject; text `#4B4B4B`, `#777`, lines `#E5E5E5`. No pure black |
| Shape | 12px buttons, 16px answer cards; 2px outline; 4px solid bottom edge |
| Shadow | None blurred. Depth is only that solid edge |

The button, rebuilt from measured values. The press state is my completion; I did not capture it:

```css
.press { height: 48px; border-radius: 12px; border: 0 solid #1B99D6; border-bottom-width: 4px;
  background: #1CB0F6; color: #fff; font: 700 15px/1 var(--ui); letter-spacing: .8px; text-transform: uppercase; }
.press:active { transform: translateY(4px); border-bottom-width: 0; margin-bottom: 4px; }
```

**Shape language.** `design.duolingo.com` now redirects to the blog's design hub, so the public shape-language guide is gone and the archive refused me. From the captured art (inference): every figure is built from two or three simple shapes with rounded corners; no outlines; one darker tone for shade; big heads, short legs; props come from the same kit as UI elements. Flags, chess pieces, food and phones are all redrawn in the kit. That last point is why it feels like a world: nothing arrives in its native style, not even a national flag.

**Characters and Rive**
- Ten characters needed lip sync for sentences in 40+ languages. Hand animation was impossible, so each has 20+ mouth shapes, speech recognition gives the timing of every sound, and a Rive state machine blends shapes live. Sent data is audio plus timings, "much less than sending down a little movie".
- The engine reacts: tap a word and it is spoken and mouthed; finish early and the character stops; right or wrong triggers a final reaction.
- Lily's video call: 8 head and 8 body movements combine into 64+ idle variations. At first she "wasn't engaging enough" because she talked but did not *listen*. The fix was listening behaviour: leaning in, squinting, pausing.
- **Rule: an alive interface needs three states before it needs more animation: idle, attending to me, reacting to my result.**
- Personality is contrast: an unimpressed teenager makes praise believable. Uniformly cheerful mascots become noise.

**How the app works**
- *Navigation:* bottom tabs, each with a job (path, quests, league, calls, profile, feed). The 2026 refresh kept titles in the same position but let header *size* follow each tab's purpose. Two sentences from that post belong in any review: "It's consistent with other headers but does it serve a purpose?" and "It's simplified, but is it clear?" They also removed containers and used spacing instead, after trying four extreme directions (punchy, soft, modular, flat).
- *Core loop:* one path, no choices. The older tree let two people with the same hours end up in different places.
- *Lesson screen anatomy* (store screens 2 to 4 and 7): close, progress bar, energy; one instruction; one stimulus; answers; one button at the bottom. **One question per screen, one place to press.** Used word tiles leave a grey hole where they were, so undo is obvious.
- *Feedback:* the progress bar itself catches fire on a run of right answers. The reward is drawn on an existing element, not a pop-up.
- *Streak:* a number, a flame, a week row. Milestones moved from balloons to Duo turning into a phoenix, chosen because "on fire" is not understood in every culture while a firebird is. Early days get their charge from growth (2 to 3 is +50%); later days from fear of loss.
- *Slack:* allowing two Streak Freezes instead of one raised daily active learners by 0.38%. Being forgiving increased use.
- *Widget:* shows only two facts, streak and done or not, and Duo grows more desperate towards midnight. Half of learners with the widget had a streak of six months or more, though such people were keener to start with.
- *Onboarding:* no tours. "We let design, animation, and simple prompts do the showing."
- *Release rule:* "we don't do MVPs, we do V1s": smaller scope, finished quality.
- *Notifications:* the handbook limits them regardless of short-term gain.

**Sound and haptics.** I found no first-hand Duolingo source on either. Third-party writers describe a bright rising tone for right and a low falling one for wrong. Treat timing and pattern values seen elsewhere as unproven. Safe practice (from memory and inference): pair sound, vibration and visual change on the same frame; use one light tap for a choice, a distinct double for success, and nothing for scrolling; never rely on sound alone; follow the system mute switch.

**Emotional target:** guilt-free fun with a little guilt. Said outright: "we're not an education company. We're a fun and motivation company" (Ryan Sims, VP design). Play is permitted because errors cost nothing and the enemy is quitting.

**Weakness and dark pattern**
- **Energy.** Hearts punished mistakes; the battery drains with each exercise, *including correct ones*, and refills by waiting, watching an ad, or gems. Duolingo says more learners finish lessons. The effect is still a meter on study time that ends at a paywall.
- Streaks tap loss aversion on purpose, and the company writes so openly. For children this needs care: a break should cost nothing that matters, and reminders should be mild.
- White on green is 2.09:1, white on blue 2.44:1, green headings on white 2.09:1, and footer links 1.49:1. Large bold text needs 3:1. These fail.
- The cookie banner covers about 36% of the mobile screen. To its credit, Accept and Reject have equal weight.

**Transferable**
- Draw *everything* in one kit, or keep the character out.
- Put celebration on landmarks. Ordinary successes get a small, fast answer.
- Separate the minimum that keeps a habit from the ambition for the day.

## Comparison

**Shared by all five**
- One custom or distinctive typeface used with a strict split: display voice and working voice (Airbnb: one family with weights).
- One action colour with one meaning per context.
- Round primary buttons 42 to 56px high, one per view. Netflix's older pages are square, its new ones round.
- The product or its result is visible in the first viewport.
- Bottom navigation with three to six nouns, floating in the newer versions (Netflix, Wise).
- Short control motion (0.1 to 0.35s) with decelerating curves; long motion happens once.
- Price or commitment addressed near the main button.

**Deliberate differences**

| | Airbnb | Revolut | Wise | Netflix | Duolingo |
|---|---|---|---|---|---|
| Colour comes from | photos | user's card, light | brand pair | artwork | illustration kit |
| Depth | soft layered lip | rendered metal | flat, texture beneath | black and blur | solid edge |
| Largest text | 22px | 88px | 104px | 56px | 64px |
| Overshoot | small pops only | toasts only | bars, once | none seen | characters |
| Mascot | objects | none | none | the shows | ten people and an owl |
| First ask | nothing | download | a number | an email | a choice |

The size row is telling: the more the visitor already knows what they want, the smaller the headline. Airbnb needs almost none.

**Marketing site and app**

| | Site | App | What crosses over |
|---|---|---|---|
| Airbnb | is the app | same | everything |
| Revolut | cinema, few words | dense black groups | balance layout, wallpaper |
| Wise | lime floods, capitals | mostly white, lime for one action | amounts in Wise Sans, flags, padlock |
| Netflix | red button, poster wall | white Play, tinted shell | posters, rank numerals |
| Duolingo | white, one figure per block | same kit, tighter | buttons, characters |

Rule: carry over **one signature element at full strength** and drop the surface colour. Someone going from site to app should recognise it from one crop.

**What would make a copy look cheap**
- *Airbnb:* 3D icons from different generators (light, angle and material disagree), looping forever, used beside every list item. Or raised chips with one grey shadow instead of ring + tight + soft.
- *Revolut:* black page, stock metal render, thin grey text, a full phone mock-up at 30 degrees. Without real light and real photography it becomes a generic crypto page.
- *Wise:* lime with white or black text, a free condensed font at normal line height, capitals on *every* heading, green for success as well. Tapestry replaced by a random mesh gradient.
- *Netflix:* red for every button, invented posters, purple icon cards. Poster rows with fewer than about six strong images.
- *Duolingo:* solid edge on cards that cannot be pressed, blurred shadow added as well, one mascot pose reused, confetti for each click.

## Decision rules for the skills

1. `[both]` Before styling, finish this sentence: "Cover the logo; you still know it is us because of ___." If the answer is a colour alone or "clean", choose one signature: type on key numbers, a material, a layout oddity, a character kit, or a tint taken from content.
2. `[both]` If users bring or browse visual content, keep the shell neutral and let content supply colour. If the product is abstract (money, data, rules), the brand must supply it.
3. `[both]` Pick an accent together with its text colour. Test the pair at 4.5:1 or better. If white fails, use a very dark shade of the same hue before you dull the accent.
4. `[ui]` If the claim is about price, speed or amount, put a working calculator or preview in the first viewport with a realistic default filled in. Otherwise show the result the user will get.
5. `[ui]` Use two heading voices: loud for claims, quiet for explanations. No more than about half of the headings loud.
6. `[ui]` Show interface fragments with one to three elements at readable size on a relevant background. Use a full device only where the whole flow is the message.
7. `[ui]` Capitals display type: line height 0.85 to 0.95, short lines (under about 20 characters), four lines at most. Check accents and descenders in the target language: Polish Ż, Ó and Ą collide at 0.85.
8. `[ui]` Rich animated icons: at most five or six per screen, one per top-level category, one-shot on selection under 1.5s, designed rest frame, static under reduced motion. Budget about 100 KB each, load the clip after first paint.
9. `[both]` Depth must have meaning. Raised = pressable, pushed in = selected, flat = information. If an element does not respond, remove its depth.
10. `[both]` Curves: movers decelerate without overshoot (`cubic-bezier(.2,0,0,1)`, 0.25s). Only small elements that appear may overshoot. Exits are faster and accelerate.
11. `[functional]` Decide play by cost of error. Cheap and reversible: celebrate. Costly: exact words, no humour, no bounce; personality returns after the result is safe.
12. `[functional]` In any commit flow show, in order: what leaves, what arrives, when, total cost, how to change each. Put exceptions beside the button.
13. `[functional]` If two values determine each other, let the user type either and label which one is exact.
14. `[functional]` When something is already booked, due or half finished, it goes above discovery on the home screen.
15. `[functional]` Order help and security by urgency: stop the damage, report it, then settings.
16. `[functional]` For waits over a second, say what stage it is in, or show the thing attending to the user. For waits that leave the app, provide a shareable status page and design the failure state first.
17. `[functional]` Habit products: the minimum daily action takes under five minutes, is separate from the goal, and has built-in slack. Losing a streak must not remove content or progress.
18. `[functional]` Reward on an element that is already there (bar, number, icon) before you add a modal. Full-screen celebration only for landmarks.
19. `[functional]` Characters need idle, attending and reacting states. If you can only afford one pose, use an object or type instead.
20. `[functional]` Adding a product area: add a chip or filter at the top level first. Add a tab only if people return to it on its own.
21. `[both]` Integrity check on revenue screens: bar lengths start at zero, "worth" claims are defined next to the number, paid placement is named, off switches sit where the annoyance happens, and correct work never costs the user.
22. `[both]` Proofread sample data like copy: flags match currencies, months run in order, sums add up.
23. `[ui]` Reveal-on-scroll must fail visible. Take a screenshot without scrolling events; no section may be blank.
24. `[both]` When asked for "consistent" or "simple", ask the two Duolingo questions: does it serve a purpose here, and is it still clear?

**If the user names one of these as a reference,** take the mechanism and refill it. Example: "like Wise" for a kitchen timer app means: numbers in the loudest type, an accent/dark pair that is not lime, the result before the button, texture from the subject (steam, grain). It does not mean lime, capitals and flags.

## Disagreements and open questions

- **Is dimension worth it?** Airbnb's team calls the icons useful first. One Thing's Kyle Chayka doubts the sign of care survives AI imitation. My reading: dimensional icons work as long as they are few and consistent; as a general style they date quickly.
- **Energy or hearts?** Duolingo reports more lessons completed; many users call it a limit on learning. Both can be true, since the company measures completion and users feel the ceiling.
- **WCAG or APCA?** Wise used both and rejected some 7:1 pairs. "Exceeds WCAG 3.0" in coverage cannot be verified, as that standard was a draft at the time.
- **Did design cause the numbers?** Ragged Edge quotes +10% conversion and a 58% rise in share price. Only Duolingo describes controlled tests.
- **Low contrast that works?** Duolingo fails contrast and thrives. It is partly shielded by large bold labels and fixed button positions. Do not copy; darken the green or the label.
- **Not checked:** logged-in apps of all five, real haptics and sound, Revolut mobile web (bot wall), Netflix's artwork-personalisation post (blocked), Duolingo's multi-step onboarding beyond the course list, error states other than Wise's tracker post. Hover and press states come from CSS, not from observation, except Airbnb's tab animation.

## Sources

Opened and read:
- https://blog.duolingo.com/streak-milestone-design-animation : phoenix, universality, animation passes
- https://blog.duolingo.com/how-duolingo-streak-builds-habit : +1.7% day 7, loss aversion, two freezes +0.38%
- https://blog.duolingo.com/improving-the-streak/ : streak split from goal, +3.3% day 14, +10.5% on a streak
- https://blog.duolingo.com/world-character-visemes : visemes, state machine, timing data
- https://blog.duolingo.com/core-tabs-redesign : 2026 tabs, consistency and purpose, four directions
- https://blog.duolingo.com/widget-feature/ : widget content and moods
- https://blog.duolingo.com/duolingo-energy/ : company case for Energy, how it drains and refills
- https://rive.app/blog/duolingo-s-ai-powered-video-call-brings-lily-to-life : 64+ idles, listening, waiting behaviour
- https://rive.app/blog/creative-technologists-duolingo-s-solution-to-the-designer-to-developer-handoff : asset is the final product
- https://developer.apple.com/news/?id=jhkvppla : path in place of tree, "fun and motivation company"
- https://www.mindtheproduct.com/lessons-from-duolingos-product-handbook/ : notifications, V1s, no tours
- https://raggededge.com/work/wise/ : rebrand scope and claimed results
- https://the-brandidentity.com/interview/how-the-ragged-edge-and-wise-teams-came-together-to-craft-a-pivotal-rebrand-for-the-worlds-money : tapestries, APCA, icons, type
- https://medium.com/transferwise-design/wise-sans-refined-expressive-by-default-51b019b700af : character in the default alphabet
- https://web.archive.org/web/20250215143627/https://wise.design/foundations/colour : colour roles, balance, APCA scores
- https://wise.design/ and https://wise.design/direction : current public gallery, docs locked
- https://wise.com/gb/blog/helping-recipients-track-transfers : tracker and unhappy cases
- https://www.itsnicethat.com/articles/airbnb-app-redesign-140525 : Teo Connor on the 2025 app
- https://www.wallpaper.com/travel/airbnb-launches-experiences-services-brian-chesky-interview : background, skimmed
- https://news.airbnb.com/airbnb-2025-summer-release/ : scope of the redesign
- https://news.airbnb.com/total-price-display-is-now-standard-globally : total price default, 17 million toggle users
- https://medium.com/airbnb-engineering/motion-engineering-at-scale-5ffabfc878 : declarative transitions
- https://onethingnewsletter.substack.com/p/airbnbs-relaunch-and-the-texture : critique of the texture trend
- https://www.netflix.com/tudum/articles/netflix-new-tv-layout : 2025 TV layout
- https://www.mindtheproduct.com/netflix-introduces-major-tv-product-redesign/ : statements by CPO and CTO
- https://help.netflix.com/en/node/2102 : autoplay preview setting

Inspected as code or files: `a0.muscache.com/videos/search-bar-icons/lava/HouseSelected.lava`, `.../unified/lava/Globe_Selected_180px_02.lava`, `SharedLavaPlayer` and `AirLava` scripts on airbnb.com.

Search summaries only, not opened: Revolut community threads on UI changes; press coverage of the 2020 Netflix autoplay switch; third-party notes on Duolingo sounds and Energy complaints.

New captures in `_captures/`: `airbnb/lava-0..7`, `airbnb/scroll-mid`, `wise/bars-settled-*`, `airbnb-search` (1440, 390), `airbnb-release`, `wise-fees` (1440, 390), `wise-design` (home, direction, docs), `netflix-title`, `revolut-plans`, `duolingo-register`, `duolingo-design`, and `store-us-*` / `store-gb-*` for all five.
