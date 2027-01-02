import { Redirect } from 'expo-router';
import { FlatList, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { CodeBlock } from '@/components/Code';
import { ScreenHeader } from '@/components/ui/ScreenHeader';
import { T } from '@/components/ui/Text';
import { placementResults, questionPart, wrongAnswers } from '@/content/placement';
import { SampleTables } from '@/features/mock/SampleTables';
import { useProgress } from '@/state/progress';
import { card, colors } from '@/theme';

/** The questions missed in the latest placement test, each with the right answer and why. */
export default function PlacementReview() {
  const { state } = useProgress();
  const latest = placementResults(state.mockResults)[0];
  if (!latest) return <Redirect href="/" />;
  const wrong = wrongAnswers(latest);
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.bg }}>
      <ScreenHeader title={`${wrong.length} ${wrong.length === 1 ? 'answer' : 'answers'} to learn from`} />
      <FlatList
        data={wrong}
        keyExtractor={(w) => w.q.id}
        initialNumToRender={5}
        contentContainerStyle={{ padding: 16, paddingTop: 4, gap: 12, paddingBottom: 32 }}
        renderItem={({ item: { q, pick } }) => (
          <View style={[card, { padding: 16, gap: 6 }]}>
            <T variant="labelSm" color={colors.primary} style={{ fontSize: 13 }}>
              {questionPart(q)}
            </T>
            <T variant="heading">{q.prompt}</T>
            {q.code && q.lang ? (
              <View style={styles.code}>
                <CodeBlock lines={q.code} lang={q.lang} />
              </View>
            ) : null}
            <SampleTables q={q} />
            <T color={colors.dangerInk}>{pick === null ? 'You skipped this one' : `Your answer: ${q.options[pick]}`}</T>
            <T variant="label" color={colors.successInk} style={{ fontSize: 15, lineHeight: 21 }}>
              Right answer: {q.options[0]}
            </T>
            <T>{q.explain}</T>
          </View>
        )}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  code: { borderRadius: 14, backgroundColor: colors.code.bg, overflow: 'hidden', paddingVertical: 4, marginVertical: 4 },
});
