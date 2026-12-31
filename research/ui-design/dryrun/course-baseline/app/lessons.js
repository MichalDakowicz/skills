// The course. Text uses `code` and *strong*. Tests run beside the learner's code, so they may only use `t` (see runner.js).
const c = (...lines) => lines.join("\n");

export const LINES = [
  { n: 1, name: "First signs", about: "Text, variables, numbers, choices, loops and functions.", open: true },
  { n: 2, name: "Lists", about: "Keep a whole timetable in one variable. Add stops, remove them, find one." },
  { n: 3, name: "Drawing with dots", about: "Switch single discs on and off. Patterns, pictures and movement." },
  { n: 4, name: "Pages that react", about: "HTML, buttons, forms, and code that waits for a click." },
  { n: 5, name: "Your own project", about: "Plan something small, build it, fix it and show it to someone." },
];

export const LESSONS = [
  {
    title: "First words",
    learned: [["Tell the sign to show a text", 'sign.show("Hello");'], ["Put text in quotes", '"Harbour"'], ["Give several instructions, which run from top to bottom", ""]],
    steps: [
      {
        kind: "read", title: "One line is a program",
        text: ["The black board is a bus sign. It does what your code says, and nothing else. This line tells it to show a word.", "Press *Run*."],
        code: 'sign.show("Hello");',
        after: ["Read it piece by piece. `sign` is the thing you talk to. `.show` is what it should do. The round brackets hold what it needs for that.", "The quotes mark *text*. They do not appear on the sign. The semicolon ends the instruction, like a full stop.", "Now change the word between the quotes and run it again. You cannot break anything here."],
      },
      {
        kind: "write", title: "Send the bus to Harbour",
        text: ["The sign is empty. Write one line that makes it show *Harbour*.", "The grey line starts with `//`. That makes it a note for people. The computer skips it."],
        code: c("// Write your line below", ""),
        checks: [{ say: "The sign shows Harbour", test: (t) => t.shows("Harbour") }],
        hints: ["It has the same shape as the line before: `sign.show( )` with a text inside the brackets.", 'Text needs a quote on both sides: `"Harbour"`. Do not forget the capital H.'],
        solution: 'sign.show("Harbour");',
      },
      {
        kind: "guess", title: "Two lines",
        text: ["Now there are two instructions. What is on the sign when the program has finished?"],
        code: c('sign.show("Market");', 'sign.show("Museum");'),
        options: [
          ["Market", "Market is there first, but only for a moment. Then the second line runs."],
          ["Museum", "The lines run from top to bottom. The sign holds one text at a time, so the second takes the place of the first."],
          ["Market Museum", "The sign does not collect texts. Each `show` clears it first."],
        ],
        answer: 1,
      },
      {
        kind: "write", title: "Put the route in order",
        text: ["The bus drives from *Market* to *Museum* to *Harbour*. The code has two stops in the wrong order, and one is missing.", "Make the sign show all three, in the order of the route."],
        code: c('sign.show("Harbour");', 'sign.show("Market");'),
        checks: [{ say: "The sign shows Market, then Museum, then Harbour", test: (t) => t.shows("Market", "Museum", "Harbour") }],
        hints: ["The line at the top runs first. Which stop should be there?", "You need three lines, one for each stop."],
        solution: c('sign.show("Market");', 'sign.show("Museum");', 'sign.show("Harbour");'),
      },
      {
        kind: "write", title: "Your own sign",
        text: ["No route this time. Show *two different texts* of your own, one after the other. A joke in two parts works well.", "About 30 characters fit on the sign."],
        code: c("// First text, then second text", ""),
        checks: [
          { say: "The sign shows at least two texts", test: (t) => t.signs.length >= 2 || (t.signs.length ? "There is one so far. Add a second line." : "The sign is still empty.") },
          { say: "They are different, and none is empty", test: (t) => t.signs.length > 0 && t.signs.every((s) => s.trim()) && new Set(t.signs).size > 1 },
        ],
        hints: ["Start with one line and run it. Then add the second one under it."],
        solution: c('sign.show("Knock knock");', 'sign.show("Bus is here");'),
      },
    ],
  },
  {
    title: "When it breaks",
    learned: [["Read an error: the line first, then the words", ""], ["Spell names exactly, with their capitals", "sign, not Sign"], ["Check the result even when there is no error", ""]],
    steps: [
      {
        kind: "read", title: "Errors are messages",
        text: ["This program is broken on purpose. Press *Run* and read what comes back."],
        code: 'sign.show("Market);',
        after: ["Everyone who writes code sees errors, on most days. It is the computer saying: I understood up to here, and then I was lost.", "The message names a *line* and what to look for. Below it are the browser's own words. They sound strange at first, and they are the same everywhere, so it helps to get to know them.", "Add the missing quote after `Market` and run it again."],
      },
      {
        kind: "write", title: "Three stops, one mistake",
        text: ["This should show *Market*, *Museum* and *Harbour*. One small thing is missing. Run it, read the message, and mend it."],
        code: c('sign.show("Market");', 'sign.show("Museum";', 'sign.show("Harbour");'),
        checks: [{ say: "The sign shows all three stops", test: (t) => t.shows("Market", "Museum", "Harbour") }],
        hints: ["The number beside the red line is where to look.", "Compare line 2 with line 1, character by character, from the right."],
        solution: c('sign.show("Market");', 'sign.show("Museum");', 'sign.show("Harbour");'),
      },
      {
        kind: "guess", title: "Find it by eye",
        text: ["One of these lines will stop the program. Which one?"],
        code: c('sign.show("Old Mill");', 'Sign.show("Library");', 'sign.show("North Gate");'),
        options: [
          ["Line 1", "Line 1 is fine. A space inside the quotes is part of the text."],
          ["Line 2", "It says `Sign` with a capital S. For JavaScript that is a different word, and nothing has that name. Line 1 still worked: the program runs until the line it cannot do."],
          ["Line 3", "Line 3 is fine, but it never gets its turn. The program stops before it."],
        ],
        answer: 1,
      },
      {
        kind: "write", title: "No error, still wrong",
        text: ["The bus goes to *Library* and then to *Harbour*. This code runs without any error, and the sign is wrong anyway.", "The computer cannot know what you meant. Look at the sign and compare."],
        code: c('sign.show("Harbour");', 'sign.show("Libary");'),
        checks: [{ say: "The sign shows Library, then Harbour", test: (t) => t.shows("Library", "Harbour") }],
        hints: ["There are two things to mend: the order, and one spelling.", "Library has an r after the b."],
        solution: c('sign.show("Library");', 'sign.show("Harbour");'),
      },
      {
        kind: "write", title: "Three mistakes",
        text: ["Every line has its own mistake. You will only hear about *one at a time*. Mend it, run again, read the next one."],
        code: c("sign.show(Market);", 'sign.shw("Museum");', 'sign.show("Harbour);'),
        checks: [{ say: "The sign shows Market, Museum, Harbour", test: (t) => t.shows("Market", "Museum", "Harbour") }],
        hints: ["Quotes are always in pairs. Count them on every line.", "Is `shw` a word the sign knows?"],
        solution: c('sign.show("Market");', 'sign.show("Museum");', 'sign.show("Harbour");'),
      },
    ],
  },
  {
    title: "Remember a value",
    learned: [["Make a variable", 'let stop = "Market";'], ["Use its name without quotes", "sign.show(stop);"], ["Give it a new value, without let", 'stop = "Museum";'], ["Use const for what never changes", 'const town = "Eastport";']],
    steps: [
      {
        kind: "read", title: "A name for a value",
        text: ["A *variable* is a name that stands for a value. The first line makes one. The second line uses it."],
        code: c('let stop = "Market";', "sign.show(stop);"),
        after: ["`let` makes a new variable. Then comes the name you choose, then `=`, then the value.", "In the second line `stop` has no quotes, because you mean the variable and not the word.", "Change `Market` to another stop. You only have to change it in one place."],
      },
      {
        kind: "guess", title: "With quotes",
        text: ["Look closely at the second line. What does the sign show?"],
        code: c('let stop = "Museum";', 'sign.show("stop");'),
        options: [
          ["Museum", "It would, without the quotes. With quotes, it is just a text."],
          ["stop", "In quotes it is a text with four letters. The variable is there too, but nobody asks for it."],
          ["An error", "Every word here is allowed, so there is no error. It just may not be what you meant."],
        ],
        answer: 1,
      },
      {
        kind: "write", title: "Make your own",
        text: ["Make a variable called `destination` with the text *Airport*. Then show it on the sign, using its name."],
        code: "",
        checks: [
          { say: "destination holds the text Airport", test: (t) => { const v = t.value("destination"); return v === undefined ? "There is no variable with that name yet." : v === "Airport" || `It holds "${v}".`; } },
          { say: "The sign shows Airport", test: (t) => t.shows("Airport") },
          { say: "Another destination would work too", test: (t) => t.withValues({ destination: "Zoo" }, "Zoo") },
        ],
        hints: ["Two lines: the first starts with `let`, the second with `sign.show`.", "Inside the brackets of `sign.show`, write `destination` without quotes."],
        solution: c('let destination = "Airport";', "sign.show(destination);"),
      },
      {
        kind: "read", title: "Changing it",
        text: ["A variable can get a new value. The old one is then gone."],
        code: c('const town = "Eastport";', 'let stop = "Market";', "sign.show(stop);", 'stop = "Museum";', "sign.show(stop);", "sign.show(town);"),
        after: ["Line 4 has no `let`. The variable exists already, so you only use its name.", "`const` also makes a variable, but one that keeps its value for good. Use it when something should not change.", 'Try it: add `town = "Westport";` as the last line, run it, and read the message.'],
      },
      {
        kind: "guess", title: "Two variables",
        text: ["Go through it line by line. Say to yourself what each variable holds. What is on the sign at the end?"],
        code: c('let first = "Market";', "let second = first;", 'first = "Harbour";', "sign.show(second);"),
        options: [
          ["Market", "Line 2 copies the value that `first` has *at that moment*. Later changes to `first` do not reach `second`."],
          ["Harbour", "`first` is Harbour now, but the sign shows `second`. It got its value in line 2 and has kept it."],
          ["first", "`first` has no quotes in line 2, so its value is copied, not its name."],
        ],
        answer: 0,
      },
      {
        kind: "write", title: "Next stop",
        text: ["The sign shows *Library*. The bus drives on. Change `next` to *Old Mill* and show it again.", "Leave the first two lines as they are."],
        code: c('let next = "Library";', "sign.show(next);", "", "// The bus drives on", ""),
        checks: [
          { say: "The sign shows Library, then Old Mill", test: (t) => t.shows("Library", "Old Mill") },
          { say: "next holds Old Mill at the end", test: (t) => t.value("next") === "Old Mill" || `It holds "${t.value("next")}".` },
        ],
        hints: ["To change a variable, write its name, `=` and the new value. No `let`.", "Then you need `sign.show(next);` once more. The sign does not update by itself."],
        solution: c('let next = "Library";', "sign.show(next);", "", "// The bus drives on", 'next = "Old Mill";', "sign.show(next);"),
      },
    ],
  },
  {
    title: "Numbers",
    learned: [["Calculate with + - * and /", "adults * price"], ["Change a number starting from its old value", "seats = seats - 1;"], ["Look inside with console.log", "console.log(seats);"]],
    steps: [
      {
        kind: "read", title: "No quotes around numbers",
        text: ["Numbers stand without quotes. Then the computer can calculate with them."],
        code: c("let adults = 2;", "let price = 3;", "sign.show(adults * price);"),
        after: ["`+` adds and `-` takes away. `*` multiplies and `/` divides.", "`*` and `/` go before `+` and `-`, as in maths. Round brackets change the order: `(2 + 3) * 4` is 20.", "Decimals use a point: `2.5`, not `2,5`.", "Change the numbers and see what comes out."],
      },
      {
        kind: "guess", title: "Numbers in quotes",
        text: ["Mind the quotes. What does the sign show?"],
        code: 'sign.show("2" + "3");',
        options: [
          ["5", "It would be 5 without the quotes. In quotes, `2` is a character, like a letter."],
          ["23", "These are two texts. With texts, `+` puts one behind the other."],
          ["An error", "`+` works with texts too. It just does something else with them."],
        ],
        answer: 1,
      },
      {
        kind: "write", title: "What does the trip cost?",
        text: ["A ticket costs `price`. Someone buys `tickets` of them. Make a variable `total` with the full price and show it.", "Let the computer do the sum, so it also works for other numbers."],
        code: c("const price = 4;", "let tickets = 3;", ""),
        checks: [
          { say: "The sign shows 12", test: (t) => t.shows(12) },
          { say: "total holds the number 12", test: (t) => { const v = t.value("total"); return v === undefined ? "There is no variable with that name yet." : v === 12 || `It holds ${JSON.stringify(v)}.`; } },
          { say: "It also works for 5 tickets", test: (t) => t.withValues({ tickets: 5 }, 20) },
        ],
        hints: ["Which sign of `+ - * /` fits three times the price?", "`let total = price * ...;` and then show `total`."],
        solution: c("const price = 4;", "let tickets = 3;", "let total = price * tickets;", "sign.show(total);"),
      },
      {
        kind: "read", title: "Count down the seats",
        text: ["Here one person gets on. Look at line 2."],
        code: c("let seats = 40;", "seats = seats - 1;", 'console.log("free seats", seats);', "sign.show(seats);"),
        after: ["In maths, line 2 would be nonsense. In code `=` does not mean *is equal to*. It means: work out the right side, then keep the result on the left. So 40 - 1 becomes the new value.", "`console.log` writes to your notes under the code. Passengers do not see it. Use it to look at a value while you search for a mistake.", "`console.log` exists wherever JavaScript runs. `sign` exists only in this course."],
      },
      {
        kind: "guess", title: "Did it change?",
        text: ["What does the sign show?"],
        code: c("let seats = 40;", "seats - 5;", "sign.show(seats);"),
        options: [
          ["40", "Line 2 works out 35, and then nobody keeps it. Only `=` gives a variable a new value: `seats = seats - 5;`"],
          ["35", "Line 2 does work out 35, but the result is not kept anywhere. There is no `=`."],
          ["An error", "A sum that nobody uses is allowed. That makes this mistake hard to spot."],
        ],
        answer: 0,
      },
      {
        kind: "write", title: "People get on and off",
        text: ["The bus has `free` seats. At the first stop *12 people get on*. Show how many seats are free now.", "At the next stop *5 people get off*. Show the number again."],
        code: c("let free = 40;", "", "// 12 get on", "", "// 5 get off", ""),
        checks: [
          { say: "The sign shows 28, then 33", test: (t) => t.shows(28, 33) },
          { say: "It also works for a bus with 50 seats", test: (t) => t.withValues({ free: 50 }, 38, 43) },
        ],
        hints: ["When people get on, there are fewer free seats: `free = free - 12;`", "Show `free` after each change. That makes two `sign.show` lines."],
        solution: c("let free = 40;", "", "// 12 get on", "free = free - 12;", "sign.show(free);", "", "// 5 get off", "free = free + 5;", "sign.show(free);"),
      },
    ],
  },
  {
    title: "Mix text and values",
    learned: [["Join a text and a value with +", '"Stop " + number'], ["Put values into a text with backticks", "`Stop ${number}`"], ["Calculate inside the gap", "`${minutes + 5} min`"]],
    steps: [
      {
        kind: "read", title: "Two ways to join",
        text: ["Signs often mix fixed words with values that change. There are two ways to write that."],
        code: c("let line = 1;", 'let stop = "Harbour";', 'sign.show("Line " + line);', "sign.show(`${line} to ${stop}`);"),
        after: ["Line 3 joins with `+`. The space after `Line` belongs to the text. Without it, the sign would show Line1.", "Line 4 uses *backticks* instead of quotes. Inside them, `${ }` is a gap, and the value goes into it. This is easier to read when there are several values.", "The backtick is often the key left of the 1. On a phone, use the row of keys under the code."],
      },
      {
        kind: "guess", title: "Which quotes?",
        text: ["What does the sign show?"],
        code: c("let number = 4;", 'sign.show("Stop ${number}");'),
        options: [
          ["Stop 4", "It would, with backticks. These are ordinary quotes, and they have no gaps."],
          ["Stop ${number}", "Ordinary quotes show everything exactly as it is written. Gaps only work between backticks."],
          ["An error", "For the computer this is a normal text with some odd characters in it."],
        ],
        answer: 1,
      },
      {
        kind: "write", title: "How long to the museum?",
        text: ["Use the two variables to show *Museum 6 min*. Do it either way, with `+` or with backticks."],
        code: c('let stop = "Museum";', "let minutes = 6;", ""),
        checks: [
          { say: "The sign shows Museum 6 min", test: (t) => t.shows("Museum 6 min") },
          { say: "It also works for Library in 11 minutes", test: (t) => t.withValues({ stop: "Library", minutes: 11 }, "Library 11 min") },
        ],
        hints: ["With backticks you need two gaps: one for `stop` and one for `minutes`.", "Spaces and the word `min` go between and after the gaps, as normal text."],
        solution: c('let stop = "Museum";', "let minutes = 6;", "sign.show(`${stop} ${minutes} min`);"),
      },
      {
        kind: "write", title: "Something is stuck together",
        text: ["The sign should show *Gate 2*. Run it, look closely, and mend it."],
        code: c("let gate = 2;", 'sign.show("Gate" + gate);'),
        checks: [
          { say: "The sign shows Gate 2", test: (t) => t.shows("Gate 2") },
          { say: "It also works for gate 7", test: (t) => t.withValues({ gate: 7 }, "Gate 7") },
        ],
        hints: ["The computer adds no space by itself. Where could you put one?"],
        solution: c("let gate = 2;", 'sign.show("Gate " + gate);'),
      },
      {
        kind: "write", title: "The bus is late",
        text: ["The bus should come in `minutes`, but it has a `delay`. Show the real waiting time like this: *Late: 11 min*."],
        code: c("let minutes = 6;", "let delay = 5;", ""),
        checks: [
          { say: "The sign shows Late: 11 min", test: (t) => t.shows("Late: 11 min") },
          { say: "It also works for 2 minutes and a delay of 20", test: (t) => t.withValues({ minutes: 2, delay: 20 }, "Late: 22 min") },
        ],
        hints: ["If you see 65, the numbers were joined like texts. The sum has to happen first.", "Inside a gap you can calculate: `${minutes + delay}`. With `+`, put the sum in round brackets."],
        solution: c("let minutes = 6;", "let delay = 5;", "sign.show(`Late: ${minutes + delay} min`);"),
      },
    ],
  },
  {
    title: "Choose",
    learned: [["Do something only when a rule is true", "if (seats > 0) { ... }"], ["Say what happens otherwise", "else { ... }"], ["Compare two values", "=== !== < > <= >="], ["Check several rules in a row", "else if (hour < 18) { ... }"]],
    steps: [
      {
        kind: "read", title: "If this, else that",
        text: ["So far every line ran. With `if`, the program chooses."],
        code: c("let minutes = 0;", "", "if (minutes === 0) {", '  sign.show("Bus is here");', "} else {", '  sign.show("Please wait");', "}"),
        after: ["The rule is in the round brackets. If it is true, the first block runs. If not, the block after `else` runs. A *block* is everything between `{` and `}`.", "`===` asks if two values are equal. One `=` stores a value, so do not use it here.", "You can also ask `<` less than, `>` more than, `<=` at most, `>=` at least and `!==` not equal.", "Set `minutes` to 4 and run it again."],
      },
      {
        kind: "guess", title: "One seat left?",
        text: ["What does the sign show?"],
        code: c("let seats = 0;", "", "if (seats > 0) {", '  sign.show("Get on");', "} else {", '  sign.show("Bus is full");', "}"),
        options: [
          ["Get on", "For that, `seats` must be more than 0. It is exactly 0, so the rule is not true."],
          ["Bus is full", "0 is not more than 0. The rule is false, so the `else` block runs."],
          ["Both, one after the other", "Only one of the two blocks runs, never both."],
        ],
        answer: 1,
      },
      {
        kind: "write", title: "Hurry or relax",
        text: ["If there are *less than 5* `minutes` left, show *Hurry*. Otherwise show *Relax*."],
        code: c("let minutes = 3;", ""),
        checks: [
          { say: "With 3 minutes it shows Hurry", test: (t) => t.withValues({ minutes: 3 }, "Hurry") },
          { say: "With 10 minutes it shows Relax", test: (t) => t.withValues({ minutes: 10 }, "Relax") },
          { say: "With exactly 5 minutes it shows Relax", test: (t) => t.withValues({ minutes: 5 }, "Relax") },
        ],
        hints: ["Begin with `if (minutes < 5) {` and close the block with `}`.", "After the first block comes `else { ... }` with the other text."],
        solution: c("let minutes = 3;", "", "if (minutes < 5) {", '  sign.show("Hurry");', "} else {", '  sign.show("Relax");', "}"),
      },
      {
        kind: "read", title: "More than two ways",
        text: ["Put `else if` in between to check another rule."],
        code: c("let hour = 14;", "", "if (hour < 6) {", '  sign.show("Night bus");', "} else if (hour < 18) {", '  sign.show("Day bus");', "} else {", '  sign.show("Evening bus");', "}"),
        after: ["The rules are checked from top to bottom. The *first* one that is true wins, and the rest is skipped.", "That is why the second rule does not have to say *6 or later*. Whoever gets there is past 6 already.", "Try 3, 6 and 20."],
      },
      {
        kind: "write", title: "What does a ticket cost?",
        text: ["Children *under 6* ride free: show *Free*. *From 6 to 17* it is *Half fare*. *From 18* it is *Full fare*."],
        code: c("let age = 14;", ""),
        checks: [
          { say: "Age 5 shows Free", test: (t) => t.withValues({ age: 5 }, "Free") },
          { say: "Ages 6 and 17 show Half fare", test: (t) => { const a = t.withValues({ age: 6 }, "Half fare"); return a === true ? t.withValues({ age: 17 }, "Half fare") : a; } },
          { say: "Ages 18 and 60 show Full fare", test: (t) => { const a = t.withValues({ age: 18 }, "Full fare"); return a === true ? t.withValues({ age: 60 }, "Full fare") : a; } },
        ],
        hints: ["Three ways: `if`, then `else if`, then `else`.", "Start with the youngest: `age < 6`. The next rule can then be `age < 18`."],
        solution: c("let age = 14;", "", "if (age < 6) {", '  sign.show("Free");', "} else if (age < 18) {", '  sign.show("Half fare");', "} else {", '  sign.show("Full fare");', "}"),
      },
    ],
  },
  {
    title: "Again and again",
    learned: [["Repeat lines with a loop", "for (let n = 1; n <= 3; n++) { ... }"], ["Count up or down", "n++ and n--"], ["Recognise a loop that never ends", ""]],
    steps: [
      {
        kind: "read", title: "Let it repeat",
        text: ["Three stops, but only one line with `sign.show`. A *loop* runs its block several times."],
        code: c("for (let n = 1; n <= 3; n++) {", "  sign.show(`Stop ${n}`);", "}"),
        after: ["The round brackets hold three parts, with semicolons between them.", "`let n = 1` is the start. `n <= 3` is the rule: go on as long as it is true. `n++` happens after each round and makes `n` one bigger. It is short for `n = n + 1`.", "Let it go to stop 8. How many characters do you have to change?"],
      },
      {
        kind: "guess", title: "Where does it end?",
        text: ["Look at the rule. What is the *last* thing on the sign?"],
        code: c("for (let n = 1; n < 3; n++) {", "  sign.show(n);", "}"),
        options: [
          ["2", "When `n` is 3, the rule `n < 3` is no longer true, so there is no round for 3."],
          ["3", "It would be 3 with `<=`. But `<` means less than, and 3 is not less than 3."],
          ["1", "1 comes first. Then `n` becomes 2, and 2 is still less than 3, so there is one more round."],
        ],
        answer: 0,
      },
      {
        kind: "write", title: "Five stops",
        text: ["Write a loop that shows *Stop 1* to *Stop 5*, one after the other."],
        code: "",
        checks: [
          { say: "The sign shows Stop 1 to Stop 5", test: (t) => t.shows("Stop 1", "Stop 2", "Stop 3", "Stop 4", "Stop 5") },
          { say: "A loop does the work", test: (t) => /\b(for|while)\s*\(/.test(t.code) || "I see no loop. Start with for." },
        ],
        hints: ["Start with `for (let n = 1; n <= 5; n++) {`", "In the block, join the text and the number: `Stop ${n}` between backticks."],
        solution: c("for (let n = 1; n <= 5; n++) {", "  sign.show(`Stop ${n}`);", "}"),
      },
      {
        kind: "read", title: "The loop that never ends",
        text: ["This rule is always true, because `n` only gets bigger. Run it. It is safe: here every program is stopped after two seconds."],
        code: c("for (let n = 1; n > 0; n++) {", "  sign.show(n);", "}"),
        after: ["This happens to everyone who writes loops. Outside this course, a page like that can freeze until you close it.", "If a loop does not end, ask two things. What makes the rule false? And does each round bring it closer?", "Change the rule so that the loop stops after 3."],
      },
      {
        kind: "write", title: "Countdown",
        text: ["Before it leaves, the bus counts down: *5, 4, 3, 2, 1*, and then *Go*. Use a loop for the numbers."],
        code: "",
        checks: [
          { say: "The sign shows 5, 4, 3, 2, 1 and then Go", test: (t) => t.shows(5, 4, 3, 2, 1, "Go") },
          { say: "A loop does the counting", test: (t) => /\b(for|while)\s*\(/.test(t.code) || "I see no loop. Start with for." },
        ],
        hints: ["Start at 5 and make `n` smaller each time with `n--`. The rule is then `n >= 1`.", "Go is shown once, so its line stands *after* the closing `}`."],
        solution: c("for (let n = 5; n >= 1; n--) {", "  sign.show(n);", "}", 'sign.show("Go");'),
      },
    ],
  },
  {
    title: "Your own commands",
    learned: [["Make a function", "function greet(name) { ... }"], ["Call it", 'greet("Market");'], ["Give a result back", "return total;"], ["Build one program from everything on this line", ""]],
    steps: [
      {
        kind: "read", title: "Teach it a new word",
        text: ["A *function* is a command you make yourself. You write it once and use it as often as you like."],
        code: c("function announce(stop) {", '  sign.show("Next: " + stop);', "}", "", 'announce("Market");', 'announce("Museum");'),
        after: ["Lines 1 to 3 only explain what `announce` means. Nothing happens yet. Lines 5 and 6 *call* it, and then it runs.", "`stop` in the round brackets stands for whatever you put in when you call it. First it is Market, then Museum.", "Call it a third time with a stop of your own."],
      },
      {
        kind: "guess", title: "Is anything happening?",
        text: ["This is the whole program. What does the sign show?"],
        code: c("function greet() {", '  sign.show("Hello");', "}"),
        options: [
          ["Hello", "The function knows what to do, but nobody tells it to start. For that, `greet();` is missing."],
          ["Nothing", "Making a function does not run it. It waits until somebody calls it with `greet();`"],
          ["An error", "It is all correct. You may make a function and never use it."],
        ],
        answer: 1,
      },
      {
        kind: "write", title: "Now at",
        text: ["Write a function `arrive` that takes a `stop` and shows, for example, *Now at Market*.", "Then call it for *Market* and for *Harbour*."],
        code: "",
        checks: [
          { say: "There is a function called arrive", test: (t) => typeof t.value("arrive") === "function" || "I cannot find it yet." },
          { say: "The sign shows Now at Market, then Now at Harbour", test: (t) => t.shows("Now at Market", "Now at Harbour") },
          { say: "It works for any stop", test: (t) => { const f = t.value("arrive"); if (typeof f !== "function") return false; const n = t.signs.length; f("Zoo"); return t.signs[n] === "Now at Zoo" || `arrive("Zoo") shows "${t.signs[n] ?? "nothing"}".`; } },
        ],
        hints: ["The first line is `function arrive(stop) {`. Do not forget the `}` at the end.", 'After the function come two calls. The first is `arrive("Market");`'],
        solution: c("function arrive(stop) {", '  sign.show("Now at " + stop);', "}", "", 'arrive("Market");', 'arrive("Harbour");'),
      },
      {
        kind: "read", title: "Give something back",
        text: ["This function shows nothing. It works something out and hands back the result."],
        code: c("function fare(tickets) {", "  return tickets * 4;", "}", "", "let total = fare(3);", 'sign.show("Total: " + total);'),
        after: ["`return` ends the function and puts its value where the call was. So `fare(3)` becomes 12.", "`sign.show` is for the passengers. `return` is for the rest of your program, which can go on working with the value.", "Functions that return something are easier to use again. Add a line that shows `fare(3) + fare(1)`."],
      },
      {
        kind: "write", title: "Due or not",
        text: ["Write a function `wait` that takes `minutes` and *returns* a text. For 0 it is *Due*. For everything else it is, for example, *6 min*.", "The last line is there already and shows what comes back."],
        code: c("// Write wait here", "", "", "sign.show(wait(6));"),
        checks: [
          { say: "wait(0) returns Due", test: (t) => t.returns("wait", [0], "Due") },
          { say: "wait(6) returns 6 min", test: (t) => t.returns("wait", [6], "6 min") },
          { say: "wait(1) returns 1 min", test: (t) => t.returns("wait", [1], "1 min") },
        ],
        hints: ["Inside the function you need an `if` with the rule `minutes === 0`.", 'In the first block write `return "Due";`. After the `if`, write a `return` for all other numbers.'],
        solution: c("function wait(minutes) {", "  if (minutes === 0) {", '    return "Due";', "  }", "  return `${minutes} min`;", "}", "", "sign.show(wait(6));"),
      },
      {
        kind: "write", title: "The whole line",
        text: ["Now everything together. This line has four stops. The sign should show *Stop 1*, *Stop 2*, *Stop 3*, and at the fourth *Last stop*.", "Write a function `label` that takes a number and *returns* the right text. Then use a loop that goes through all the stops and shows each label."],
        code: c("const stops = 4;", "", "// The function", "", "", "// The loop", ""),
        checks: [
          { say: "label(2) returns Stop 2", test: (t) => t.returns("label", [2], "Stop 2") },
          { say: "label(4) returns Last stop", test: (t) => t.returns("label", [4], "Last stop") },
          { say: "The sign shows all four, in order", test: (t) => t.shows("Stop 1", "Stop 2", "Stop 3", "Last stop") },
          { say: "It also works for a line with 2 stops", test: (t) => t.withValues({ stops: 2 }, "Stop 1", "Last stop") },
        ],
        hints: ["Begin with the function and leave the loop for later. In it, ask `if (n === stops)`.", "The loop counts from 1 to `stops`: `for (let n = 1; n <= stops; n++)`", "In the loop, show what the function returns: `sign.show(label(n));`"],
        solution: c("const stops = 4;", "", "// The function", "function label(n) {", "  if (n === stops) {", '    return "Last stop";', "  }", "  return `Stop ${n}`;", "}", "", "// The loop", "for (let n = 1; n <= stops; n++) {", "  sign.show(label(n));", "}"),
      },
    ],
  },
];
