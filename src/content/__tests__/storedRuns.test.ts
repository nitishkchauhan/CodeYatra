import { describe, expect, it } from '@jest/globals';
import { writeFileSync } from 'node:fs';
import { join } from 'node:path';

import stored from '../storedRuns.json';
import { python } from '../testing/run';
import { lessonPrograms, runLikeApp, type Program } from '../testing/storedRuns';

const FILE = join(__dirname, '..', 'storedRuns.json');
const saved = stored as Record<string, ReturnType<typeof runLikeApp>>;
const programs = lessonPrograms();

describe('stored lesson runs', () => {
  if (process.env.WRITE_STORED_RUNS) {
    it('writes the file', () => {
      const out: typeof saved = {};
      for (const p of programs) {
        const [a, b] = [runLikeApp(p.program), runLikeApp(p.program)];
        // A program that prints something different each time (a set's order, an address) has to run for real.
        if (JSON.stringify(a) === JSON.stringify(b)) out[p.key] = a;
        else console.log(`Add to RUNS_FOR_REAL, it changes on every run: ${p.where}`);
      }
      writeFileSync(FILE, `{\n${Object.keys(out).sort().map((k) => `${JSON.stringify(k)}:${JSON.stringify(out[k])}`).join(',\n')}\n}\n`);
    }, 600000);
    return;
  }

  it('has a result for the lesson programs, and nothing left over', () => {
    const keys = new Set(programs.map((p) => p.key));
    expect(Object.keys(saved).filter((k) => !keys.has(k))).toEqual([]);
    // Run `npm run stored-runs` after editing a lesson.
    expect(programs.filter((p) => !(p.key in saved)).map((p) => p.where)).toEqual([]);
  });

  const cases = programs.filter((p) => p.key in saved).map((p): [string, Program] => [`${p.where} ${p.kind}`, p]);
  (python ? it : it.skip).each(cases)(
    '%s prints what the app shows',
    (_, p) => {
      const real = runLikeApp(p.program);
      const kept = saved[p.key];
      if (Array.isArray(real) || Array.isArray(kept)) expect(real).toEqual(kept);
      else {
        // The wording of an error can differ between Python versions, its kind can't.
        expect(real.output).toEqual(kept.output);
        expect(real.error.split(':')[0]).toBe(kept.error.split(':')[0]);
      }
    },
  );
});
