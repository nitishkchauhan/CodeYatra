// Films for trees, graphs and dynamic programming.
import { ask, box, cellX, circle, label, row, type Edge, type Film, type Frame, type Node, type Tone } from './stage';

type At = Record<string, [number, number]>;
const TREE: At = { '8': [160, 26], '4': [90, 76], '12': [230, 76], '2': [50, 128], '6': [130, 128], '14': [270, 128] };
const TEDGE: [string, string][] = [['8', '4'], ['8', '12'], ['4', '2'], ['4', '6'], ['12', '14']];
const tree = (tone: (k: string) => Tone, hide: string[] = []): Pick<Frame, 'nodes' | 'edges'> => ({
  nodes: Object.entries(TREE).filter(([k]) => !hide.includes(k)).map(([k, [x, y]]) => circle(`t${k}`, k, x, y, tone(k))),
  edges: TEDGE.filter(([a, b]) => !hide.includes(a) && !hide.includes(b)).map(([a, b]) => ({ from: `t${a}`, to: `t${b}`, arrow: false })),
});

export const inorder: Film = (() => {
  const order = ['2', '4', '6', '8', '12', '14'];
  const f = (say: string, n: number, on: string, line?: number): Frame => {
    const t = tree((k) => (k === on ? 'active' : order.indexOf(k) < n ? 'good' : 'plain'));
    return { say, line, edges: t.edges, nodes: [...t.nodes, ...order.slice(0, n).map((k, i) => box(`o${k}`, k, cellX(6, i, 38), 156, 38, 28, 'good'))] };
  };
  return {
    title: 'Walking a tree: left, node, right', lang: 'python', code: ['def walk(node):', '    if node is None: return', '    walk(node.left)', '    print(node.value)', '    walk(node.right)'], height: 192,
    frames: [
      f('Start at the root, 8. The rule at every node is: left side first, then the node itself, then the right side.', 0, '8', 3),
      f('8 has a left child, so 8 must wait. Go to 4, which must wait too.', 0, '4', 3),
      f('2 has no left child, so visit 2 itself. It is the first one out.', 1, '2', 4),
      f('2 is finished, so go back up to 4. Its left side is done, so now visit 4.', 2, '4', 4),
      f('Then the right side of 4, which is 6.', 3, '6', 4),
      f('The whole left side of 8 is finished. At last, visit 8.', 4, '8', 4),
      f('The same rule on the right side: 12 has no left child, so visit it, then 14.', 6, '14', 4),
      f('Look at the order: 2, 4, 6, 8, 12, 14. In a search tree, an in-order walk gives sorted values.', 6, '', 4),
    ],
    ask: ask('If you print the node before walking left, which value comes first?', ['8', '2', '4'], 'Where does the walk begin?', 'That is a pre-order walk. The root, 8, is printed first.'),
  };
})();

export const bstInsert: Film = (() => {
  const s = (on: string, done: string[], probe?: [number, number], placed = false): Pick<Frame, 'nodes' | 'edges'> => {
    const t = tree((k) => (k === on ? 'active' : done.includes(k) ? 'warm' : 'plain'));
    return { edges: [...t.edges!, ...(placed ? [{ from: 't12', to: 'new', arrow: false, tone: 'good' } as Edge] : [])], nodes: [...t.nodes, ...(probe ? [circle('new', '10', probe[0], probe[1], placed ? 'good' : 'bad')] : [])] };
  };
  return {
    title: 'Adding to a search tree', height: 158,
    frames: [
      { say: 'In a binary search tree, everything on the left is smaller and everything on the right is bigger. Let us add 10.', ...s('', [], [40, 26]) },
      { say: 'Start at the root. 10 is bigger than 8, so go right. The whole left side can be ignored.', ...s('8', [], [204, 26]) },
      { say: 'At 12, 10 is smaller, so go left.', ...s('12', ['8'], [274, 76]) },
      { say: '12 has no left child. That empty place is where 10 belongs.', ...s('', ['8', '12'], [194, 128], true) },
      { say: 'Two comparisons were enough. Searching for 10 later follows the same path.', ...s('', ['8', '12'], [194, 128], true) },
      { say: 'In a balanced tree each step drops about half the values, so it is O(log n). If you add sorted values, the tree becomes one long line and that is lost.', ...s('', [], [194, 128], true) },
    ],
    ask: ask('Where would 5 go?', ['Left of 6', 'Right of 2', 'Left of 2'], 'Start at 8 each time: smaller goes left, bigger goes right.', '5 < 8 go left, 5 > 4 go right, 5 < 6 go left. That place is empty.'),
  };
})();

