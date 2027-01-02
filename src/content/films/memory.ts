// Films about memory: pointers, copies, references, the heap. For C and Java.
import { ask, box, label, panel, type Edge, type Film, type Frame, type Node, type Tone } from './stage';

const cell = (id: string, text: string, x: number, addr: string, tone: Tone = 'plain', name?: string, w = 74): Node[] => [
  box(id, text, x, 44, w, 40, tone, name),
  label(`${id}-a`, addr, x, 88, w),
];

export const pointers: Film = (() => {
  const s = (seats: string, p: string, hs: Tone = 'plain', hp: Tone = 'plain', edge: Tone = 'plain'): Pick<Frame, 'nodes' | 'edges'> => ({
    nodes: [...(p === '-' ? [] : cell('p', p, 50, 'at 2000', hp, 'p')), ...cell('s', seats, 196, 'at 1000', hs, 'seats')],
    edges: p === '-' || p === '?' ? [] : [{ from: 'p', to: 's', tone: edge } as Edge],
  });
  return {
    title: 'A pointer holds an address', lang: 'c', code: ['int seats = 40;', 'int *p = &seats;', 'printf("%d\\n", *p);', '*p = 38;', 'printf("%d\\n", seats);'], height: 120,
    frames: [
      { say: 'Every variable lives somewhere in memory. seats holds 40, and say its address is 1000.', line: 1, ...s('40', '-', 'active') },
      { say: 'p is a variable too, but it is made to hold an address instead of a number of seats.', line: 2, ...s('40', '?', 'plain', 'active') },
      { say: '&seats means “the address of seats”. So 1000 goes into p, and we say p points to seats.', line: 2, ...s('40', '1000', 'plain', 'active', 'active') },
      { say: '*p means “go to the address in p”. Follow the arrow: you arrive at seats and read 40.', line: 3, ...s('40', '1000', 'active', 'plain', 'active'), out: ['40'] },
      { say: '*p = 38 follows the same arrow, but this time it writes. The value at address 1000 becomes 38.', line: 4, ...s('38', '1000', 'active', 'plain', 'active'), out: ['40'] },
      { say: 'p itself did not change. It still holds 1000.', line: 4, ...s('38', '1000', 'plain', 'active'), out: ['40'] },
      { say: 'seats was changed without using its name. That is what pointers are for.', line: 5, ...s('38', '1000', 'good'), out: ['40', '38'] },
    ],
    ask: ask('What does printf("%d", *p + 1) print now?', ['39', '1001', '38'], 'Follow the arrow first, then add 1.', '*p is the value at the address, 38. Adding 1 gives 39. The address is not touched.'),
  };
})();

export const byValue = (lang: 'c' | 'java'): Film => {
  const main = (v: string, tone: Tone = 'plain') => [panel('main', 'main', 10, 14, 130, 110), box('seats', v, 40, 62, 70, 40, tone, 'seats')];
  const fn = (v: string, tone: Tone = 'plain') => [panel('fn', lang === 'c' ? 'add_one' : 'addOne', 180, 14, 130, 110, 'active'), box('n', v, 210, 62, 70, 40, tone, 'n')];
  const name = lang === 'c' ? 'add_one' : 'addOne';
  return {
    title: 'A function gets a copy', lang, height: 138,
    code: lang === 'c'
      ? ['void add_one(int n) {', '  n = n + 1;', '}', '', 'int seats = 5;', 'add_one(seats);', 'printf("%d\\n", seats);']
      : ['static void addOne(int n) {', '  n = n + 1;', '}', '', 'int seats = 5;', 'addOne(seats);', 'System.out.println(seats);'],
    frames: [
      { say: 'main has a variable, seats, with 5 in it.', line: 5, nodes: main('5', 'active') },
      { say: `${name}(seats) makes a new space for the function. The value 5 is copied into n.`, line: 6, nodes: [...main('5'), ...fn('5', 'active')], edges: [{ from: 'seats', to: 'n', tone: 'active' }] },
      { say: 'These are two different boxes. They only happen to hold the same number.', line: 6, nodes: [...main('5'), ...fn('5')] },
      { say: 'n = n + 1 changes the copy. n is 6, and seats is still 5.', line: 2, nodes: [...main('5'), ...fn('6', 'active')] },
      { say: 'The function ends. Its space is thrown away, and the 6 goes with it.', line: 3, nodes: main('5') },
      { say: 'Back in main, seats is 5. The function never touched it.', line: 7, nodes: main('5', 'good'), out: ['5'] },
    ],
    ask: lang === 'c'
      ? ask('How can a function in C change seats itself?', ['Pass its address, &seats, and use *n inside', 'Name the parameter seats', 'Call the function twice'], 'The copy is the problem. What could you copy that leads back to the original box?', 'A copied address still points to the original box, so *n = *n + 1 changes seats.')
      : ask('How do you get the new value back in Java?', ['Return it: seats = addOne(seats)', 'Name the parameter seats', 'Call the method twice'], 'The method’s copy disappears. What can a method hand back before it ends?', 'Java always passes copies, so return the new value and store it.'),
  };
};

