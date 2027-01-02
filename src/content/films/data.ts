// Films for SQL and Git.
import { ask, box, circle, label, panel, type Edge, type Film, type Frame, type Node, type Tone } from './stage';

/** A small table: each row keeps its id, so a row can slide to a new place. */
const table = (key: string, head: string[], rows: { id: string; cells: (string | number)[]; y: number; tone?: Tone }[], x: number, w: number[], y = 8): Node[] => {
  const at = (c: number) => x + w.slice(0, c).reduce((a, b) => a + b + 3, 0);
  return [...head.map((h, c) => label(`${key}h${h}${c}`, h, at(c), y, w[c])), ...rows.flatMap((r) => r.cells.map((v, c) => box(`${key}${r.id}${c}`, v, at(c), r.y, w[c], 24, r.tone ?? 'plain')))];
};

// The same five bookings every SQL lesson uses.
const B: [number, number, string, number][] = [[1, 12951, 'Ava', 2], [2, 22436, 'Reed', 1], [3, 12951, 'Kaden', 3], [4, 12627, 'Megan', 1], [5, 22436, 'Ava', 2]];

export const sqlWhere: Film = (() => {
  const keep = (n: number) => B[n][3] >= 2;
  const s = (upTo: number, only = false): Node[] => table('b', ['id', 'passenger', 'seats'], B.flatMap((r, i) => (only && !keep(i) ? [] : [{ id: String(r[0]), cells: [r[0], r[2], r[3]], y: 30 + (only ? [0, 2, 4].indexOf(i) : i) * 28, tone: (i < upTo ? (keep(i) ? 'good' : 'dim') : i === upTo ? 'active' : 'plain') as Tone }])), 55, [44, 96, 60]);
  return {
    title: 'WHERE tests one row at a time', lang: 'sql', code: ['SELECT passenger, seats', 'FROM bookings', 'WHERE seats >= 2;'], height: 178,
    frames: [
      { say: 'FROM comes first: take every row of the bookings table.', line: 2, nodes: s(-1) },
      { say: 'Row 1 has 2 seats. Is 2 at least 2? Yes, so keep it.', line: 3, nodes: s(0) },
      { say: 'Row 2 has 1 seat. No, so it is dropped.', line: 3, nodes: s(1) },
      { say: 'The same question for every other row: 3 yes, 1 no, 2 yes.', line: 3, nodes: s(5) },
      { say: 'Only the rows that answered yes go on.', line: 3, nodes: s(5, true) },
      { say: 'Last, SELECT picks the columns to show. The table itself has not changed.', line: 1, nodes: s(5, true), out: ['Ava | 2', 'Kaden | 3', 'Ava | 2'] },
    ],
    ask: ask('How many rows does WHERE seats > 2 keep?', ['1', '3', '2'], 'Is 2 more than 2?', 'Only Kaden’s booking has more than 2 seats. >= also keeps the rows with exactly 2.'),
  };
})();