export const heapPush: Film = (() => {
  const P: [number, number][] = [[160, 22], [100, 64], [220, 64], [66, 108], [134, 108], [190, 108]];
  const s = (v: number[], hot: number[], tone: Tone = 'active'): Pick<Frame, 'nodes' | 'edges'> => ({
    nodes: [...v.map((x, i) => circle(`h${x}`, x, P[i][0], P[i][1], hot.includes(i) ? tone : 'plain')), ...v.map((x, i) => box(`a${x}`, x, cellX(6, i, 38), 152, 38, 28, hot.includes(i) ? tone : 'plain', String(i)))],
    edges: v.slice(1).map((x, i) => ({ from: `h${v[i >> 1]}`, to: `h${x}`, arrow: false })),
  });
  return {
    title: 'A heap keeps the smallest on top', height: 188,
    frames: [
      { say: 'In a min-heap every parent is smaller than its children. It is stored as a plain list, level by level.', ...s([3, 7, 5, 12, 9], []) },
      { say: 'Push 1. It first goes in the next free place, at the end of the list.', ...s([3, 7, 5, 12, 9, 1], [5]) },
      { say: 'Its parent is at (5 − 1) // 2 = 2, and holds 5. 1 is smaller, so the rule is broken.', ...s([3, 7, 5, 12, 9, 1], [2, 5], 'bad') },
      { say: 'Swap them. 1 moves up one level.', ...s([3, 7, 1, 12, 9, 5], [2, 5], 'warm') },
      { say: 'The parent is now 3. 1 is smaller again, so swap once more.', ...s([1, 7, 3, 12, 9, 5], [0, 2], 'warm') },
      { say: '1 is at the top, and every parent is smaller than its children again.', ...s([1, 7, 3, 12, 9, 5], [0], 'good') },
      { say: 'It climbed one level at a time, so a push is O(log n). Reading the smallest is O(1).', ...s([1, 7, 3, 12, 9, 5], [0], 'good') },
    ],
    ask: ask('Is the list inside a heap fully sorted?', ['No, only each parent and child are in order', 'Yes, from small to big', 'Yes, from big to small'], 'Read the boxes at the bottom from left to right.', '1, 7, 3, 12, 9, 5 is not sorted. A heap only promises the smallest on top.'),
  };
})();

const G: At = { A: [44, 74], B: [120, 32], C: [120, 116], D: [200, 32], E: [200, 116], F: [276, 74] };
const GE: [string, string][] = [['A', 'B'], ['A', 'C'], ['B', 'D'], ['C', 'E'], ['D', 'F'], ['E', 'F']];
const graph = (tone: (k: string) => Tone, hot: string[] = [], extra: Node[] = []): Pick<Frame, 'nodes' | 'edges'> => ({
  nodes: [...Object.entries(G).map(([k, [x, y]]) => circle(`g${k}`, k, x, y, tone(k))), ...extra],
  edges: GE.map(([a, b]) => ({ from: `g${a}`, to: `g${b}`, arrow: false, tone: hot.includes(a + b) ? 'good' : 'plain' })),
});

