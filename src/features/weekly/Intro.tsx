import { router } from 'expo-router';
import { ScrollView, StyleSheet, View } from 'react-native';
import Animated from 'react-native-reanimated';

import { AlertSwitch } from './AlertSwitch';
import { Button } from '@/components/ui/Button';
import { Glyph } from '@/components/ui/Icon';
import { ScreenHeader } from '@/components/ui/ScreenHeader';
import { T } from '@/components/ui/Text';
import { PARTS, partLabel } from '@/content/placement';
import { longDay, WEEKLY } from '@/content/weekly';
import { weeklyPaper, weeklyParts } from '@/content/weeklyPaper';
import { ActionBar } from '@/features/lesson/Shell';
import { stepIn } from '@/lib/motion';
import { track } from '@/lib/telemetry';
import { useProgress } from '@/state/progress';
import { card, colors } from '@/theme';

const partColor = (label: string) => PARTS.find((p) => partLabel(p.id, 'python') === label)?.color ?? colors.primary;

/** What the challenge is, before the one try. When it isn't Sunday, it says when the next one opens. */
export function Intro({ day, open }: { day: string; open: boolean }) {
  const { startWeekly } = useProgress();
  return (
    <>
      <ScreenHeader title="Sunday challenge" />
      <ScrollView style={{ flex: 1 }} contentContainerStyle={styles.content}>
        <Animated.View entering={stepIn()} style={{ gap: 16 }}>
          <View style={{ gap: 6 }}>
            <T variant="display" accessibilityRole="header">
              {WEEKLY.count} questions, {WEEKLY.minutes} minutes
            </T>
            <T color={colors.ink2}>
              {open ? 'Every student gets the same questions today. Can you beat your last score?' : `The next one is on ${longDay(day)}. Every student gets the same questions.`}
            </T>
          </View>

          <View style={[card, { padding: 18, gap: 12 }]}>
            <T variant="heading">Your Sunday</T>
            <View accessible accessibilityLabel="Take the challenge any time from 7 AM to 9 PM. The ranking opens at 9 PM." style={{ flexDirection: 'row', gap: 4 }}>
              <View style={{ flex: 2.2, gap: 4 }}>
                <View style={[styles.time, { backgroundColor: colors.saffron, borderTopLeftRadius: 12, borderBottomLeftRadius: 12 }]}>
                  <T variant="label">Take it any time</T>
                </View>
                <T color={colors.ink2}>7 AM</T>
              </View>
              <View style={{ flex: 1, gap: 4 }}>
                <View style={[styles.time, { backgroundColor: colors.hero, borderTopRightRadius: 12, borderBottomRightRadius: 12 }]}>
                  <T variant="label" color="#FFFFFF">
                    Ranking
                  </T>
                </View>
                <T color={colors.ink2}>9 PM</T>
              </View>
            </View>
          </View>

          <View style={[card, { paddingHorizontal: 18, paddingVertical: 6 }]}>
            {weeklyParts(weeklyPaper(day)).map((p) => (
              <View key={p.label} style={styles.part}>
                <View style={{ width: 14, height: 14, borderRadius: 5, backgroundColor: partColor(p.label) }} />
                <T variant="label" style={{ flex: 1, fontSize: 15 }}>
                  {p.label}
                </T>
                <T color={colors.ink2}>{p.count} questions</T>
              </View>
            ))}
          </View>

          <View style={{ gap: 10 }}>
            <T>You get one try, and the clock does not stop. Start when you are ready.</T>
            <T>Same score? The faster student is ahead.</T>
            <T>Whatever language you learn, it is fair for everyone: no question needs one language.</T>
          </View>
        </Animated.View>
      </ScrollView>
      <ActionBar>
        {open ? (
          <Button
            variant="saffron"
            label="Start now"
            icon={(c) => <Glyph name="play" size={18} color={c} />}
            onPress={() => {
              startWeekly(day);
              track('weekly_start');
              router.replace('/weekly/take');
            }}
          />
        ) : (
          <AlertSwitch alert="start" day={day} />
        )}
      </ActionBar>
    </>
  );
}

const styles = StyleSheet.create({
  content: { padding: 20, paddingTop: 4, paddingBottom: 24 },
  time: { minHeight: 46, borderRadius: 4, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 4 },
  part: { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 46 },
});
