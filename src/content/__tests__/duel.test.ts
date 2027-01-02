import { describe, expect, it } from '@jest/globals';

import { DUEL, DUEL_MS, endDuel, keepDuels, mergeDuels, newKey, outcome, withFriend, type Duel, type DuelSide } from '../duel';
import { DUEL_KINDS, duelOptions, firstKind, pickDuel, questionsOf } from '../duelPaper';
import { indiaTime } from '../weekly';
import { weeklyPaper } from '../weeklyPaper';

const side = (marks: string, seconds: number, name = 'Asha'): DuelSide => ({ name, marks, seconds });
const friend = (key: string) => ({ ...side('11000', 90, key), key });
const duel = (id: string, at: number, more: Partial<Duel> = {}): Duel => ({ id, kind: 'mix', asked: [], picks: [0, 0, 1, null, 0], seconds: 60, at, key: 'me1234', friends: [], ...more });
const NOW = Date.parse('2027-01-02T10:00:00Z');

describe('the questions of a challenge', () => {
  it.each(DUEL_KINDS.map((k) => k.id))('picks 5 different questions for %s that make sense on their own', (kind) => {
    for (let i = 0; i < 60; i++) {
      const ids = pickDuel(kind, [], NOW);
      expect(new Set(ids).size).toBe(DUEL.count);
      for (const q of questionsOf(ids)!) {
        if (kind === 'mix' || kind === 'dsa') expect([q.id, q.code, ['python', 'c', 'cpp', 'java'].includes(q.topic)]).toEqual([q.id, undefined, false]);
        else if (kind === 'aptitude') expect(['quant', 'reasoning']).toContain(q.topic);
        else expect(q.topic).toBe(kind);
      }
    }
  });

  it('never gives away the coming Sunday challenge, or today’s', () => {
    const secret = weeklyPaper('2027-01-03').map((q) => q.id);
    const next = weeklyPaper('2027-01-10').map((q) => q.id);
    for (const kind of ['mix', 'dsa'])
      for (let i = 0; i < 100; i++) {
        expect(pickDuel(kind, [], NOW).filter((id) => secret.includes(id))).toEqual([]);
        expect(pickDuel(kind, [], indiaTime('2027-01-03', 12 * 60)).filter((id) => [...secret, ...next].includes(id))).toEqual([]);
      }
  });

  it('asks new questions first, and still works when all were used', () => {
    for (const { id } of DUEL_KINDS) {
      const past: string[][] = [];
      for (let i = 0; i < 3; i++) past.unshift(pickDuel(id, past, NOW));
      expect(new Set(past.flat()).size).toBe(15);
      for (let i = 0; i < 60; i++) past.unshift(pickDuel(id, past, NOW));
      expect(past.every((p) => new Set(p).size === 5 && !!questionsOf(p))).toBe(true);
    }
  });

  it('says when a question is not in this app version', () => {
    expect(questionsOf(['dsa1', 'from-the-future'])).toBeNull();
  });

  it('keeps the option order when the learner comes back', () => {
    const [q] = questionsOf(['dsa1'])!;
    expect(duelOptions(q, 5)).toEqual(duelOptions(q, 5));
    expect([...duelOptions(q, 5)].sort()).toEqual([0, 1, 2, 3]);
  });

  it('suggests the placement mix to placement students, and their language to others', () => {
    expect(firstKind(true, 'python', 'java')).toBe('mix');
    expect(firstKind(false, 'python')).toBe('python');
    expect(firstKind(false, 'html')).toBe('mix');
    expect(firstKind(false, 'html', 'cpp')).toBe('cpp');
  });
});

describe('who won', () => {
  it('counts right answers first, then time', () => {
    expect(outcome(side('11110', 200), side('11100', 20))).toBe('won');
    expect(outcome(side('11100', 50), side('00111', 40))).toBe('lost');
    expect(outcome(side('11100', 40), side('00111', 40))).toBe('draw');
  });

  it('never counts more than the 4 minutes', () => {
    const run = { id: 'a', kind: 'mix', asked: [], startedAt: 1000, picks: [0, null, 2, 0, 0] };
    expect(endDuel(run, 31_000, 'k')).toMatchObject({ seconds: 30, at: 31_000, friends: [] });
    expect(endDuel(run, 99_999_999, 'k')).toMatchObject({ seconds: 240, at: 1000 + DUEL_MS });
  });

  it('adds each friend once, never the learner, and only to a challenge they sent', () => {
    const d = withFriend(withFriend(duel('a', 1), friend('f1')), friend('f1'));
    expect(d.friends).toHaveLength(1);
    expect(withFriend(d, friend('me1234')).friends).toHaveLength(1);
    expect(withFriend(duel('b', 1, { host: side('11111', 9) }), friend('f1')).friends).toHaveLength(0);
  });
});

describe('two phones together', () => {
  it('keeps the first try, and the friends of both', () => {
    const a = [duel('x', 5, { seconds: 50, friends: [friend('f1')] }), duel('y', 2)];
    const b = [duel('x', 9, { seconds: 90, friends: [friend('f2'), friend('f1')] })];
    for (const both of [mergeDuels(a, b), mergeDuels(b, a)]) {
      expect(both.map((d) => d.id)).toEqual(['x', 'y']);
      expect(both[0].seconds).toBe(50);
      expect(both[0].friends.map((f) => f.key).sort()).toEqual(['f1', 'f2']);
    }
  });

  it('keeps the newest 30', () => {
    const kept = keepDuels(Array.from({ length: 40 }, (_, i) => duel(`d${i}`, i)));
    expect([kept.length, kept[0].id, kept[29].id]).toEqual([30, 'd39', 'd10']);
  });

  it('makes keys a link can carry', () => {
    for (let i = 0; i < 200; i++) expect(newKey(8)).toMatch(/^[a-z0-9]{8}$/);
  });
});
