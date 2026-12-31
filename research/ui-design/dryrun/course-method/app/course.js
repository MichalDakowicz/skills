// The course. Step ids are what gets saved, so never change or reuse one; order and wording are free.
// k: read (try it), guess (predict, then run), write (goals are checked).
// goals: out = exact printed lines; ask/is = an expression and its value; uses = the code must contain;
//        set = run again with another starting value, so an answer typed in by hand does not pass.
const c = String.raw;

export const UNITS = [
  { id: 'u1', t: 'Making the computer do things', lessons: [
    { id: 'say', m: 'quote', t: 'Say something', g: 'Print text and numbers, and read code from top to bottom.', steps: [
      { id: 'say-hello', k: 'read', h: 'A program is a list of instructions',
        t: `<p>The computer reads code from the top, one line at a time, and does exactly what each line says.</p><p><code>console.log(...)</code> means “print this”. Whatever you put between the brackets appears under the code.</p><p>Run it. Then change the words between the quotes and run it again.</p>`,
        code: c`console.log("Hello.");
console.log("I am a program.");`, after: 'The words between the quotes are yours. Everything around them is the instruction.' },
      { id: 'say-order', k: 'guess', h: 'Which line comes last?',
        t: `<p>Before you run code, guess what it will do. Guessing is how people learn to read it, and a wrong guess teaches as much as a right one.</p>`,
        code: c`console.log("one");
console.log("three");
console.log("two");`, q: 'What is the last thing printed?', opts: ['two', 'three', 'It sorts them first, so three'], a: 0,
        after: 'The computer does not know that these words are numbers. It prints them in the order you wrote them.' },
      { id: 'say-two', k: 'write', h: 'Print two lines', t: `<p>Keep the first line. Add a second one that prints:</p><pre>I am learning JavaScript</pre>`,
        code: c`console.log("Hello");
`, goals: [{ say: 'It prints Hello, then I am learning JavaScript', out: ['Hello', 'I am learning JavaScript'] }],
        hints: ['A second line looks just like the first one. Only the words between the quotes are different.', 'Start with <code>console.log(</code>, then a quote, the text, a quote, and <code>);</code>'],
        sol: c`console.log("Hello");
console.log("I am learning JavaScript");`, after: 'One instruction per line. The semicolon at the end marks where it stops.' },
      { id: 'say-quote', k: 'write', h: 'Something is going to land', t: `<p>This line is broken on purpose. Run it and look at what lands on it.</p><p>When code breaks, the computer tells you where it got lost. Each kind of mistake has its own moth here, so you can learn to know them by sight. Fix the line and it leaves.</p>`,
        code: c`console.log("It is getting dark);`, goals: [{ say: 'It prints It is getting dark', out: ['It is getting dark'] }],
        hints: ['Text needs a quote at both ends. Count them.', 'The missing quote goes right after the word <code>dark</code>, before the round bracket.'],
        sol: c`console.log("It is getting dark");`, after: 'People who have written code for thirty years still meet this one every week.' },
      { id: 'say-sum', k: 'write', h: 'Text or number', t: `<p>In quotes, <code>"12 * 7"</code> is only text and gets printed as it is. Without quotes, <code>12 * 7</code> is a sum, and the computer works it out. The star means “times”.</p><p>Change the line so that it prints the answer. Let the computer do the sum.</p>`,
        code: c`console.log("12 * 7");`, goals: [{ say: 'It prints 84', out: ['84'] }, { say: 'The computer does the sum', uses: /12\s*\*\s*7|7\s*\*\s*12/ }],
        hints: ['What makes it text is the pair of quotes.'], sol: c`console.log(12 * 7);`, after: 'You also have + for plus, - for minus and / for divided by.' },
    ], can: 'You can print text and numbers, and you have fixed your first broken line.', when: 'Printing is also how you look inside a program later on, when it does something odd.' },

    { id: 'names', m: 'name', t: 'Give it a name', g: 'Keep a value under a name and use it again.', steps: [
      { id: 'names-let', k: 'read', h: 'A name for a value', t: `<p><code>let score = 10;</code> makes a name, <code>score</code>, and stores 10 under it. From then on, <code>score</code> stands for whatever is stored.</p><p>On line 3 it gets a new value. There is no <code>let</code> this time, because the name exists already.</p><p>In code, <code>=</code> does not mean “is equal to”. It means “store this here”.</p>`,
        code: c`let score = 10;
console.log(score);
score = 15;
console.log(score);`, after: 'No quotes around score: you want what is stored, not the word.' },
      { id: 'names-copy', k: 'guess', h: 'What does b hold?', t: `<p>Follow it with your finger, one line at a time. What is stored in each name after each line?</p>`,
        code: c`let a = 5;
let b = a;
a = 9;
console.log(b);`, q: 'What gets printed?', opts: ['5', '9', 'a'], a: 0, after: 'Line 2 stored the value that <code>a</code> had at that moment, which was 5. Changing <code>a</code> later does not reach back.' },
      { id: 'names-battery', k: 'write', h: 'Use the old value to make the new one', t: `<p>The right side of <code>=</code> is worked out first, and then stored. So a name can appear on both sides.</p><p>Between the two lines, take 15 away from <code>battery</code>. Use the old value, do not type the answer.</p>`,
        code: c`let battery = 80;

console.log(battery);`, goals: [{ say: 'It prints 65', out: ['65'] }, { say: 'It also works when battery starts at 50', set: { battery: '50' }, out: ['35'] }],
        hints: ['The new value is <code>battery - 15</code>. Where should it be stored?', 'The pattern is <code>name = name - something;</code>'], sol: c`let battery = 80;
battery = battery - 15;
console.log(battery);`, after: 'You will also see <code>battery -= 15</code>. It means the same.' },
      { id: 'names-typo', k: 'write', h: 'A stranger', t: `<p>This one fools everybody. Run it and see who lands, then fix the code.</p>`,
        code: c`const playerName = "Sam";
console.log("Next up:");
console.log(playername);`, goals: [{ say: 'It prints Next up: and then Sam', out: ['Next up:', 'Sam'] }],
        hints: ['Compare the name on line 1 with the name on line 3, letter by letter.', 'Capital letters count. <code>N</code> and <code>n</code> are different letters to a computer.'], sol: c`const playerName = "Sam";
console.log("Next up:");
console.log(playerName);`, after: 'Line 2 was printed before it stopped. The computer does not check the whole program first, it finds out when it gets there.' },
      { id: 'names-area', k: 'write', h: 'Two names that never change', t: `<p>If a value should stay the same, make the name with <code>const</code>. Then nobody can change it by accident.</p><p>Make <code>width</code> with the value 6 and <code>height</code> with the value 4. Then print the area, using both names.</p>`,
        code: c`// width and height go here

`, goals: [{ say: 'width holds 6', ask: 'width', is: 6 }, { say: 'height holds 4', ask: 'height', is: 4 }, { say: 'It prints 24', out: ['24'] }, { say: 'The sum uses both names', uses: /width\s*\*\s*height|height\s*\*\s*width/ }],
        hints: ['The first line is <code>const width = 6;</code>', 'Area is width times height, and times is <code>*</code>.'], sol: c`const width = 6;
const height = 4;
console.log(width * height);`, after: 'A line that starts with <code>//</code> is a note for people. The computer skips it.' },
    ], can: 'You can store values, change them, and tell let from const.', when: 'Use a name when a value appears twice, or when a bare number would leave a reader asking what it is.' },

    { id: 'text', m: 'mixed', t: 'Text meets numbers', g: 'Build sentences from values, and know when 5 is not a number.', steps: [
      { id: 'text-join', k: 'read', h: 'Two ways to build a sentence', t: `<p>Between texts, <code>+</code> glues them together.</p><p>The second way uses backticks <code>\`</code> instead of quotes. Inside them, <code>\${...}</code> is a gap that gets filled with a value. It is easier to read when there are several gaps.</p><p>The backtick is often left of the 1 key. On this page, small screens have a button for it.</p>`,
        code: c`const songs = 12;
console.log("You have " + songs + " songs.");
console.log(${'`You have ${songs} songs.`'});`, after: 'Both lines print the same. Look at where the spaces are in the first one.' },
      { id: 'text-55', k: 'guess', h: 'Five and five', t: `<p>One of these is a number and the other is text that looks like a number.</p>`,
        code: c`console.log("5" + 5);`, q: 'What gets printed?', opts: ['10', '55', 'Nothing, it breaks'], a: 1, after: 'One side is text, so <code>+</code> glues instead of adding. No error, no warning. Remember this one.' },
      { id: 'text-tickets', k: 'write', h: 'Fill the gaps', t: `<p>Print this sentence, with both numbers coming from the code and not typed in by you:</p><pre>4 tickets cost 12 euros.</pre>`,
        code: c`const price = 3;
const amount = 4;
`, goals: [{ say: 'It prints 4 tickets cost 12 euros.', out: ['4 tickets cost 12 euros.'] }, { say: 'With amount 10 it says 10 tickets cost 30 euros.', set: { amount: '10' }, out: ['10 tickets cost 30 euros.'] }],
        hints: ['Start with backticks: <code>console.log(`...`);</code>', 'A gap can hold a sum: <code>${price * amount}</code>', 'The first gap is <code>${amount}</code>. Write the rest of the sentence around the gaps.'], sol: c`const price = 3;
const amount = 4;
console.log(${'`${amount} tickets cost ${price * amount} euros.`'});`, after: 'When the price changes, you change one number, and the sentence stays right.' },
      { id: 'text-number', k: 'write', h: 'The mixed pair', t: `<p>What people type into a form always arrives as text, even when it looks like a number. <code>Number("18")</code> turns it into the number 18.</p><p>Next year this person is 19, not 181. Fix line 2 and leave line 1 as it is.</p>`,
        code: c`const typed = "18";
const nextYear = typed + 1;
console.log(nextYear);`, goals: [{ say: 'It prints 19', out: ['19'] }, { say: 'typed is still the text "18"', ask: 'typed', is: '18' }, { say: 'With "40" it prints 41', set: { typed: '"40"' }, out: ['41'] }],
        hints: ['Turn <code>typed</code> into a number before you add 1.', '<code>Number(typed)</code> can stand anywhere a number can.'], sol: c`const typed = "18";
const nextYear = Number(typed) + 1;
console.log(nextYear);`, after: 'If <code>Number(...)</code> gets something that is no number, it answers <code>NaN</code>, “not a number”.' },
      { id: 'text-temp', k: 'write', h: 'Celsius to Fahrenheit', t: `<p>Times 9, divided by 5, plus 32. Print it as a sentence:</p><pre>20 C is 68 F</pre>`,
        code: c`const celsius = 20;
`, goals: [{ say: 'It prints 20 C is 68 F', out: ['20 C is 68 F'] }, { say: 'With 100 it prints 100 C is 212 F', set: { celsius: '100' }, out: ['100 C is 212 F'] }],
        hints: ['Give the result its own name first: <code>const fahrenheit = ...</code>', 'The sum is <code>celsius * 9 / 5 + 32</code>.'], sol: c`const celsius = 20;
const fahrenheit = celsius * 9 / 5 + 32;
console.log(${'`${celsius} C is ${fahrenheit} F`'});`, after: 'Times and divided go before plus and minus, as in maths. Round brackets change the order.' },
    ], can: 'You can put values into sentences, and you know why "5" + 5 is 55.', when: 'Think of this whenever a sum gives a strange long number or NaN. One of the parts is probably text.' },

    { id: 'choose', m: 'bracket', t: 'Choose', g: 'Do one thing or another, depending on a value.', steps: [
      { id: 'choose-if', k: 'read', h: 'A question with two ways on', t: `<p>A comparison such as <code>battery &lt; 20</code> has one of two answers: <code>true</code> or <code>false</code>.</p><p><code>if</code> asks. When the answer is true, the first block between <code>{ }</code> runs. Otherwise the block after <code>else</code> runs. Never both.</p><p>Change 14 to 60 and run it again.</p>`,
        code: c`const battery = 14;
console.log(battery < 20);

if (battery < 20) {
  console.log("Find a charger.");
} else {
  console.log("Plenty left.");
}`, after: 'You also have <code>&gt;</code> more than, <code>&lt;=</code> at most, and <code>&gt;=</code> at least.' },
      { id: 'choose-edge', k: 'guess', h: 'Right on the edge', t: `<p>Most mistakes with <code>if</code> happen at the exact number where one side turns into the other.</p>`,
        code: c`const age = 12;

if (age > 12) {
  console.log("You may go in.");
} else {
  console.log("Not yet.");
}`, q: 'What gets printed?', opts: ['You may go in.', 'Not yet.', 'Both'], a: 1, after: '12 is not more than 12. If twelve-year-olds should go in, the sign has to be <code>&gt;=</code>.' },
      { id: 'choose-same', k: 'guess', h: 'Are these the same?', t: `<p>One <code>=</code> stores. To ask whether two things are the same, use three: <code>===</code>.</p>`,
        code: c`const door = "Open";

if (door === "open") {
  console.log("Come in.");
} else {
  console.log("Knock first.");
}`, q: 'What gets printed?', opts: ['Come in.', 'Knock first.', 'Nothing'], a: 1, after: 'For a computer, <code>"Open"</code> and <code>"open"</code> are two different texts.' },
      { id: 'choose-coat', k: 'write', h: 'Coat or no coat', t: `<p>Below 10 degrees, print <code>Take a coat</code>. Otherwise, print <code>No coat needed</code>.</p>`,
        code: c`const degrees = 3;
`, goals: [{ say: 'At 3 it prints Take a coat', out: ['Take a coat'] }, { say: 'At 22 it prints No coat needed', set: { degrees: '22' }, out: ['No coat needed'] }, { say: 'At exactly 10 it prints No coat needed', set: { degrees: '10' }, out: ['No coat needed'] }],
        hints: ['The question is <code>degrees &lt; 10</code>. It goes in round brackets after <code>if</code>.', 'The shape is <code>if (...) { ... } else { ... }</code>'], sol: c`const degrees = 3;

if (degrees < 10) {
  console.log("Take a coat");
} else {
  console.log("No coat needed");
}`, after: 'Your code was run three times with different temperatures. That is why typing in the answer would not have worked.' },
      { id: 'choose-bracket', k: 'write', h: 'Something was left open', t: `<p>Run it, see what lands, and close what is open.</p>`,
        code: c`const points = 72;

if (points >= 50 {
  console.log("Passed");
}`, goals: [{ say: 'At 72 it prints Passed', out: ['Passed'] }, { say: 'At 49 it prints nothing', set: { points: '49' }, out: [] }],
        hints: ['The question after <code>if</code> has to sit between two round brackets.'], sol: c`const points = 72;

if (points >= 50) {
  console.log("Passed");
}`, after: 'An <code>if</code> does not need an <code>else</code>. When the answer is false, it just moves on.' },
      { id: 'choose-day', k: 'write', h: 'More than two ways', t: `<p>With <code>else if</code> you can ask another question when the first answer was false. The first true answer wins, the rest are skipped.</p><p>Before 12, print <code>Morning</code>. Before 18, print <code>Afternoon</code>. After that, print <code>Evening</code>.</p>`,
        code: c`const hour = 15;

if (hour < 12) {
  console.log("Morning");
}`, goals: [{ say: 'At 15 it prints Afternoon', out: ['Afternoon'] }, { say: 'At 9 it prints Morning', set: { hour: '9' }, out: ['Morning'] }, { say: 'At 18 it prints Evening', set: { hour: '18' }, out: ['Evening'] }],
        hints: ['After the last <code>}</code>, go on with <code>else if (hour &lt; 18) { ... }</code>', 'The last part needs no question: <code>else { ... }</code>'], sol: c`const hour = 15;

if (hour < 12) {
  console.log("Morning");
} else if (hour < 18) {
  console.log("Afternoon");
} else {
  console.log("Evening");
}`, after: 'You do not have to ask “12 or later?” in the second question. The first one already dealt with the morning.' },
    ], can: 'You can make a program take different paths, and you check the edges.', when: 'Any time you hear yourself say “if”, “unless” or “only when” while describing what a program should do.' },

    { id: 'again', m: 'loop', t: 'Do it again', g: 'Let the computer do the boring part.', steps: [
      { id: 'again-for', k: 'read', h: 'Three laps', t: `<p>A loop runs the same block again and again. The round brackets hold three parts:</p><p><code>let lap = 1</code> where to start.<br><code>lap &lt;= 3</code> keep going while this is true.<br><code>lap = lap + 1</code> what to do after each round.</p><p>Change 3 to 30 and run it again.</p>`,
        code: c`for (let lap = 1; lap <= 3; lap = lap + 1) {
  console.log("Lap " + lap);
}
console.log("Done");`, after: 'Most people write <code>lap++</code> for the last part. It means “one more”.' },
      { id: 'again-count', k: 'guess', h: 'Where does it stop?', t: `<p>Look closely at where it starts and at the sign in the middle.</p>`,
        code: c`for (let i = 0; i < 3; i++) {
  console.log(i);
}`, q: 'Which numbers are printed?', opts: ['1, 2, 3', '0, 1, 2, 3', '0, 1, 2'], a: 2, after: 'It starts at 0, and when <code>i</code> is 3 the question “less than 3?” is false. Three rounds, last number 2.' },
      { id: 'again-down', k: 'write', h: 'Count down', t: `<p>Print 5, 4, 3, 2, 1, each on its own line, and then <code>Go</code>. Use a loop.</p>`,
        code: '', goals: [{ say: 'It prints 5 4 3 2 1 Go', out: ['5', '4', '3', '2', '1', 'Go'] }, { say: 'It uses a loop', uses: /\b(for|while)\b/ }],
        hints: ['Start at 5. Keep going while the number is at least 1.', 'To count down, the last part is <code>i = i - 1</code> or <code>i--</code>.', '<code>Go</code> is printed once, so it belongs after the closing <code>}</code>.'], sol: c`for (let i = 5; i >= 1; i--) {
  console.log(i);
}
console.log("Go");`, after: 'Inside the braces: every round. After them: once.' },
      { id: 'again-sum', k: 'write', h: 'Add as you go', t: `<p>Here is a pattern you will use for years: start a total at 0, add to it in every round, and look at it at the end.</p><p>Add up all the numbers from 1 to 10 and print the total once.</p>`,
        code: c`let total = 0;

console.log(total);`, goals: [{ say: 'It prints 55, once', out: ['55'] }, { say: 'It uses a loop', uses: /\b(for|while)\b/ }],
        hints: ['Put a loop from 1 to 10 on the empty line.', 'Inside it: <code>total = total + i;</code>'], sol: c`let total = 0;
for (let i = 1; i <= 10; i++) {
  total = total + i;
}
console.log(total);`, after: 'Change 10 to 1000. It is just as quick, and you did not have to type any more.' },
      { id: 'again-endless', k: 'write', h: 'A loop that never ends', t: `<p><code>while</code> is a loop with only the question. Everything else is up to you, and something is missing here.</p><p>Run it anyway. Nothing bad happens: after a moment it gets stopped. Then make the candles go out one by one.</p>`,
        code: c`let candles = 3;

while (candles > 0) {
  console.log("Still lit: " + candles);
}`, goals: [{ say: 'It prints Still lit: 3, then 2, then 1', out: ['Still lit: 3', 'Still lit: 2', 'Still lit: 1'] }],
        hints: ['Does anything inside the braces change <code>candles</code>?', 'After printing, take one away: <code>candles = candles - 1;</code>'], sol: c`let candles = 3;

while (candles > 0) {
  console.log("Still lit: " + candles);
  candles = candles - 1;
}`, after: 'Everybody writes an endless loop sooner or later. Now you know what it looks like.' },
    ], can: 'You can repeat things, count both ways and add up along the way.', when: 'When you are about to copy a line and change one number in it, stop and write a loop.' },

    { id: 'lists', m: 'undef', t: 'Keep a list', g: 'Hold many values under one name.', steps: [
      { id: 'lists-make', k: 'read', h: 'Many things, one name', t: `<p>Square brackets make a list. Each thing in it has a place, and <strong>places are counted from 0</strong>, so <code>bag[0]</code> is the first.</p><p><code>bag.length</code> says how many there are. <code>bag.push(...)</code> adds one at the end.</p>`,
        code: c`const bag = ["book", "pen", "water"];
console.log(bag[0]);
console.log(bag.length);

bag.push("apple");
console.log(bag);`, after: '<code>bag</code> was made with const and still changed? const holds on to the list. What is inside the list may change.' },
      { id: 'lists-place', k: 'guess', h: 'Count from zero', t: `<p>Say the places out loud: zero, one, two.</p>`, code: c`const days = ["Mon", "Tue", "Wed"];
console.log(days[1]);`, q: 'What gets printed?', opts: ['Mon', 'Tue', 'Wed'], a: 1, after: 'Place 1 is the second thing. Think of the number as “how many come before it”.' },
      { id: 'lists-last', k: 'write', h: 'The last one', t: `<p>Print the last name in the queue. It should still work when the queue is longer or shorter.</p>`,
        code: c`const queue = ["Ola", "Ben", "Kai", "Zoe"];
`, goals: [{ say: 'It prints Zoe', out: ['Zoe'] }, { say: 'With a queue of two, it prints the second', set: { queue: '["Mia", "Leo"]' }, out: ['Leo'] }],
        hints: ['There are 4 names, and the last one is in place 3.', 'The last place is always <code>queue.length - 1</code>. That can go between the square brackets.'], sol: c`const queue = ["Ola", "Ben", "Kai", "Zoe"];
console.log(queue[queue.length - 1]);`, after: 'Newer code also has <code>queue.at(-1)</code>, which counts from the end.' },
      { id: 'lists-each', k: 'write', h: 'Visit every one', t: `<p>This loop takes the things from a list one by one, with no counting:</p><pre>for (const price of prices) {
  console.log(price);
}</pre><p>Use it to print what everything costs together.</p>`,
        code: c`const prices = [4, 7, 2];
`, goals: [{ say: 'It prints 13', out: ['13'] }, { say: 'With 10, 20 and 30 it prints 60', set: { prices: '[10, 20, 30]' }, out: ['60'] }],
        hints: ['Remember the pattern: a total that starts at 0 and grows in every round.', 'Before the loop: <code>let total = 0;</code> Inside: <code>total = total + price;</code> After it: print.'], sol: c`const prices = [4, 7, 2];
let total = 0;
for (const price of prices) {
  total = total + price;
}
console.log(total);`, after: 'Read it aloud: for each price of the prices, add it to the total.' },
      { id: 'lists-over', k: 'write', h: 'One step too far', t: `<p><code>.toUpperCase()</code> gives you a text in capital letters. The code below prints both names and then breaks anyway.</p><p>Run it, look at the wings of what lands, and find the one sign that is wrong.</p>`,
        code: c`const players = ["Ada", "Lin"];

for (let i = 0; i <= players.length; i++) {
  console.log(players[i].toUpperCase());
}`, goals: [{ say: 'It prints ADA and LIN and does not break', out: ['ADA', 'LIN'] }, { say: 'It works with three names too', set: { players: '["Ada", "Lin", "Bo"]' }, out: ['ADA', 'LIN', 'BO'] }],
        hints: ['There are 2 names, in places 0 and 1. Which places does the loop visit?', 'When <code>i</code> is 2 there is nothing there. The loop has to stop before <code>players.length</code>.'], sol: c`const players = ["Ada", "Lin"];

for (let i = 0; i < players.length; i++) {
  console.log(players[i].toUpperCase());
}`, after: 'This is called an off-by-one mistake, and it is so common that it has its own jokes.' },
      { id: 'lists-count', k: 'write', h: 'Count the warm days', t: `<p>Now put it together: a list, a loop and an <code>if</code>.</p><p>Print how many of these days were warmer than 20 degrees.</p>`,
        code: c`const temps = [12, 19, 23, 8, 21];
`, goals: [{ say: 'It prints 2', out: ['2'] }, { say: 'If no day is warm, it prints 0', set: { temps: '[4, 20, 11]' }, out: ['0'] }],
        hints: ['Say it in words first: start at 0, look at every day, add one if it is warm.', 'The <code>if</code> goes inside the loop, and <code>warm = warm + 1</code> goes inside the <code>if</code>.'], sol: c`const temps = [12, 19, 23, 8, 21];
let warm = 0;
for (const t of temps) {
  if (t > 20) {
    warm = warm + 1;
  }
}
console.log(warm);`, after: 'List, loop, if. A surprising amount of real software is made of these three.' },
    ], can: 'You can keep many values together and go through them one by one.', when: 'When you catch yourself making name1, name2 and name3, you want a list.' },

    { id: 'make', m: 'nofn', t: 'Make your own instruction', g: 'Give a piece of work a name and use it many times.', steps: [
      { id: 'make-greet', k: 'read', h: 'An instruction of your own', t: `<p><code>console.log</code> came with the computer. With <code>function</code> you add your own.</p><p><code>name</code> in the round brackets is a gap. Each time you use <code>greet</code>, you decide what goes in. <code>return</code> hands the result back.</p>`,
        code: c`function greet(name) {
  return "Hello, " + name + ".";
}

console.log(greet("Ola"));
console.log(greet("Ben"));`, after: 'Lines 1 to 3 only teach the computer what greet means. Nothing happens until line 5.' },
      { id: 'make-return', k: 'guess', h: 'Does it hand anything back?', t: `<p>The sum is right. Read slowly anyway.</p>`, code: c`function double(n) {
  n * 2;
}

console.log(double(4));`, q: 'What gets printed?', opts: ['8', 'undefined', 'n * 2'], a: 1, after: 'It works out 8 and then drops it, because there is no <code>return</code>. What comes back is <code>undefined</code>, “nothing here”.' },
      { id: 'make-double', k: 'write', h: 'Hand it back', t: `<p>Write a function called <code>double</code>. It gets one number and returns two times that number.</p><p>You do not have to print anything. Your function gets tried with a few numbers.</p>`,
        code: c`function double(n) {

}`, goals: [{ say: 'double(4) gives 8', ask: 'double(4)', is: 8 }, { say: 'double(0) gives 0', ask: 'double(0)', is: 0 }, { say: 'double(-3) gives -6', ask: 'double(-3)', is: -6 }],
        hints: ['Between the braces, start with <code>return</code>.'], sol: c`function double(n) {
  return n * 2;
}`, after: 'Printing shows a value to people. return gives it to the rest of the program.' },
      { id: 'make-call', k: 'write', h: 'Nothing to call', t: `<p>Somebody wanted <code>shout("hello")</code> to give <code>HELLO!</code>. Run it and see what lands.</p><p>Turn <code>shout</code> into a function that returns the text in capitals with <code>!</code> at the end.</p>`,
        code: c`const shout = "HEY!";
console.log(shout("hello"));`, goals: [{ say: 'shout("hello") gives HELLO!', ask: 'shout("hello")', is: 'HELLO!' }, { say: 'shout("Stop") gives STOP!', ask: 'shout("Stop")', is: 'STOP!' }],
        hints: ['Replace line 1 with a function that has one gap, for example <code>text</code>.', '<code>text.toUpperCase()</code> gives the capitals. Glue the <code>"!"</code> on with +.'], sol: c`function shout(text) {
  return text.toUpperCase() + "!";
}
console.log(shout("hello"));`, after: 'Round brackets after a name mean “do it now”. That only works with functions.' },
      { id: 'make-ticket', k: 'write', h: 'A function that decides', t: `<p>Write <code>ticketPrice(age)</code>. People younger than 18 pay 5, everybody else pays 9.</p>`,
        code: '', goals: [{ say: 'ticketPrice(10) gives 5', ask: 'ticketPrice(10)', is: 5 }, { say: 'ticketPrice(17) gives 5', ask: 'ticketPrice(17)', is: 5 }, { say: 'ticketPrice(18) gives 9', ask: 'ticketPrice(18)', is: 9 }],
        hints: ['Start with <code>function ticketPrice(age) { ... }</code> and put an <code>if</code> inside.', 'Each branch has its own <code>return</code>.'], sol: c`function ticketPrice(age) {
  if (age < 18) {
    return 5;
  }
  return 9;
}`, after: 'return also ends the function, so the last line only runs when the if did not.' },
      { id: 'make-total', k: 'write', h: 'A function for any list', t: `<p>Write <code>total(numbers)</code>. It gets a list of numbers and returns their sum. For an empty list, the sum is 0.</p>`,
        code: '', goals: [{ say: 'total([1, 2, 3]) gives 6', ask: 'total([1, 2, 3])', is: 6 }, { say: 'total([40]) gives 40', ask: 'total([40])', is: 40 }, { say: 'total([]) gives 0', ask: 'total([])', is: 0 }],
        hints: ['It is the loop you know, inside a function.', 'Put <code>return</code> after the loop. Inside the loop it would stop at the first number.'], sol: c`function total(numbers) {
  let sum = 0;
  for (const n of numbers) {
    sum = sum + n;
  }
  return sum;
}`, after: 'You wrote this loop twice before. From now on you can write total(...) and forget how it works.' },
    ], can: 'You can write your own instructions, hand values in and get a result back.', when: 'When a piece of code has one job you can name, or when you need it a second time.' },

    { id: 'find', m: 'quiet', t: 'Find the bug, build the thing', g: 'Read broken code calmly, then write a small program of your own.', steps: [
      { id: 'find-how', k: 'read', h: 'How to look for a bug', t: `<ol><li>Read what landed. It knows the line.</li><li>If nothing landed but the answer is off, print the values halfway.</li><li>Change <strong>one</strong> thing and run again.</li></ol><p>The line with <code>console.log</code> inside the loop is only there to look. When you have understood, take it out.</p>`,
        code: c`function average(numbers) {
  let total = 0;
  for (const n of numbers) {
    total = total + n;
    console.log("n is", n, "total is", total);
  }
  return total / numbers.length;
}

console.log(average([4, 8]));`, after: 'With commas you can print several things at once.' },
      { id: 'find-quiet', k: 'write', h: 'The quiet one', t: `<p>The average of 4 and 8 is 6. This code runs without any trouble and says 4.</p><p>Print what happens inside the loop, then fix it.</p>`,
        code: c`function average(numbers) {
  let total = 0;
  for (const n of numbers) {
    total = n;
  }
  return total / numbers.length;
}

console.log(average([4, 8]));`, goals: [{ say: 'average([4, 8]) gives 6', ask: 'average([4, 8])', is: 6 }, { say: 'average([3, 3, 9]) gives 5', ask: 'average([3, 3, 9])', is: 5 }],
        hints: ['Add <code>console.log(total);</code> inside the loop. Is it growing?', 'Line 4 throws the old total away and keeps only the new number.'], sol: c`function average(numbers) {
  let total = 0;
  for (const n of numbers) {
    total = total + n;
  }
  return total / numbers.length;
}

console.log(average([4, 8]));`, after: 'These are the hardest bugs, because nobody tells you they are there. Printing finds them.' },
      { id: 'find-barred', k: 'write', h: 'It will not let go', t: `<p><code>countMoths</code> gets a list of night visitors and should say how many of them were moths.</p>`,
        code: c`function countMoths(night) {
  const count = 0;
  for (const visitor of night) {
    if (visitor === "moth") {
      count = count + 1;
    }
  }
  return count;
}

console.log(countMoths(["moth", "beetle", "moth"]));`, goals: [{ say: 'Two moths and a beetle give 2', ask: 'countMoths(["moth", "beetle", "moth"])', is: 2 }, { say: 'An empty night gives 0', ask: 'countMoths([])', is: 0 }],
        hints: ['It stops on line 5, but the slip is on another line.', 'Which word made <code>count</code>? Is it a value that should be able to change?'], sol: c`function countMoths(night) {
  let count = 0;
  for (const visitor of night) {
    if (visitor === "moth") {
      count = count + 1;
    }
  }
  return count;
}

console.log(countMoths(["moth", "beetle", "moth"]));`, after: 'The place where code breaks and the place where the mistake is are often two different lines.' },
      { id: 'find-report', k: 'write', h: 'The night report', t: `<p>An empty sheet. You have done every part of this before.</p><p>Write <code>report(night)</code>. It gets a list of visitors and returns a sentence like this one:</p><pre>3 visitors, 2 moths</pre>`,
        code: '', goals: [{ say: 'moth, beetle, moth give 3 visitors, 2 moths', ask: 'report(["moth", "beetle", "moth"])', is: '3 visitors, 2 moths' }, { say: 'An empty night gives 0 visitors, 0 moths', ask: 'report([])', is: '0 visitors, 0 moths' }],
        hints: ['Count the moths first, as in the last step. You may copy your own code, everybody does.', 'How many visitors there were is <code>night.length</code>.', 'Return one text with two gaps: <code>`${night.length} visitors, ${count} moths`</code>'], sol: c`function report(night) {
  let count = 0;
  for (const visitor of night) {
    if (visitor === "moth") {
      count = count + 1;
    }
  }
  return ${'`${night.length} visitors, ${count} moths`'};
}

console.log(report(["moth", "beetle", "moth"]));`, after: 'A function, a list, a loop, an if and a sentence with gaps. You started with an empty sheet.' },
      { id: 'find-own', k: 'read', free: true, h: 'Now something nobody checks', t: `<p>There is no goal here and no right answer. Pick one, or make up your own:</p><ul><li>A function that says whether a password is long enough.</li><li>The seven times table, as ten sentences.</li><li>A quiz of three questions that adds up the points.</li></ul><p>Start tiny. Get one line to print, then the next.</p>`,
        code: '', after: 'It runs, and it is yours.' },
    ], can: 'You can find a bug step by step and write a program from an empty sheet.', when: 'From now on: any time you think “a computer could do that for me”.' },
  ] },
  { id: 'u2', t: 'Shapes of data', soon: ['Things with properties', 'Lists of things', 'Find, filter, sort', 'Text in pieces'] },
  { id: 'u3', t: 'On the page', soon: ['What a web page is made of', 'Change what people see', 'React to a click', 'Forms'] },
  { id: 'u4', t: 'Waiting for an answer', soon: ['Later, not now', 'Ask another computer', 'When the answer does not come'] },
  { id: 'u5', t: 'A project of your own', soon: ['Cut the idea down', 'Build it in small steps', 'Show it to somebody'] },
];
export const LESSONS = UNITS[0].lessons;
