import { router } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { QuestionSheet } from './QuestionSheet';
import { QuestionView } from './QuestionView';
import { Button } from '@/components/ui/Button';
import { Icon } from '@/components/ui/Icon';
import { T } from '@/components/ui/Text';
import type { MockQuestion } from '@/content/mockBank';
import { questionPart } from '@/content/placement';
import { minutesText } from '@/content/weekly';
import { ActionBar } from '@/features/lesson/Shell';
import { haptic } from '@/lib/haptics';
import { useConfirmLeave } from '@/lib/useConfirmLeave';
import { useNow } from '@/lib/useNow';
import { colors, fonts } from '@/theme';

/**
 * A short test with one clock for all its questions: the Sunday challenge and friend challenges. The answers and the
 * start time live in the saved progress, so leaving never stops the clock. A keeper component hands it in when time is over.
 */
export function ClockedTest({
  minutes,
  startedAt,
  paper,
  picks,
  orderOf,
  onPick,
  onFinish,
}: {
  minutes: number;
  startedAt: number;
  paper: MockQuestion[];
  /** The option chosen for each question, null while it isn't answered. */
  picks: (number | null)[];
  /** The options of a question in the order shown. */
  orderOf: (q: MockQuestion) => number[];
  onPick: (index: number, option: number) => void;
  onFinish: () => void;
}) {
  const end = startedAt + minutes * 60_000;
  const now = useNow(500);
  const [index, setIndex] = useState(() => Math.max(0, picks.indexOf(null)));
  const [listOpen, setListOpen] = useState(false);
  const over = now >= end;
  const guard = useConfirmLeave(!over, 'Leave the challenge?', `The clock keeps running. You can come back until your ${minutes} minutes are over.`);

  const left = Math.max(0, Math.ceil((end - now) / 1000));
  const q = paper[index];
  const pick = picks[index];
  const last = index === paper.length - 1;
  const late = left <= 60;

  // Leaving this screen because the challenge ended needs no question.
  const allow = useRef(guard.allow);
  useEffect(() => {
    if (over) allow.current();
  }, [over]);

  const finish = () => {
    guard.allow();
    setListOpen(false);
    haptic.success();
    onFinish();
  };
  const exit = () => (router.canGoBack() ? router.back() : router.replace('/'));

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.bg }}>
      <View style={styles.top}>
        <Pressable accessibilityRole="button" accessibilityLabel="Leave the challenge" onPress={exit} hitSlop={6} style={styles.close}>
          <Icon name="close" size={22} color={colors.ink2} strokeWidth={2.2} />
        </Pressable>
        <View accessible accessibilityRole="timer" accessibilityLabel={`${minutesText(left)} left`} style={[styles.timer, late && { backgroundColor: colors.dangerSoft }]}>
          <T style={{ fontFamily: fonts.monoMedium, fontSize: 15, color: late ? colors.dangerShadow : colors.ink }}>{minutesText(left)}</T>
        </View>
      </View>
      <View style={styles.trail}>
        {picks.map((p, i) => (
          <Pressable key={i} accessibilityRole="button" accessibilityLabel={`Question ${i + 1}, ${p === null ? 'not answered' : 'answered'}`} accessibilityState={{ selected: i === index }} onPress={() => setIndex(i)} style={styles.step}>
            <View style={[styles.bar, p !== null && { backgroundColor: colors.saffron }, i === index && { backgroundColor: colors.primary }]} />
          </Pressable>
        ))}
      </View>
      <ScrollView contentContainerStyle={{ padding: 20, paddingTop: 0 }}>
        <QuestionView key={index} kicker={`Question ${index + 1} of ${paper.length} · ${questionPart(q)}`} q={q} order={orderOf(q)} pick={pick} onPick={(o) => onPick(index, o)} />
      </ScrollView>
      <ActionBar>
        <View style={{ flexDirection: 'row', gap: 10 }}>
          <Button variant="outline" label="Back" disabled={index === 0} onPress={() => setIndex(index - 1)} style={{ flex: 1 }} />
          <Button
            variant="saffron"
            label={last ? 'Finish' : pick === null ? 'Skip' : 'Next'}
            onPress={() => (!last ? setIndex(index + 1) : picks.includes(null) ? setListOpen(true) : finish())}
            style={{ flex: 2 }}
          />
        </View>
      </ActionBar>
      <QuestionSheet
        visible={listOpen}
        answers={picks}
        submitLabel="Finish anyway"
        onPick={(i) => {
          setIndex(i);
          setListOpen(false);
        }}
        onSubmit={finish}
        onClose={() => setListOpen(false)}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  top: { height: 56, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16 },
  close: { width: 44, height: 44, marginLeft: -10, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  timer: { minHeight: 44, justifyContent: 'center', paddingHorizontal: 14, borderRadius: 14, backgroundColor: colors.surface },
  trail: { flexDirection: 'row', paddingHorizontal: 18 },
  step: { flex: 1, height: 44, justifyContent: 'center', paddingHorizontal: 2 },
  bar: { height: 8, borderRadius: 4, backgroundColor: '#CBC6EE' },
});
