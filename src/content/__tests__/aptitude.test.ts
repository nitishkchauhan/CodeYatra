import { describe, expect, it } from '@jest/globals';

import { getLesson } from '..';
import { QUANT, REASONING } from '../aptitudeBank';
import { findPath } from '../paths';
import { APTITUDE } from '../tracks/aptitude';

const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : a);
const lcm = (a: number, b: number) => (a * b) / gcd(a, b);
const fact = (n: number): number => (n <= 1 ? 1 : n * fact(n - 1));
/** All orders of a list. */
const orders = <T,>(xs: T[]): T[][] => (xs.length < 2 ? [xs] : xs.flatMap((x, i) => orders([...xs.slice(0, i), ...xs.slice(i + 1)]).map((r) => [x, ...r])));
const range = (from: number, to: number) => Array.from({ length: to - from + 1 }, (_, i) => from + i);
/** An option as a number: “₹1,200”, “25%”, “12 days”, “8 : 15” and “1/6” all work. */
const value = (option: string) => {
  const two = option.match(/(\d+)\s*[/:]\s*(\d+)/);
  return two ? Number(two[1]) / Number(two[2]) : Number(option.replace(/,/g, '').match(/\d+(\.\d+)?/)?.[0]);
};
const dice = range(1, 6).flatMap((a) => range(1, 6).map((b) => a + b));
const coins = range(0, 7).map((n) => n.toString(2).replace(/0/g, '').length);

/** Every quant answer, worked out from the question in another way than its explanation where there is one. */
const QUANT_ANSWERS = [
  240 * 0.35, (500 / 400 - 1) * 100, (1 - 1.2 * 0.8) * 100, 45 / 0.3, (1.1 ** 2 - 1) * 100, (100 / 80 - 1) * 100, 450 / 0.9, 1000 * 0.8 * 0.9, (5000 * 8 * 3) / 100, 10000 * 1.1 ** 2 - 10000, (12 / 10 - 1) * 100,
  (12 + 15 + 18 + 21 + 24) / 5, 5 * 20 - 4 * 18, (10 * 24 + 35) / 11, (720 * 5) / 9, (2 / 3) * (4 / 5), range(0, 50).find((w) => 15 === 5 + w), 2 * range(6, 99).find((s) => 2 * s - 5 === 3 * (s - 5))!,
  1 / (1 / 10 + 1 / 15), 1 / (1 / 12 - 1 / 20), (6 * 10) / 4, 1 / (1 / 4 - 1 / 6), (180 / 3) * 5, 36000 / 3600, 150 / (54000 / 3600), 500 / (72000 / 3600), 2 / (1 / 60 + 1 / 40), 240 / (72000 / 3600), 24 / (10 + 2),
  fact(4), range(1, 6).flatMap((a) => range(a + 1, 6)).length, new Set(orders([...'LEVEL']).map((w) => w.join(''))).size, dice.filter((d) => d === 7).length / 36, 3 / 8, coins.filter((h) => h === 2).length / 8,
  gcd(36, 84), lcm(12, 15), NaN, Number((7n ** 22n) % 10n), range(1, 10).flatMap((a) => range(a + 1, 10)).length, 2 ** 10 % 7, Math.hypot(12, 5),
];

