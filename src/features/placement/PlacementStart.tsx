import { useRef, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import Animated from 'react-native-reanimated';

import { hero, SOFT } from './ScoreHero';
import { Button } from '@/components/ui/Button';
import { Glyph } from '@/components/ui/Icon';
import { T } from '@/components/ui/Text';
import { LANGS, type Lang } from '@/content/paths';
import { LANG_NAME } from '@/content/paths/recommend';
import { monthChoices, monthText, needsMonth, partLabel, PARTS, PLACEMENT, UNSURE, weeksLeft, weeksText } from '@/content/placement';
import { ActionBar } from '@/features/lesson/Shell';
import { haptic } from '@/lib/haptics';
import { popIn, stepIn } from '@/lib/motion';
import { track } from '@/lib/telemetry';
import { useProgress } from '@/state/progress';
import { card, colors } from '@/theme';

/** Before the placement test: the month placements start (asked once), then what the test is. */
export function PlacementStart({ lang, onLang, onStart }: { lang: Lang; onLang: (lang: Lang) => void; onStart: () => void }) {
  const { state, today, setPlacementMonth } = useProgress();
  const [asking, setAsking] = useState(() => needsMonth(state.placementMonth, today));

  if (asking) {
    return (
      <MonthStep
        saved={state.placementMonth}
        today={today}
        onDone={(month) => {
          setPlacementMonth(month);
          track('placement_month', { weeks: weeksLeft(month, today) ?? -1 });
          setAsking(false);
        }}
      />
    );
  }

  return (
    <>
      <ScrollView style={{ flex: 1 }} contentContainerStyle={styles.content}>
        <Animated.View entering={stepIn()} style={{ gap: 18 }}>
          <View style={{ gap: 6 }}>
            <T variant="display" accessibilityRole="header">
              {PLACEMENT.count} questions, {PLACEMENT.minutes} minutes
            </T>
            <T color={colors.ink2}>Each right answer gives {PLACEMENT.points} points. A wrong answer costs nothing.</T>
          </View>

          {/* The language comes from the learning plan. Without one, it is chosen here. */}
          {state.about?.lang ? null : (
            <View style={{ gap: 8 }}>
              <T variant="label">Your coding language</T>
              <View style={{ flexDirection: 'row', gap: 8 }} accessibilityRole="radiogroup">
                {LANGS.map((l) => (
                  <Pressable
                    key={l}
                    accessibilityRole="radio"
                    accessibilityState={{ checked: lang === l }}
                    accessibilityLabel={LANG_NAME[l]}
                    onPress={() => {
                      haptic.tap();
                      onLang(l);
                    }}
                    style={[styles.lang, lang === l && styles.on]}>
                    <T variant="label" color={lang === l ? '#FFFFFF' : colors.ink}>
                      {LANG_NAME[l]}
                    </T>
                  </Pressable>
                ))}
              </View>
            </View>
          )}

          <View style={[card, { padding: 18, gap: 10 }]}>
            <View style={{ flexDirection: 'row', gap: 4 }} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
              {PARTS.map((p) => (
                <View key={p.id} style={{ flex: p.count, height: 20, borderRadius: 6, backgroundColor: p.color }} />
              ))}
            </View>
            {PARTS.map((p) => (
              <View key={p.id} style={styles.part}>
                <View style={{ width: 14, height: 14, borderRadius: 5, backgroundColor: p.color }} />
                <T variant="label" style={{ flex: 1, fontSize: 15 }}>
                  {partLabel(p.id, lang)}
                </T>
                <T color={colors.ink2}>{p.count * PLACEMENT.points} points</T>
              </View>
            ))}
          </View>

          <View style={{ gap: 10 }}>
            <T>No hints during the test. You see every answer after it.</T>
            <T>The test ends by itself when the time is over.</T>
          </View>

          <View style={[card, styles.month]}>
            <View style={{ flex: 1 }}>
              <T variant="caption">Placements start</T>
              <T variant="label">{monthText(state.placementMonth)}</T>
            </View>
            <Pressable accessibilityRole="button" accessibilityLabel="Change the month" onPress={() => setAsking(true)} style={styles.change}>
              <T variant="label" color={colors.primary}>
                Change
              </T>
            </Pressable>
          </View>
        </Animated.View>
      </ScrollView>
      <ActionBar>
        <Button variant="saffron" label="Start the test" icon={(c) => <Glyph name="play" size={18} color={c} />} onPress={onStart} />
      </ActionBar>
    </>
  );
}

function MonthStep({ saved, today, onDone }: { saved: string | null; today: string; onDone: (month: string) => void }) {
  const [pick, setPick] = useState<string | null>(needsMonth(saved, today) || saved === UNSURE ? null : saved);
  const weeks = weeksLeft(pick, today);
  const page = useRef<ScrollView>(null);
  return (
    <>
      <ScrollView ref={page} style={{ flex: 1 }} contentContainerStyle={styles.content}>
        <Animated.View entering={stepIn()} style={{ gap: 18 }}>
          <View style={{ gap: 6 }}>
            <T variant="display" accessibilityRole="header">
              When do your placements start?
            </T>
            <T color={colors.ink2}>A rough month is fine. You can change it any time.</T>
          </View>
          <View style={styles.grid} accessibilityRole="radiogroup">
            {monthChoices(today).map((m) => {
              const on = pick === m.key;
              return (
                <Pressable
                  key={m.key}
                  accessibilityRole="radio"
                  accessibilityState={{ checked: on }}
                  accessibilityLabel={`${m.name} ${m.year}`}
                  onPress={() => {
                    haptic.tap();
                    setPick(m.key);
                  }}
                  style={[styles.cell, on && styles.on]}>
                  <T variant="heading" color={on ? '#FFFFFF' : colors.ink} style={{ fontSize: 17 }}>
                    {m.short}
                  </T>
                  <T variant="caption" color={on ? '#E4E1FF' : colors.ink2} style={{ fontSize: 13 }}>
                    {m.year}
                  </T>
                </Pressable>
              );
            })}
          </View>
          {weeks !== null ? (
            // On a small phone the card starts below the buttons, so the page moves up to show it.
            <Animated.View entering={popIn()} onLayout={() => page.current?.scrollToEnd({ animated: true })} style={[hero.card, { padding: 18, gap: 4 }]} accessibilityLiveRegion="polite">
              <T variant="display" color="#FFFFFF" style={{ fontSize: 28, lineHeight: 34 }}>
                {weeksText(weeks)}
              </T>
              <T color={SOFT}>{weeks >= 3 ? 'We will split your weak topics across these weeks.' : 'We will show what helps your score most.'}</T>
            </Animated.View>
          ) : null}
        </Animated.View>
      </ScrollView>
      <ActionBar>
        <Button variant="saffron" label="Continue" disabled={!pick} onPress={() => pick && onDone(pick)} />
        <Button variant="ghost" height={46} label="I don’t know yet" onPress={() => onDone(UNSURE)} />
      </ActionBar>
    </>
  );
}

const styles = StyleSheet.create({
  content: { padding: 20, paddingTop: 4, paddingBottom: 24 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  cell: { flexBasis: '30%', flexGrow: 1, minHeight: 66, borderRadius: 16, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.line, alignItems: 'center', justifyContent: 'center' },
  lang: { flex: 1, minHeight: 48, borderRadius: 14, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.line, alignItems: 'center', justifyContent: 'center' },
  on: { backgroundColor: colors.primary, borderColor: colors.primary },
  part: { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 36 },
  month: { flexDirection: 'row', alignItems: 'center', paddingLeft: 18, paddingVertical: 8 },
  change: { minHeight: 48, minWidth: 48, paddingHorizontal: 18, justifyContent: 'center' },
});
