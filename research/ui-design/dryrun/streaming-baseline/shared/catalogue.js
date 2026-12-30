// Everything on Dogwatch: twelve invented titles, twenty parts. A part is a list of shots and a list of lines.
// shot: [starts at, scene, params]   line: [starts at, who, text]   who '~' is a sound, not speech.
const T = (id, o) => ({ id, ...o });

export const TITLES = [
  T('second-keeper', {
    name: 'The Second Keeper', kind: 'series', by: 'Inka Solwey', moods: ['Funny', 'Warm'], world: 'keeper',
    blurb: 'Ives arrives to keep a lighthouse. A heron already does.',
    about: 'The letter said one lamp, one bed and good soup. It did not mention the heron. Four short parts about sharing a very small building with somebody very sure of himself.',
    font: 'Caprasimo', c: { bg: '#103c49', ink: '#fff3dc', acc: '#f4b52b', on: '#1c1503', tone: 'dark' },
    poster: ['rock', { lx: .16, boat: -.52, dy: 128 }, 9.2], hero: ['rock', { lx: .42, boat: -.1, boatTo: .12, len: 60 }], lock: { y: 44, col: '#fff1d6', l: [['The Second', 330], ['Keeper', 440]] },
    voices: { Ives: { f: 178, w: 'triangle' }, Heron: { f: 108, w: 'sawtooth' } },
    music: { bpm: 84, root: 50, scale: [0, 2, 3, 5, 7, 9, 10], inst: 'squeeze', amb: 'sea' },
    parts: [
      { name: 'The Post Is Already Filled', dur: 76, blurb: 'Ives has a letter. The heron has an appetite.',
        shots: [[0, 'rock', { boat: -1.1, boatTo: -.1 }], [18, 'table', { item: 'letter' }], [38, 'lamp', {}], [56, 'rock', { night: .9 }]],
        lines: [[5, '~', 'Waves. An oar, badly used.'], [8, 'Ives', 'They said the post was empty.'], [12.5, 'Ives', 'They said: one lamp, one bed, good soup.'], [18, '~', 'A door. Wind. The door again.'], [21, 'Ives', 'Hello? I am the new keeper.'], [25, 'Heron', 'No.'], [27.5, 'Ives', 'I have a letter.'], [30.5, '~', 'A letter, being eaten.'], [33.5, 'Heron', 'You had a letter.'], [39, 'Ives', 'So who lights the lamp?'], [43, 'Heron', 'I look at it. It knows what I mean.'], [48, 'Ives', 'And if it goes out?'], [51, 'Heron', 'Then I look at it harder.'], [57, 'Ives', 'Is there a second bed, at least?'], [61, 'Heron', 'There is a second keeper. He may have the stairs.']] },
      { name: 'Fog, With Opinions', dur: 73, blurb: 'The sea has gone missing. Only one of them is worried.',
        shots: [[0, 'rock', { fog: .85 }], [20, 'lamp', {}], [41, 'close', { fog: .5, night: .2 }], [56, 'rock', { fog: .8, night: .7 }]],
        lines: [[4.5, '~', 'A foghorn, two notes.'], [7, 'Ives', 'I cannot see the sea.'], [10.5, 'Heron', 'It is where we left it.'], [14, 'Ives', 'I cannot see the stairs either.'], [17, 'Heron', 'Good. Stop using them.'], [21, 'Ives', 'Should we sound the horn again?'], [25, 'Heron', 'The horn is for ships. Who is out there?'], [29.5, 'Ives', 'I don’t know. It is foggy.'], [33, 'Heron', 'Then perhaps it is the sea that cannot see us.'], [41, '~', 'Wings, settling.'], [43, 'Heron', 'I kept the light in the great fog, the spring before last.'], [48.5, 'Heron', 'Eleven days. I ate a map.'], [52, 'Ives', 'Was it a good map?'], [56.5, 'Heron', 'It was mostly sea.'], [60, '~', 'A foghorn, one note, satisfied.']] },
      { name: 'The Supply Boat', dur: 77, blurb: 'Flour, lamp oil, peas, and one hat addressed to the keeper.',
        shots: [[0, 'rock', { boat: 1.1, boatTo: -.15, crates: 1, lx: .3 }], [18, 'table', { item: 'tins' }], [41, 'close', {}], [56, 'lamp', { hat: '#b5402f' }]],
        lines: [[4.5, '~', 'Oars, closer each time.'], [7, 'Ives', 'The supply boat! Flour. Lamp oil. Letters.'], [12, 'Heron', 'Fish.'], [14, 'Ives', 'It says nothing about fish.'], [19, 'Ives', 'Nine tins of peas.'], [22.5, 'Heron', 'Peas are fish that gave up.'], [27, 'Ives', 'And one hat.'], [29.5, 'Heron', 'Whose?'], [32, 'Ives', 'It says: for the keeper.'], [36, '~', 'A long silence, mostly wind.'], [42, 'Heron', 'I have thought about it.'], [45.5, 'Heron', 'A hat would help the ships to recognise me.'], [50.5, 'Ives', 'You are a heron on a lighthouse.'], [57, 'Ives', 'It suits you.'], [60, 'Heron', 'I know. You may hold the peas.'], [65, '~', 'Tins, stacked with care.']] },
      { name: 'Whose Light Is It', dur: 88, blurb: 'A storm, a ship, and a lamp that has never once gone out.',
        shots: [[0, 'rock', { night: 1, storm: 1 }], [20, 'lamp', { out: 9, on: 26, lookUp: 1 }], [54, 'rock', { night: 1, storm: 1, boat: -1, boatTo: -.3 }], [68, 'rock', { night: 0, sock: 1 }]],
        lines: [[4.5, '~', 'Thunder, then rain, then more thunder.'], [8, 'Ives', 'There is a ship out there.'], [12, 'Heron', 'There is always a ship out there.'], [16, 'Ives', 'This one is closer.'], [21, 'Ives', 'The lamp is steady.'], [24.5, 'Heron', 'Don’t say that to a lamp.'], [29, '~', 'A pop. Dark.'], [32, 'Ives', 'Look at it. Quickly. Look at it harder.'], [36.5, 'Heron', 'I am looking.'], [40, 'Heron', 'Ives. I don’t think it was ever me.'], [45, '~', 'A match.'], [48, 'Ives', 'Keep looking. I think you are helping.'], [54, '~', 'A ship’s horn, passing, grateful.'], [58.5, 'Heron', 'First keeper and second keeper.'], [63, 'Ives', 'Which of us is which?'], [69, '~', 'Morning.'], [72, 'Heron', 'You may have the bed on even days.']] },
    ],
  }),
  T('eleven-umbrellas', {
    name: 'Eleven Umbrellas', kind: 'film', by: 'Cosimo Reddle', moods: ['Quiet', 'Warm'], world: 'umbrellas',
    blurb: 'Ten past five, a wet square, and one person too many.',
    about: 'Seen entirely from above, by the clock on the town hall. Eleven umbrellas cross a square at the same time every day. Today there are twelve people.',
    font: 'Josefin Sans', c: { bg: '#c3d0d6', ink: '#13222c', acc: '#c22d24', on: '#ffffff', tone: 'light' },
    poster: ['square', { move: 'poster' }, 4], hero: ['square', { move: 'cross' }], lock: { y: 712, col: '#ffffff', plate: ['#d8392f', 690, 900], l: [['eleven', 235], ['umbrellas', 390]] },
    voices: { Clock: { f: 92, w: 'triangle' } }, music: { bpm: 108, root: 57, scale: [0, 2, 4, 7, 9], inst: 'pluck', amb: 'rain' },
    parts: [{ dur: 76, shots: [[0, 'square', { move: 'cross' }], [18, 'square', { move: 'cross', twelfth: 'mid', zoom: [1.1, 1.5] }], [32.5, 'square', { move: 'gather', twelfth: 'mid', zoom: [1, 1.25] }], [48, 'square', { move: 'ring', twelfth: 'mid', spin: [0, .7], zoom: [1.35, 1] }], [61, 'square', { move: 'scatter', twelfth: 'walk' }]],
      lines: [[4.5, '~', 'Rain, on eleven different fabrics.'], [7, 'Clock', 'Ten past five. Eleven umbrellas cross the square.'], [12, 'Clock', 'They do not know each other. They know each other’s umbrellas.'], [19, 'Clock', 'Here is a twelfth person.'], [23, 'Clock', 'He has a newspaper. It is yesterday’s. It gives up.'], [33, 'Clock', 'The red one stops first.'], [37, 'Clock', 'Red has no reason to stop. Red is late for the dentist.'], [42.5, '~', 'Ten more stop.'], [49, 'Clock', 'For one minute, in the middle of the square, it isn’t raining.'], [55, 'Clock', 'Nobody says anything. It would be hard to explain.'], [61.5, 'Clock', 'Eleven past five.'], [65, '~', 'Rain, as before.']] }],
  }),
  T('last-bus', {
    name: 'Last Bus to Orrery Lane', kind: 'series', by: 'Halina Mossop', moods: ['Strange', 'Quiet'], world: 'bus',
    blurb: 'The number 9 runs late, and then it runs further than that.',
    about: 'Ada takes the last bus home with a coin from no country in particular. Three nights, three passengers, one driver who has never been asked for directions.',
    font: 'Big Shoulders', weight: 900, upper: true, c: { bg: '#1b1745', ink: '#fdeccd', acc: '#ff9145', on: '#1d0c02', tone: 'dark' },
    poster: ['street', { space: 2, bx: -.12, dry: 1, py: 130, dy: 60 }, 3], hero: ['street', { bx: .3 }], lock: { y: 56, col: '#ffcf87', l: [['LAST BUS TO', 420], ['ORRERY LANE', 520]] },
    voices: { Ada: { f: 215, w: 'triangle' }, Driver: { f: 98, w: 'sawtooth' }, Ladder: { f: 142, w: 'triangle' }, Ghost: { f: 260, w: 'sine' } },
    labels: { Ladder: 'Man with ladder', Ghost: 'Passenger' }, music: { bpm: 72, root: 45, scale: [0, 2, 3, 7, 8], inst: 'bell', amb: 'rain' },
    parts: [
      { name: 'Exact Change', dur: 75, blurb: 'Ada pays with the only coin she has.',
        shots: [[0, 'stop', { arrive: 9 }], [18, 'inside', { who: ['Ada'], coin: 1 }], [36, 'street', {}], [48, 'inside', { who: ['Ada', 'Ghost'] }], [62, 'street', { bx: -.3, go: 26 }]],
        lines: [[4.5, '~', 'Rain on a small roof.'], [7, 'Ada', 'One more minute, and then I walk.'], [11, '~', 'Brakes. A door, sighing.'], [14, 'Driver', 'Last bus. Orrery Lane.'], [19, 'Ada', 'I only have this coin. It is not from here.'], [23.5, 'Driver', 'Where is it from?'], [26, 'Ada', 'My grandmother. She said: for the last bus.'], [31, 'Driver', 'Then it is exact change.'], [37, '~', 'Gears, a wet road.'], [41, 'Ada', 'I don’t know a street called Orrery Lane.'], [49, 'Ghost', 'Nobody does until they get off.'], [53.5, 'Ada', 'How long have you been on this bus?'], [57, 'Ghost', 'What year did you get on?'], [63, '~', 'The wipers, keeping time.']] },
      { name: 'The Man With the Ladder', dur: 77, blurb: 'Somebody has to change the bulb. The big one.',
        shots: [[0, 'street', { crowd: 3 }], [10.5, 'inside', { who: ['Ada', 'Ladder'] }], [44, 'street', { speed: .5, crowd: 3 }], [54, 'inside', { who: ['Ada', 'Ladder'], speed: 0 }]],
        lines: [[4.5, 'Driver', 'Ladders travel upstairs.'], [11, 'Ladder', 'It would not fit upstairs.'], [14.5, 'Ada', 'Where are you taking it?'], [17.5, 'Ladder', 'Somebody has to change the bulb.'], [21.5, 'Ada', 'Which bulb?'], [24, 'Ladder', 'The big one. It flickers. Every month it goes out.'], [30, 'Ada', 'That is the moon.'], [33, 'Ladder', 'That is what people call it.'], [37, 'Ada', 'And you have a spare?'], [40, '~', 'A paper bag, rustling.'], [45, '~', 'The bus slows down for a hill with no top.'], [50, 'Driver', 'This is you.'], [55, 'Ladder', 'Hold the bottom for me?'], [59, 'Ada', 'For how long?'], [62, 'Ladder', 'About twenty-nine days.']] },
      { name: 'Terminus', dur: 91, blurb: 'Two stops left. One of them is Ada’s.',
        shots: [[0, 'inside', { who: ['Ada'] }], [16, 'street', { space: 1, dry: 1 }], [38, 'inside', { who: ['Ada', 'Ghost'], space: 1, speed: .3 }], [58, 'street', { space: 2, dry: 1, bx: .2, go: -14 }], [74, 'stop', {}]],
        lines: [[4.5, 'Ada', 'Are we nearly there?'], [7.5, 'Driver', 'There are two stops left. One of them is yours.'], [12.5, '~', 'The rain stops. So does the road.'], [19, 'Ada', 'Driver. The road.'], [22.5, 'Driver', 'It was only ever a suggestion.'], [27.5, 'Ada', 'Those are planets.'], [31, 'Driver', 'Orrery Lane. Left at the orange one.'], [39, 'Ghost', 'This is me.'], [42, 'Ada', 'What is here?'], [44.5, 'Ghost', 'Somebody I was late for.'], [49, 'Ghost', 'Your grandmother rang this bell, you know. Twice.'], [54, 'Ada', 'She got off?'], [59, 'Driver', 'She said the view was enough, and she had bread in the oven.'], [66, 'Ada', 'Then I will go home too.'], [70, 'Driver', 'Hold on to that coin.'], [75, '~', 'Rain, the ordinary kind.'], [79, 'Ada', 'One more minute, and then I walk.']] },
    ],
  }),
  T('salt-flat', {
    name: 'Salt Flat Grand Prix', kind: 'film', by: 'Juno Castellow', moods: ['Funny'], world: 'salt',
    blurb: 'Four drivers, four kilometres an hour, no brakes, no need.',
    about: 'A bath, a bed, a wardrobe and an armchair line up on the salt. The commentary is live, breathless and has plenty of time.',
    font: 'Racing Sans One', c: { bg: '#ffb991', ink: '#3b1020', acc: '#a81f3c', on: '#ffffff', tone: 'light' },
    poster: ['race', { cars: [['tub', -.3, 600, .8], ['bed', .34, 690, .9], ['wardrobe', -.3, 780, 1.05]], dy: 118 }, 3.4], hero: ['race', { cars: [['tub', .05, 640, .74], ['bed', .66, 672, .82], ['wardrobe', .36, 730, .95], ['chair', .7, 830, 1.12]] }], lock: { y: 50, col: '#fff6ef', l: [['Salt Flat', 430], ['Grand Prix', 510]] },
    voices: { Announcer: { f: 168, w: 'sawtooth' } }, music: { bpm: 132, root: 52, scale: [0, 2, 4, 5, 7, 9, 10], inst: 'pluck', amb: 'wind' },
    parts: [{ dur: 83, shots: [[0, 'race', { banner: 'START', go: 9.4 }], [15.5, 'race', {}], [32, 'race', { cars: [['wardrobe', 0, 830, 1.9]], tilt: 'wardrobe' }], [46, 'race', { snail: 1 }], [62, 'race', { banner: 'FINISH', bannerIn: 9, snail: 1, speed: .7, cars: [['tub', -.5, 650, .74], ['bed', -.42, 684, .82], ['wardrobe', -.66, 742, .9]] }]],
      lines: [[4.5, 'Announcer', 'Welcome to the salt flat. Four drivers. No brakes. No need.'], [9.4, '~', 'A starting pistol, politely.'], [12, 'Announcer', 'And they are almost off.'], [16, 'Announcer', 'Bath leads. Bed is close behind, and looks comfortable.'], [22, 'Announcer', 'At four kilometres an hour, every mistake is visible for a long time.'], [28.5, '~', 'A bicycle bell.'], [33, 'Announcer', 'Wardrobe has opened a door. Is it tactics?'], [37.5, 'Announcer', 'It is a coat.'], [41, '~', 'The crowd. There is one of him.'], [47, 'Announcer', 'Wait. Number eight. Who is number eight?'], [51.5, 'Announcer', 'Number eight was not at the breakfast.'], [56, 'Announcer', 'Number eight is accelerating, if you are patient.'], [63, 'Announcer', 'The line!'], [67, 'Announcer', 'It is the snail! By a neck!'], [71.5, '~', 'The crowd, both hands.']] }],
  }),
  T('under-the-ice', {
    name: 'Under the Ice, a Piano', kind: 'film', by: 'Signe Aldermoor', moods: ['Quiet', 'Strange'], world: 'ice',
    blurb: 'The removal men said the ice would hold.',
    about: 'Noor’s piano goes through the ice on moving day. She has four minutes of air, and an audience she did not expect.',
    font: 'Bodoni Moda', weight: 600, italic: true, c: { bg: '#0b3d53', ink: '#eafaf7', acc: '#ff9166', on: '#250d03', tone: 'dark' },
    poster: ['deep', { y0: 520, y1: 520, px: 0, ps: 1.3, tilt: -.22 }, 3], hero: ['deep', { y0: 380, y1: 540, px: .42, ps: 1.35, diver: 1, dx: .02, dy0: 250, dy1: 330 }], lock: { y: 92, col: '#ffffff', l: [['Under the Ice,', 440], ['a Piano', 400]] },
    voices: { Noor: { f: 232, w: 'triangle' }, Whale: { f: 62, w: 'sine' } }, music: { bpm: 60, root: 48, scale: [0, 2, 4, 7, 9, 11], inst: 'piano', amb: 'deep' },
    parts: [{ dur: 100, shots: [[0, 'above', {}], [12.5, 'above', { piano: 1 }], [24, 'deep', { y0: 60, y1: 460 }], [40, 'deep', { deep: .35, y0: 420, y1: 640, px: .3, ps: .8, diver: 1, dy0: 60, dy1: 470 }], [52, 'deep', { deep: .6, whale: 1, y0: 560, y1: 700, px: .5, ps: .5, diver: 1, dy0: 560, dy1: 700, dx: .1 }], [70, 'floor', {}], [78.5, 'floor', { play: 1 }]],
      lines: [[4.5, '~', 'Wind across a frozen bay.'], [7, 'Noor', 'The removal men said the ice would hold.'], [13, '~', 'It does not.'], [17, 'Noor', 'It was my mother’s.'], [25, '~', 'A low C, all the way down.'], [31, 'Noor', 'I can hear it. It is still in tune.'], [41, 'Noor', 'Four minutes of air. One piano.'], [46, '~', 'Breathing.'], [53, '~', 'Something large, humming along.'], [58, 'Whale', 'You play?'], [61, 'Noor', 'Badly.'], [63.5, 'Whale', 'I have been waiting for someone who plays badly.'], [71, 'Noor', 'Any requests?'], [75, '~', 'Whale song. It means yes.'], [79, '~', 'A waltz, slightly damp.'], [86, 'Noor', 'She always said it needed a bigger room.']] }],
  }),
  T('lift-music', {
    name: 'Lift Music', kind: 'series', by: 'Bruno Tackett', moods: ['Funny', 'Warm'], world: 'lift',
    blurb: 'The lift at number 40 has started to talk. It has views on soup.',
    about: 'Eight floors, thirty tenants who have never met, and one lift with a plan. Four parts, not all of them going up.',
    font: 'Shrikhand', c: { bg: '#4b1f2f', ink: '#ffeccb', acc: '#f0ab3f', on: '#231002', tone: 'dark' },
    poster: ['building', { who: ['Mrs', 'Boy'], from: 1.2, to: 1.2, still: 1 }, 3], hero: ['building', { who: ['Mrs', 'Boy'], from: 1, to: 6, len: 40 }], lock: { y: 26, col: '#ffe3a1', plate: ['#4b1f2f', 0, 172], l: [['Lift Music', 500]] },
    voices: { Lift: { f: 74, w: 'sine' }, Mrs: { f: 236, w: 'sawtooth' }, Boy: { f: 290, w: 'triangle' }, Man: { f: 120, w: 'sawtooth' }, Cello: { f: 196, w: 'triangle' } },
    labels: { Lift: 'The lift', Mrs: 'Mrs Abendrot', Boy: 'Milo', Man: 'Mr Quillon', Cello: 'Ines' }, music: { bpm: 116, root: 53, scale: [0, 2, 4, 6, 7, 9, 11], inst: 'organ', amb: 'hum' },
    parts: [
      { name: 'Going Up', dur: 77, blurb: 'Third floor. Somebody here is making soup.',
        shots: [[0, 'building', { who: ['Mrs', 'Boy'], from: 0, to: 3 }], [18, 'hall', { who: ['Mrs', 'Boy'], floor: 3, wall: '#d9657a', shut: 1, open: .6, close: 13.5 }], [36, 'building', { who: ['Mrs', 'Boy'], from: 3, to: 5, night: 1 }], [52, 'hall', { who: ['Mrs', 'Boy', 'Man'], floor: 5, wall: '#2f8f83' }]],
        lines: [[4.5, '~', 'Bossa nova, slightly out of date.'], [7, 'Lift', 'Good evening. Going up.'], [10.5, 'Mrs', 'It has never spoken before.'], [14, 'Boy', 'It has never had anything to say.'], [19, 'Lift', 'Third floor. Somebody here is making soup.'], [23.5, 'Mrs', 'That is my floor. That is my soup.'], [28, 'Lift', 'It needs salt.'], [31, 'Mrs', 'Close the doors.'], [37, 'Lift', 'Fifth floor: dancing. Sixth: a bath that has gone on too long.'], [43, 'Boy', 'What is on the roof?'], [46, 'Lift', 'Nobody has ever pressed it.'], [53, 'Man', 'Ground floor, please.'], [56, 'Lift', 'No.'], [58.5, 'Man', 'I beg your pardon?'], [61.5, 'Boy', 'We are all going to the roof. Get in.']] },
      { name: 'Stuck, Mostly Happy', dur: 77, blurb: 'Between two and three, with a cello.',
        shots: [[0, 'building', { who: ['Boy', 'Man', 'Cello'], from: 1, to: 2.5 }], [14.5, 'hall', { who: ['Boy', 'Man', 'Cello'], floor: 2.5, jolt: .1, poster: 0 }], [37, 'hall', { who: ['Boy', 'Man', 'Cello'], floor: 2.5, dark: 1, cello: 1 }], [53, 'building', { who: ['Boy', 'Man', 'Cello'], from: 2.5, to: 3.5, night: 1 }]],
        lines: [[4.5, '~', 'A hum. A clunk.'], [7, 'Lift', 'Ah.'], [9.5, 'Man', 'What do you mean, ah?'], [15, 'Lift', 'We are between two and three. I like it here.'], [20, 'Man', 'I have a meeting.'], [23, 'Lift', 'You have the same meeting every day. I have heard you practise.'], [29, 'Boy', 'What is in the case?'], [31.5, 'Cello', 'A cello.'], [34, 'Lift', 'Could it come out?'], [38, '~', 'A cello, tuning.'], [43, '~', 'A cello, very good.'], [49, 'Man', 'I do not have a meeting.'], [55, 'Lift', 'I could go now, if anybody wants.'], [59, '~', 'Nobody says anything.'], [63, 'Lift', 'Between three and four is also nice.']] },
      { name: 'Basement, Please', dur: 75, blurb: 'Mr Quillon left an umbrella down there in the autumn.',
        shots: [[0, 'hall', { who: ['Man'], floor: 6, wall: '#4f7fa6' }], [18.5, 'building', { who: ['Man'], from: 6, to: -1, night: 1 }], [35, 'hall', { who: ['Man'], floor: 0, wall: '#6b5148', shut: 1, open: 2, dark: 1, poster: 0 }], [54, 'building', { who: ['Man'], from: -1, to: 2 }]],
        lines: [[4.5, 'Man', 'Basement, please.'], [7, 'Lift', 'Are you sure?'], [9.5, 'Man', 'I left an umbrella there in the autumn.'], [13.5, 'Lift', 'Things go to the basement to be alone.'], [19, '~', 'Seven floors, reluctantly.'], [23.5, 'Lift', 'I will wait with the doors open.'], [27.5, 'Man', 'You do not have to.'], [30.5, 'Lift', 'I was not asking.'], [37, '~', 'The basement, breathing.'], [41, 'Man', 'There are forty umbrellas here.'], [45, 'Lift', 'You are not the first.'], [49, 'Man', 'May I take a different one?'], [55, 'Lift', 'They were hoping you would.'], [59.5, 'Man', 'Is that rain?'], [62.5, 'Lift', 'Not in here.']] },
      { name: 'The Stairs', dur: 81, blurb: 'Out of order. Or, as the lift puts it, resting.',
        shots: [[0, 'hall', { who: ['Mrs'], shut: 1, floor: 0 }], [16.5, 'stairs', { who: ['Man', 'Boy'] }], [38.5, 'stairs', { who: ['Mrs'] }], [52.5, 'hall', { who: ['Mrs', 'Boy', 'Cello', 'Man'], floor: 7, wall: '#d9657a', shut: 1, open: .4 }], [66, 'building', { who: ['Mrs', 'Boy', 'Man'], from: 7, to: 0, night: 1 }]],
        lines: [[4.5, '~', 'No music at all.'], [7, 'Mrs', 'Out of order?'], [10, 'Lift', 'Resting.'], [13, 'Boy', 'We could take the stairs.'], [17, '~', 'Shoes, several of them.'], [20, 'Man', 'I have lived here nine years. I have never seen the fourth floor.'], [26, 'Boy', 'It is mostly a cat.'], [29.5, 'Man', 'Good evening.'], [32, '~', 'A cat, correcting him.'], [39, 'Mrs', 'Who is playing the cello?'], [43, 'Cello', 'Come in. There is soup.'], [47, 'Mrs', 'Is there salt in it?'], [53, '~', 'Doors. The bossa nova returns.'], [56, 'Lift', 'I see you have all met.'], [60, 'Mrs', 'You did that on purpose.'], [67, 'Lift', 'Going down. No hurry.']] },
    ],
  }),
  T('moth-radio', {
    name: 'Moth Radio', kind: 'film', by: 'Casimir Oakes', moods: ['Funny', 'Strange'], world: 'mothr',
    blurb: 'A night programme, presented from much too close to the lamp.',
    about: 'Cut in two colours. Vesper reads the weather, takes a caller, and promises not to go near the light while on air.',
    font: 'Londrina Solid', weight: 900, upper: true, c: { bg: '#17100e', ink: '#f8e3c4', acc: '#f2542d', on: '#1a0703', tone: 'dark' },
    poster: ['bulb', { n: 1, a: 2.35, dy: -36 }, 0], hero: ['desk', { flicker: 1 }], lock: { y: 748, col: '#f8e3c4', plate: ['#17100e', 726, 900], l: [['MOTH RADIO', 510]] },
    voices: { Vesper: { f: 205, w: 'sawtooth' } }, music: { bpm: 66, root: 43, scale: [0, 3, 5, 6, 7, 10], inst: 'organ', amb: 'static' },
    parts: [{ dur: 90, shots: [[0, 'desk', { flicker: 1 }], [24, 'roofs', {}], [38, 'bulb', { n: 1 }], [56, 'bulb', { n: 6 }], [66, 'desk', { away: 1 }], [74, 'roofs', { wake: 1 }]],
      lines: [[4.5, '~', 'Static. Wings.'], [7, 'Vesper', 'Good evening, night. This is Moth Radio, on the only frequency I can reach.'], [13, 'Vesper', 'The weather: dark. Later, darker, with some light in places.'], [19, 'Vesper', 'You will know the places.'], [25, 'Vesper', 'A caller asks: is it the moon, or is it a lamp?'], [30, 'Vesper', 'Caller, I have asked myself this with my whole face.'], [39, 'Vesper', 'I promised not to go near it during the programme.'], [44, '~', 'Tink.'], [46, 'Vesper', 'That was not me.'], [49.5, '~', 'Tink. Tink.'], [57, 'Vesper', 'Some colleagues have joined us.'], [61, '~', 'Tink, in several sizes.'], [67, 'Vesper', 'Here is some music while I am away from the microphone.'], [74.5, '~', 'All over the city, radios, quietly on.'], [79, 'Vesper', 'Good night, lamps.']] }],
  }),
  T('small-moon', {
    name: 'The Weight of a Small Moon', kind: 'film', by: 'Ambrose Tilling', moods: ['Quiet', 'Warm'], world: 'moon',
    blurb: 'Emil found a moon behind the quarry and took it home.',
    about: 'It does not fit through the door. It keeps the street awake. A film about looking after something that is not yours.',
    font: 'Gloock', c: { bg: '#331b41', ink: '#fdebcf', acc: '#ffe08e', on: '#27122f', tone: 'dark' },
    poster: ['hill', { r: 172, mx: -.3 }, 3], hero: ['hill', { r: 190, mx: .3 }], lock: { y: 44, col: '#ffe7a0', l: [['The Weight of', 380], ['a Small Moon', 500]] },
    voices: { Emil: { f: 128, w: 'triangle' } }, music: { bpm: 63, root: 46, scale: [0, 2, 4, 7, 9], inst: 'piano', amb: 'night' },
    parts: [{ dur: 90, shots: [[0, 'hill', {}], [20, 'door', { push: 1 }], [38, 'roof', {}], [52, 'lake', {}], [68, 'roof', { rise: 1 }]],
      lines: [[4.5, '~', 'One wheel needs oil.'], [7, 'Emil', 'I found it behind the quarry. Nobody had put up a notice.'], [13, 'Emil', 'It is not heavy. It is only all on one side.'], [21, 'Emil', 'I measured the door. I did not measure the moon.'], [26, '~', 'Pushing.'], [30, 'Emil', 'My neighbour says: put it down. My neighbour has never had one.'], [39, 'Emil', 'On the roof it was too bright. The whole street stayed awake.'], [45, 'Emil', 'They read. They mended things. Somebody learned the trumpet.'], [53, 'Emil', 'On the lake it was happy. But the fish could not sleep.'], [59, 'Emil', 'So I asked it.'], [63, '~', 'The moon, thinking about it.'], [69, 'Emil', 'It wanted to go up. It had only needed someone to ask.'], [75, 'Emil', 'I kept the cart.']] }],
  }),
  T('plot-17', {
    name: 'Plot 17', kind: 'film', by: 'Greta Lindhage', moods: ['Funny', 'Warm'], world: 'plot',
    blurb: 'Two neighbours, one marrow, and nobody watering it at night.',
    about: 'The marrow grows exactly on the line between Dora’s plot and Piotr’s. Officially, neither of them cares.',
    font: 'Bagel Fat One', c: { bg: '#ffd2da', ink: '#3a1622', acc: '#24704a', on: '#ffffff', tone: 'light' },
    poster: ['beds', { size: [1.12], eye: 1, sunY: 322 }, 3], hero: ['beds', { size: [.9], dora: 1, piotr: 1, water: 'dora' }], lock: { y: 40, col: '#c23b4e', l: [['Plot 17', 480]] },
    voices: { Dora: { f: 222, w: 'sawtooth' }, Piotr: { f: 118, w: 'sawtooth' } }, music: { bpm: 104, root: 55, scale: [0, 2, 4, 5, 7, 9, 11], inst: 'squeeze', amb: 'birds' },
    parts: [{ dur: 85, shots: [[0, 'beds', { size: [.35], dora: 1, piotr: 1 }], [18, 'beds', { size: [.4, .7], dora: 1, water: 'dora', night: 1 }], [34, 'beds', { size: [.7, 1], piotr: 1, water: 'piotr', night: 1 }], [48, 'beds', { size: [1.15], dora: 1, piotr: 1, eye: 1 }], [60, 'show', { prize: 8 }]],
      lines: [[4.5, 'Dora', 'Yours is small.'], [7.5, 'Piotr', 'It is not mine. It is on the line.'], [11, 'Dora', 'Then it is nobody’s.'], [14, 'Piotr', 'Then nobody will water it.'], [19, '~', 'A watering can, trying to be quiet.'], [23, 'Dora', 'Don’t tell anyone.'], [27, '~', 'The marrow tells no one.'], [35, '~', 'A different watering can.'], [39, 'Piotr', 'I was never here.'], [49, 'Piotr', 'It has grown.'], [52, 'Dora', 'Weather.'], [54.5, 'Piotr', 'Yes. Weather.'], [61, '~', 'A brass band, two thirds of it.'], [64, 'Dora', 'First prize.'], [68, '~', 'Applause, and one dog.'], [71, 'Piotr', 'To nobody!'], [74, 'Dora', 'To nobody. Well done, nobody.']] }],
  }),
  T('postcard', {
    name: 'Postcard from a Volcano', kind: 'film', by: 'Paloma Stubbings', moods: ['Funny', 'Strange'], world: 'volcano',
    blurb: 'A mountain apologises for the noise. In writing.',
    about: 'Nobody has visited since the last time, so the volcano writes to everyone. Delivery is a problem it can solve on its own.',
    font: 'Yellowtail', c: { bg: '#0b646b', ink: '#fff6e2', acc: '#ffb347', on: '#2a1200', tone: 'dark' },
    poster: ['card', { full: 1, face: 1, vx: -.04, bare: 1, dy: 130 }, 3], hero: ['card', { full: 1, face: 1, vx: .34, boat: 0 }], lock: { y: 34, col: '#fff6e2', l: [['Postcard from', 420], ['a Volcano', 460]] },
    voices: { Volcano: { f: 58, w: 'sawtooth' } }, music: { bpm: 112, root: 57, scale: [0, 2, 4, 7, 9], inst: 'pluck', amb: 'sea' },
    parts: [{ dur: 82, shots: [[0, 'card', { greet: 1, boat: 1 }], [14.5, 'back', { text: ['Dear everyone,', 'I am sorry about', 'the noise. It was', 'a sneeze. The ash', 'is also mine.', 'Please keep it.'] }], [34, 'card', { full: 1, face: 1, boat: 1 }], [46, 'back', { text: ['P.S. I have', 'written to all', 'of you. There', 'are quite a few.', 'Your mountain'], addr: ['You', 'and you', 'and you'] }], [62, 'erupt', {}]],
      lines: [[4.5, '~', 'Gulls, a ukulele.'], [9, '~', 'A rumble. Excuse me.'], [15, 'Volcano', 'Dear everyone. I am sorry about the noise.'], [20, 'Volcano', 'It was a sneeze. The ash is also mine. Please keep it.'], [27, 'Volcano', 'Nobody visits since the last time, so I am writing.'], [35, 'Volcano', 'The view is excellent. I am most of it.'], [40, '~', 'A small boat turns around.'], [47, 'Volcano', 'P.S. I have written to all of you. There are quite a few.'], [53, 'Volcano', 'The post office is shut on my side. I will use my own method.'], [63, '~', 'The post.'], [68, 'Volcano', 'Sent!']] }],
  }),
  T('goalkeeper', {
    name: 'Goalkeeper in Fog', kind: 'film', by: 'Fenwick Arroway', moods: ['Funny', 'Quiet'], world: 'goal',
    blurb: 'Quiet half. They must be attacking.',
    about: 'Len has not seen the ball for some time. He takes this as good news.',
    font: 'Graduate', upper: true, c: { bg: '#d3dcd4', ink: '#14231c', acc: '#bb211d', on: '#ffffff', tone: 'light' },
    poster: ['pitch', { fog: .3, bare: 1 }, 3], hero: ['pitch', { fog: .55, pace: 1 }], lock: { y: 46, col: '#c4231f', l: [['GOALKEEPER', 500], ['IN FOG', 500]] },
    voices: { Len: { f: 112, w: 'triangle' } }, music: { bpm: 58, root: 50, scale: [0, 2, 4, 7, 9], inst: 'bell', amb: 'wind' },
    parts: [{ dur: 86, shots: [[0, 'pitch', { fog: .85, pace: 1 }], [18, 'close', { fog: .6 }], [38, 'pitch', { fog: .95, pace: 1 }], [50, 'pitch', { clear: 1, sheep: 1 }], [66, 'pitch', { fog: .04, sheep: 1, shot: 5, dive: 1 }]],
      lines: [[4.5, '~', 'A crowd, or the wind.'], [7, 'Len', 'Quiet half. We must be attacking.'], [11, 'Len', 'That’s good. That’s what you want.'], [19, 'Len', 'I heard a whistle a while ago. I assume we scored.'], [24, 'Len', 'You don’t leave your goal because of weather.'], [29, '~', 'A bell. It is around somebody’s neck.'], [34, 'Len', 'Referee?'], [39, 'Len', 'Must be well into extra time by now.'], [44, 'Len', 'Come on, lads. Say something.'], [51, '~', 'The fog lifts.'], [55, 'Len', 'Ah.'], [58, '~', 'Sheep.'], [61, 'Len', 'How long have you been on?'], [67, 'Len', 'All right. One each.'], [71, '~', 'A penalty, well struck.'], [74, 'Len', 'Good lad.']] }],
  }),
  T('crumb', {
    name: 'Crumb', kind: 'film', by: 'Tove Brandal', moods: ['Funny', 'Warm'], world: 'crumb',
    blurb: 'Seven ants, one piece of toast, and the end of the table.',
    about: 'A heist with no alarms and nobody chasing. The map said table, and the map was right for a while.',
    font: 'Courier Prime', weight: 700, c: { bg: '#fff3e6', ink: '#35110f', acc: '#c02a2a', on: '#ffffff', tone: 'light' },
    poster: ['macro', { crumb: 1 }, 2], hero: ['table', { go: 1, boss: 1, n: 7 }], lock: { y: 806, col: '#fff7ee', l: [['crumb', 150]] },
    voices: { Boss: { f: 172, w: 'sawtooth' }, Six: { f: 300, w: 'triangle' } }, labels: { Boss: 'Foreman', Six: 'Number Six' }, music: { bpm: 126, root: 60, scale: [0, 2, 4, 5, 7, 9, 11], inst: 'pluck', amb: 'hum' },
    parts: [{ dur: 82, shots: [[0, 'table', { go: 1, boss: 1, n: 7 }], [16, 'macro', { crumb: 1, go: 1 }], [30, 'edge', { boss: 1 }], [44, 'edge', { boss: 1, chain: 5, fall: 7 }], [58, 'macro', { who: 2, boss: 1 }]],
      lines: [[4.5, '~', 'Forty-two feet.'], [7, 'Boss', 'Left. Left. Left. Right. Right. Right.'], [12, 'Six', 'Could we not just say walk?'], [17, 'Six', 'It is a very good crumb.'], [20.5, 'Six', 'Toast, I think. With ambition.'], [25, '~', 'Careful steps.'], [31, 'Boss', 'Halt. The table has stopped.'], [35, 'Six', 'Was it always going to do that?'], [39, 'Boss', 'The map said table. The map was right, for a while.'], [45, '~', 'A ladder, made of friends.'], [51, '~', 'A crumb, leaving.'], [59, 'Six', 'It is down there. We are up here.'], [63, 'Boss', 'So we are ahead of schedule. The crumb has arrived.'], [68, 'Six', 'And how do we arrive?'], [71, 'Boss', 'Feet. Follow me.']] }],
  }),
];

