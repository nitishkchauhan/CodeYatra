import { Redirect, useLocalSearchParams } from 'expo-router';
import { ScrollView, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ScreenHeader } from '@/components/ui/ScreenHeader';
import { T } from '@/components/ui/Text';
import { questionPart } from '@/content/placement';
import { isOpen, WEEKLY } from '@/content/weekly';
import { weeklyPaper } from '@/content/weeklyPaper';
import { useNow } from '@/lib/useNow';
import { useProgress } from '@/state/progress';
import { card, colors } from '@/theme';

/** Every question of a Sunday with the learner's answer, the right one and why. Only after the ranking has opened. */
export default function WeeklyAnswers() {
  const { day } = useLocalSearchParams<{ day: string }>();
  const { state } = useProgress();
  const now = useNow(60_000);
  const result = state.weekly[day];
  if (!result || !isOpen(day, now)) return <Redirect href="/weekly" />;
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.bg }}>
      <ScreenHeader title={`${result.score} of ${WEEKLY.count} right`} />
      <ScrollView contentContainerStyle={{ padding: 16, paddingTop: 4, gap: 12, paddingBottom: 32 }}>
        {weeklyPaper(day).map((q, i) => {
          const pick = result.picks[i] ?? null;
          return (
            <View key={q.id} style={[card, { padding: 16, gap: 6 }]}>
              <T variant="labelSm" color={colors.primary} style={{ fontSize: 13 }}>
                {questionPart(q)}
              </T>
              <T variant="heading">{q.prompt}</T>
              <T color={pick === 0 ? colors.successInk : colors.dangerInk}>
                {pick === 0 ? `You got it right: ${q.options[0]}` : pick === null ? 'You skipped this one' : `Your answer: ${q.options[pick]}`}
              </T>
              {pick !== 0 ? (
                <T variant="label" color={colors.successInk} style={{ fontSize: 15, lineHeight: 21 }}>
                  Right answer: {q.options[0]}
                </T>
              ) : null}
              <T>{q.explain}</T>
            </View>
          );
        })}
      </ScrollView>
    </SafeAreaView>
  );
}
