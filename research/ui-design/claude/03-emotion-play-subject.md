# Emotion, play and subject

How a product should feel, whether it needs play, and how its subject steers the answer.
Tags: `(inference)` is my own reasoning. `(from memory)` is something I know but did not open a page for. `(snippet)` means I saw a search summary only, not the page.

## Top findings

1. **Character and play are two different dials.** A money, health or school product can be very bold (huge type, strong colour, a real wordmark) and have zero play. Wise sets the amount in a heavy display face on a deep green field and uses no mascot or confetti in the transfer form. "Serious subject" must never translate into "grey" (inference from the Wise captures).
2. **Delight potential falls as use frequency rises.** Family's team states it as a curve: subtle motion on frequent actions, confetti and easter eggs on rare ones (wallet backup, trash, first-time guidance). Emil Kowalski: no animation on keyboard actions, UI motion under 300ms.
3. **Score two play levels, not one:** one for peaks and brand surfaces, one for the repeated loop. Frequency caps only the loop; stakes and arrival mood cap both (procedure below; inference).
4. **Celebrate the user's achievement, never the company's gain or a risky act.** Robinhood used one confetti for first trades and referrals, dropped it in 2021 under criticism, and in a 2024 Massachusetts settlement agreed to stop celebratory imagery there.
5. **A face raises expectations.** Across five studies (one with about 35,000 chats), humanlike chatbots lowered satisfaction and purchase intent when the customer arrived angry and the problem stayed unsolved. Telling people the bot's limits first reduced the damage.
6. **Humour can cost trust even when it wins friendliness.** NN/g's test: a jokey insurance page was friendlier (+0.3) but less trusted (-0.3); a casual bank page won on friendliness, trust and recommendation. So "casual" and "funny" are separate settings. Trust explained about 52% of desirability, friendliness about 8% more.
7. **Forgiveness beats guilt in streaks, and it is measurable.** Duolingo: a second streak freeze raised daily actives by 0.38% without more days off; lowering the daily bar kept over 40% more people on a 7-day streak (secondary). A visibly broken streak demotivates, so do not display the break.
8. **The best delight is physical response, not decoration.** (Not Boring) puts 6 or 7 feedback layers on one checkbox, varies the click across about a dozen samples so it does not wear out, and makes completion a press and hold.
9. **The ending is remembered out of proportion** (peak-end rule). Design the last screen of every task and of leaving (cancel, export, delete) on purpose; a guilt-trip exit becomes the memory of the product.
10. **In schools and for children some "engagement" patterns are off the table by law or code:** no emotion inference in EU education (AI Act Art. 5(1)(f)), no exploiting age vulnerabilities (5(1)(b)), and the UK Children's Code says not to nudge children into giving data or weakening privacy, and to nudge toward breaks and saving instead.

## Theory, turned into choices

### Norman's three levels (from memory; jnd.org)
| Level | What it is | Design choice | Where to check it |
|---|---|---|---|
| Visceral | first half second, senses | palette, type weight, material, hero object | screenshot blurred and at thumbnail size: is it recognisably this product? |
| Behavioural | doing the task | response time, direct manipulation, feedback, undo | do the task ten times in a row; what grates by the tenth? |
| Reflective | what it says about me, what I remember | summaries, milestones, naming, share cards, voice | what would the user tell a friend about it? |

Rule: a problem at one level is not fixed at another. A mascot (visceral) does not repair a slow save (behavioural).

### Walter's pyramid
Functional, reliable, usable, then pleasurable. NN/g splits delight into **surface** (animation, microcopy, imagery, sound) and **deep** (flow, the tool gets out of the way), and warns that surface delight on a weak base reads as gimmick. Practical gate: do not add surface delight to a flow that has no error state, no loading state or no undo.

Do not read the pyramid as "personality last". Voice, palette and type are decided at the start; only decorative moments wait for a working base (inference). Attractive design also makes people forgive small problems, not big ones, and it can hide problems in testing: in one NN/g case a user struggled with a task yet rated it easy and praised the colours. So judge delight by watching the task, not by asking "do you like it".

