import { describe, expect, it } from '@jest/globals';

import { allLessons, type QuizStep } from '..';
import { NO_HINT } from '../tracks/htmlV5/kit';

const quizzes = allLessons()
  .filter((l) => l.format === 'v5')
  .flatMap((l) => l.steps.flatMap((s, i): [string, QuizStep][] => (s.type === 'quiz' ? [[`${l.id}#${i}`, s]] : [])));

describe('every quiz teaches when the answer is wrong', () => {
  it('has a hint of its own, not the standard line', () => {
    expect(quizzes.length).toBeGreaterThan(1000);
    expect(quizzes.filter(([, q]) => !q.wrong || q.wrong === NO_HINT).map(([id]) => id)).toEqual([]);
  });

  it('does not say the right answer in the hint', () => {
    // Short answers such as "No" or "2" are often part of another word, so only answers of two words or more count.
    const told = quizzes.filter(([, q]) => {
      const right = q.options[q.answer].toLowerCase();
      return right.includes(' ') && q.wrong.toLowerCase().includes(right);
    });
    expect(told.map(([id]) => id)).toEqual([]);
  });

  it('does not show the right answer by its length', () => {
    const plain = quizzes.filter(([, q]) => {
      const others = Math.max(...q.options.filter((_, i) => i !== q.answer).map((o) => o.length));
      const right = q.options[q.answer].length;
      return right > others * 1.6 && right >= others + 20;
    });
    expect(plain.map(([id]) => id)).toEqual([]);
  });
});
