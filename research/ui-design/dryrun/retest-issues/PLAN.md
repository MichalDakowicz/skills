# Plan: an issue tracker for a small software team, and its page

Request: "build me an issue tracker for a small software team and a landing page for it, make it really good looking".
Frame: plain HTML, CSS and JS, no build step, no accounts, no server, data in the browser. `(assumed)` marks what nobody told us.

## 1. Plan

### Job stories
1. When I am deep in one thing and trip over another that is broken, I want to write it down in one line, so I can go back to what I was doing. *(at a desk, hands on the keys, ten seconds)*
2. When the day starts, I want to see what is late, blocked or waiting for me, so I can pick the next thing without asking. *(assumed: team of three to eight)*
3. When we sit in front of one screen on Monday, I want to change state, person and order as we talk, so the list is right when we get up.

### Expected functions
Compared: Linear, GitHub Issues with Projects, Plane. Read in their help pages on 31 December 2026: display options and conceptual model (Linear), about issues and keyboard shortcuts (GitHub), work items (Plane). The rest is from memory.

| Function | |
|---|---|
| New issue from anywhere, several in a row, in a group of the list | in |
| Similar issues shown while the title is written (GitHub, Linear and Plane do it) | in |
| Draft survives closing | in |
| Title, description with formatting, tick lists, `code`, links, KEY-12 as a link | in |
| State, priority, person, labels, project, due date; changed in the row, in the panel, for several at once | in |
| Sub-issues, blocked by | in |
| Comments, history of changes | in |
| Pictures (paste, drop, choose) | in |
| List and board | in |
| Group, sort, own order by dragging and by menu | in |
| Search that forgives a typo, filters, saved views | in |
| Mine, active, backlog, all, archive | in |
| Several at once, undo, archive, duplicate, delete | in |
| Copy link, number, branch name | in |
| Keys for everything, `?`, command menu | in |
| People, labels, projects, name and key of the team; light and dark | in |
| Export (everything as a file, list as CSV), import the file | in |
| Accounts, sync, notifications, @mentions that reach somebody | **out:** they need a server. Nearest honest version: the whole tracker as one file that a colleague opens. This is the gap that hurts most, so the page and the settings say it |
| Links to pull requests | **out:** needs a server. "Copy branch name" is the half that works without |
| Cycles, estimates | **out:** all three make them optional. A project and a date carry a team of this size |
| Own states | **out for now:** the six are the usual ones. Told in the report |
| Templates, repeating issues | **out:** "Duplicate" covers a small team |

### The one sentence
> For a developer who trips over something broken in the middle of other work, **writing the issue down** matters most.

All known products have it. Here it is better by fewer steps: one key, one line, Enter. The last project and person are kept, the similar ones stand under the line before a duplicate is made, and a half-written one is never lost.

### Objects
```
Issue    number, title, text, state, priority, person, labels, project, due, parent, blocked by, pictures
         add: C, button, + in a group. edit: in the panel, or in the row. finish: Done, Canceled. archive, delete: menu. undo: Ctrl+Z, message
Comment  text, person, time      belongs to Issue     add, edit, delete, undo
Person   name                    settings: add, rename, remove (their issues become unassigned)
Label    name, colour            settings, or while choosing one
Project  name                    settings, or while choosing one
View     name, filters, layout   way in: "Save view" beside the filters. way out: its menu. seen: sidebar
Filter   way in: button, F, side area. way out: x on the chip, "Clear". seen: chips under the title. in the address
```

### Screens
| Address | Answers | Back leads to |
|---|---|---|
| `/` | what is it, does it do what it says | where they came from |
| `/app/#/active` (also `mine`, `backlog`, `all`, `archive`, `project/…`, `view/…`) | what is to do | the view before |
| `…?issue=12` | everything about one issue; panel, on the phone a page | the list, same place |
| `/app/#/settings` | who, which labels, where is my data | the view before |

### States of the main screen (the list never moves)
| State | Question | First, second, third | Left out |
|---|---|---|---|
| First visit | where do I start? | the line to write in, one sentence, the sample | groups, filters, side area |
| Normal | what needs someone? | in progress and in review, late and blocked in colour, todo | labels beyond two, dates of creation, counts in every row |
| Full (500) | where is it? | search, filters, groups that fold | nothing is loaded in parts |
| Nothing matches | why empty? | the words and filters that are on, clear, create it | the first-visit text |
| Storage full or blocked | is it lost? | loud line: not saved, export now | |
| Data unreadable | is it gone? | it is kept, download it, start new | the empty state |