export const sqlGroup: Film = (() => {
  const order = ['Ava', 'Kaden', 'Megan', 'Reed'];
  const flat = (tone: Tone = 'plain') => table('b', ['passenger', 'seats'], B.map((r, i) => ({ id: String(r[0]), cells: [r[2], r[3]], y: 30 + i * 28, tone })), 70, [96, 60]);
  const yOf: Record<number, number> = { 1: 30, 5: 56, 3: 92, 4: 126, 2: 160 };
  const grouped = (sum: boolean) => [...table('b', ['passenger', 'seats'], B.map((r) => ({ id: String(r[0]), cells: [r[2], r[3]], y: yOf[r[0]], tone: 'warm' as Tone })), 20, [90, 50]), ...(sum ? [label('sh', 'SUM(seats)', 210, 8, 90), ...order.map((n, i) => box(`s${n}`, [4, 3, 1, 1][i], 230, [43, 92, 126, 160][i], 50, 24, 'good'))] : [])];
  return {
    title: 'GROUP BY makes piles', lang: 'sql', code: ['SELECT passenger, SUM(seats)', 'FROM bookings', 'GROUP BY passenger', 'ORDER BY passenger;'], height: 192,
    frames: [
      { say: 'Five bookings. How many seats has each passenger booked in total?', line: 2, nodes: flat() },
      { say: 'GROUP BY passenger puts rows with the same name in one pile. Ava has two rows, so Ava’s pile has two.', line: 3, nodes: grouped(false) },
      { say: 'SUM then works on each pile separately. For Ava: 2 + 2 = 4.', line: 1, nodes: grouped(true) },
      { say: 'Each pile becomes exactly one row of the answer. Five rows went in, four came out.', line: 1, nodes: [label('h1', 'passenger', 70, 8, 96), label('h2', 'SUM(seats)', 176, 8, 90), ...order.flatMap((n, i) => [box(`o${n}`, n, 70, 34 + i * 34, 96, 26, 'good'), box(`s${n}`, [4, 3, 1, 1][i], 195, 34 + i * 34, 50, 26, 'good')])], out: ['Ava | 4', 'Kaden | 3', 'Megan | 1', 'Reed | 1'] },
      { say: 'So you can only SELECT the grouped column or a total. A pile has no single booking id to show.', line: 1, nodes: [label('h1', 'passenger', 70, 8, 96), label('h2', 'SUM(seats)', 176, 8, 90), ...order.flatMap((n, i) => [box(`o${n}`, n, 70, 34 + i * 34, 96, 26, 'good'), box(`s${n}`, [4, 3, 1, 1][i], 195, 34 + i * 34, 50, 26, 'good')])], out: ['Ava | 4', 'Kaden | 3', 'Megan | 1', 'Reed | 1'] },
    ],
    ask: ask('What does GROUP BY train_id give on this table?', ['3 rows, one for each train', '5 rows, one for each booking', '1 row'], 'How many different train numbers are there: 12951, 22436, 12951, 12627, 22436?', 'One row per pile, and there are three different trains.'),
  };
})();

const T: [number, string][] = [[12951, 'Royal'], [22436, 'Valley'], [12301, 'Harbour']];
const J = B.slice(0, 3);
const joinScene = (on: number, pairs: number, left = false): Pick<Frame, 'nodes' | 'edges'> => {
  const match = J.map((b) => T.findIndex((t) => t[0] === b[1]));
  return {
    nodes: [
      ...table('t', ['trains.id', 'name'], T.map((t, i) => ({ id: String(t[0]), cells: t, y: 30 + i * 34, tone: (left && i === 2 ? 'bad' : match[on] === i ? 'active' : 'plain') as Tone })), 6, [62, 72]),
      ...table('b', ['train_id', 'who'], J.map((b, i) => ({ id: String(b[0]), cells: [b[1], b[2]], y: 30 + i * 34, tone: (i === on ? 'active' : i < pairs ? 'good' : 'plain') as Tone })), 186, [62, 62]),
    ],
    edges: J.flatMap((b, i) => (i < pairs || i === on ? [{ from: `t${b[1]}1`, to: `b${b[0]}0`, arrow: false, tone: i === on ? 'active' : 'good' } as Edge] : [])),
  };
};

export const sqlJoin: Film = {
  title: 'JOIN matches rows by key', height: 140,
  code: ['SELECT t.name, b.passenger', 'FROM trains t JOIN bookings b', 'ON b.train_id = t.id;'], lang: 'sql',
  frames: [
    { say: 'A booking stores only a train’s number, not its name. The name is in another table. (Three rows of each are shown.)', line: 2, ...joinScene(-1, 0) },
    { say: 'ON says which columns must be equal. Ava’s booking has train_id 12951. Look for that id: it is Royal.', line: 3, ...joinScene(0, 0) },
    { say: 'Reed’s booking has 22436. That matches Valley.', line: 3, ...joinScene(1, 1) },
    { say: 'Kaden’s booking matches Royal again. One train can match many bookings.', line: 3, ...joinScene(2, 2) },
    { say: 'Each matching pair becomes one row: Royal with Ava, Valley with Reed, Royal with Kaden.', line: 1, ...joinScene(-1, 3) },
    { say: 'Harbour has no booking, so a plain JOIN leaves it out completely.', line: 1, ...joinScene(-1, 3, true) },
  ],
  ask: ask('If Royal had 5 bookings, how many rows would Royal have in the result?', ['5', '1', '0'], 'How many rows did Royal get for its two bookings?', 'JOIN makes one row for every matching pair, so the train’s name repeats for each booking.'),
};