export const bfs: Film = (() => {
  const s = (say: string, cur: string, seen: string, q: string, hot: string[], note: string): Frame => ({ say, ...graph((k) => (k === cur ? 'active' : q.includes(k) ? 'warm' : seen.includes(k) ? 'good' : 'plain'), hot, [label('ql', 'queue', 30, 156, 50), ...[...q].map((k, i) => box(`q${k}`, k, 90 + i * 44, 150, 36, 30, 'warm')), label('note', note, 210, 156, 104, 'active')]) });
  return {
    title: 'BFS spreads out in rings', height: 188,
    frames: [
      s('Six metro stations. What is the fewest stops from A to F? Put A in a queue.', '', 'A', 'A', [], 'distance 0'),
      s('Take A out. Its neighbours B and C join the queue. They are 1 stop away.', 'A', 'A', 'BC', ['AB', 'AC'], 'distance 1'),
      s('Take B, the one that has waited longest. Its new neighbour D joins at the back.', 'B', 'AB', 'CD', ['AB', 'AC', 'BD'], 'distance 2'),
      s('Take C next, not D. Everything 1 stop away is finished before anything 2 stops away.', 'C', 'ABC', 'DE', ['AB', 'AC', 'BD', 'CE'], 'distance 2'),
      s('Take D. Its neighbour F joins, 3 stops from A.', 'D', 'ABCD', 'EF', ['AB', 'AC', 'BD', 'CE', 'DF'], 'distance 3'),
      s('Take E. Its neighbour F is already seen, so it is not added again. Marking seen nodes prevents endless loops.', 'E', 'ABCDE', 'F', ['AB', 'AC', 'BD', 'CE', 'DF'], ''),
      s('Take F. BFS reached it along a shortest path: 3 stops.', 'F', 'ABCDEF', '', ['AB', 'BD', 'DF'], '3 stops'),
    ],
    ask: ask('Why does BFS find the fewest stops?', ['It finishes each distance before starting the next', 'It always goes to the nearest letter', 'It tries every path'], 'Why was C taken before D?', 'The queue serves nodes in order of distance, so the first time you reach a node is the shortest way.'),
  };
})();

export const dfs: Film = (() => {
  const s = (say: string, cur: string, seen: string, hot: string[]): Frame => ({ say, ...graph((k) => (k === cur ? 'active' : seen.includes(k) ? 'good' : 'plain'), hot, [label('pl', 'visited', 24, 156, 60), ...[...seen].map((k, i) => box(`v${k}`, k, 92 + i * 37, 150, 32, 30, k === cur ? 'active' : 'good'))]) });
  return {
    title: 'DFS goes deep first', height: 188,
    frames: [
      s('The same map, another way to explore. DFS follows one path as far as it can.', '', '', []),
      s('Start at A and mark it as visited.', 'A', 'A', []),
      s('Take the first neighbour, B. C has to wait.', 'B', 'AB', ['AB']),
      s('Do not go back for C. Go deeper, from B to D.', 'D', 'ABD', ['AB', 'BD']),
      s('And deeper again, to F.', 'F', 'ABDF', ['AB', 'BD', 'DF']),
      s('From F go to E, and from E to C.', 'C', 'ABDFEC', ['AB', 'BD', 'DF', 'EF', 'CE']),
      s('C’s neighbours are all visited. Now the calls return, back along the path to A, and nothing is left.', 'A', 'ABDFEC', ['AB', 'BD', 'DF', 'EF', 'CE']),
      s('Every node was visited once. But C was reached after 5 steps, when it is next door to A. For the shortest path, use BFS.', '', 'ABDFEC', ['AB', 'BD', 'DF', 'EF', 'CE']),
    ],
    ask: ask('Which tool remembers the way back in DFS?', ['A stack (or the calls of recursion)', 'A queue', 'A sorted list'], 'The last place you entered is the first one you return from.', 'Last in, first out: that is a stack, and recursion gives you one for free.'),
  };
})();

