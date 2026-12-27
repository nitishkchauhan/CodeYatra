import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { FadeInDown, FadeInLeft } from 'react-native-reanimated';
import Svg, { Path, Rect } from 'react-native-svg';

import type { Interest } from '@/content/paths/recommend';

/** Small pictures for “What would you love to make?”: a still base, then parts that arrive one by one when picked. */
const ART: Record<Interest, { base?: ReactNode; parts: ReactNode[]; rise?: boolean }> = {
  web: {
    base: (
      <>
        <Rect x={12} y={6} width={96} height={72} rx={8} fill="#FFFFFF" />
        <Path d="M12 14a8 8 0 0 1 8-8h80a8 8 0 0 1 8 8v6H12z" fill="#B03A16" />
      </>
    ),
    parts: [
      <Rect key="a" x={20} y={28} width={46} height={10} rx={3} fill="#16142B" />,
      <Rect key="b" x={20} y={44} width={34} height={6} rx={3} fill="#E3A48F" />,
      <Path key="c" d="M26 58h16a6 6 0 0 1 0 12H26a6 6 0 0 1 0-12z M77 28h18a5 5 0 0 1 5 5v32a5 5 0 0 1-5 5H77a5 5 0 0 1-5-5V33a5 5 0 0 1 5-5z" fill="#FF9F1C" />,
    ],
  },
  mobile: {
    base: (
      <>
        <Rect x={38} y={2} width={44} height={80} rx={9} fill="#05703B" />
        <Rect x={42} y={8} width={36} height={66} rx={4} fill="#FFFFFF" />
      </>
    ),
    parts: [
      <Rect key="a" x={46} y={13} width={28} height={15} rx={4} fill="#8FD9AF" />,
      <Rect key="b" x={46} y={32} width={28} height={15} rx={4} fill="#FF9F1C" />,
      <Rect key="c" x={46} y={51} width={28} height={15} rx={4} fill="#4B3FD8" />,
    ],
  },
  data: {
    rise: true,
    base: <Path d="M10 78h102" stroke="#16142B" strokeWidth={3} strokeLinecap="round" />,
    parts: [
      <Rect key="a" x={18} y={44} width={16} height={30} rx={4} fill="#F0B35C" />,
      <Path key="b" d="M46 28h8a4 4 0 0 1 4 4v42H42V32a4 4 0 0 1 4-4z M70 38h8a4 4 0 0 1 4 4v32H66V42a4 4 0 0 1 4-4z" fill="#D97706" />,
      <Rect key="c" x={90} y={10} width={16} height={64} rx={4} fill="#975008" />,
    ],
  },
  ai: {
    parts: [
      <Path key="a" d="M14 8h52a8 8 0 0 1 8 8v12a8 8 0 0 1-8 8H26l-10 8v-8a8 8 0 0 1-8-8V14a6 6 0 0 1 6-6z" fill="#FFFFFF" />,
      <Path key="b" d="M20 19h40M20 27h24" stroke="#16142B" strokeWidth={3} strokeLinecap="round" />,
      <Path key="c" d="M54 42h50a8 8 0 0 1 8 8v12a8 8 0 0 1-8 8v8l-10-8H54a8 8 0 0 1-8-8V50a8 8 0 0 1 8-8z M58 51.5h42v3H58z M58 59.5h28v3H58z" fill="#6227C9" fillRule="evenodd" />,
    ],
  },
  automation: {
    base: <Path d="M66 26h16l5 6h25a5 5 0 0 1 5 5v33a5 5 0 0 1-5 5H66a5 5 0 0 1-5-5V31a5 5 0 0 1 5-5z" fill="#2B5E89" />,
    parts: [
      <Rect key="a" x={6} y={10} width={22} height={28} rx={4} fill="#FFFFFF" />,
      <Rect key="b" x={32} y={22} width={22} height={28} rx={4} fill="#FFFFFF" />,
      <Rect key="c" x={76} y={42} width={26} height={22} rx={4} fill="#FFFFFF" />,
    ],
  },
  unsure: {
    base: <Path d="M60 80V8" stroke="#55526E" strokeWidth={6} strokeLinecap="round" />,
    parts: [<Path key="a" d="M30 14h56l12 10-12 10H30z" fill="#4B3FD8" />, <Path key="b" d="M90 42H38L26 52l12 10h52z" fill="#FF9F1C" />],
  },
};

const Layer = ({ children }: { children: ReactNode }) => (
  <Svg width={120} height={84} viewBox="0 0 120 84">
    {children}
  </Svg>
);

export function MakeArt({ id, moving }: { id: Interest; moving: boolean }) {
  const { base, parts, rise } = ART[id];
  const enter = (i: number) => (rise ? FadeInDown : FadeInLeft).delay(i * 150).duration(420);
  return (
    <View style={styles.art} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      <Layer>{base}</Layer>
      {parts.map((p, i) => (
        // A new key when picked, so the parts arrive again.
        <Animated.View key={`${i}${moving}`} entering={moving ? enter(i) : undefined} style={StyleSheet.absoluteFill}>
          <Layer>{p}</Layer>
        </Animated.View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({ art: { width: 120, height: 84, alignSelf: 'center', marginVertical: 6 } });
