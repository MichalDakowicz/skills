# Oh, and: plan

Nothing came from the user except the two sentences of the request. Everything below is `(assumed)`. Feature lists of the known products are from memory (Google Keep, Apple Notes, Simplenote).

## 1. Plan
**Job stories**
1. When I think of something with my hands full, I want to write one line and put the phone away, so I can go on with what I was doing.
2. When I stand at Mum's door, in the hardware shop or in the dentist's chair, I want to see everything I meant to say or get there, so I do not remember it on the stairs afterwards.
3. When I know that I wrote something down once, I want to find it by any scrap I remember, so I do not write it again.

**For whom, when, what only this can do**
For someone who remembers what they wanted to say after the door has closed: they write "Mum: return the ladder" anywhere, in any note, and the moment they are with Mum one tap collects every such line from all notes, to tick off while talking.
Function: *names*. Any line that starts with a known name and a colon waits for that name. Nothing has to be chosen; it is how people write already.

**Expected functions**

| Function | |
|---|---|
| Type at once, no save button, title, text | in |
| Bulleted and numbered list (`- `, `1. `), tick list, reorder, paste several lines | in |
| Pictures: choose, paste, drop | in |
| Edit in place, undo and redo for all of it, duplicate | in |
| Pin, colour, labels (several, rename, delete, view one alone) | in |
| Reminder with repeat, due notes on top, snooze | in. A real alarm needs a server, so: a notice while the app is open, plus a calendar file for a true alarm |
| Search with typos, filters, sort, cards or list | in |
| Archive, bin (30 days), restore, undo | in |
| Several notes at once | in |
| Copy, share, print, calendar file | in |
| Bring notes from Google Keep (Takeout zip), backup, restore | in |
| Light, dark, system. Works offline, can be installed | in |
| Sync, notes shared with others | out: needs accounts, everything stays on this device. Backup file moves it |
| Drawing, voice notes | out: the phone's keyboard dictates, its camera takes the picture |
| Bold, headings | out: plain text, so a note can be pasted anywhere unchanged |
| Order by dragging | out for notes (pin and sort instead), in for list items |

**Objects**
```
Note   title, text or items, pictures, colour, labels, reminder   open, edit, pin, archive, bin
Name   word before the colon                                      made from a line or in its view, rename, forget
Line   belongs to a note, waits for a name                        tick = said. Keys: Space. Undo: tick again
Label  name                                                       menu of a note, rename, delete
"✓ " in front of a line in plain text means said. It is text, so it survives copy and export.
```
Three ways to make lines wait, one rule each: `Mum: ladder`; `Mum:` alone, then lines until an empty one; a note whose title is `Mum`.

**Screens** (all under `app/#`)

| Address | Answers | Back leads to |
|---|---|---|
| `/` | what did I write, who is it waiting for | - |
| `/note/ID`, `/new` | one note (dialog, full screen on a phone) | the list behind it, same place |
| `/with/ID` | what did I want to say here | list |
| `/search?q=` | where is it | list |
| `/reminders`, `/label/ID`, `/archive`, `/bin`, `/settings` | the same list, cut differently | list |

**States of the home screen.** Never moves: the writing field.

| State | First, second, third | Left out |
|---|---|---|
| First visit | field, one example to press, import and samples | names, headings, sort |
| Normal | field, waiting names, pinned, others | figures, tips |
| Full (300+) | the same, loaded in parts | - |
| Something due | field, due notes, waiting names | |
| Cannot save | loud line with a way to copy everything | |

**How it can fail:** two tabs (each note saved on its own, other tab told); closing while typing (copy written at every key, recovered at the start); storage blocked or full (says so, stays usable); broken or repeated import (skipped and counted, no doubles, undo); old data (missing fields filled in when read).

## 2. Skeleton
Google Keep: field on top (thumb side on a phone), side list, pinned, others, cards in equal columns. About 12 cards at 1440. Wide: more columns.
**One departure:** a line above the cards, "Waiting for Mum, Ewa, Hardware shop". Gain: what you meant to say comes back while you can still say it.

## 3. Core loop
Open, type, Esc. One step (0 clicks on a desktop, 1 tap on a phone). Next: type again. Any letter typed on the notes screen starts a note, so bare letters are never commands.

## 4. Direction card
```
Purpose   for someone who remembers on the stairs, it brings the line back at the door
Function  the names above the notes; one tap gives the list to tick while talking
Skeleton  Keep; departs in the line of names
Voice     someone turning round in the doorway. "Oh, and the ladder."
Type      display Shrikhand: leans forward like an interruption, has a big comma, has Polish letters
          (compared with Caprasimo, Young Serif, Rozha, Paytone, Literata, Anybody, Bagel Fat, Rethink).
          text Figtree
Colour    pink, from the "while you were out" telephone slips. Pink = waiting for someone.
          On the page whole sections, in the app only names. So note colours have no pink.
          Opposite: bottle green, for text, main button and the dark theme
Sign      the comma: logo, after every waiting name, end of the page
Pictures  the app itself, running. No photos: nothing here to photograph
Motion    pink runs in behind the name when a line is recognised. The rest is response
Left out  scenery, note paper, doors, stairs in the app
```
Costume test: you would still notice the idea because typing "Mum:" does something.

## 5. The page
| Ground | Question | Shown by | Wide |
|---|---|---|---|
| pink, loud | what is it, does it work | headline, the function to use right there | larger type, larger demo |
| white, dense | is it a real notes app | the app itself, running with samples | the window grows |
| pale, three columns | how do I write it | three small fields to type in | limit |
| white, two facing columns | my old notes, what it does not do, price | steps, two lists | limit |
| green, loud | what now | the forgotten lines going down like steps, same button | steps spread out |

## 6. What the walk and the critique changed
- Letters typed while the app loads got lost with a slow start. Now kept, checked in three engines.
- Dragging a list item stopped after one place. Pictures could not be stored in a private Safari window. Back lost the scroll. A cold search address had an empty field.
- Dark: name on pink was unreadable while typing, so the paint is deeper there; the main button is cream, because pink means waiting.
- Card buttons float over the edge instead of keeping an empty strip: more notes on the screen.
- Shrikhand's kerning pushes d into the next letter: off.
- Push, page: headline and last section as wide as the window. Push, app: the finished moment ("That was everything for Mum.", the comma becomes a full stop).

Serve the folder with any static server; `app/` is the app, `app/?demo` the samples. `node app/js/check.mjs` tests the parser and the Keep import.
