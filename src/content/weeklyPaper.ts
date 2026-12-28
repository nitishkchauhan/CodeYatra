// Which questions each Sunday challenge asks. Phones work this out without internet.
import { optionOrder } from './helpers';
import { MOCK_BANK, type MockQuestion } from './mockBank';
import { questionPart } from './placement';
import { DAY_MS, utc } from './weekly';

const ids = (topic: string, ...ns: number[]) => ns.map((n) => `${topic}${n}`);
/**
 * One list for each of the 10 questions, in the order asked. Week 1 takes the first of each list, week 2 the second.
 * None of these needs one programming language, so Python, C and Java learners get a fair paper.
 *
 * Phones work the paper out by themselves, so two app versions must agree on it: never edit, reorder or extend these
 * lists. For new questions add a second set of lists that starts on a Sunday far enough away for phones to update.
 */
export const SLOTS: string[][] = [
  ids('dsa', 1, 7, 13, 40, 41, 42, 45, 46, 47, 73, 74, 75, 20, 44),
  ids('dsa', 6, 10, 17, 19, 22, 23, 24, 25, 26, 32, 33, 34, 35, 36),
  ids('dsa', 5, 9, 11, 27, 28, 29, 30, 31, 53, 54, 55, 79, 80, 81),
  ids('dsa', 2, 3, 8, 48, 49, 50, 51, 52, 60, 82, 83, 84, 57, 58),
  ids('dsa', 4, 12, 21, 37, 38, 39, 43, 56, 59, 76, 77, 78, 85, 86),
  ids('sql', 6, 13, 7, 14, 10, 15, 12, 16, 17, 18, 19, 20, 21, 22),
  ids('db', 1, 9, 2, 10, 3, 11, 4, 12, 5, 13, 6, 14, 7, 8),
  ids('oop', 1, 9, 2, 10, 3, 11, 5, 12, 6, 13, 7, 14, 8, 15),
  ids('os', 1, 9, 2, 10, 3, 11, 4, 12, 5, 13, 6, 14, 7, 8),
  ids('net', 1, 8, 2, 9, 3, 10, 4, 11, 5, 12, 6, 13, 7, 14),
];
/** Weeks before a question comes back. */
export const CYCLE = 14;
const FIRST_SUNDAY = Date.UTC(2027, 0, 3);
const mod = (a: number, b: number) => ((a % b) + b) % b;

/** The 10 questions of a Sunday (YYYY-MM-DD). After 14 weeks they return in new combinations, never within 9 weeks. */
export function weeklyPaper(sunday: string): MockQuestion[] {
  const week = Math.round((utc(sunday) - FIRST_SUNDAY) / (7 * DAY_MS));
  const round = Math.floor(week / CYCLE);
  return SLOTS.map((list, i) => {
    const id = list[mod(week + round * (i % 5), CYCLE)];
    return MOCK_BANK.find((q) => q.id === id)!;
  });
}

/** The options in the order shown. It differs between students, and stays the same when one comes back to the test. */
export const optionsFor = (q: MockQuestion, startedAt: number) => optionOrder(`${startedAt}:${q.id}`, 4);

/** How many questions each part has, in the order asked. */
export const weeklyParts = (paper: MockQuestion[]) => {
  const parts = new Map<string, number>();
  for (const q of paper) parts.set(questionPart(q), (parts.get(questionPart(q)) ?? 0) + 1);
  return [...parts].map(([label, count]) => ({ label, count }));
};
