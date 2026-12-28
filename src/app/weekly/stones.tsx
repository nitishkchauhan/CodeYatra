import { router } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Button } from '@/components/ui/Button';
import { ScreenHeader } from '@/components/ui/ScreenHeader';
import { T } from '@/components/ui/Text';
import { isOpen, WEEKLY, weeklyDays } from '@/content/weekly';
import { ActionBar } from '@/features/lesson/Shell';
import { hero, SOFT } from '@/features/placement/ScoreHero';
import { PlainStone, Stone, stoneLabel } from '@/features/weekly/Stone';
import { useNow } from '@/lib/useNow';
import { useProgress } from '@/state/progress';
import { card, colors } from '@/theme';

const LEGEND = [
  { cap: colors.saffron, title: 'Orange top', note: 'You took part' },
  { cap: colors.tealLight, title: 'Green top', note: `${WEEKLY.good} or more right` },
  { cap: colors.saffron, top: '2nd', title: 'Your place', note: `1st, 2nd or 3rd, when ${WEEKLY.minRanked} or more students took part` },
];

/** Every Sunday stone, oldest first. A stone opens the answers of that Sunday. */
export default function Stones() {
  const { state } = useProgress();
  const now = useNow(60_000);
  const days = weeklyDays(state.weekly).reverse();
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.bg }}>
      <ScreenHeader title="My Sunday stones" />
      <ScrollView contentContainerStyle={{ padding: 20, paddingTop: 4, gap: 16 }}>
        <T color={colors.ink2}>One stone for every Sunday you take part. If you miss one, you keep all your stones.</T>
        <View style={[hero.card, styles.stones]}>
          {days.length ? (
            days.map((day) => (
              <Pressable
                key={day}
                accessibilityRole="button"
                accessibilityLabel={`${stoneLabel(day, state.weekly[day])}, see the answers`}
                disabled={!isOpen(day, now)}
                onPress={() => router.push({ pathname: '/weekly/answers', params: { day } })}
                style={({ pressed }) => pressed && { transform: [{ scale: 0.95 }] }}>
                <Stone day={day} result={state.weekly[day]} width={66} />
              </Pressable>
            ))
          ) : (
            <T color={SOFT}>Your first stone will stand here.</T>
          )}
        </View>
        {days.length ? <T variant="caption" style={{ fontSize: 13, marginTop: -8 }}>Tap a stone to see its questions and answers.</T> : null}
        <View style={[card, { padding: 16, gap: 14 }]}>
          {LEGEND.map((l) => (
            <View key={l.title} style={{ flexDirection: 'row', alignItems: 'center', gap: 14 }}>
              <PlainStone cap={l.cap} top={l.top} />
              <View style={{ flex: 1 }}>
                <T variant="label" style={{ fontSize: 15 }}>
                  {l.title}
                </T>
                <T color={colors.ink2}>{l.note}</T>
              </View>
            </View>
          ))}
        </View>
      </ScrollView>
      <ActionBar>
        <Button variant="outline" label="Practise last Sunday’s questions" onPress={() => router.push({ pathname: '/mock/[kind]', params: { kind: 'sunday' } })} />
        <T variant="caption" style={{ textAlign: 'center', fontSize: 13 }}>
          Practice is not ranked.
        </T>
      </ActionBar>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  stones: { flexDirection: 'row', flexWrap: 'wrap', gap: 12, padding: 18 },
});
