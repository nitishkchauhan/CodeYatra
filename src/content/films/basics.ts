// Films for the first ideas of programming, and for Python.
import { ask, box, label, panel, ptr, row, vars, type Film, type Frame, type Tone } from './stage';

/** A counting loop, the same story in each language. */
export const loop = (lang: 'python' | 'c' | 'cpp' | 'java' | 'javascript'): Film => {
  const py = lang === 'python';
  const print = { python: 'print("Seat", i)', c: 'printf("Seat %d\\n", i);', cpp: 'cout << "Seat " << i << endl;', java: 'System.out.println("Seat " + i);', javascript: 'console.log("Seat", i);' }[lang];
  const done = { python: 'print("Done")', c: 'printf("Done\\n");', cpp: 'cout << "Done" << endl;', java: 'System.out.println("Done");', javascript: 'console.log("Done");' }[lang];
  const code = py
    ? ['for i in range(1, 4):', `    ${print}`, done]
    : [`for (${lang === 'javascript' ? 'let' : 'int'} i = 1; i <= 3; i++) {`, `  ${print}`, '}', done];
  const end = code.length;
  const scene = (i: number | string, test: string, tone: Tone, hot = false) => [
    ...row('n', [1, 2, 3], 28, { tone: (k) => (k + 1 === i ? 'active' : typeof i === 'number' && k + 1 < i ? 'good' : 'plain') }),
    box('i', i, 60, 110, 56, 36, hot ? 'active' : 'plain', 'i'),
    box('test', test, 150, 110, 120, 36, tone, py ? 'next number?' : 'check'),
  ];
  const frames: Frame[] = [
    { say: 'We want to print three seats. Without a loop we would write the same line three times.', nodes: scene('-', '', 'dim') },
  ];
  const out: string[] = [];
  for (const i of [1, 2, 3]) {
    frames.push({
      say: py
        ? i === 1 ? 'range(1, 4) gives 1, 2 and 3. The loop takes the first number and puts it in i.' : `Back to the top. The loop takes the next number, so i is now ${i}.`
        : i === 1 ? 'The loop sets i to 1, then checks: is 1 less than or equal to 3? Yes, so the body runs.' : `Back to the top. i++ makes i ${i}. Is ${i} less than or equal to 3? Yes.`,
      line: 1, nodes: scene(i, py ? `take ${i}` : `${i} <= 3 yes`, 'good', true), out: [...out],
    });
    out.push(`Seat ${i}`);
    frames.push({ say: `The body runs with i = ${i} and prints Seat ${i}.`, line: 2, nodes: scene(i, '', 'dim'), out: [...out] });
  }
  frames.push({
    say: py ? 'The loop asks for another number, but range has run out. The loop ends.' : 'i++ makes i 4. Is 4 less than or equal to 3? No, so the loop ends.',
    line: 1, nodes: [...row('n', [1, 2, 3], 28, { tone: () => 'good' }), box('i', py ? 3 : 4, 60, 110, 56, 36, 'plain', 'i'), box('test', py ? 'no more' : '4 <= 3 no', 150, 110, 120, 36, 'bad', py ? 'next number?' : 'check')], out: [...out],
  });
  frames.push({ say: 'The program carries on below the loop. One line of body ran three times.', line: end, nodes: [...row('n', [1, 2, 3], 28, { tone: () => 'good' }), label('end', 'the body ran 3 times', 85, 120, 150, 'good')], out: [...out, 'Done'] });
  return {
    title: 'How a for loop runs', lang, code, height: 165, frames,
    ask: py
      ? ask('If the first line said range(1, 6), how many seats would print?', ['5', '6', '4'], 'range starts at the first number and stops before the last one.', 'range(1, 6) gives 1, 2, 3, 4 and 5. The last number, 6, is left out.')
      : ask('If the check was i < 3, how many seats would print?', ['2', '3', '1'], 'Go round once for each i that passes the check. Does 3 pass?', '1 and 2 pass i < 3, but 3 does not, so the body runs twice.'),
  };
};