export const topo: Film = (() => {
  const P: At = { Maths: [56, 36], C: [56, 112], DSA: [160, 74], ML: [264, 36], Web: [264, 112] };
  const E: [string, string][] = [['Maths', 'DSA'], ['C', 'DSA'], ['DSA', 'ML'], ['DSA', 'Web']];
  const s = (say: string, done: string[], counts: Record<string, number>, hot = ''): Frame => ({
    say, nodes: [...Object.entries(P).map(([k, [x, y]]) => box(`n${k}`, k, x - 34, y - 15, 68, 30, done.includes(k) ? 'good' : k === hot ? 'active' : counts[k] === 0 ? 'warm' : 'plain', done.includes(k) ? undefined : `needs ${counts[k]}`)), ...done.map((k, i) => box(`o${k}`, k, 10 + i * 61, 150, 56, 28, 'good'))],
    edges: E.filter(([a]) => !done.includes(a)).map(([a, b]) => ({ from: `n${a}`, to: `n${b}` })),
  });
  return {
    title: 'Topological sort: what can I do now?', height: 186,
    frames: [
      s('An arrow means “finish this first”. DSA needs both Maths and C. In which order can you study?', [], { Maths: 0, C: 0, DSA: 2, ML: 1, Web: 1 }),
      s('Count the arrows coming in. Maths and C need 0, so they can be taken now.', [], { Maths: 0, C: 0, DSA: 2, ML: 1, Web: 1 }),
      s('Take Maths. Its arrow disappears, and DSA now needs only 1.', ['Maths'], { C: 0, DSA: 1, ML: 1, Web: 1 }),
      s('Take C. DSA drops to 0, so it is ready.', ['Maths', 'C'], { DSA: 0, ML: 1, Web: 1 }),
      s('Take DSA. That frees both ML and Web.', ['Maths', 'C', 'DSA'], { ML: 0, Web: 0 }),
      s('Take them in any order. Every course came after the ones it needs.', ['Maths', 'C', 'DSA', 'ML', 'Web'], {}),
    ],
    ask: ask('Two courses need each other. What happens?', ['Neither ever reaches 0, so no order exists', 'They are taken together', 'The first one wins'], 'Which one could you take first?', 'That is a cycle. Both always need 1, so the algorithm stops with courses left over.'),
  };
})();

export const kruskal: Film = (() => {
  const P: At = { A: [60, 34], B: [260, 34], C: [60, 124], D: [260, 124] };
  const E: [string, string, number, number, number][] = [['A', 'C', 1, 20, 70], ['B', 'D', 2, 276, 70], ['A', 'B', 3, 150, 8], ['A', 'D', 4, 178, 66], ['C', 'D', 5, 150, 132]];
  const s = (say: string, kept: number[], on = 0, bad = false): Frame => ({
    say, nodes: [...Object.entries(P).map(([k, [x, y]]) => circle(`k${k}`, k, x, y, E.some(([a, b, c]) => kept.includes(c) && (a === k || b === k)) ? 'good' : 'plain')), ...E.map(([, , c, x, y]) => label(`w${c}`, String(c), x, y, 20, kept.includes(c) ? 'good' : c === on ? (bad ? 'bad' : 'active') : 'plain'))],
    edges: E.map(([a, b, c]) => ({ from: `k${a}`, to: `k${b}`, arrow: false, tone: kept.includes(c) ? 'good' : c === on ? (bad ? 'bad' : 'active') : 'dim' })),
  });
  return {
    title: 'The cheapest way to connect everyone', height: 158,
    frames: [
      s('Four villages and five possible roads, each with a cost. Connect everyone for the least money.', []),
      s('Kruskal’s idea: look at the cheapest road first. It costs 1 and joins A and C. Build it.', [1], 1),
      s('Next is 2, joining B and D. They were not connected, so build it.', [1, 2], 2),
      s('Next is 3, joining A and B. This connects the two groups.', [1, 2, 3], 3),
      s('Next is 4, from A to D. But you can already go from A to B to D. It would only make a loop, so skip it.', [1, 2, 3], 4, true),
      s('Four villages need only three roads. The total is 1 + 2 + 3 = 6, and we can stop.', [1, 2, 3]),
    ],
    ask: ask('How many roads are in a spanning tree of 10 villages?', ['9', '10', '45'], 'In the film, 4 villages needed 3 roads.', 'n places always need exactly n − 1 connections, with no loops.'),
  };
})();

