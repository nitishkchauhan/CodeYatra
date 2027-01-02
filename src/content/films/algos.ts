// Films for algorithms. The frames come from running each algorithm, so the picture always matches the code.
import { ask, box, cellX, label, panel, ptr, row, vars, type Edge, type Film, type Frame, type Node, type Tone } from './stage';

export const recursion = (lang: 'python' | 'cpp'): Film => {
  const py = lang === 'python';
  const calls = (n: number, ret: Record<number, string> = {}, tone: (k: number) => Tone = (k) => (k === n ? 'active' : 'plain')): Node[] => {
    const out: Node[] = [];
    for (let k = 4; k >= n; k--) {
      const y = 148 - (4 - k) * 36;
      out.push(box(`f${k}`, `fact(${k})`, 40, y, 90, 30, tone(k)));
      out.push(label(`w${k}`, ret[k] ?? (k === n ? 'running' : `waits: ${k} × ?`), 142, y + 6, 150, ret[k] ? 'good' : k === n ? 'active' : 'plain'));
    }
    return out;
  };
  return {
    title: 'Recursion: calls wait in a stack', lang, height: 190,
    code: py
      ? ['def fact(n):', '    if n == 1:', '        return 1', '    return n * fact(n - 1)', '', 'print(fact(4))']
      : ['int fact(int n) {', '  if (n == 1)', '    return 1;', '  return n * fact(n - 1);', '}', '', 'cout << fact(4) << endl;'],
    frames: [
      { say: 'fact(4) should give 4 × 3 × 2 × 1. Watch the pile of calls grow.', line: py ? 6 : 7, nodes: calls(4) },
      { say: 'To answer, fact(4) needs fact(3). It pauses in the middle of its line and waits.', line: 4, nodes: calls(3) },
      { say: 'fact(3) needs fact(2), so it waits too. Each call keeps its own n.', line: 4, nodes: calls(2) },
      { say: 'fact(2) needs fact(1). Four calls are open at the same time.', line: 4, nodes: calls(1) },
      { say: 'n is 1. This is the base case: it answers at once, without another call.', line: 3, nodes: calls(1, { 1: 'returns 1' }) },
      { say: 'Now the answers travel back. fact(2) wakes up and works out 2 × 1 = 2.', line: 4, nodes: calls(2, { 2: '2 × 1 = 2' }) },
      { say: 'fact(3) gets that 2, and works out 3 × 2 = 6.', line: 4, nodes: calls(3, { 3: '3 × 2 = 6' }) },
      { say: 'fact(4) gets the 6, and works out 4 × 6 = 24. The stack is empty again.', line: 4, nodes: calls(4, { 4: '4 × 6 = 24' }), out: ['24'] },
    ],
    ask: py
      ? ask('What happens if you remove the base case?', ['Calls pile up until Python raises RecursionError', 'It returns 0', 'It runs faster'], 'What stopped the stack from growing in the film?', 'Nothing would stop the calls. Python gives up at about 1,000 waiting calls.')
      : ask('What happens if you remove the base case?', ['Calls pile up until the program crashes', 'It returns 0', 'It runs faster'], 'What stopped the stack from growing in the film?', 'Nothing would stop the calls. The stack runs out of room, and this is called a stack overflow.'),
  };
};

