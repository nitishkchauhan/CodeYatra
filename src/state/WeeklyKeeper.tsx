import { useEffect, useRef } from 'react';
import { AppState } from 'react-native';

import { useAccount } from './account';
import { useProgress } from './progress';
import { isOpen, WEEKLY_MS, weeklyDays } from '@/content/weekly';
import { track } from '@/lib/telemetry';
import { submitWeekly } from '@/lib/weeklyRanking';

const RETRY_MS = 60_000;

/**
 * Looks after the Sunday challenge on every screen: hands it in when the 8 minutes are over (also after the app was
 * closed), and sends the result to the ranking as soon as the learner is signed in and online.
 */
export function WeeklyKeeper() {
  const progress = useProgress();
  const { session } = useAccount();
  const { weekly, weeklyRun: run } = progress.state;
  const api = useRef(progress);
  useEffect(() => {
    api.current = progress;
  });

  const startedAt = run?.startedAt;
  useEffect(() => {
    if (startedAt === undefined) return;
    const check = () => Date.now() >= startedAt + WEEKLY_MS && api.current.finishWeekly();
    const t = setTimeout(check, Math.max(0, startedAt + WEEKLY_MS - Date.now()));
    // Timers rest while the phone sleeps.
    const sub = AppState.addEventListener('change', (s) => s === 'active' && check());
    return () => {
      clearTimeout(t);
      sub.remove();
    };
  }, [startedAt]);

  const userId = session?.user.id;
  const day = weeklyDays(weekly)[0];
  const unsent = !!day && !weekly[day].sent;
  useEffect(() => {
    if (!userId || !unsent) return;
    let busy = false;
    let stopped = false;
    const send = async () => {
      // The server takes results only until the ranking opens.
      if (busy || stopped || isOpen(day, Date.now())) return;
      busy = true;
      const { score, seconds } = api.current.state.weekly[day];
      const answer = await submitWeekly(day, score, seconds);
      busy = false;
      if (stopped || answer === 'retry') return;
      stopped = true;
      if (answer === 'ok') {
        api.current.updateWeekly(day, { sent: true });
        track('weekly_ranked');
      }
    };
    void send();
    const t = setInterval(send, RETRY_MS);
    const sub = AppState.addEventListener('change', (s) => s === 'active' && void send());
    return () => {
      stopped = true;
      clearInterval(t);
      sub.remove();
    };
  }, [userId, day, unsent]);

  return null;
}