### Desmet: name the emotion before designing it
- Desmet and Hekkert separate three layers of product experience: aesthetic, meaning, emotional. Emotion comes from **appraisal**: how the thing bears on the person's concern right now. The same confetti is joy after a finished course and an insult after a declined payment.
- Desmet's later typology has 25 distinct positive emotions (pride, hope, joy, relief, relaxation, confidence, courage, admiration, desire, satisfaction, kindness and more). "Delight" is too coarse to design for.

Procedure for an agent: for each key moment write `concern -> emotion -> one device`.

| Moment | Concern | Target emotion | Device |
|---|---|---|---|
| transfer sent | "is my money safe?" | relief | exact amount, recipient, arrival time, calm state change, no confetti |
| lesson done | "am I getting anywhere?" | pride | progress that visibly grows, character reaction |
| first project created | "can I do this?" | confidence | the result appears instantly, editable, with a next step |
| inbox cleared | "am I finished?" | relaxation | open space, one quiet picture, no new task pushed |
| upload failed | "did I lose it?" | reassurance | "Your file is still here", retry button |

### Peak-end rule
People judge an experience mostly by its most intense moment and its end (cold water study, Kahneman and Fredrickson 1993). So:
- find the worst moment first and fix it; a negative peak outweighs a new animation;
- give every flow a designed ending that states what was achieved and what happens next;
- let progress speed up near the end (NN/g: it feels faster), without faking completion;
- no "please don't go" pop-ups.

## Where play belongs, and where it hurts

| Place | Why it works | What to put there | Limit |
|---|---|---|---|
| Peaks (first success, milestone, finished set) | rare, earned, memorable | motion, haptic, sound, character | scale to the size of the achievement |
| Waits over about 2s | attention is free | progress that says what is happening, a small touchable toy | never make the wait longer to show it off |
| Empty states | no data to protect | illustration, sample content, one action | the joke never replaces the action |
| Endings (done, inbox zero, session end) | peak-end | summary, calm picture | do not push more work |
| Brand surfaces (landing, onboarding, launch, About, 404, changelog, email) | low frequency, identity | the boldest expression in the product | real content still readable in 5 seconds |
| Hidden corners (easter eggs) | costs nothing to those who miss it | gestures, secret themes | never on the primary path |

Play hurts, and what to do instead:
- **Errors with loss** (failed payment, lost work): no joke, no character. Say what happened, what is safe, the next step.
- **Money, health, legal, grades:** confirm with precision. Show the number large, the timestamp, the reference.
- **Repeated actions** (dozens per day): replace animation with immediacy. A state change under 100ms (from memory), optimistic update, undo.
- **Keyboard actions:** no motion at all.
- **Irreversible actions:** friction on purpose (name what will be deleted), no cheerful colour.
- **Arrival while angry or anxious** (support, outage): drop the persona.

Asana shows a good middle way: celebration creatures are opt-in, appear only occasionally and at random after completions. Some users ask for them every time, which is a sign the rarity works (inference). Copy the opt-out and the rarity; be careful with random rewards for children, since variable reward is also the slot machine pattern.

## Delight that survives daily use

The test: **imagine the moment on its 200th occurrence.** Then pick a survival method:

1. **Make it shorter than the user's next action** and never block input.
2. **Vary it.** (Not Boring): about a dozen near-identical click samples. For visuals, vary small parameters (angle, particle spread), not the meaning.
3. **Make it rare and earned.** Duolingo keeps special animations for milestone days; a new extension animation raised new-learner day-7 retention by 1.7%.
4. **Make it answer the input.** Physics that follows the finger stays fresh because the user causes it (inference).
5. **Carry information.** Family's commas sliding while you type an amount help you verify the number.
6. **Let people switch it off** (sound, haptics, celebrations) and respect reduced motion.
7. **Front-load it.** A streak going 2 to 3 is +50%; 200 to 201 is +0.5% (Duolingo). Early moments carry more felt progress, so later ones need milestones.

### Examples