export const bigO: Film = (() => {
  const s = (n: number): Node[] => {
    const rows: [string, number, string][] = [['O(1)', 1, '1'], ['O(log n)', Math.ceil(Math.log2(n)), String(Math.ceil(Math.log2(n)))], ['O(n)', n, String(n)], ['O(n²)', n * n, String(n * n)]];
    return [
      ...rows.flatMap(([name, v, t], i) => {
        const w = Math.max(6, Math.min(168, v * 2.6));
        return [label(`l${i}`, name, 8, 32 + i * 34, 64), box(`b${i}`, '', 78, 29 + i * 34, w, 24, v * 2.6 > 168 ? 'bad' : i < 2 ? 'good' : i === 2 ? 'active' : 'warm'), label(`t${i}`, t, 78 + w + 2, 32 + i * 34, 66)];
      }),
      label('n', `n = ${n} items`, 100, 4, 120, 'active'),
    ];
  };
  return {
    title: 'How fast does the work grow?', height: 170,
    frames: [
      { say: 'Each bar is the number of steps a program takes. With only 4 items they all look fine.', nodes: s(4) },
      { say: 'Double the data to 8. O(1) has not moved, and O(log n) grew by a single step.', nodes: s(8) },
      { say: 'O(n) doubled, from 4 to 8. But O(n²) went from 16 to 64: four times as much work.', nodes: s(8) },
      { say: 'At 16 items, O(n²) already needs 256 steps and runs off the chart.', nodes: s(16) },
      { say: 'At 64 items, O(log n) needs 6 steps and O(n²) needs 4,096.', nodes: s(64) },
      { say: 'Big-O is about this shape: what happens to the work when the data grows.', nodes: s(64) },
    ],
    ask: ask('An O(n²) program takes 1 second for 1,000 items. About how long for 2,000?', ['4 seconds', '2 seconds', '1 second'], 'In the film, what happened to O(n²) when the data doubled?', 'Twice the data means 2 × 2 = 4 times the steps.'),
  };
})();

export const linearSearch: Film = (() => {
  const v = [7, 3, 9, 4, 8];
  const s = (i: number, found = false) => [...row('v', v, 40, { w: 46, index: true, tone: (k) => (k === i ? (found ? 'good' : 'active') : k < i ? 'dim' : 'plain') }), ptr('i', 5, Math.max(0, i), 80, { w: 46 })];
  const frames: Frame[] = [{ say: 'We are looking for 4. The list is in no order, so there is no clever place to start.', line: 5, nodes: row('v', v, 40, { w: 46, index: true }) }];
  for (let i = 0; i < 4; i++) frames.push(v[i] === 4 ? { say: `Position ${i} holds 4. Found it, so return ${i} straight away.`, line: 4, nodes: s(i, true), out: ['3'] } : { say: `Is ${v[i]} equal to 4? No. Move on.`, line: 3, nodes: s(i) });
  frames.push({ say: 'It took 4 looks. The worst case is when the item is last, or not there at all: n looks for n items.', nodes: s(3, true), out: ['3'] });
  return {
    title: 'Linear search: one by one', lang: 'python', code: ['def find(items, target):', '    for i in range(len(items)):', '        if items[i] == target:', '            return i', 'print(find([7, 3, 9, 4, 8], 4))'], height: 120, frames,
    ask: ask('In a list of 1,000 items, how many looks prove that an item is missing?', ['1,000', '500', '10'], 'Could it be hiding in the last position?', 'You must look at every item before you can say it is not there.'),
  };
})();

export const binarySearch: Film = (() => {
  const v = [4, 9, 13, 21, 28, 35, 42];
  const W = { w: 38, gap: 5 };
  const s = (lo: number, hi: number, mid = -1, found = false) => [
    ...row('v', v, 34, { ...W, index: true, tone: (k) => (k === mid ? (found ? 'good' : 'active') : k < lo || k > hi ? 'dim' : 'plain') }),
    ptr('low', 7, lo, 74, { ...W, tone: 'warm' }), ptr('high', 7, hi, lo === hi ? 102 : 74, { ...W, tone: 'warm' }), ...(mid >= 0 ? [ptr('mid', 7, mid, lo === hi ? 130 : 108, { ...W })] : []),
  ];
  const frames: Frame[] = [{ say: 'The list is sorted, and we want 28. low and high mark the part where it could still be.', line: 1, nodes: s(0, 6) }];
  let [lo, hi] = [0, 6];
  while (lo <= hi) {
    const mid = (lo + hi) >> 1;
    if (v[mid] === 28) {
      frames.push({ say: `The middle is position ${mid}, and it holds 28. Found in 3 looks.`, line: 5, nodes: s(lo, hi, mid, true), out: ['4'] });
      break;
    }
    frames.push({ say: `Look at the middle: (${lo} + ${hi}) // 2 = ${mid}. It holds ${v[mid]}.`, line: 4, nodes: s(lo, hi, mid) });
    if (v[mid] < 28) {
      frames.push({ say: `${v[mid]} is too small, and everything to its left is smaller still. Move low to ${mid + 1}.`, line: 7, nodes: s(mid + 1, hi) });
      lo = mid + 1;
    } else {
      frames.push({ say: `${v[mid]} is too big, so throw away everything from here to the right. Move high to ${mid - 1}.`, line: 9, nodes: s(lo, mid - 1) });
      hi = mid - 1;
    }
  }
  frames.push({ say: 'Each look throws away half of what is left. A million items need only about 20 looks.', nodes: s(4, 4, 4, true), out: ['4'] });
  return {
    title: 'Binary search: halve it every time', lang: 'python', code: ['items = [4, 9, 13, 21, 28, 35, 42]', 'low, high = 0, 6', 'while low <= high:', '    mid = (low + high) // 2', '    if items[mid] == 28: break', '    if items[mid] < 28:', '        low = mid + 1', '    else:', '        high = mid - 1', 'print(mid)'], height: 162, frames,
    ask: ask('What must be true before you can use binary search?', ['The list is sorted', 'The list has an odd length', 'The item is in the list'], 'Why were we allowed to throw away the left half?', 'Only in a sorted list does one look tell you which half to drop.'),
  };
})();

