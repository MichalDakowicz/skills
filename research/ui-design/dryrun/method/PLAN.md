# Plan: Stop Press, a notes app to move to from Google Keep

Tags: [E] evidence (domain research), [I] inferred, [A] assumption.

## 1. Function

**Jobs**
- J1 When a thought arrives while my hands or head are busy, I want to write it without deciding anything, so I can go back to what I was doing. [E]
- J2 When I am in the shop with a list, I want to tick with a thumb and add what I forgot, so I can keep walking. [E]
- J3 When I need a note from weeks ago and only remember the colour, or that it was a list, I want to find it from that scrap. [E]
- J4 When I leave Keep, I want my old notes to come with me. [I]

Decides: writing is always open, nothing is asked (no title, type, folder). Ticking and adding work on the wall. Search takes colour and "has a list". An importer reads Keep's own export.

**Objects**

| Object | Content | Metadata | Actions |
|---|---|---|---|
| Note | lines: text, or a tick box with text | colour, pinned, created, edited, place, state (wall, archive, trash) | write, open, pin, colour, move, archive, put back, trash, delete for good, copy |
| Line | text | box or not, ticked or not | tick, put back, add, turn into text or box |

Notes, Archive, Trash and Search are views of Note, not objects. Decides: one screen with three filters, one editor.

**Core loop** (many times a day): write a note.
Keep: C or click, choose note or list, type, close. 2 points + 1 decision. Here: the app opens with the cursor in the composer. Type, Ctrl+Enter. **0 points, 0 decisions, 1 key to finish.** Phone: 1 tap, type; tap outside or "Put it up".
Second loop, the shop: 1 tap per tick on the wall. Add: tap Add, type, Enter, and stay in the field.

**Screens**
```
/index.html          landing page
/app/#/              the wall (composer always there)     ?q= &c= &list=1 &open=1
/app/#/archive       same wall, put-away notes
/app/#/trash         same wall, read only
/app/#/n/<id>        one note, over the wall; Back closes it
/app/#/settings      look, keys, backup, import
```
Decides: 3 views in the bar on desktop, in one menu on the phone. Depth 2.

**Breadboards**
```
WRITE (composer)                         SHOP (list on the wall)
[text, big]  "- " starts a tick box      headline  -> note
Tick box | Colour | Put it up            [ ] item  -> ticked, sinks when you stop
  Ctrl+Enter -> wall, composer empty     Add ______ -> new item, cursor stays
  Esc        -> wall, focus on the note     while typing: ticked items that match -> back
  leave it   -> wall                     "4 ticked" -> opens them, tap puts one back
  empty      -> nothing is made          all ticked -> Use again | Archive
```

**States**

| State | The question | First | Second | Third | Left out |
|---|---|---|---|---|---|
| Arrive | can I write yet? | cursor in the big blank sheet | pinned notes | the rest, newest first | greeting, tips, sync status |
| Writing | is it kept? | my words | Saved, one fixed spot | tick box, colour | title field, format bar |
| In the shop | what is left? | unticked items | Add | count of ticked | dates, colour tools |
| Find | which one was it? | matching notes, word marked | colours in use, lists, unfinished | matches in the archive | sort menus |
| First run | what is this for? | the blank sheet | one line | put up examples | tour, sign-up |
| No match | is it gone? | what I searched | Clear | how many in the archive | "no notes" |
| Storage full or blocked | did I lose it? | not saved, still on screen | export now | why | codes |
| Damaged note | where is it? | could not be read, kept | goes into the backup | | |
| Offline | does it work? | the same app | | | a banner: nothing depends on the network |

**Can go wrong:** two tabs (each note is its own record, other tabs follow by `storage` event); killed tab (written on every input, synchronously); storage full (loud bar, text stays in memory, next input retries); old or foreign data (everything read passes one `clean()`); import of rubbish (counted and named, nothing overwritten by an older copy).

## 2. Concept

**World:** the backs of things we write on, and the shop with the paper cage outside. Tools: marker, blue pencil, roll of tape. Places: fridge door, newsagent, coat pocket. Rituals: crossing out, turning out pockets before a wash, working off order tickets. Colours: pink and green football papers, biro blue, masking tape. Words: stop press (the box left blank for late news), sold out, the splash. Fears: the washing machine, the lost envelope.

| # | Family | Candidate | Filter |
|---|---|---|---|
| 1 | object | A roll of tape that tears, because in a working kitchen the quickest note is a strip off the roll stuck where the thing is | **stays** |
| 2 | object | An envelope that opens onto its lining, because the nearest paper is always an envelope and its printed inside keeps the letter private | **stays** |
| 3 | publication | A newspaper bill that shouts, because the shortest notes are the ones you need to read from across the room | **stays** |
| 4 | place | A washing line that airs things, because a note is up only until it is dry | out: a 40-line list does not hang on a phone |
| 5 | ritual | A pocket that gets turned out, because paper notes die in the wash (seed) | out: "which pocket?" is a decision at the worst moment |
| 6 | ritual | An order rail that clears, because a list is worked off ticket by ticket (seed) | out: any to-do app could use it; a wifi code is never worked off |
| 7 | screen | A departure board that flips, because an item is there to leave | out: same swap failure, and flipping slows reading |

