import { describe, expect, it } from '@jest/globals';

import { getLesson } from '@/content';
import { FILM_LESSONS, placeWithFilms } from '@/content/films';
import { applyStreakFreezes, INITIAL, keepResults, mergeProgress, normalize, weekStart, weekXp, type MockResult, type Progress } from '../model';

const p = (over: Partial<Progress>): Progress => ({ ...INITIAL, ...over });

describe('mergeProgress', () => {
  it('keeps the photo on this phone, and takes profile text from the newer copy', () => {
    const phone = p({ avatar: 'file:///me.jpg', bio: 'old', updatedAt: 1 });
    const cloud = p({ avatar: null, avatarUrl: 'https://x/a.jpg', bio: 'Learning React', updatedAt: 2 });
    const merged = mergeProgress(phone, cloud);
    expect(merged.avatar).toBe('file:///me.jpg');
    expect(merged.avatarUrl).toBe('https://x/a.jpg');
    expect(merged.bio).toBe('Learning React');
  });

  it('keeps lessons and XP from both copies', () => {
    const phone = p({ xp: 120, completed: { a: { xp: 25, accuracy: 76, at: '2026-10-05' } }, dailyXp: { '2026-10-05': 25 }, updatedAt: 2 });
    const cloud = p({ xp: 90, completed: { a: { xp: 30, accuracy: 100, at: '2026-10-07' }, b: { xp: 15, accuracy: 88, at: '2026-10-06' } }, dailyXp: { '2026-10-05': 10, '2026-10-06': 15 }, updatedAt: 1 });
    const m = mergeProgress(phone, cloud);
    expect(Object.keys(m.completed).sort()).toEqual(['a', 'b']);
    expect(m.completed.a).toEqual({ xp: 30, accuracy: 100, at: '2026-10-05' });
    expect(m.dailyXp).toEqual({ '2026-10-05': 25, '2026-10-06': 15 });
    expect(m.xp).toBe(120);
  });

  it('takes the more recent streak and the newer settings', () => {
    const phone = p({ streak: 3, lastActive: '2026-10-07', haptics: false, coins: 40, updatedAt: 5 });
    const cloud = p({ streak: 9, lastActive: '2026-10-01', haptics: true, coins: 90, inventory: ['safa'], updatedAt: 9 });
    const m = mergeProgress(phone, cloud);
    expect([m.streak, m.lastActive]).toEqual([3, '2026-10-07']);
    expect([m.haptics, m.coins]).toEqual([true, 90]);
    expect(m.inventory).toEqual(['safa']);
  });

  it('never lets a guest copy blank out the account the first time they meet', () => {
    const about = { who: 'college', why: 'job', interest: 'unsure' } as const;
    const guest = p({ coins: 15, dailyGoal: 40, updatedAt: 9 });
    const account = p({ coins: 320, streakFreezes: 2, about, pathId: 'sde', avatarUrl: 'https://x/a.jpg', outfit: 'safa', bio: 'Hi', dailyGoal: 20, updatedAt: 5 });
    const m = mergeProgress(guest, account, true);
    expect(m).toMatchObject({ coins: 320, streakFreezes: 2, about, pathId: 'sde', avatarUrl: 'https://x/a.jpg', outfit: 'safa', bio: 'Hi' });
    // So does a setting changed in the account, such as sending no usage data.
    expect(mergeProgress(guest, p({ ...account, telemetry: false, haptics: false }), true)).toMatchObject({ telemetry: false, haptics: false });
    // An answer they just gave still counts.
    expect(m.dailyGoal).toBe(40);
    expect(mergeProgress(p({ ...guest, pathId: 'frontend' }), account, true).pathId).toBe('frontend');
    // Later, blanks and lower numbers are real: spent coins, a removed photo.
    expect(mergeProgress(guest, account)).toMatchObject({ coins: 15, avatarUrl: null, pathId: null });
  });

  it('fills fields missing from older saves', () => {
    expect(normalize({ xp: 10 } as Partial<Progress>).reminder).toEqual(INITIAL.reminder);
  });

  it('keeps saved mistakes of 1.5.0 on the same question after animations were added', () => {
    const old = { mistakes: { 'c-loops#0': 'd', 'c-loops#4': 'd', 'c-pointers#1': 'd', 'c-pointers#2': 'd', 'c-vars#3': 'd' } };
    const moved = { 'c-loops#0': 'd', 'c-loops#5': 'd', 'c-pointers#2': 'd', 'c-pointers#4': 'd', 'c-vars#3': 'd' };
    const first = normalize(old);
    expect(first.mistakes).toEqual(moved);
    // Only once: a save from this version stays as it is.
    expect(normalize(first).mistakes).toEqual(moved);
  });
  it('moves every step to the same step in the lesson with films', () => {
    for (const [id, keys] of Object.entries(FILM_LESSONS)) {
      const now = getLesson(id)!.steps;
      const before = now.filter((x) => x.type !== 'watch');
      expect(now.length - before.length).toBe(keys.length);
      before.forEach((x, i) => expect(now[placeWithFilms(id, i)]).toBe(x));
    }
  });
});