| Product | What it does | Transferable rule |
|---|---|---|
| Duolingo | mascot and cast, milestone transformations; chose a phoenix because the "keep the flame alive" metaphor did not land in every culture; freezes | retention play must have a safety net; test metaphors across cultures |
| Family | trays, directional transitions, confetti only after backup, trash that tumbles with sound | delight budget goes to rare features; polish everywhere |
| (Not Boring) | checkbox as a 3D event, sound, haptics, press and hold; standard buttons and popovers left alone | one hero interaction goes wild, the chrome stays predictable |
| Asana | occasional opt-in creatures | rarity plus off switch |
| Headspace | warm illustration and a simple character to "demystify"; one Today view instead of category tabs | character lowers the fear of a subject; calm also means fewer choices |
| Finch | a pet that grows with self-care; missed days get only encouragement. A Slate reviewer still found it pulled time into coins and decorating, and the "missed you" messages pushed her away | forgiveness is good; watch that the game does not replace the goal, and that affection is not used as a nag |
| Mailchimp | voice constant, tone follows the reader's state; "subtle over noisy, wry over farcical"; the mascot winks but never talks | a silent mascot cannot say the wrong thing |
| Monzo | three layers (kindness always, "everyday magic" and wit by channel); operational messages get no wit at all | a tone table per surface |
| Wise (captures) | heavy condensed caps, green fields, huge numerals; the form itself is plain and exact | character through type and colour, none through jokes |
| Arc (cautionary) | loved for personality and new ideas, but its CEO named a "novelty tax": too much to learn for most people; new feature work stopped (security load and an AI pivot also played a part) | spend novelty on look and feel, keep navigation familiar |
| Things (from memory) | the draggable Magic Plus button, a checklist that fills like a pie | delight as a physical tool that does work |
| Slack (from memory) | friendly loading lines and empty states | rotating jokes wear out for daily users and fail in translation; show useful tips or nothing |
| Stripe (from memory) | ambitious gradients and motion on marketing pages, a quiet precise dashboard | two registers in one brand |
| Amie (from memory) | playful calendar with music and illustrations | a crowded, dull category leaves room for personality |
| Revolut (snippet) | colour, illustration, rounded controls | colour can carry energy without jokes |

### Why Clippy failed
- It interrupted unasked and often misread the situation.
- It was built on a "tragic misunderstanding" (Alan Cooper) of research that people treat computers socially: that calls for good manners, not a face.
- Luke Swartz's thesis: agents should leave users in control and follow etiquette; the proactive letter help was the worst offender, though some users liked it (snippet, secondary account).
- Microsoft turned it off by default in Office XP and removed it in 2007.

Rule: a character may react to what the user did; it may not guess and interrupt. If it can be proactive, one dismissal silences that kind of message for good (inference).

## Characters, sound, haptics, materials

### Mascot decision
Use one only if at least two are true: the product needs motivation over weeks; the subject frightens or bores; the audience chose it for themselves; the product has to speak often (coaching, reminders). Otherwise get character from type, colour, shape and motion (inference).

If used: give it a job (shows state, reacts to progress), a small set of poses, and written limits (never at payment, data loss, consent, or a failed grade). Design a way to turn it down. Do not let it express sadness or disappointment at the user. Never let it pretend to be a person; if it is AI, say so.

Observed: Duolingo's cookie banner reads "Duo loves cookies", with Accept and Reject at equal weight. The equal buttons are right; I would not let a mascot front a consent choice for children (inference).

Age cue (snippet, one older study of children): characters for young children tend to have big heads and big round eyes, so those proportions read as "for little kids" to teens.

### Sound
- Default off on the web; default on only where sound is part of the job (timer, language audio, game).
- Use it for feedback, not decoration; silence is a choice to make (Material, snippet). Microsoft's Windows guidance: when in doubt, no sound.
- Frequent sounds: short, soft, varied. Rare sounds may be bigger. Never the only channel.
- (Not Boring) plays sound even with the mute switch on. Treat that as a signature of a paid novelty app, not as a default.
- In classrooms assume sound is off or disturbing (inference).

### Haptics (Apple HIG)
- Use system patterns with their documented meanings (success, warning, error, selection, light to heavy impact).
- One cause, one pattern, everywhere. Never reuse the failure buzz for success.
- Match intensity and sharpness to the animation. Prefer short and discrete.
- Optional, and the app works fully without them.
- "The best haptic experience is one that people may not be conscious of, but miss when it's turned off."

