// The placement score: one mixed, timed test that gives a score out of 100, what to study next and the weeks left.
import { getLesson, STAGES } from '.';
import { MOCK_BANK, shuffle, TOPIC_LABEL, type MockQuestion, type MockTopic } from './mockBank';
import { findPath, LANGS, nextModule, stopStatus, type Lang, type PathStop } from './paths';
import { LANG_NAME, type About } from './paths/recommend';
import { PLACEMENT_KIND, type MockResult } from '@/state/model';

export const PLACEMENT = { count: 20, minutes: 15, points: 5, goal: 80 } as const;

type PartId = 'lang' | 'dsa' | 'data' | 'cs' | 'apt';
/** The five parts of the score. `count` questions of 5 points each. */
export const PARTS: { id: PartId; count: number; color: string }[] = [
  { id: 'lang', count: 5, color: '#4B3FD8' },
  { id: 'dsa', count: 5, color: '#0B7F7B' },
  { id: 'data', count: 3, color: '#C26A00' },
  { id: 'cs', count: 3, color: '#A9A2F0' },
  { id: 'apt', count: 4, color: '#C2437B' },
];
const PART_OF: Record<MockTopic, PartId> = { python: 'lang', c: 'lang', cpp: 'lang', java: 'lang', dsa: 'dsa', sql: 'data', dbms: 'data', oop: 'cs', os: 'cs', networks: 'cs', quant: 'apt', reasoning: 'apt' };
const PART_LABEL: Record<Exclude<PartId, 'lang'>, string> = { dsa: 'DSA', data: 'SQL and DBMS', cs: 'CS basics', apt: 'Aptitude and reasoning' };
export const partLabel = (id: PartId, lang: Lang) => (id === 'lang' ? LANG_NAME[lang] : PART_LABEL[id]);

/** The part's name shown above a question. */
export const questionPart = (q: MockQuestion) => (PART_OF[q.topic] === 'lang' ? TOPIC_LABEL[q.topic] : PART_LABEL[PART_OF[q.topic] as Exclude<PartId, 'lang'>]);

const isLang = (x: string | undefined): x is Lang => LANGS.includes(x as Lang);

/** The language tested: the one picked for coding rounds, else the last one tested, else the track being learned. */
export function placementLang(s: { about: About | null; stageId: string; mockResults: MockResult[] }): Lang {
  const tested = placementResults(s.mockResults)[0];
  return s.about?.lang ?? (tested ? resultLang(tested) : isLang(s.stageId) ? s.stageId : 'python');
}

/** Finished placement tests, newest first. */
export const placementResults = (results: MockResult[]) => results.filter((r) => r.kind === PLACEMENT_KIND);
export const resultLang = (r: MockResult): Lang => LANGS.find((l) => r.topics[l]) ?? 'python';
export const scoreOf = (r: MockResult) => Math.round((r.score / Math.max(1, r.total)) * 100);

/** Whether Home leads with the placement score. */
export const wantsPlacement = (s: { about: About | null; pathId: string | null; mockResults: MockResult[] }) =>
  s.about?.why === 'job' || s.pathId === 'sde' || placementResults(s.mockResults).length > 0;

/* ---------------- The paper ---------------- */

/** Questions a paper in this language may use. */
function fits(q: MockQuestion, lang: Lang) {
  if (PART_OF[q.topic] === 'lang') return q.topic === lang;
  // These ask about rows of the sample tables, which are not shown in the test.
  if (q.topic === 'sql' && q.verify) return false;
  // DSA questions with Python code are only fair to Python learners.
  return q.topic !== 'dsa' || !q.code || q.lang === lang;
}

/** 20 questions, part by part. Questions not seen yet come first, then the ones seen longest ago. */
export function buildPlacement(lang: Lang, past: MockResult[] = [], random: () => number = Math.random): MockQuestion[] {
  const papers = placementResults(past).map((r) => r.asked ?? []);
  /** 0 for the newest paper; bigger is longer ago. */
  const age = (q: MockQuestion) => {
    const i = papers.findIndex((ids) => ids.includes(q.id));
    return i < 0 ? Infinity : i;
  };
  const fresh = (qs: MockQuestion[]) => shuffle(qs, random).sort((a, b) => (age(a) === age(b) ? 0 : age(b) - age(a)));
  return PARTS.flatMap(({ id, count }) => {
    const topics = shuffle([...new Set(MOCK_BANK.filter((q) => PART_OF[q.topic] === id && fits(q, lang)).map((q) => q.topic))], random);
    const pools = topics.map((t) => fresh(MOCK_BANK.filter((q) => q.topic === t && fits(q, lang))));
    const picked: MockQuestion[] = [];
    // One from each topic in turn, so SQL and DBMS (or OOP, OS and networks) share their part.
    for (let i = 0; picked.length < count && pools.some((p) => p.length); i++) {
      const q = pools[i % pools.length].shift();
      if (q) picked.push(q);
    }
    return picked;
  });
}