/** Blocks version for the Logic track: no code, just repeating a step. */
export const loopBlocks: Film = (() => {
  const path = (at: number, n: number) => [
    ...row('t', ['', '', '', '', ''], 30, { w: 46, tone: (i) => (i < at ? 'good' : 'plain') }),
    ptr('Yatri', 5, at, 70, { w: 46, tone: 'warm' }),
    box('count', `${n} of 4`, 120, 125, 80, 34, n ? 'active' : 'plain', 'times done'),
  ];
  return {
    title: 'Repeat does the work for you', height: 175,
    frames: [
      { say: 'Yatri must walk four steps to the end of the road. We could write “step forward” four times.', nodes: path(0, 0) },
      { say: 'Instead we write it once, inside a repeat block: repeat 4 times, step forward.', nodes: [...path(0, 0), label('r', 'repeat 4 times: step forward', 60, 4, 200, 'active')] },
      { say: 'First time round: one step forward. The block counts 1.', nodes: path(1, 1) },
      { say: 'The repeat block goes back to its start. Second time: another step.', nodes: path(2, 2) },
      { say: 'Third time round: one more step.', nodes: path(3, 3) },
      { say: 'Fourth time: Yatri reaches the end.', nodes: path(4, 4) },
      { say: 'The count is now 4, so the block stops. One instruction did the work of four.', nodes: path(4, 4) },
    ],
    ask: ask('The road is now 10 steps long. What do you change?', ['Only the number: repeat 10 times', 'Write “step forward” ten times', 'Add a second repeat block'], 'Which part of “repeat 4 times: step forward” says how long the road is?', 'The step stays the same. Only the number of times changes.'),
  };
})();

export const variable: Film = (() => {
  const v = (o: Record<string, string | number>, hot: string[]) => vars(o, 60, hot, 74);
  return {
    title: 'A variable can change', lang: 'python', code: ['fare = 40', 'total = fare * 2', 'fare = 50', 'print(fare, total)'], height: 125,
    frames: [
      { say: 'The computer runs one line at a time, from the top.', nodes: [label('none', 'no variables yet', 90, 60, 140)] },
      { say: 'Line 1 makes a box named fare and puts 40 in it.', line: 1, nodes: v({ fare: 40 }, ['fare']) },
      { say: 'Line 2 looks in fare, finds 40, and works out 40 × 2. The answer goes in a new box, total.', line: 2, nodes: v({ fare: 40, total: 80 }, ['total']) },
      { say: 'Line 3 puts 50 in the fare box. The old value, 40, is gone.', line: 3, nodes: v({ fare: 50, total: 80 }, ['fare']) },
      { say: 'Look at total. It is still 80. It was worked out on line 2 and nobody has changed it since.', line: 3, nodes: v({ fare: 50, total: 80 }, []) },
      { say: 'Line 4 prints what is in the boxes now.', line: 4, nodes: v({ fare: 50, total: 80 }, ['fare', 'total']), out: ['50 80'] },
    ],
    ask: ask('How could total become 100?', ['Run total = fare * 2 again after line 3', 'It changes by itself when fare changes', 'Print it twice'], 'total only changes when a line puts something new in it.', 'A variable keeps its value until a line gives it a new one.'),
  };
})();

export const accumulate: Film = (() => {
  const f = [40, 25, 30];
  const s = (i: number, t: number | string, hot: boolean, done = false) => [
    ...row('f', f, 30, { w: 50, index: true, tone: (k) => (done || k < i ? 'good' : k === i ? 'active' : 'plain') }),
    box('t', t, 115, 110, 90, 40, hot ? 'active' : 'warm', 'total'),
  ];
  const frames: Frame[] = [
    { say: 'Three fares to add up. We keep a running total that starts at 0.', line: 2, nodes: s(-1, 0, true) },
  ];
  let t = 0;
  f.forEach((x, i) => {
    frames.push({ say: i ? `Next fare: ${x}.` : `The loop takes the first fare, ${x}.`, line: 3, nodes: s(i, t, false) });
    frames.push({ say: `total was ${t}. Add ${x}, and total becomes ${t + x}.`, line: 4, nodes: s(i, t + x, true) });
    t += x;
  });
  frames.push({ say: 'No fares are left. After the loop, total holds the sum of all three.', line: 5, nodes: s(3, t, false, true), out: ['95'] });
  return {
    title: 'Adding up in a loop', lang: 'python', code: ['fares = [40, 25, 30]', 'total = 0', 'for fare in fares:', '    total = total + fare', 'print(total)'], height: 165, frames,
    ask: ask('What goes wrong if total = 0 is moved inside the loop?', ['total ends as 30, only the last fare', 'total ends as 95 as before', 'The loop never ends'], 'Inside the loop, that line would run again for every fare.', 'Each round would reset total to 0, so only the last fare is left.'),
  };
})();