export const backtracking: Film = (() => {
  const P: Record<string, [number, number]> = { '': [160, 24], a: [90, 74], '-': [230, 74], ab: [52, 126], 'a-': [124, 126], '-b': [196, 126], '--': [268, 126] };
  const T: Record<string, string> = { '': '{ }', a: '{a}', '-': '{ }', ab: '{a,b}', 'a-': '{a}', '-b': '{b}', '--': '{ }' };
  const keys = Object.keys(P);
  const s = (say: string, shown: string[], on: string, done: string[]): Frame => ({
    say, nodes: [...shown.map((k) => box(`n${k}`, T[k], P[k][0] - 28, P[k][1] - 14, 56, 28, k === on ? 'active' : done.includes(k) ? 'good' : 'plain')), label('l1', 'take a?', 10, 42, 60), label('l2', 'take b?', 10, 94, 60)],
    edges: shown.filter((k) => k).map((k) => ({ from: `n${k.slice(0, -1)}`, to: `n${k}`, arrow: false, tone: on.startsWith(k) ? 'active' : 'plain' })),
  });
  return {
    title: 'Backtracking: choose, explore, undo', height: 152,
    frames: [
      s('List every group you can make from a and b. For each letter there are two choices: take it or leave it.', [''], '', []),
      s('Choose a. Now we hold {a}.', ['', 'a'], 'a', []),
      s('Then choose b as well. No letters are left, so {a, b} is one answer.', ['', 'a', 'ab'], 'ab', ['ab']),
      s('Go back one step and undo the last choice: put b down. We hold {a} again.', ['', 'a', 'ab'], 'a', ['ab']),
      s('This time leave b. {a} is the second answer.', ['', 'a', 'ab', 'a-'], 'a-', ['ab', 'a-']),
      s('Both choices below a are finished, so undo a too, and leave it this time.', ['', 'a', 'ab', 'a-', '-'], '-', ['ab', 'a-']),
      s('The same two choices for b give {b} and the empty group.', keys, '--', ['ab', 'a-', '-b', '--']),
      s('Four answers, 2 × 2, and none was missed or repeated. Sudoku and the N-queens puzzle are solved like this.', keys, '', ['ab', 'a-', '-b', '--']),
    ],
    ask: ask('How many groups can you make from 4 letters?', ['16', '8', '4'], 'Each extra letter doubles the number of answers.', '2 × 2 × 2 × 2 = 16, because every letter is either in or out.'),
  };
})();

export const memoization: Film = (() => {
  const P: Record<string, [number, number]> = { f5: [170, 22], f4: [110, 62], f3b: [240, 62], f3: [70, 102], f2b: [156, 102], f2: [36, 142], f1: [104, 142] };
  const N: Record<string, string> = { f5: 'f(5)', f4: 'f(4)', f3b: 'f(3)', f3: 'f(3)', f2b: 'f(2)', f2: 'f(2)', f1: 'f(1)' };
  const up: Record<string, string> = { f4: 'f5', f3b: 'f5', f3: 'f4', f2b: 'f4', f2: 'f3', f1: 'f3' };
  const s = (say: string, shown: string[], on: string[], good: string[], notes: string[], line?: number, tone: Tone = 'active', out?: string[]): Frame => ({
    say, line, out, nodes: [...shown.map((k) => box(`n${k}`, N[k], P[k][0] - 24, P[k][1] - 13, 48, 26, on.includes(k) ? tone : good.includes(k) ? 'good' : 'plain')), ...notes.map((t, i) => box(`m${t.split('=')[0]}`, t, 246, 92 + i * 25, 62, 22, 'warm')), ...(notes.length ? [] : [])],
    edges: shown.filter((k) => up[k]).map((k) => ({ from: `n${up[k]}`, to: `n${k}`, arrow: false })),
  });
  return {
    title: 'Remember answers, do not redo them', lang: 'python', code: ['memo = {}', 'def f(n):', '    if n <= 2: return 1', '    if n in memo: return memo[n]', '    memo[n] = f(n - 1) + f(n - 2)', '    return memo[n]', '', 'print(f(5))'], height: 168,
    frames: [
      s('Each Fibonacci number is the sum of the two before it. So f(5) asks for f(4) and f(3).', ['f5'], ['f5'], [], [], 8),
      s('f(4) is worked out first. It asks for f(3), which asks for f(2) and f(1).', ['f5', 'f4', 'f3', 'f2', 'f1'], ['f2', 'f1'], [], [], 3),
      s('f(2) and f(1) are both 1, so f(3) is 2. Write that down in memo before returning.', ['f5', 'f4', 'f3', 'f2', 'f1'], ['f3'], ['f2', 'f1'], ['f3=2'], 5),
      s('f(4) also needs f(2), which is 1. So f(4) is 2 + 1 = 3. Write it down too.', ['f5', 'f4', 'f3', 'f2', 'f1', 'f2b'], ['f4'], ['f2', 'f1', 'f3', 'f2b'], ['f3=2', 'f4=3'], 5),
      s('Now f(5) asks for f(3) again. Without memo we would build that whole branch a second time.', ['f5', 'f4', 'f3', 'f2', 'f1', 'f2b', 'f3b'], ['f3b'], ['f2', 'f1', 'f3', 'f2b', 'f4'], ['f3=2', 'f4=3'], 4, 'warm'),
      s('But f(3) is in memo. Read 2 and return at once.', ['f5', 'f4', 'f3', 'f2', 'f1', 'f2b', 'f3b'], ['f3b'], ['f2', 'f1', 'f3', 'f2b', 'f4'], ['f3=2', 'f4=3'], 4, 'good'),
      s('f(5) = 3 + 2 = 5. For f(40), this is the difference between about 40 additions and over 100 million calls.', ['f5', 'f4', 'f3', 'f2', 'f1', 'f2b', 'f3b'], ['f5'], ['f2', 'f1', 'f3', 'f2b', 'f4', 'f3b'], ['f3=2', 'f4=3', 'f5=5'], 6, 'good', ['5']),
    ],
    ask: ask('When does memoization help?', ['When the same smaller problem comes up again and again', 'Whenever a function is recursive', 'Only for Fibonacci numbers'], 'What made the second f(3) special?', 'It pays only when answers are reused. If every sub-problem is new, there is nothing to reuse.'),
  };
})();

