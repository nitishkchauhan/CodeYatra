import { beforeEach, describe, expect, it, jest } from '@jest/globals';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { fireEvent, render, screen, waitFor } from '@testing-library/react-native';
import { router } from 'expo-router';
import { useEffect } from 'react';

import Onboarding from '@/app/onboarding';
import { ProgressProvider, useProgress } from '@/state/progress';
import type { Progress } from '@/state/model';

jest.mock('expo-router', () => ({ router: { replace: jest.fn(), push: jest.fn() }, Redirect: () => null, useIsFocused: () => true }));
jest.mock('@/lib/supabase', () => ({ supabase: null }));
jest.mock('@/state/account', () => ({ useAccount: () => ({ enabled: false }) }));
jest.mock('@/lib/telemetry', () => ({ track: jest.fn(), trackAppOpen: jest.fn(), setTelemetryEnabled: jest.fn() }));
jest.mock('@/lib/reminders', () => ({ syncReminder: jest.fn(async () => true) }));

const seen: { state?: Progress } = {};
function Spy() {
  const { state, hydrated } = useProgress();
  useEffect(() => {
    seen.state = state;
  });
  return hydrated ? <Onboarding /> : null;
}

const press = (role: 'button' | 'radio', name: string | RegExp) => fireEvent.press(screen.getByRole(role, { name }));

async function open(name = '') {
  await render(
    <ProgressProvider>
      <Spy />
    </ProgressProvider>,
  );
  await waitFor(() => expect(screen.getByLabelText('Your first name')).toBeTruthy());
  if (name) await fireEvent.changeText(screen.getByLabelText('Your first name'), name);
}

describe('the opening', () => {
  beforeEach(async () => {
    await AsyncStorage.clear();
    jest.clearAllMocks();
  });

  it('takes a placement student from the first line of code to a lesson that fits', async () => {
    await open('Reed');
    await press('button', 'Run');
    expect(screen.getByText('Hello, Reed')).toBeTruthy();
    await press('button', 'Continue');

    // College needs a year before going on.
    await press('radio', /^College/);
    expect(screen.getByRole('button', { name: 'Continue' })).toBeDisabled();
    await press('radio', 'Third year');
    await press('button', 'Continue');

    await press('radio', 'crack placements');
    await press('button', 'Continue');
    await press('radio', 'C++');
    expect(screen.getByRole('button', { name: 'Use C++' })).toBeTruthy();
    await press('radio', 'Java');
    await press('button', 'Use Java');

    await press('button', '7');
    expect(screen.getByText('Correct')).toBeTruthy();
    await press('button', 'Next puzzle');
    await press('button', 'if m < best:');
    await press('button', 'Next puzzle');
    await press('button', '500');
    expect(screen.getByText('Not quite')).toBeTruthy();
    await press('button', 'Continue');

    await press('radio', /^Night/);
    await press('button', 'Remind me at 9:30 PM');
    expect(await screen.findByText('Reed, your plan is ready')).toBeTruthy();
    expect(screen.getByText(/You solved 2 of 3 puzzles/)).toBeTruthy();
    await press('button', 'Start my first lesson');

    expect(seen.state).toMatchObject({
      onboarded: true,
      name: 'Reed',
      level: 'college',
      pathId: 'sde',
      stageId: 'placement',
      dailyGoal: 40,
      about: { who: 'college', year: 3, why: 'job', interest: 'unsure', lang: 'java', puzzles: 2 },
      reminder: { enabled: true, hour: 21, minute: 30 },
    });
    expect(Object.keys(seen.state!.pathMarks)).toEqual(['sde/lang-java']);
    expect(router.push).toHaveBeenCalledWith({ pathname: '/lesson/[id]', params: { id: 'pl-fizzbuzz' } });
  });

  it('lets a beginner skip the puzzles and decide on a path later', async () => {
    await open();
    await press('button', 'Run');
    expect(screen.getByText('Hello, world')).toBeTruthy();
    await press('button', 'Continue');
    await press('radio', /^Working/);
    await press('button', 'Continue');
    await press('radio', 'have fun with code');
    await press('button', 'Continue');
    await press('radio', /^Not sure yet/);
    await press('button', 'Continue');
    await press('button', 'I am new to coding, skip this');
    await press('button', 'Continue without a reminder');
    expect(screen.getByText('Your plan is ready')).toBeTruthy();
    expect(screen.queryByText(/puzzles/)).toBeNull();
    await press('button', 'See all paths');
    await press('radio', 'Decide later');
    await press('button', 'Start my first lesson');
    expect(seen.state).toMatchObject({ onboarded: true, pathId: null, stageId: 'python', pathMarks: {}, reminder: { enabled: false } });
    expect(seen.state!.about).toEqual({ who: 'working', why: 'fun', interest: 'unsure' });
  });

  it('goes back one step at a time and keeps the answers', async () => {
    await open('Sam');
    await press('button', 'Run');
    await press('button', 'Continue');
    await press('radio', /^Working/);
    await press('button', 'Continue');
    await press('button', 'Back');
    expect(screen.getByRole('radio', { name: /^Working/ })).toBeChecked();
    await press('button', 'Back');
    expect(screen.getByLabelText('Your first name').props.value).toBe('Sam');
  });

  it('does not run a rude name', async () => {
    await open('fuck');
    expect(screen.getByRole('button', { name: 'Run' })).toBeDisabled();
    expect(screen.getByText(/choose a different one/)).toBeTruthy();
  });
});