export const sqlLeftJoin: Film = (() => {
  const res = (n: number, hot = -1): Node[] => table('r', ['name', 'passenger'], ([['Royal', 'Ava'], ['Royal', 'Kaden'], ['Valley', 'Reed'], ['Harbour', 'NULL']] as [string, string][]).slice(0, n).map((c, i) => ({ id: String(i), cells: c, y: 30 + i * 28, tone: (i === hot ? 'bad' : 'good') as Tone })), 70, [84, 90]);
  return {
    title: 'LEFT JOIN keeps everyone on the left', height: 145, lang: 'sql', code: ['SELECT t.name, b.passenger', 'FROM trains t', 'LEFT JOIN bookings b', '  ON b.train_id = t.id;'],
    frames: [
      { say: 'The same two tables. This time we want every train, even one that nobody has booked.', line: 2, ...joinScene(-1, 0) },
      { say: 'Matching works as before. Royal matches two bookings and Valley matches one.', line: 4, ...joinScene(-1, 3) },
      { say: 'Harbour finds no match. A plain JOIN would drop it here.', line: 4, ...joinScene(-1, 3, true) },
      { say: 'The matched pairs become rows, as usual.', line: 1, nodes: res(3) },
      { say: 'LEFT JOIN keeps Harbour too, and fills the missing side with NULL.', line: 1, nodes: res(4, 3) },
      { say: 'So WHERE b.id IS NULL finds the trains with no bookings. Interviewers love this question.', line: 1, nodes: res(4, 3) },
    ],
    ask: ask('Which join answers “which students have never paid?”', ['students LEFT JOIN payments, then keep the NULLs', 'students JOIN payments', 'payments LEFT JOIN students'], 'The students you want have no row in payments. Which join still shows them?', 'Keep every student with LEFT JOIN, then pick the rows where the payment side is NULL.'),
  };
})();

export const sqlWindow: Film = (() => {
  const R: [string, string, number][] = [['Madrid', 'Royal', 2900], ['Madrid', 'Coastal', 850], ['Dublin', 'Valley', 1750], ['Dublin', 'Silver', 1200]];
  const s = (ranks: number, piles: boolean, on = -1): Node[] => [...table('w', ['from', 'name', 'fare', 'rank'], R.map((r, i) => ({ id: String(i), cells: [...r, i < ranks ? (i % 2) + 1 : ''], y: 32 + i * 30 + (piles && i > 1 ? 14 : 0), tone: (i === on ? 'active' : piles ? (i < 2 ? 'warm' : 'good') : 'plain') as Tone })), 22, [74, 74, 58, 48])];
  return {
    title: 'A window adds, it does not squash', lang: 'sql', code: ['SELECT from_city, name, fare,', '  RANK() OVER (PARTITION BY from_city', '    ORDER BY fare DESC) AS rank', 'FROM trains;'], height: 175,
    frames: [
      { say: 'We want each train’s rank by fare, but only among trains from the same city. Here are four of them.', line: 4, nodes: s(0, false) },
      { say: 'PARTITION BY from_city splits the rows into windows: Madrid and Dublin.', line: 2, nodes: s(0, true) },
      { say: 'Inside each window, ORDER BY fare DESC puts the dearest first, and RANK numbers them. Madrid: 1, 2.', line: 3, nodes: s(2, true, 1) },
      { say: 'In the next window the count starts again. Dublin: 1, 2.', line: 3, nodes: s(4, true, 3) },
      { say: 'All four rows are still here. GROUP BY would have left one row per city.', line: 1, nodes: s(4, true) },
    ],
    ask: ask('You need each row and its city’s average side by side. Which fits?', ['AVG(fare) OVER (PARTITION BY from_city)', 'GROUP BY from_city', 'WHERE from_city = AVG(fare)'], 'Which one keeps every row?', 'A window function keeps all the rows and adds the average as an extra column.'),
  };
})();