export const whileLoop: Film = (() => {
  const s = (c: number, test: string, tone: Tone) => [
    ...row('cup', ['cup', 'cup', 'cup'], 24, { w: 52, tone: (i) => (i < c ? 'warm' : 'dim') }),
    box('c', c, 60, 105, 60, 36, 'plain', 'cups'),
    box('test', test, 150, 105, 120, 36, tone, 'cups > 0 ?'),
  ];
  const out: string[] = [];
  const frames: Frame[] = [{ say: 'The stall has 3 cups. A while loop keeps going as long as its question is true.', line: 1, nodes: s(3, '', 'dim') }];
  for (const c of [3, 2, 1]) {
    frames.push({ say: `Is ${c} more than 0? Yes, so go inside the loop.`, line: 2, nodes: s(c, 'yes', 'good'), out: [...out] });
    out.push(`${c} left`);
    frames.push({ say: `Print ${c} left, then take one away. cups is now ${c - 1}.`, line: 4, nodes: s(c - 1, '', 'dim'), out: [...out] });
  }
  frames.push({ say: 'Is 0 more than 0? No. The loop stops and the program carries on below.', line: 2, nodes: s(0, 'no', 'bad'), out: [...out] });
  frames.push({ say: 'Line 4 is what made it stop. Without it, cups would stay 3 and the loop would never end.', line: 5, nodes: s(0, 'no', 'bad'), out: [...out, 'Sold out'] });
  return {
    title: 'while: repeat until the answer is no', lang: 'python', code: ['cups = 3', 'while cups > 0:', '    print(cups, "left")', '    cups = cups - 1', 'print("Sold out")'], height: 155, frames,
    ask: ask('When does a while loop check its question?', ['Before every round', 'Only once, at the start', 'After every line'], 'Watch which line lights up each time the loop goes back.', 'It checks before each round, including the first, and stops at the first no.'),
  };
})();

export const nestedLoop: Film = (() => {
  const seats = ['A', 'B', 'C'];
  const grid = (r: number, c: number): ReturnType<typeof row> => [
    ...[1, 2].flatMap((R) => seats.map((s, i) => box(`g${R}${s}`, `${R}${s}`, 110 + i * 58, 18 + (R - 1) * 50, 48, 38, R < r || (R === r && i < c) ? 'good' : R === r && i === c ? 'active' : 'plain'))),
    label('r1', 'row 1', 40, 28, 50, r === 1 ? 'active' : 'plain'),
    label('r2', 'row 2', 40, 78, 50, r === 2 ? 'active' : 'plain'),
  ];
  const out: string[] = [];
  const frames: Frame[] = [{ say: 'A coach has rows, and each row has seats A, B and C. That is a loop inside a loop.', nodes: grid(0, 0) }];
  for (const r of [1, 2]) {
    frames.push({ say: r === 1 ? 'The outer loop starts: row is 1.' : 'Only now does the outer loop move on: row is 2.', line: 1, nodes: grid(r, -1), out: [...out] });
    seats.forEach((s, c) => frames.push({ say: c === 0 ? (r === 1 ? 'The inner loop runs from its start: seat A.' : 'The inner loop starts again from seat A.') : c === 2 ? `Seat ${s}. The inner loop has finished all its seats.` : `Seat ${s}. row has not changed: it is still ${r}.`, line: 4, nodes: grid(r, c), out: [...out] }));
    out.push(seats.map((s) => `${r}${s}`).join(' '));
  }
  frames.push({ say: 'For each of the 2 rows, the inner loop ran 3 times. The inner line ran 2 × 3 = 6 times.', line: 5, nodes: grid(3, 0), out });
  return {
    title: 'A loop inside a loop', lang: 'python', code: ['for row in range(1, 3):', '    line = ""', '    for seat in "ABC":', '        line += f"{row}{seat} "', '    print(line)'], height: 120, frames,
    ask: ask('With 5 rows of 4 seats, how many times does the inner line run?', ['20', '9', '5'], 'The inner loop runs completely for every single row.', '5 rows × 4 seats = 20 times.'),
  };
})();