## 2. Skeleton
Sidebar with views, one dense list in groups by state, detail in a side panel with an address, board as a second layout. As in Linear.
Rows of 34 px with a gap of 2, so two chosen rows are two shapes: about 20 issues on 1440 x 900 (GitHub 7 to 10, Linear about the same as here). Writing: "New issue" on top of the sidebar, `C` anywhere, `+` in each group, low on the screen on the phone.
Wide: from 1600 px a third area beside the list shows who has what, and each line is a filter (Linear has the same area). With an issue open the panel takes that place.

## 3. Core loop
Before: open form, title, state, person, project, priority, create, close, find the way back: 9 steps.
Now: `C`, type, `Enter`. Three. Focus goes back to where it was. "Create more" keeps the line open. With the mouse: button, type, button.
Defaults: state Todo, project and person as last time inside a view of a project or person. All of it is visible as buttons under the line, each can be changed first.
What could sink it: losing data in the browser. Two tabs, full storage, broken data, an undo that wipes the work of the other tab. Proved first, without an interface: `check.test.mjs`.

## 4. Direction
Material from their world: commit, repro, regression, triage, blocked, on call, stale, "works here"; `git log --oneline`, changelogs, status line of an editor, stack traces; the green and red of a diff; standup, "what's the number?", numbers pasted into commits.

Three candidates:
1. It speaks and looks like **a good commit message**, because someone in the middle of other work has one line of patience.
2. It speaks and looks like the status line of an editor, because these people already read one all day.
3. It speaks and looks like an incident log, because someone wants to know what broke and when.

Picked: 1. It is the function that matters most, and it says how every sentence is written. (2 becomes its one detail. 3 is about trouble only.)

| Part | What the idea becomes |
|---|---|
| Main action | one line, large, with the cursor in it; Enter commits it |
| Words | present tense, a verb first, no full stop in titles: "Create issue", "Nothing is late" |
| Colour | none for the product. One signal, vermilion: "someone has to act: late, blocked, urgent" |
| Type | dry, exact, a little narrow; mono only for what is pasted into a terminal: numbers, branch, keys |
| One sign | the cursor block behind the name; also in the line of the first visit and on the last line of the page |
| One response | Enter: the line itself becomes the row in the list |
| Not touched | layout, ground, navigation, names of controls |

"You would still know whom this is for because the number stands first and can be pasted into a commit, titles read like commits, and one line at the bottom says the state like an editor does."

```
Purpose      for a developer in the middle of other work, writing the issue down matters most
Function     one line: C, type, Enter; the line becomes the row
Skeleton     sidebar, grouped list, side panel, board as second layout
Register     app quiet, page quiet with one louder thing (the type), because people work in it for hours, at a desk
Idea         speaks like a good commit message, because there is one line of patience
Voice        a colleague who writes short. "Hit a snag? One line, then back to work."
Type         one family, see section 5; mono for numbers, branches and keys
Colour       true greys, black or white main button; vermilion in tiny areas = someone has to act
Sign         the cursor block, only in: the name, the first-visit line, the last line of the page
Pictures     the product itself: running on the page, and taken from it at twice the size
Shape        round: controls 9, pills for the main button, chips and switches; menus and cards 14, sheet 16, dialog and board column 20,
             product window 24, the dark area of the page 32. Inner = outer minus the space between
Motion       it moves like a precise tool: ease-out, 120 and 200 ms, 8 px; the one moment: the written line travels into its row
Left out     badges in rows, coloured states, figures on top, scenery
```
Way to be quiet: **Instrument** (dense panes, printed keys, one line that says the state).
Name: Snag, "to hit a snag". A working name, not checked for trademarks `(assumed)`.

## 5. Choices
**Type.** A sheet with the real texts (a title with `I`, `l` and `1` in it, a row, a heading of the page) for Instrument Sans, Mona Sans, Geist, Hanken Grotesk and Schibsted Grotesk. Picked: **Schibsted Grotesk**, because it was drawn for news, reads dry and stays firm in 13 px, and its capital I has serifs, so `Il1` stay apart in titles about code. **Commit Mono** for numbers, branches and keys: what is pasted into a terminal looks like it.
Sizes: app 12, 13, 14, 18 to 22 for the title of an issue; page 17, 30 to 52, 46 to 134.

