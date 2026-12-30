# Step 1: the plan

One page. Each part must decide something. If a part changes nothing, leave it out.

Mark what you did not get from the user or from the product itself: `(assumed)`. Do not invent quotes, statistics or people with names and ages.

## 1. Three job stories
"When [situation], I want to [action], so I can [result]." The situation is the useful part: where are they, what do they hold, how much time do they have?

## 2. Expected functions
This list is the part that builders skip, and its gaps are what users notice first.

1. Name three known products of this kind. If you have the web, open their feature, help or shortcut pages. If not, go from memory and say so.
2. List everything that **every one of them** lets people do. Then go through the questions below, because a list from memory forgets the dull things.
3. Next to each: **in**, or **out** with a reason that the user would accept.

"The concept does not have it", "minimal" and "version one" are not reasons to drop something people do every week. "Needs accounts, and this runs on one device" is.

| Question | Often forgotten |
|---|---|
| Making it | a title, a second kind of the same thing (plain list and tick list), pasting, adding several in a row |
| Changing it | editing after it was made, renaming, reordering, a date in the past, duplicating |
| Finding it | search, sort, filter, pinned or favourite, recent |
| Grouping it | label, folder, colour, and seeing one group alone |
| Finishing it | done, archive, delete, undo, and where it is afterwards |
| Being reminded | date, repeat, and what happens when it is missed |
| Getting it in and out | import, export, share, print, copy as text |
| Setting it | language, start of the week, units, theme, sound |

Example, notes: title, plain text, bulleted list, tick list, pin, colour, label, reminder, picture, search, archive, undo.

**Under 16s among the users:** collect as little as possible. No public ranking, no guilt about missed days, a clear point to stop. Sharing with strangers is off.

## 3. One sentence: who, when, and what only this can do
> For [whom], at [which moment], it lets them [do something] that the others do not.

The answer must be something people **do**. It becomes one function on the known skeleton. The name, the words and the look can then grow out of it.

*Example.* A plant care app, for people who go away for a week. "I'm away" takes the dates and makes two lists: what to water before you leave, and one page for the neighbour. Home screen, plant list and plant page are the ones everybody knows. A rival for the same job was drawn as a greenhouse, with the glass and the plants hung in it. It was prettier to describe and hard to browse.

Check the sentence:
- Take all colours and pictures away. Is there still an idea?
- Could you show it in ten seconds by using it?
- Does it add a decision or a delay to the core loop? Then make it optional or find another.

No honest answer? Then build the known thing well and say so. An invented speciality is worse than none.

## 4. Objects
List the things the product consists of: what they contain, what they belong to, and what people do to them. "Search", "Today" and "Archive" are views of a thing, not things.

For every action write five entries: way in, way out, where you see it, keyboard path, undo. An empty entry is an unfinished function.

```
Habit    name, days, colour     has many Check-ins     add, edit, pause, archive, delete
Check-in date, note             belongs to Habit       tick, untick, move to another day
Pause:   way in: habit menu. Way out: same menu. Seen: grey row with "paused until 3 May". Keys: menu. Undo: yes
```

## 5. Screens
One line for each: address, what it answers, where it leads. Panels and dialogs count. A small app needs two to four screens. Two screens that answer the same question become one.

## 6. States of the main screen

| State | The question the person has | Shown first, second, third | Left out |
|---|---|---|---|
| First visit | | | |
| Normal | | | |
| Full | | | |
| Something is running or late | | | |
| Failed or offline | | | |

The last column matters most. If nothing is left out, nothing was decided. Add rows that this product really has (blocked sound, a finished episode opened again, storage full) and drop rows that it cannot have. A fixed catalogue has no sync conflict.

One thing on the screen never moves between these states: the list, the map, the player, the page. Name it.

## 7. If the content is the value
Lessons, recipes, questions, films, exercises: plan the content as a step of its own, before the interface. Make it complete for one real path instead of thin for all. Then check it by machine where you can: every solution passes and no starting point does, every link leads somewhere, every amount has a unit, every length is true.

## Larger products
From about four objects or several roles, also cut the first version as a whole row: one way to capture, find, change and finish, instead of everything about capture. Write job stories for each role. For anything with several flags at once (loading, dirty, offline), draw the states and what moves between them.