export const ifElse: Film = (() => {
  const s = (at: number, results: string[]) => [
    box('m', 72, 125, 20, 70, 34, 'warm', 'marks'),
    ...['>= 90', '>= 60', 'else'].map((t, i) => box(`q${i}`, t, 20 + i * 98, 85, 84, 34, results[i] === 'no' ? 'bad' : results[i] === 'yes' ? 'good' : i === at ? 'active' : i > at && results.includes('yes') ? 'dim' : 'plain')),
    ...results.map((r, i) => label(`r${i}`, r, 20 + i * 98, 124, 84, r === 'no' ? 'bad' : r === 'yes' ? 'good' : 'dim')),
  ];
  return {
    title: 'Only one branch runs', lang: 'python', code: ['marks = 72', 'if marks >= 90:', '    print("A grade")', 'elif marks >= 60:', '    print("B grade")', 'else:', '    print("Try again")'], height: 155,
    frames: [
      { say: 'marks is 72. Python will ask the questions from top to bottom.', line: 1, nodes: s(-1, []) },
      { say: 'First question: is 72 at least 90? No. Skip the lines under it.', line: 2, nodes: s(0, ['no']) },
      { say: 'Next question: is 72 at least 60? Yes.', line: 4, nodes: s(1, ['no', 'yes']) },
      { say: 'So this branch runs, and prints B grade.', line: 5, nodes: s(1, ['no', 'yes']), out: ['B grade'] },
      { say: 'One branch has run, so Python jumps past the rest. The else is never even looked at.', nodes: s(1, ['no', 'yes', 'skipped']), out: ['B grade'] },
    ],
    ask: ask('With marks = 95, which lines print?', ['Only A grade', 'A grade and B grade', 'All three'], '95 is also at least 60. But does Python still ask the second question?', 'The first yes wins. After A grade, the other branches are skipped.'),
  };
})();

export const slices: Film = (() => {
  const w = [...'TRAIN'];
  const s = (on: number[], from?: number, to?: number, neg = false) => [
    ...row('c', w, 40, { w: 44, tone: (i) => (on.includes(i) ? 'active' : 'plain'), sub: (i) => String(neg ? i - 5 : i) }),
    ...(from === undefined ? [] : [ptr('start', 5, from, 80, { w: 44, tone: 'good' })]),
    ...(to === undefined ? [] : [ptr('stop', 5, to, 80, { w: 44, tone: 'bad' })]),
  ];
  return {
    title: 'Cutting a piece out of text', lang: 'python', code: ['word = "TRAIN"', 'print(word[0])', 'print(word[1:4])', 'print(word[-1])'], height: 125,
    frames: [
      { say: 'Every letter has a position. Counting starts at 0, so the last letter of 5 is at 4.', line: 1, nodes: s([]) },
      { say: 'word[0] is the first letter, T.', line: 2, nodes: s([0]), out: ['T'] },
      { say: 'word[1:4] is a slice. It starts at position 1…', line: 3, nodes: s([1], 1), out: ['T'] },
      { say: '…and stops before position 4. N is not taken.', line: 3, nodes: s([1, 2, 3], 1, 4), out: ['T', 'RAI'] },
      { say: 'The length of a slice is stop minus start: 4 − 1 = 3 letters.', line: 3, nodes: s([1, 2, 3], 1, 4), out: ['T', 'RAI'] },
      { say: 'Negative positions count from the end. word[-1] is always the last letter.', line: 4, nodes: s([4], undefined, undefined, true), out: ['T', 'RAI', 'N'] },
    ],
    ask: ask('What is word[0:2]?', ['"TR"', '"TRA"', '"RA"'], 'Start at 0 and stop before 2. How many letters is that?', 'Positions 0 and 1 are taken, and position 2 is left out: TR.'),
  };
})();