```js
// web: progressive enhancement only (iOS Safari has no vibrate, from memory)
const tick = () => { if (!matchMedia('(prefers-reduced-motion: reduce)').matches) navigator.vibrate?.(10); };
```

### Sensory metaphor and materials
Pick **one** material that comes from the subject and let it decide shape, motion, sound and texture (inference):

| Material | Shape and light | Motion | Fits |
|---|---|---|---|
| paper | flat, soft shadow, grain | slide, fold | notes, reading, school work |
| glass | blur, thin highlight edge | float, fade | media overlays, system layers |
| clay / toy | thick bottom edge, big radius | squash and bounce | learning, habits (Duolingo's raised buttons) |
| metal / instrument | hairlines, tabular figures, tight radius | snap, detent | finance pro, audio, dev tools |
| plants / living | organic shapes, growth | slow, eased | wellbeing, long habits (Finch) |

Allen's argument: a screen removes texture, so you must "layer and layer" to put it back. The counterweight: keep standard controls behaving normally.

## How subject and stakes set the feel

| Subject | Tone | Density | Speed | Colour | Motion | Words |
|---|---|---|---|---|---|---|
| Money | steady, exact | medium; numbers dominate | instant, confirmed | one confident brand field; red/green only with sign or icon | state changes, little bounce | plain, named amounts and dates |
| Health | calm, kind | low for patients, high for clinicians | unhurried but responsive | warm, soft, high contrast | slow ease, no surprises | no blame, no euphemism |
| Learning / habit | cheering | low, one thing per screen | snappy | saturated, several accents | springy, celebratory peaks | short verbs, effort praised |
| Developer / pro tool | dry, confident | high | keyboard instant | restrained surfaces, sharp accent | almost none in loop | technical, no filler |
| Creative tool | energetic | chrome recedes | direct manipulation | the work supplies colour | tactile | invites trying |
| Kids | warm, clear | very low | forgiving | bold | large, readable | reading level of the age |
| School admin / teachers | respectful colleague | medium to high | few clicks | calm with one identity colour | functional | saves time, no cuteness |
| Commerce / entertainment | expressive | image-led | fast browse, calm checkout | bold | rich in browse, quiet at pay | benefit first |
| Public service / legal | plain, dignified | medium | predictable | accessible | minimal | plain language |
| Grief, crisis, abuse, mental health emergency | quiet | very low | immediate | muted warmth, never alarming | none decorative | direct, human help first |

Red means gain or luck in some markets, including Chinese stock tickers (from memory). Never encode meaning by colour alone.

## Play scoring method (inference; tune on real projects)

Answer six questions, then compute.

| Question | Score |
|---|---|
| S stakes: what can go wrong? | 0 nothing lasting; 1 effort or time lost; 2 money, health, grades, legal, personal data of others |
| M mood on arrival | +1 curious, bored, or needs a push to start; 0 task-focused; -1 anxious, angry, ill, grieving |
| A audience | +1 chose it for themselves (consumer, child learner); 0 mixed; -1 experts or staff using it because work requires it |
| C competition sameness | +1 the category all looks alike; 0 otherwise |
| F frequency of the core action | rare, daily, many times an hour |
| L session | under 2 min, 2 to 10, long focus |

**Peak level** = clamp(2 + M + A + C - S, 0, 4)

**Loop level** = min(Peak, cap): cap is 1 for many times an hour, 2 for daily (3 if motivation is the product), Peak for rare. Long focus sessions: nothing moves unless the user acted.

**Errors with loss, consent, payment, deletion:** always 0.

| Level | Name | What is allowed |
|---|---|---|
| 0 | Precise | bold type and colour, excellent response, no jokes, no celebration |
| 1 | Warm | plus human voice, physical press and drag response |
| 2 | Expressive | plus illustrated empties and endings, rare celebrations |
| 3 | Playful | plus character, sound and haptics, collectibles or progress worlds |
| 4 | Game | play is the product; still honours the zero list |

Level 0 is not plain. It still has a distinct look.

Worked examples (loop / peak):

| Product | S, M, A, C | Peak | Loop |
|---|---|---|---|
| language app | 0, +1, +1, 0 | 4 | 3 (motivation is the product) |
| consumer banking | 2, -1, +1, +1 | 1 | 1 |
| issue tracker | 1, 0, -1, +1 | 1 | 1 |
| weather app | 0, 0, +1, +1 | 4 | 2 |
| patient portal | 2, -1, 0, 0 | 0 | 0 |
| teacher gradebook | 2, 0, -1, +1 | 0 | 0 |

**Where to spend it**, in this order: (1) the one action that is the product (make its response the best thing in the app), (2) the first success, (3) the ending, (4) empties and waits, (5) brand surfaces. Pick at most one "hero moment" for level 2 and three for level 3. Marketing pages may go one level above the product, never so far that they promise a feel the product lacks.

User override: if the user asks for bold or playful, raise by one, but the zero list stays.

## The emotional arc

| Stage | Visitor's question | Target feeling | Do | Failure |
|---|---|---|---|---|
| Landing | "is this for me?" | desire, curiosity | show the real product or hero interaction moving; biggest expression | generic claims, a demo that is nicer than the app |
| Sign-up | "what will it cost me?" | trust | ask little, say why | mascot pressure, surprise paywall |
| First use | "can I do it?" | confidence | a real success within the first minute, then the first peak | tour before doing |
| Daily use | "is it quick?" | competence, flow | speed, memory of preferences, small variation | the launch animation again, nagging |
| Return after absence | "am I in trouble?" | welcome | "Here is where you left off" | broken-streak screen, guilt |
| Trouble | "did I break it?" | reassurance | cause, what is safe, next step | "Oops!" |
| Leaving | "will they let me?" | respect | cancel in as few steps as sign-up, offer export, say what gets deleted and when | confirmshaming, hidden cancel, sad mascot |

## Voice and microcopy

Fix a voice (who is speaking), then set tone per surface by the reader's state (Mailchimp, Monzo). Monzo's order of strength: kindness everywhere, vivid words in marketing, wit only where nothing is at risk; "a pinch of humour, not a dollop"; apologise once, then fix.

| Situation | Before | After |
|---|---|---|
| payment declined | Oops! Something went wrong :( | Your bank declined the card. Nothing was charged. Try another card. |
| save failed | Error 500 | We could not save. Your text is still here. Retry |
| empty list | No data | No invoices yet. Create one, or import from a spreadsheet. |
| delete | Are you sure? | Delete "Class 3B" and its 214 grades? This cannot be undone. Delete class / Keep it |
| streak lost | You lost your 40-day streak! | 40 days learned. Start the next run with today's lesson. |
| unsubscribe | No thanks, I like paying more | Unsubscribe / Keep emails |
| notification | Duo misses you... | Your 5-minute review is ready. |
| success | Congratulations!!! Your operation was completed successfully | Sent. Anna gets 500 EUR today. |
| AI limit | I'm your buddy, ask me anything! | I am an AI. I can explain tasks; I cannot see your grades. |

Checks: would you say it face to face? does it still work on the tenth reading? does it survive translation (no puns in core UI)? In languages with grammatical gender such as Polish, write past-tense messages so they do not assume the user's gender (from memory).

## Ethics, children, wellbeing

**Never, at any play level** (deceptive.design lists 18 patterns): confirmshaming, fake urgency or scarcity, hard to cancel, preselection against the user's interest, hidden costs or subscriptions, nagging, addictive design, currency confusion, disguised ads, fake social proof.

**Test for any engagement mechanic:** would the user thank you for it if you explained exactly how it works? Does it serve their goal or your metric? (inference)

**Children and schools**
- Children's Code (snippet; the page blocked automated reading): no nudges toward giving more data, weakening privacy or misstating age; do encourage breaks, saving and stopping, with defaults that differ by age band.
- EU AI Act Art. 5: no purposefully manipulative techniques causing significant harm, no exploiting vulnerabilities due to age, no inferring emotions in education institutions (medical and safety exceptions). So a school product must not "read" a pupil's mood from camera or voice to adapt its mascot.
- AI characters: state that it is AI, do not simulate friendship or hurt feelings, do not ask for secrets, and point to a trusted adult or a helpline when a child discloses distress (inference).
- Reward effort and strategy, not only unbroken chains; no public rankings by default; streaks counted in school days so weekends and illness cost nothing (inference; INSEAD advises flexible streaks and repair).
- Natural stopping points: end a session with "done for today", not an autoplaying next lesson.
- Collect only the activity data a feature needs; playful personalisation is still profiling.

**Adults at work (teachers, staff):** no gamified productivity scores or streaks on workload; wellbeing here means fewer clicks, saved drafts, and no evening pings by default (inference).

## Culture and age

- Young children: large targets; dragging and small clicks are hard; test by band (3 to 5, 6 to 8, 9 to 12) (snippet, NN/g).
- Teens: "kid" repels them; no childish graphics or imitation slang; short text, fast load, things they can do (NN/g, older research).
- Older adults: not a reason for grey. Keep larger type, strong contrast, labelled icons, no time limits on reactions (from memory).
- Metaphors and gestures differ by culture (Duolingo's flame). Localise jokes by rewriting them or drop them.
- Cute is normal for serious institutions in some places, Japan for example (from memory). Ask what the market's banks and schools look like before judging what is "too playful".

## Decision rules for the skills

1. `[both]` Set character (type, colour, shape) and play level separately. High stakes lower play, never character.
2. `[both]` Before designing, write the six scores and the peak and loop levels in the plan.
3. `[both]` For each key moment write concern, target emotion, one device.
4. `[functional]` If an action repeats many times an hour, no decorative motion; make it instant with undo.
5. `[functional]` If an action is keyboard-triggered, do not animate it.
6. `[both]` If motion is in the UI loop, keep it under 300ms and interruptible.
7. `[both]` Run the 200th-time test on every delight; if it fails, shorten, vary, make rarer or cut.
8. `[both]` If something fails and the user could lose money or work: no humour, no character; say what happened, what is safe, what to do.
9. `[both]` Celebrate only what the user would celebrate. Never celebrate a purchase, trade, bet or referral.
10. `[functional]` Every flow gets a designed ending: result, proof, next step or permission to stop.
11. `[functional]` Every streak has repair or freeze, hides the broken state, and allows rest days.
12. `[both]` Sound and haptics: optional, never the only signal, sound off by default on the web.
13. `[ui]` Choose one material from the subject and derive shape, motion and texture from it.
14. `[ui]` The landing page shows the hero interaction for real; it may be one play level above the product.
15. `[ui]` If all competitors look alike, differentiate with look and voice, keep navigation conventional.
16. `[both]` Add a mascot only if two of: long motivation, scary or boring subject, self-chosen audience, frequent speech. Give it a job and a forbidden list.
17. `[both]` A character reacts; it does not guess and interrupt.
18. `[both]` If users may arrive angry, drop the persona and state what the assistant can do before they type.
19. `[both]` Leaving is as easy as joining.
20. `[both]` If minors may use it: no loss framing, no guilt, no public ranking by default, no emotion detection, visible stopping points.
21. `[functional]` Respect `prefers-reduced-motion`; replace movement with an opacity or colour change, keep the feedback.

```css
.peak { animation: pop 450ms cubic-bezier(.2,1.6,.4,1); }
@keyframes pop { from { transform: scale(.6); opacity: 0 } }
@media (prefers-reduced-motion: reduce) { .peak { animation: fade 150ms } @keyframes fade { from { opacity: 0 } } }
```

## Disagreements and open questions

- **Minimalism against richness.** Allen wants layers and texture; Kowalski and NN/g push restraint. They agree more than it seems: richness on one hero interaction, restraint on frequent and keyboard actions.
- **Pyramid order against "character first".** Walter puts pleasure last; skill users want bold character. Resolution here: identity early, decoration late.
- **Do streaks help people or metrics?** Duolingo reports retention and course completion (correlation: 3.6 times is not proof of cause). Critics report anxiety and the count replacing learning. I found no study on children.
- **Do random rewards belong anywhere?** Asana uses them harmlessly; the same schedule drives compulsive use. I would avoid them for minors.
- **Does delight wear off, and how fast?** The frequency rule is widely held by practitioners; I found no controlled long-term study.
- **The scoring formula is unvalidated.** It is a way to force the questions. Test it on five real briefs before putting numbers in a skill.
- **Unverified here:** Things, Slack, Stripe, Amie details; the Children's Code age table; Norman's book text.

## Sources

- https://www.nngroup.com/articles/theory-user-delight/ : surface and deep delight, pyramid, when delight fails.
- https://www.nngroup.com/articles/peak-end-rule/ : peak-end study and design uses.
- https://www.nngroup.com/articles/aesthetic-usability-effect/ : attractive design forgives small problems and hides them in tests.
- https://www.nngroup.com/articles/tone-voice-users/ : tone test numbers for insurance, bank, security, hospital.
- https://www.nngroup.com/articles/usability-of-websites-for-teenagers/ : teens and childishness.
- https://benji.org/family-values : frequency and delight, rare-moment examples.
- https://developer.apple.com/news/?id=9ab1g4r3 : (Not Boring) Habits design, Allen's quotes.
- https://developer.apple.com/news/?id=fkfnhq8u : Headspace warmth and simplification.
- https://developer.apple.com/design/human-interface-guidelines/playing-haptics : haptics rules (read through the page's JSON).
- https://emilkowal.ski/ui/you-dont-need-animations : frequency, keyboard, 300ms.
- https://blog.duolingo.com/how-duolingo-streak-builds-habit : freeze, milestone and streak numbers.
- https://blog.duolingo.com/streak-milestone-design-animation : phoenix, culture, milestones.
- https://mobbin.com/blog/streaks-are-about-losing-a-study-of-859-streak-designs.md : secondary streak figures, fear against forgiveness.
- https://knowledge.insead.edu/marketing/consumer-streaks-are-motivating-key-keeping-them-alive : broken streaks and repair (Silverman and Barasch).
- https://styleguide.mailchimp.com/voice-and-tone/ : voice against tone, the silent mascot.
- https://monzo.com/tone-of-voice/ : writing principles and tone by channel.
- https://asana.com/inside-asana/new-celebrations : occasional, opt-in celebrations.
- https://slate.com/technology/2026/09/finch-app-self-care-wellness-review.html : Finch's forgiveness and its downsides.
- https://www.ama.org/2021/10/20/when-humanlike-chatbots-miss-the-mark-in-customer-service-interactions/ : anger and humanlike bots.
- https://en.wikipedia.org/wiki/Office_Assistant : Clippy history.
- https://www.cnbc.com/2021/03/31/robinhood-gets-rid-of-confetti-feature-amid-scrutiny-over-gamification.html : confetti removal; the 2024 settlement is from https://www.bostonglobe.com/2024/01/18/business/robinhood-agrees-pay-75-million-settle-complaints-over-its-sales-practices/ (snippet).
- https://www.deceptive.design/types : the 18 patterns.
- https://ai-act-service-desk.ec.europa.eu/en/ai-act/article-5 : prohibited practices (a), (b), (f).
- https://ico.org.uk/for-organisations/uk-gdpr-guidance-and-resources/childrens-information/childrens-code-guidance-and-resources/age-appropriate-design-a-code-of-practice-for-online-services/13-nudge-techniques/ : nudge standard (snippet only, blocked).
- https://ijdesign.org/index.php/IJDesign/article/view/66 and https://ijdesign.org/index.php/IJDesign/article/view/1190 : Desmet's framework and 25 emotions (snippets only, blocked).
- https://jnd.org/emotional-design/ : Norman (not opened).
- https://www.inc.com/connor-jewiss/this-popular-web-browser-earned-a-cult-following-its-now-officially-dead/91459351 : Arc and the novelty tax (snippet).
- https://api.thecrimson.com/article/2005/4/28/what-not-to-do-with-a : Swartz's Clippy thesis (snippet).
- https://m2.material.io/design/sound/applying-sound-to-ui.html : sound and silence (snippet).
- Captures in `_captures/wise` and `_captures/duolingo`.
