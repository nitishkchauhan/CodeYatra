import { describe, expect, it } from '@jest/globals';

import { buildMock, MOCK_BANK, MOCK_TESTS, type MockQuestion } from '../mockBank';
import { normalizeOutput } from '../helpers';
import { tablesIn } from '../sqlFixture';
import { outputOf } from '../testing/run';

/** C and C++ snippets without main() run inside one, with the usual headers. */
const program = (q: MockQuestion) => {
  const code = q.code!.join('\n');
  if (q.lang === 'cpp') {
    const head = ['algorithm', 'functional', 'iostream', 'map', 'memory', 'queue', 'set', 'string', 'vector'].map((h) => `#include <${h}>`).join('\n');
    return `${head}\nusing namespace std;\n${code.includes('main(') ? code : `int main() {\n${code}\nreturn 0;\n}`}\n`;
  }
  if (q.lang !== 'c' || code.includes('main(')) return code;
  return `#include <stdio.h>\n#include <string.h>\nint main() {\n${code}\nreturn 0;\n}\n`;
};

describe('mock test bank', () => {
  it('has unique ids and four distinct options per question', () => {
    expect(new Set(MOCK_BANK.map((q) => q.id)).size).toBe(MOCK_BANK.length);
    for (const q of MOCK_BANK) expect(new Set(q.options).size).toBe(4);
  });

  it('has enough questions for every test', () => {
    for (const t of MOCK_TESTS) {
      expect(MOCK_BANK.filter((q) => t.topics.includes(q.topic)).length).toBeGreaterThanOrEqual(t.count);
    }
  });

  it('shows the sample tables with every SQL question about a result', () => {
    for (const q of MOCK_BANK.filter((x) => x.lang === 'sql' && x.verify)) expect([q.id, tablesIn(q.code!).length > 0]).toEqual([q.id, true]);
    expect(tablesIn(MOCK_BANK.find((q) => q.id === 'sql9')!.code!).map((t) => t.name)).toEqual(['trains', 'bookings']);
  });

  const verified = MOCK_BANK.filter((q) => q.verify).map((q) => [q.id, q] as const);
  it.each(verified)('%s: the first option is the real output', (_, q) => {
    const out = outputOf(q.lang!, program(q));
    if (out) expect(normalizeOutput(out.join('\n'))).toBe(normalizeOutput(q.options[0]));
  });
});

describe('buildMock', () => {
  it('picks the right number of distinct questions from the right topics', () => {
    let seed = 1;
    const random = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
    for (const t of MOCK_TESTS) {
      const qs = buildMock(t, random);
      expect(qs).toHaveLength(t.count);
      expect(new Set(qs.map((q) => q.id)).size).toBe(t.count);
      for (const q of qs) expect(t.topics).toContain(q.topic);
    }
  });
});