export const listChange: Film = (() => {
  const r = (v: string[], hot = '') => row('l', v, 45, { w: 66, ids: v, index: true, tone: (i) => (v[i] === hot ? 'active' : 'plain') });
  return {
    title: 'A list grows and shrinks', lang: 'python', code: ['menu = ["Tea", "Soup"]', 'menu.append("Cake")', 'menu.insert(0, "Juice")', 'menu.pop(1)', 'print(menu)'], height: 110,
    frames: [
      { say: 'A list with two items. Tea is at position 0 and Soup is at 1.', line: 1, nodes: r(['Tea', 'Soup']) },
      { say: 'append adds to the end. Nothing else has to move.', line: 2, nodes: r(['Tea', 'Soup', 'Cake'], 'Cake') },
      { say: 'insert(0, …) puts an item at the front, so everyone else moves one place to the right.', line: 3, nodes: r(['Juice', 'Tea', 'Soup', 'Cake'], 'Juice') },
      { say: 'Look at the positions now. Tea was at 0, and it is at 1 now.', line: 3, nodes: r(['Juice', 'Tea', 'Soup', 'Cake'], 'Tea') },
      { say: 'pop(1) takes out the item at position 1. That is Tea, and the gap closes.', line: 4, nodes: r(['Juice', 'Soup', 'Cake']) },
      { say: 'Three items are left, in this order.', line: 5, nodes: r(['Juice', 'Soup', 'Cake']), out: ["['Juice', 'Soup', 'Cake']"] },
    ],
    ask: ask('On a list of 10,000 items, which is slower?', ['insert(0, x), because every item moves', 'append(x), because the end is far away', 'They take the same time'], 'Which one made the other items move?', 'Inserting at the front shifts every item. Appending moves none.'),
  };
})();

export const functionCall: Film = (() => {
  const main = (bill: string) => [panel('main', 'main program', 10, 8, 300, 62), box('bill', bill, 120, 26 + 8, 80, 30, bill === '?' ? 'dim' : 'good', undefined), label('bn', 'bill =', 62, 40, 50)];
  const call = (o: Record<string, string>, hot: string[]) => [panel('fn', 'total()', 10, 84, 300, 74, 'active'), ...Object.entries(o).map(([k, v], i) => box(`v${k}`, v, 32 + i * 92, 116, 74, 32, hot.includes(k) ? 'active' : 'plain', k))];
  return {
    title: 'What happens when you call a function', lang: 'python', code: ['def total(price, qty):', '    amount = price * qty', '    return amount', '', 'bill = total(40, 3)', 'print(bill)'], height: 168,
    frames: [
      { say: 'def only teaches Python the recipe. Nothing inside it runs yet.', line: 1, nodes: main('?') },
      { say: 'Here is the call. The main program pauses on this line and waits for an answer.', line: 5, nodes: main('?') },
      { say: 'The function gets its own space. 40 goes into price and 3 goes into qty, in order.', line: 5, nodes: [...main('?'), ...call({ price: '40', qty: '3' }, ['price', 'qty'])] },
      { say: 'The body runs: 40 × 3 is 120. amount lives only inside the function.', line: 2, nodes: [...main('?'), ...call({ price: '40', qty: '3', amount: '120' }, ['amount'])] },
      { say: 'return hands 120 back and ends the function. Its space disappears, with price, qty and amount.', line: 3, nodes: main('120') },
      { say: 'The paused line finishes: bill is now 120.', line: 6, nodes: main('120'), out: ['120'] },
    ],
    ask: ask('What happens if you print(amount) on the last line?', ['An error: amount does not exist there', 'It prints 120', 'It prints 0'], 'What happened to the function’s space after return?', 'amount lived inside the function’s space, which is gone after return. You get a NameError.'),
  };
})();

