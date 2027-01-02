// Challenge a friend: two learners answer the same 5 questions and see who won.
// Nothing is stored on a server. The link a learner sends carries the questions and their result (src/lib/duelLink.ts),
// and the friend's link back carries both results. The questions are picked in duelPaper.ts.

export const DUEL = { count: 5, minutes: 4 } as const;
export const DUEL_SECONDS = DUEL.minutes * 60;
export const DUEL_MS = DUEL_SECONDS * 1000;

/** One player's result. `marks` has a 1 for each right answer and a 0 for each wrong or skipped one, in order. */
export type DuelSide = { name: string; marks: string; seconds: number };
/** A friend who answered this learner's challenge. `key` tells two friends with the same name apart. */
export type DuelFriend = DuelSide & { key: string };

/** A challenge in progress. `host` is the friend who sent it; without one, this learner is starting it. */
export type DuelRun = { id: string; kind: string; asked: string[]; startedAt: number; picks: (number | null)[]; host?: DuelSide };

/** A finished challenge. `picks` holds the option chosen for each question (0 is right, null is skipped). */
export type Duel = {
  id: string;
  kind: string;
  asked: string[];
  picks: (number | null)[];
  seconds: number;
  /** When it was finished (milliseconds). */
  at: number;
  /** This learner's own key, sent with the result. */
  key: string;
  /** Who sent it, when this learner was the one challenged. */
  host?: DuelSide;
  /** Who answered it, when this learner sent it. */
  friends: DuelFriend[];
};

const MAX_DUELS = 30;
const MAX_FRIENDS = 60;

/** A short random name for a challenge or a player. */
export const newKey = (length: number, random: () => number = Math.random) =>
  Array.from({ length }, () => 'abcdefghijkmnpqrstuvwxyz23456789'[Math.floor(random() * 32)]).join('');

export const rightCount = (marks: string) => marks.split('1').length - 1;
export const marksOf = (picks: (number | null)[]) => picks.map((p) => (p === 0 ? '1' : '0')).join('');

/** Ends a run. It never takes longer than the clock allows. */
export function endDuel(run: DuelRun, now: number, key: string): Duel {
  const end = Math.min(now, run.startedAt + DUEL_MS);
  const { id, kind, asked, picks, host } = run;
  return { id, kind, asked, picks, seconds: Math.max(1, Math.round((end - run.startedAt) / 1000)), at: end, key, ...(host ? { host } : {}), friends: [] };
}

/** Negative when `a` is ahead: more right answers first, then the faster one. 0 is a draw. */
export const compareSides = (a: DuelSide, b: DuelSide) => rightCount(b.marks) - rightCount(a.marks) || a.seconds - b.seconds;

export type Outcome = 'won' | 'lost' | 'draw';
export function outcome(me: DuelSide, other: DuelSide): Outcome {
  const c = compareSides(me, other);
  return c < 0 ? 'won' : c > 0 ? 'lost' : 'draw';
}

export const mySide = (d: Duel, name: string): DuelSide => ({ name, marks: marksOf(d.picks), seconds: d.seconds });
/** Everyone this learner can be compared with in a challenge, newest first. */
export const rivals = (d: Duel): DuelFriend[] => (d.host ? [{ ...d.host, key: 'host' }] : d.friends);

/** Adds a friend's result once, newest first. */
export const withFriend = (d: Duel, friend: DuelFriend): Duel =>
  d.host || friend.key === d.key || d.friends.some((f) => f.key === friend.key) ? d : { ...d, friends: [friend, ...d.friends].slice(0, MAX_FRIENDS) };

/** Newest first, at most 30. */
export const keepDuels = (duels: Duel[]) => [...duels].sort((a, b) => b.at - a.at).slice(0, MAX_DUELS);

/** The challenges of two phones together. There is one try for each, so the first one finished counts. */
export function mergeDuels(a: Duel[], b: Duel[]): Duel[] {
  const all = new Map(a.map((d) => [d.id, d]));
  for (const d of b) {
    const other = all.get(d.id);
    const [first, second] = other && other.at > d.at ? [d, other] : [other ?? d, d];
    all.set(d.id, [...second.friends].reverse().reduce(withFriend, first));
  }
  return keepDuels([...all.values()]);
}