/* ---------------- The report ---------------- */

export type PartScore = { id: PartId; label: string; color: string; got: number; max: number };

export function partScores(r: MockResult): PartScore[] {
  const lang = resultLang(r);
  return PARTS.map(({ id, color }) => {
    const mine = Object.entries(r.topics).filter(([t]) => PART_OF[t as MockTopic] === id);
    const sum = (i: 0 | 1) => mine.reduce((n, [, v]) => n + v[i], 0) * PLACEMENT.points;
    return { id, label: partLabel(id, lang), color, got: sum(0), max: sum(1) };
    // A test from before a part was added has no points for it.
  }).filter((p) => p.max > 0);
}

export function verdict(score: number, first: number | null): { title: string; sub: string } {
  const up = first === null ? 0 : score - first;
  const title = score >= PLACEMENT.goal ? 'You reached the flag' : score >= 60 ? 'Getting close' : score >= 40 ? 'Good base to build on' : 'This is your starting point';
  const rest = score >= PLACEMENT.goal ? 'Keep it there with a mock test each week.' : `The flag is at ${PLACEMENT.goal}. You need ${PLACEMENT.goal - score} more points.`;
  return { title, sub: `${up > 0 ? `Up ${up} points since your first test. ` : ''}${rest}` };
}

export type WrongAnswer = { q: MockQuestion; pick: number | null };

/** The questions missed, in the order asked. Questions removed from the bank since are left out. */
export function wrongAnswers(r: MockResult): WrongAnswer[] {
  return (r.asked ?? []).flatMap((id, i) => {
    const q = MOCK_BANK.find((x) => x.id === id);
    const pick = r.picks?.[i] ?? null;
    return q && pick !== 0 ? [{ q, pick }] : [];
  });
}

/** Which stop of the placement path teaches a DSA question. */
const n = (...ids: number[]) => ids.map((i) => `dsa${i}`);
export const DSA_STOP: Record<string, string[]> = {
  'dsa-core': n(1, 4, 7, 13, 18, 21, 40, 41, 42, 45, 46, 47, 63, 71, 73, 74, 75, 76, 86),
  'dsa-structures': n(6, 10, 14, 15, 17, 19, 22, 23, 24, 25, 26, 32, 33, 34, 35, 36, 37, 38, 39, 43, 56, 61, 62, 64, 66, 67, 68, 69, 72, 77, 78),
  trees: n(5, 9, 11, 16, 20, 27, 28, 29, 30, 31, 53, 54, 55, 79, 80, 81),
  graphs: n(2, 3, 8, 48, 49, 50, 51, 52, 60, 65, 82, 83, 84),
  dp: n(12, 44, 57, 58, 59, 70, 85),
};

export type PlanRow = { when: string; title: string; note: string; gain: number; stopId: string | null; stageId: string | null; lessonId?: string };

const SDE_STOPS = () => findPath('sde')!.sections.flatMap((s) => s.stops);
const stageOfModule = (id: string | null) => (id && getLesson(id) ? (STAGES.find((s) => s.units.some((u) => u.lessons.some((l) => l.id === id)))?.id ?? null) : null);

