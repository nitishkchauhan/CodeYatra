// Films for the web tracks: how pages, JavaScript, React, Node.js and Next.js really work.
import { ask, box, label, panel, row, type Edge, type Film, type Frame, type Node, type Tone } from './stage';

export const eventLoop: Film = (() => {
  const s = (say: string, line: number | undefined, stack: string, timer: string, micro: string, macro: string, out: string[]): Frame => ({
    say, line, out,
    nodes: [
      panel('st', 'running now', 8, 10, 146, 62, stack ? 'active' : 'plain'), panel('tm', 'timers', 166, 10, 146, 62), panel('mi', 'promise queue', 8, 84, 146, 62), panel('ma', 'timer queue', 166, 84, 146, 62),
      ...(stack ? [box(`j${stack}`, stack, 26, 34, 110, 28, 'active')] : []), ...(timer ? [box(`j${timer}`, timer, 184, 34, 110, 28, 'warm')] : []), ...(micro ? [box(`j${micro}`, micro, 26, 108, 110, 28, 'warm')] : []), ...(macro ? [box(`j${macro}`, macro, 184, 108, 110, 28, 'warm')] : []),
    ],
  });
  return {
    title: 'Who goes first? The event loop', lang: 'javascript', code: ['console.log("A");', 'setTimeout(() => console.log("B"), 0);', 'const p = Promise.resolve();', 'p.then(() => console.log("C"));', 'console.log("D");'], height: 156,
    frames: [
      s('JavaScript does one thing at a time. Line 1 runs at once and prints A.', 1, 'log A', '', '', '', ['A']),
      s('setTimeout does not wait here. It hands the job to a timer outside your code, and the code moves on.', 2, '', 'log B', '', '', ['A']),
      s('The time was 0, so B is ready almost at once. But it has to wait in the timer queue.', 2, '', '', '', 'log B', ['A']),
      s('The promise is already done, so its .then job joins the promise queue.', 4, '', '', 'log C', 'log B', ['A']),
      s('The last line is ordinary code, so it runs now. D comes second.', 5, 'log D', '', 'log C', 'log B', ['A', 'D']),
      s('The main code has finished. The event loop empties the promise queue first: C.', undefined, 'log C', '', '', 'log B', ['A', 'D', 'C']),
      s('Only then does it take one job from the timer queue: B. Even a timer of 0 came last.', undefined, 'log B', '', '', '', ['A', 'D', 'C', 'B']),
    ],
    ask: ask('The main code is a loop that takes 5 seconds. When does a setTimeout of 0 run?', ['After the loop ends, about 5 seconds later', 'At once, in the middle of the loop', 'Never'], 'When did the event loop first look at the queues?', 'Queued jobs run only when the main code is finished, so a long loop holds everything up.'),
  };
})();

export const closure: Film = (() => {
  const s = (say: string, line: number, a: string, b: string, hot: string, out?: string[]): Frame => ({
    say, line, out, nodes: [...(a ? [] : [panel('pc', 'counter()', 70, 30, 180, 90), box('cc', 'count 0', 122, 62, 76, 28, 'active')]), ...(a ? [box('fa', 'tapA', 20, 28, 76, 32, 'plain'), panel('pa', 'its own backpack', 150, 10, 156, 62, hot === 'a' ? 'active' : 'plain'), box('ca', a, 190, 34, 76, 28, hot === 'a' ? 'active' : 'plain')] : []), ...(b ? [box('fb', 'tapB', 20, 104, 76, 32, 'plain'), panel('pb', 'its own backpack', 150, 86, 156, 62, hot === 'b' ? 'active' : 'plain'), box('cb', b, 190, 110, 76, 28, hot === 'b' ? 'active' : 'plain')] : [])],
    edges: [...(a ? [{ from: 'fa', to: 'pa' } as Edge] : []), ...(b ? [{ from: 'fb', to: 'pb' } as Edge] : [])],
  });
  return {
    title: 'A function remembers where it was made', lang: 'javascript', code: ['function counter() {', '  let count = 0;', '  return () => ++count;', '}', 'const tapA = counter();', 'const tapB = counter();', 'console.log(tapA(), tapA());', 'console.log(tapB());'], height: 158,
    frames: [
      s('counter() makes a variable, count, and returns a small function that uses it.', 3, '', '', ''),
      s('tapA is that small function. counter has finished, but count is not thrown away. tapA carries it, like a backpack.', 5, 'count 0', '', 'a'),
      s('Calling counter() again makes a new count and a new function. tapB has its own backpack.', 6, 'count 0', 'count 0', 'b'),
      s('Call tapA twice. Its own count goes to 1, then 2.', 7, 'count 2', 'count 0', 'a', ['1 2']),
      s('Call tapB once. It starts from its own 0, so it gives 1.', 8, 'count 2', 'count 1', 'b', ['1 2', '1']),
      s('A function together with the variables it remembers is called a closure. Nobody outside can touch count directly.', 8, 'count 2', 'count 1', '', ['1 2', '1']),
    ],
    ask: ask('What does one more tapA() return?', ['3', '2', '1'], 'Which backpack does tapA use, and what is in it?', 'tapA’s count was 2, so the next call gives 3. tapB’s count does not matter.'),
  };
})();

