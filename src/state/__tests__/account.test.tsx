import { afterEach, beforeEach, describe, expect, it, jest } from '@jest/globals';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { act, renderHook } from '@testing-library/react-native';
import type { ReactNode } from 'react';

import { AccountProvider, useAccount } from '../account';
import { INITIAL, type Progress } from '../model';
import { ProgressProvider, useProgress } from '../progress';

// A pretend server in memory: no real account or database is touched.
type Read = { data: { state: Partial<Progress> } | null; error: Error | null };
const mockCloud: { row: Partial<Progress> | null; read: () => Promise<Read>; writes: Progress[]; user: string } = {
  row: null,
  read: async () => ({ data: null, error: null }),
  writes: [],
  user: 'learner-1',
};
const mockAuth: { change?: (event: string, session: unknown) => void } = {};

jest.mock('expo-linking', () => ({ createURL: (p: string) => p, parse: () => ({}) }));
jest.mock('expo-web-browser', () => ({ maybeCompleteAuthSession: () => {}, openAuthSessionAsync: async () => ({ type: 'cancel' }) }));
jest.mock('@/lib/community', () => ({ INVITE_REWARD: 50, referralCount: async () => 0, registerCertificate: async () => null }));
jest.mock('@/lib/supabase', () => ({
  accountsEnabled: true,
  supabase: {
    auth: {
      getSession: async () => ({ data: { session: null } }),
      onAuthStateChange: (cb: (event: string, session: unknown) => void) => {
        mockAuth.change = cb;
        return { data: { subscription: { unsubscribe: () => {} } } };
      },
      signOut: async () => mockAuth.change?.('SIGNED_OUT', null),
    },
    from: (table: string) => ({
      select: () => ({ eq: () => ({ maybeSingle: () => mockCloud.read() }) }),
      upsert: async (row: { state: Progress }) => {
        if (table === 'learner_state') {
          mockCloud.row = row.state;
          mockCloud.writes.push(row.state);
        }
        return { error: null };
      },
    }),
  },
}));

const wrapper = ({ children }: { children: ReactNode }) => (
  <ProgressProvider>
    <AccountProvider>{children}</AccountProvider>
  </ProgressProvider>
);
const wait = (ms: number) => act(async () => void (await jest.advanceTimersByTimeAsync(ms)));
const signIn = () => act(async () => mockAuth.change?.('SIGNED_IN', { user: { id: mockCloud.user, email: 'a@example.com' } }));

/** What the learner's account already holds. */
const SAVED: Partial<Progress> = {
  ...INITIAL,
  onboarded: true,
  name: 'Ava',
  xp: 900,
  coins: 320,
  streakFreezes: 2,
  avatarUrl: 'https://x/a.jpg',
  completed: { 'p-var-1': { xp: 30, accuracy: 100, at: '2026-12-01' } },
  updatedAt: 1000,
};

async function guest() {
  const hook = await renderHook(() => ({ progress: useProgress(), account: useAccount() }), { wrapper });
  await wait(10);
  expect(hook.result.current.progress.hydrated).toBe(true);
  // A new phone: they finish the opening before signing in.
  await act(async () => hook.result.current.progress.finishOnboarding({ name: 'Ava', level: 'college' }));
  return hook;
}

describe('signing in after the opening on a new phone', () => {
  beforeEach(async () => {
    await AsyncStorage.clear();
    jest.useFakeTimers();
    mockCloud.row = SAVED;
    mockCloud.writes = [];
    mockCloud.read = async () => ({ data: mockCloud.row ? { state: mockCloud.row } : null, error: null });
  });
  afterEach(() => {
    jest.useRealTimers();
  });

  it('keeps the coins, streak freezes and photo saved in the account', async () => {
    const hook = await guest();
    await signIn();
    await wait(5000);
    expect(hook.result.current.progress.state).toMatchObject({ coins: 320, streakFreezes: 2, xp: 900, avatarUrl: 'https://x/a.jpg' });
    expect(mockCloud.row).toMatchObject({ coins: 320, streakFreezes: 2, xp: 900 });
    expect(hook.result.current.account.sync).toBe('synced');
  });

  it('never saves over the account while its copy is still being read', async () => {
    let arrive: (r: Read) => void = () => {};
    mockCloud.read = () => new Promise((resolve) => (arrive = resolve));
    const hook = await guest();
    await signIn();
    await wait(10000);
    expect(mockCloud.writes).toHaveLength(0);

    // Coins earned while waiting are kept too, and the account's lessons arrive.
    await act(async () => hook.result.current.progress.grantCoins(400));
    await act(async () => arrive({ data: { state: SAVED }, error: null }));
    await wait(5000);
    expect(mockCloud.row).toMatchObject({ coins: 400, xp: 900 });
    expect(Object.keys(mockCloud.row!.completed!)).toEqual(['p-var-1']);
  });

  it('never saves over the account after a failed read, and tries the read again', async () => {
    let online = false;
    mockCloud.read = async () => (online ? { data: { state: SAVED }, error: null } : { data: null, error: new Error('offline') });
    const hook = await guest();
    await signIn();
    await wait(3000);
    await act(async () => hook.result.current.progress.setName('Ava B'));
    await wait(20000);
    expect(mockCloud.writes).toHaveLength(0);
    expect(hook.result.current.account.sync).toBe('error');

    online = true;
    await wait(70000);
    await wait(5000); // the merge lands when the wait above ends; then the save follows
    expect(mockCloud.row).toMatchObject({ coins: 320, xp: 900, name: 'Ava B' });
    expect(hook.result.current.account.sync).toBe('synced');
  });

  it('does not give spent coins back on a phone that already syncs', async () => {
    const hook = await guest();
    await signIn();
    await wait(5000);
    await act(async () => mockAuth.change?.('SIGNED_OUT', null));
    // Spent while signed out; the account still says 320.
    await act(async () => void hook.result.current.progress.buyOutfit('safa', 100));
    await signIn();
    await wait(5000);
    expect(hook.result.current.progress.state).toMatchObject({ coins: 220 });
    expect(mockCloud.row).toMatchObject({ coins: 220, inventory: ['safa'] });
  });
});
