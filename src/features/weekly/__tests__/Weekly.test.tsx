import { afterEach, beforeEach, describe, expect, it, jest } from '@jest/globals';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { act, fireEvent, render, screen, waitFor } from '@testing-library/react-native';
import { router } from 'expo-router';
import { useEffect } from 'react';

import Weekly from '@/app/weekly';
import WeeklyTest from '@/app/weekly/take';
import { indiaTime, WEEKLY_MS } from '@/content/weekly';
import { weeklyPaper } from '@/content/weeklyPaper';
import { rowsToShow, submitWeekly, weeklyRanking, type RankRow } from '@/lib/weeklyRanking';
import { INITIAL, type Progress } from '@/state/model';
import { ProgressProvider, useProgress } from '@/state/progress';
import { WeeklyKeeper } from '@/state/WeeklyKeeper';

jest.mock('expo-router', () => ({
  router: { replace: jest.fn(), push: jest.fn(), back: jest.fn(), dismissTo: jest.fn(), canGoBack: () => true },
  useIsFocused: () => true,
  Redirect: ({ href }: { href: string }) => {
    const { Text } = jest.requireActual('react-native') as { Text: React.ComponentType<{ children: string }> };
    return <Text>{`to ${href}`}</Text>;
  },
}));
jest.mock('@/lib/supabase', () => ({ supabase: null, accountsEnabled: true }));
jest.mock('@/lib/telemetry', () => ({ track: jest.fn(), trackAppOpen: jest.fn(), setTelemetryEnabled: jest.fn() }));
jest.mock('@/lib/useConfirmLeave', () => ({ useConfirmLeave: () => ({ allow: () => {} }) }));
jest.mock('@/lib/reminders', () => ({ sundayAlertOn: jest.fn(async () => false), setSundayAlert: jest.fn(async () => true) }));
jest.mock('@/components/ui/Toast', () => ({ useToast: () => jest.fn() }));
const mockAccount: { session: { user: { id: string } } | null; enabled: boolean } = { session: null, enabled: true };
jest.mock('@/state/account', () => ({ useAccount: () => mockAccount }));
jest.mock('@/lib/weeklyRanking', () => ({
  ...(jest.requireActual('@/lib/weeklyRanking') as object),
  submitWeekly: jest.fn(async () => 'ok'),
  weeklyRanking: jest.fn(async () => []),
}));

const SUNDAY = '2027-01-03';
const NOON = indiaTime(SUNDAY, 12 * 60);
const seen: { state?: Progress } = {};
let offset = 0;

function App({ children }: { children: React.ReactNode }) {
  const { state, hydrated } = useProgress();
  useEffect(() => {
    seen.state = state;
  });
  return hydrated ? (
    <>
      <WeeklyKeeper />
      {children}
    </>
  ) : null;
}
const open = async (screenToShow: React.ReactElement, saved: Partial<Progress> = {}) => {
  await AsyncStorage.setItem('codeyatra/progress/v1', JSON.stringify({ ...INITIAL, ...saved }));
  await render(
    <ProgressProvider>
      <App>{screenToShow}</App>
    </ProgressProvider>,
  );
};
const goTo = (time: number) => {
  offset = time - realNow();
};
const realNow = Date.now.bind(Date);
const press = (name: string | RegExp) => fireEvent.press(screen.getByRole('button', { name }));
const taken = { score: 7, seconds: 342, picks: [0, 0, 0, 0, 0, 0, 0, 1, 2, null], at: NOON };
const row = (n: number, place = n, of = 40): RankRow => ({ place, took_part: of, user_id: `u${n}`, display_name: `Student ${n}`, avatar_url: null, outfit: null, streak: 0, score: 9, seconds: 200 + n });

beforeEach(async () => {
  await AsyncStorage.clear();
  jest.clearAllMocks();
  mockAccount.session = null;
  jest.spyOn(Date, 'now').mockImplementation(() => realNow() + offset);
  goTo(NOON);
});
afterEach(() => {
  jest.mocked(Date.now).mockRestore();
});

