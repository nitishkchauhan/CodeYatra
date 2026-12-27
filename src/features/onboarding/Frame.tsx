import { useEffect, useRef, type ReactNode } from 'react';
import { Pressable, ScrollView, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import Animated, { FadeInRight, useReducedMotion, type CSSStyle } from 'react-native-reanimated';

import { Icon } from '@/components/ui/Icon';
import { T } from '@/components/ui/Text';
import { haptic } from '@/lib/haptics';
import { colors } from '@/theme';

/** One opening screen: a title, content that scrolls on small phones, and buttons that always stay in reach. */
export function Frame({
  title,
  sub,
  kicker,
  showEnd = false,
  children,
  footer,
}: {
  title: string;
  sub?: string;
  kicker?: string;
  /** Scrolls to the end when it turns true: a panel has just covered the lower part on small phones. */
  showEnd?: boolean;
  children: ReactNode;
  footer: ReactNode;
}) {
  const scroller = useRef<ScrollView>(null);
  useEffect(() => {
    if (!showEnd) return;
    // After the panel has taken its space.
    const t = setTimeout(() => scroller.current?.scrollToEnd({ animated: true }), 60);
    return () => clearTimeout(t);
  }, [showEnd]);
  return (
    <Animated.View entering={FadeInRight.duration(260)} style={{ flex: 1 }}>
      <ScrollView ref={scroller} contentContainerStyle={styles.body} keyboardShouldPersistTaps="handled">
        {kicker ? (
          <T variant="label" color={colors.primary} style={{ fontSize: 15 }}>
            {kicker}
          </T>
        ) : null}
        <T variant="display" accessibilityRole="header" style={styles.title}>
          {title}
        </T>
        {sub ? (
          <T variant="body" color={colors.ink2} style={{ marginTop: 4 }}>
            {sub}
          </T>
        ) : null}
        {children}
      </ScrollView>
      <View style={styles.footer}>{footer}</View>
    </Animated.View>
  );
}

/** Back button and a trail with one dot per step; the current one is long. */
export function Trail({ index, count, onBack }: { index: number; count: number; onBack: () => void }) {
  const move = useMove(300);
  return (
    <View style={styles.top}>
      <Pressable accessibilityRole="button" accessibilityLabel="Back" onPress={onBack} style={styles.back}>
        <Icon name="back" size={24} color={colors.ink} strokeWidth={2.4} />
      </Pressable>
      <View style={styles.trail} accessible accessibilityLabel={`Step ${index + 1} of ${count}`}>
        {Array.from({ length: count }, (_, i) => (
          <Animated.View key={i} style={[styles.dot, { width: i === index ? 44 : 12, backgroundColor: i <= index ? colors.saffron : '#CBC6EE' }, move]} />
        ))}
      </View>
    </View>
  );
}

/** Position, size and colour glide to their new value; they jump when the learner prefers less motion. */
export function useMove(duration: number): CSSStyle<ViewStyle> {
  const reduce = useReducedMotion();
  return { transitionProperty: ['width', 'left', 'top', 'transform', 'backgroundColor', 'borderColor'], transitionDuration: reduce ? 0 : duration };
}

/** A rounded choice that fills with the brand colour when picked. */
export function Pill({ label, spoken, on, onPress, style }: { label: string; spoken?: string; on: boolean; onPress: () => void; style?: StyleProp<ViewStyle> }) {
  return (
    <Pressable
      accessibilityRole="radio"
      accessibilityState={{ checked: on }}
      accessibilityLabel={spoken ?? label}
      onPress={() => {
        haptic.tap();
        onPress();
      }}
      style={({ pressed }) => [styles.pill, on && { backgroundColor: colors.primary }, pressed && { transform: [{ scale: 0.97 }] }, style]}>
      <T variant="label" color={on ? '#FFFFFF' : colors.ink} style={{ fontSize: 15 }}>
        {label}
      </T>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  top: { height: 60, flexDirection: 'row', alignItems: 'center', paddingLeft: 8, paddingRight: 24, gap: 6 },
  back: { width: 48, height: 48, alignItems: 'center', justifyContent: 'center' },
  trail: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  dot: { height: 12, borderRadius: 6 },
  body: { flexGrow: 1, padding: 20, paddingTop: 8, paddingBottom: 16 },
  title: { fontSize: 27, lineHeight: 33 },
  footer: { paddingHorizontal: 20, paddingTop: 8, paddingBottom: 16, gap: 6 },
  pill: { flex: 1, minHeight: 48, borderRadius: 14, backgroundColor: colors.surface, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 4 },
});
