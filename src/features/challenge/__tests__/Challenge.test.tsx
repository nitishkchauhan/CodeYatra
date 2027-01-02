import { afterEach, beforeEach, describe, expect, it, jest } from '@jest/globals';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { act, fireEvent, render, screen, waitFor } from '@testing-library/react-native';
import { router } from 'expo-router';
import { useEffect } from 'react';
import { Share } from 'react-native';

import Challenge from '@/app/challenge';
import ChallengeResult from '@/app/challenge/result';
import ChallengeTest from '@/app/challenge/take';
import { DUEL_MS, type Duel } from '@/content/duel';
import { duelOptions, questionsOf } from '@/content/duelPaper';
import { duelCode, readDuel, type DuelLink } from '@/lib/duelLink';
import { DuelKeeper } from '@/state/DuelKeeper';
import { INITIAL, type Progress } from '@/state/model';
import { ProgressProvider, useProgress } from '@/state/progress';

const mockParams: { now: Record<string, string> } = { now: {} };
jest.mock('expo-router', () => ({
  router: { replace: jest.fn(), push: jest.fn(), back: jest.fn(), canGoBack: () => true },
  useIsFocused: () => true,
  useLocalSearchParams: () => mockParams.now,
  Redirect: ({ href }: { href: string | { pathname: string; params: object } }) => {
    const { Text } = jest.requireActual('react-native') as { Text: React.ComponentType<{ children: string }> };
    return <Text>{`to ${typeof href === 'string' ? href : `${href.pathname} ${Object.values(href.params).join(' ')}`}`}</Text>;
  },
}));
jest.mock('@/lib/supabase', () => ({ supabase: null, accountsEnabled: true }));
jest.mock('@/lib/telemetry', () => ({ track: jest.fn(), trackAppOpen: jest.fn(), setTelemetryEnabled: jest.fn() }));
jest.mock('@/lib/useConfirmLeave', () => ({ useConfirmLeave: () => ({ allow: () => {} }) }));
const mockToast = jest.fn();
jest.mock('@/components/ui/Toast', () => ({ useToast: () => mockToast }));

const seen: { state?: Progress } = {};
function App({ children }: { children: React.ReactNode }) {
  const { state, hydrated } = useProgress();
  useEffect(() => {
    seen.state = state;
  });
  return hydrated ? (
    <>
      <DuelKeeper />
      {children}
    </>
  ) : null;
}
const tree = (el: React.ReactElement) => (
  <ProgressProvider>
    <App>{el}</App>
  </ProgressProvider>
);
const open = async (el: React.ReactElement, params: Record<string, string> = {}, saved: Partial<Progress> = {}) => {
  mockParams.now = params;
  await AsyncStorage.setItem('codeyatra/progress/v1', JSON.stringify({ ...INITIAL, name: 'Ravi Kumar', ...saved }));
  await render(tree(el));
  await waitFor(() => expect(seen.state).toBeDefined());
};
const go = async (el: React.ReactElement, params: Record<string, string>) => {
  mockParams.now = params;
  await screen.rerender(tree(el));
};
const press = (name: string | RegExp) => fireEvent.press(screen.getByRole('button', { name }));
/** What was sent to WhatsApp last. */
const sent = () => jest.mocked(Share.share).mock.calls.at(-1)![0] as { message: string };

const asked = ['dsa1', 'dsa5', 'sql6', 'oop1', 'net1'];
const link: DuelLink = { id: 'abcd2345', kind: 'mix', asked, host: { name: 'Asha', marks: '11000', seconds: 100 } };
const hosted: Duel = { id: 'abcd2345', kind: 'mix', asked, picks: [0, 0, 1, null, 2], seconds: 100, at: 1, key: 'h23456', friends: [] };
const back = (name: string, marks: string, seconds: number, key: string) => duelCode({ ...link, friend: { name, marks, seconds, key } });

beforeEach(async () => {
  await AsyncStorage.clear();
  jest.clearAllMocks();
  delete seen.state;
  jest.spyOn(Share, 'share').mockResolvedValue({ action: 'sharedAction' });
});
afterEach(() => {
  jest.restoreAllMocks();
});

