---
name: ui-design
description: Give a website, landing page or app its look and character - an idea taken from its audience and subject, type, colour, pictures, motion - and check the result on real screens. Invents no features. Use when the user says "make it look good", "design a landing page", "build a site for", "it looks generic / boring / AI-made", "make this header better", "redesign", "more character", "clean / minimal / professional, like Linear or Notion", "something like this site", or gives a screenshot, link or Figma file to follow. Works with or without a reference. For how an app works (functions, screens, navigation, forms, states, daily use) use functional-ui-design, which calls this skill for its look.
---

# ui-design

You can already make a good-looking page. This skill adds three things: the right order, the questions that get skipped, and checks on real screens. Where it is silent, trust your own eye and be confident. **How loud is a decision** (quiet, balanced or expressive, step 3), and it comes before any idea about the look: a work tool is not a festival poster. Confident means exact and clear in every register, large and colourful only in some.

**Who decides:** the user, then the project's own design system, then this skill. If a design system exists, use its tokens and components and spend your ideas only where it leaves room. Whatever the user asks for by name stays, even if a rule here says otherwise; say once what it costs.

**Invent no functions.** Build what was asked for, plus what known products of this kind have. A new function, page, section or integration needs a request for something new; "make it unique" or "make it stand out" is about the look, so make the look stronger: more exact and more its own, within its register. Ideas of your own go into the report as proposals.

## How much of this do you need?

| Task | Do |
|---|---|
| Fix one thing (button, spacing, colour) | Look at it, fix it in the project's own values, look again at 390 and 1440. Open nothing else |
| Improve one part ("make the header better") | **Part**, below |
| New page, new site, new look | **Whole**, below |
| An app people use often | Load `functional-ui-design` first. It fixes functions, layout and core loop, then comes here for the look |

If `functional-ui-design` is not installed, do its first job yourself before any styling: list what every known product of this kind lets people do, and keep their basic layout.

## Part

1. Take a picture of the whole page, not only the part. Write down: what this part must let people do, what is good and stays, what is wrong (at most three points).
2. Find the values around it: type, colours, spacing, radius, motion. The new part must look like it belongs.
3. Change it. Open the one reference file that fits the main problem, if any.
4. Compare before and after at 390, 768, 1440, 1920, 2560, light and dark. Something that was good and is now gone comes back.

## Whole

Open each file when its step begins, not all at the start. Each step leaves something written, a few lines each. Keep it with the work (the project's design file if there is one) so later sessions follow it.

| Step | Output | Open |
|---|---|---|
| 1. **Purpose.** For whom, at which moment, and which expected function matters most to them? | One sentence. That function gets the best place, the most care and the best feel | [direction.md](references/direction.md) |
| 2. **Skeleton.** The layout people know from this kind of page or app | The parts in order, and where the function from step 1 sits | Page: [landing.md](references/landing.md). App: `skeletons.md` in functional-ui-design |
| 3. **Register, then direction card.** First quiet, balanced or expressive, from who uses it, how long, and what is at stake. Then the idea of the look, name, voice, type, colour, shape, one sign, how loud and where | The register with its reason, the card, thirteen lines | [direction.md](references/direction.md). Quiet: [quiet.md](references/quiet.md) too. With a reference from the user: [references.md](references/references.md) first |
| 4. **Real material.** Final words, real pictures, true facts. If the content is the product (films, lessons, recipes), make it before the frame around it | Text of every section, list of pictures with source and licence | [pictures.md](references/pictures.md) |
| 5. **Tokens and one screen.** Build the most important screen fully before the others | One finished screen, seen at five widths | [type-colour-space.md](references/type-colour-space.md) |
| 6. **The rest** | All screens and states | |
| 7. **Motion.** Every visible change that the user causes is shown as a change; a jump needs a reason | The motion list: from, to, what moves, how long, or "jumps, because". Then built | [motion.md](references/motion.md), code in [motion-recipes.md](references/motion-recipes.md) |
| 8. **Critique,** two rounds, a third if the second found a real fault | Keep, defects, one push, what the push cost | [critique.md](references/critique.md) |

If the user is there, show step 1 and the card in a few lines and go on building; they can correct you early. Ask only when two readings would give entirely different work.

**With a reference from the user** the order stays the same. The reference answers part of step 3, the purpose still comes from this product.

**App plus landing page:** the app comes first, one card serves both. The page may be one step louder. It shows the app's real parts, imported or running, so the demo cannot lie, and never promises a feel the app does not have.

## Look

```bash
node <this skill>/scripts/look.mjs <url> <outDir> [--steps file.mjs] [--zoom "selector, selector"]
```

Takes pictures at 390, 768, 1440, 1920 and 2560 in light and dark, puts them on one sheet (`sheet.png`), and lists sideways overflow, targets under 24 px, weak text contrast measured on the pixels behind the letters, and how much strong colour and how many hues each picture has. A steps file signs in, opens a dialog or presses the theme switch first. It uses the project's Playwright or says how to get it. Without it, take the same pictures with whatever browser tool you have.

The list is only half of the result. Open the sheet, then single pictures at full size, then `zoom.png`: the ends and corners of what is selected, hovered, focused and nested, five times enlarged. Holes, dull parts and wrong emphasis are only visible to you.

## Done when

- [ ] The function that matters most to these people has the best place and feels best. On a site, their most urgent question is answered on the first screen.
- [ ] Nothing is built or hinted at that the user did not ask for and known products do not have.
- [ ] The register is on the card with its reason, and the pictures match it. In doubt it was the quieter one.
- [ ] The look could not belong to just anybody: you can say what in it comes from this audience and subject. In quiet: which words, order and detail.
- [ ] Anyone who knows this kind of product finds their way at once.
- [ ] The most important thing on every screen stands out from the rest. If everything shouts, make the rest quieter, not the important thing louder.
- [ ] Every section has an answer for extra width. No holes at 1920 and 2560.
- [ ] The colours are counted (critique.md): few hues, nothing large that is bright. It looks like a product for adults, or it is one for children. Quiet looks careful beside the best known product of its kind, not merely empty.
- [ ] Corners follow the card: round by role, inner and outer fit each other, or sharp with a reason.
- [ ] Light and dark both work, or one look was chosen and you say so.
- [ ] Every state the user can set (pinned, chosen, done) is visible at a glance.
- [ ] Nothing jumps without a reason. The motion list covers every change you found by pressing everything, exits included, and a fast second press does no harm.
- [ ] Every picture is real, licensed, or simple art that belongs to the content. The licence is noted.
- [ ] No invented numbers, quotes, customers or logos. Claims are true on phone and desktop.
- [ ] `look.mjs` ran and its findings are fixed or explained.
- [ ] You used the thing once yourself, with a pointer and with the keyboard.

Report to the user: what the idea of the look is in one sentence, pictures, what you left out on purpose, and what you could not check. One or two ideas for something new may follow, one line each, marked as proposals that are not built.
