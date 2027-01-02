import { Pressable, StyleSheet, View } from 'react-native';
import Animated, { FadeIn } from 'react-native-reanimated';

import { CodeBlock } from '@/components/Code';
import { T } from '@/components/ui/Text';
import type { MockQuestion } from '@/content/mockBank';
import { SampleTables } from './SampleTables';
import { haptic } from '@/lib/haptics';
import { colors, fonts } from '@/theme';

/** One question of a timed test with its four options. `order` says which option is shown first, second… */
export function QuestionView({ kicker, q, order, pick, onPick }: { kicker: string; q: MockQuestion; order: number[]; pick: number | null; onPick: (option: number) => void }) {
  return (
    <Animated.View entering={FadeIn.duration(180)} style={{ gap: 14 }}>
      <T variant="label" color={colors.primary}>
        {kicker}
      </T>
      <T variant="heading" accessibilityRole="header" style={{ fontSize: 19, lineHeight: 26, marginTop: -8 }}>
        {q.prompt}
      </T>
      {q.code && q.lang ? (
        <View style={styles.code}>
          <CodeBlock lines={q.code} lang={q.lang} />
        </View>
      ) : null}
      <SampleTables q={q} />
      <View style={{ gap: 10 }} accessibilityRole="radiogroup">
        {order.map((o, shown) => {
          const on = pick === o;
          return (
            <Pressable
              key={o}
              accessibilityRole="radio"
              accessibilityState={{ checked: on }}
              onPress={() => {
                haptic.tap();
                onPick(o);
              }}
              style={[styles.option, on && styles.optionOn]}>
              <View style={[styles.badge, on && { backgroundColor: colors.primaryShadow }]}>
                <T variant="labelSm" color={on ? '#FFFFFF' : colors.ink}>
                  {'ABCD'[shown]}
                </T>
              </View>
              <T style={{ flex: 1, fontFamily: q.code ? fonts.mono : fonts.bodySemibold, fontSize: 15, color: on ? '#FFFFFF' : colors.ink }}>{q.options[o]}</T>
            </Pressable>
          );
        })}
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  code: { borderRadius: 16, backgroundColor: colors.code.bg, overflow: 'hidden', paddingVertical: 4 },
  option: { minHeight: 56, borderRadius: 14, borderWidth: 1, borderColor: colors.line, backgroundColor: colors.surface, flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 14, paddingVertical: 10 },
  optionOn: { borderColor: colors.primary, backgroundColor: colors.primary },
  badge: { width: 28, height: 28, borderRadius: 8, backgroundColor: colors.lineSoft, alignItems: 'center', justifyContent: 'center' },
});
