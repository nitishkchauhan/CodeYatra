import { describe, expect, it } from '@jest/globals';

import { MOCK_BANK } from '../mockBank';
import { compareText, india, indiaTime, isOpen, lastSunday, markRun, mergeWeekly, nth, plusDays, stonePlace, WEEKLY, weeklyPhase, type WeeklyResult } from '../weekly';
import { CYCLE, optionsFor, SLOTS, weeklyPaper, weeklyParts } from '../weeklyPaper';

const FIRST = '2027-01-03';
const result = (score: number, more: Partial<WeeklyResult> = {}): WeeklyResult => ({ score, seconds: 300, picks: [], at: 1000, ...more });
const at = (day: string, h: number, m = 0) => indiaTime(day, h * 60 + m);

describe('the Sunday paper', () => {
  it('uses every question once, and only ones that need no language or hidden table', () => {
    const ids = SLOTS.flat();
    expect(SLOTS.every((s) => s.length === CYCLE)).toBe(true);
    expect(new Set(ids).size).toBe(WEEKLY.count * CYCLE);
    for (const id of ids) {
      const q = MOCK_BANK.find((x) => x.id === id);
      expect([id, !!q, q?.code, q?.verify]).toEqual([id, true, undefined, undefined]);
      expect(['python', 'c', 'java']).not.toContain(q!.topic);
    }
  });

  it('has 5 DSA, 2 SQL and DBMS and 3 CS basics questions every week', () => {
    for (let w = -5; w < 60; w++) {
      expect(weeklyParts(weeklyPaper(plusDays(FIRST, w * 7)))).toEqual([
        { label: 'DSA', count: 5 },
        { label: 'SQL and DBMS', count: 2 },
        { label: 'CS basics', count: 3 },
      ]);
    }
  });

  it('never repeats a question within 9 weeks, and changes the combinations', () => {
    const papers = Array.from({ length: 70 }, (_, w) => weeklyPaper(plusDays(FIRST, w * 7)).map((q) => q.id));
    papers.forEach((ids, w) => {
      expect(new Set(ids).size).toBe(10);
      const recent = new Set(papers.slice(Math.max(0, w - 9), w).flat());
      expect(ids.filter((id) => recent.has(id))).toEqual([]);
    });
    expect(new Set(papers.map((p) => [...p].sort().join())).size).toBe(70);
  });

  // Phones on different app versions share one ranking, so a paper must never change once it is out.
  it('keeps the papers it already promised', () => {
    expect(weeklyPaper(FIRST).map((q) => q.id)).toEqual(['dsa1', 'dsa6', 'dsa5', 'dsa2', 'dsa4', 'sql6', 'db1', 'oop1', 'os1', 'net1']);
    expect(weeklyPaper('2027-04-18').map((q) => q.id)).toEqual(['dsa7', 'dsa17', 'dsa27', 'dsa49', 'dsa39', 'sql13', 'db2', 'oop10', 'os3', 'net10']);
  });

  it('shuffles the options per student and keeps them when the student comes back', () => {
    const [q] = weeklyPaper(FIRST);
    expect(optionsFor(q, 123)).toEqual(optionsFor(q, 123));
    const orders = new Set(Array.from({ length: 50 }, (_, i) => optionsFor(q, 1_800_000_000_000 + i * 997).join()));
    expect(orders.size).toBeGreaterThan(8);
    expect([...optionsFor(q, 5)].sort()).toEqual([0, 1, 2, 3]);
  });
});