export const swapPointers: Film = (() => {
  const s = (x: string, y: string, t: string, hot: string, fn = true, line?: number, say = '', out?: string[]): Frame => ({
    say, line, out,
    nodes: [box('x', x, 60, 130, 70, 38, hot.includes('x') ? 'active' : 'plain'), box('y', y, 190, 130, 70, 38, hot.includes('y') ? 'active' : 'plain'), label('xn', 'x', 36, 140, 20), label('yn', 'y', 264, 140, 20),
      ...(fn ? [panel('fn', 'swap', 20, 6, 280, 76, 'active'), box('a', '&x', 36, 42, 60, 30, 'warm', 'a'), box('t', t, 130, 42, 60, 30, hot.includes('t') ? 'active' : t === '-' ? 'dim' : 'plain', 't'), box('b', '&y', 224, 42, 60, 30, 'warm', 'b')] : [])],
    edges: fn ? [{ from: 'a', to: 'x' }, { from: 'b', to: 'y' }] : [],
  });
  return {
    title: 'Swapping two values with pointers', lang: 'c', code: ['void swap(int *a, int *b) {', '  int t = *a;', '  *a = *b;', '  *b = t;', '}', '', 'int x = 1, y = 2;', 'swap(&x, &y);', 'printf("%d %d\\n", x, y);'], height: 180,
    frames: [
      s('1', '2', '-', 'xy', false, 7, 'main has x = 1 and y = 2. We want to exchange them.'),
      s('1', '2', '-', '', true, 8, 'We pass the two addresses. Inside swap, a points to x and b points to y.'),
      s('1', '2', '1', 'tx', true, 2, 'First keep a safe copy: follow a, read 1, and store it in t.'),
      s('2', '2', '1', 'x', true, 3, '*a = *b reads 2 through b and writes it through a. x is now 2, and its old value lives only in t.'),
      s('2', '1', '1', 'y', true, 4, '*b = t writes the saved 1 through b. y is now 1.'),
      s('2', '1', '', 'xy', false, 9, 'swap ends and its pointers are gone, but x and y really changed.', ['2 1']),
    ],
    ask: ask('Why do we need t?', ['After *a = *b, the old value of x is overwritten', 'C does not allow two pointers', 'It makes the swap faster'], 'Look at the moment when both x and y were 2.', 'Without t, both boxes would hold 2 and the 1 would be lost.'),
  };
})();

export const arrayMemory: Film = (() => {
  const v = [10, 20, 30, 40];
  const s = (on: number, tone: Tone = 'active', past = false) => v.map((x, i) => box(`c${i}`, x, 24 + i * 56, 40, 52, 40, i === on ? tone : 'plain', `a[${i}]`)).concat(v.map((_, i) => label(`ad${i}`, String(1000 + i * 4), 24 + i * 56, 84, 52)), past ? [box('past', '??', 252, 40, 52, 40, 'bad', 'a[4]'), label('ad4', '1016', 252, 84, 52, 'bad')] : []);
  return {
    title: 'An array is one row in memory', lang: 'c', code: ['int a[4] = {10, 20, 30, 40};', 'printf("%d\\n", a[0]);', 'printf("%d\\n", a[2]);', 'printf("%zu\\n", sizeof(a));'], height: 135,
    frames: [
      { say: 'Four ints sit side by side with no gaps. On most computers an int takes 4 bytes, so the addresses go up in fours.', line: 1, nodes: s(-1) },
      { say: 'a[0] is at the start: no steps along from address 1000.', line: 2, nodes: s(0), out: ['10'] },
      { say: 'For a[2] the computer does not walk along the row. It works out 1000 + 2 × 4 = 1008 and jumps there.', line: 3, nodes: s(2), out: ['10', '30'] },
      { say: 'That sum takes the same time for a[2] and a[2000]. Reading by index is O(1).', line: 3, nodes: s(2, 'good'), out: ['10', '30'] },
      { say: 'The whole array is 4 × 4 = 16 bytes.', line: 4, nodes: s(-1), out: ['10', '30', '16'] },
      { say: 'a[4] would be address 1016, just past the end. C does not check, so you would read whatever is there.', nodes: s(-1, 'plain', true), out: ['10', '30', '16'] },
    ],
    ask: ask('Why does counting start at 0?', ['The index says how many steps from the start', 'Computers cannot store 1', 'It saves 4 bytes'], 'How many steps from address 1000 is the first item?', 'The first item is 0 steps along, so its index is 0.'),
  };
})();

