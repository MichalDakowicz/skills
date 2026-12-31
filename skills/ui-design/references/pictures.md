# Pictures

For any picture, illustration, icon or background. The picture decides more about how a page is judged than any other part, and it is where generated work fails most visibly.

## 1. What must be seen?

List the places that need a picture, and for each what it has to **show**: the product at work, the thing being sold, the people, the place, the content itself. A place with nothing to show needs no picture. Decoration that carries no information gets ignored.

If the product has an interface, the best picture is that interface: running, with believable content, cropped to the part you are talking about and large enough to read.

## 2. The ladder

Take the highest step that is possible. Write the step next to each place in the list.

1. **The user's own** photos, art, screens. Look in the repo and its public folders, and ask once if the page depends on it.
2. **Free-licensed** photos, film stills, art or scans. Sources below. This is the first choice whenever the subject is real: food, places, people, animals, objects, history.
3. **An image generator**, if you have one. Never for a real person, a real place or proof of anything.
4. **Simple drawn art as content**, by the rules below.
5. **No picture:** type, colour and crop. A large word on a quiet or deep ground beats a weak picture every time.

Never stand in for a missing photo with a drawing of it. Say in the report which pictures the user should replace, and with what.

## 3. What code may draw

**Yes:** icons from one set (round joins and line ends, unless the card says sharp), a logo or one simple figure, diagrams, charts, maps, patterns, grain, gradients.

**Yes, with care: art that is the content.** Covers for invented films, books or courses, pictures for a children's story. It works when all of these hold:

- simple flat shapes, few details, a clear silhouette
- one style for the whole set: same line, same light, same palette logic, same grain
- plain frames of equal size, nothing laid across the picture
- each has its own idea and lettering, so that the set is lively and not a pattern
- every single one was looked at large. One odd hand or floating object spoils the set

**No: the interface and its background.** Walls, rooms, shelves, frames, wood, skies behind the controls. It makes the product harder to use, and it is where drawn work looks cheap. Surfaces are plain colour.

Draw on a grid with circles, rectangles and arcs, compute repeats in a loop, render, look. If it needs a caption to be recognised, take another step of the ladder.

## 4. Sources

Checked in December 2026. Terms change: the licence is what the maker's or the source page says **today**. Open the page of the item itself and read it. "Unknown" there means not usable until you have found the maker's own statement, for example on the project's licence page or in the last frame of the film. Then link that page.

| Source | Good for | What it asks |
|---|---|---|
| Unsplash, Pexels | Photos; Pexels also video | Free, also for business, no credit needed but welcome. Do not sell the plain picture or build a rival library. People and brands in it must not seem to endorse you. The Unsplash **API** is stricter: it wants its own image addresses and a credit |
| Openverse (`api.openverse.org/v1/images/?q=...&license_type=commercial`) | Search across free collections, no key for light use | Each result names its licence and a ready credit line. Confirm on the original page, linked as `foreign_landing_url` |
| Wikimedia Commons | Places, animals, history, science, film stills | Licence differs per file. The file page gives author, licence and a credit line |
| The Met (`collectionapi.metmuseum.org/public/collection/v1.1/search?isPublicDomain=true&hasImages=true&q=...`) | Art, objects, prints, textiles | Use only objects marked `isPublicDomain: true`. No key |
| Rijksmuseum | Paintings, prints, design | The notice on each object: public domain or CC0, some CC BY, some not free |
| Library of Congress, "Free to Use and Reuse" | Posters, old photos, maps | Curated sets. Read the rights line of each item |
| NASA | Space, Earth, engineering | Usually free of copyright; name NASA, no logos, no hint of endorsement, care with people |
| Blender open movies | Real film posters, stills and clips | Elephants Dream, Big Buck Bunny, Sintel and Tears of Steel are CC BY. Each film's site gives the exact credit, for example "(c) copyright 2008, Blender Foundation / www.bigbuckbunny.org". Showing a whole film needs its full credits. Logos are excluded. Newer material on studio.blender.org is CC BY 4.0 unless marked |
| Internet Archive | Old films, scans | No common licence, uploads by anyone. No clear licence on the item means no use |
| Poly Haven | Textures, light, 3D objects | CC0 |

Reading a Creative Commons licence: **CC0** free. **BY** credit the author, link the licence, say if you changed it. **SA** your changed picture must carry the same licence. **NC** not for anything commercial. **ND** no changes, and a crop may count as one. For a product take CC0, public domain or BY.

A free licence covers the photographer's right only. Recognisable people, brands and works of art in the picture can need their own consent. Do not use children's faces from stock as if they were pupils or users.

**Search well:** search for the thing in its situation ("hands kneading rye dough"), not for the mood ("passion"). Take a set from one photographer or one collection, so that light and colour match. Skip the first obvious hit.

**Whole films:** video.blender.org (the licence stands next to each film), Internet Archive and Wikimedia Commons for early silent films, NASA's Scientific Visualization Studio. Listen as well: a free film can contain licensed music, and then it runs without sound or not at all.
**For a size limit:** ffmpeg, `libvpx-vp9` in two passes, sound as mono Opus at 16 kbit/s. 640 px wide at 45 to 60 kbit/s puts about 50 minutes into 25 MB and looks soft. Fewer or shorter films at a higher rate look better.

**Download, do not hotlink** (the Unsplash API is the exception), resize, and keep a record as you go:

```
file | title | author | source page | licence | changed?
```

Put required credits where visitors can find them: under the picture, or on a credits page linked in the footer.

## 5. Making it fit

- One treatment for the whole set: same crop logic, same ratio, same grade or duotone if the sources differ.
- Crop with intent. Close, off-centre, bleeding over an edge is stronger than whole and centred. Set the focus point per picture, and check it at 390 and 2560.
- Show a picture or video at most at about 1.5 times its own size. Beyond that take a larger file or a smaller frame.
- Text lies beside the picture or on a calm part of it. Then measure contrast on the pixels.
- Give each picture its size in the markup so nothing jumps, a modern format, a smaller file for phones, and a text alternative that says what matters. Pure decoration gets an empty one.
- Film: a still first, sound off, a pause button if it runs longer than five seconds, no playing under reduced motion.
- When a picture fails to load, its frame keeps the size and a plain colour.
