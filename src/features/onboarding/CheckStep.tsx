import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withSequence, withTiming } from 'react-native-reanimated';

import { CodeBlock, tokenize } from '@/components/Code';
import { Button } from '@/components/ui/Button';
import { T } from '@/components/ui/Text';
import { haptic } from '@/lib/haptics';
import { sheetIn } from '@/lib/motion';
import { colors, fonts } from '@/theme';

import { PUZZLES } from './data';
import { Frame } from './Frame';

const HALVES = [
  { width: 1, text: '1,000', color: colors.primaryMuted },
  { width: 0.5, text: '500 left', color: colors.code.builtin },
  { width: 0.25, text: '250 left', color: colors.code.func },
  { width: 0.125, text: '125 left', color: colors.saffron },
];

/** Three quick puzzles. `onDone` gets the number solved, or null when the learner skips before answering any. */
export function CheckStep({ onDone }: { onDone: (solved: number | null) => void }) {
  const [index, setIndex] = useState(0);
  const [picked, setPicked] = useState<string | null>(null);
  const [solved, setSolved] = useState(0);
  const x = useSharedValue(0);
  const shake = useAnimatedStyle(() => ({ transform: [{ translateX: x.value }] }));

  const p = PUZZLES[index];
  const right = picked === p.right;
  const last = index === PUZZLES.length - 1;

  const pick = (answer: string) => {
    if (picked !== null) return;
    setPicked(answer);
    if (answer === p.right) {
      haptic.success();
      setSolved((n) => n + 1);
    } else {
      haptic.error();
      x.set(withSequence(withTiming(-6, { duration: 60 }), withTiming(6, { duration: 90 }), withTiming(-3, { duration: 70 }), withTiming(0, { duration: 60 })));
    }
  };
  const next = () => {
    if (last) return onDone(solved);
    setPicked(null);
    setIndex(index + 1);
  };

  const mark = (answer: string) => (picked === null ? null : answer === p.right ? 'right' : answer === picked ? 'wrong' : null);
  const spoken = (answer: string) => {
    const m = mark(answer);
    return m === 'right' ? `${answer.trim()}, correct answer` : m === 'wrong' ? `${answer.trim()}, your answer, not right` : answer.trim();
  };

  return (
    <View style={{ flex: 1 }}>
      <Frame
        key={index}
        kicker={`Puzzle ${index + 1} of ${PUZZLES.length}`}
        title={p.title}
        sub={p.sub}
        showEnd={picked !== null}
        footer={picked === null ? <Button variant="outline" label={index === 0 ? 'I am new to coding, skip this' : 'Skip the rest'} onPress={() => onDone(index === 0 ? null : solved)} /> : null}>
        <Animated.View style={shake}>
          <View style={styles.panel}>
            {p.kind === 'output' ? <CodeBlock lines={p.lines} lang="python" /> : null}
            {p.kind === 'line'
              ? p.lines.map((line) => {
                  const m = mark(line);
                  return (
                    <Pressable
                      key={line}
                      accessibilityRole="button"
                      accessibilityLabel={spoken(line)}
                      disabled={picked !== null}
                      onPress={() => pick(line)}
                      style={({ pressed }) => [styles.line, pressed && { backgroundColor: colors.code.line }, m && { backgroundColor: m === 'right' ? '#86EFAC' : '#FBC5C5' }]}>
                      <Text style={styles.code}>
                        {tokenize(line, 'python').map((t, i) => (
                          <Text key={i} style={{ color: m === 'right' ? colors.successInk : m === 'wrong' ? colors.dangerInk : t.color }}>
                            {t.text}
                          </Text>
                        ))}
                      </Text>
                    </Pressable>
                  );
                })
              : null}
            {p.kind === 'halves' ? (
              <View style={{ padding: 12, gap: 10 }} accessible accessibilityLabel="A sorted list of 1,000 names. Each check cuts the list in half.">
                {HALVES.map((h) => (
                  <View key={h.text} style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
                    <View style={{ width: `${h.width * 68}%`, height: 16, borderRadius: 8, backgroundColor: h.color }} />
                    <T variant="body" color={colors.code.text}>
                      {h.text}
                    </T>
                  </View>
                ))}
              </View>
            ) : null}
          </View>
          {p.kind !== 'line' ? (
            <View style={styles.options}>
              {p.options.map((o) => {
                const m = mark(o);
                return (
                  <Pressable
                    key={o}
                    accessibilityRole="button"
                    accessibilityLabel={spoken(o)}
                    disabled={picked !== null}
                    onPress={() => pick(o)}
                    style={({ pressed }) => [styles.option, pressed && { transform: [{ scale: 0.97 }] }, m && { backgroundColor: m === 'right' ? '#86EFAC' : '#FBC5C5' }]}>
                    <Text style={[styles.optionText, m && { color: m === 'right' ? colors.successInk : colors.dangerInk }]}>{o}</Text>
                  </Pressable>
                );
              })}
            </View>
          ) : null}
        </Animated.View>
      </Frame>
      {picked !== null ? (
        <Animated.View key={`answer-${index}`} entering={sheetIn()} accessibilityLiveRegion="polite" style={[styles.feedback, { backgroundColor: right ? '#D6F3E0' : '#FFE9D2' }]}>
          <T variant="title" color={right ? colors.successInk : colors.saffronInk}>
            {right ? 'Correct' : 'Not quite'}
          </T>
          <T variant="body" color={colors.ink} style={{ marginBottom: 12 }}>
            {p.why}
          </T>
          <Button variant="saffron" label={last ? 'Continue' : 'Next puzzle'} onPress={next} />
        </Animated.View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  panel: { marginTop: 16, padding: 8, borderRadius: 22, overflow: 'hidden', backgroundColor: colors.code.bg, boxShadow: '0 14px 32px rgba(45,35,120,0.2)' },
  code: { fontFamily: fonts.monoMedium, fontSize: 15.5 },
  line: { minHeight: 48, justifyContent: 'center', paddingHorizontal: 12, borderRadius: 10 },
  options: { marginTop: 16, flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', rowGap: 10 },
  option: { width: '48.5%', minHeight: 58, borderRadius: 16, backgroundColor: colors.surface, alignItems: 'center', justifyContent: 'center' },
  optionText: { fontFamily: fonts.monoMedium, fontSize: 20, color: colors.ink },
  feedback: { paddingHorizontal: 20, paddingTop: 16, paddingBottom: 16, gap: 4, borderTopLeftRadius: 24, borderTopRightRadius: 24 },
});