export const cStrings: Film = (() => {
  const s = (w: string[], on: number, tone: Tone = 'active') => w.map((c, i) => box(`c${i}`, c, 38 + i * 50, 42, 44, 40, i === on ? tone : c === '\\0' ? 'warm' : i < on && tone === 'active' ? 'good' : 'plain', String(i)));
  const w = ['t', 'e', 'a', '\\0', '?'];
  return {
    title: 'How C knows where text ends', lang: 'c', code: ['char word[5] = "tea";', 'int n = 0;', 'while (word[n] != \'\\0\')', '  n++;', 'printf("%d\\n", n);'], height: 125,
    frames: [
      { say: 'tea has three letters, but C stores four characters. After the a it adds \\0, the end mark.', line: 1, nodes: s(w, -1) },
      { say: 'To count the letters, start at position 0. Is it \\0? No, it is t.', line: 3, nodes: [...s(w, 0), label('n', 'n = 0', 130, 98, 60)] },
      { say: 'n goes up to 1. Is it \\0? No, it is e.', line: 3, nodes: [...s(w, 1), label('n', 'n = 1', 130, 98, 60)] },
      { say: 'n is 2. Not \\0 either.', line: 3, nodes: [...s(w, 2), label('n', 'n = 2', 130, 98, 60)] },
      { say: 'n is 3, and here is the \\0. Stop. This is exactly how strlen works.', line: 3, nodes: [...s(w, 3, 'bad'), label('n', 'n = 3', 130, 98, 60)] },
      { say: 'The length is 3, and the \\0 is not counted. But it still needs a byte of its own.', line: 5, nodes: s(w, 3, 'good'), out: ['3'] },
    ],
    ask: ask('How big must the array be to hold "train"?', ['6', '5', '4'], 'Count the letters, then remember the end mark.', 'Five letters and one \\0 make 6.'),
  };
})();

export const heap: Film = (() => {
  const st = (p: string, tone: Tone = 'plain') => [panel('stack', 'stack', 12, 12, 100, 130), box('p', p, 27, 62, 70, 36, tone, 'fares')];
  const hp = (vals: string[] | null, tone: Tone = 'plain') => [panel('heap', 'heap', 150, 12, 158, 130), ...(vals ?? []).map((v, i) => box(`h${i}`, v, 164 + i * 46, 62, 40, 36, tone))];
  const e = (tone: Tone = 'plain'): Edge[] => [{ from: 'p', to: 'h0', tone }];
  return {
    title: 'malloc, use, free', lang: 'c', code: ['int *fares = malloc(3 * sizeof(int));', 'for (int i = 0; i < 3; i++)', '  fares[i] = (i + 1) * 10;', 'printf("%d\\n", fares[2]);', 'free(fares);', 'fares = NULL;'], height: 152,
    frames: [
      { say: 'Ordinary variables live on the stack and vanish when the function ends. The heap is a big shared area you ask for.', nodes: [panel('stack', 'stack', 12, 12, 100, 130), ...hp(null)] },
      { say: 'malloc reserves room for 3 ints on the heap and gives back the address of the first one.', line: 1, nodes: [...st('3000', 'active'), ...hp(['?', '?', '?'], 'warm')], edges: e('active') },
      { say: 'The boxes hold rubbish at first. malloc does not clear them.', line: 1, nodes: [...st('3000'), ...hp(['?', '?', '?'], 'warm')], edges: e() },
      { say: 'Use it like an array: fares[0], fares[1], fares[2].', line: 3, nodes: [...st('3000'), ...hp(['10', '20', '30'], 'active')], edges: e() },
      { say: 'Reading works the same way.', line: 4, nodes: [...st('3000'), ...hp(['10', '20', '30'])], edges: e(), out: ['30'] },
      { say: 'free gives the room back. But fares still holds the old address: this is a dangling pointer.', line: 5, nodes: [...st('3000', 'bad'), ...hp(null)], out: ['30'] },
      { say: 'Setting it to NULL makes that mistake easy to spot. One malloc needs exactly one free.', line: 6, nodes: [...st('NULL', 'good'), ...hp(null)], out: ['30'] },
    ],
    ask: ask('A loop calls malloc 1,000 times and never calls free. What happens?', ['Memory use grows: a memory leak', 'C frees it at the end of each round', 'The loop runs faster'], 'Who gives heap memory back?', 'Heap memory stays reserved until you free it, so every round leaks a little more.'),
  };
})();

