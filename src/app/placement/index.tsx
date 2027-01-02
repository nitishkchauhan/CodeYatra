import { Redirect, router, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useReducedMotion } from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Button } from '@/components/ui/Button';
import { Icon } from '@/components/ui/Icon';
import { Bar } from '@/components/ui/Progress';
import { ScreenHeader } from '@/components/ui/ScreenHeader';
import { T } from '@/components/ui/Text';
import { partScores, placementResults, scoreOf, studyPlan, verdict, weeksLeft, wrongAnswers, type PlanRow } from '@/content/placement';
import { ActionBar } from '@/features/lesson/Shell';
import { WALK_MS } from '@/features/placement/Hill';
import { ScoreHero } from '@/features/placement/ScoreHero';
import { haptic } from '@/lib/haptics';
import { useProgress } from '@/state/progress';
import { card, colors } from '@/theme';

/** The latest placement score: points by topic, what to study next, and sharing. Right after a test, `xp` and `coins` say what it earned. */
export default function PlacementReport() {
  const { xp, coins } = useLocalSearchParams<{ xp?: string; coins?: string }>();
  const { state, today, setStage } = useProgress();
  const results = placementResults(state.mockResults);
  const fresh = xp !== undefined;
  const still = useReducedMotion();
  const score = results.length ? scoreOf(results[0]) : 0;
  const shown = useCountUp(score, fresh && !still);

  if (!results.length) return <Redirect href="/" />;

  const result = results[0];
  const first = results.length > 1 ? scoreOf(results[results.length - 1]) : null;
  const weeks = weeksLeft(state.placementMonth, today);
  const says = verdict(score, first);
  const wrong = wrongAnswers(result).length;

  const study = (row: PlanRow) => {
    haptic.tap();
    if (!row.stopId) return router.push('/mock');
    // Aptitude is a list of practice sets, not a track.
    if (row.lessonId) return router.push({ pathname: '/lesson/[id]', params: { id: row.lessonId } });
    // Stops made of free links open on the career path; the others open their track on Home.
    if (!row.stageId) return router.push({ pathname: '/path/[id]', params: { id: 'sde' } });
    setStage(row.stageId);
    if (router.canDismiss()) router.dismissAll();
    router.navigate('/');
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.bg }}>
      <ScreenHeader title="Your report" close />
      <ScrollView contentContainerStyle={styles.content}>
        <ScoreHero score={score} shown={shown} first={first} weeks={weeks} walk={fresh && !still} />

        <View style={{ gap: 4, paddingHorizontal: 2 }}>
          <T variant="title" accessibilityRole="header">
            {says.title}
          </T>
          <T color={colors.ink2}>{says.sub}</T>
          {fresh && Number(coins) > 0 ? (
            <T variant="label" color={colors.saffronInk}>
              You earned {xp} XP and {coins} {coins === '1' ? 'coin' : 'coins'}.
            </T>
          ) : null}
        </View>

        <View style={[card, styles.card, { gap: 14 }]}>
          <T variant="heading" accessibilityRole="header" style={{ fontSize: 17 }}>
            Points by topic
          </T>
          {partScores(result).map((p) => (
            <View key={p.id} style={{ gap: 6 }}>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                <T variant="label" style={{ fontSize: 15 }}>
                  {p.label}
                </T>
                <T variant="label" style={{ fontSize: 15 }}>
                  {p.got} of {p.max}
                </T>
              </View>
              <Bar value={p.max ? p.got / p.max : 0} color={p.got / p.max >= 0.6 ? colors.primary : colors.saffron} height={12} />
            </View>
          ))}
        </View>

        <View style={[card, styles.card, { paddingBottom: 6 }]}>
          <T variant="heading" accessibilityRole="header" style={{ fontSize: 17 }}>
            What to study next
          </T>
          <T variant="bodySm" color={colors.ink2} style={{ fontSize: 14, marginTop: 4, marginBottom: 10 }}>
            Topics with the most points to gain come first.
          </T>
          {studyPlan(result, weeks, state).map((row) => (
            <Pressable
              key={row.title}
              accessibilityRole="button"
              accessibilityLabel={`${row.when}: ${row.title}. ${row.note}${row.gain ? `. Up to ${row.gain} more points` : ''}`}
              onPress={() => study(row)}
              style={({ pressed }) => [styles.row, pressed && { opacity: 0.7 }]}>
              <View style={{ flex: 1, gap: 2 }}>
                <T variant="labelSm" color={colors.primary} style={{ fontSize: 13 }}>
                  {row.when}
                </T>
                <T variant="heading" style={{ fontSize: 15 }}>
                  {row.title}
                </T>
                <T variant="caption" color={colors.ink2} style={{ fontSize: 13, lineHeight: 18 }}>
                  {row.note}
                </T>
              </View>
              {row.gain ? (
                <View style={styles.gain}>
                  <T variant="labelSm" color={colors.saffronInk} style={{ fontSize: 13 }}>
                    Up to +{row.gain}
                  </T>
                </View>
              ) : null}
              <Icon name="chevronRight" size={18} color={colors.ink3} />
            </Pressable>
          ))}
        </View>

        {wrong ? <Button variant="outline" height={52} label={wrong === 1 ? 'See the one I got wrong' : `See the ${wrong} I got wrong`} onPress={() => router.push('/placement/review')} /> : null}

        <T variant="bodySm" color={colors.ink2} style={{ paddingHorizontal: 2 }}>
          This score covers coding, computer science, aptitude and reasoning. English and interviews are not in it.
        </T>
      </ScrollView>
      <ActionBar>
        <View style={{ flexDirection: 'row', gap: 10 }}>
          <Button variant="outline" label="Retake" onPress={() => router.replace({ pathname: '/mock/[kind]', params: { kind: 'placement' } })} style={{ flex: 1 }} />
          <Button variant="saffron" label="Share my score" onPress={() => router.push('/placement/share')} style={{ flex: 1.5 }} />
        </View>
      </ActionBar>
    </SafeAreaView>
  );
}

/** Counts up to `score` in steps of 5 while the logo walks up the hill. */
function useCountUp(score: number, on: boolean) {
  const [shown, setShown] = useState(on ? 0 : score);
  useEffect(() => {
    if (!on || score === 0) return;
    const id = setInterval(
      () =>
        setShown((n) => {
          const next = Math.min(score, n + 5);
          if (next === score) clearInterval(id);
          return next;
        }),
      (WALK_MS * 0.7) / (score / 5),
    );
    return () => clearInterval(id);
  }, [on, score]);
  return on ? shown : score;
}

const styles = StyleSheet.create({
  content: { padding: 16, paddingTop: 4, paddingBottom: 24, gap: 14 },
  card: { padding: 18 },
  row: { minHeight: 76, paddingVertical: 10, borderTopWidth: 1, borderTopColor: colors.line, flexDirection: 'row', alignItems: 'center', gap: 10 },
  gain: { paddingHorizontal: 10, minHeight: 30, borderRadius: 10, justifyContent: 'center', backgroundColor: colors.saffronSoft },
});
