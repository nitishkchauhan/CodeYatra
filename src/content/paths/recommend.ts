// Turns the onboarding answers into a suggested career path, starting track and daily goal.
import { STAGES } from '..';
import { findPath, PATHS, type Lang } from '.';

export type Who = 'school' | 'senior' | 'college' | 'working' | 'other';
export type Why = 'job' | 'exams' | 'build' | 'switch' | 'fun';
export type Interest = 'web' | 'mobile' | 'data' | 'ai' | 'automation' | 'unsure';
/** College year; 4 is the final year. */
export type Year = 1 | 2 | 3 | 4;
export type About = {
  who: Who;
  why: Why;
  interest: Interest;
  /** Only for college students. */
  year?: Year;
  /** The language picked for coding rounds (placement goal only). */
  lang?: Lang;
  /** Opening puzzles solved, 0 to 3. Missing when the learner skipped them all. */
  puzzles?: number;
};

export const MINUTES = [5, 10, 20, 30] as const;
export type Minutes = (typeof MINUTES)[number];

/** XP a day that fits the minutes chosen: a lesson is about 25 XP in 5–8 minutes. */
export const goalForMinutes = (m: Minutes) => m * 2;

const BY_INTEREST: Record<Exclude<Interest, 'unsure'>, string> = {
  web: 'frontend',
  // Android is paused for now; React (in Web Developer) is the way into apps too.
  mobile: 'frontend',
  data: 'data-analyst',
  ai: 'ai',
  automation: 'python',
};

const WHEN_UNSURE: Record<Exclude<Why, 'job'>, string> = {
  exams: 'python',
  build: 'frontend',
  switch: 'data-analyst',
  fun: 'python',
};

export function recommendPathId({ who, why, interest }: About): string {
  // Class 11–12 students preparing for board exams follow the CBSE syllabus.
  if (why === 'exams' && who === 'senior') return 'cbse';
  // Placements need coding rounds and DSA, whatever the learner likes to build.
  if (why === 'job') return 'sde';
  if (interest === 'unsure') return WHEN_UNSURE[why];
  return BY_INTEREST[interest];
}

/** Which track holds a lesson. */
const stageOf = (lessonId: string) => STAGES.find((s) => s.units.some((u) => u.lessons.some((l) => l.id === lessonId)))?.id;

/** Where the opening puzzles can start a learner on the placement path: a stop, and the stops before it. */
function placementStart({ lang = 'python', puzzles = 0 }: About) {
  const language = `lang-${lang}`;
  if (puzzles >= 3) return { stopId: 'dsa-core', known: [language, 'classics', 'outputs'] };
  if (puzzles === 2) return { stopId: 'classics', known: [language] };
  return { stopId: language, known: [] };
}

export type StartPoint = {
  /** The track to open first. */
  stageId: string;
  /** The path stop it belongs to; null for the logic puzzles younger students begin with. */
  stopId: string | null;
  /** Earlier stops to tick as already known, so the path agrees with the start. */
  known: string[];
};

/** Where to start: logic puzzles for younger students, the puzzle score on the placement path, else the path’s first lesson. */
export function startPoint(pathId: string, about: About): StartPoint {
  if (about.who === 'school') return { stageId: 'foundations', stopId: null, known: [] };
  const stops = findPath(pathId)?.sections.flatMap((s) => s.stops) ?? [];
  const { stopId, known } = pathId === 'sde' ? placementStart(about) : { stopId: null, known: [] };
  const stop = stops.find((s) => (stopId ? s.id === stopId : !s.optional && s.modules?.length));
  return { stageId: (stop?.modules && stageOf(stop.modules[0])) ?? 'foundations', stopId: stop?.id ?? null, known };
}

export const LANG_NAME: Record<Lang, string> = { python: 'Python', c: 'C', cpp: 'C++', java: 'Java' };

export type PlanStop = { title: string; state: 'known' | 'here' | 'later' };

/** The few stops shown on the “your plan is ready” screen, with the starting one marked. */
export function planStops(pathId: string, about: About): PlanStop[] {
  const start = startPoint(pathId, about);
  const sections = findPath(pathId)?.sections ?? [];
  let titles: string[];
  let here = 0;
  if (pathId === 'sde') {
    titles = [`${LANG_NAME[about.lang ?? 'python']} basics`, 'Classic coding questions', 'Data structures and algorithms', 'CS fundamentals', 'Get hired'];
    here = start.stopId === 'dsa-core' ? 2 : start.stopId === 'classics' ? 1 : 0;
  } else {
    // Sections with nothing to do in the app yet come before the first lesson: start the picture at that lesson.
    const first = start.stopId ? sections.findIndex((s) => s.stops.some((x) => x.id === start.stopId)) : 0;
    titles = sections.slice(Math.max(0, first)).map((s) => s.title);
  }
  if (!start.stopId) titles = ['Logic puzzles', ...titles];
  return titles.slice(0, 5).map((title, i) => ({ title, state: i < here ? 'known' : i === here ? 'here' : 'later' }));
}