export const javaRefs: Film = (() => {
  const obj = (id: string, y: number, seats: string, tone: Tone = 'plain') => [panel(id, 'Train', 180, y, 124, 58, tone), box(`${id}s`, seats, 206, y + 22, 72, 28, tone)];
  const v = (id: string, y: number, t: string, tone: Tone = 'plain') => box(id, t, 24, y, 60, 34, tone, id);
  return {
    title: 'Two variables, one object', lang: 'java', code: ['class Train { int seats; }', '', 'Train a = new Train();', 'a.seats = 40;', 'Train b = a;', 'b.seats = 38;', 'System.out.println(a.seats);'], height: 160,
    frames: [
      { say: 'new Train() builds an object on the heap. The variable a does not hold the train. It holds a reference, which leads to it.', line: 3, nodes: [v('a', 28, '●', 'active'), ...obj('T', 50, '0', 'active')], edges: [{ from: 'a', to: 'T', tone: 'active' }] },
      { say: 'a.seats = 40 follows the reference and changes the object.', line: 4, nodes: [v('a', 28, '●'), ...obj('T', 50, '40', 'active')], edges: [{ from: 'a', to: 'T', tone: 'active' }] },
      { say: 'Train b = a copies the reference, not the train. Now both lead to the same object.', line: 5, nodes: [v('a', 28, '●'), v('b', 104, '●', 'active'), ...obj('T', 50, '40')], edges: [{ from: 'a', to: 'T' }, { from: 'b', to: 'T', tone: 'active' }] },
      { say: 'b.seats = 38 changes that one shared object.', line: 6, nodes: [v('a', 28, '●'), v('b', 104, '●'), ...obj('T', 50, '38', 'active')], edges: [{ from: 'a', to: 'T' }, { from: 'b', to: 'T', tone: 'active' }] },
      { say: 'So a.seats is 38 too. a and b are two names for one train.', line: 7, nodes: [v('a', 28, '●', 'good'), v('b', 104, '●'), ...obj('T', 50, '38', 'good')], edges: [{ from: 'a', to: 'T', tone: 'good' }, { from: 'b', to: 'T' }], out: ['38'] },
      { say: 'This is why == on objects asks “the same object?” and equals asks “the same contents?”', nodes: [v('a', 28, '●'), v('b', 104, '●'), ...obj('T', 50, '38')], edges: [{ from: 'a', to: 'T' }, { from: 'b', to: 'T' }], out: ['38'] },
    ],
    ask: ask('How do you get a second, separate train?', ['Use new Train() again', 'Write Train b = a', 'Write b = a.seats'], 'Which word in the film actually built an object?', 'Only new makes an object. Assignment just copies the reference.'),
  };
})();

export const javaPoly: Film = (() => {
  const s = (on: string, tone: Tone = 'active', cVal = '●', obj = true) => ({
    nodes: [box('c', cVal, 18, 80, 56, 34, 'plain', 'Coach c'), box('coach', 'Coach 72', 200, 16, 104, 34, on === 'coach' ? tone : 'plain'), box('ac', 'ACCoach 64', 200, 120, 104, 34, on === 'ac' ? tone : 'plain'), ...(obj ? [box('o', 'ACCoach', 100, 80, 76, 34, on === 'o' ? 'active' : 'warm', 'object')] : [])],
    edges: [{ from: 'ac', to: 'coach', tone: 'dim' } as Edge, ...(obj ? [{ from: 'c', to: 'o' } as Edge] : []), ...(on === 'ac' ? [{ from: 'o', to: 'ac', tone: 'good' } as Edge] : [])],
  });
  return {
    title: 'The object decides which method runs', lang: 'java', code: ['class Coach {', '  int seats() { return 72; }', '}', 'class ACCoach extends Coach {', '  int seats() { return 64; }', '}', '', 'Coach c = new ACCoach();', 'System.out.println(c.seats());'], height: 165,
    frames: [
      { say: 'ACCoach extends Coach. Both have a method called seats(), but they give different answers.', line: 5, ...s('', 'plain', '-', false) },
      { say: 'The variable c has the type Coach, but the object made by new is an ACCoach. That is allowed: an ACCoach is a Coach.', line: 8, ...s('o') },
      { say: 'Before the program runs, the compiler checks only the variable’s type: does Coach have seats()? Yes.', line: 9, ...s('coach', 'warm') },
      { say: 'While it runs, Java looks at the real object. It is an ACCoach, so ACCoach’s seats() is used.', line: 9, ...s('ac', 'good') },
      { say: 'It prints 64. The same line gives 72 if the object is a plain Coach. This is polymorphism.', line: 9, ...s('ac', 'good'), out: ['64'] },
    ],
    ask: ask('What decides which overridden method runs?', ['The object that new created', 'The type written before the variable', 'The class that comes first in the file'], 'c was declared as Coach, yet it printed 64.', 'The variable’s type decides what you may call. The object decides which version runs.'),
  };
})();