export const reduce: Film = (() => {
  const v = [3, 5, 2];
  const S = ['map', 'filter', 'reduce'];
  const s = (stage: number, done: number, sum?: number): Node[] => [
    label('n', stage < 0 ? 'orders' : S[stage], 110, 2, 100, 'active'),
    ...row('a', v, 24, { w: 50, gap: 14, tone: (i) => (stage === 0 && i < done ? 'good' : 'plain') }),
    ...(stage >= 0 ? v.slice(0, stage === 0 ? done : 3).map((x, i) => box(`b${i}`, x * 10, 71 + i * 64, 74, 50, 32, stage >= 1 ? (x * 10 >= 30 ? 'good' : 'bad') : 'active')) : []),
    ...(stage === 2 ? [box('sum', sum ?? 0, 110, 124, 100, 34, 'active', 'total')] : []),
  ];
  return {
    title: 'map, filter, reduce', lang: 'javascript', code: ['const orders = [3, 5, 2];', 'const total = orders', '  .map((n) => n * 10)', '  .filter((p) => p >= 30)', '  .reduce((sum, p) => sum + p, 0);', 'console.log(total);'], height: 168,
    frames: [
      { say: 'Three orders, by number of cups. A cup costs 10. Find the total of the orders worth 30 or more.', line: 1, nodes: s(-1, 0) },
      { say: 'map runs a function on every item and makes a new list of the same length: 30, 50, 20.', line: 3, nodes: s(0, 3) },
      { say: 'filter asks a yes or no question about each item. 20 says no, so it is left out.', line: 4, nodes: s(1, 3) },
      { say: 'reduce boils the list down to one value. sum starts at 0, the number after the comma.', line: 5, nodes: s(2, 3, 0) },
      { say: 'The first price goes in: 0 + 30 = 30. That result becomes sum for the next round.', line: 5, nodes: s(2, 3, 30) },
      { say: 'Then 30 + 50 = 80. Nothing is left, so 80 is the answer.', line: 6, nodes: s(2, 3, 80), out: ['80'] },
    ],
    ask: ask('Which one can give back a list shorter than the original?', ['filter', 'map', 'Neither of them'], 'Which one threw 20 away?', 'map always keeps the length, and filter keeps only the items that pass.'),
  };
})();

export const domTree: Film = (() => {
  const P: Record<string, [number, number, string]> = { body: [160, 12, 'body'], h1: [60, 66, 'h1'], ul: [210, 66, 'ul'], t: [60, 120, '“Menu”'], l1: [160, 120, 'li Tea'], l2: [262, 120, 'li Soup'] };
  const E: [string, string][] = [['body', 'h1'], ['body', 'ul'], ['h1', 't'], ['ul', 'l1'], ['ul', 'l2']];
  const s = (say: string, line: number | undefined, shown: string[], on: string[]): Frame => ({ say, line, nodes: shown.map((k) => box(`n${k}`, P[k][2], P[k][0] - 42, P[k][1], 84, 30, on.includes(k) ? 'active' : 'plain')), edges: E.filter(([a, b]) => shown.includes(a) && shown.includes(b)).map(([a, b]) => ({ from: `n${a}`, to: `n${b}`, arrow: false })) });
  return {
    title: 'The browser turns tags into a tree', lang: 'html', code: ['<body>', '  <h1>Menu</h1>', '  <ul>', '    <li>Tea</li>', '    <li>Soup</li>', '  </ul>', '</body>'], height: 160,
    frames: [
      s('The browser reads your HTML from top to bottom and builds a tree. First comes body, the root of what you see.', 1, ['body'], ['body']),
      s('h1 is written inside body, so it becomes body’s child. Its text sits inside it.', 2, ['body', 'h1', 't'], ['h1', 't']),
      s('</h1> closed the heading, so ul is not inside it. ul is another child of body, a sibling of h1.', 3, ['body', 'h1', 't', 'ul'], ['ul']),
      s('The two li tags are inside ul, so they hang below it.', 5, Object.keys(P), ['l1', 'l2']),
      s('This tree is called the DOM. CSS selectors and JavaScript both use it to find things on the page.', undefined, Object.keys(P), []),
      s('That is why closing tags matter: forget </ul>, and whatever comes next ends up inside the list.', 6, Object.keys(P), ['ul']),
    ],
    ask: ask('In this page, what is the parent of “li Tea”?', ['ul', 'body', 'h1'], 'Which tag is it written directly inside?', 'li is directly inside ul. body is its grandparent.'),
  };
})();

