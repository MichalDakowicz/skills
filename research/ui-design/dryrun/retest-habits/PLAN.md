# Redletter: plan

A habit tracker (`/app/`) and its landing page (`/`). Plain HTML, CSS, JS. Data stays in the browser. Lines marked (assumed) did not come from the user.

## 1. Plan

**Job stories** (assumed)
- When I brush my teeth and hold the phone in one hand, I want to tick what I did today, so I can put the day away.
- When I fell asleep last night without ticking, I want to fill in yesterday, so my record is true.
- When I wonder whether it is working, I want to see one habit over a month or a year, so I can keep it, change it or drop it.

**Known products looked at:** Loop Habit Tracker (repository and changelog), Streaks (streaks.app), HabitKit (habitkit.app). Their own pages, not the installed apps.

| Function | In or out |
|---|---|
| Tick today in one tap, second tap takes it back | in |
| Yesterday and earlier days, one tap in the same row | in |
| Every day, chosen weekdays, n times a week | in. "Every other day" and "n a month" out: weekdays and times a week cover most of it |
| Several times a day (8 glasses) | in |
| Edit, reorder, pause, archive, restore, delete, undo | in |
| Day off that does not count as missed | in (Loop) |
| Note on a day | in |
| Month, year, current and longest run | in |
| Colour for a habit | in, six muted ones, a small dot |
| Reminder | in as far as it is honest: a calendar file with an alarm. A page without a server cannot wake a phone |
| Export, import, spreadsheet | in |
| Theme, start of the week, end of the day (3:00, as Loop's extended day) | in |
| Works offline, installs | in |
| Timer, Health data, widgets, watch | out: a web page cannot do them well |
| Habits to quit, amounts such as km | out: a name ("No phone in bed") and a count do the job |
| Search, categories | out: the whole list fits on one screen |
| Share, accounts, sync | out: needs a server |

**One sentence:** For someone with a toothbrush in one hand, at the end of the day, **ticking off today, and yesterday if they fell asleep,** matters most.

**Objects**
```
Habit   name, how often, times a day, unit, time, colour    has many Days
        way in: field under the list. out: detail, menu, Archive or Delete. seen: row. keys: A, Enter. undo: yes
Day     count, day off, note                                belongs to Habit
        way in: tile in the row, or the calendar. out: same tile. seen: tile. keys: arrows, Space. undo: second tap, Ctrl+Z
Pause   way in: menu. out: same menu, or the button in the detail. seen: under "Paused". undo: yes
Archive way in: menu. out: Settings, Restore. seen: Settings. undo: yes
Order   way in: "Change order" under the list. out: Done. keys: Tab, Enter. undo: Ctrl+Z
```

**Screens**
| Address | Answers | Back leads to |
|---|---|---|
| `/` | what is it, is it for me | - |
| `/app/#/` | what is left today | landing page |
| `/app/#/habit/<id>` | how is this one going. A pane beside the list from 1100 px, a page below | list |
| `/app/#/settings` | how it behaves, my data, archived habits | where you were |
| dialog "Edit" | how often, when | detail (Esc) |

**States of the main screen**
| State | Question | First, second, third | Left out |
|---|---|---|---|
| First visit | what do I do | the date, one field, four examples | tour, account, settings |
| Normal | what is left | today's column, names, the days before | percentages, charts, badges |
| All done | am I finished | the date turns red, one line | confetti, points, sharing |
| Nothing due | is something wrong | "Nothing planned today", the rest under its heading | |
| After midnight | which day am I ticking | still the old date until 3:00, and it says so | |
| Cannot save / cannot read | is my record safe | a loud bar, export | the empty state |

The list never moves between these states.

## 2. Skeleton
Today first: rows with the name left and the days as tiles on the right, newest at the edge (Loop's list, HabitKit's compact list). Phone: 8 rows without scrolling, 3 earlier days and today. 1440: seven days and the detail beside it. 1920 and up: more days. Function from step 1: today's tile, right edge, the largest thing in the row, with yesterday next to it.

## 3. Core loop
Open, tap, tap, tap, close. No decision, no wait, no second screen. Keys: Down goes to the first open tile, Space ticks, Down is the next. What could sink it: dates (midnight, clock change, week start) and lost data. Tested first: `app/core.test.mjs`.

## 4. Direction card
```
Purpose      for someone with a toothbrush in one hand, at the end of the day, ticking off today (and yesterday) matters most
Function     today's tile at the right edge, 60 px wide; it takes red ink and the tick is drawn
Skeleton     known layout: habit rows with day tiles, detail beside or behind
Idea         speaks and looks like a tear-off wall calendar, because a calendar states the day and never comments on it
Voice        the calendar itself, dry and kind. "Three left." "Nothing left. A red-letter day."
Type         display Abril Fatface (compared with Rozha One, Alfa Slab One, Bodoni Moda and Chonburi on the real words: strongest numerals, narrow enough for a long headline, Polish letters); text Libre Franklin, the newsprint gothic of such calendars
Colour       owner red from the holidays in a printed calendar; "red = done today"; large areas neutral, one deep section; bright only on today's ticks and the finished date
Sign         the big date, only in: the app's day sheet, the opening of the page, its end
Pictures     the running app. No drawn calendar
Motion       it moves like a printing press, exact and flat: curve (.23,1,.32,1), short 140, long 240, way 14 px; the one moment: the date is printed red from top to bottom, 700 ms
Left out     streak flames, badges, coloured rows, a drawn paper edge
```
Other candidates: a night porter's log (good voice, no colour or type of its own), a library slip with date stamps (needs a drawn stamp to be understood).

**Translate, never depict**
| Part | Becomes |
|---|---|
| Main action | today's tile, takes the ink |
| Words | weekday, month, what is left, in a few words. A missed day is not mentioned |
| Colour | red = done today. Earlier days are plain ink |
| Type | fat face with real numerals |
| One sign | the big date |
| One response | everything done: the date turns red |
| Not touched | rows, dialogs, settings, page ground, names of controls |

You would still know whom this is for because yesterday lies next to today, the day lasts until three in the morning, and nothing on it blames anybody.

## 5. Motion list
short = 140 ms (leaves, small), long = 240 ms (arrives, travels, opens), print = 700 ms (the one moment). Curve (.23,1,.32,1), way 14 px. Reduced motion: fades and end states, no travel.

| Change | From -> to | What moves | How long |
|---|---|---|---|
| Today ticked, taken back | outline -> red | ink runs down the tile, the tick is drawn; back up again | short, tick long |
| Earlier day ticked | number -> filled | the same, in grey | short |
| One of several (glasses) | 3/6 -> 4/6 | the line grows | short |
| Everything done | black date -> red date | printed from top to bottom. The one moment | print |
| Taken back after that | red -> black | the red runs back up | long |
| "Three left", "26 of 30", figures in the detail | old -> new | the new text from below, from above if it fell | short |
| Habit added, deleted, archived, paused, restored, undone | in or out of the list | it fades, the neighbours close or open the gap, a paused one travels to its group | long, exit short |
| Change order | row up or down | both rows travel | long |
| Tiles <-> arrows in "Change order" | one set -> the other | the new set from the right | long |
| Habit chosen beside the list | Floss -> Water | row tint fades, the detail comes from the right | long |
| List <-> detail <-> settings (phone) | one screen -> the other | from the right, back from the left | long |
| Day chosen in the month | 12 -> 13 | ring fades over, marker of the choice travels, the day's name rolls | short, long |
| Month before, after | November -> December | grid and name from that side | long |
| Paused note opens, closes | nothing -> note | what is below makes room | long |
| Theme, week start, end of day | marker A -> B | marker travels, colours fade together | long |
| "Edit", "Delete everything" | closed <-> open | in from above, out faster | long, short |
| How often | "Every day" -> "Certain days" | the space opens, the rest moves down | long |
| Steppers + and - | 2 -> 3 | the number rolls | short |
| Menu | closed <-> open | from its button, fades out | short |
| Message with Undo | - <-> there | up from the lower edge, fades out | long, short |
| Hover, press | | tint, small give | short, 60 ms |
| Opening of the landing page | empty -> date | the date is printed once | print |
| Arrow keys, focus ring | | jumps, because: keys | - |
| Letters in name and note | | jumps, because: typing | - |
| The day turns at 3:00 | 30 -> 31 | jumps, because: nobody is looking, once a day | - |
| Window made wider: more days | 7 -> 14 | jumps, because: it follows the hand on the window | - |

## 6. Critique
**Round 1.** Keep: the big date, numbers inside the tiles, red only for today. Defects fixed: empty column at the right edge of rows, heading row that cost 32 px on the phone, page padding that leaked into the app's lists, 320 px overflow during a slide, focus lost when a moved row reached the top, second half of a double click on Save hitting the row below. Push: headline from 103 to 122 px at 1440 and the date on the page from 184 to 272 px. Cost: none, the rows still fit on the first screen.

**Round 2.** Defects fixed: figures and notices that jumped, days in the dialog that broke into two lines at 390 px. Push: the hero is one tick away from done, so the first press shows the red date.

**Colours.** Hues: one (red, 27), plus the person's own small dots. Largest coloured area: the deep section of the page, L .27 C .075; in the app the red date, only when everything is done. Would this pass as a product for children? No.

**Pictures.** None from outside. The running app is the picture. Fonts: Abril Fatface, Libre Franklin, both SIL OFL 1.1, licence files in `fonts/`. `share.png` and the icons were made from the page itself.
