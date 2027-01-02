import { describe, expect, it } from '@jest/globals';

import { MOCK_BANK } from '../mockBank';
import { LANGS, type Lang } from '../paths';
import {
  buildPlacement,
  DSA_STOP,
  monthChoices,
  monthText,
  needsMonth,
  partScores,
  PLACEMENT,
  placementLang,
  questionPart,
  scoreOf,
  studyPlan,
  verdict,
  wantsPlacement,
  weeksLeft,
  weeksText,
  wrongAnswers,
} from '../placement';
import type { MockResult } from '@/state/model';

const seeded = (seed: number) => () => ((seed = (seed * 16807) % 2147483647) / 2147483647);

/** A finished test where `right(i)` says which questions were answered right. */
function finished(lang: Lang, right: (i: number, topic: string) => boolean, past: MockResult[] = [], seed = 7): MockResult {
  const qs = buildPlacement(lang, past, seeded(seed));
  const picks = qs.map((q, i) => (right(i, q.topic) ? 0 : 1));
  const topics: MockResult['topics'] = {};
  qs.forEach((q, i) => {
    const t = (topics[q.topic] ??= [0, 0]);
    t[1]++;
    if (picks[i] === 0) t[0]++;
  });
  return { kind: 'placement', score: picks.filter((p) => p === 0).length, total: qs.length, seconds: 600, at: '2026-12-28', topics, asked: qs.map((q) => q.id), picks };
}
const learner = { completed: {}, pathMarks: {} };

describe('the placement paper', () => {
  it.each(LANGS)('has 20 different questions worth 100 points for %s', (lang) => {
    const qs = buildPlacement(lang, [], seeded(3));
    expect(qs).toHaveLength(PLACEMENT.count);
    expect(new Set(qs.map((q) => q.id)).size).toBe(PLACEMENT.count);
    const count = (part: string) => qs.filter((q) => questionPart(q) === part).length;
    expect([count({ python: 'Python', c: 'C', cpp: 'C++', java: 'Java' }[lang]), count('DSA'), count('SQL and DBMS'), count('CS basics'), count('Aptitude and reasoning')]).toEqual([5, 5, 3, 3, 4]);
    // Only code in the learner's own language, and nothing about a table they can't see.
    for (const q of qs) expect(q.code ? q.lang : lang).toBe(lang);
  });

  it('gives new questions on a retake while there are some, then the ones seen longest ago', () => {
    const past: MockResult[] = [];
    for (let i = 0; i < 5; i++) past.unshift(finished('python', () => true, past, i + 1));
    const dsa = past.flatMap((r) => r.asked!).filter((id) => id.startsWith('dsa'));
    expect(new Set(dsa).size).toBe(25);
    // Four papers of Python questions fit in the bank of 20; the fifth may repeat, but not from the one just before.
    const lang = past.map((r) => r.asked!.filter((id) => id.startsWith('py')));
    expect(lang[0].filter((id) => lang[1].includes(id))).toEqual([]);
  });

  it('has enough DSA questions for six tests in every language without a repeat', () => {
    for (const lang of LANGS) expect(MOCK_BANK.filter((q) => q.topic === 'dsa' && (!q.code || q.lang === lang)).length).toBeGreaterThanOrEqual(36);
  });
});

