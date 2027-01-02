// Which questions a challenge asks. The link carries their ids, so never remove a question from the bank or change what
// it asks: a friend on another app version would answer a different one.
import { optionOrder } from './helpers';
import { DUEL } from './duel';
import { MOCK_BANK, shuffle, type MockQuestion } from './mockBank';
import type { Lang } from './paths';
import { india, plusDays } from './weekly';
import { SLOTS, weeklyPaper } from './weeklyPaper';

export type DuelKind = { id: string; title: string; sub: string };
export const DUEL_KINDS: DuelKind[] = [
  { id: 'mix', title: 'Placement mix', sub: 'DSA, SQL and CS basics, no language needed' },
  { id: 'python', title: 'Python', sub: 'Find the output, and know the basics' },
  { id: 'java', title: 'Java', sub: 'Find the output, and know the basics' },
  { id: 'c', title: 'C', sub: 'Find the output, and know the basics' },
  { id: 'cpp', title: 'C++', sub: 'Find the output, and know the basics' },
  { id: 'dsa', title: 'DSA', sub: 'Structures, algorithms and Big O' },
  { id: 'aptitude', title: 'Aptitude', sub: 'Numbers and reasoning, no coding' },
];
export const kindTitle = (id: string) => DUEL_KINDS.find((k) => k.id === id)?.title ?? 'Coding';

/** The choice shown first: the placement mix for placement students, else the language being learned. */
export const firstKind = (placement: boolean, stageId: string, lang?: Lang) => {
  const id = lang ?? stageId;
  return !placement && DUEL_KINDS.some((k) => k.id === id) ? id : 'mix';
};

const bank = new Map(MOCK_BANK.map((q) => [q.id, q]));
/** The questions of a link, or null when this app version doesn't have all of them. */
export function questionsOf(ids: string[]): MockQuestion[] | null {
  const qs = ids.map((id) => bank.get(id));
  return qs.every((q) => !!q) ? (qs as MockQuestion[]) : null;
}

// The Sunday lists hold only questions that need no language and no hidden table.
const [D1, D2, D3, D4, D5, SQL, DBMS, OOP, OS, NET] = SLOTS;
const ofTopic = (topic: string) => MOCK_BANK.filter((q) => q.topic === topic).map((q) => q.id);
const POOLS: Record<string, string[][]> = {
  mix: [[...D1, ...D2], [...D3, ...D4, ...D5], [...SQL, ...DBMS], OOP, [...OS, ...NET]],
  dsa: [D1, D2, D3, D4, D5],
  aptitude: [ofTopic('quant'), ofTopic('reasoning'), ofTopic('quant'), ofTopic('reasoning'), ofTopic('quant')],
};
const poolsOf = (kind: string) => POOLS[kind] ?? Array(DUEL.count).fill(ofTopic(kind));

/** Five question ids. `past` is newest first: new questions come first, then the ones asked longest ago. The ones of
 * today's or the next Sunday challenge are never used. */
export function pickDuel(kind: string, past: string[][], now: number, random: () => number = Math.random): string[] {
  const { day, weekday } = india(now);
  const sunday = new Set([(7 - weekday) % 7, 7 - weekday].flatMap((days) => weeklyPaper(plusDays(day, days)).map((q) => q.id)));
  const age = (id: string) => {
    const i = past.findIndex((ids) => ids.includes(id));
    return i < 0 ? past.length : i;
  };
  const picked: string[] = [];
  for (const pool of poolsOf(kind)) {
    const open = shuffle(pool.filter((id) => !sunday.has(id) && !picked.includes(id)), random);
    picked.push(open.reduce((best, id) => (age(id) > age(best) ? id : best)));
  }
  return picked;
}

/** The options in the order shown. It differs between the two friends, and stays the same when one comes back. */
export const duelOptions = (q: MockQuestion, startedAt: number) => optionOrder(`${startedAt}:${q.id}`, 4);