export const bubbleSort: Film = (() => {
  const a = [5, 2, 4, 1];
  const s = (v: number[], i: number, j: number, tone: Tone, done: number) => row('v', v, 40, { w: 48, gap: 10, ids: v, tone: (k) => (k === i || k === j ? tone : k >= v.length - done ? 'good' : 'plain') });
  const frames: Frame[] = [{ say: 'Bubble sort looks at two neighbours at a time. If the left one is bigger, they swap.', line: 1, nodes: s(a, -1, -1, 'plain', 0) }];
  for (let pass = 0; pass < 3; pass++) {
    for (let j = 0; j < 3 - pass; j++) {
      if (a[j] > a[j + 1]) {
        const [x, y] = [a[j], a[j + 1]];
        if (pass === 0) frames.push({ say: `Compare ${x} and ${y}. ${x} is bigger, so they must swap.`, line: 4, nodes: s(a, j, j + 1, 'active', pass) });
        [a[j], a[j + 1]] = [y, x];
        frames.push({ say: pass === 0 ? `Swapped. ${x} has moved one place to the right.` : `${x} is bigger than ${y}. Swap them.`, line: 5, nodes: s(a, j, j + 1, 'warm', pass) });
      } else frames.push({ say: `${a[j]} and ${a[j + 1]} are already in order. Leave them.`, line: 4, nodes: s(a, j, j + 1, 'active', pass) });
    }
    frames.push({ say: pass === 0 ? 'End of round one. The biggest number, 5, has bubbled to the end and is done.' : pass === 1 ? 'Round two puts 4 in its place.' : 'Sorted.', line: 2, nodes: s(a, -1, -1, 'plain', pass === 2 ? 4 : pass + 1), ...(pass === 2 ? { line: 6, out: ['[1, 2, 4, 5]'] } : {}) });
  }
  return {
    title: 'Bubble sort: big values float right', lang: 'python', code: ['a = [5, 2, 4, 1]', 'for done in range(3):', '    for j in range(3 - done):', '        if a[j] > a[j+1]:', '            a[j], a[j+1] = a[j+1], a[j]', 'print(a)'], height: 110, frames,
    ask: ask('After the first full round, what do you know for sure?', ['The biggest value is in the last place', 'The smallest value is in the first place', 'The whole list is sorted'], 'Which number kept being swapped to the right?', 'The biggest value wins every comparison, so one round carries it to the end.'),
  };
})();

const merging = (a: number[], b: number[]): { i: number; j: number; out: number[]; took: string }[] => {
  const steps = [{ i: 0, j: 0, out: [] as number[], took: '' }];
  let [i, j] = [0, 0];
  const out: number[] = [];
  while (i < a.length && j < b.length) {
    const left = a[i] <= b[j];
    const say = left ? `${a[i]} or ${b[j]}? ${a[i]} is smaller, so take it from the left.` : `${a[i]} or ${b[j]}? ${b[j]} is smaller, so take it from the right.`;
    out.push(left ? a[i++] : b[j++]);
    steps.push({ i, j, out: [...out], took: say });
  }
  return steps;
};

