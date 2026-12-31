---
name: functional-ui-design
description: Plan, build and check the interface of something people use again and again, so that it works the way they expect, nothing basic is missing and nothing is invented. Use for an app, tool, tracker, dashboard, editor, player, chat, shop, course or settings, and for its parts (navigation, forms, menus, search, lists, empty and error states, shortcuts, mobile version). Triggers on "build me a ... app", "make a tool for", "this is confusing", "hard to use", "something is missing", "make it work on the phone", "add a screen for". Leads for apps and takes only the look from ui-design. For landing pages, websites, colours, type, pictures and "make it look better", use ui-design instead.
---

# Functional UI design

An app fails in two ways that its builder does not notice: a function that everybody expects is missing, or an idea about the look has taken over the layout. This skill puts the steps in an order that prevents both. Inside each step, use your own judgement. The numbers are starting values unless a source is named.

**Invent no functions.** Build what was asked for, plus what known products of this kind have. A new function, page or integration needs a request for something new; "build me a ... app", "make it unique" and "make it really good" are not one. Ideas of your own go into the report as proposals.

## How much of this do you need?

| Task | Do |
|---|---|
| A fix or one control (a button, a menu, a field) | Read the matching part of `references/controls.md` or `states-and-speed.md`. Build it. Walk it once as a path (`references/check.md`, "Gap walk"). Nothing else |
| One part of a page ("make the header better") | Write one line: what do people do here, and what is in the way? Fix that first, keep everything else. If the complaint is about looks, use `ui-design` |
| A new screen or feature in an existing app | Steps 1 to 3 for this feature only, in ten lines. Follow the app's own patterns. Then 5 and 6 |
| A new app or a rebuild | All six steps |
| "This app is hard to use" | Step 6 first, on the app as it is. Fix what it finds, in order of harm. Then compare with the skeleton |

**The project comes first.** If it has a design system, components or conventions, use them, even where this skill says something else. The user can overrule any line here. If they want something that costs usability, say what it costs in one sentence and do it their way.

**With a reference from the user** ("like Linear", a link, a screenshot), use it for steps 1 and 2: open it if you can, count what fits on a screen, and note its layout, its main action and what it leaves out. Say in one line what you take. The look of the reference is a matter for `ui-design`.

## The order

Do not start with the look. Open each reference file when its step begins, not all at the start. Write each output down before the next step: in the project's own plan file if it has one, else in your notes. For a small app all of it fits on one page.

### 1. Plan → `references/plan.md`
Output:
- three job stories;
- the list of **expected functions**, each one in, or out with a reason that the user would accept;
- one sentence: **for whom, at which moment, and which expected function matters most to them.** It gets the best place, the most care and the best feel;
- objects, screens with addresses, and the states of the main screen with what is left out.

If the user is there, show them the in and out list and the one sentence, name your assumptions, and go on. Ask first only if the answer would change what you build.

### 2. Skeleton → `references/skeletons.md`
Output: the layout that known products use for this job, how many items they show on a screen, and where the function from step 1 sits.

Everything stays where people look for it. Your care goes into how well that one function works, not into a different layout. Only if the user asked for something new does the skeleton differ, in one place (`plan.md`, "Only if the user asked for something new").

### 3. Core loop, and the part that could sink it
Name the action people repeat most. Write it as keys, clicks, waits and decisions, from opening the app to done and ready for the next one. Then cut, in this order: decisions (use the last choice as the default), screens (act in place), switches between mouse and keyboard, waits, clicks. Aim for no more than one step from opening the app to starting it.

Cut decisions, not abilities. If you remove a choice, the person must still be able to see that the thing is possible.

If something technical could sink the product (a parser, sync, sound, a sandbox for code, offline use), prove it now, without an interface, in every browser that you will support.

### 4. Register and character, inside the skeleton
Open the `ui-design` skill and take only these from its `references/`: `direction.md`, `type-colour-space.md`, `pictures.md`, `quiet.md` if the register is quiet, `motion.md` for step 5 and `critique.md` for step 6. The skeleton is fixed by now.