export const gitAreas: Film = (() => {
  const s = (say: string, line: number | undefined, files: [string, number, Tone][], commits: string[] = [], hot = ''): Frame => ({
    say, line,
    nodes: [panel('w', 'your folder', 6, 10, 98, 130), panel('s', 'staging area', 111, 10, 98, 130), panel('r', 'history', 216, 10, 98, 130), ...files.map(([n, at, tone], i) => box(`f${n}`, n, 13 + at * 105, 40 + (i % 3) * 32, 84, 26, tone)), ...commits.map((c, i) => box(`c${c}`, c, 224, 40 + i * 32, 82, 26, c === hot ? 'good' : 'plain'))],
  });
  return {
    title: 'Edit, stage, commit', lang: 'bash', code: ['git add menu.txt', 'git commit -m "Add menu"', 'git status'], height: 150,
    frames: [
      s('Git has three places. You edit in your folder, choose changes in the staging area, and save them in history.', undefined, []),
      s('You change two files. Git notices, but nothing is saved yet.', undefined, [['menu.txt', 0, 'bad'], ['notes.txt', 0, 'bad']]),
      s('git add menu.txt copies that change into the staging area. notes.txt is left alone.', 1, [['menu.txt', 1, 'warm'], ['notes.txt', 0, 'bad']]),
      s('Staging lets you choose exactly what goes into the next save.', 1, [['menu.txt', 1, 'warm'], ['notes.txt', 0, 'bad']]),
      s('git commit saves everything in the staging area as one point in history, with your message.', 2, [['notes.txt', 0, 'bad']].map(([a, b, c]) => [a, b, c] as [string, number, Tone]), ['Add menu'], 'Add menu'),
      s('The staging area is empty again. notes.txt is still waiting in your folder, as git status will tell you.', 3, [['notes.txt', 0, 'bad']].map(([a, b, c]) => [a, b, c] as [string, number, Tone]), ['Add menu']),
    ],
    ask: ask('You edit menu.txt again after git add. What does git commit save?', ['The version you added earlier', 'The newest version in your folder', 'Both versions'], 'What does commit look at: your folder or the staging area?', 'Commit saves what is staged. Run git add again to include the newer change.'),
  };
})();

const commit = (id: string, x: number, y: number, tone: Tone = 'plain') => circle(`c${id}`, id, x, y, tone, 15);

export const gitBranch: Film = (() => {
  const X = [44, 110, 176, 242];
  const tag = (n: string, x: number, y: number, tone: Tone) => box(`t${n}`, n, x - 34, y, 68, 24, tone);
  const f = (say: string, line: number | undefined, nodes: Node[], edges: [string, string][]): Frame => ({ say, line, nodes, edges: edges.map(([a, b]) => ({ from: `c${b}`, to: `c${a}` })) });
  const ab: [string, string][] = [['A', 'B']];
  return {
    title: 'A branch is a movable label', lang: 'bash', code: ['git switch -c offers', 'git commit -m "Add offers"', 'git switch main', 'git commit -m "Fix price"'], height: 170,
    frames: [
      f('Each circle is a commit, and it points back to the one before. main is just a label on the newest commit.', undefined, [commit('A', X[0], 62), commit('B', X[1], 62), tag('main', X[1], 90, 'active')], ab),
      f('git switch -c offers adds a second label at the same place. No files are copied. HEAD, where you are, moves to offers.', 1, [commit('A', X[0], 62), commit('B', X[1], 62), tag('main', X[1], 90, 'plain'), tag('offers', X[1], 14, 'active')], ab),
      f('Commit here, and only the label you are on moves. main stays at B.', 2, [commit('A', X[0], 62), commit('B', X[1], 62), commit('C', X[2], 62, 'good'), tag('main', X[1], 90, 'plain'), tag('offers', X[2], 14, 'active')], [...ab, ['B', 'C']]),
      f('Switch back to main. Your folder changes to look like B. The offers work is safe in C.', 3, [commit('A', X[0], 62), commit('B', X[1], 62, 'active'), commit('C', X[2], 62), tag('main', X[1], 90, 'active'), tag('offers', X[2], 14, 'plain')], [...ab, ['B', 'C']]),
      f('A commit on main now grows from B in its own direction. The two lines of work do not disturb each other.', 4, [commit('A', X[0], 62), commit('B', X[1], 62), commit('C', X[2], 62), commit('D', X[2], 112, 'good'), tag('main', X[2], 136, 'active'), tag('offers', X[2], 14, 'plain')], [...ab, ['B', 'C'], ['B', 'D']]),
    ],
    ask: ask('What does making a new branch copy?', ['Nothing: it only adds a label', 'Every file in the project', 'The whole history'], 'How many circles were added when offers was created?', 'A branch is a small label that points to a commit, which is why making one is instant.'),
  };
})();

