import { router } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';

import { Button } from './ui/Button';
import { Icon } from './ui/Icon';
import { T } from './ui/Text';
import { minutesText, WEEKLY, WEEKLY_MS, weeklyDays, weeklyPhase, type Phase } from '@/content/weekly';
import { hero, SOFT } from '@/features/placement/ScoreHero';
import { AlertSwitch } from '@/features/weekly/AlertSwitch';
import { PlainStone, Road } from '@/features/weekly/Stone';
import { useNow } from '@/lib/useNow';
import { useProgress } from '@/state/progress';
import { card, colors } from '@/theme';

const inDays = (days: number) => (days === 0 ? 'Today, 7 AM' : days === 1 ? 'Tomorrow' : `In ${days} days`);

/** Home: the Sunday challenge with its road of stones. What it offers depends on the day. */
export function SundayCard() {
  const { state } = useProgress();
  const { weekly, weeklyRun: run } = state;
  const now = useNow(run ? 1000 : 30_000);
  const phase = weeklyPhase(now, weekly, run);
  const days = weeklyDays(weekly);
  const score = weekly[phase.day]?.score;

  const pill: Record<Phase['is'], string> = {
    week: phase.is === 'week' ? inDays(phase.days) : '',
    open: 'Until 9 PM',
    wait: 'Ranking at 9 PM',
    after: 'Ranking is open',
  };
  const sub: Record<Phase['is'], string> = {
    week: `${WEEKLY.count} questions, the same for every student. See where you stand.`,
    open: `Today’s ${WEEKLY.count} questions are ready. It takes ${WEEKLY.minutes} minutes.`,
    wait: `You got ${score} of ${WEEKLY.count}. Come back at 9 PM for the ranking.`,
    after: `You got ${score} of ${WEEKLY.count}. See how everyone did.`,
  };
  const left = run ? Math.ceil((run.startedAt + WEEKLY_MS - now) / 1000) : 0;
  const next = phase.is === 'week' || phase.is === 'open' ? { day: phase.day, now: phase.is === 'open' } : undefined;
  // Oldest on the left. The dashed stone takes the fourth place while there is one to earn.
  const shown = days.slice(0, next ? 3 : 4).reverse();

  return (
    <View style={{ gap: 10 }}>
      <View style={hero.card}>
        <View style={{ paddingTop: 18, paddingHorizontal: 20, gap: 8 }}>
          <View style={styles.head}>
            <T variant="title" color="#FFFFFF" accessibilityRole="header" style={{ flexShrink: 1 }}>
              Sunday challenge
            </T>
            <View style={[styles.pill, phase.is === 'open' && { backgroundColor: colors.saffron }]}>
              <T variant="label" color={phase.is === 'open' ? colors.ink : '#FFFFFF'} style={{ fontSize: 13 }}>
                {pill[phase.is]}
              </T>
            </View>
          </View>
          <T color={SOFT}>{sub[phase.is]}</T>
        </View>
        <Road
          height={176}
          stones={shown.map((day, i) => ({ day, result: weekly[day], x: 10 + i * 70 }))}
          next={next}
          logoX={next ? 244 : shown.length > 3 ? 320 : 30 + shown.length * 70}
          label={`A road with ${days.length === 1 ? 'one stone' : `${days.length} stones`}, one for each Sunday you took part.`}
        />
      </View>

      {phase.is === 'week' ? (
        <AlertSwitch alert="start" day={phase.day} />
      ) : (
        <Button
          variant="saffron"
          height={52}
          label={phase.is === 'after' ? 'See the ranking' : phase.is === 'wait' ? 'See my result' : run && left > 0 ? `Go back, ${minutesText(left)} left` : 'Start the challenge'}
          onPress={() => router.push(run && left > 0 ? '/weekly/take' : '/weekly')}
        />
      )}
      {days.length ? (
        <Pressable accessibilityRole="button" accessibilityLabel={`My Sunday stones, ${days.length} collected`} onPress={() => router.push('/weekly/stones')} style={({ pressed }) => [card, styles.stones, pressed && { transform: [{ scale: 0.98 }] }]}>
          <PlainStone width={30} />
          <View style={{ flex: 1 }}>
            <T variant="label" style={{ fontSize: 15 }}>
              My Sunday stones
            </T>
            <T variant="caption" color={colors.ink2} style={{ fontSize: 13 }}>
              {days.length} collected
            </T>
          </View>
          <Icon name="chevronRight" size={18} color={colors.ink3} />
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  head: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  pill: { minHeight: 32, justifyContent: 'center', paddingHorizontal: 10, borderRadius: 10, backgroundColor: '#3D36A0' },
  stones: { minHeight: 62, flexDirection: 'row', alignItems: 'center', gap: 14, paddingHorizontal: 16, paddingVertical: 10 },
});