describe('taking the Sunday challenge', () => {
  it('starts once, saves each pick, and hands in a stone with XP', async () => {
    await open(<Weekly />);
    await waitFor(() => screen.getByText('10 questions, 8 minutes'));
    await press('Start now');
    expect(router.replace).toHaveBeenCalledWith('/weekly/take');
    expect(seen.state!.weeklyRun).toMatchObject({ day: SUNDAY, picks: Array(10).fill(null) });

    await screen.rerender(
      <ProgressProvider>
        <App>
          <WeeklyTest />
        </App>
      </ProgressProvider>,
    );
    const paper = weeklyPaper(SUNDAY);
    await fireEvent.press(screen.getByText(paper[0].options[0]));
    await press('Next');
    await fireEvent.press(screen.getByText(paper[1].options[2]));
    expect(seen.state!.weeklyRun!.picks.slice(0, 3)).toEqual([0, 2, null]);
    await press('Question 10, not answered');
    await press('Finish');
    expect(screen.getByText('8 questions not answered')).toBeTruthy();
    await press('Finish anyway');

    expect(screen.getByText('to /weekly')).toBeTruthy();
    expect(seen.state).toMatchObject({ weeklyRun: null, xp: 3, coins: 1, streak: 1 });
    expect(seen.state!.weekly[SUNDAY]).toMatchObject({ score: 1, picks: [0, 2, ...Array(8).fill(null)] });
    expect(submitWeekly).not.toHaveBeenCalled();
  });

  it('hands itself in when the time ran out while the app was closed', async () => {
    const startedAt = NOON - WEEKLY_MS - 60_000;
    await open(<WeeklyTest />, { weeklyRun: { day: SUNDAY, startedAt, picks: [0, 0, 1, ...Array(7).fill(null)] } });
    await waitFor(() => screen.getByText('to /weekly'));
    expect(seen.state!.weekly[SUNDAY]).toMatchObject({ score: 2, seconds: 480, at: startedAt + WEEKLY_MS });
  });
});

describe('after the challenge', () => {
  it('invites a guest to sign in before 9 PM and sends nothing', async () => {
    await open(<Weekly />, { weekly: { [SUNDAY]: taken } });
    await waitFor(() => screen.getByText('You earned your Sunday stone'));
    expect(screen.getByText('Join the ranking?')).toBeTruthy();
    expect(submitWeekly).not.toHaveBeenCalled();
  });

  it('sends the result of a signed-in learner once', async () => {
    mockAccount.session = { user: { id: 'u5' } };
    await open(<Weekly />, { weekly: { [SUNDAY]: taken } });
    await waitFor(() => expect(seen.state!.weekly[SUNDAY].sent).toBe(true));
    expect(submitWeekly).toHaveBeenCalledTimes(1);
    expect(submitWeekly).toHaveBeenCalledWith(SUNDAY, 7, 342);
    expect(screen.getByText(/open at 9 PM tonight/)).toBeTruthy();
  });

  it('sends nothing after 9 PM', async () => {
    goTo(indiaTime(SUNDAY, 21 * 60 + 1));
    mockAccount.session = { user: { id: 'u5' } };
    await open(<Weekly />, { weekly: { [SUNDAY]: taken } });
    await waitFor(() => screen.getByText(/did not reach the ranking/));
    expect(submitWeekly).not.toHaveBeenCalled();
  });
});

describe('the ranking', () => {
  const show = async (rows: RankRow[] | null) => {
    goTo(indiaTime(SUNDAY, 21 * 60 + 5));
    mockAccount.session = { user: { id: 'u5' } };
    jest.mocked(weeklyRanking).mockResolvedValue(rows);
    await open(<Weekly />, { weekly: { [SUNDAY]: { ...taken, sent: true } } });
    await act(async () => {});
  };

  it('shows the place and keeps it with the stone', async () => {
    await show([row(1, 1, 5), { ...row(5, 2, 5), score: 7, seconds: 342 }, row(3, 3, 5)]);
    expect(screen.getByText('2nd')).toBeTruthy();
    expect(seen.state!.weekly[SUNDAY]).toMatchObject({ place: 2, of: 5 });
    expect(screen.getByRole('button', { name: /^1st, Student 1, 9 of 10 in 3:21, open profile/ })).toBeTruthy();
  });

  it('leads with the score in the lower half', async () => {
    await show([row(1), row(2), row(3), row(4, 29), row(5, 30), row(6, 31)]);
    expect(screen.getByText(/40 students took it/)).toBeTruthy();
    expect(screen.queryByText('30th')).toBeNull();
  });

  it('invites a friend when nobody else took it', async () => {
    await show([row(5, 1, 1)]);
    expect(screen.getByText('Just you')).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Invite a friend' })).toBeTruthy();
  });

  it('offers to try again without internet', async () => {
    await show(null);
    jest.mocked(weeklyRanking).mockResolvedValue([row(1), row(5, 2)]);
    await press('Try again');
    expect(screen.getByText('Student 1')).toBeTruthy();
  });

  it('shows the top and the neighbours when many took part', () => {
    const all = [...Array.from({ length: 10 }, (_, i) => row(i + 1)), row(19), row(20), row(21)];
    const places = (me: string) => rowsToShow(all, me).map((r) => r.place);
    expect(places('u20')).toEqual([1, 2, 3, 19, 20, 21]);
    expect(places('u2')).toEqual([1, 2, 3, 4, 5, 6]);
    expect(places('u8')).toEqual([1, 2, 3, 7, 8, 9]);
  });
});
