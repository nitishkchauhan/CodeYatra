// The learner's saved state, and the pure rules that change it.
import { addDays } from './streak';
import type { CheckpointResult } from '@/content/checkpoints';
import { mergeDuels, type Duel, type DuelRun } from '@/content/duel';
import { placeWithFilms } from '@/content/films';
import { mergeReviews, type ReviewCard } from '@/content/review';
import type { About } from '@/content/paths/recommend';
import { mergeWeekly, type WeeklyResult, type WeeklyRun } from '@/content/weekly';

export type LearnerLevel = 'school' | 'college' | 'curious';

export type Completion = { xp: number; accuracy: number; at: string };
/** verifyId is set once the certificate is registered online, so anyone can verify it. */
/** One finished mock test. `topics` maps topic → [right, asked]. */
export type MockResult = {
  kind: string;
  score: number;
  total: number;
  seconds: number;
  at: string;
  topics: Record<string, [number, number]>;
  /** When it was finished (milliseconds), to order tests of the same day. Missing on older results. */
  time?: number;
  /** Placement test only: the question ids, and the option picked for each (0 is right, null is skipped). */
  asked?: string[];
  picks?: (number | null)[];
};

/** The placement test's `kind` in `mockResults`. */
export const PLACEMENT_KIND = 'placement';
const MAX_RESULTS = 30;

/** Newest first, at most 30. The first placement score always stays: later scores are compared with it. */
export function keepResults(results: MockResult[]): MockResult[] {
  const sorted = [...results].sort((a, b) => (a.at !== b.at ? (a.at < b.at ? 1 : -1) : (b.time ?? 0) - (a.time ?? 0)));
  const kept = sorted.slice(0, MAX_RESULTS);
  const first = sorted.filter((r) => r.kind === PLACEMENT_KIND).pop();
  return first && !kept.includes(first) ? [...kept.slice(0, -1), first] : kept;
}

/** A checkpoint's latest attempt, plus the best score so far. */
export type CheckpointRecord = CheckpointResult & { best: number };
/** How the learner rated their own answer to an interview question. */
export type InterviewRating = 'knew' | 'partly' | 'missed';

export type Certificate = { stageId: string; name: string; date: string; verifyId?: string };

export type Progress = {
  version: 1;
  onboarded: boolean;
  name: string;
  level: LearnerLevel;
  haptics: boolean;
  stageId: string;
  xp: number;
  coins: number;
  streak: number;
  lastActive: string | null;
  streakFreezes: number;
  dailyXp: Record<string, number>;
  completed: Record<string, Completion>;
  certificates: Record<string, Certificate>;
  inventory: string[];
  outfit: string | null;
  /** Photo on this device (file or data URI). Never synced: other devices use avatarUrl. */
  avatar: string | null;
  /** Public URL of the uploaded photo, when signed in. */
  avatarUrl: string | null;
  avatarColor: string;
  bio: string;
  /** Steps answered wrong, as "lessonId#stepIndex" → day. Cleared when reviewed correctly. */
  mistakes: Record<string, string>;
  /** Invite rewards already given for friends who joined with your code. */
  referralsCredited: number;
  /** Whether this learner has redeemed a friend's code (one per account). */
  referred: boolean;
  /** Anonymous crash reports and usage events. */
  telemetry: boolean;
  /** Newest first, at most 30 (see `keepResults`). */
  mockResults: MockResult[];
  /** When placements start, as "2027-03". 'unsure' if the learner doesn't know yet, null if never asked. */
  placementMonth: string | null;
  /** Sunday challenges taken, by the Sunday's date. Each one is a stone and is never dropped. */
  weekly: Record<string, WeeklyResult>;
  /** The Sunday challenge in progress. */
  weeklyRun: WeeklyRun | null;
  /** Friend challenges finished, newest first, at most 30 (see `keepDuels`). */
  duels: Duel[];
  /** The friend challenge in progress. */
  duelRun: DuelRun | null;
  reminder: { enabled: boolean; hour: number; minute: number };
  /** XP a day the learner aims for (set from minutes a day in onboarding). */
  dailyGoal: number;
  /** Onboarding answers, kept to personalise suggestions. */
  about: About | null;
  /** Career path the learner is following, e.g. "frontend". */
  pathId: string | null;
  /** Path stops ticked by the learner ("pathId/stopId" → day), e.g. topics they already know. */
  pathMarks: Record<string, string>;
  /** Saved roadmap stops ("pathId/stopId" → day). */
  bookmarks: Record<string, string>;
  /** Section checkpoints by id ("check-<path>-<section>"). Passing one is the evidence for "mastered". */
  checkpoints: Record<string, CheckpointRecord>;
  /** Interview questions the learner has answered, with their own rating. */
  interview: Record<string, { rating: InterviewRating; at: string }>;
  /** Spaced review schedule for finished modules (lesson id → box and next due day). */
  reviews: Record<string, ReviewCard>;
  /** Milliseconds; the newer side wins settings when merging phone and cloud copies. */
  updatedAt: number;
  /** The account this phone's copy was last merged with. Null for a guest: the account may then hold things this copy never had. */
  syncedAs: string | null;
};

