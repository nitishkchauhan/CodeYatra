import { Redirect } from 'expo-router';

import { WEEKLY } from '@/content/weekly';
import { optionsFor, weeklyPaper } from '@/content/weeklyPaper';
import { ClockedTest } from '@/features/mock/ClockedTest';
import { track } from '@/lib/telemetry';
import { useProgress } from '@/state/progress';

/** Taking the Sunday challenge. */
export default function WeeklyTest() {
  const { state, pickWeekly, finishWeekly } = useProgress();
  const run = state.weeklyRun;
  // Handed in by the button or by the clock (WeeklyKeeper): the result is on the main screen.
  if (!run) return <Redirect href="/weekly" />;
  return (
    <ClockedTest
      key={run.day}
      minutes={WEEKLY.minutes}
      startedAt={run.startedAt}
      paper={weeklyPaper(run.day)}
      picks={run.picks}
      orderOf={(q) => optionsFor(q, run.startedAt)}
      onPick={pickWeekly}
      onFinish={() => {
        track('weekly_finish', { answered: run.picks.filter((p) => p !== null).length });
        finishWeekly();
      }}
    />
  );
}
