// The Sunday challenge: the same 10 questions for every student, once a week. All times are India time, whatever the
// phone's time zone, so everyone takes it in the same hours and the ranking opens for all at once.
// The questions are in weeklyPaper.ts.

export const WEEKLY = {
  count: 10,
  minutes: 8,
  /** From this many right answers, the stone gets a green top. */
  good: 8,
  /** Places are written on stones only when at least this many students took part. */
  minRanked: 5,
  /** Minutes after midnight, India time. The last start leaves time to finish before the ranking opens. */
  open: 7 * 60,
  lastStart: 20 * 60 + 50,
  close: 21 * 60,
} as const;
export const WEEKLY_MS = WEEKLY.minutes * 60_000;

/* ---------------- Sundays ---------------- */

export const DAY_MS = 86_400_000;
const INDIA_MS = 330 * 60_000;
export const utc = (day: string) => Date.parse(`${day}T00:00:00Z`);
const key = (ms: number) => new Date(ms).toISOString().slice(0, 10);
export const plusDays = (day: string, n: number) => key(utc(day) + n * DAY_MS);

/** The date and minutes after midnight in India. */
export function india(now: number): { day: string; minutes: number; weekday: number } {
  const d = new Date(now + INDIA_MS);
  return { day: key(d.getTime()), minutes: d.getUTCHours() * 60 + d.getUTCMinutes(), weekday: d.getUTCDay() };
}
/** The moment `minutes` after midnight on a day in India. */
export const indiaTime = (day: string, minutes: number) => utc(day) - INDIA_MS + minutes * 60_000;

/** The ranking and the answers of a Sunday open at 9 PM. */
export const isOpen = (sunday: string, now: number) => now >= indiaTime(sunday, WEEKLY.close);

/** The newest Sunday whose answers are open. */
export function lastSunday(now: number): string {
  const { day, weekday } = india(now);
  const sunday = plusDays(day, -weekday);
  return isOpen(sunday, now) ? sunday : plusDays(sunday, -7);
}

/** One finished challenge. `picks` holds the option chosen for each question (0 is right, null is skipped). */
export type WeeklyResult = {
  score: number;
  seconds: number;
  picks: (number | null)[];
  /** When it was finished (milliseconds). */
  at: number;
  /** The ranking has it. */
  sent?: boolean;
  /** The place in the ranking and how many took part, once seen. */
  place?: number;
  of?: number;
};
/** A challenge in progress. The clock runs from `startedAt`, also while the app is closed. */
export type WeeklyRun = { day: string; startedAt: number; picks: (number | null)[] };

/** How long the ranking stays on Home: until the end of Tuesday. */
const SHOW_DAYS = 2;

export type Phase =
  /** Nothing to take now. `day` is the next Sunday, `days` away (0 on the Sunday itself, before 7 AM). */
  | { is: 'week'; day: string; days: number }
  /** The challenge can be taken, or is being taken. */
  | { is: 'open'; day: string }
  /** Taken; the ranking opens at 9 PM. */
  | { is: 'wait'; day: string }
  /** The ranking and the answers are open. */
  | { is: 'after'; day: string };

export function weeklyPhase(now: number, weekly: Record<string, WeeklyResult>, run: WeeklyRun | null): Phase {
  const { day, minutes, weekday } = india(now);
  const sunday = plusDays(day, -weekday);
  if (run && !weekly[run.day] && now < run.startedAt + WEEKLY_MS) return { is: 'open', day: run.day };
  if (weekly[sunday] && weekday <= SHOW_DAYS) return { is: isOpen(sunday, now) ? 'after' : 'wait', day: sunday };
  if (weekday === 0 && minutes < WEEKLY.lastStart) return minutes < WEEKLY.open ? { is: 'week', day: sunday, days: 0 } : { is: 'open', day: sunday };
  return { is: 'week', day: plusDays(sunday, 7), days: 7 - weekday };
}

/** Marks a run. It never takes longer than the clock allows. */
export function markRun(run: WeeklyRun, now: number): WeeklyResult {
  const end = Math.min(now, run.startedAt + WEEKLY_MS);
  return { score: run.picks.filter((p) => p === 0).length, seconds: Math.max(1, Math.round((end - run.startedAt) / 1000)), picks: run.picks, at: end };
}

/** Results of two phones together. There is one try for each Sunday, so the first one finished counts. */
export function mergeWeekly(a: Record<string, WeeklyResult>, b: Record<string, WeeklyResult>): Record<string, WeeklyResult> {
  const all = { ...a };
  for (const [day, r] of Object.entries(b)) {
    const other = all[day];
    if (!other) {
      all[day] = r;
      continue;
    }
    // The one the ranking has, else the first one.
    const keep = !!other.sent !== !!r.sent ? (other.sent ? other : r) : other.at <= r.at ? other : r;
    all[day] = { ...keep, place: keep.place ?? other.place ?? r.place, of: keep.of ?? other.of ?? r.of };
  }
  return all;
}

/* ---------------- Words ---------------- */

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
export const shortDay = (day: string) => `${Number(day.slice(8))} ${MONTHS[Number(day.slice(5, 7)) - 1].slice(0, 3)}`;
export const longDay = (day: string) => `Sunday, ${Number(day.slice(8))} ${MONTHS[Number(day.slice(5, 7)) - 1]}`;
export const minutesText = (seconds: number) => `${Math.floor(Math.max(0, seconds) / 60)}:${String(Math.max(0, seconds) % 60).padStart(2, '0')}`;
export const nth = (n: number) => `${n}${n % 100 > 10 && n % 100 < 14 ? 'th' : (['th', 'st', 'nd', 'rd'][n % 10] ?? 'th')}`;

/** The place written on a stone: only for the first three, and only when enough students took part. */
export const stonePlace = (r: WeeklyResult) => (r.place && r.place <= 3 && (r.of ?? 0) >= WEEKLY.minRanked ? nth(r.place) : null);

/** Newest first. */
export const weeklyDays = (weekly: Record<string, WeeklyResult>) => Object.keys(weekly).sort().reverse();

/** How this Sunday compares with the one taken before it. */
export function compareText(day: string, weekly: Record<string, WeeklyResult>): string {
  const before = weeklyDays(weekly).find((d) => d < day);
  const { score } = weekly[day];
  if (!before) return score >= WEEKLY.good ? 'A strong start.' : 'This is your first stone. Next Sunday you can beat it.';
  const when = before === plusDays(day, -7) ? 'last Sunday' : 'last time';
  const diff = score - weekly[before].score;
  if (diff > 0) return `${diff} more right than ${when}.`;
  if (diff === 0) return `Same score as ${when}.`;
  return `You got ${weekly[before].score} ${when}. See the answers and come back stronger.`;
}