describe('sending a challenge', () => {
  it('asks 5 questions, then makes a link with them', async () => {
    await open(<Challenge />);
    await fireEvent.press(screen.getByRole('radio', { name: /^Python/ }));
    await press('Start my 5 questions');
    const run = seen.state!.duelRun!;
    expect(run).toMatchObject({ kind: 'python', picks: Array(5).fill(null) });
    expect(router.replace).toHaveBeenCalledWith({ pathname: '/challenge/take', params: { id: run.id } });

    await go(<ChallengeTest />, { id: run.id });
    const [first] = questionsOf(run.asked)!;
    // By place: an answer like 3 can also be in the question's code.
    await fireEvent.press(screen.getAllByRole('radio')[duelOptions(first, run.startedAt).indexOf(0)]);
    await press('Question 5, not answered');
    await press('Finish');
    await press('Finish anyway');
    expect(screen.getByText(`to /challenge/result ${run.id}`)).toBeTruthy();
    expect(seen.state).toMatchObject({ duelRun: null, xp: 3, coins: 1, streak: 1 });

    await go(<ChallengeResult />, { id: run.id });
    expect(screen.getByText('You got 1 of 5')).toBeTruthy();
    await press('Send to a friend');
    expect(sent().message).toMatch(/^Can you beat me\?/);
    expect(readDuel(sent().message)).toMatchObject({ is: 'ok', link: { id: run.id, asked: run.asked, host: { name: 'Ravi', marks: '10000' } } });
  });

  it('adds a friend’s result from their link, once', async () => {
    await open(<Challenge />, { c: back('Meera', '11110', 90, 'm23456') }, { duels: [hosted] });
    await waitFor(() => screen.getByText('to /challenge/result abcd2345 m23456'));
    expect(seen.state!.duels[0].friends).toEqual([{ name: 'Meera', marks: '11110', seconds: 90, key: 'm23456' }]);

    await go(<Challenge />, { c: back('Kabir', '10000', 50, 'k23456') });
    await waitFor(() => expect(seen.state!.duels[0].friends).toHaveLength(2));
    await go(<ChallengeResult />, { id: 'abcd2345', vs: 'k23456' });
    expect(screen.getByText('You won!')).toBeTruthy();
    // Everyone who played, best first.
    await press('1. Meera, 4 of 5 in 1:30');
    expect(screen.getByText('Meera won')).toBeTruthy();
  });

  it('hands itself in when the time ran out while the app was closed', async () => {
    const startedAt = Date.now() - DUEL_MS - 5000;
    await open(<ChallengeTest />, { id: 'abcd2345' }, { duelRun: { id: 'abcd2345', kind: 'mix', asked, startedAt, picks: [0, 0, null, null, null] } });
    await waitFor(() => screen.getByText('to /challenge/result abcd2345'));
    expect(seen.state!.duels[0]).toMatchObject({ seconds: 240, picks: [0, 0, null, null, null] });
  });
});

describe('opening a friend’s challenge', () => {
  it('works for someone new: name, questions, who won, and the link back', async () => {
    await open(<Challenge />, { c: duelCode(link) }, { name: '' });
    expect(screen.getByText('Asha has challenged you')).toBeTruthy();
    // The score to beat is a surprise.
    expect(screen.queryByText(/2 of 5/)).toBeNull();
    await press('Start now');
    expect(seen.state!.duelRun).toBeNull();
    await fireEvent.changeText(screen.getByLabelText('Your first name'), 'Ravi');
    await press('Start now');
    expect(seen.state).toMatchObject({ name: 'Ravi', duelRun: { id: 'abcd2345', asked, host: link.host } });

    await go(<ChallengeTest />, { id: 'abcd2345' });
    for (const q of questionsOf(asked)!) {
      await fireEvent.press(screen.getByText(q.options[0]));
      const next = screen.queryByRole('button', { name: 'Next' });
      await (next ? fireEvent.press(next) : press('Finish'));
    }
    await go(<ChallengeResult />, { id: 'abcd2345' });
    expect(screen.getByText('You won!')).toBeTruthy();
    await press('Send my result to Asha');
    expect(sent().message).toMatch(/^I won your CodeYatra challenge 5-2!/);
    expect(readDuel(sent().message)).toMatchObject({ is: 'ok', link: { id: 'abcd2345', host: link.host, friend: { name: 'Ravi', marks: '11111' } } });
  });

  it('gives one try: the link then shows the result', async () => {
    await open(<Challenge />, { c: duelCode(link) }, { duels: [{ ...hosted, host: link.host }] });
    expect(screen.getByText('to /challenge/result abcd2345')).toBeTruthy();
  });

  it('goes back to the questions while the clock runs', async () => {
    await open(<Challenge />, { c: duelCode(link) }, { duelRun: { id: 'abcd2345', kind: 'mix', asked, startedAt: Date.now(), picks: Array(5).fill(null) } });
    expect(screen.getByText('to /challenge/take abcd2345')).toBeTruthy();
  });

  it('does not start a second challenge while one is running', async () => {
    await open(<Challenge />, { c: duelCode(link) }, { duelRun: { id: 'other234', kind: 'mix', asked, startedAt: Date.now(), picks: Array(5).fill(null) } });
    expect(screen.queryByRole('button', { name: 'Start now' })).toBeNull();
    await press('Finish your other challenge first');
    expect(router.push).toHaveBeenCalledWith({ pathname: '/challenge/take', params: { id: 'other234' } });
  });

  it('explains a broken link and one from a newer app', async () => {
    await open(<Challenge />, { c: 'nonsense' });
    expect(screen.getByText('This link is not complete')).toBeTruthy();
    await go(<Challenge />, { c: duelCode({ ...link, asked: [...asked.slice(1), 'cpp99'] }) });
    expect(screen.getByText('This challenge needs the newest CodeYatra')).toBeTruthy();
  });

  it('opens a pasted message', async () => {
    await open(<Challenge />);
    const field = screen.getByLabelText('Your friend’s message or link');
    await fireEvent.changeText(field, 'hello there');
    await press('Open');
    expect(mockToast).toHaveBeenCalled();
    await fireEvent.changeText(field, `Can you beat me?\nhttps://nitishkchauhan.github.io/CodeYatra/challenge.html#${duelCode(link)}`);
    await press('Open');
    expect(router.push).toHaveBeenCalledWith({ pathname: '/challenge', params: { c: duelCode(link) } });
    await act(async () => {});
  });
});