export const PARTS = {};
for (const t of TITLES) t.parts.forEach((p, i) => {
  p.n = i + 1; p.title = t; p.id = t.kind === 'film' ? t.id : `${t.id}-${p.n}`; p.credits = p.dur - 7;
  p.lines = p.lines.map(([at, who, text], j) => ({ at, who, text, end: Math.min(p.lines[j + 1]?.[0] ?? p.credits, at + 1.5 + text.length * .062) }));
  PARTS[p.id] = p;
});
export const byId = Object.fromEntries(TITLES.map((t) => [t.id, t]));
export const partName = (p) => (p.title.kind === 'film' ? p.title.name : p.name);
export const nextPart = (p) => p.title.parts[p.n] || null;
export const label = (p, who) => p.title.labels?.[who] || who;
export const runtime = (t) => t.parts.reduce((s, p) => s + p.dur, 0);
export const clock = (s) => { s = Math.max(0, Math.floor(s)); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };
export const lasts = (s) => { s = Math.round(s); const m = Math.floor(s / 60), r = s % 60; return m ? `${m} min${r ? ` ${r} s` : ''}` : `${r} s`; };

// Same answer all day, a different one tomorrow.
export function pickOfDay(d = new Date()) { return TITLES[(Math.floor(new Date(d.getFullYear(), d.getMonth(), d.getDate(), 12) / 864e5) * 5) % TITLES.length]; }

// A set of parts that fits in `mins`. Series parts stay in order and start at the first one not seen.
export function fitWatch(mins, seed = 0, done = () => false) {
  const pool = TITLES.map((t) => t.parts.filter((p) => !done(p.id))).filter((a) => a.length);
  if (!pool.length) pool.push(...TITLES.map((t) => [...t.parts]));
  const r = (i) => { const s = Math.sin(seed * 91.7 + i * 37.3 + 1) * 1e4; return s - Math.floor(s); };
  const order = pool.map((a, i) => [r(i), a]).sort((a, b) => a[0] - b[0]).map((x) => x[1]), out = []; let left = mins * 60;
  for (const a of order) for (const p of a) { if (p.dur > left) break; out.push(p); left -= p.dur; if (r(p.dur + out.length) > .55) break; }
  return out;
}
// Lines people remember: every word must appear in the line.
export function findLines(q) {
  const words = q.toLowerCase().replace(/[’']/g, '').split(/\s+/).filter(Boolean); if (q.trim().length < 3) return [];
  return Object.values(PARTS).flatMap((p) => p.lines.filter((l) => { const s = l.text.toLowerCase().replace(/[’']/g, ''); return words.every((w) => s.includes(w)); }).map((line) => ({ part: p, line })));
}