export const mergeTwo: Film = (() => {
  const [a, b] = [[1, 4, 9], [2, 3, 10]];
  const s = (i: number, j: number, out: number[]): Node[] => {
    const at = (k: 'a' | 'b', v: number, n: number, taken: boolean, head: boolean): Node => (taken ? box(`${k}${v}`, v, cellX(6, out.indexOf(v), 42), 118, 42, 36, 'good') : box(`${k}${v}`, v, (k === 'a' ? 14 : 170) + n * 48, 34, 42, 36, head ? 'active' : 'plain'));
    return [label('la', 'a', 14, 6, 42), label('lb', 'b', 170, 6, 42), label('lo', 'out', 139, 92, 42), ...a.map((v, n) => at('a', v, n, out.includes(v), n === i)), ...b.map((v, n) => at('b', v, n, out.includes(v), n === j))];
  };
  const st = merging(a, b);
  const frames: Frame[] = st.map((x, k) => ({ say: k ? x.took : 'Two lists, each already sorted. The smallest value overall must be at the front of one of them.', line: k ? (a.includes(x.out.at(-1)!) ? 5 : 7) : 2, nodes: s(x.i, x.j, x.out) }));
  const all = [...st.at(-1)!.out, ...a.slice(st.at(-1)!.i), ...b.slice(st.at(-1)!.j)];
  frames.push({ say: 'One list is empty. What is left in the other is already in order, so add it as it is.', line: 8, nodes: s(3, 3, all), out: ['[1, 2, 3, 4, 9, 10]'] });
  return {
    title: 'Merging two sorted lists', lang: 'python', code: ['a, b = [1, 4, 9], [2, 3, 10]', 'out, i, j = [], 0, 0', 'while i < len(a) and j < len(b):', '    if a[i] <= b[j]:', '        out.append(a[i]); i += 1', '    else:', '        out.append(b[j]); j += 1', 'print(out + a[i:] + b[j:])'], height: 165, frames,
    ask: ask('To merge two lists of 500 items, at most how many comparisons are needed?', ['About 1,000', 'About 250,000', 'About 10'], 'Every comparison puts one item into its final place.', 'Each comparison places one item, so it is at most one per item: O(n).'),
  };
})();

export const mergeSort: Film = (() => {
  const xs: Record<number, number> = { 5: 0, 1: 1, 4: 2, 2: 3 };
  const s = (groups: number[][], y: number, tone: (g: number) => Tone = () => 'plain', g = 16): Node[] => {
    const n = groups.flat().length;
    const total = n * 44 + (n - groups.length) * 4 + (groups.length - 1) * g;
    let x = (320 - total) / 2;
    return groups.flatMap((gr, gi) => {
      const out = gr.map((v, k) => box(`v${xs[v]}`, v, x + k * 48, y, 44, 38, tone(gi)));
      x += gr.length * 48 - 4 + g;
      return out;
    });
  };
  return {
    title: 'Merge sort: split, then merge', height: 150,
    frames: [
      { say: 'Four numbers to sort: 5, 1, 4, 2. Merge sort does not compare anything yet.', nodes: s([[5, 1, 4, 2]], 16) },
      { say: 'It splits the list in half…', nodes: s([[5, 1], [4, 2]], 42, () => 'active', 34) },
      { say: '…and splits again, until each piece has one number. A single number is already sorted.', nodes: s([[5], [1], [4], [2]], 68, () => 'warm', 26) },
      { say: 'Now it merges in pairs. 1 is smaller than 5, so 1 goes first.', nodes: s([[1, 5], [4], [2]], 68, (g) => (g === 0 ? 'active' : 'warm'), 30) },
      { say: 'The same on the right: 2, then 4. We have two sorted pairs.', nodes: s([[1, 5], [2, 4]], 90, () => 'active', 34) },
      { say: 'Last merge. Compare only the two front numbers each time: 1, then 2, then 4, then 5.', nodes: s([[1, 2, 4, 5]], 104, () => 'good') },
      { say: 'Splitting takes log n levels, and each level looks at all n numbers. That is O(n log n), for any input.', nodes: s([[1, 2, 4, 5]], 104, () => 'good') },
    ],
    ask: ask('With 8 numbers, how many times do you halve to reach single numbers?', ['3', '8', '4'], '8 becomes 4, and then?', '8, 4, 2, 1: three halvings, because log₂ 8 is 3.'),
  };
})();