export const INITIAL: Progress = {
  version: 1,
  onboarded: false,
  name: '',
  level: 'school',
  haptics: true,
  stageId: 'foundations',
  xp: 0,
  coins: 0,
  streak: 0,
  lastActive: null,
  streakFreezes: 0,
  dailyXp: {},
  completed: {},
  certificates: {},
  inventory: [],
  outfit: null,
  avatar: null,
  avatarUrl: null,
  avatarColor: '#1F1B83',
  bio: '',
  mistakes: {},
  referralsCredited: 0,
  referred: false,
  telemetry: true,
  mockResults: [],
  placementMonth: null,
  weekly: {},
  weeklyRun: null,
  duels: [],
  duelRun: null,
  reminder: { enabled: false, hour: 19, minute: 0 },
  dailyGoal: 20,
  about: null,
  pathId: null,
  pathMarks: {},
  bookmarks: {},
  checkpoints: {},
  interview: {},
  reviews: {},
  updatedAt: 0,
  syncedAs: null,
};

const withMovedSteps = (mistakes: Progress['mistakes']): Progress['mistakes'] =>
  Object.fromEntries(
    Object.entries(mistakes).map(([key, day]) => {
      const [id, step] = key.split('#');
      return [`${id}#${placeWithFilms(id, Number(step))}`, day];
    }),
  );

/** Fills fields added in newer app versions when loading older saves. */
export function normalize(raw: Partial<Progress> | null | undefined): Progress {
  const p: Progress = { ...INITIAL, ...(raw ?? {}), reminder: { ...INITIAL.reminder, ...(raw?.reminder ?? {}) } };
  // v1 had four broad stages; they became language tracks.
  // Saves from before 1.6.0 have no `duels`. Lessons got animations in 1.6.0, which moved the steps after them.
  const mistakes = raw?.mistakes && !raw.duels ? withMovedSteps(raw.mistakes) : p.mistakes;
  return { ...p, mistakes, stageId: LEGACY_STAGES[p.stageId] ?? p.stageId };
}

/** Lessons that count toward progress: daily challenges and reviews are extra practice. */
/** Module lessons and projects; not daily challenges, mistake reviews or module practice. */
export const countsAsLesson = (id: string) => !id.startsWith('daily-') && !id.startsWith('drill-') && !id.startsWith('check-') && id !== 'review';

export type LessonKind = 'lesson' | 'practice' | 'project';

/** Accuracy shown after a lesson: each mistake costs 12 points, never below 50%. */
export const accuracyFor = (mistakes: number) => Math.max(50, 100 - mistakes * 12);