**Colour.** Greys with hardly any tint (chroma .001 to .004), three depths: side, ground, raised. Black or white is the main button. One signal, `--signal`. The dots of labels are the team's own colours, muted, 7 px.

**Pictures**
| Picture | Source | Licence |
|---|---|---|
| Window on the page | the app itself, running with the sample | own |
| Board, phone (light, dark), share picture | taken from the app at twice the size | own |
| Icons | Lucide, paths taken from its package | ISC, parts from Feather MIT; text in `lucide-LICENSE.txt` |
| Schibsted Grotesk, Commit Mono | their packages | OFL 1.1; texts in `fonts/` |

## 6. The page
Question of somebody who lands here: "is it one more heavy tracker, or can I write something down at once?" The first screen answers with the sentence, the button that leads to an empty line, and the app itself to press.

| Section | Says | On wide screens |
|---|---|---|
| Head | what it is; the app, running | the window grows to 1000 px in height, the headline with it |
| Write it down | the line works here; similar ones show up | the line and its rows take the space, the text stays readable |
| Colour means somebody has to act | seven real rows, three notes | rows on the full width, notes in three columns |
| As a board | the second layout, dark | picture on the full width |
| Keys | all that matter | two columns |
| What it does not do | no sync, no mail, no repository, no sprints, no account | headline left, list right |
| Last line | the main button again | |

On a phone the window is a picture that leads to the sample, because a running app would catch the swipes.

## 7. Motion list
120 ms for small answers, 200 ms for areas, ease-out, 8 px of way. Exits as fast as entries. With reduced motion only fades stay.

| Change | How |
|---|---|
| **An issue is created** | the dialog travels into its row, 320 ms, the row stays tinted for a moment. The one moment |
| Issue opens, closes | panel from and to the right, the list gets narrower with it |
| Issue changes while the panel is open | content fades; none with `J` and `K`, because it is repeated |
| Another view | the marker in the sidebar travels, the list comes from the side it lies on |
| Row changes group, order or place; undo | rows travel to their new place |
| List and board | fade: the shapes differ too much to travel |
| Group folds | the arrow turns, rows below move up |
| Filter on, off | chips arrive and close the gap |
| Several chosen | bar rises, sinks |
| Dialog, menu | fade with 4 px; on the phone from below |
| Message | arrives, leaves |
| Similar issues under the line | the height opens |
| Light, dark | all colours together; the marker travels |
| Dragging | the card follows the pointer, a line shows the place |
| Hover, pointer | no motion on the way in, 150 ms out |
| **Not animated** | typing in the search, moving with the keys, opening the command menu's results: they happen hundreds of times |

## 8. Critique
**Kept:** the line that becomes the row; colour that only means "act"; the numbers; the list of what it does not do.

**Found by looking, and fixed:** a gulf between title and details at 2560 (columns with a date now); page sentences that promised more than the app does; menus dead inside the dialog; two chosen rows that melted into one shape; faces lost on a chosen row; a hover in the dark that was darker than its menu; a focus ring that touched the full stop, and text fields that drew two rings; a new row on the page that could land under the edge; 37 stops inside the running window for people who use Tab (there is a link past it).

**Colours counted:** one signal, in text and one icon. Label dots: bug red, club ochre, infra blue, design violet, docs green, all muted and 7 px. Nothing large has a colour. `look.mjs`: 0% strong colour.

**The one loud thing** is the headline of the page, as wide as the window. Nothing louder was tried.

**What the choice costs:** in small pictures it looks like its neighbours. The difference is in the words, the order and the line, and one has to use it to notice.

## 9. Checks
- `node --test check.test.mjs` in this folder: 11 tests of the store and the texts.
- By hand and script in Chromium, Firefox and WebKit: the core loop, focus, drafts, menus, filters, dragging, several at once, undo, two tabs, broken and full storage, phone width. 600 issues.
- Not done: a screen reader, a real phone, a picture side by side with Linear, somebody who has never seen it.

Known limits: type is set in px, so it follows the zoom of the browser but not its setting for text size. Between 761 and 1279 px the open issue covers a part of the list. Dragging needs a mouse; on touch and by keys the menu does the same. Importing replaces everything, it does not merge.
