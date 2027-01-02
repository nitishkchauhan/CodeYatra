// Films for the C++ track: references, pointers, vectors, new and delete, virtual functions, and counting with a map.
import { ask, box, label, panel, row, type Edge, type Film, type Node, type Tone } from './stage';

export const cppReference: Film = (() => {
  const main = (v: string, tone: Tone = 'plain') => [panel('main', 'main', 10, 14, 130, 110), box('seats', v, 40, 62, 70, 40, tone, 'seats')];
  const fn = (tone: Tone = 'active') => [panel('fn', 'addOne', 180, 14, 130, 110, 'active'), box('n', 'seats', 210, 62, 70, 40, tone, 'n')];
  const e: Edge[] = [{ from: 'n', to: 'seats', tone: 'active' }];
  return {
    title: 'A reference is a second name', lang: 'cpp', height: 138,
    code: ['void addOne(int &n) {', '  n = n + 1;', '}', '', 'int seats = 5;', 'addOne(seats);', 'cout << seats << endl;'],
    frames: [
      { say: 'main has a variable, seats, with 5 in it.', line: 5, nodes: main('5', 'active') },
      { say: 'addOne(seats) is called. Look at the & before n. It says: do not make a copy.', line: 1, nodes: [...main('5'), ...fn('warm')] },
      { say: 'So n is not a new box with a 5 in it. It is a second name for seats.', line: 1, nodes: [...main('5', 'active'), ...fn()], edges: e },
      { say: 'n = n + 1 works on the real box. seats becomes 6 at this moment.', line: 2, nodes: [...main('6', 'active'), ...fn()], edges: e },
      { say: 'The function ends, and the name n is gone. The box is still there, because it belongs to main.', line: 3, nodes: main('6') },
      { say: 'It prints 6. Without the &, n would be a copy and this line would print 5.', line: 7, nodes: main('6', 'good'), out: ['6'] },
    ],
    ask: ask('A function only reads a long string. What is the best parameter?', ['const string &s', 'string s', 'string &s'], 'You want no copy, and no changes by mistake.', '& saves the copy, and const makes sure that the function cannot change the text.'),
  };
})();

export const cppPointers: Film = (() => {
  const cell = (id: string, text: string, x: number, addr: string, tone: Tone, name: string): Node[] => [box(id, text, x, 44, 74, 40, tone, name), label(`${id}-a`, addr, x, 88, 74)];
  const s = (seats: string, p: string, hs: Tone = 'plain', hp: Tone = 'plain', edge: Tone = 'plain'): { nodes: Node[]; edges: Edge[] } => ({
    nodes: [...(p === '-' ? [] : cell('p', p, 50, 'at 2000', hp, 'p')), ...cell('s', seats, 196, 'at 1000', hs, 'seats')],
    edges: p === '1000' ? [{ from: 'p', to: 's', tone: edge }] : [],
  });
  return {
    title: 'A pointer holds an address', lang: 'cpp', height: 120,
    code: ['int seats = 40;', 'int *p = &seats;', 'cout << *p << endl;', '*p = 41;', 'cout << seats << endl;', 'p = nullptr;'],
    frames: [
      { say: 'Every variable has a place in memory. seats holds 40, and let us say that its address is 1000.', line: 1, ...s('40', '-', 'active') },
      { say: '&seats means “the address of seats”. So 1000 goes into p, and we say that p points to seats.', line: 2, ...s('40', '1000', 'plain', 'active', 'active') },
      { say: '*p means “go to that address”. Follow the arrow: you arrive at seats and read 40.', line: 3, ...s('40', '1000', 'active', 'plain', 'active'), out: ['40'] },
      { say: '*p = 41 follows the same arrow, but now it writes. seats becomes 41.', line: 4, ...s('41', '1000', 'active', 'plain', 'active'), out: ['40'] },
      { say: 'seats shows the new value, although we never wrote seats = 41.', line: 5, ...s('41', '1000', 'good'), out: ['40', '41'] },
      { say: 'nullptr means “no address”. p now points to nothing, and using *p here would crash the program.', line: 6, ...s('41', 'nullptr', 'plain', 'bad'), out: ['40', '41'] },
    ],
    ask: ask('What does p itself hold in line 3?', ['The address 1000', 'The number 40', 'A copy of seats'], 'Look at the box with the name p, and not at the end of the arrow.', 'p holds an address. Only *p takes you to the 40.'),
  };
})();

