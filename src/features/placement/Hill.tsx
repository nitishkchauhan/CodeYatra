import { useEffect } from 'react';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import Animated, { Easing, useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import Svg, { Circle, Ellipse, Path, Text as SvgText } from 'react-native-svg';

import { LogoMark } from '@/components/Logo';
import { PLACEMENT } from '@/content/placement';
import { colors, fonts } from '@/theme';

const W = 350;
const H = 210;
/** Where a share of the 100 points (0 to 1) sits on the hill. */
const hx = (t: number) => {
  'worklet';
  return 26 + t * 298;
};
const hy = (t: number) => {
  'worklet';
  return 172 - 125 * (t * t * (3 - 2 * t) * 0.6 + t * 0.4);
};

const SLOPE = `M0 178 ${Array.from({ length: 21 }, (_, i) => `L${hx(i / 20).toFixed(1)} ${hy(i / 20).toFixed(1)}`).join(' ')} L${W} 44 V${H} H0z`;
const STEPS = Array.from({ length: 19 }, (_, i) => {
  const t = (i + 1) / 20;
  return { t, x: hx(t), y: hy(t) + (i % 2 ? 16 : 9) };
});
const FX = hx(PLACEMENT.goal / 100);
const FY = hy(PLACEMENT.goal / 100);
const PAWN = 38;

/** The time the logo takes to walk up to a new score. */
export const WALK_MS = 1400;

/**
 * The way up to placements: the logo stands at the score, footprints behind it, a flag at 80.
 * `score` null means no test yet. With `walk`, the logo climbs from the bottom.
 */
export function Hill({ score, first, walk, style }: { score: number | null; first?: number | null; walk?: boolean; style?: StyleProp<ViewStyle> }) {
  const at = (score ?? 0) / 100;
  const t = useSharedValue(walk ? 0 : at);
  useEffect(() => {
    t.set(walk ? withTiming(at, { duration: WALK_MS, easing: Easing.out(Easing.cubic) }) : at);
  }, [at, walk, t]);
  const pawn = useAnimatedStyle(() => ({
    left: `${((hx(t.value) - PAWN / 2) / W) * 100}%`,
    top: `${((hy(t.value) - PAWN) / H) * 100}%`,
  }));
  // Marked only when it is far enough away to read.
  const mark = first !== null && first !== undefined && score !== null && score - first >= 10 ? first / 100 : null;

  return (
    <View
      accessible
      accessibilityRole="image"
      accessibilityLabel={score === null ? `A hill with a flag at ${PLACEMENT.goal} points. You start at the bottom.` : `A hill. You are at ${score} of 100. The flag is at ${PLACEMENT.goal}.`}
      style={[styles.box, style]}>
      <Svg width="100%" height="100%" viewBox={`0 0 ${W} ${H}`}>
        <Path d={`M0 150 C50 120 90 134 140 104 S250 72 ${W} 26 V${H} H0z`} fill="#332C86" />
        <Path d={SLOPE} fill={colors.primary} />
        <Path d={`M${FX} ${FY} V${FY - 46}`} stroke="#FFFFFF" strokeWidth={3} strokeLinecap="round" />
        <Path d={`M${FX} ${FY - 46} h34 l-7 11 l7 11 h-34z`} fill={colors.tealLight} />
        <SvgText x={FX + 5} y={FY - 30} fontFamily={fonts.display} fontSize={14} fill={colors.ink}>
          {PLACEMENT.goal}
        </SvgText>
        {STEPS.map((s) => (
          <Ellipse key={s.t} cx={s.x} cy={s.y} rx={4.6} ry={3.2} fill={score !== null && s.t <= at + 0.001 ? colors.saffron : '#8E86EA'} />
        ))}
        {mark !== null ? (
          <>
            <Circle cx={hx(mark)} cy={hy(mark) + 12} r={6} fill="#FFFFFF" />
            <SvgText x={hx(mark) + 4} y={hy(mark) + 36} fontFamily={fonts.bodyBold} fontSize={14} fill="#FFFFFF">
              {`First: ${first}`}
            </SvgText>
          </>
        ) : null}
      </Svg>
      <Animated.View style={[styles.pawn, pawn]}>
        <LogoMark size={28} />
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  box: { width: '100%', aspectRatio: W / H },
  pawn: { position: 'absolute', width: PAWN, height: PAWN, borderRadius: PAWN / 2, backgroundColor: '#FFFFFF', alignItems: 'center', justifyContent: 'center' },
});
