# Players: sound and video

While something plays, it is the interface. Everything else gets out of the way and comes back at a touch. No decoration, no motion, no colour that competes with the picture.

Use the platform's `<video>` or `<audio>` with your own controls, or the native ones if yours would do less.

## Controls
- **Always there when visible:** play and pause, a seek bar, time played and total, volume and mute, captions, full screen, a way out. Then 10 seconds back and forward. Speed for speech and lessons.
- They disappear after about 3 s without input. They **stay** while paused, loading, or ended, while the pointer is over them, while focus is inside, and while one of their menus is open.
- The pointer disappears with them, only over the picture.
- Click on the picture: play or pause. On touch: the first tap shows the controls.
- The seek bar is a real `<input type="range">` with a spoken value ("3 minutes 20 of 48 minutes"), a hit area of 44 px on touch, the loaded part, and a time at the pointer. A picture there if you have the frames.
- Dragging the bar moves the picture and does not start it if it was paused.
- All of them can be reached at 320 px. If they do not fit in one line, the time gets its own.
- Everything behind a player that fills the window is `inert`, so that Tab and Enter cannot reach the page below.
- A play mark on a picture sits in a corner or below it, never on a face.

## Keys

| Key | Does |
|---|---|
| Space, K | play or pause |
| Left, Right | 5 or 10 s |
| J, L | 10 s |
| Up, Down | volume |
| M, F, C | mute, full screen, captions |
| 0 to 9 | jump to that tenth |
| Esc | leaves full screen first, then the player |

If a button has the focus, Space presses the button. If a slider has it, the arrows belong to the slider. Keys do nothing while somebody types.

## Captions
- Every film with speech has them. They are off or on as last chosen, and the choice is kept for all titles.
- They sit on a dark ground, in a size people can read and change.
- **Captions and controls never cover each other.** When the controls appear, captions move up.
- Sound without a picture gets a text version, if you have one or can make one.

## Starting
- Browsers block sound until the person clicks. `play()` returns a promise that can be rejected: then show a large Play button, or play muted with a clear "Turn on sound". Never a black picture.
- A press on Play is that click. Start in the same handler, not after a wait.
- The picture appears without waiting for sound, captions or the seek preview.
- Previews on a page are silent and start after a moment on hover or focus. One at a time. The switch for them stands where they annoy, not deep in the settings. Off with `prefers-reduced-motion`.

## Remembering
- Save the position every few seconds, on pause and when the page is hidden.
- Continue at the stored second, without asking, and offer "From the start". Going back a few seconds and storing that creeps towards the beginning with every reload. Store only what was played: opening or jumping while paused is not a new position.
- In the last 5% or in the credits it counts as finished. Opened again, it starts at the beginning.
- A series continues with the next episode if this one is finished.
- Volume, captions and speed are kept.

## The end
Credits are not covered or cut unless the person asks. Then: the next thing, with time to refuse and one press to stop. If the person asked for one film or a fixed set, it stops there. For children and for learning, playing on by itself is off.

## Outside the page
- Music and podcasts: the player sits above the routing, so that changing the page does not stop the sound.
- One thing plays at a time in the whole app.
- Fill in the Media Session API (title, picture, play, pause, next, seek), so that keys on the keyboard, headphones and the lock screen work.
- Do not count time with your own timer. Read `currentTime`. After sleep, a hidden tab or a slow network, timers are wrong.
- Keep the screen awake only while a video plays.
- Full screen: put the player's box into it, so that your controls and captions come along. Phones may allow it only for the video element. Test for it and fall back.

## When it goes wrong
- It waits for data: after about half a second a sign over the picture. The position stays.
- It cannot load: what happened, "Try again" at the same second, and the way out. Tell "no connection" from "not available".
- Headphones are pulled out: leave it paused.

## Check
1. Press Play with one click from the home page. Does it start, with sound?
2. Open the captions menu and wait 5 s. Is it still there?
3. Captions on, controls visible: both readable?
4. Leave at 0:44, close the tab, come back. Then pause and reload five times: the number must not change.
5. Watch the last 10 seconds. What happens, and can you stop it?
6. Do the whole thing with keys. After every key, where is the focus?
7. Change the page while music plays. Lock the phone.
8. Leave it paused for a while in a hidden tab, then go on.
9. On a phone: turn it, full screen, seek with the thumb.