export const twoPointers: Film = (() => {
  const v = [2, 5, 8, 11, 15];
  const s = (l: number, r: number, t: Tone = 'active'): Node[] => [...row('v', v, 24, { w: 48, tone: (k) => (k === l || k === r ? t : k < l || k > r ? 'dim' : 'plain') }), ptr('left', 5, l, 64, { w: 48 }), ptr('right', 5, r, 64, { w: 48 }), box('sum', `${v[l]} + ${v[r]} = ${v[l] + v[r]}`, 90, 108, 140, 34, t === 'good' ? 'good' : 'warm')];
  const frames: Frame[] = [{ say: 'The list is sorted. Find two numbers that add up to 16. Start with one pointer at each end.', line: 2, nodes: s(0, 4) }];
  let [l, r] = [0, 4];
  while (v[l] + v[r] !== 16) {
    const sum = v[l] + v[r];
    if (sum > 16) {
      r--;
      frames.push({ say: `${sum} is too big. The only way to make it smaller is to move right one step left.`, line: 7, nodes: s(l, r) });
    } else {
      l++;
      frames.push({ say: `${sum} is too small. Move left one step right, to a bigger number.`, line: 5, nodes: s(l, r) });
    }
  }
  frames.push({ say: '5 + 11 is 16. Found it.', line: 8, nodes: s(l, r, 'good'), out: ['5 11'] });
  frames.push({ say: 'We checked 3 pairs, not all 10. Each step drops one number for good, so the work is O(n).', line: 8, nodes: s(l, r, 'good'), out: ['5 11'] });
  return {
    title: 'Two pointers close in', lang: 'python', code: ['v = [2, 5, 8, 11, 15]', 'left, right = 0, 4', 'while v[left] + v[right] != 16:', '    if v[left] + v[right] < 16:', '        left += 1', '    else:', '        right -= 1', 'print(v[left], v[right])'], height: 152, frames,
    ask: ask('Why does this need a sorted list?', ['So moving a pointer surely makes the sum bigger or smaller', 'So both pointers start at 0', 'So there are no repeated numbers'], 'When the sum was too big, how did we know which pointer to move?', 'In sorted order, moving left always raises the sum and moving right always lowers it.'),
  };
})();

export const slidingWindow: Film = (() => {
  const v = [3, 8, 2, 9, 4];
  const s = (i: number, sum: number, best: number, out = -1): Node[] => [
    panel('win', '', cellX(5, i, 48) - 5, 24, 3 * 48 + 2 * 6 + 10, 58, 'active'),
    ...row('v', v, 34, { w: 48, tone: (k) => (k === out ? 'bad' : k >= i && k < i + 3 ? 'active' : 'plain') }),
    ...vars({ sum, best }, 120, [], 70),
  ];
  return {
    title: 'Slide the window, do not rebuild it', lang: 'python', code: ['v = [3, 8, 2, 9, 4]', 'total = sum(v[:3])', 'best = total', 'for i in range(3, 5):', '    total += v[i] - v[i - 3]', '    best = max(best, total)', 'print(best)'], height: 168,
    frames: [
      { say: 'Which three neighbours have the biggest sum? Add the first three: 3 + 8 + 2 = 13.', line: 2, nodes: s(0, 13, 13) },
      { say: 'Now slide one place. We could add up three numbers again, but 8 and 2 are still inside.', line: 4, nodes: s(0, 13, 13) },
      { say: 'So only fix the ends: 9 comes in and 3 goes out. 13 + 9 − 3 = 19.', line: 5, nodes: s(1, 19, 13, 0) },
      { say: '19 beats 13, so best becomes 19.', line: 6, nodes: s(1, 19, 19) },
      { say: 'Slide again: 4 comes in and 8 goes out. 19 + 4 − 8 = 15.', line: 5, nodes: s(2, 15, 19, 1) },
      { say: '15 does not beat 19, and the window has reached the end. The answer is 19.', line: 7, nodes: s(2, 15, 19), out: ['19'] },
    ],
    ask: ask('With a window of 1,000 numbers, how much work is one slide?', ['One add and one subtract', '1,000 adds', '500 adds'], 'How many numbers actually changed when the window moved?', 'Only the two ends change, whatever the size. That is why the whole scan is O(n).'),
  };
})();

