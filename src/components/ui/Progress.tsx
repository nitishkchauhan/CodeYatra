import { useEffect, useState } from 'react';
import { View } from 'react-native';
import Animated, { useAnimatedProps, useAnimatedStyle, useSharedValue, withTiming, ZoomIn } from 'react-native-reanimated';
import Svg, { Circle } from 'react-native-svg';

import { colors } from '@/theme';

const AnimatedCircle = Animated.createAnimatedComponent(Circle);

/** Circular progress (0..1) that animates when the value changes. */
export function Ring({ value, size = 46, stroke = 5, color = colors.primary, track = colors.primarySoft }: {
  value: number;
  size?: number;
  stroke?: number;
  color?: string;
  track?: string;
}) {
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const progress = useSharedValue(0);
  useEffect(() => {
    progress.set(withTiming(Math.max(0, Math.min(1, value)), { duration: 800 }));
  }, [value, progress]);
  const animatedProps = useAnimatedProps(() => ({ strokeDashoffset: c * (1 - progress.value) }));
  return (
    <Svg width={size} height={size}>
      <Circle cx={size / 2} cy={size / 2} r={r} stroke={track} strokeWidth={stroke} fill="none" />
      <AnimatedCircle
        cx={size / 2}
        cy={size / 2}
        r={r}
        stroke={color}
        strokeWidth={stroke}
        strokeLinecap="round"
        fill="none"
        strokeDasharray={`${c} ${c}`}
        animatedProps={animatedProps}
        transform={`rotate(-90 ${size / 2} ${size / 2})`}
      />
    </Svg>
  );
}

/** Horizontal bar (0..1) that grows when the value changes. */
export function Bar({ value, color, track = colors.lineSoft, height = 8 }: {
  value: number;
  color: string;
  track?: string;
  height?: number;
}) {
  const [width, setWidth] = useState(0);
  const w = useSharedValue(0);
  useEffect(() => {
    w.set(withTiming(Math.max(0, Math.min(1, value)), { duration: 700 }));
  }, [value, w]);
  // Slides a full-width fill into view: changing its width would lay the screen out again on every frame.
  const style = useAnimatedStyle(() => ({ opacity: width ? 1 : 0, transform: [{ translateX: (w.value - 1) * width }] }));
  return (
    <View onLayout={(e) => setWidth(e.nativeEvent.layout.width)} style={{ height, borderRadius: height / 2, backgroundColor: track, overflow: 'hidden' }}>
      <Animated.View style={[{ width: '100%', height: '100%', borderRadius: height / 2, backgroundColor: color }, style]} />
    </View>
  );
}

/** Segmented step progress, e.g. a lesson's steps. */
export function Segments({ count, done, current, color = colors.primary, gap = 4, height = 7 }: {
  count: number;
  done: number;
  current?: number;
  color?: string;
  gap?: number;
  height?: number;
}) {
  return (
    <View style={{ flex: 1, flexDirection: 'row', gap }}>
      {Array.from({ length: count }, (_, i) => (
        <View
          key={i}
          style={{
            flex: 1,
            height,
            borderRadius: height / 2,
            backgroundColor: i < done ? color : i === current ? colors.primaryMuted : colors.line,
          }}
        />
      ))}
    </View>
  );
}

/**
 * Lesson progress as footprints (the logo's motif): saffron for finished steps, a bigger indigo
 * footprint for the step you are on, faint ones ahead. They zig-zag slightly, like real steps.
 */
export function FootSteps({ count, done }: { count: number; done: number }) {
  return (
    <View style={{ flex: 1, flexDirection: 'row', alignItems: 'center', height: 18 }}>
      {Array.from({ length: count }, (_, i) => {
        const state = i < done ? 'done' : i === done ? 'current' : 'ahead';
        const d = state === 'current' ? 13 : state === 'done' ? 10 : 8;
        return (
          // The zig-zag sits outside the dot: ZoomIn takes over the dot's own transform, so it would jump at the end.
          <View key={i} style={{ flex: 1, alignItems: 'center', transform: [{ translateY: i % 2 ? 2.5 : -2.5 }] }}>
            <Animated.View
              key={`${i}-${state}`}
              entering={state === 'ahead' ? undefined : ZoomIn.duration(220)}
              style={{
                width: d,
                height: d,
                borderRadius: d / 2,
                backgroundColor: state === 'done' ? '#FF9F1C' : state === 'current' ? colors.primary : 'rgba(75,63,216,0.18)',
                boxShadow: state === 'current' ? '0 0 0 3px rgba(75,63,216,0.18)' : undefined,
              }}
            />
          </View>
        );
      })}
    </View>
  );
}
