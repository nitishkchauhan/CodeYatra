import { Redirect, router } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Button } from '@/components/ui/Button';
import { Icon } from '@/components/ui/Icon';
import { T } from '@/components/ui/Text';
import { questionPart } from '@/content/placement';
import { minutesText, WEEKLY, WEEKLY_MS, type WeeklyRun } from '@/content/weekly';
import { optionsFor, weeklyPaper } from '@/content/weeklyPaper';
import { ActionBar } from '@/features/lesson/Shell';
import { QuestionSheet } from '@/features/mock/QuestionSheet';
import { QuestionView } from '@/features/mock/QuestionView';
import { haptic } from '@/lib/haptics';
import { track } from '@/lib/telemetry';
import { useConfirmLeave } from '@/lib/useConfirmLeave';
import { useNow } from '@/lib/useNow';
import { useProgress } from '@/state/progress';
import { colors, fonts } from '@/theme';

/** Taking the Sunday challenge. The answers and the clock live in the saved progress, so leaving never stops them. */
export default function WeeklyTest() {
  const { state } = useProgress();
  const run = state.weeklyRun;
  // Handed in by the button or by the clock (WeeklyKeeper): the result is on the main screen.
  return run ? <Test key={run.day} run={run} /> : <Redirect href="/weekly" />;
}

function Test({ run }: { run: WeeklyRun }) {
  const { pickWeekly, finishWeekly } = useProgress();
  const now = useNow(500);
  const [index, setIndex] = useState(() => Math.max(0, run.picks.indexOf(null)));
  const [listOpen, setListOpen] = useState(false);
  const over = now >= run.startedAt + WEEKLY_MS;
  const guard = useConfirmLeave(!over, 'Leave the challenge?', 'The clock keeps running. You can come back until your 8 minutes are over.');

  const left = Math.max(0, Math.ceil((run.startedAt + WEEKLY_MS - now) / 1000));
  const paper = weeklyPaper(run.day);
  const q = paper[index];
  const pick = run.picks[index];
  const last = index === WEEKLY.count - 1;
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
    track('weekly_finish', { answered: run.picks.filter((p) => p !== null).length });
    finishWeekly();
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
        {run.picks.map((p, i) => (
          <Pressable key={i} accessibilityRole="button" accessibilityLabel={`Question ${i + 1}, ${p === null ? 'not answered' : 'answered'}`} accessibilityState={{ selected: i === index }} onPress={() => setIndex(i)} style={styles.step}>
            <View style={[styles.bar, p !== null && { backgroundColor: colors.saffron }, i === index && { backgroundColor: colors.primary }]} />
          </Pressable>
        ))}
      </View>
      <ScrollView contentContainerStyle={{ padding: 20, paddingTop: 0 }}>
        <QuestionView key={index} kicker={`Question ${index + 1} of ${WEEKLY.count} · ${questionPart(q)}`} q={q} order={optionsFor(q, run.startedAt)} pick={pick} onPick={(o) => pickWeekly(index, o)} />
      </ScrollView>
      <ActionBar>
        <View style={{ flexDirection: 'row', gap: 10 }}>
          <Button variant="outline" label="Back" disabled={index === 0} onPress={() => setIndex(index - 1)} style={{ flex: 1 }} />
          <Button
            variant="saffron"
            label={last ? 'Finish' : pick === null ? 'Skip' : 'Next'}
            onPress={() => (!last ? setIndex(index + 1) : run.picks.includes(null) ? setListOpen(true) : finish())}
            style={{ flex: 2 }}
          />
        </View>
      </ActionBar>
      <QuestionSheet
        visible={listOpen}
        answers={run.picks}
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