export const prefixSums: Film = (() => {
  const v = [4, 2, 7, 3];
  const p = [0, 4, 6, 13, 16];
  const s = (n: number, hv: number[] = [], hp: number[] = []): Node[] => [...v.map((x, i) => box(`v${i}`, x, cellX(5, i, 48) + 27, 24, 48, 34, hv.includes(i) ? 'active' : 'plain', `day ${i + 1}`)), ...p.slice(0, n).map((x, i) => box(`p${i}`, x, cellX(5, i, 48), 100, 48, 34, hp.includes(i) ? 'active' : 'warm', `p[${i}]`))];
  return {
    title: 'Add up once, answer many times', lang: 'python', code: ['sales = [4, 2, 7, 3]', 'p = [0]', 'for s in sales:', '    p.append(p[-1] + s)', 'print(p)', 'print(p[3] - p[1])'], height: 145,
    frames: [
      { say: 'Sales for four days. People will keep asking for the total between two days.', line: 1, nodes: s(0) },
      { say: 'First build running totals. Start with 0: nothing sold yet.', line: 2, nodes: s(1, [], [0]) },
      { say: 'p[1] is 0 + 4, and p[2] is 4 + 2. Each one is the last total plus one more day.', line: 4, nodes: s(3, [0, 1], [1, 2]) },
      { say: 'Carry on to the end. This takes one pass, O(n).', line: 5, nodes: s(5), out: ['[0, 4, 6, 13, 16]'] },
      { say: 'How much on days 2 and 3? Take the total up to day 3, which is 13…', line: 6, nodes: s(5, [1, 2], [3]), out: ['[0, 4, 6, 13, 16]'] },
      { say: '…and take away everything before day 2, which is 4. 13 − 4 = 9, and 2 + 7 is 9.', line: 6, nodes: s(5, [1, 2], [1, 3]), out: ['[0, 4, 6, 13, 16]', '9'] },
      { say: 'Every question is now one subtraction, O(1), even over a million days.', line: 6, nodes: s(5), out: ['[0, 4, 6, 13, 16]', '9'] },
    ],
    ask: ask('Which gives the total of days 3 and 4?', ['p[4] - p[2]', 'p[4] - p[3]', 'p[3] + p[4]'], 'Take the total up to day 4, then remove everything before day 3.', 'p[4] − p[2] = 16 − 6 = 10, which is 7 + 3.'),
  };
})();

