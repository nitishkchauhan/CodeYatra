import { describe, expect, it } from '@jest/globals';

import { findStage, stageLessonStatuses, STAGES } from '..';
import { findPath, LANGS, markKey, PATHS, pathSummary, withLanguage, type Lang } from '../paths';
import {
  goalForMinutes,
  levelFor,
  MINUTES,
  minutesForGoal,
  pathStageIds,
  reasonFor,
  planStops,
  recommendPathId,
  startPoint,
  suggestionFor,
  type About,
  type Interest,
  type Who,
  type Why,
} from '../paths/recommend';

const WHO: Who[] = ['school', 'senior', 'college', 'working', 'other'];
const WHY: Why[] = ['job', 'exams', 'build', 'switch', 'fun'];
const INTEREST: Interest[] = ['web', 'mobile', 'data', 'ai', 'automation', 'unsure'];
const every: About[] = WHO.flatMap((who) => WHY.flatMap((why) => INTEREST.map((interest) => ({ who, why, interest }))));

describe('path recommendation', () => {
  it('always suggests a real path and a real starting track', () => {
    for (const a of every) {
      const id = recommendPathId(a);
      // Only paths learners can see, never a paused one.
      expect(PATHS.map((p) => p.id)).toContain(id);
      expect(findPath(id)).toBeDefined();
      expect(STAGES.some((s) => s.id === startPoint(id, a).stageId)).toBe(true);
    }
  });

  it('follows the learner’s interest', () => {
    expect(recommendPathId({ who: 'college', why: 'build', interest: 'mobile' })).toBe('frontend');
    expect(recommendPathId({ who: 'working', why: 'switch', interest: 'data' })).toBe('data-analyst');
    expect(recommendPathId({ who: 'college', why: 'fun', interest: 'ai' })).toBe('ai');
    expect(recommendPathId({ who: 'other', why: 'build', interest: 'automation' })).toBe('python');
  });

  it('sends Class 11–12 exam students to CBSE, and unsure job-seekers to placements', () => {
    expect(recommendPathId({ who: 'senior', why: 'exams', interest: 'web' })).toBe('cbse');
    expect(recommendPathId({ who: 'college', why: 'job', interest: 'unsure' })).toBe('sde');
    expect(recommendPathId({ who: 'working', why: 'switch', interest: 'web' })).toBe('frontend');
    expect(recommendPathId({ who: 'working', why: 'switch', interest: 'unsure' })).toBe('data-analyst');
  });

  it('starts younger students with logic puzzles and others at the path’s first lesson', () => {
    const base = { why: 'build', interest: 'web' } as const;
    expect(startPoint('frontend', { ...base, who: 'school' })).toEqual({ stageId: 'foundations', stopId: null, known: [] });
    expect(startPoint('frontend', { ...base, who: 'college' }).stageId).toBe('html');
    expect(startPoint('cbse', { ...base, who: 'senior' }).stageId).toBe('cbse');
    expect(startPoint('sde', { ...base, who: 'college' }).stageId).toBe('python');
  });

  it('gives everyone preparing for placements the placement path, whatever they like to build', () => {
    for (const a of every.filter((x) => x.why === 'job')) expect(recommendPathId(a)).toBe('sde');
  });

  it('starts placement learners in their language, or further ahead when they solve the puzzles', () => {
    const at = (puzzles: number | undefined, lang: Lang, who: Who = 'college') => startPoint('sde', { who, why: 'job', interest: 'unsure', lang, puzzles });
    for (const lang of LANGS) {
      for (const few of [undefined, 0, 1]) expect(at(few, lang)).toEqual({ stageId: lang, stopId: `lang-${lang}`, known: [] });
      expect(at(2, lang)).toEqual({ stageId: 'placement', stopId: 'classics', known: [`lang-${lang}`] });
      expect(at(3, lang)).toEqual({ stageId: 'dsa', stopId: 'dsa-core', known: [`lang-${lang}`, 'classics', 'outputs'] });
    }
    // Class 8 to 10 always begins with logic puzzles, and nothing is ticked for them.
    expect(at(3, 'c', 'school')).toEqual({ stageId: 'foundations', stopId: null, known: [] });
    // Puzzles don't move the start on other paths.
    expect(startPoint('frontend', { who: 'college', why: 'build', interest: 'web', puzzles: 3 }).stageId).toBe('html');
  });

  it('opens a lesson that is unlocked, and the path card then points at the same place', () => {
    for (const lang of LANGS) {
      for (const puzzles of [0, 1, 2, 3]) {
        const start = startPoint('sde', { who: 'college', why: 'job', interest: 'unsure', lang, puzzles });
        const path = withLanguage(findPath('sde')!, lang);
        const stop = path.sections.flatMap((s) => s.stops).find((s) => s.id === start.stopId)!;
        expect(stageLessonStatuses(findStage(start.stageId), {}).get(stop.modules![0])).toBe('current');
        const marks = Object.fromEntries(start.known.map((id) => [markKey('sde', id), '2026-12-27']));
        expect(pathSummary(path, {}, marks).next?.id).toBe(start.stopId);
      }
    }
  });

  it('shows a plan with one starting stop for every answer and path', () => {
    for (const a of every) {
      for (const p of PATHS) {
        const stops = planStops(p.id, a);
        expect(stops.length).toBeGreaterThanOrEqual(3);
        expect(stops.length).toBeLessThanOrEqual(5);
        expect(stops.filter((s) => s.state === 'here')).toHaveLength(1);
        expect(new Set(stops.map((s) => s.title)).size).toBe(stops.length);
      }
    }
    expect(planStops('sde', { who: 'college', why: 'job', interest: 'unsure', lang: 'java', puzzles: 2 }).slice(0, 3)).toEqual([
      { title: 'Java basics', state: 'known' },
      { title: 'Classic coding questions', state: 'here' },
      { title: 'Data structures and algorithms', state: 'later' },
    ]);
    expect(planStops('data-analyst', { who: 'working', why: 'switch', interest: 'data' })[0]).toEqual({ title: 'SQL', state: 'here' });
    expect(planStops('python', { who: 'school', why: 'fun', interest: 'unsure' })[0]).toEqual({ title: 'Logic puzzles', state: 'here' });
  });

  it('maps answers to a level, a daily goal and a reason', () => {
    expect(levelFor('senior')).toBe('school');
    expect(levelFor('college')).toBe('college');
    expect(levelFor('working')).toBe('curious');
    expect(goalForMinutes(10)).toBe(20);
    expect(goalForMinutes(30)).toBe(60);
    expect(reasonFor({ who: 'college', why: 'job', interest: 'web' })).toBe('Because you want a job in tech.');
    expect(reasonFor({ who: 'college', why: 'build', interest: 'web' })).toBe('Because you want to build things and like websites.');
    expect(reasonFor({ who: 'college', why: 'fun', interest: 'unsure' })).toBe('Because you code for fun.');
  });
});

