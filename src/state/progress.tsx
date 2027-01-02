import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from 'react';

import { getLesson, STAGES } from '@/content';
import { STREAK_FREEZE, type OutfitId } from '@/content/shop';
import { setHapticsEnabled } from '@/lib/haptics';
import { setTelemetryEnabled, trackAppOpen } from '@/lib/telemetry';
import { accuracyFor, applyStreakFreezes, countsAsLesson, INITIAL, isReplay, keepResults, lessonReward, mockReward, normalize, type Certificate, type InterviewRating, type LearnerLevel, type LessonKind, type MockResult, type Progress } from './model';
import type { CheckpointResult } from '@/content/checkpoints';
import { markKey } from '@/content/paths';
import { endDuel, keepDuels, newKey, withFriend, type DuelFriend, type DuelRun } from '@/content/duel';
import { markRun, WEEKLY, type WeeklyResult } from '@/content/weekly';
import { firstReview, rateCard } from '@/content/review';
import { dayKey, nextStreak, visibleStreak } from './streak';

export type { LearnerLevel, Progress } from './model';

const STORAGE_KEY = 'codeyatra/progress/v1';
export const BIO_MAX = 80;

const RECOMMENDED_STAGE: Record<LearnerLevel, string> = {
  school: 'foundations',
  college: 'html',
  curious: 'foundations',
};

export type LessonResult = { streak: number; extended: boolean; xp: number; coins: number; certificate: Certificate | null };

export type LessonCompletion = {
  lessonId: string;
  kind: LessonKind;
  mistakes: number;
  /** Step keys answered right this time; matching saved mistakes are cleared. */
  reviewed?: string[];
  /** One id per attempt: calling again with the same id returns the first result and awards nothing. */
  claimId: string;
};

type ProgressApi = {
  state: Progress;
  hydrated: boolean;
  today: string;
  todayXp: number;
  streak: number;
  recommendedStageId: string;
  finishOnboarding: (input: {
    name: string;
    level: LearnerLevel;
    /** Starting track; defaults to the one recommended for the level. */
    stageId?: string;
    pathId?: string | null;
    dailyGoal?: number;
    about?: Progress['about'];
    /** Stops of `pathId` the learner already knows. */
    knownStops?: string[];
    reminder?: Progress['reminder'];
  }) => void;
  completeLesson: (completion: LessonCompletion) => LessonResult;
  recordMistake: (key: string) => void;
  /** Adds coins from outside a lesson, e.g. invite rewards. */
  grantCoins: (coins: number, patch?: Partial<Pick<Progress, 'referralsCredited' | 'referred'>>) => void;
  setCertificateVerifyId: (stageId: string, verifyId: string) => void;
  setTelemetry: (on: boolean) => void;
  /** Saves a mock test, adds XP and coins, and counts toward the streak. */
  finishMock: (result: Omit<MockResult, 'at' | 'time'>, claimId: string) => { xp: number; coins: number };
  /** Starts the clock of a Sunday challenge. Does nothing when it was already started or taken. */
  startWeekly: (day: string) => void;
  /** Saves the option picked for question `index` of the challenge in progress. */
  pickWeekly: (index: number, option: number) => void;
  /** Hands in the challenge in progress: a stone, XP and coins like a mock test, and the day's streak. */
  finishWeekly: () => void;
  /** Notes what the ranking knows about a Sunday. */
  updateWeekly: (day: string, patch: Pick<WeeklyResult, 'sent' | 'place' | 'of'>) => void;
  /** Starts a friend challenge, unless one is already running or this one was already taken. There is one try. */
  startDuel: (run: Pick<DuelRun, 'id' | 'kind' | 'asked' | 'host'>) => void;
  /** Saves the option picked for a question of the running friend challenge. */
  pickDuel: (index: number, option: number) => void;
  /** Ends the running friend challenge and gives its XP. Safe to call twice. */
  finishDuel: () => void;
  /** Adds a friend's result to a challenge this learner sent. Safe to call twice. */
  addDuelFriend: (id: string, friend: DuelFriend) => void;
  /** When the learner's placements start ("2027-03"), or 'unsure'. */
  setPlacementMonth: (month: string) => void;
  /** Change the learning plan answered in onboarding: who, why, interest, daily goal (and level from who). */
  updatePlan: (plan: { about: NonNullable<Progress['about']>; dailyGoal: number; level: LearnerLevel }) => void;
  /** Follow a career path (null to stop following). */
  setPath: (pathId: string | null) => void;
  /** Tick or un-tick a path stop the learner already knows. */
  togglePathMark: (pathId: string, stopId: string) => void;
  /** Save or unsave a roadmap stop. */
  toggleBookmark: (pathId: string, stopId: string) => void;
  /** Store a checkpoint attempt (keeps the best score). */
  recordCheckpoint: (id: string, result: CheckpointResult) => void;
  /** Store the learner's own rating of an interview answer. */
  rateInterview: (questionId: string, rating: InterviewRating) => void;
  /** Record a spaced-review answer for a finished module. */
  rateReview: (lessonId: string, remembered: boolean) => void;
  setLevel: (level: LearnerLevel) => void;
  setHaptics: (on: boolean) => void;
  setStage: (stageId: string) => void;
  setName: (name: string) => void;
  setProfile: (profile: Partial<Pick<Progress, 'name' | 'bio' | 'avatar' | 'avatarUrl' | 'avatarColor'>>) => void;
  setReminder: (reminder: Progress['reminder']) => void;
  buyOutfit: (id: OutfitId, price: number) => boolean;
  equipOutfit: (id: OutfitId | null) => void;
  buyStreakFreeze: () => boolean;
  /** Replaces everything, e.g. after merging with the cloud copy. */
  replace: (next: (current: Progress) => Progress) => void;
  reset: () => void;
};