export const hashing: Film = (() => {
  const names = ['Ava', 'Reed', 'Mia'];
  const h = (n: string) => n.length % 4;
  const s = (placed: string[], on = '', tone: Tone = 'active', formula = ''): Node[] => [
    ...[0, 1, 2, 3].map((i) => panel(`b${i}`, '', 60, 8 + i * 38, 62 + (i === 3 && placed.length > 2 ? 62 : 0), 32, on && h(on) === i ? 'warm' : 'plain')),
    ...[0, 1, 2, 3].map((i) => label(`bl${i}`, String(i), 30, 15 + i * 38, 24)),
    ...placed.map((n) => {
      const same = names.slice(0, names.indexOf(n)).filter((m) => h(m) === h(n)).length;
      return box(`n${n}`, n, 66 + same * 62, 11 + h(n) * 38, 50, 26, n === on ? tone : 'plain');
    }),
    ...(formula ? [label('f', formula, 176, 46, 136, 'active')] : []),
  ];
  return {
    title: 'How a hash table finds things fast', height: 165,
    frames: [
      { say: 'Four empty slots. To store a name, we do not search for a free one. We calculate where it goes.', nodes: s([]) },
      { say: 'Our simple hash is the length of the name, then the remainder after dividing by 4. Ava: 3 letters, slot 3.', nodes: s(['Ava'], 'Ava', 'active', '3 % 4 = 3') },
      { say: 'Reed: 4 letters, and 4 % 4 is 0. It goes in slot 0.', nodes: s(['Ava', 'Reed'], 'Reed', 'active', '4 % 4 = 0') },
      { say: 'Mia also has 3 letters, so it gets slot 3 as well. Two keys in one slot is a collision.', nodes: s(names, 'Mia', 'bad', '3 % 4 = 3') },
      { say: 'That is fine. The slot keeps a short chain of both names.', nodes: s(names, 'Mia', 'warm') },
      { say: 'To find Reed, run the same sum: slot 0. Go straight there. Nobody else is checked.', nodes: s(names, 'Reed', 'good', '4 % 4 = 0') },
      { say: 'That is why dict and set lookups are O(1) on average. Real hash functions spread keys out so chains stay short.', nodes: s(names) },
    ],
    ask: ask('What would make this table slow?', ['Every key landing in the same slot', 'Having four slots', 'Looking up the same key twice'], 'When did one slot hold more than one name?', 'With everything in one slot, a lookup walks one long chain: O(n).'),
  };
})();

export const stackBrackets: Film = (() => {
  const t = [...'([)]'];
  const s = (i: number, st: string[], tone: Tone = 'active', note = ''): Node[] => [
    ...row('t', t, 24, { w: 44, tone: (k) => (k === i ? tone : k < i ? 'dim' : 'plain') }),
    panel('st', 'stack', 110, 76, 100, 106), ...st.map((c, k) => box(`s${k}`, c, 135, 146 - k * 34, 50, 30, k === st.length - 1 ? 'warm' : 'plain')),
    ...(note ? [label('note', note, 212, 120, 104, tone === 'bad' ? 'bad' : 'active')] : []),
  ];
  return {
    title: 'Matching brackets with a stack', height: 190,
    frames: [
      { say: 'Is ( [ ) ] correct? There are two of each kind, so counting would say yes. A stack knows better.', nodes: s(-1, []) },
      { say: 'An opening bracket is pushed on top of the stack. It waits for its partner.', nodes: s(0, ['('], 'active', 'push (') },
      { say: 'Another opening bracket goes on top of it.', nodes: s(1, ['(', '['], 'active', 'push [') },
      { say: 'Now a closing ). The top of the stack must be its partner. Look: the top is [.', nodes: s(2, ['(', '['], 'active', 'top is [') },
      { say: 'They do not match. The bracket opened last must be closed first, so this text is wrong.', nodes: s(2, ['(', '['], 'bad', 'no match') },
      { say: 'Last in, first out. Undo buttons and function calls work in the same way.', nodes: s(2, ['(', '['], 'bad') },
    ],
    ask: ask('You reach the end with no mismatch, but ( is still on the stack. Is the text correct?', ['No, a bracket was never closed', 'Yes, nothing failed', 'Only if it is the first one'], 'What is that bracket still waiting for?', 'The stack must be empty at the end. Anything left was never closed.'),
  };
})();

