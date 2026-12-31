# Lamp Street: plan

A small streaming service and its landing page. Everything on it is invented and drawn by code.
Marks: [E] evidence, [I] inferred, [A] assumption, [?] open question.

## 0. The field (own research, about 20 minutes)
- [E] 20% of viewers did not know what to watch, found nothing and did something else (Nielsen survey, June 2023, https://www.nielsen.com/insights/2023/data-driven-personalization-2023-state-of-play-report/).
- [E] Complaint: the last thing watched is not the first thing on screen; "OK" after opening should land on it (https://news.ycombinator.com/item?id=31096314).
- [E] Complaint: rows change order, so people hunt for "continue watching" (HN 32837863).
- [E] Complaint: autoplay previews, loud enough that Netflix added a switch in 2020 (HN 22260589, 38806316; switch: https://help.netflix.com/en/node/2102). It sits in account settings, not where it annoys.
- [E] Complaint: credits shrink or get skipped, even with autoplay off (HN 22261116, 25819045).
- [E] Complaint: reopening a finished episode lands in its last seconds (HN 38806316).
- [E] Complaint: captions and controls cover each other (HN 34077151).
- [E] Loved: a small, chosen set instead of endless shelves (Mubi: HN 27744648, 12717548).
- [E] Player keys people know: Space, arrows 10 s, up and down for volume, M, F (Netflix: https://help.netflix.com/en/node/24855); K, J, L, C, 0 to 9, Shift+N, "/" (YouTube: https://support.google.com/youtube/answer/7631406).
- [E] How the known one works: poster rows, a tinted title page, white Play beside grey My List, moments with exact time (`sites/02-consumer.md`, Netflix).
- [E] Landing cliches: darkened tilted poster wall, centred promise of "unlimited", price, e-mail field, small gradient icons for reasons (own look at `_captures/netflix`).
- [I] The core loop has two forms: go on with something (most evenings) and choose something (some evenings). The first must need no decision.
- [A] People watch late, tired, on a phone in bed or a laptop on a blanket. Small targets and white screens hurt.
- [?] Would people pay for tiny shows? Not answered here; the price is marked as a demo.

## 1. Jobs
1. When I sit down again, I want the show at the second I left, so I do not have to remember anything. [E]
2. When I have a few minutes and no idea, I want to see all there is at once and how long it takes, so choosing does not eat the evening. [E]
3. When an episode ends, I want to decide myself whether there is another, so I go to bed when I meant to. [I]
Decides: continue sits first and never moves; the whole catalogue fits one page; nothing starts by itself unless switched on.

## 2. Objects
Title (film or series) 1-n Episode (a film has one) - Progress (second, finished, when) - My list entry (when added) - Setting (volume, captions, play next, light, keys).
Decides: navigation is Home, Search, My list. Progress has no page of its own: it is a state of a window. Two empty states: no light on, empty list.

## 3. Core loop
| | Netflix-like today | Here |
|---|---|---|
| Go on | open, choose profile, scroll to the row, click, Play: 4 points, 2 decisions | open, Enter or one tap: 1 point, 0 decisions |
| Choose | scroll rows, wait for previews, open, back, repeat | look at one house of 12 windows, open one, Play |
| Stop | close, hope | leave at any point; the second is written every second and on leaving |
Decides: the resume button gets focus-first position and the only yellow fill on the page.

## 4. Screens
| URL (`app/#...`) | Holds |
|---|---|
| `/` | bay window (go on, or tonight's pick), other lit windows, three floors with all 12 titles |
| `/search?q=&kind=&max=` | field, All/Films/Series, "under 2 minutes", results |
| `/list` | my windows, newest first |
| `/title/:id` | the room: big window, Play or Resume, list, story, episodes, people |
| `/watch/:id/:ep` | player |
Back always works; filters are in the URL; an unknown address gives a page with a way home.
Decides: hash addresses, because the folder must work on any plain server.

## 5. Breadboards
**Go on:** Home [Resume 1:12] -> Player at 1:12, playing -> [Leave] -> the same window, lit, new time.
**Choose:** Home [window] -> Title [Play] [Add to my list] -> Player -> end card [Next episode] [Back to the house] [switch: play next by itself].

## 6. States
| State | Question | First | Second | Third | Left out |
|---|---|---|---|---|---|
| Home, something started | Where was I? | Bay window with that frame, Resume and time left | other lit windows | the house | adverts, ranks, "because you watched" |
| Home, nothing started | What is this, what is good? | Tonight's pick in the bay | the house | - | tour, sign-up |
| Title | Is it for me, how long? | picture, name, minutes, Play | story in two lines | episodes, people | ratings, trailers |
| Playing | (none: watching) | picture | captions | - | every control, after 3 s |
| Playing, touched | Where am I, how do I get out? | seek bar and time | play, 10 s | captions, volume, full screen | recommendations |
| Browser blocks sound | Why is it still? | big Play | - | - | error words |
| Finished | Another one? | next episode by name and length | back to the house | play-next switch | countdown, unless switched on |
| Search, no hit | Did I misspell it? | the words back, clear filters | the house | - | "you have nothing" |
| List empty | How do I fill it? | one line and a way to the house | - | - | - |
| Storage blocked or full | Will it remember? | a quiet bar that says no | everything still plays | - | modal |

**How this can fail, and the answer:** broken stored data (checked field by field, a bad file is put aside, not wiped); two tabs (merge per episode before each write, newest wins, listen to `storage`); tab killed (write each second and on `pagehide`); storage off (memory plus a notice); unknown title or episode in the address (own page); finished item reopened (starts at 0); sound not allowed before a gesture (picture waits with a Play button).

## 7. Concept
Mined. Things: sill, sash, roller blind, doorbell plate, enamel street plate, lamp, aerial, stairwell, tiles. Rituals: looking across the yard at who is still up, leaving a light on for someone, drawing the blind, one more before bed. Words: flat, landing, yard, top floor. Fears: waking the house, losing one's place, midnight already. Light: the coloured flicker of a television on a ceiling. Maker facts: every picture is drawn by code at any second, so any window can hold any frame.

Seven candidates, four families:
| | Candidate | Family | Verdict |
|---|---|---|---|
| A | A block of flats that keeps a window lit for everything you started, because from the street you know a television is on by its light | place | survives |
| B | A paper theatre that slides its scenery apart when you enter, because every show here is flat layers and no camera | object | survives |
| C | A ribbon that is woven from each film's own colours, because people remember where they stopped by how it looked | screen tradition | survives |
| D | A street storyteller's box that pulls out one board at a time, because tellers stopped at the cliffhanger | ritual | dropped: fails at search and lists; borrowed culture as a costume |
| E | A listings page that sets tonight by when each show ends, because people choose by bedtime | publication | survives |
| F | An usher who points a torch at your row, because people come in late | behaviour | dropped: dark screens, nothing for settings |
| G | A rental counter where every tape must be wound back, because someone watched it before you | object | dropped: swap test, any retro service |
Excluded from the start: the black poster wall, and its opposite, a white magazine of film stills.

Drawn with PowerShell, 2026-12-30T17:13:54:
```
> 'A window block','B paper theatre','C colour ribbon','E end-time listings' | Get-Random
A window block
```
**Fit:** a lit window already means "somebody is in the middle of something here", which is what continue-watching has to say.

## 8. Direction card
- **Concept line:** a house at night that leaves the light on where you stopped.
- **Name:** Lamp Street. The mark is an enamel street plate.
- **Physical rule:** on this page things behave like windows in a wall: they light up, open and go dark; they never fly, float or stack.
- **Outside and inside:** browsing is outside (the tiled wall is ours); a title page is inside (the room takes the show's colour); the player is the room with the lamp off.
- **Signature in five places:** 1 window shapes (sash, casement, arch, round, triple), one per title everywhere; 2 the sill is the progress bar and glows; 3 finished shows have the blind down; 4 opening a title is going in through its window; 5 the lamp switch lights day or night.
- **Goes plain to pay for it:** buttons, fields, player controls, body type; no icons on the landing page; no sideways rows.
- **Colour (OKLCH):** owner is bottle-green glazed tile, hue 166. Night wall .30 .05, day wall .84 .07. White frames. Yellow .86 .16 88 has one job: *a light that is on*, so what you started, what plays, and the button that does it. On a first visit tonight's pick is lit without a filled sill. Counter-hue: plate blue .42 .15 262, only on the mark.
- **Checked pairs (flat colours):** night text 9.95, yellow on wall 7.45, ink on yellow 10.7, day text 8.66, plate 8.23. Quiet text was .80 at night and .36 by day; measured on real pixels over tiles and glow it fell to 3.4, so it is now .87 and .315. Every text on eight pages now measures 4.5 or more (3 for large). Yellow on the day wall fails as text, so there it is only a fill inside a dark track.
- **Type:** Truculenta (width 75 to 125) for names and signs: municipal, painted, neighbourly. Each show sets its name in its own width and weight. Hanken Grotesk for everything read or pressed.
- **Route to character:** drawn world, supported by living material (light).
- **Motion:** light, quick to come and slow to go (on 90 ms, off 400 ms). Entering a window 300 ms. Nothing moves by itself in the app except the film; on the landing page the windows play.
- **Play level:** S0 M+1 A+1 C+1, so 2+3-0 = 5, clamped to Peak 4; daily use caps the loop at 2. Level 4 means "play is the product", which it is not, so I use Peak 3 (blind, lamp switch, ending) and loop 2; in the player 0.
- **Landing page:** walk down the house. Questions in order: what is it (sign painted on the wall), what happens when I stop (a flat you can leave), what is on (the house lights up floor by floor), what annoys me elsewhere (switches that spring back), where do I watch (the sill), what does it cost and is it real (the door). One action: look inside.
- **Voice:** a neighbour, short and dry. Plain words on every control.
- **Left out on purpose:** ranks, match scores, previews, profiles, sign-up, downloads, playback speed, offline cache.