describe('the report', () => {
  it('turns answers into points by part', () => {
    const r = finished('java', (_, topic) => topic !== 'dsa');
    expect(scoreOf(r)).toBe(75);
    expect(partScores(r).map((p) => [p.label, p.got, p.max])).toEqual([
      ['Java', 25, 25],
      ['DSA', 0, 25],
      ['SQL and DBMS', 15, 15],
      ['CS basics', 15, 15],
      ['Aptitude and reasoning', 20, 20],
    ]);
    expect(wrongAnswers(r)).toHaveLength(5);
    expect(wrongAnswers(r).every((w) => w.pick === 1)).toBe(true);
  });

  it('puts the part with the most points to gain first and splits the weeks', () => {
    const r = finished('python', (_, topic) => topic === 'python');
    const plan = studyPlan(r, 9, learner);
    expect(plan.map((p) => [p.when, p.gain])).toEqual([
      ['Weeks 1 to 2', 25],
      ['Weeks 3 to 4', 20],
      ['Weeks 5 to 6', 15],
      ['Last 2 weeks', 0],
    ]);
    expect(plan[0].stageId).toMatch(/^dsa/);
    expect(studyPlan(r, 4, learner)[0].when).toBe('Start here');
    expect(studyPlan(r, null, learner).at(-1)!.when).toBe('Before your placements');
  });

  it('opens the next aptitude practice set from the plan', () => {
    const r = finished('python', (_, topic) => topic !== 'quant' && topic !== 'reasoning');
    const row = (completed: Record<string, unknown>) => studyPlan(r, null, { ...learner, completed })[0];
    expect(row({})).toMatchObject({ title: 'Aptitude and reasoning', note: '6 practice sets', gain: 20, stageId: null, lessonId: 'apt-percent' });
    expect(row({ 'apt-percent': {} }).lessonId).toBe('apt-average');
  });

  it('shows a test from before aptitude was added with its own four parts', () => {
    const r = { kind: 'placement', score: 15, total: 20, seconds: 600, at: '2026-12-28', topics: { java: [6, 6], dsa: [1, 6], sql: [2, 2], dbms: [2, 2], os: [4, 4] } } as MockResult;
    expect(partScores(r).map((p) => [p.label, p.got, p.max])).toEqual([['Java', 30, 30], ['DSA', 5, 30], ['SQL and DBMS', 20, 20], ['CS basics', 20, 20]]);
  });

  it('has only mock tests left after a full score', () => {
    expect(studyPlan(finished('c', () => true), 9, learner).map((p) => p.title)).toEqual(['Mock tests']);
  });

  it('works for a result without its questions, like one saved on another version', () => {
    const { asked: _a, picks: _p, ...r } = finished('python', () => false);
    expect(wrongAnswers(r)).toEqual([]);
    expect(studyPlan(r, 9, learner)).toHaveLength(4);
  });

  it('links every DSA question to exactly one stop', () => {
    const ids = Object.values(DSA_STOP).flat();
    expect([...ids].sort()).toEqual(MOCK_BANK.filter((q) => q.topic === 'dsa').map((q) => q.id).sort());
  });

  it('says how far the flag is and how much the score grew', () => {
    expect(verdict(55, null).sub).toBe('The flag is at 80. You need 25 more points.');
    expect(verdict(75, 55).sub).toMatch(/^Up 20 points since your first test\./);
    expect(verdict(40, 55).sub).not.toMatch(/Up/);
    expect(verdict(80, null).title).toBe('You reached the flag');
  });
});

describe('weeks left', () => {
  it('counts full weeks to the start of the month', () => {
    expect(weeksLeft('2027-03', '2026-12-28')).toBe(9);
    expect(weeksLeft('2026-12', '2026-12-28')).toBe(0);
    expect(weeksLeft('unsure', '2026-12-28')).toBeNull();
    expect([0, 1, 2].map(weeksText)).toEqual(['Almost time', '1 week left', '2 weeks left']);
  });

  it('asks again once the month has passed, but not when the learner is unsure', () => {
    expect(needsMonth(null, '2026-12-28')).toBe(true);
    expect(needsMonth('2026-11', '2026-12-28')).toBe(true);
    expect(weeksLeft('2026-11', '2026-12-28')).toBeNull();
    expect(needsMonth('2026-12', '2026-12-28')).toBe(false);
    expect(needsMonth('unsure', '2026-12-28')).toBe(false);
  });

  it('offers the next 12 months across the new year', () => {
    const m = monthChoices('2026-12-28');
    expect(m).toHaveLength(12);
    expect([m[0].key, m[1].key, m[11].key]).toEqual(['2026-12', '2027-01', '2027-11']);
    expect(monthText('2027-03')).toBe('March 2027');
  });
});

describe('who it is for', () => {
  it('picks the language from the plan, then the last test, then the track', () => {
    const about = { who: 'college', why: 'job', interest: 'web', lang: 'java' } as const;
    expect(placementLang({ about, stageId: 'c', mockResults: [] })).toBe('java');
    expect(placementLang({ about: null, stageId: 'c', mockResults: [] })).toBe('c');
    expect(placementLang({ about: null, stageId: 'html', mockResults: [finished('java', () => true)] })).toBe('java');
    expect(placementLang({ about: null, stageId: 'html', mockResults: [] })).toBe('python');
  });

  it('leads Home only for placement learners and those who took the test', () => {
    expect(wantsPlacement({ about: null, pathId: 'frontend', mockResults: [] })).toBe(false);
    expect(wantsPlacement({ about: null, pathId: 'sde', mockResults: [] })).toBe(true);
    expect(wantsPlacement({ about: null, pathId: null, mockResults: [finished('c', () => true)] })).toBe(true);
  });
});