export const gitMerge: Film = (() => {
  const tag = (n: string, x: number, y: number, tone: Tone) => box(`t${n}`, n, x - 34, y, 68, 24, tone);
  const base = (m: Tone = 'plain') => [commit('A', 40, 46), commit('B', 100, 46, m), commit('C', 160, 46), commit('D', 160, 100), tag('offers', 160, 4, 'plain')];
  const e: [string, string][] = [['A', 'B'], ['B', 'C'], ['B', 'D']];
  const f = (say: string, line: number | undefined, nodes: Node[], edges = e): Frame => ({ say, line, nodes, edges: edges.map(([a, b]) => ({ from: `c${b}`, to: `c${a}`, tone: b === 'M' ? 'good' : 'plain' })) });
  return {
    title: 'Merging brings two lines together', lang: 'bash', code: ['git switch main', 'git merge offers'], height: 150,
    frames: [
      f('The offers branch has commit C, and main has commit D. Both grew from B. Now we want offers in main.', undefined, [...base(), tag('main', 160, 122, 'active')]),
      f('First stand on the branch that should receive the work: main.', 1, [...base(), tag('main', 160, 122, 'active')]),
      f('Git finds B, the last commit both branches share, and compares each side with it.', 2, [...base('warm'), tag('main', 160, 122, 'active')]),
      f('If the two sides changed different lines, Git joins them by itself and makes a merge commit, M, with two parents.', 2, [...base(), commit('M', 236, 74, 'good'), tag('main', 236, 98, 'active')], [...e, ['C', 'M'], ['D', 'M']]),
      f('main has moved to M and holds both pieces of work. offers still points at C and can be deleted now.', 2, [...base(), commit('M', 236, 74), tag('main', 236, 98, 'active')], [...e, ['C', 'M'], ['D', 'M']]),
      f('If both sides changed the same line, Git cannot choose. It stops and asks you: that is a merge conflict.', 2, [commit('A', 40, 46), commit('B', 100, 46), commit('C', 160, 46, 'bad'), commit('D', 160, 100, 'bad'), label('q', 'same line changed', 184, 64, 120, 'bad')]),
    ],
    ask: ask('If main had no new commit after B, what would the merge do?', ['Just move the main label forward to C', 'Make a merge commit anyway', 'Cause a conflict'], 'Is there anything on main that needs joining with C?', 'That is a fast-forward: there is nothing to combine, so main slides along to C.'),
  };
})();

export const gitRemote: Film = (() => {
  const s = (say: string, line: number | undefined, me: string[], hub: string[], friend: string[], hot = ''): Frame => ({
    say, line, nodes: [panel('me', 'your laptop', 6, 10, 98, 140), panel('hub', 'GitHub', 111, 10, 98, 140), panel('fr', 'Reed’s laptop', 216, 10, 98, 140), ...([['m', me, 6], ['h', hub, 111], ['f', friend, 216]] as [string, string[], number][]).flatMap(([k, list, x]) => list.map((c, i) => box(`${k}${c}`, c, x + 24, 38 + i * 36, 50, 28, c === hot ? 'good' : 'plain')))],
    edges: [me, hub, friend].flatMap((list, k) => list.slice(1).map((c, i) => ({ from: `${'mhf'[k]}${list[i]}`, to: `${'mhf'[k]}${c}`, arrow: false }))),
  });
  return {
    title: 'Push and pull', lang: 'bash', code: ['git commit -m "Add menu"', 'git push', 'git pull'], height: 160,
    frames: [
      s('You and Reed both have a full copy of the project. GitHub keeps the shared one.', undefined, ['A'], ['A'], ['A']),
      s('You make a commit. It is only on your laptop. GitHub and Reed know nothing about it.', 1, ['A', 'B'], ['A'], ['A'], 'B'),
      s('git push sends your new commits to GitHub.', 2, ['A', 'B'], ['A', 'B'], ['A'], 'B'),
      s('Reed still does not have it. Nothing arrives by itself.', 2, ['A', 'B'], ['A', 'B'], ['A']),
      s('When Reed runs git pull, the new commit comes down and is joined with Reed’s branch.', 3, ['A', 'B'], ['A', 'B'], ['A', 'B'], 'B'),
      s('If Reed had pushed first, your push would be refused. Pull their work, then push again.', undefined, ['A', 'B'], ['A', 'B'], ['A', 'B']),
    ],
    ask: ask('Your laptop breaks after git commit, before git push. Is the work on GitHub?', ['No, commit saves only on your laptop', 'Yes, commit uploads it', 'Only the message'], 'Which command sent B to GitHub?', 'A commit is local. Push often, so there is a second copy.'),
  };
})();