describe('answers personalise the app', () => {
  it('gives every combination of answers a suggestion that opens something real', () => {
    for (const a of every) {
      const s = suggestionFor(a, 'frontend');
      expect(s).not.toBeNull();
      expect(['mock', 'cbse', 'projects', 'path', 'playground']).toContain(s!.id);
    }
    expect(suggestionFor(null, null)).toBeNull();
  });

  it('matches the suggestion to why they learn', () => {
    expect(suggestionFor({ who: 'college', why: 'job', interest: 'web' }, null)!.id).toBe('mock');
    expect(suggestionFor({ who: 'senior', why: 'exams', interest: 'data' }, null)!.id).toBe('cbse');
    expect(suggestionFor({ who: 'college', why: 'exams', interest: 'data' }, null)!.id).toBe('mock');
    expect(suggestionFor({ who: 'working', why: 'build', interest: 'web' }, null)!.id).toBe('projects');
    expect(suggestionFor({ who: 'working', why: 'switch', interest: 'web' }, 'fullstack')!.cta).toBe('Open my path');
    expect(suggestionFor({ who: 'other', why: 'fun', interest: 'unsure' }, null)!.id).toBe('playground');
  });

  it('lists the tracks each path uses, in order, all real', () => {
    expect(pathStageIds('data-analyst')[0]).toBe('sql');
    const fe = pathStageIds('frontend');
    expect(fe.indexOf('html')).toBeGreaterThanOrEqual(0);
    expect(fe.indexOf('html')).toBeLessThan(fe.indexOf('css'));
    for (const p of PATHS) for (const id of pathStageIds(p.id)) expect(STAGES.some((s) => s.id === id)).toBe(true);
    expect(pathStageIds(null)).toEqual([]);
  });

  it('turns a daily goal back into minutes', () => {
    for (const m of MINUTES) expect(minutesForGoal(goalForMinutes(m))).toBe(m);
    expect(minutesForGoal(25)).toBe(10);
  });
});