describe('the Sunday clock', () => {
  it('counts in India time', () => {
    expect(india(Date.parse('2027-01-02T18:30:00Z'))).toEqual({ day: FIRST, minutes: 0, weekday: 0 });
    expect(new Date(at(FIRST, 21)).toISOString()).toBe('2027-01-03T15:30:00.000Z');
  });

  it('opens at 7 AM, takes the last start at 8:50 PM and shows the ranking at 9 PM', () => {
    const phase = (h: number, m: number, taken = false) => weeklyPhase(at(FIRST, h, m), taken ? { [FIRST]: result(7) } : {}, null);
    expect(phase(6, 59)).toEqual({ is: 'week', day: FIRST, days: 0 });
    expect(phase(7, 0)).toEqual({ is: 'open', day: FIRST });
    expect(phase(20, 49)).toEqual({ is: 'open', day: FIRST });
    expect(phase(20, 50)).toEqual({ is: 'week', day: '2027-01-10', days: 7 });
    expect(phase(20, 59, true)).toEqual({ is: 'wait', day: FIRST });
    expect(phase(21, 0, true)).toEqual({ is: 'after', day: FIRST });
  });

  it('keeps the ranking on Home until the end of Tuesday', () => {
    const phase = (day: string) => weeklyPhase(at(day, 12), { [FIRST]: result(7) }, null);
    expect(phase('2027-01-05')).toEqual({ is: 'after', day: FIRST });
    expect(phase('2027-01-06')).toEqual({ is: 'week', day: '2027-01-10', days: 4 });
    expect(phase('2027-01-09')).toEqual({ is: 'week', day: '2027-01-10', days: 1 });
    expect(phase('2027-01-10')).toEqual({ is: 'open', day: '2027-01-10' });
  });

  it('lets a challenge started before 8:50 PM finish', () => {
    const run = { day: FIRST, startedAt: at(FIRST, 20, 49), picks: [] };
    expect(weeklyPhase(at(FIRST, 20, 56), {}, run).is).toBe('open');
    expect(isOpen(FIRST, run.startedAt + WEEKLY.minutes * 60_000)).toBe(false);
  });

  it('practises the newest Sunday whose answers are open', () => {
    expect(lastSunday(at(FIRST, 20, 59))).toBe('2026-12-27');
    expect(lastSunday(at(FIRST, 21))).toBe(FIRST);
    expect(lastSunday(at('2027-01-09', 23))).toBe(FIRST);
  });
});

describe('results and stones', () => {
  it('marks the picks and never counts more than 8 minutes', () => {
    const run = { day: FIRST, startedAt: 1000, picks: [0, 1, null, 0] };
    expect(markRun(run, 61_000)).toMatchObject({ score: 2, seconds: 60, at: 61_000 });
    expect(markRun(run, 9_999_999)).toMatchObject({ seconds: 480, at: 481_000 });
  });

  it('writes a place only for the first three of five or more', () => {
    expect(stonePlace(result(9, { place: 2, of: 5 }))).toBe('2nd');
    expect(stonePlace(result(9, { place: 2, of: 4 }))).toBeNull();
    expect(stonePlace(result(9, { place: 4, of: 40 }))).toBeNull();
    expect([1, 3, 11, 12, 21, 101, 112].map(nth)).toEqual(['1st', '3rd', '11th', '12th', '21st', '101st', '112th']);
  });

  it('keeps every stone of two phones, and the first try of the same Sunday', () => {
    const a = { [FIRST]: result(5, { at: 1 }), '2027-01-10': result(6, { at: 9 }) };
    const b = { [FIRST]: result(9, { at: 2, place: 3, of: 8 }), '2027-01-10': result(8, { at: 10, sent: true }), '2027-01-17': result(7) };
    const both = mergeWeekly(a, b);
    expect(both).toEqual(mergeWeekly(b, a));
    expect(both[FIRST]).toMatchObject({ score: 5 });
    // The result the ranking has stays, or the stone and the ranking would disagree.
    expect(both['2027-01-10']).toMatchObject({ score: 8, sent: true });
    expect(Object.keys(both)).toHaveLength(3);
  });

  it('compares with the Sunday before', () => {
    const w = { [FIRST]: result(6), '2027-01-10': result(8), '2027-01-24': result(5) };
    expect(compareText(FIRST, w)).toMatch(/first stone/);
    expect(compareText('2027-01-10', w)).toBe('2 more right than last Sunday.');
    expect(compareText('2027-01-24', w)).toMatch(/^You got 8 last time/);
  });
});
