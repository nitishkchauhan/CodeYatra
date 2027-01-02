import { describe, expect, it } from '@jest/globals';

import { runC, runCpp, runJava, runPy } from '@/content/testing/run';
import { LANGS } from '@/content/paths';

import { fmtTime, LANG_SAMPLES, PUZZLES, SAMPLE_OUTPUT, TIMES } from '../data';

const RUN = { python: runPy, c: runC, cpp: runCpp, java: (code: string) => [runJava(code).output.trim()] };

// Everything the opening claims about code is run for real.
describe('opening screens tell the truth about code', () => {
  it.each(LANGS)('the %s sample prints the output shown', (lang) => {
    expect(RUN[lang](LANG_SAMPLES[lang].lines.join('\n'))).toEqual([SAMPLE_OUTPUT]);
  }, 30000);

  it('the puzzle answers are right', () => {
    const [output, line, halves] = PUZZLES;
    if (output.kind !== 'output' || line.kind !== 'line' || halves.kind !== 'halves') throw new Error('puzzle order changed');
    expect(runPy(output.lines.join('\n'))).toEqual([output.right]);
    expect(output.options).toContain(output.right);

    // Broken as shown, and fixed by changing only the line the learner has to tap.
    expect(line.lines.filter((l) => l === line.right)).toHaveLength(1);
    expect(runPy(line.lines.join('\n'))).toEqual(['0']);
    expect(runPy(line.lines.map((l) => (l === line.right ? l.replace('<', '>') : l)).join('\n'))).toEqual(['91']);

    expect(Math.ceil(Math.log2(1000))).toBe(Number(halves.right));
  });

  it('writes reminder times the way people read them', () => {
    expect(TIMES.map((t) => fmtTime(t.hour, t.minute))).toEqual(['7:00 AM', '1:00 PM', '7:00 PM', '9:30 PM']);
  });
});