export const dpCoins: Film = (() => {
  const coins = [1, 3, 4];
  const best = [0];
  const W = { w: 36, gap: 5 };
  const s = (n: number, from: number[] = [], done = false): Node[] => [...row('d', best.slice(0, n + 1), 30, { ...W, index: true, tone: (i) => (i === n ? (done ? 'good' : 'active') : from.includes(i) ? 'warm' : 'plain') }).map((b, i) => ({ ...b, x: cellX(7, i, W.w, W.gap) })), label('c', 'coins: 1, 3, 4', 100, 80, 120)];
  const frames: Frame[] = [{ say: 'Coins of 1, 3 and 4. What is the fewest coins that make 6? Start small: 0 needs 0 coins.', line: 2, nodes: s(0) }];
  for (let a = 1; a <= 6; a++) {
    const opts = coins.filter((c) => c <= a).map((c) => best[a - c] + 1);
    best.push(Math.min(...opts));
    if (a === 2) frames.push({ say: 'Amount 1: one coin. Amount 2: a coin of 1, plus the best for 1. That is 2 coins.', line: 6, nodes: s(2, [1]) });
    if (a === 4) frames.push({ say: 'Amount 3 is a single coin, and so is amount 4.', line: 6, nodes: s(4, [0]) });
    if (a === 5) frames.push({ say: 'Amount 5: the last coin could be 1, 3 or 4, so look back at 4, 2 and 1. The best is 1 + 1 = 2 coins.', line: 6, nodes: s(5, [4, 2, 1]) });
    if (a === 6) frames.push({ say: 'Amount 6: look back at 5, 3 and 2, which hold 2, 1 and 2. The smallest is at 3, so 1 + 1 = 2.', line: 6, nodes: s(6, [5, 3, 2]) });
  }
  frames.push({ say: '6 is 3 + 3. Taking the biggest coin first would give 4 + 1 + 1: three coins. The table checked every option.', line: 7, nodes: s(6, [3], true), out: ['2'] });
  frames.push({ say: 'Each box was filled once, from boxes already done. That is dynamic programming with a table.', line: 7, nodes: s(6, [], true), out: ['2'] });
  return {
    title: 'Filling a table, small to big', lang: 'python', code: ['coins = [1, 3, 4]', 'best = [0]', 'for a in range(1, 7):', '    options = [best[a - c]', '               for c in coins if c <= a]', '    best.append(min(options) + 1)', 'print(best[6])'], height: 110, frames,
    ask: ask('Which boxes do you need to fill in amount 7?', ['6, 4 and 3', 'Only 6', 'All of them'], 'Take away each coin, 1, 3 and 4, from 7.', '7 − 1 = 6, 7 − 3 = 4 and 7 − 4 = 3. Add one coin to the smallest of those.'),
  };
})();