export const boxModel: Film = (() => {
  const s = (say: string, line: number | undefined, p: number, b: number, m: number, border = false): Frame => {
    const [W, H] = [110, 34];
    const [cx, cy] = [160, 86];
    const ring = (id: string, g: number, t: string, tone: Tone) => panel(id, t, cx - W / 2 - g, cy - H / 2 - g, W + 2 * g, H + 2 * g, tone);
    const inside = border;
    const shrink = inside ? 22 : 0;
    return { say, line, nodes: [...(m ? [ring('m', p + b + m, 'margin', 'warm')] : []), ...(p ? [ring('p', p + b, 'padding', 'active')] : []), box('c', 'Book now', cx - W / 2 + shrink / 2, cy - H / 2, W - shrink, H, 'active'), label('w', inside ? 'total width: 200px' : b ? 'total width: 250px' : p ? 'total width: 240px' : 'content: 200px', 85, 152, 150, 'active')] };
  };
  return {
    title: 'Every element is a box in boxes', lang: 'css', code: ['.card {', '  width: 200px;', '  padding: 20px;', '  border: 5px solid;', '  margin: 16px;', '  box-sizing: border-box;', '}'], height: 176,
    frames: [
      s('In the middle is the content: your text or picture. width: 200px sets this part.', 2, 0, 0, 0),
      s('padding adds space inside the box, around the content. The background colour fills it.', 3, 19, 0, 0),
      s('The border goes around the padding. Content, padding and border are now 200 + 40 + 10 = 250px wide. Surprise!', 4, 19, 4, 0),
      s('margin is the empty space outside the border. It pushes the neighbours away, and never has a background.', 5, 19, 4, 20),
      s('box-sizing: border-box changes the sum. Now width means the whole box, so the content shrinks to 150px to fit.', 6, 19, 4, 20, true),
      s('That is why most websites set border-box on everything: 200px then really means 200px.', 6, 19, 4, 20, true),
    ],
    ask: ask('You want more space between two cards. Which one do you change?', ['margin', 'padding', 'width'], 'Which space is outside the border?', 'margin is outside the box. padding would make each card bigger inside.'),
  };
})();

export const flexbox: Film = (() => {
  const s = (say: string, line: number | undefined, pos: [number, number][], note: string, axis: 'row' | 'col' = 'row'): Frame => ({
    say, line, nodes: [panel('b', '.bar', 16, 10, 288, 124), ...pos.map(([x, y], i) => box(`i${i}`, ['Home', 'Fares', 'Help'][i], x, y, 62, 28, 'active')), label('n', note, 60, 140, 200, 'active'), ...(line ? [box('m1', '', axis === 'row' ? 26 : 292, axis === 'row' ? 126 : 20, axis === 'row' ? 268 : 3, axis === 'row' ? 3 : 104, 'warm')] : [])],
  });
  const at = (xs: number[], y: number): [number, number][] => xs.map((x) => [x, y]);
  return {
    title: 'Flexbox lines things up', lang: 'css', code: ['.bar {', '  display: flex;', '  justify-content: space-between;', '  align-items: center;', '  flex-direction: column;', '}'], height: 164,
    frames: [
      s('Three links, each on its own line. That is how blocks behave normally.', undefined, [[26, 32], [26, 64], [26, 96]], 'normal flow', 'col'),
      s('display: flex on the parent puts its children in a row. The orange line is the main axis.', 2, at([26, 92, 158], 32), 'main axis: left to right'),
      s('justify-content spreads the items along the main axis. space-between pushes the first and last to the ends.', 3, at([26, 129, 232], 32), 'justify-content: main axis'),
      s('align-items works across it. center puts them in the middle from top to bottom.', 4, at([26, 129, 232], 62), 'align-items: cross axis'),
      s('flex-direction: column turns the main axis, so it now runs down the box.', 5, [[129, 28], [129, 62], [129, 96]], 'main axis: top to bottom', 'col'),
      s('So the two properties swap jobs: justify-content now spaces things up and down, and align-items works left and right.', 5, [[129, 28], [129, 62], [129, 96]], 'the axis decides', 'col'),
    ],
    ask: ask('In a row, which one puts the items in the middle from left to right?', ['justify-content: center', 'align-items: center', 'text-align: middle'], 'Which axis runs from left to right in a row?', 'The main axis runs left to right in a row, and justify-content controls the main axis.'),
  };
})();

