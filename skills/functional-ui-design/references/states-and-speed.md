# States and speed

Take the rows that your product can really have. Half of them do not apply to a fixed catalogue or an app on one device.

## States

| State | Show | Usual fault |
|---|---|---|
| First visit | the core action itself, ready to use, or sample content that is marked and removable in one step | a tour, three equal buttons |
| All done | that it is finished, briefly, and what comes next. A good place for character | the text of the first visit |
| Nothing matches | what was searched, which filters are on, a way to clear them | "You have no notes" |
| Loading | nothing for the first second, then the shape of the content | the empty state flashes first |
| Part of it failed | the rest, and a note where the part is missing | an error page for a side matter |
| Failed | what failed in plain words, "Try again", what is safe | a code, or an empty list |
| Offline | a quiet line. Reading works, changes wait and are marked | a dialog that blocks |
| Two versions | both, with time and person. Nothing vanishes | the later one wins without a word |
| No permission | what it is, who can give access | an empty page |
| One item | a layout that does not look broken, "1 note" | one card pulled across the screen |
| Very many | how many there are, search, loaded in parts | all rows at once |
| Very long text | two lines, then "...", the full text one step away | the layout pushed sideways |

**If data exists and cannot be loaded, never show the empty state.** People think it was deleted. Tell apart "not loaded yet", "loaded and empty" and "failed" in the code.

Any two states that look the same and mean different things are a fault. For a day, cell or row, "missed", "not due", "paused" and "did not exist yet" each get a look of their own, or the interface says which it is, also on touch.

**A summary counts everything that the list below shows as open:** "Four left", a badge, "Nothing today". With a weekly habit still open, "Nothing today" is wrong. The same view shows the same number everywhere, in navigation and header: count extras apart ("19, 5 done").

For long names, in every flexible row: `min-width: 0` on the children, `overflow-wrap: anywhere` on the text.

## Waiting

| Wait | Show |
|---|---|
| under 0.1 s | the result |
| up to 1 s | the control looks pressed. No spinner |
| 1 to 10 s | the shape of the content for a page, a spinner inside one control |
| over 10 s | how far it is, what is happening now, cancel, and work on meanwhile |

- A loader appears only after 150 to 300 ms and then stays for at least 300 ms, otherwise it flashes.
- Name real steps only. Invented ones are noticed the second time.
- Reserve the space. A better answer that arrives later replaces the first one in the same box: "every 3 min" becomes "in 2, 6, 9 min".
- Live, estimated and old values are written differently: a mark for live, `~` for estimated, "from 14:05" for old.
- Do not wait for the network inside a keystroke or a drag.

## Change at once, or wait?
**At once,** if it will almost surely work and can be taken back: tick, rename, move, send a message. If it fails: put it back, say so, offer to try again, keep the text.

**Wait for the answer** for money, permissions, deleting for good, and anything the server decides.

Never let an older answer from the server overwrite a change the person has just made.

## Saving
- Documents, notes and switches save themselves. Forms with text fields have a button. Never both in one form.
- The state of saving has a fixed, quiet place: "Saving", "Saved", "Saved on this device", "Could not save. Trying again". Failure is loud.
- Storage can be full, blocked or cleared by the browser. Catch the error and tell people before they close the page. If data lives only on this device, say so and offer an export.
- Store pictures as bytes (`ArrayBuffer`). Private WebKit windows refuse Blobs in IndexedDB.
- A change of the data format reads the old one. Keep the old copy until the new one is written.
- The app is open in two tabs: a change in one shows in the other, or at least does not destroy it.

## Undo or ask?
1. **It can be restored:** do it at once and offer undo for 5 to 10 seconds, with its key. Pause the time while the pointer or the focus is on it. Keep a second way: Ctrl+Z, trash or archive.
2. **It cannot, or it costs money or touches other people:** ask, with the name and the amount: "Delete 'Garden' and its 41 notes?" Buttons "Delete notebook" and "Keep it".
3. **Rare and terrible:** let them type the name.

Asking every day protects nobody. People press without reading.

## Telling people what happened
The changed thing is the message. If the row is visibly ticked, there is no notice "Ticked". A message stands next to its cause. Interrupt only if missing it would cost something that cannot be undone. A message for screen readers goes into a live region that exists from the start.

## Coming back
Decide what opening the app again does:
- long work: exactly where they were;
- a short errand: the start, after a pause (starting value: a few minutes);
- something is running: that.

Something with a date, half finished or running stands above anything new to discover.

After two weeks away there is no telling-off: the content, the place, and the next step.

## Learning it
No tour. The first screen is the core action. Teach at most the two actions that finish the job, by letting people do them on safe sample data. Ask for permissions at the moment when they are needed, with the reason.