export const tryExcept: Film = (() => {
  const s = (a: Tone, b: Tone, c: Tone, n: string) => [box('try', 'try block', 20, 24, 120, 36, a), box('exc', 'except block', 180, 24, 120, 36, b), box('after', 'rest of program', 90, 100, 140, 36, c), ...(n ? [label('n', n, 20, 70, 280, 'bad')] : [])];
  return {
    title: 'An error does not have to stop you', lang: 'python', code: ['try:', '    age = int("ten")', '    print("Age saved")', 'except ValueError:', '    print("Please type a number")', 'print("Bye")'], height: 150,
    frames: [
      { say: 'Code that might fail goes inside try. Python starts there.', line: 1, nodes: s('active', 'plain', 'plain', '') },
      { say: 'int("ten") cannot work: ten is not written in digits. Python raises a ValueError.', line: 2, nodes: s('bad', 'plain', 'plain', 'ValueError!') },
      { say: 'The rest of the try block is skipped. “Age saved” is never printed.', line: 2, nodes: s('bad', 'plain', 'plain', 'line 3 is skipped') },
      { say: 'Python looks for an except that matches this error, and finds ValueError.', line: 4, nodes: s('dim', 'active', 'plain', ''), },
      { say: 'The except block runs, and the user gets a helpful message.', line: 5, nodes: s('dim', 'good', 'plain', ''), out: ['Please type a number'] },
      { say: 'The program carries on as normal. Without except, it would have stopped at line 2.', line: 6, nodes: s('dim', 'dim', 'good', ''), out: ['Please type a number', 'Bye'] },
    ],
    ask: ask('If the text was "10" instead of "ten", what would print?', ['Age saved, then Bye', 'Please type a number, then Bye', 'Only Bye'], 'With "10", does line 2 fail?', 'Nothing fails, so the whole try block runs and the except block is skipped.'),
  };
})();

export const objects: Film = (() => {
  const obj = (k: string, y: number, name: string, seats: string, hot = false) => [panel(k, `Train object`, 130, y, 180, 62, hot ? 'active' : 'plain'), box(`${k}n`, name, 140, y + 28, 76, 28, 'plain'), box(`${k}s`, seats, 228, y + 28, 70, 28, hot ? 'active' : 'plain')];
  const nm = (n: string, y: number) => box(`name-${n}`, n, 20, y, 44, 32, 'warm');
  return {
    title: 'One class, two objects', lang: 'python', code: ['class Train:', '    def __init__(self, name, seats):', '        self.name = name', '        self.seats = seats', '', 'a = Train("Royal", 12)', 'b = Train("Metro", 40)', 'a.seats = a.seats - 2', 'print(a.seats, b.seats)'], height: 160,
    frames: [
      { say: 'The class is a plan. It says every train has a name and seats, but no train exists yet.', line: 1, nodes: [label('p', 'no objects yet', 90, 70, 140)] },
      { say: 'Train("Royal", 12) builds a new, empty object and calls __init__ with it. self is that new object.', line: 6, nodes: [panel('A', 'Train object', 130, 10, 180, 62, 'active')] },
      { say: '__init__ stores the name and the seats inside the object.', line: 4, nodes: obj('A', 10, 'Royal', '12 seats', true) },
      { say: 'The variable a now refers to that object.', line: 6, nodes: [...obj('A', 10, 'Royal', '12 seats'), nm('a', 26)], edges: [{ from: 'name-a', to: 'A' }] },
      { say: 'A second call builds a second object with its own name and seats.', line: 7, nodes: [...obj('A', 10, 'Royal', '12 seats'), nm('a', 26), ...obj('B', 88, 'Metro', '40 seats'), nm('b', 104)], edges: [{ from: 'name-a', to: 'A' }, { from: 'name-b', to: 'B' }] },
      { say: 'Booking 2 seats on a changes only a’s object.', line: 8, nodes: [...obj('A', 10, 'Royal', '10 seats', true), nm('a', 26), ...obj('B', 88, 'Metro', '40 seats'), nm('b', 104)], edges: [{ from: 'name-a', to: 'A', tone: 'active' }, { from: 'name-b', to: 'B' }] },
      { say: 'b still has all 40. Each object keeps its own data.', line: 9, nodes: [...obj('A', 10, 'Royal', '10 seats'), nm('a', 26), ...obj('B', 88, 'Metro', '40 seats'), nm('b', 104)], edges: [{ from: 'name-a', to: 'A' }, { from: 'name-b', to: 'B' }], out: ['10 40'] },
    ],
    ask: ask('Inside __init__, what is self?', ['The object being built right now', 'The Train class', 'The first argument you typed'], 'We called Train("Royal", 12) with two values, but __init__ has three names.', 'Python passes the new object in as self, so self.seats belongs to that one object.'),
  };
})();

