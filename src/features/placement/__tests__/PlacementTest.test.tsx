import { afterEach, beforeEach, describe, expect, it, jest } from '@jest/globals';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { act, fireEvent, render, screen, waitFor } from '@testing-library/react-native';
import { router } from 'expo-router';
import { useEffect } from 'react';

import MockTestRoute from '@/app/mock/[kind]';
import { MOCK_BANK } from '@/content/mockBank';
import { PLACEMENT, UNSURE } from '@/content/placement';
import type { Progress } from '@/state/model';
import { ProgressProvider, useProgress } from '@/state/progress';

jest.mock('expo-router', () => ({
  router: { replace: jest.fn(), push: jest.fn(), back: jest.fn(), canGoBack: () => true },
  useLocalSearchParams: () => ({ kind: 'placement' }),
  useNavigation: () => ({ addListener: () => () => {}, setOptions: () => {}, dispatch: () => {} }),
  useIsFocused: () => true,
}));
jest.mock('@/lib/supabase', () => ({ supabase: null }));
jest.mock('@/lib/telemetry', () => ({ track: jest.fn(), trackAppOpen: jest.fn(), setTelemetryEnabled: jest.fn() }));
jest.mock('@/lib/useConfirmLeave', () => ({ useConfirmLeave: () => ({ allow: () => {} }) }));

const seen: { state?: Progress } = {};
function Spy() {
  const { state, hydrated } = useProgress();
  useEffect(() => {
    seen.state = state;
  });
  return hydrated ? <MockTestRoute /> : null;
}

const press = (role: 'button' | 'radio', name: string | RegExp) => fireEvent.press(screen.getByRole(role, { name }));

/** Opens the test, says the month isn't known yet, and starts it. */
async function begin() {
  await render(
    <ProgressProvider>
      <Spy />
    </ProgressProvider>,
  );
  await waitFor(() => expect(screen.getByText('When do your placements start?')).toBeTruthy());
  await press('button', 'I don’t know yet');
  await press('radio', 'Java');
  await press('button', 'Start the test');
  expect(screen.getByText('Question 1 of 20 · Java')).toBeTruthy();
}

describe('the placement test', () => {
  beforeEach(async () => {
    await AsyncStorage.clear();
    jest.clearAllMocks();
  });
  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('saves the picks, pays for right answers and opens the report', async () => {
    await begin();
    expect(seen.state!.placementMonth).toBe(UNSURE);

    // Answers the first question right, whatever it is, and skips the rest.
    const question = MOCK_BANK.filter((q) => q.topic === 'java').find((q) => q.options.every((o) => screen.queryByText(o)) && screen.queryByText(q.prompt))!;
    await fireEvent.press(screen.getByText(question.options[0]));
    await press('button', 'Next');
    for (let i = 2; i < PLACEMENT.count; i++) await press('button', 'Skip');
    await press('button', 'Finish');
    expect(screen.getByText('19 questions not answered')).toBeTruthy();
    await press('button', 'Submit and see my score');

    const [result] = seen.state!.mockResults;
    expect(result).toMatchObject({ kind: 'placement', score: 1, total: 20, picks: [0, ...Array(19).fill(null)] });
    expect(result.asked).toHaveLength(20);
    expect(result.asked![0]).toBe(question.id);
    expect(router.replace).toHaveBeenCalledWith({ pathname: '/placement', params: { xp: '3', coins: '1' } });
  });

  it('hands itself in once when the time is over', async () => {
    await begin();
    const real = Date.now();
    jest.spyOn(Date, 'now').mockImplementation(() => real + PLACEMENT.minutes * 60_000 + 5_000);
    await waitFor(() => expect(router.replace).toHaveBeenCalledTimes(1), { timeout: 3000 });
    await act(async () => {
      await new Promise((r) => setTimeout(r, 1200));
    });
    expect(router.replace).toHaveBeenCalledTimes(1);
    expect(seen.state!.mockResults).toHaveLength(1);
    expect(seen.state!.mockResults[0]).toMatchObject({ score: 0, seconds: PLACEMENT.minutes * 60 });
  });
});