export const cppHeap: Film = (() => {
  const st = (p: string, tone: Tone = 'plain') => [panel('stack', 'stack', 12, 12, 100, 130), box('p', p, 27, 62, 70, 36, tone, 'a')];
  const hp = (vals: string[] | null, tone: Tone = 'plain') => [panel('heap', 'heap', 150, 12, 158, 130), ...(vals ?? []).map((v, i) => box(`h${i}`, v, 164 + i * 46, 62, 40, 36, tone))];
  const e = (tone: Tone = 'plain'): Edge[] => [{ from: 'p', to: 'h0', tone }];
  return {
    title: 'new and delete', lang: 'cpp', height: 152,
    code: ['int *a = new int[3];', 'for (int i = 0; i < 3; i++)', '  a[i] = i * i;', 'cout << a[2] << endl;', 'delete[] a;', 'a = nullptr;'],
    frames: [
      { say: 'Normal variables live on the stack and go away by themselves. The heap is a big area where you ask for room.', nodes: [panel('stack', 'stack', 12, 12, 100, 130), ...hp(null)] },
      { say: 'new int[3] takes room for 3 ints on the heap and gives back the address of the first one.', line: 1, nodes: [...st('3000', 'active'), ...hp(['?', '?', '?'], 'warm')], edges: e('active') },
      { say: 'The pointer works like an array: a[0], a[1] and a[2].', line: 3, nodes: [...st('3000'), ...hp(['0', '1', '4'], 'active')], edges: e() },
      { say: 'a[2] follows the pointer and reads the third box.', line: 4, nodes: [...st('3000'), ...hp(['0', '1', '4'])], edges: e('active'), out: ['4'] },
      { say: 'delete[] gives the room back. It needs the square brackets, because new had them too.', line: 5, nodes: [...st('3000', 'bad'), ...hp(null)], out: ['4'] },
      { say: 'a still held the old address. With nullptr, everybody can see that there is nothing behind it.', line: 6, nodes: [...st('nullptr', 'good'), ...hp(null)], out: ['4'] },
    ],
    ask: ask('A function calls new and ends without delete. What happens to the memory?', ['It stays taken: a memory leak', 'It is freed when the function ends', 'It moves to the stack'], 'The pointer on the stack goes away. Who gives the heap memory back?', 'Nobody can reach that memory any more, and it stays taken until the program ends. Smart pointers solve this.'),
  };
})();

export const cppVector: Film = (() => {
  const s = (vals: number[], room: number, on = -1, tone: Tone = 'active') => [
    ...Array.from({ length: room }, (_, i) => box(`r${i}`, vals[i] ?? '', 46 + i * 58, 46, 52, 40, i >= vals.length ? 'dim' : i === on ? tone : 'plain', i < vals.length ? `[${i}]` : undefined)),
    label('size', `size ${vals.length}`, 60, 106, 90, 'active'), label('room', `room for ${room}`, 170, 106, 100),
  ];
  return {
    title: 'How a vector grows', lang: 'cpp', height: 140,
    code: ['vector<int> v = {12, 9};', 'v.push_back(14);', 'v.push_back(7);', 'cout << v.size() << endl;', 'v.pop_back();', 'cout << v.back() << endl;'],
    frames: [
      { say: 'A vector starts like an array: two values side by side.', line: 1, nodes: s([12, 9], 2) },
      { say: 'push_back(14) needs a third place, but there is no room left.', line: 2, nodes: s([12, 9], 2, 1, 'bad') },
      { say: 'So the vector takes a bigger area, often twice as big, and moves the old values there. You do nothing.', line: 2, nodes: s([12, 9], 4, 0, 'warm') },
      { say: 'Now 14 goes to the end.', line: 2, nodes: s([12, 9, 14], 4, 2) },
      { say: 'push_back(7) is fast, because a free place is waiting. That is why adding is O(1) on average.', line: 3, nodes: s([12, 9, 14, 7], 4, 3) },
      { say: 'size() tells how many values there are, and not how much room there is.', line: 4, nodes: s([12, 9, 14, 7], 4), out: ['4'] },
      { say: 'pop_back() removes the last value. The last one is now 14.', line: 6, nodes: s([12, 9, 14], 4, 2, 'good'), out: ['4', '14'] },
    ],
    ask: ask('v has 3 values. Which is the last valid index?', ['2', '3', '4'], 'The first value is at index 0.', 'The indexes are 0, 1 and 2: always size() - 1 for the last one.'),
  };
})();