export const reactState: Film = (() => {
  const s = (say: string, line: number | undefined, st: string, scr: string, step: string, hot = ''): Frame => ({
    say, line, nodes: [box('st', st, 14, 50, 74, 36, hot === 'st' ? 'active' : 'warm', 'state'), box('fn', 'Seats()', 124, 50, 74, 36, hot === 'fn' ? 'active' : 'plain', 'component'), box('scr', scr, 234, 50, 74, 36, hot === 'scr' ? 'good' : 'plain', 'screen'), label('n', step, 40, 108, 240, 'active')],
    edges: [{ from: 'st', to: 'fn', tone: hot === 'fn' ? 'active' : 'plain' }, { from: 'fn', to: 'scr', tone: hot === 'scr' ? 'good' : 'plain' }],
  });
  return {
    title: 'State changes, React redraws', lang: 'jsx', code: ['function Seats() {', '  const [n, setN] = useState(5);', '  return (', '    <button onClick={() => setN(n - 1)}>', '      {n} left', '    </button>', '  );', '}'], height: 138,
    frames: [
      s('React calls your component like any function. useState gives it n, which starts at 5.', 2, 'n = 5', '', 'first render', 'fn'),
      s('The component returns what the screen should look like when n is 5. React draws it.', 5, 'n = 5', '5 left', 'draw', 'scr'),
      s('You tap the button. setN(n - 1) does not touch the screen. It tells React: the next n is 4.', 4, 'n = 4', '5 left', 'setN(4)', 'st'),
      s('Because state changed, React calls Seats() again from the top. This time useState gives back 4.', 2, 'n = 4', '5 left', 'render again', 'fn'),
      s('React compares the new result with the old one, and changes only the text that is different.', 5, 'n = 4', '4 left', 'update the page', 'scr'),
      s('So you never write “change the text”. You describe the screen for any n, and change n.', undefined, 'n = 4', '4 left', 'state → screen'),
    ],
    ask: ask('Why does writing n = n - 1 not update the screen?', ['React does not know that anything changed', 'n cannot go down', 'Buttons cannot run code'], 'What made React call Seats() again in the film?', 'Only the setter tells React to render again. A plain variable change goes unnoticed.'),
  };
})();

export const reactLift: Film = (() => {
  const s = (say: string, app: string, a: string, b: string, hot: string, edges: Edge[]): Frame => ({ say, nodes: [box('app', app, 110, 14, 100, 34, hot === 'app' ? 'active' : app.includes('=') ? 'warm' : 'plain', undefined), label('la', 'App', 52, 22, 50), box('a', a, 30, 100, 104, 34, hot === 'a' ? 'active' : 'plain'), box('b', b, 186, 100, 104, 34, hot === 'b' ? (b.includes('3') ? 'good' : 'bad') : 'plain'), label('l1', 'SeatPicker', 30, 138, 104), label('l2', 'Total', 186, 138, 104)], edges });
  const plain: Edge[] = [{ from: 'app', to: 'a', arrow: false, tone: 'dim' }, { from: 'app', to: 'b', arrow: false, tone: 'dim' }];
  return {
    title: 'Two components, one piece of state', height: 164,
    frames: [
      s('SeatPicker counts seats and Total shows the price. They are siblings: both are children of App.', '', 'seats = 2', '? × 40', '', plain),
      s('The count lives inside SeatPicker, and Total cannot look inside it. Data never moves sideways.', '', 'seats = 2', '? × 40', 'b', plain),
      s('So lift the state up to the nearest parent they share: App.', 'seats = 2', 'seats', 'seats', 'app', plain),
      s('App passes the number down to both children as props.', 'seats = 2', '2', '2 × 40', '', [{ from: 'app', to: 'a', tone: 'active' }, { from: 'app', to: 'b', tone: 'active' }]),
      s('When you tap +, SeatPicker calls a function that App gave it. The news goes up.', 'seats = 2', '+ tapped', '2 × 40', 'a', [{ from: 'a', to: 'app', tone: 'warm' }, { from: 'app', to: 'b', tone: 'dim', arrow: false }]),
      s('App’s state becomes 3, and the new number goes down to both. They can never disagree.', 'seats = 3', '3', '3 × 40', 'b', [{ from: 'app', to: 'a', tone: 'good' }, { from: 'app', to: 'b', tone: 'good' }]),
    ],
    ask: ask('A search box and a results list both need the search text. Where should it live?', ['In their closest shared parent', 'In the search box', 'In both, as two copies'], 'How can the results list get a value from its sibling?', 'One copy in the shared parent, passed down to both, keeps them in step.'),
  };
})();

