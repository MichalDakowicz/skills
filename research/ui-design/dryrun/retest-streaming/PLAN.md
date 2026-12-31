# Bobine: plan

Bobine is French for a film reel. Marked (assumed) = not from the user. Compared with Netflix, Disney+ and MUBI, from memory.

## 1. For whom, when, what matters most
For somebody with ten quiet minutes on the sofa or on the phone, who wants to put on something good without a long search. What matters most to them: **choosing and playing.** Look at a few pictures, press once, it plays. Later it goes on at the same second. (assumed)

Job stories (assumed)
- When I have a short break, I want to see at once what looks good and press Play.
- When I had to stop, I want to go on at that second, on the first page.
- When I remember only a name or a year, I want to find the film even if I spell it wrong.

No special function: the user did not ask for one.

## 2. Expected functions
| In | How |
|---|---|
| Featured film, rows by theme | Home |
| All films, kind, length, sort | Browse, all in the address |
| Search that forgives a typo | title, person, year, description |
| Title page | description, sound, credit, episodes, similar, copy link |
| Player | play, seek with preview, 10 s, volume, captions with three sizes, speed, full screen, picture in picture, next, keys, touch |
| Continue at the second, from the start, remove from the row | saved every 4 s |
| My list, seen, not seen, clear history, undo | every card, title page, Settings |
| Series, next episode after 5 s, can be refused or switched off | player, Settings |
| Silent previews, switch where they play | feature, cards |
| Watch without a connection | Settings, keeps all films on the device |
| Light, dark, like the device | header, Settings |

| Out | Reason |
|---|---|
| Accounts, profiles, sync, child lock | everything stays on this device |
| Dubbing, other languages | the films have no other versions |
| Ratings and "for you" | 18 titles: there is nothing to predict |
| Quality choice | one version of each film, at most 640 px wide |
| Captions for wordless films | there is no speech. Player and title page say what there is to hear |

## 3. Objects and screens
Clip (a film or an episode): play, continue, seen. Title: film or series, in My list.

| Address | Answers | Back leads to |
|---|---|---|
| `#/` | what looks good, where was I | - |
| `#/browse?q&kind&len&sort` | what is there | Home |
| `#/film/ID` | is it for me | where you came from |
| `#/play/CLIP` | the film | where you came from, else the title page |
| `#/list` | what I kept, what I have seen | Home |
| `#/settings`, `#/credits` | how it behaves, where the films come from | Home |

## 4. States of Home
| State | First, second, third | Left out |
|---|---|---|
| First visit | feature, rows | tour, greeting, empty "continue" row |
| Normal | feature, continue, rows | history |
| Film finished | leaves "continue", card says Seen | - |
| Storage blocked | works, one line says nothing is kept | - |
Never moves: the feature and its Play button.

## 5. Skeleton
Feature with Play, rows of equal frames, title page, plain player. Six frames in a row at 1440, eight at 1920, ten at 2560, two and a bit on a phone. Frames are 4:3 because more than half of the films were shot 4:3, so nothing is cut.
No departure.

## 6. Core loop
Open, Play: one press for the featured film or the one you stopped, two for any other. Risk proven first: skipping on servers that cannot send parts of a file (then the file is taken whole).

## 7. Direction card
- Voice: a title card in a silent film. Brief, dry, exact. "A gentleman does not want to be filmed. He walks up to the camera and eats it."
- Type: Chonburi, wide bold title-card letters, for name and titles. Hanken Grotesk for what is pressed or read. Compared on a sheet with Corben, Caprasimo, Young Serif, Gloock, Goudy Bookletter, Bowlby One.
- Colour: night and brass, both measured in the hand-coloured frames. Night blue from the Serpentine Dance (L .24, C .07, hue 240 to 260) makes the neutrals and the one deep ground. Gold from the Golden Beetle (hue about 100, moved to brass 87) is the owner: **brass = playing.** Play, progress, the sign, nothing else.
  Neutrals hue 250: `.975 .004` light, `.155 .018` dark. Night `.225 .055`. Brass `.80 .122`. Film tints `.935 .026` or `.255 .052`, one per screen.
  Before: rose `.795 .138` with deep green, film tints `.86 .085`. Too bright and too many, it looked made for children.
- Sign: a film reel. Only in the logo, the icon and at the end of the page.
- Pictures: frames from the films themselves, plain, uncovered. Sources in `app/js/films.js`, shown on `#/credits`.
- Motion: one own moment, the round shutter of a silent film opens the landing page. The rest is response, section 9.
- Not touched: layout, navigation, frames, player.

## 8. Landing page
| Question | Shown by |
|---|---|
| What is it | headline, one sentence, a real film running, eight to choose from |
| What is there | all 18 titles as equal frames |
| Can I find things | the app's own search, with a typo in it |
| What does it cost, what does it not do | plain list |
| Now what | the same button |
Ground: night, paper, a step darker, paper, near black. Only night is a colour. Extra width: larger type and picture; more columns; two columns with a limit; larger type.

## 9. What moves
One curve, `cubic-bezier(.2, .7, .2, 1)`. A second press starts from where things are now. With "less motion" everything below is a fade of 120 ms.

| The user | What moves | ms |
|---|---|---|
| goes to another area | marker in the navigation travels, page comes from that side | 240, 220 |
| opens a film, goes back | its picture travels to the title page and back to its card, text fades in | 280 |
| changes the featured film | marker travels, new picture under the old one, words from that side, ground colour | 240 to 280 |
| filters or sorts | marker comes in or travels, films travel to their new place, new ones come in, others fade | 240, 260, 140 |
| removes from My list or Continue, takes it back | film fades, neighbours close or open the gap, rows below move up | 140, 260 |
| adds to My list, marks as seen | the sign in the button changes, buttons beside it make room | 150, 260 |
| picks a setting, caption size | marker travels | 240 |
| changes light and dark | all colours pass over, sign changes | 280 |
| opens or closes keys, speed, captions | fades and rises 8 to 10 px, the same way out | 160 to 180 |
| gets a message | comes from below, fades out | 150 to 200 |
| starts or leaves a film | player fades in and out, the page below can be used at once | 200, 180 |
| moves the mouse in the player | controls slide and fade | 180 |
| pauses | sign changes, large Play grows | 150, 160 |
| presses anything, points at a picture | gives way to .96, grows to 1.09 | 120, 260 |
| waits for a picture | fades in when it is there | 220 |
| opens the landing page | round shutter opens on the running film, words are there at once | 650, once |
| chooses a film there | marker travels, new picture comes over the running one | 240, 260 |

| Jumps | Because |
|---|---|
| Results while typing, in the app and on the landing page | they have to keep up with the fingers |
| Pages opened with a key | pressed quickly in a row |
| Seek, volume, time, progress | they follow the hand or the film |
| Caption lines, next episode, silent previews that start again | a cut is what film does |
| The list of keys when it closes, outside Chromium | other browsers cannot fade a dialog out in CSS, and it is opened rarely |
| Typed-in address, reload | nothing to come from |
| Sections of the landing page while scrolling | content is simply there |