export const comprehension: Film = (() => {
  const v = [85, 40, 92, 55];
  const s = (i: number, res: number[], keep?: boolean) => [
    ...row('v', v, 20, { w: 50, tone: (k) => (k === i ? 'active' : k < i ? (v[k] >= 60 ? 'good' : 'dim') : 'plain') }),
    box('q', i < 0 || i > 3 ? 'if m >= 60' : `${v[i]} >= 60 ${keep ? 'yes' : 'no'}`, 90, 80, 140, 32, i < 0 || i > 3 ? 'plain' : keep ? 'good' : 'bad'),
    ...res.map((x, k) => box(`r${x}`, x, 105 + k * 60, 140, 50, 34, 'good')),
    label('rl', 'passed', 30, 148, 60),
  ];
  const frames: Frame[] = [{ say: 'We want only the marks of 60 and above, in a new list. One line can do it.', line: 1, nodes: s(-1, []) }];
  const res: number[] = [];
  v.forEach((m, i) => {
    const keep = m >= 60;
    if (keep) res.push(m);
    frames.push({ say: keep ? `m is ${m}. It passes the if, so it goes into the new list.` : `m is ${m}. It fails the if, so it is left out.`, line: 2, nodes: s(i, [...res], keep) });
  });
  frames.push({ say: 'The new list is ready, and the old list has not changed.', line: 3, nodes: s(4, res), out: ['[85, 92]'] });
  return {
    title: 'Inside a list comprehension', lang: 'python', code: ['marks = [85, 40, 92, 55]', 'passed = [m for m in marks if m >= 60]', 'print(passed)'], height: 185, frames,
    ask: ask('What does [m + 5 for m in marks] give?', ['A new list with 5 added to every mark', 'Only marks above 5', 'The same list, changed'], 'There is no if here. What is at the front, before for?', 'The part before for says what to put in the new list, and with no if every item is used.'),
  };
})();

export const generator: Film = (() => {
  const s = (state: string, tone: Tone, got: string, n: string) => [panel('g', 'tokens()', 14, 14, 140, 104, tone === 'dim' ? 'dim' : 'active'), box('n', n, 54, 50, 60, 30, 'plain', 'n'), label('st', state, 24, 92, 120, tone), panel('m', 'your loop', 176, 14, 130, 104), box('got', got || '…', 211, 50, 60, 30, got ? 'good' : 'dim', 't')];
  return {
    title: 'yield pauses the function', lang: 'python', code: ['def tokens():', '    n = 1', '    while n <= 2:', '        yield n', '        n = n + 1', '', 'for t in tokens():', '    print("Token", t)'], height: 130,
    frames: [
      { say: 'Calling tokens() does not run its code. It only makes a generator, ready to start.', line: 7, nodes: s('not started', 'dim', '', '') },
      { say: 'The loop asks for a value, so the function runs until it reaches yield.', line: 4, nodes: s('running', 'active', '', '1') },
      { say: 'yield hands over 1 and freezes the function right there. n is kept.', line: 4, nodes: s('paused', 'warm', '1', '1') },
      { say: 'Your loop uses the value.', line: 8, nodes: s('paused', 'warm', '1', '1'), out: ['Token 1'] },
      { say: 'The loop asks again. The function wakes up just after yield, and n becomes 2.', line: 5, nodes: s('running', 'active', '', '2'), out: ['Token 1'] },
      { say: 'It yields 2 and pauses again.', line: 4, nodes: s('paused', 'warm', '2', '2'), out: ['Token 1'] },
      { say: 'Your loop prints it.', line: 8, nodes: s('paused', 'warm', '2', '2'), out: ['Token 1', 'Token 2'] },
      { say: 'Asked once more, n is 3, the while ends, the function finishes, and so does the loop.', line: 3, nodes: s('finished', 'dim', '', '3'), out: ['Token 1', 'Token 2'] },
    ],
    ask: ask('Why is a generator good for a million values?', ['It makes one value at a time, when asked', 'It makes them all faster', 'It sorts them first'], 'How many values existed at the same moment in the film?', 'Only the current value is in memory. A list would hold all million at once.'),
  };
})();