export const middleware: Film = (() => {
  const N = ['logger', 'auth', 'route'];
  const s = (say: string, line: number | undefined, at: number, text: string, tones: Tone[], back = false): Frame => ({ say, line, nodes: [...N.map((n, i) => box(`m${n}`, n, 22 + i * 100, 40, 78, 40, tones[i] ?? 'plain')), box('req', text, 20 + at * 100, back ? 110 : 96, 82, 26, back ? 'good' : tones.includes('bad') ? 'bad' : 'warm')], edges: [{ from: 'mlogger', to: 'mauth' }, { from: 'mauth', to: 'mroute' }] });
  return {
    title: 'A request passes through middleware', lang: 'javascript', code: ['app.use(logger);', 'app.use(auth);', 'app.get("/trips", (req, res) => {', '  res.json(trips);', '});'], height: 148,
    frames: [
      s('A request for /trips arrives. Express sends it through your functions in the order you wrote them.', undefined, 0, 'GET /trips', []),
      s('logger writes down the time and address. Then it calls next() to pass the request on.', 1, 0, 'GET /trips', ['active']),
      s('auth checks the token. It is valid, so it adds req.user and calls next().', 2, 1, '+ user', ['good', 'active']),
      s('The route runs last. It can use req.user, and it sends the answer.', 4, 2, '200 OK', ['good', 'good', 'active']),
      s('Now a request with no token. auth answers 401 itself and does not call next().', 2, 1, '401', ['good', 'bad', 'dim']),
      s('So the route never runs, and the trips stay private. Forget both next() and an answer, and the request hangs for ever.', 2, 1, '401', ['good', 'bad', 'dim']),
    ],
    ask: ask('You write app.use(auth) below the /trips route. What happens?', ['/trips answers without checking the token', 'Nothing changes', 'Express moves it to the top'], 'Express goes from top to bottom. Which one does the request meet first?', 'The route answers before auth is reached, so the order of your lines is part of your security.'),
  };
})();

export const rendering: Film = (() => {
  const s = (say: string, build: Tone, server: Tone, a: string, b: string, note: string): Frame => ({ say, nodes: [box('bd', 'build', 14, 24, 84, 36, build), box('sv', 'server', 118, 24, 84, 36, server), box('v1', a || 'visitor 1', 222, 10, 90, 32, a ? 'good' : 'plain'), box('v2', b || 'visitor 2', 222, 52, 90, 32, b ? 'good' : 'plain'), label('n', note, 20, 108, 280, 'active')], edges: [{ from: 'bd', to: 'sv' }, { from: 'sv', to: 'v1' }, { from: 'sv', to: 'v2' }] });
  return {
    title: 'When is the page made?', height: 138,
    frames: [
      s('Someone has to turn your React code into HTML. The question is when.', 'plain', 'plain', '', '', ''),
      s('Static (SSG): the page is made once, when you build the site.', 'active', 'plain', '', '', 'SSG: made at build time'),
      s('Every visitor gets that same ready file. It is very fast, but it shows the data from build time.', 'good', 'plain', 'same page', 'same page', 'SSG: about pages, blogs, help'),
      s('Server (SSR): nothing is made in advance. Visitor 1 arrives, and the server makes the page now.', 'dim', 'active', 'made now', '', 'SSR: made for each request'),
      s('Visitor 2 gets another fresh page. It is always up to date, but the server works every time.', 'dim', 'active', 'made now', 'made again', 'SSR: my bookings, live seats'),
      s('ISR is in between: serve the ready page, and remake it every so often, for example every 60 seconds.', 'good', 'warm', 'ready page', 'ready page', 'ISR: prices, news lists'),
    ],
    ask: ask('A page shows the seats left on a train right now. Which fits?', ['SSR: make it for each request', 'SSG: make it at build time', 'It makes no difference'], 'How old may the number of free seats be?', 'The number changes every minute and must be right, so make the page when it is asked for.'),
  };
})();
