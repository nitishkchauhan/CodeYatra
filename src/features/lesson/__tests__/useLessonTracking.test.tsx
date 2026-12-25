import { beforeEach, expect, it, jest } from '@jest/globals';
import { render } from '@testing-library/react-native';
import { AppState } from 'react-native';

import { useLessonTracking } from '../useLessonTracking';

const mockTrack = jest.fn();
jest.mock('@/lib/telemetry', () => ({ track: (...a: unknown[]) => mockTrack(...a) }));

let background: (s: string) => void;
beforeEach(() => {
  mockTrack.mockClear();
  jest.spyOn(AppState, 'addEventListener').mockImplementation((_, fn) => {
    background = fn as (s: string) => void;
    return { remove: () => {} } as never;
  });
});

function Lesson({ step, saved }: { step: number; saved: { current: boolean } }) {
  useLessonTracking({ lesson: 'p-var-1', step, type: 'run', steps: 8 }, { first: true, replay: false }, saved);
  return null;
}

it('says where a lesson was left', async () => {
  const saved = { current: false };
  const view = await render(<Lesson step={1} saved={saved} />);
  await view.rerender(<Lesson step={3} saved={saved} />);
  expect(mockTrack.mock.calls).toEqual([['lesson_start', { lesson: 'p-var-1', first: true, replay: false }]]);
  background('background');
  expect(mockTrack).toHaveBeenLastCalledWith('lesson_pause', expect.objectContaining({ step: 3, type: 'run', steps: 8 }));
  await view.unmount();
  expect(mockTrack).toHaveBeenLastCalledWith('lesson_leave', expect.objectContaining({ lesson: 'p-var-1', step: 3, seconds: expect.any(Number) }));
});

it('a finished lesson was not left', async () => {
  const view = await render(<Lesson step={8} saved={{ current: true }} />);
  await view.unmount();
  expect(mockTrack).toHaveBeenCalledTimes(1);
});