Draw:
```
$ date; printf '%s\n' "2 envelope" "1 tape" "3 bill" | shuf -n 1 --random-source=/dev/urandom
Wed Dec 30 16:50:58 CEST 2026
3 bill
```
Fit: a bill is already the thing the app must do, few words read at a glance, and it needs no picture: the user's own words are the picture. (My own pick would have been the envelope.)

## 3. Direction card

**Concept:** a newspaper bill that shouts, because the shortest notes are the ones you need to read from across the room.
**Name:** Stop Press, the box a paper left blank for late news. The composer is that box. Availability not checked.
**Physical rule:** words here behave like wood type locked in a frame: they are widened or narrowed until the line is full. Fewer words, bigger type. Case is never changed, because a wifi code must stay a wifi code.

**The signature appears in**
1. every short note and headline on the wall
2. the composer: big type that steps down as you write
3. lists: a ticked item is squeezed to its narrowest and struck in blue pencil, and the fewer items are left, the bigger they are set (added in critique round 2)
4. empty states, endings, the wordmark and the icon (bars from thick to thin)
5. the landing page: the headline is a bill the visitor can rewrite

**Plain to pay for it:** one family, no icons at all (every button is a word), no shadows, no tilt, no texture, square corners, one flat ground.

**Colour.** Pink, from the pink Saturday football papers. It is the default paper, not a highlight. Blue is the sub-editor's pencil: *blue = your hand is here* (tick, strike, caret, selection, focus, search match). The main button is ink. Eight papers, stored by name.

| Paper | Light (OKLCH) | contrast of ink / muted / blue | Dark | contrast |
|---|---|---|---|---|
| pink | .835 .1 12 | 10.4 / 5.8 / 5.6 | .4 .105 8 | 8.6 / 5.9 / 6.1 |
| plain | .985 .004 20 | 17.4 / 9.7 / 9.3 | .27 .012 12 | 13.4 / 9.2 / 9.5 |
| canary | .9 .145 100 | 13.6 / 7.6 / 7.3 | .42 .075 92 | 7.5 / 5.1 / 5.3 |
| green | .85 .11 152 | 12.0 / 6.7 / 6.4 | .37 .07 155 | 8.9 / 6.1 / 6.3 |
| sky | .84 .085 230 | 11.3 / 6.3 / 6.1 | .38 .07 240 | 8.8 / 6.0 / 6.2 |
| lilac | .82 .09 305 | 10.1 / 5.7 / 5.4 | .38 .095 300 | 9.2 / 6.3 / 6.5 |
| orange | .8 .135 55 | 9.4 / 5.2 / 5.0 | .42 .095 48 | 7.8 / 5.3 / 5.5 |
| grey | .84 .012 60 | 11.1 / 6.2 / 5.9 | .36 .01 60 | 9.7 / 6.6 / 6.8 |
| ground | .945 .01 12 | 15.4 / 8.6 / 8.3 | .185 .014 12 | 16.6 / 11.3 / 11.7 |

Light pink and orange sit just outside sRGB and are clipped by the browser; the ratios above use the clipped colour. Ink .2 .02 12 / .96 .012 12, muted .38 .03 12 / .84 .025 12, blue .4 .19 264 / .84 .095 230.

Dark is the kiosk at night: the ground goes near black, the papers keep their hue at low light.

**Type:** Archivo variable (width 62 to 125, OFL). Chosen on a specimen with real notes against Anybody and Roboto Flex: it has the widest honest range and the notched joints of poster type. Bills 800; text 15 to 19px at 450; controls at width 75, 650.
**Layout:** desktop, the left third is the sheet, full height, never moves; the wall scrolls beside it. Pinned notes get wider columns. Phone: the sheet is a bar under the thumb that rises; pinned notes full width, others in two columns.
**Motion:** heavy, one hit, no bounce. Lines ink up from thin and narrow to the full measure, 200 ms, once, when a note goes up. Neighbours slide 220 ms. Tick 120 ms. Keys that move around: none. Reduced: the same moments as a 120 ms fade.
**Play:** stakes 1, mood 0, audience +1, sameness +1. Peak = 2+0+1+1-1 = 3. Loop = min(3, 1 for many times an hour, 2 for daily) = 2, read as daily. Landing page up to 4, used at 3. Zero for delete, storage failure, import errors.
**Left out:** reminders, sharing, images, drawing, voice, labels, folders, formatting, multi-select, dragging. The page says so.
**Voice:** short and plain, like a bill. Wit only in empty states and one place on the landing page (Corrections and clarifications).