export const queue: Film = (() => {
  const s = (q: string[], served = '', hot = ''): Node[] => [
    label('front', 'front', 74, 18, 56, 'active'), ...q.map((n, i) => box(`q${n}`, n, 78 + i * 62, 50, 54, 38, n === hot ? 'active' : i === 0 ? 'warm' : 'plain')),
    ...(served ? [box(`q${served}`, served, 8, 50, 54, 38, 'good')] : []),
  ];
  return {
    title: 'A queue serves in order', lang: 'python', code: ['from collections import deque', 'q = deque(["Ava", "Reed"])', 'q.append("Mia")', 'print(q.popleft())', 'print(q.popleft())', 'print(list(q))'], height: 110,
    frames: [
      { say: 'Two people are waiting at the counter. Ava came first, so Ava is at the front.', line: 2, nodes: s(['Ava', 'Reed']) },
      { say: 'Mia arrives and joins at the back. That is append.', line: 3, nodes: s(['Ava', 'Reed', 'Mia'], '', 'Mia') },
      { say: 'popleft serves the person at the front. Ava leaves first.', line: 4, nodes: s(['Reed', 'Mia'], 'Ava'), out: ['Ava'] },
      { say: 'Next is Reed. First in, first out.', line: 5, nodes: s(['Mia'], 'Reed'), out: ['Ava', 'Reed'] },
      { say: 'Only Mia is left.', line: 6, nodes: s(['Mia']), out: ['Ava', 'Reed', "['Mia']"] },
      { say: 'A deque does both ends in O(1). With a plain list, pop(0) makes everyone behind shift forward: O(n).', line: 6, nodes: s(['Mia']), out: ['Ava', 'Reed', "['Mia']"] },
    ],
    ask: ask('If this was a stack, who would leave first after Mia arrives?', ['Mia', 'Ava', 'Reed'], 'A stack serves the last one in.', 'A stack is last in, first out. A queue is first in, first out.'),
  };
})();

export const reverseList: Film = (() => {
  const s = (rev: number, prev: number, head: number, tone: (k: number) => Tone = () => 'plain'): Pick<Frame, 'nodes' | 'edges'> => {
    const W = { w: 50, gap: 44 };
    const p = (name: string, i: number, y: number, t: Tone) => (i >= 0 && i < 3 ? [ptr(name, 3, i, y, { ...W, tone: t })] : [label(`ptr-${name}`, `${name} = None`, name === 'prev' ? 10 : 210, y + 6, 100, t)]);
    const edges: Edge[] = [];
    for (let i = 0; i < 3; i++) {
      if (i < rev) { if (i > 0) edges.push({ from: `v${i}`, to: `v${i - 1}`, tone: 'good' }); } else if (i < 2) edges.push({ from: `v${i}`, to: `v${i + 1}` });
    }
    return { nodes: [...row('v', [1, 2, 3], 24, { ...W, tone }), ...p('prev', prev, 66, 'good'), ...p('head', head, 96, 'active')], edges };
  };
  return {
    title: 'Reversing a linked list', lang: 'python', code: ['class Node:', '    def __init__(self, v, n=None):', '        self.v, self.next = v, n', 'head = Node(1, Node(2, Node(3)))', 'prev = None', 'while head:', '    after = head.next', '    head.next = prev', '    prev, head = head, after', 'print(prev.v, prev.next.v)'], height: 130,
    frames: [
      { say: 'Each node points to the next. We want every arrow to point the other way, without making a new list.', line: 4, ...s(0, -1, 0) },
      { say: 'Two pointers walk along. prev is the part already reversed: nothing yet.', line: 5, ...s(0, -1, 0) },
      { say: 'Before changing node 1, remember where node 2 is. If we lose that arrow, we lose the rest of the list.', line: 7, ...s(0, -1, 0, (k) => (k === 1 ? 'warm' : 'plain')) },
      { say: 'Turn the arrow: node 1 now points to prev, which is None. It will be the new end.', line: 8, ...s(1, -1, 0, (k) => (k === 0 ? 'active' : 'plain')) },
      { say: 'Step both pointers forward.', line: 9, ...s(1, 0, 1) },
      { say: 'The same again: node 2 now points back to node 1, and both pointers move on.', line: 9, ...s(2, 1, 2, (k) => (k === 1 ? 'active' : 'plain')) },
      { say: 'Node 3 points back to node 2. head has run off the end, so the loop stops.', line: 9, ...s(3, 2, 3, (k) => (k === 2 ? 'active' : 'plain')) },
      { say: 'prev is the new front: 3, 2, 1. One pass and no extra list: O(n) time, O(1) space.', line: 10, ...s(3, 2, 3, () => 'good'), out: ['3 2'] },
    ],
    ask: ask('Why is after = head.next the first line in the loop?', ['head.next is about to be overwritten', 'It makes the loop faster', 'It counts the nodes'], 'What does the next line do to head.next?', 'Once head.next = prev runs, the way forward is lost unless you saved it.'),
  };
})();