/**
 * Reward rules, used both for what the completion screen shows and what is awarded.
 * - First completion: lesson 25 XP / 10 coins, practice 15 / 5, project 60 / 30, plus 5 XP and 5 coins for no mistakes.
 * - Replaying something already finished: 5 XP and no coins, so rewards cannot be farmed.
 * - Daily challenges and mistake reviews are never replays: each one is a new set of exercises.
 * - Module practice and checkpoints pay once; doing the same set again is a replay.
 */
export function lessonReward(kind: LessonKind, mistakes: number, alreadyDone: boolean): { xp: number; coins: number } {
  if (alreadyDone) return { xp: 5, coins: 0 };
  const perfect = mistakes === 0;
  const xp = (kind === 'project' ? 60 : kind === 'lesson' ? 25 : 15) + (perfect ? 5 : 0);
  const coins = (kind === 'project' ? 30 : kind === 'lesson' ? 10 : 5) + (perfect ? 5 : 0);
  return { xp, coins };
}

/** A timed test pays 3 XP and a coin for each right answer. */
export const mockReward = (score: number) => ({ xp: score * 3, coins: score });

/** Whether finishing this lesson again counts as a replay. */
export const isReplay = (p: Pick<Progress, 'completed'>, lessonId: string) =>
  (countsAsLesson(lessonId) || lessonId.startsWith('drill-') || lessonId.startsWith('check-')) && !!p.completed[lessonId];

const LEGACY_STAGES: Record<string, string> = { web: 'html', fullstack: 'react' };

/** Settings `newer` still has at their starting value, taken from `older`: a choice made there, like no usage data, stays. */
function untouched(newer: Progress, older: Progress): Partial<Progress> {
  const keys = ['avatarColor', 'haptics', 'telemetry', 'reminder'] as const;
  return Object.fromEntries(keys.filter((k) => JSON.stringify(newer[k]) === JSON.stringify(INITIAL[k])).map((k) => [k, older[k]]));
}

/**
 * Combines the phone's copy with the cloud copy without losing anything:
 * lessons and items are unioned, per-day XP takes the higher value, the more
 * recent streak wins, and the newer copy decides settings and spendables.
 *
 * `firstTime` is for a phone that has never been merged with this account (someone who used the app as a guest,
 * then signed in). Its zeros and blanks mean "not known here", not "spent" or "removed", so they never replace
 * what the account has. Later merges can't do this, or spent coins would come back.
 */