describe('aptitude questions', () => {
  it('has one worked-out answer for every question', () => {
    expect(QUANT_ANSWERS).toHaveLength(QUANT.length);
    // The bells question is a time of day.
    expect(QUANT[37].options[0]).toBe('10:12');
    expect(9 * 60 + lcm(lcm(8, 12), 18)).toBe(10 * 60 + 12);
  });

  it.each(QUANT.map((q, i) => [q.id, q, QUANT_ANSWERS[i]] as const).filter(([, , a]) => !Number.isNaN(a)))('%s: the first option is the only right one', (_, q, answer) => {
    expect(value(q.options[0])).toBeCloseTo(answer as number, 6);
    for (const wrong of q.options.slice(1)) {
      // “No change” and “4% more” say something else than the number in them.
      if (/No change|more/.test(wrong)) continue;
      expect(Math.abs(value(wrong) - (answer as number))).toBeGreaterThan(1e-6);
    }
  });

  const shift = (word: string, n: number) => [...word].map((c) => String.fromCharCode(c.charCodeAt(0) + n)).join('');
  const day = (iso: string) => ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'][new Date(`${iso}T00:00:00Z`).getUTCDay()];
  const rows = orders(['Ava', 'Mia', 'Sam', 'Reed', 'Zoey']).filter((r) => r[2] === 'Ava' && r[0] === 'Mia' && r[4] === 'Zoey' && r[1] === 'Sam');
  const cube = range(0, 26).map((n) => [n % 3, Math.floor(n / 3) % 3, Math.floor(n / 9)].filter((x) => x !== 1).length);
  const tall = orders(['Ava', 'Mia', 'Reed', 'Zoey', 'Sam'].slice(1)).filter((r) => r.indexOf('Mia') < r.indexOf('Sam') && r.indexOf('Reed') < r.indexOf('Mia') && r.indexOf('Zoey') > r.indexOf('Sam'));
  it.each([
    ['2, 6, 12', 6 * 7], ['5, 11, 23', 47 * 2 + 1], ['1, 1, 2', 5 + 8], ['100, 96', 71 - 25], ['7, 10, 8', 12 - 2],
    ['CAT is', shift('DOG', 1)], ['ROAD is', shift('BUS', 3)], ['MILK is', [...'BREAD'].reverse().join('')], ['CAB is worth', 2 + 1 + 4],
    ['3 km north', Math.hypot(3, 4)], ['at 3:30', Math.abs(3.5 * 30 - 180)], ['100 days', day('2027-04-16')], ['1 January 2028', day('2028-01-01')],
    ['Five friends', rows[0][3]], ['12th from', 12 + 9 - 1], ['15th from', 40 - 15 + 1], ['second tallest', tall[0][1]], ['opposite seat 3', 7],
    ['have no paint', cube.filter((n) => n === 0).length], ['three sides', cube.filter((n) => n === 3).length], ['play neither', 30 - (18 + 15 - 5)],
  ])('reasoning: “%s…” is right', (part, answer) => {
    const found = REASONING.filter((q) => q.prompt.includes(part));
    expect(found).toHaveLength(1);
    expect(found[0].options[0]).toMatch(new RegExp(`^${answer}(\\D|$)`));
  });

  it('works out the days and the seats in only one way', () => {
    // 6 January 2027 is a Wednesday, and 100 days later is 16 April.
    expect([day('2027-01-06'), day('2027-01-01')]).toEqual(['Wednesday', 'Friday']);
    expect((Date.UTC(2027, 3, 16) - Date.UTC(2027, 0, 6)) / 86400000).toBe(100);
    expect([rows.length, tall.length]).toEqual([1, 1]);
  });
});

describe('aptitude practice sets', () => {
  const asked = APTITUDE.flatMap((l) => l.steps.flatMap((s) => (s.type === 'quiz' ? [[s.prompt, s.options[0]] as const] : [])));
  const shift2 = [...'BIRD'].map((c) => String.fromCharCode(c.charCodeAt(0) + 2)).join('');
  const answers: [string, number | string][] = [
    ['45% of 80', 36], ['lamp', 20], ['pair of shoes', 2000 * 0.9 * 0.9], ['₹960', (960 / 3 / 4000) * 100],
    ['average of 4 numbers', 60 - 10 - 12 - 18], ['1 : 2 : 3', 300], ['40-litre', (40 * 3) / 10], ['class of 20', (20 * 60 + 30 * 70) / 50],
    ['paints a room', 1 / (1 / 6 + 1 / 3)], ['8 people dig', 48 / 12], ['120 m train', 300 / (54000 / 3600)], ['ride to work', 2 / (1 / 30 + 1 / 20)],
    ['5 friends stand', fact(5)], ['team of 3', fact(7) / fact(3) / fact(4)], ['two coins', 3 / 4], ['4 red and 6 blue', (4 / 10) * (3 / 9)],
    ['3, 6, 11', 27 + 11], ['2, 20, 4', 8], ['FISH', shift2], ['Mia is Reed’s sister', 'Aunt'],
    ['7th from', 20], ['You face east', 'North'], ['at 4:00', 120], ['Four friends', 'Third'],
  ];
  it('has an answer worked out for every question', () => expect(asked).toHaveLength(answers.length));
  it.each(answers)('“%s” is right', (part, answer) => {
    const found = asked.filter(([p]) => p.includes(part));
    expect(found).toHaveLength(1);
    if (typeof answer === 'number') expect(value(found[0][1])).toBeCloseTo(answer, 6);
    else expect(found[0][1]).toBe(answer);
  });

  it('are the lessons of the aptitude stop on the placement path', () => {
    const stop = findPath('sde')!.sections.flatMap((s) => s.stops).find((s) => s.id === 'aptitude')!;
    expect(stop.modules).toEqual(APTITUDE.map((l) => l.id));
    for (const id of stop.modules!) expect(getLesson(id)?.kind).toBe('practice');
  });
});
