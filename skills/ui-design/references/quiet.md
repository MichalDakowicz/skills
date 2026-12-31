# Quiet, done well

For the quiet register ([direction.md](direction.md), section 2), and for the plain parts of every other one. Quiet is not less work. Take colour, a loud face and pictures away and every missing pixel, vague word and weak order is in plain view. An empty page is not quiet, it is unfinished: **what you save on colour you spend on precision and on more real content.**

## 1. What it is made of

Measured in December 2026 at Linear, Notion and their public pages, to calibrate your eye, not to copy:

| | Linear (dark) | Notion (light) |
|---|---|---|
| Ground, side area, raised | L .14, .14, .18, chroma .003 | L 1, .98, 1, chroma .002 |
| Coloured pixels on a screen of the interface | 0.1%, only in small icons | under 1%, small icons and tags |
| Text in the interface | 13 px, weights 400 and 510, three greys | 14 px, weights 450 and 550, three greys |
| Rows, radius | 28 px; 6 and 8 on controls, 12 to 20 on surfaces, buttons full pills | 28 px; 8 on controls, 12 on cards, buttons full pills |
| Lines | 1 px white at 8% | 1 px black at 5 to 10% |
| Main button | near-white | black |
| Page headline | 44 px, weight 590, above a huge product picture | 80 px, weight 500, above a product picture |

- **Neutrals** are true: chroma up to .005, no cream, pink or violet tint. A tint needs a reason you can name. Values in [type-colour-space.md](type-colour-space.md), "Neutrals for quiet". Use the steps: ground, side area, hover, selected, line, control edge, three texts. Two greys on white is what makes a page look cheap.
- **Colour** says a state that asks for something, once or twice in its row and not on the icon, the line and the number together. The normal state (paid, active, fine) is grey text; only what needs a person has a colour, small, with a word beside it. A list where every row has a coloured pill is not quiet. An accent is not required. If there is one, it sits on a mark, a selected edge or a link, never on a surface.
- **The main button** is black on light and white on dark, once per view. It is the darkest thing after the headline.
- **One family.** Hierarchy comes from weight (steps of 100 to 150 are enough), size and grey, one of them at a time. A second face only with a job: mono for what a machine reads, or a text serif for what is read at length.
- **Few surfaces, and those round.** Large panes with 14 to 16 px corners and a gap between them; inside, a hairline or space separates, not another box. Quiet is not square: the values are in [type-colour-space.md](type-colour-space.md), "Radius". Draw each line once, let lines meet exactly, start them where the text starts. No shadow on what lies flat.
- **Grid.** 4 px steps, one row height, one control height. Every text begins on one of a few vertical lines: count them, more than four or five in a view is disorder. A column is as wide as its longest value, the text column takes the rest. Numbers right-aligned, `tabular-nums`, decimals under each other, units and currency quieter than the figure.
- **Optical corrections.** Icons centred on the letters, not on the box. A round button's text sits a hair higher. Text in a row without a fill starts on the same line as the heading above it; the fill sticks out by 8 to 10 px and has round ends. Large type is moved left by its side bearing.
- **Icons:** one set, one stroke with round joins, one size (16 px at 1.5), in the colour of the text beside them. None where the word is enough.
- **Answers.** Hover appears at once and leaves in about 150 ms. A focus ring of 2 px in the text colour with a gap of 2, on everything. The selected row stays marked when focus moves away. Keys stand where the action is ("Remind R"), for keys that really work.
- **Motion:** the precise line in [motion.md](motion.md). Exact, short, no moment of show needed.
- **Dark** gets the same work: raised is lighter, lines are light, the button turns white, medium weights may drop a little because light letters look fatter. Not near-black by reflex: which theme leads follows from where the person sits.

## 2. How it keeps from being empty