export function mergeProgress(local: Progress, remote: Progress, firstTime = false): Progress {
  const newer = remote.updatedAt > local.updatedAt ? remote : local;
  const older = newer === local ? remote : local;

  const completed: Record<string, Completion> = { ...remote.completed };
  for (const [id, c] of Object.entries(local.completed)) {
    const r = completed[id];
    completed[id] = r ? { xp: Math.max(r.xp, c.xp), accuracy: Math.max(r.accuracy, c.accuracy), at: r.at < c.at ? r.at : c.at } : c;
  }

  const dailyXp: Record<string, number> = { ...remote.dailyXp };
  for (const [day, xp] of Object.entries(local.dailyXp)) dailyXp[day] = Math.max(dailyXp[day] ?? 0, xp);

  const streakSide =
    (local.lastActive ?? '') > (remote.lastActive ?? '')
      ? local
      : (remote.lastActive ?? '') > (local.lastActive ?? '')
        ? remote
        : local.streak >= remote.streak
          ? local
          : remote;

  const weekly = mergeWeekly(local.weekly, remote.weekly);
  const run = local.weeklyRun ?? remote.weeklyRun;
  const duels = mergeDuels(local.duels, remote.duels);
  const duelRun = local.duelRun ?? remote.duelRun;

  return {
    ...newer,
    ...(firstTime
      ? {
          coins: Math.max(local.coins, remote.coins),
          streakFreezes: Math.max(local.streakFreezes, remote.streakFreezes),
          about: newer.about ?? older.about,
          pathId: newer.pathId ?? older.pathId,
          placementMonth: newer.placementMonth ?? older.placementMonth,
          avatarUrl: newer.avatarUrl ?? older.avatarUrl,
          outfit: newer.outfit ?? older.outfit,
          bio: newer.bio || older.bio,
          ...untouched(newer, older),
        }
      : null),
    onboarded: local.onboarded || remote.onboarded,
    name: newer.name || local.name || remote.name,
    xp: Math.max(local.xp, remote.xp),
    streak: streakSide.streak,
    lastActive: streakSide.lastActive,
    dailyXp,
    completed,
    // Keep whichever copy of a certificate has its online verification id.
    certificates: Object.fromEntries(
      [...new Set([...Object.keys(remote.certificates), ...Object.keys(local.certificates)])].map((k) => {
        const l = local.certificates[k];
        const r = remote.certificates[k];
        return [k, l && r ? { ...r, ...l, verifyId: l.verifyId ?? r.verifyId } : (l ?? r)];
      }),
    ),
    inventory: [...new Set([...remote.inventory, ...local.inventory])],
    mistakes: { ...remote.mistakes, ...local.mistakes },
    // Ticks from either phone are kept; un-ticking only applies on the phone where it happened.
    pathMarks: { ...remote.pathMarks, ...local.pathMarks },
    bookmarks: { ...remote.bookmarks, ...local.bookmarks },
    // The newer attempt wins, but the best score is kept from both phones.
    checkpoints: Object.fromEntries(
      [...new Set([...Object.keys(remote.checkpoints), ...Object.keys(local.checkpoints)])].map((k) => {
        const l = local.checkpoints[k];
        const r = remote.checkpoints[k];
        if (!l || !r) return [k, l ?? r];
        const latest = l.at >= r.at ? l : r;
        return [k, { ...latest, best: Math.max(l.best, r.best) }];
      }),
    ),
    interview: { ...remote.interview, ...local.interview },
    reviews: mergeReviews(local.reviews, remote.reviews),
    referralsCredited: Math.max(local.referralsCredited, remote.referralsCredited),
    referred: local.referred || remote.referred,
    mockResults: keepResults([
      ...new Map([...remote.mockResults, ...local.mockResults].map((r) => [`${r.time ?? r.at}|${r.kind}|${r.score}|${r.seconds}`, r])).values(),
    ]),
    weekly,
    weeklyRun: run && !weekly[run.day] ? run : null,
    duels,
    duelRun: duelRun && !duels.some((d) => d.id === duelRun.id) ? duelRun : null,
    avatar: local.avatar,
    updatedAt: Math.max(local.updatedAt, remote.updatedAt),
  };
}

/**
 * Spends streak freezes to cover missed days, so a learner who was away one
 * or two days keeps their streak if they had freezes saved up.
 */
export function applyStreakFreezes(p: Progress, today: string): Progress {
  if (!p.lastActive || p.streak === 0) return p;
  let missed = 0;
  let day = addDays(p.lastActive, 1);
  while (day < today && missed <= p.streakFreezes) {
    missed++;
    day = addDays(day, 1);
  }
  if (missed === 0 || missed > p.streakFreezes) return p;
  return { ...p, lastActive: addDays(today, -1), streakFreezes: p.streakFreezes - missed };
}

/** Monday of the week containing `day`, as YYYY-MM-DD. */
export function weekStart(day: string): string {
  const [y, m, d] = day.split('-').map(Number);
  const weekday = (new Date(y, m - 1, d).getDay() + 6) % 7;
  return addDays(day, -weekday);
}

export function weekXp(p: Progress, today: string): number {
  const start = weekStart(today);
  return Object.entries(p.dailyXp).reduce((sum, [day, xp]) => (day >= start && day <= today ? sum + xp : sum), 0);
}