/** The path stop to study for a part: the one behind most of the misses. */
function stopFor(id: PartId, r: MockResult, part: PartScore, learner: Learner): PathStop {
  const stops = SDE_STOPS();
  const find = (stopId: string) => stops.find((s) => s.id === stopId)!;
  const lang = resultLang(r);
  // The "find the output" stop covers C and Python; below half, the language itself comes first.
  if (id === 'lang') return find(lang === 'java' || lang === 'cpp' || part.got < part.max / 2 ? `lang-${lang}` : 'outputs');
  if (id === 'data') return find('dbms');
  if (id === 'apt') return find('aptitude');
  const missed = wrongAnswers(r).map((w) => w.q);
  const options =
    id === 'cs'
      ? [
          { stop: find('oop'), misses: missed.filter((q) => q.topic === 'oop').length },
          { stop: find('os-cn'), misses: missed.filter((q) => q.topic === 'os' || q.topic === 'networks').length },
        ]
      : Object.entries(DSA_STOP).map(([stopId, ids]) => ({ stop: find(stopId), misses: missed.filter((q) => ids.includes(q.id)).length }));
  const open = options.filter((o) => stopStatus('sde', o.stop, learner.completed, learner.pathMarks) !== 'done' && o.misses > 0);
  // Array.sort keeps equal items in path order.
  return [...(open.length ? open : options)].sort((a, b) => b.misses - a.misses)[0].stop;
}

type Learner = { completed: Record<string, unknown>; pathMarks: Record<string, unknown> };

/** What to study next: up to three parts with the most points to gain, then mock tests, split across the weeks left. */
export function studyPlan(r: MockResult, weeks: number | null, learner: Learner): PlanRow[] {
  const parts = partScores(r)
    .filter((p) => p.got < p.max)
    // Most points first; for the same points, the weaker part.
    .sort((a, b) => b.max - b.got - (a.max - a.got) || a.max - b.max)
    .slice(0, 3);
  const timed = weeks !== null && parts.length > 0 && weeks >= parts.length + 2;
  const per = timed ? Math.min(4, Math.floor((weeks - 2) / parts.length)) : 0;
  const rows = parts.map((p, i): PlanRow => {
    const stop = stopFor(p.id, r, p, learner);
    const size = stop.modules?.length;
    const next = nextModule(stop, learner.completed);
    const stageId = stageOfModule(next);
    return {
      when: timed ? (per === 1 ? `Week ${i + 1}` : `Weeks ${i * per + 1} to ${(i + 1) * per}`) : ['Start here', 'Then', 'After that'][i],
      title: stop.title,
      note: `${p.label === stop.title ? '' : `${p.label}, `}${size ? `${size} ${stageId ? 'modules' : 'practice sets'}` : 'free videos and notes'}`,
      gain: p.max - p.got,
      stopId: stop.id,
      stageId,
      // Practice sets belong to no module, so the plan opens the next one itself.
      lessonId: !stageId && next ? next : undefined,
    };
  });
  return [...rows, { when: timed ? 'Last 2 weeks' : 'Before your placements', title: 'Mock tests', note: 'Timed rounds for each topic', gain: 0, stopId: null, stageId: null }];
}

/* ---------------- Weeks left ---------------- */

const NAMES = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
export const UNSURE = 'unsure';

export type Month = { key: string; short: string; year: number; name: string };
const month = (y: number, m: number): Month => {
  const d = new Date(y, m, 1);
  const name = NAMES[d.getMonth()];
  return { key: `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`, short: name.slice(0, 3), year: d.getFullYear(), name };
};
const parts = (day: string) => day.split('-').map(Number);

/** The next 12 months, starting with this one. `today` is YYYY-MM-DD. */
export function monthChoices(today: string): Month[] {
  const [y, m] = parts(today);
  return Array.from({ length: 12 }, (_, i) => month(y, m - 1 + i));
}

/** Ask when there is no answer yet, or the month chosen has passed. */
export const needsMonth = (saved: string | null, today: string) => saved === null || (saved !== UNSURE && saved < today.slice(0, 7));

/** Full weeks until the month starts; null when it isn't known or has passed. */
export function weeksLeft(saved: string | null, today: string): number | null {
  if (saved === null || saved === UNSURE || needsMonth(saved, today)) return null;
  const [y, m] = parts(saved);
  const [ty, tm, td] = parts(today);
  return Math.max(0, Math.floor((Date.UTC(y, m - 1, 1) - Date.UTC(ty, tm - 1, td)) / (7 * 86400000)));
}

export const weeksText = (w: number) => (w === 0 ? 'Almost time' : w === 1 ? '1 week left' : `${w} weeks left`);
export const monthText = (saved: string | null) => {
  if (!saved || saved === UNSURE) return 'Not sure yet';
  const [y, m] = parts(saved);
  return `${NAMES[m - 1]} ${y}`;
};