const ProgressContext = createContext<ProgressApi | null>(null);

/** Stages whose written lessons are all complete. */
function finishedStageId(lessonId: string, completed: Progress['completed']): string | null {
  const stage = STAGES.find((s) => s.units.some((u) => u.lessons.some((l) => l.id === lessonId)));
  if (!stage) return null;
  const written = stage.units.flatMap((u) => u.lessons).filter((l) => getLesson(l.id));
  return written.every((l) => completed[l.id]) ? stage.id : null;
}

/** The XP, coins and streak of a finished timed test with `score` right answers. */
function timedTestPaid(s: Progress, score: number, today: string): Progress {
  const { xp, coins } = mockReward(score);
  return {
    ...s,
    xp: s.xp + xp,
    coins: s.coins + coins,
    streak: nextStreak(s.streak, s.lastActive, today).streak,
    lastActive: today,
    dailyXp: { ...s.dailyXp, [today]: (s.dailyXp[today] ?? 0) + xp },
  };
}

export function ProgressProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<Progress>(INITIAL);
  const [hydrated, setHydrated] = useState(false);
  const today = dayKey(new Date());

  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEY)
      .then((raw) => {
        const saved = raw ? applyStreakFreezes(normalize(JSON.parse(raw) as Partial<Progress>), dayKey(new Date())) : null;
        // Before any screen opens, so nothing is ever sent for someone who switched reports off.
        setTelemetryEnabled((saved ?? INITIAL).telemetry);
        if (saved) setState(saved);
        trackAppOpen(dayKey(new Date()));
      })
      .catch(() => {})
      .finally(() => setHydrated(true));
  }, []);

  useEffect(() => {
    if (hydrated) AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(state)).catch(() => {});
  }, [state, hydrated]);

  useEffect(() => {
    setHapticsEnabled(state.haptics);
  }, [state.haptics]);

  useEffect(() => {
    setTelemetryEnabled(state.telemetry);
  }, [state.telemetry]);

  // Rewards already given this session, by claim id, so a double tap can't award twice.
  const claims = useRef(new Map<string, LessonResult | { xp: number; coins: number }>());

  /** Applies a change and stamps it so the newest copy wins when syncing. */
  const update = (fn: (s: Progress) => Progress) => setState((s) => ({ ...fn(s), updatedAt: Date.now() }));

  const api: ProgressApi = {
    state,
    hydrated,
    today,
    todayXp: state.dailyXp[today] ?? 0,
    streak: visibleStreak(state.streak, state.lastActive, today),
    recommendedStageId: RECOMMENDED_STAGE[state.level],
    finishOnboarding: ({ name, level, stageId, pathId, dailyGoal, about, knownStops = [], reminder }) =>
      update((s) => ({
        ...s,
        onboarded: true,
        name: name.trim(),
        level,
        stageId: stageId ?? RECOMMENDED_STAGE[level],
        pathId: pathId === undefined ? s.pathId : pathId,
        dailyGoal: dailyGoal ?? s.dailyGoal,
        about: about ?? s.about,
        reminder: reminder ?? s.reminder,
        pathMarks: pathId ? { ...s.pathMarks, ...Object.fromEntries(knownStops.map((id) => [markKey(pathId, id), today])) } : s.pathMarks,
      })),
    completeLesson: ({ lessonId, kind, mistakes, reviewed = [], claimId }) => {
      const claimed = claims.current.get(claimId);
      if (claimed) return claimed as LessonResult;
      const { xp, coins } = lessonReward(kind, mistakes, isReplay(state, lessonId));
      const accuracy = accuracyFor(mistakes);
      const streakResult = nextStreak(state.streak, state.lastActive, today);
      const prev = state.completed[lessonId];
      const completed = {
        ...state.completed,
        [lessonId]: { xp: (prev?.xp ?? 0) + xp, accuracy: Math.max(prev?.accuracy ?? 0, accuracy), at: prev?.at ?? today },
      };
      const stageId = finishedStageId(lessonId, completed);
      const certificate: Certificate | null = stageId && !state.certificates[stageId] ? { stageId, name: state.name || 'Explorer', date: today } : null;

      update((s) => ({
        ...s,
        xp: s.xp + xp,
        coins: s.coins + coins,
        streak: streakResult.streak,
        lastActive: today,
        dailyXp: { ...s.dailyXp, [today]: (s.dailyXp[today] ?? 0) + xp },
        // A review is extra practice: it isn't stored as a lesson, it clears the mistakes it fixed.
        completed: lessonId === 'review' ? s.completed : { ...s.completed, [lessonId]: completed[lessonId] },
        mistakes: reviewed.length ? Object.fromEntries(Object.entries(s.mistakes).filter(([k]) => !reviewed.includes(k))) : s.mistakes,
        certificates: certificate ? { ...s.certificates, [certificate.stageId]: certificate } : s.certificates,
        // A module finished for the first time joins the review schedule (due tomorrow).
        reviews: kind === 'lesson' && !prev && countsAsLesson(lessonId) && !s.reviews[lessonId] ? { ...s.reviews, [lessonId]: firstReview(today) } : s.reviews,
      }));
      const result = { ...streakResult, xp, coins, certificate };
      claims.current.set(claimId, result);
      return result;
    },
    grantCoins: (coins, patch = {}) => update((s) => ({ ...s, ...patch, coins: s.coins + coins })),
    setCertificateVerifyId: (stageId, verifyId) =>
      update((s) => (s.certificates[stageId] ? { ...s, certificates: { ...s.certificates, [stageId]: { ...s.certificates[stageId], verifyId } } } : s)),
    setTelemetry: (on) => update((s) => ({ ...s, telemetry: on })),
    finishMock: (result, claimId) => {
      const claimed = claims.current.get(claimId);
      if (claimed) return claimed as { xp: number; coins: number };
      const { xp, coins } = mockReward(result.score);
      claims.current.set(claimId, { xp, coins });
      const streakResult = nextStreak(state.streak, state.lastActive, today);
      const saved: MockResult = { ...result, at: today, time: Date.now() };
      update((s) => ({
        ...s,
        xp: s.xp + xp,
        coins: s.coins + coins,
        streak: streakResult.streak,
        lastActive: today,
        dailyXp: { ...s.dailyXp, [today]: (s.dailyXp[today] ?? 0) + xp },
        mockResults: keepResults([saved, ...s.mockResults]),
      }));
      return { xp, coins };
    },
    startWeekly: (day) =>
      update((s) => (s.weekly[day] || s.weeklyRun?.day === day ? s : { ...s, weeklyRun: { day, startedAt: Date.now(), picks: Array(WEEKLY.count).fill(null) } })),
    pickWeekly: (index, option) =>
      update((s) => (s.weeklyRun ? { ...s, weeklyRun: { ...s.weeklyRun, picks: s.weeklyRun.picks.map((p, i) => (i === index ? option : p)) } } : s)),
    // Everything is worked out from the saved state, so calling it twice hands in once.
    finishWeekly: () =>
      update((s) => {
        const run = s.weeklyRun;
        if (!run) return s;
        if (s.weekly[run.day]) return { ...s, weeklyRun: null };
        const result = markRun(run, Date.now());
        return { ...timedTestPaid(s, result.score, today), weeklyRun: null, weekly: { ...s.weekly, [run.day]: result } };
      }),
    updateWeekly: (day, patch) => update((s) => (s.weekly[day] ? { ...s, weekly: { ...s.weekly, [day]: { ...s.weekly[day], ...patch } } } : s)),
    startDuel: (run) =>
      update((s) =>
        s.duelRun || s.duels.some((d) => d.id === run.id) ? s : { ...s, duelRun: { ...run, startedAt: Date.now(), picks: Array(run.asked.length).fill(null) } },
      ),
    pickDuel: (index, option) =>
      update((s) => (s.duelRun ? { ...s, duelRun: { ...s.duelRun, picks: s.duelRun.picks.map((p, i) => (i === index ? option : p)) } } : s)),
    finishDuel: () => {
      const key = newKey(6);
      update((s) => {
        const run = s.duelRun;
        if (!run) return s;
        if (s.duels.some((d) => d.id === run.id)) return { ...s, duelRun: null };
        const done = endDuel(run, Date.now(), key);
        return { ...timedTestPaid(s, done.picks.filter((p) => p === 0).length, today), duelRun: null, duels: keepDuels([done, ...s.duels]) };
      });
    },
    addDuelFriend: (id, friend) => update((s) => ({ ...s, duels: s.duels.map((d) => (d.id === id ? withFriend(d, friend) : d)) })),
    setPlacementMonth: (placementMonth) => update((s) => ({ ...s, placementMonth })),
    updatePlan: ({ about, dailyGoal, level }) => update((s) => ({ ...s, about, dailyGoal, level })),
    setPath: (pathId) => update((s) => ({ ...s, pathId })),
    togglePathMark: (pathId, stopId) =>
      update((s) => {
        const key = `${pathId}/${stopId}`;
        const { [key]: had, ...rest } = s.pathMarks;
        return { ...s, pathMarks: had ? rest : { ...s.pathMarks, [key]: today } };
      }),
    toggleBookmark: (pathId, stopId) =>
      update((s) => {
        const key = `${pathId}/${stopId}`;
        const { [key]: had, ...rest } = s.bookmarks;
        return { ...s, bookmarks: had ? rest : { ...s.bookmarks, [key]: today } };
      }),
    recordCheckpoint: (id, result) =>
      update((s) => ({ ...s, checkpoints: { ...s.checkpoints, [id]: { ...result, best: Math.max(result.score, s.checkpoints[id]?.best ?? 0) } } })),
    rateReview: (lessonId, remembered) => update((s) => ({ ...s, reviews: { ...s.reviews, [lessonId]: rateCard(s.reviews[lessonId], remembered, today) } })),
    rateInterview: (questionId, rating) => update((s) => ({ ...s, interview: { ...s.interview, [questionId]: { rating, at: today } } })),
    recordMistake: (key) => update((s) => ({ ...s, mistakes: { ...s.mistakes, [key]: today } })),
    setLevel: (level) => update((s) => ({ ...s, level })),
    setHaptics: (on) => update((s) => ({ ...s, haptics: on })),
    setStage: (stageId) => update((s) => ({ ...s, stageId })),
    setName: (name) => update((s) => ({ ...s, name: name.trim().slice(0, 24) })),
    setProfile: (profile) =>
      update((s) => ({
        ...s,
        ...profile,
        name: profile.name !== undefined ? profile.name.trim().slice(0, 24) : s.name,
        bio: profile.bio !== undefined ? profile.bio.trim().slice(0, BIO_MAX) : s.bio,
      })),
    setReminder: (reminder) => update((s) => ({ ...s, reminder })),
    buyOutfit: (id, price) => {
      if (state.coins < price || state.inventory.includes(id)) return false;
      update((s) => ({ ...s, coins: s.coins - price, inventory: [...s.inventory, id], outfit: id }));
      return true;
    },
    equipOutfit: (id) => update((s) => ({ ...s, outfit: id })),
    buyStreakFreeze: () => {
      if (state.coins < STREAK_FREEZE.price || state.streakFreezes >= STREAK_FREEZE.max) return false;
      update((s) => ({ ...s, coins: s.coins - STREAK_FREEZE.price, streakFreezes: s.streakFreezes + 1 }));
      return true;
    },
    replace: setState,
    reset: () => setState({ ...INITIAL, updatedAt: Date.now() }),
  };

  return <ProgressContext.Provider value={api}>{children}</ProgressContext.Provider>;
}

export function useProgress() {
  const ctx = useContext(ProgressContext);
  if (!ctx) throw new Error('useProgress must be used inside ProgressProvider');
  return ctx;
}
