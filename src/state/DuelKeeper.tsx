import { useEffect, useRef } from 'react';
import { AppState } from 'react-native';

import { useProgress } from './progress';
import { DUEL_MS } from '@/content/duel';

/** Ends a friend challenge when its 4 minutes are over, on every screen and also after the app was closed. */
export function DuelKeeper() {
  const progress = useProgress();
  const api = useRef(progress);
  useEffect(() => {
    api.current = progress;
  });
  const startedAt = progress.state.duelRun?.startedAt;
  useEffect(() => {
    if (startedAt === undefined) return;
    const check = () => Date.now() >= startedAt + DUEL_MS && api.current.finishDuel();
    const t = setTimeout(check, Math.max(0, startedAt + DUEL_MS - Date.now()));
    // Timers rest while the phone sleeps.
    const sub = AppState.addEventListener('change', (s) => s === 'active' && check());
    return () => {
      clearTimeout(t);
      sub.remove();
    };
  }, [startedAt]);
  return null;
}