1. **More of the real thing.** Twenty true rows look better than four cards. Show as many as the known products do, with what a professional checks there: number, date, days late, what is still open.
2. **One contrast of size per view.** One thing is clearly large (the sum, the title, the question), the rest stays small and close together. Everything at 14 to 18 px is the grey soup people call boring.
3. **Order that thinks.** Sort and group by what needs a person, and write the group's sum beside its name. That is the design in a quiet product.
4. **Words of the trade,** exact and short: "9 days late", not "Overdue!"; "Nothing is late" for the empty list. A quiet product is recognised by how it speaks.
5. **One detail of the setting,** never a new function, that people notice after a week: a double rule under the total, the paid sum in the same column as the open one, a date that says the weekday when it is near. It belongs to the subject and to section 3.
6. **Fill the height.** A detail area that stops after a third, or a table that ends in the middle, needs the next useful fact, not decoration.

## 3. Five ways to be quiet

Choose by the subject and write it on the card as the idea. Take one, do not mix. None of them is a picture: no paper texture, no punched holes, no drawn dials.

| Way | Fits | Built from | Its detail |
|---|---|---|---|
| **Paper and ink** | documents, notes, knowledge, writing | white ground, text column of 60 to 70 letters, hardly any lines, controls appear near the pointer | typesetting: true quotes, hanging bullets, headings close to their text |
| **Instrument** | tools driven by keys, developers, operations | dense round panes with a small gap on a darker ground, small type, light or dark | everything answers: keys printed, exact selection, one line that says the state |
| **Technical print** | infrastructure, hardware, data, planning | open grid with visible columns, big light figures, mono for values only | captions, units and part numbers set like a data sheet; lines that meet at the corner. The one way where sharp is at home: 0 on surfaces, 4 to 6 on controls, said on the card |
| **Ledger** | money, administration, stock, records | ruled rows and columns that hold from top to bottom, straight inside one round surface; no card per row | sums: rule above, double rule below, figures in one column all the way down |
| **Editorial** | reports, research, law, magazines for a trade | a text serif for what is read, a sans for controls, strong steps of size | columns and margins: notes, dates and sources stand beside the text |

Then hide the name and look: would you know the trade from the words, the order and the columns? If it could as well be a project tracker, the way is chosen but not used.

## 4. The page of a quiet product

- **The product is the picture:** the real interface, running or taken at twice the size, its text readable at 1:1, 950 px or more of it visible at 1440, its top part inside the first screen. Not tilted, not faded out until nobody can read it. Its content tells one believable story, and the crop contains the detail from section 3: a ledger cut off above its total has lost the point.
- **One sentence** carries the first screen: what it does, in the words of the person who needs it. 44 to 80 px in the product's own face, medium weight, tight. Larger where nothing stands below it, smaller above a big picture.
- **Compose the first screen for this product.** Headline left, text and button right, the whole window below is the reflex. It is right when the headline fits on one line and the product below needs the full width; say that reason, or take another: a narrow text column beside a large crop that runs off the edge, the product first with the sentence under it, one part of the product very large.
- **Below it, order:** shared column lines from top to bottom, headings at the left and proof at the right or the other way round, sections divided by space, a line, or one round area of the next grey set in from the edge. Parts of the interface at true size prove each claim. Neighbours differ by density and layout, not by ground colour.
- One step louder than the app is allowed: one owner hue in one place, one real photograph, or a deep neutral section. Not all of them.

## 5. Signs of a cheap quiet

| You see | Do instead |
|---|---|
| Near-black with a violet or blue glow | Flat neutral ground; light only as a lighter surface |
| Text with a gradient; a headline half white, half grey | One colour. Shorter sentence |
| Grid lines or dots in the background that fade out | Lines that separate something, or none |
| Bento boxes, each with a small fake chart | One large real screen and a few exact crops |
| Inter with everything at default, 16 px and 600 everywhere | A face you compared, set weights, sizes and tracking |
| Grey text on grey that nobody can read | Third text at 4.5 on its worst ground; make it smaller, not paler |
| Every group in a rounded box with a border | Lines and gaps inside one round surface |
| 4 px corners everywhere, panes cut by lines from edge to edge | Values by role, round panes with a gap |
| A row of big numbers on top of every list | The one sum that leads to an action, beside its rows |
| Much air around little content | Bring it together, show more, make one thing large |

**Test:** put it beside a picture of the best known product of this kind, at the same size. Which one looks more careful? Name three places where theirs is more exact, and fix those. Removing something is not a fix.