describe('mock results', () => {
  const r = (over: Partial<MockResult>): MockResult => ({ kind: 'dsa', score: 5, total: 10, seconds: 60, at: '2026-12-28', topics: {}, ...over });

  it('keep the newest first when two phones have tests from the same day', () => {
    const morning = r({ kind: 'placement', score: 11, time: 100 });
    const evening = r({ kind: 'placement', score: 15, time: 900 });
    const m = mergeProgress(p({ mockResults: [evening, morning], updatedAt: 2 }), p({ mockResults: [morning], updatedAt: 1 }));
    expect(m.mockResults.map((x) => x.score)).toEqual([15, 11]);
  });

  it('never drop the first placement score', () => {
    const first = r({ kind: 'placement', score: 11, at: '2026-10-01' });
    const kept = keepResults([...Array.from({ length: 40 }, (_, i) => r({ time: i })), first]);
    expect(kept).toHaveLength(30);
    expect(kept[29]).toBe(first);
  });

  it('keep the placement month when a guest signs in', () => {
    const m = mergeProgress(p({ updatedAt: 9 }), p({ placementMonth: '2027-03', updatedAt: 1 }), true);
    expect(m.placementMonth).toBe('2027-03');
  });
});

describe('streak freezes', () => {
  it('cover missed days when there are enough', () => {
    const r = applyStreakFreezes(p({ streak: 8, lastActive: '2026-10-04', streakFreezes: 2 }), '2026-10-07');
    expect([r.lastActive, r.streakFreezes, r.streak]).toEqual(['2026-10-06', 0, 8]);
  });

  it('do nothing when too many days were missed', () => {
    const before = p({ streak: 8, lastActive: '2026-10-01', streakFreezes: 1 });
    expect(applyStreakFreezes(before, '2026-10-07')).toBe(before);
  });
});

describe('weekly XP', () => {
  it('counts Monday to today', () => {
    expect(weekStart('2026-10-07')).toBe('2026-10-05');
    expect(weekXp(p({ dailyXp: { '2026-10-04': 50, '2026-10-05': 20, '2026-10-07': 10 } }), '2026-10-07')).toBe(30);
  });
});

describe('normalize v1 saves', () => {
  it('moves old stage ids to the matching track and fills new profile fields', () => {
    const n = normalize({ stageId: 'fullstack' });
    expect(n.stageId).toBe('react');
    expect(n.bio).toBe('');
    expect(n.avatar).toBeNull();
  });
});

describe('Sunday stones on two phones', () => {
  const stone = (score: number, at: number) => ({ score, seconds: 300, picks: [], at });
  const run = { day: '2027-01-10', startedAt: 5, picks: [] };

  it('keeps all stones, and drops a run that was handed in on the other phone', () => {
    const local = { ...INITIAL, weekly: { '2027-01-03': stone(6, 1) }, weeklyRun: run, updatedAt: 2 };
    const remote = { ...INITIAL, weekly: { '2027-01-10': stone(8, 9) }, updatedAt: 3 };
    expect(mergeProgress(local, remote).weekly).toEqual({ '2027-01-03': stone(6, 1), '2027-01-10': stone(8, 9) });
    expect(mergeProgress(local, remote).weeklyRun).toBeNull();
    expect(mergeProgress(local, { ...remote, weekly: {} }).weeklyRun).toEqual(run);
  });
});