export const dpGrid: Film = (() => {
  const g: number[][] = [];
  for (let r = 0; r < 3; r++) g.push([0, 1, 2, 3].map((c) => (r === 0 || c === 0 ? 1 : 0)));
  for (let r = 1; r < 3; r++) for (let c = 1; c < 4; c++) g[r][c] = g[r - 1][c] + g[r][c - 1];
  const s = (fill: (r: number, c: number) => boolean, on: [number, number] | null, from: [number, number][] = [], tone: Tone = 'active'): Node[] => g.flatMap((R, r) => R.map((v, c) => box(`g${r}${c}`, fill(r, c) ? v : '', 62 + c * 50, 12 + r * 46, 44, 40, on && on[0] === r && on[1] === c ? tone : from.some(([a, b]) => a === r && b === c) ? 'warm' : 'plain')));
  const before = (R: number, C: number) => (r: number, c: number) => r === 0 || c === 0 || r < R || (r === R && c <= C);
  return {
    title: 'Counting paths in a grid', lang: 'python', code: ['w = [[1] * 4 for _ in range(3)]', 'for r in range(1, 3):', '    for c in range(1, 4):', '        w[r][c] = w[r-1][c] + w[r][c-1]', 'print(w[2][3])'], height: 154,
    frames: [
      { say: 'Walk from the top left to the bottom right, moving only right or down. How many different paths are there?', nodes: s(() => false, [0, 0]) },
      { say: 'The top row can be reached in only one way: keep going right. The first column: keep going down.', line: 1, nodes: s((r, c) => r === 0 || c === 0, null) },
      { say: 'For this box, your last move came from above or from the left. So add those two: 1 + 1 = 2.', line: 4, nodes: s(before(1, 1), [1, 1], [[0, 1], [1, 0]]) },
      { say: 'The next one: 1 from above, 2 from the left. That makes 3.', line: 4, nodes: s(before(1, 2), [1, 2], [[0, 2], [1, 1]]) },
      { say: 'Finish the row, then start the next. Every box you need is already filled in.', line: 4, nodes: s(before(2, 1), [2, 1], [[1, 1], [2, 0]]) },
      { say: 'The last box: 4 from above plus 6 from the left is 10.', line: 4, nodes: s(before(2, 3), [2, 3], [[1, 3], [2, 2]], 'good') },
      { say: 'Ten paths, and we never walked a single one. Twelve small sums replaced all that work.', line: 5, nodes: s(before(2, 3), [2, 3], [], 'good'), out: ['10'] },
    ],
    ask: ask('A wall blocks one box. What number goes in it?', ['0', '1', 'Leave it as it was'], 'How many paths can go through a wall?', 'No path passes through it, so it adds 0 to the boxes after it.'),
  };
})();

export const greedy: Film = (() => {
  const M: [string, number, number][] = [['A', 9, 11], ['B', 10, 15], ['C', 11, 13], ['D', 12, 14], ['E', 14, 16]];
  const X = (h: number) => 24 + (h - 9) * 38;
  const s = (say: string, keep: string, bad: string, on: string): Frame => ({ say, nodes: [...M.map(([k, a, b], i) => box(`m${k}`, k, X(a), 26 + i * 30, (b - a) * 38 - 4, 24, keep.includes(k) ? 'good' : bad.includes(k) ? 'dim' : k === on ? 'active' : 'plain')), ...[9, 11, 13, 15].map((h) => label(`h${h}`, `${h}:00`, X(h) - 18, 4, 44))] });
  return {
    title: 'Greedy: take what ends first', height: 182,
    frames: [
      s('One meeting room and five requests. Fit in as many meetings as possible.', '', '', ''),
      s('The rule: always pick the meeting that ends first. That is A, ending at 11.', 'A', '', ''),
      s('B started at 10, while A is still running, so B is out.', 'A', 'B', ''),
      s('Next to end is C, from 11 to 13. The room is free at 11, so take it.', 'AC', 'B', ''),
      s('D starts at 12 and clashes with C. Skip it.', 'AC', 'BD', ''),
      s('E starts at 14 and the room is free. Take it. Three meetings fit, and no plan can do better.', 'ACE', 'BD', ''),
      s('Ending early leaves the most room for the rest. Greedy never goes back on a choice, so the rule itself must be right.', 'ACE', 'BD', ''),
    ],
    ask: ask('Why not pick the meeting that starts first?', ['It might be very long and block the rest', 'It is harder to calculate', 'Two meetings cannot start together'], 'Imagine the first meeting runs from 9 to 17.', 'An early start says nothing about when the room is free again. The end time does.'),
  };
})();