export const cppVirtual: Film = (() => {
  const s = (on: string, tone: Tone = 'active', obj = true): { nodes: Node[]; edges: Edge[] } => ({
    nodes: [box('p', obj ? '●' : '-', 18, 80, 56, 34, 'plain', 'Pet *p'), box('pet', 'Pet: ...', 200, 16, 104, 34, on === 'pet' ? tone : 'plain'), box('dog', 'Dog: Woof', 200, 120, 104, 34, on === 'dog' ? tone : 'plain'), ...(obj ? [box('o', 'Dog', 104, 80, 66, 34, on === 'o' ? 'active' : 'warm', 'object')] : [])],
    edges: [{ from: 'dog', to: 'pet', tone: 'dim' }, ...(obj ? [{ from: 'p', to: 'o' } as Edge] : []), ...(on === 'dog' && obj ? [{ from: 'o', to: 'dog', tone: 'good' } as Edge] : [])],
  });
  return {
    title: 'virtual asks the real object', lang: 'cpp', height: 165,
    code: ['struct Pet {', '  virtual void speak() { cout << "..." << endl; }', '};', 'struct Dog : Pet {', '  void speak() override { cout << "Woof" << endl; }', '};', '', 'Dog d;', 'Pet *p = &d;', 'p->speak();'],
    frames: [
      { say: 'Pet and Dog both have speak(). Dog is made from Pet and replaces its version.', line: 5, ...s('', 'plain', false) },
      { say: 'p is a Pet pointer, but the object it points to is a Dog. That is allowed: a Dog is a Pet.', line: 9, ...s('o') },
      { say: 'The call is p->speak(). Without virtual, C++ looks only at the type of p, and Pet’s version runs.', line: 10, ...s('pet', 'warm') },
      { say: 'But speak is virtual. So while the program runs, C++ looks at the real object, and that is a Dog.', line: 10, ...s('o') },
      { say: 'Dog’s speak() runs and prints Woof. One call, and each kind of pet answers in its own way.', line: 10, ...s('dog', 'good'), out: ['Woof'] },
    ],
    ask: ask('You take the word virtual (and override) away. What is printed?', ['...', 'Woof', 'Nothing, it is an error'], 'Without virtual, only the type of the pointer counts. What type is p?', 'p is a Pet pointer, so Pet’s own speak() runs.'),
  };
})();

export const cppMap: Film = (() => {
  const w = [...'toast'];
  const s = (i: number, m: Record<string, number>, hot = '', tone: Tone = 'active'): Node[] => [
    ...row('w', w, 12, { w: 42, tone: (k) => (k === i ? 'active' : k < i ? 'dim' : 'plain') }),
    panel('m', 'seen', 30, 72, 260, 84),
    ...Object.keys(m).sort().map((k, j) => box(`m${k}`, m[k], 46 + j * 60, 110, 48, 34, k === hot ? tone : 'plain', k)),
  ];
  return {
    title: 'Counting with a map', lang: 'cpp', height: 165,
    code: ['map<char, int> seen;', 'for (char c : string("toast"))', '  seen[c]++;', 'for (auto &[c, n] : seen)', '  cout << c << n << " ";', 'cout << endl;'],
    frames: [
      { say: 'How often is each letter in “toast”? The map seen will hold letter and count. It starts empty.', line: 1, nodes: s(-1, {}) },
      { say: 'The first letter is t. The key t is not there yet, so the map makes it with 0, and ++ turns it into 1.', line: 3, nodes: s(0, { t: 1 }, 't') },
      { say: 'The same happens for o.', line: 3, nodes: s(1, { t: 1, o: 1 }, 'o') },
      { say: 'And for a. Look at the order: a map always keeps its keys sorted.', line: 3, nodes: s(2, { t: 1, o: 1, a: 1 }, 'a') },
      { say: 's is new too.', line: 3, nodes: s(3, { t: 1, o: 1, a: 1, s: 1 }, 's') },
      { say: 't is already there, so its count goes up to 2. No new key is made.', line: 3, nodes: s(4, { t: 2, o: 1, a: 1, s: 1 }, 't', 'good') },
      { say: 'The loop goes through the keys in order. This one small idea answers many coding round questions.', line: 5, nodes: s(5, { t: 2, o: 1, a: 1, s: 1 }), out: ['a1 o1 s1 t2'] },
    ],
    ask: ask('You only want to know whether the letter z is there. What is safe?', ['seen.count(\'z\')', 'seen[\'z\']', 'seen[\'z\']++'], 'What did the map do when it met a key that was not there?', 'seen[\'z\'] would make a new key with 0. count only looks.'),
  };
})();
