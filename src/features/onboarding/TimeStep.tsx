import { useState } from 'react';
import { StyleSheet, View, type GestureResponderEvent } from 'react-native';
import Animated from 'react-native-reanimated';
import Svg, { Path } from 'react-native-svg';

import { Button } from '@/components/ui/Button';
import { T } from '@/components/ui/Text';
import { goalForMinutes, MINUTES, type Minutes } from '@/content/paths/recommend';
import { haptic } from '@/lib/haptics';
import { colors } from '@/theme';

import { fmtTime, TIMES } from './data';
import { Frame, Pill, useMove } from './Frame';

export type Time = { hour: number; minute: number };

export function TimeStep({
  time,
  minutes,
  onTime,
  onMinutes,
  onRemind,
  onNext,
}: {
  time: Time;
  minutes: Minutes;
  onTime: (t: Time) => void;
  onMinutes: (m: Minutes) => void;
  onRemind: () => void;
  onNext: () => void;
}) {
  const move = useMove(550);
  const [width, setWidth] = useState(350);
  const t = TIMES.find((x) => x.hour === time.hour) ?? TIMES[2];
  const at = fmtTime(t.hour, t.minute);
  return (
    <Frame
      title="When will you code?"
      sub="You can change this any time."
      footer={
        <>
          <Button variant="saffron" label={`Remind me at ${at}`} onPress={onRemind} />
          <Button variant="ghost" height={48} label="Continue without a reminder" onPress={onNext} />
        </>
      }>
      <Animated.View
        accessible
        accessibilityLabel={`${t.label}, ${at}, ${minutes} minutes a day`}
        onLayout={(e) => setWidth(e.nativeEvent.layout.width)}
        style={[styles.sky, { backgroundColor: t.sky }, move]}>
        <Animated.View style={[styles.sun, { backgroundColor: t.sun, transform: [{ translateX: t.x * width }, { translateY: t.y }] }, move]} />
        <Svg width={width} height={90} viewBox="0 0 350 96" preserveAspectRatio="none" style={styles.hills}>
          <Path d="M0 40 C60 0 110 20 170 38 S290 60 350 18 V96 H0z" fill={t.hills[0]} />
          <Path d="M0 66 C80 40 150 84 230 64 S320 50 350 62 V96 H0z" fill={t.hills[1]} />
        </Svg>
        <T variant="display" color={t.ink} style={{ fontSize: 32, lineHeight: 38 }}>
          {at}
        </T>
        <T variant="label" color={t.ink} style={{ fontSize: 15 }}>
          {minutes} minutes a day
        </T>
      </Animated.View>
      <View style={styles.times} accessibilityRole="radiogroup">
        {TIMES.map((x) => (
          <Pill key={x.label} label={x.label} spoken={`${x.label}, ${fmtTime(x.hour, x.minute)}`} on={x === t} onPress={() => onTime({ hour: x.hour, minute: x.minute })} />
        ))}
      </View>
      <T variant="heading" style={{ marginTop: 20, fontSize: 17 }}>
        How long each day?
      </T>
      <MinutesSlider value={minutes} onChange={onMinutes} />
      <View style={styles.note} accessibilityLiveRegion="polite">
        <T variant="body">
          That is about {minutes} short lessons a week. Your daily goal will be {goalForMinutes(minutes)} XP.
        </T>
      </View>
    </Frame>
  );
}

const THUMB = 36;

/** Four stops: tap or drag. Screen readers get an adjustable control. */
function MinutesSlider({ value, onChange }: { value: Minutes; onChange: (m: Minutes) => void }) {
  const move = useMove(180);
  const [width, setWidth] = useState(350);
  const index = MINUTES.indexOf(value);
  const span = width - THUMB;
  const set = (i: number) => {
    const next = MINUTES[Math.max(0, Math.min(MINUTES.length - 1, i))];
    if (next === value) return;
    haptic.tap();
    onChange(next);
  };
  const drag = (e: GestureResponderEvent) => set(Math.round(((e.nativeEvent.locationX - THUMB / 2) / span) * (MINUTES.length - 1)));
  return (
    <View>
      <View
        accessible
        accessibilityRole="adjustable"
        accessibilityLabel="Minutes each day"
        accessibilityValue={{ text: `${value} minutes` }}
        accessibilityActions={[{ name: 'increment' }, { name: 'decrement' }]}
        onAccessibilityAction={(e) => set(index + (e.nativeEvent.actionName === 'increment' ? 1 : -1))}
        onLayout={(e) => setWidth(e.nativeEvent.layout.width)}
        onStartShouldSetResponder={() => true}
        onMoveShouldSetResponder={() => true}
        onResponderTerminationRequest={() => false}
        onResponderGrant={drag}
        onResponderMove={drag}
        style={styles.slider}>
        {/* Touches must land on the slider itself, so their position is measured from its left edge. */}
        <View pointerEvents="none" style={styles.track} />
        <Animated.View pointerEvents="none" style={[styles.fill, { width: THUMB / 2 + (span * index) / (MINUTES.length - 1) }, move]} />
        <Animated.View pointerEvents="none" style={[styles.thumb, { transform: [{ translateX: (span * index) / (MINUTES.length - 1) }] }, move]} />
      </View>
      <View style={styles.labels} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
        {MINUTES.map((m) => (
          <T key={m} variant="label" color={m === value ? colors.ink : colors.ink2} style={{ width: 52, textAlign: 'center' }}>
            {m} min
          </T>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  sky: { height: 210, marginTop: 16, padding: 18, borderRadius: 24, overflow: 'hidden' },
  sun: { position: 'absolute', left: 0, top: 0, width: 58, height: 58, borderRadius: 29 },
  hills: { position: 'absolute', left: 0, bottom: 0 },
  times: { flexDirection: 'row', gap: 8, marginTop: 12 },
  slider: { height: 48, justifyContent: 'center', marginTop: 4 },
  track: { height: 12, borderRadius: 6, backgroundColor: '#CBC6EE' },
  fill: { position: 'absolute', left: 0, top: 18, height: 12, borderRadius: 6, backgroundColor: colors.primary },
  thumb: { position: 'absolute', left: 0, top: 6, width: THUMB, height: THUMB, borderRadius: THUMB / 2, borderWidth: 4, borderColor: '#FFFFFF', backgroundColor: colors.primary, boxShadow: '0 3px 10px rgba(45,35,120,0.35)' },
  labels: { flexDirection: 'row', justifyContent: 'space-between', marginHorizontal: -8 },
  note: { marginTop: 14, paddingHorizontal: 16, paddingVertical: 12, borderRadius: 16, backgroundColor: colors.surface },
});
