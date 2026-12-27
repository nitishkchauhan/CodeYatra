import { Pressable, StyleSheet, View } from 'react-native';
import Animated from 'react-native-reanimated';

import { Button } from '@/components/ui/Button';
import { Icon } from '@/components/ui/Icon';
import { T } from '@/components/ui/Text';
import { findPath, PATHS } from '@/content/paths';
import { planStops, recommendPathId, type About, type Minutes, type PlanStop } from '@/content/paths/recommend';
import { haptic } from '@/lib/haptics';
import { popIn } from '@/lib/motion';
import { colors } from '@/theme';

import { fmtTime, GOALS, PUZZLES } from './data';
import { Frame } from './Frame';
import type { Time } from './TimeStep';

/** With no path picked yet, the plan is simply to try things. */
const NO_PATH: PlanStop[] = [
  { title: 'Try a few lessons', state: 'here' },
  { title: 'Pick a path when you are ready', state: 'later' },
];

export function PlanStep({
  name,
  about,
  pathId,
  minutes,
  reminder,
  choosing,
  onChoosing,
  onPick,
  onStart,
}: {
  name: string;
  about: About;
  pathId: string | null;
  minutes: Minutes;
  /** The reminder time, or null for none. */
  reminder: Time | null;
  /** Whether the list of all paths is open. */
  choosing: boolean;
  onChoosing: (v: boolean) => void;
  onPick: (id: string | null) => void;
  onStart: () => void;
}) {
  const path = findPath(pathId);
  const suggested = pathId === recommendPathId(about);
  const goal = GOALS.find((g) => g.id === about.why)!;

  if (choosing) {
    return (
      <Frame key="all" title="Choose your path" sub="You can switch paths any time." footer={null}>
        <View style={{ marginTop: 16, gap: 8 }} accessibilityRole="radiogroup">
          {[...PATHS.map((p) => ({ id: p.id as string | null, title: p.title, months: p.months })), { id: null, title: 'Decide later', months: '' }].map((p) => {
            const on = p.id === pathId;
            return (
              <Pressable
                key={p.title}
                accessibilityRole="radio"
                accessibilityState={{ checked: on }}
                accessibilityLabel={p.months ? `${p.title}, ${p.months}` : p.title}
                onPress={() => {
                  haptic.tap();
                  onPick(p.id);
                }}
                style={({ pressed }) => [styles.pathRow, on && { backgroundColor: colors.primary }, pressed && { transform: [{ scale: 0.98 }] }]}>
                <T variant="label" color={on ? '#FFFFFF' : colors.ink} style={{ flex: 1, fontSize: 15 }}>
                  {p.title}
                </T>
                <T variant="bodySm" color={on ? '#E4E1FF' : colors.ink2}>
                  {p.months}
                </T>
              </Pressable>
            );
          })}
        </View>
      </Frame>
    );
  }

  const stops = path ? planStops(path.id, about) : NO_PATH;
  const facts = [
    `${minutes} minutes a day${reminder ? `, with a reminder at ${fmtTime(reminder.hour, reminder.minute)}` : ''}.`,
    about.puzzles === undefined ? '' : `You solved ${about.puzzles} of ${PUZZLES.length} puzzles.`,
  ];
  return (
    <Frame
      key="plan"
      title={name.trim() ? `${name.trim()}, your plan is ready` : 'Your plan is ready'}
      sub={!path ? 'Start with a few lessons. You can pick a path any time.' : suggested ? `Picked because ${goal.because}.` : 'Good choice. You can switch paths any time.'}
      footer={
        <>
          <Button variant="saffron" label="Start my first lesson" onPress={onStart} />
          <Button variant="ghost" height={48} label="See all paths" onPress={() => onChoosing(true)} />
        </>
      }>
      <View style={styles.map}>
        <T variant="heading" color="#FFFFFF" style={{ fontSize: 18, lineHeight: 24 }}>
          {path?.title ?? 'No path yet'}
        </T>
        <T variant="body" color="#CFCBF5">
          {path ? `${path.months} at a steady pace` : 'Find them all in the Paths tab'}
        </T>
        <View style={{ marginTop: 10 }}>
          <View style={styles.trail} />
          {stops.map((s, i) => (
            <Animated.View key={s.title} entering={popIn(150 + i * 110)} style={styles.stop} accessible accessibilityLabel={s.state === 'here' ? `${s.title}, start here` : s.state === 'known' ? `${s.title}, already known` : s.title}>
              <View style={[styles.dot, s.state === 'here' && styles.dotHere, s.state === 'known' && styles.dotKnown]}>
                {s.state === 'known' ? <Icon name="check" size={16} color={colors.successInk} strokeWidth={4} /> : null}
              </View>
              <T variant="label" color={s.state === 'here' ? '#FFFFFF' : '#DAD7F8'} style={{ flex: 1, fontSize: 15 }}>
                {s.title}
              </T>
              {s.state !== 'later' ? (
                <View style={[styles.tag, s.state === 'here' && { backgroundColor: colors.saffron }]}>
                  <T variant="labelSm" color={s.state === 'here' ? colors.ink : '#FFFFFF'} style={{ fontSize: 13 }}>
                    {s.state === 'here' ? 'Start here' : 'You know this'}
                  </T>
                </View>
              ) : null}
            </Animated.View>
          ))}
        </View>
      </View>
      <T variant="body" style={{ marginTop: 14, fontSize: 16 }}>
        {facts.filter(Boolean).join(' ')}
      </T>
    </Frame>
  );
}

const styles = StyleSheet.create({
  map: { marginTop: 16, paddingHorizontal: 18, paddingTop: 18, paddingBottom: 10, borderRadius: 24, backgroundColor: colors.hero, boxShadow: '0 16px 36px rgba(45,35,120,0.25)' },
  trail: { position: 'absolute', left: 14, top: 25, bottom: 25, borderLeftWidth: 3, borderStyle: 'dotted', borderColor: '#8E86EA' },
  stop: { minHeight: 50, flexDirection: 'row', alignItems: 'center', gap: 14 },
  dot: { width: 32, height: 32, borderRadius: 16, borderWidth: 3, borderColor: '#8E86EA', backgroundColor: colors.hero, alignItems: 'center', justifyContent: 'center' },
  dotHere: { borderColor: '#FFFFFF', backgroundColor: colors.saffron },
  dotKnown: { borderColor: '#86EFAC', backgroundColor: '#86EFAC' },
  tag: { paddingHorizontal: 10, paddingVertical: 5, borderRadius: 10, backgroundColor: colors.heroLine },
  pathRow: { minHeight: 56, flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 16, borderRadius: 16, backgroundColor: colors.surface },
});
