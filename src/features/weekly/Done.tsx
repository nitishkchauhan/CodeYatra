import { router } from 'expo-router';
import { ScrollView, StyleSheet, View } from 'react-native';
import Animated from 'react-native-reanimated';

import { AlertSwitch } from './AlertSwitch';
import { Road } from './Stone';
import { Button } from '@/components/ui/Button';
import { ScreenHeader } from '@/components/ui/ScreenHeader';
import { T } from '@/components/ui/Text';
import { compareText, minutesText, WEEKLY } from '@/content/weekly';
import { ActionBar } from '@/features/lesson/Shell';
import { hero, SOFT } from '@/features/placement/ScoreHero';
import { popIn } from '@/lib/motion';
import { useAccount } from '@/state/account';
import { mockReward } from '@/state/model';
import { useProgress } from '@/state/progress';
import { card, colors } from '@/theme';

/** After the challenge, until the ranking opens at 9 PM: the stone, and how it compares with the last one. */
export function Done({ day }: { day: string }) {
  const { state } = useProgress();
  const { session, enabled } = useAccount();
  const result = state.weekly[day];
  const { xp, coins } = mockReward(result.score);
  return (
    <>
      <ScreenHeader title="Sunday challenge" close />
      <ScrollView style={{ flex: 1 }} contentContainerStyle={{ padding: 20, paddingTop: 4, gap: 14 }}>
        <Animated.View entering={popIn()} style={hero.card}>
          <View style={styles.head}>
            <T variant="display" color="#FFFFFF" accessibilityRole="header" style={{ textAlign: 'center' }}>
              You earned your Sunday stone
            </T>
            <T color={SOFT} style={{ textAlign: 'center' }}>
              {result.score} of {WEEKLY.count} right in {minutesText(result.seconds)}
              {xp ? `  ·  +${xp} XP, +${coins} ${coins === 1 ? 'coin' : 'coins'}` : ''}
            </T>
          </View>
          <Road height={200} stones={[{ day, result, x: 119, scale: 1.75 }]} logoX={280} label={`Your stone for this Sunday: ${result.score} of ${WEEKLY.count}`} />
        </Animated.View>

        <T variant="heading" style={{ fontSize: 17, lineHeight: 24 }}>
          {compareText(day, state.weekly)}
        </T>
        {session || !enabled ? (
          <>
            <T color={colors.ink2}>
              {result.sent || !enabled
                ? 'The ranking and the right answers open at 9 PM tonight, when everyone has finished.'
                : 'Your result goes to the ranking when you are online. Open the app with internet before 9 PM.'}
            </T>
            <AlertSwitch alert="ranking" day={day} />
          </>
        ) : (
          <View style={[card, { padding: 16, gap: 8 }]}>
            <T variant="heading">Join the ranking?</T>
            <T color={colors.ink2}>Sign in before 9 PM. Without an account you still keep your stone and see the answers.</T>
            <Button label="Sign in" height={48} onPress={() => router.push('/account')} style={{ marginTop: 4 }} />
          </View>
        )}
      </ScrollView>
      <ActionBar>
        <Button variant="outline" label="Back to home" onPress={() => router.dismissTo('/')} />
      </ActionBar>
    </>
  );
}

const styles = StyleSheet.create({
  head: { paddingTop: 22, paddingHorizontal: 20, gap: 6 },
});
