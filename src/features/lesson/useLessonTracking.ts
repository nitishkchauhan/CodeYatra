import { useEffect, useRef } from 'react';
import { AppState } from 'react-native';

import { track } from '@/lib/telemetry';

type Where = {
  /** The daily challenge has a new id every day, so it is counted as one lesson. */
  lesson: string;
  /** The step the learner is on, starting at 1. */
  step: number;
  /** The kind of step, or "complete" on the last page before the lesson is saved. */
  type: string;
  steps: number;
};

export const lessonName = (id: string) => (id.startsWith('daily-') ? 'daily' : id);

/**
 * Anonymous events that show where learners start and where they stop: lesson_start, lesson_leave when they close
 * the lesson early, and lesson_pause when they switch away from the app (they may never come back to it).
 * `saved` becomes true once the lesson counts as finished.
 */
export function useLessonTracking(where: Where, start: { first: boolean; replay: boolean }, saved: { readonly current: boolean }) {
  const now = useRef(where);
  useEffect(() => {
    now.current = where;
  });
  const opened = useRef(start);

  useEffect(() => {
    const began = Date.now();
    const isSaved = () => saved.current;
    const props = () => ({ ...now.current, seconds: Math.round((Date.now() - began) / 1000) });
    track('lesson_start', { lesson: now.current.lesson, ...opened.current });
    const sub = AppState.addEventListener('change', (s) => {
      if (s === 'background' && !isSaved()) track('lesson_pause', props());
    });
    return () => {
      sub.remove();
      if (!isSaved()) track('lesson_leave', props());
    };
  }, [saved]);
}
