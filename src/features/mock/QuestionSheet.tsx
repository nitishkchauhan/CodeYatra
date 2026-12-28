import { Modal, Pressable, StyleSheet, View } from 'react-native';
import Animated, { FadeIn } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Button } from '@/components/ui/Button';
import { T } from '@/components/ui/Text';
import { haptic } from '@/lib/haptics';
import { sheetIn } from '@/lib/motion';
import { colors, glass } from '@/theme';

/** Every question of a timed test at once: jump to one, or submit. */
export function QuestionSheet({
  visible,
  answers,
  submitLabel,
  onPick,
  onSubmit,
  onClose,
}: {
  visible: boolean;
  answers: (number | null)[];
  submitLabel: string;
  onPick: (index: number) => void;
  onSubmit: () => void;
  onClose: () => void;
}) {
  const insets = useSafeAreaInsets();
  const blank = answers.filter((a) => a === null).length;
  return (
    <Modal visible={visible} transparent animationType="none" onRequestClose={onClose} statusBarTranslucent>
      <Animated.View entering={FadeIn.duration(180)} style={styles.backdrop}>
        <Pressable accessibilityRole="button" accessibilityLabel="Close" style={StyleSheet.absoluteFill} onPress={onClose} />
      </Animated.View>
      <Animated.View entering={sheetIn()} style={[styles.sheet, { paddingBottom: 16 + insets.bottom }]} accessibilityViewIsModal>
        <View style={{ gap: 4 }}>
          <T variant="title" accessibilityRole="header">
            {blank ? `${blank} ${blank === 1 ? 'question' : 'questions'} not answered` : `All ${answers.length} answered`}
          </T>
          <T color={colors.ink2}>Tap a number to go to that question.</T>
        </View>
        <View style={styles.grid}>
          {answers.map((a, i) => (
            <Pressable
              key={i}
              accessibilityRole="button"
              accessibilityLabel={`Question ${i + 1}, ${a === null ? 'not answered' : 'answered'}`}
              onPress={() => {
                haptic.tap();
                onPick(i);
              }}
              style={[styles.cell, a !== null && styles.done]}>
              <T variant="label" color={a === null ? colors.ink : '#FFFFFF'}>
                {i + 1}
              </T>
            </Pressable>
          ))}
        </View>
        <Button variant="saffron" label={submitLabel} onPress={onSubmit} />
        <Button variant="ghost" height={46} label="Keep going" onPress={onClose} />
      </Animated.View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: { ...StyleSheet.absoluteFill, backgroundColor: 'rgba(22,20,43,0.45)' },
  sheet: { position: 'absolute', left: 0, right: 0, bottom: 0, backgroundColor: glass.bg, borderTopLeftRadius: 28, borderTopRightRadius: 28, paddingTop: 22, paddingHorizontal: 20, gap: 14 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  cell: { flexBasis: '17%', flexGrow: 1, height: 48, borderRadius: 14, backgroundColor: colors.surface, alignItems: 'center', justifyContent: 'center' },
  done: { backgroundColor: colors.primary },
});