**First the register,** quiet, balanced or expressive (`direction.md`, section 2). Tools for work, dense data, documents, developers and administration are quiet, everyday products for private people balanced. The user's words win, in doubt the quieter one. Quiet means more care in order, figures, lines and words, not an emptier screen. Character goes into type, colour, words, the feel of controls, and one place on the home screen.

| Surface | How loud |
|---|---|
| First visit, finished moment | the idea may lead; in quiet by words, not by a scene |
| Home screen | one place. The content keeps its order of importance |
| Repeated task, reading, watching, writing | type, colour, feel of controls. No scenery |
| Error with loss, payment, consent, deletion | none |

Without `ui-design`: a light and a dark version, large areas neutral, very pale or deep. Round corners by role: controls 8 to 12, panes and cards 14 to 20, one-line search and main buttons up to a full pill, table rows straight inside a round surface. Balanced: one typeface with character for titles, a plain one for the rest, one accent colour with one job that you can finish as a sentence ("orange means playing now"). Quiet: one good sans in two weights, true greys, a black or white main button, colour only for a state that needs someone.

Colours that people give their own things (labels, notes, calendars) are content and do not use up the one accent. Offer a muted set, show it as a small mark or a pale tint, and leave most sample items without one.

### 5. Build
1. The content or the data, if the product is about content.
2. The core loop, working from end to end, plain.
3. The other expected functions. Open `references/controls.md` before the first field, menu or list.
4. Navigation, as soon as there is a second screen: `references/navigation.md`.
5. The states: `references/states-and-speed.md`.
6. Sound or video: `references/players.md`.
7. The character from step 4, as tokens and in its one place.
8. **Motion, always.** Output: the motion list. Press everything and write for each visible change "from, to, what moves, how long" or "jumps, because", then build it: `motion.md` and `motion-recipes.md` of `ui-design`. Without them: whatever the user changes is shown as a change in 140 to 240 ms (marker of a tab travels, neighbours close a gap, what opens also closes), and input never waits.

Use real content from the first hour: believable names, uneven lengths, enough of it to scroll.

### 6. Walk it and check it → `references/check.md`
Use the app as a person who knows the other products. Your own tests cover what you built. They cannot see what you forgot. This step is where most of the faults come out, so leave time for it.

Then judge the look with `critique.md` of `ui-design`, two rounds: keep, defects, the colour count against the register, one push. Without it: write down which colours you see and where, compare one screen with the best known product of this kind at the same size, and fix the three places where theirs is more exact.

## App and landing page together
Function first, then one direction card for both. `ui-design` leads the page. The page may be one step louder than the app, not two, and it may claim only what the app does, on phone and desktop alike.

The page is at `/`, the app at an address of its own such as `/app/`. The installed app opens the app directly (`start_url`). People who already use it get there from the page in one press.

## Done when
- [ ] Every expected function works or has a reason next to it that you told the user.
- [ ] A person who knows the category finds the main things without looking for them.
- [ ] The function that matters most is at hand on the home screen, and it is the best part of the app.
- [ ] Nothing is built that the user did not ask for and known products do not have. If they asked for something new, it is one function, on the home screen, and it does something.
- [ ] The core loop ran five times in a row, with the mouse and with keys only, and nothing got lost.
- [ ] Every control was walked as a path: open it, move into it, choose, press Esc.
- [ ] Everything the user can set is visible where it matters.
- [ ] No visible change jumps without a reason in the motion list, down to a tab in the settings.
- [ ] It holds with nothing, with one item and with a real amount.
- [ ] The register was chosen before the look, with its reason, and the colour count and the push from `critique.md` are done.
- [ ] You looked at pictures at 390, 768, 1440, 1920 and 2560 px, light and dark, and the most important thing still stands out.
- [ ] You told the user what is missing, simulated or not checked. One or two ideas for something new may follow, one line each, marked as proposals that are not built.