export const levelFor = (who: Who) => (who === 'school' || who === 'senior' ? 'school' : who === 'college' ? 'college' : 'curious') as 'school' | 'college' | 'curious';

const WHY_TEXT: Record<Why, string> = {
  job: 'you want a job in tech',
  exams: 'you’re preparing for exams',
  build: 'you want to build things',
  switch: 'you’re switching careers',
  fun: 'you code for fun',
};
const INTEREST_TEXT: Record<Interest, string> = {
  web: 'websites',
  mobile: 'mobile apps',
  data: 'data',
  ai: 'AI',
  automation: 'automating tasks',
  unsure: '',
};

/** One line explaining the suggestion, e.g. "Because you want a job in tech and like websites." */
export function reasonFor({ why, interest }: About): string {
  // A placement plan doesn't depend on what they like to build.
  return interest === 'unsure' || why === 'job' ? `Because ${WHY_TEXT[why]}.` : `Because ${WHY_TEXT[why]} and like ${INTEREST_TEXT[interest]}.`;
}

/** The minutes choice that gives a daily goal (the reverse of `goalForMinutes`). */
export const minutesForGoal = (goal: number): Minutes =>
  MINUTES.reduce((best, m) => (Math.abs(goalForMinutes(m) - goal) < Math.abs(goalForMinutes(best) - goal) ? m : best), MINUTES[0]);

/** The tracks a career path teaches in the app, in the order the path reaches them. */
export function pathStageIds(pathId: string | null | undefined): string[] {
  const ids: string[] = [];
  for (const stop of findPath(pathId)?.sections.flatMap((s) => s.stops) ?? []) {
    for (const m of stop.modules ?? []) {
      const id = stageOf(m);
      if (id && !ids.includes(id)) ids.push(id);
    }
  }
  return ids;
}

export type Suggestion = { id: 'mock' | 'cbse' | 'projects' | 'path' | 'playground'; kicker: string; title: string; body: string; cta: string };

/** A "Made for you" suggestion on Home, from why the learner is learning (and their class). */
export function suggestionFor(about: About | null, pathId: string | null): Suggestion | null {
  if (!about) return null;
  switch (about.why) {
    case 'job':
      return {
        id: 'mock',
        kicker: 'FOR YOUR PLACEMENTS',
        title: 'Practise a timed placement round',
        body: 'Real campus-style questions against the clock, then see your weak topics.',
        cta: 'Start a mock test',
      };
    case 'exams':
      return about.who === 'senior' || about.who === 'school'
        ? {
            id: 'cbse',
            kicker: 'FOR YOUR EXAMS',
            title: 'CBSE Computer Science',
            body: 'Class 11 and 12 Python, SQL and theory, chapter by chapter.',
            cta: 'Open CBSE track',
          }
        : {
            id: 'mock',
            kicker: 'FOR YOUR EXAMS',
            title: 'Test yourself under time',
            body: 'Timed rounds on coding, DSA, SQL, CS basics and aptitude.',
            cta: 'Start a mock test',
          };
    case 'build':
      return {
        id: 'projects',
        kicker: 'FOR BUILDERS',
        title: 'Build a real project',
        body: 'Guided projects you can finish and show your friends.',
        cta: 'See projects',
      };
    case 'switch':
      return pathId
        ? {
            id: 'path',
            kicker: 'FOR YOUR CAREER SWITCH',
            title: 'See your full route',
            body: 'Every step to your new job, with what you already know ticked off.',
            cta: 'Open my path',
          }
        : { id: 'path', kicker: 'FOR YOUR CAREER SWITCH', title: 'Pick a job to aim for', body: `${PATHS.length} career paths with every step laid out.`, cta: 'See paths' };
    case 'fun':
      return {
        id: 'playground',
        kicker: 'JUST FOR FUN',
        title: 'Play in the code playground',
        body: 'Write anything in Python or JavaScript and watch it run.',
        cta: 'Open playground',
      };
  }
}