export const decorator: Film = (() => {
  const s = (o: Tone, i: Tone, t: string, y: number) => [panel('w', 'wrapper', 50, 12, 220, 130, o), box('f', 'greet()', 110, 62, 100, 36, i), ...(t ? [box('tok', t, 128, y, 64, 24, 'warm')] : [])];
  return {
    title: 'A decorator wraps a function', lang: 'python', code: ['def shout(fn):', '    def wrapper(name):', '        text = fn(name)', '        return text.upper() + "!"', '    return wrapper', '', '@shout', 'def greet(name):', '    return "hi " + name', 'print(greet("ava"))'], height: 155,
    frames: [
      { say: 'greet is an ordinary function that returns “hi” and a name.', line: 8, nodes: [box('f', 'greet()', 110, 62, 100, 36, 'plain')] },
      { say: '@shout passes greet to shout, which builds a wrapper around it. The name greet now means the wrapper.', line: 7, nodes: s('active', 'plain', '', 0) },
      { say: 'Calling greet("ava") really enters the wrapper first.', line: 10, nodes: s('active', 'plain', 'ava', 32) },
      { say: 'The wrapper calls the original function inside it.', line: 3, nodes: s('plain', 'active', '', 0) },
      { say: 'The original returns “hi ava” to the wrapper.', line: 9, nodes: s('active', 'good', 'hi ava', 106) },
      { say: 'The wrapper changes it on the way out: capitals and an exclamation mark.', line: 4, nodes: s('active', 'plain', 'HI AVA!', 106) },
      { say: 'The caller sees the new result, and greet’s own code was never edited.', line: 10, nodes: s('plain', 'plain', '', 0), out: ['HI AVA!'] },
    ],
    ask: ask('@shout above def greet is a short way to write…', ['greet = shout(greet)', 'shout = greet()', 'greet(shout)'], 'Which function is passed in, and which name gets the result?', 'The decorator takes the function and gives back the one that replaces it.'),
  };
})();

export const dictLookup: Film = (() => {
  const items: [string, number][] = [['Tea', 20], ['Soup', 90], ['Cake', 65]];
  const s = (d: [string, number][], hot = '', tone: Tone = 'active') => d.flatMap(([k, v], i) => [box(`k${k}`, k, 60, 14 + i * 42, 80, 32, k === hot ? tone : 'warm'), box(`v${k}`, v, 180, 14 + i * 42, 80, 32, k === hot ? tone : 'plain')]);
  const e = (d: [string, number][]) => d.map(([k]) => ({ from: `k${k}`, to: `v${k}` }));
  const f = (say: string, line: number, d: [string, number][], hot?: string, tone?: Tone, out?: string[]): Frame => ({ say, line, nodes: s(d, hot, tone), edges: e(d), out });
  const up: [string, number][] = [['Tea', 25], ['Soup', 90], ['Cake', 65]];
  return {
    title: 'A dictionary finds things by name', lang: 'python', code: ['menu = {"Tea": 20, "Soup": 90}', 'print(menu["Soup"])', 'menu["Cake"] = 65', 'menu["Tea"] = 25', 'print(len(menu), menu["Tea"])'], height: 145,
    frames: [
      f('Each key on the left points to its value on the right.', 1, items.slice(0, 2)),
      f('menu["Soup"] goes straight to Soup. It does not look through the items one by one.', 2, items.slice(0, 2), 'Soup', 'active', ['90']),
      f('Cake is a new key, so a new pair is added.', 3, items, 'Cake', 'active', ['90']),
      f('Tea is already a key. A key can appear only once, so its value is replaced: 20 becomes 25.', 4, up, 'Tea', 'active', ['90']),
      f('So there are three pairs, not four, and Tea costs 25.', 5, up, undefined, undefined, ['90', '3 25']),
    ],
    ask: ask('What does menu["Pizza"] do here?', ['It stops with a KeyError', 'It gives 0', 'It adds Pizza'], 'Reading is different from assigning. Is there anything to read?', 'Reading a key that is not there raises KeyError. menu.get("Pizza") gives None instead.'),
  };
})();
