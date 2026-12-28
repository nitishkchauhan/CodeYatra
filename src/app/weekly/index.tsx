import { SafeAreaView } from 'react-native-safe-area-context';

import { weeklyPhase } from '@/content/weekly';
import { Done } from '@/features/weekly/Done';
import { Intro } from '@/features/weekly/Intro';
import { Ranking } from '@/features/weekly/Ranking';
import { useNow } from '@/lib/useNow';
import { useProgress } from '@/state/progress';
import { colors } from '@/theme';

/** The Sunday challenge outside the test itself. It changes with the time: before, after taking it, and from 9 PM. */
export default function Weekly() {
  const { state } = useProgress();
  const phase = weeklyPhase(useNow(10_000), state.weekly, state.weeklyRun);
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.bg }}>
      {phase.is === 'wait' ? <Done day={phase.day} /> : phase.is === 'after' ? <Ranking day={phase.day} /> : <Intro day={phase.day} open={phase.is === 'open'} />}
    </SafeAreaView>
  );
}
