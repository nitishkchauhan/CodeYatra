import { Redirect, useLocalSearchParams } from 'expo-router';

import { DUEL } from '@/content/duel';
import { duelOptions, questionsOf } from '@/content/duelPaper';
import { ClockedTest } from '@/features/mock/ClockedTest';
import { track } from '@/lib/telemetry';
import { useProgress } from '@/state/progress';

/** Answering a friend challenge. */
export default function ChallengeTest() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { state, pickDuel, finishDuel } = useProgress();
  const run = state.duelRun;
  // Handed in by the button or by the clock (DuelKeeper).
  if (!run) return <Redirect href={{ pathname: '/challenge/result', params: { id } }} />;
  const paper = questionsOf(run.asked);
  // Only possible when the run came from a newer app version on another phone.
  if (!paper) return <Redirect href="/challenge" />;
  return (
    <ClockedTest
      key={run.id}
      minutes={DUEL.minutes}
      startedAt={run.startedAt}
      paper={paper}
      picks={run.picks}
      orderOf={(q) => duelOptions(q, run.startedAt)}
      onPick={pickDuel}
      onFinish={() => {
        track('duel_finish', { kind: run.kind, challenged: !!run.host, answered: run.picks.filter((p) => p !== null).length });
        finishDuel();
      }}
    />
  );
}
