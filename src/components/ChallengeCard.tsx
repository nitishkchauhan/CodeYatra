import { router } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';

import { alpha, GlassButton } from './ui/Glass';
import { Icon } from './ui/Icon';
import { T } from './ui/Text';
import { DUEL } from '@/content/duel';
import { haptic } from '@/lib/haptics';
import { useProgress } from '@/state/progress';
import { colors, glass } from '@/theme';

const TITLE = 'Challenge a friend';
const SUB = `Same ${DUEL.count} questions for both of you. Who wins?`;
const PEOPLE = 'M8.5 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7z M2 20a6.5 6.5 0 0 1 13 0 M16 4.3a3.5 3.5 0 0 1 0 6.4 M18 14a6.5 6.5 0 0 1 4 6';

const open = (running?: string) => {
  haptic.tap();
  if (running) router.push({ pathname: '/challenge/take', params: { id: running } });
  else router.push('/challenge');
};

/** The way into friend challenges: a glass card in Home's Today row, or a wide card on the Practice tab. */
export function ChallengeCard({ wide }: { wide?: boolean }) {
  const { state } = useProgress();
  const run = state.duelRun;
  const sub = run ? 'The clock is running. Go back to your questions.' : SUB;
  const label = `${TITLE}. ${sub}`;
  if (wide)
    return (
      <Pressable accessibilityRole="button" accessibilityLabel={label} onPress={() => open(run?.id)} style={({ pressed }) => [styles.wide, pressed && { transform: [{ scale: 0.98 }] }]}>
        <View style={[styles.icon, { backgroundColor: LOOK }]}>
          <Icon d={PEOPLE} size={24} color="#FFFFFF" strokeWidth={2.2} />
        </View>
        <View style={{ flex: 1, gap: 2 }}>
          <T variant="heading">{TITLE}</T>
          <T variant="bodySm" color={colors.ink2}>
            {sub}
          </T>
        </View>
        <Icon name="chevronRight" size={20} color={LOOK} />
      </Pressable>
    );
  return (
    <GlassButton accessibilityRole="button" accessibilityLabel={label} onPress={() => open(run?.id)} tint={alpha(LOOK, 0.08)} style={styles.small}>
      <View style={[styles.icon, { backgroundColor: LOOK }]}>
        <Icon d={PEOPLE} size={22} color="#FFFFFF" strokeWidth={2.2} />
      </View>
      <View style={{ flex: 1, gap: 2 }}>
        <T variant="label" color={glass.text}>
          {TITLE}
        </T>
        <T variant="bodySm" color={glass.text2}>
          {sub}
        </T>
        <T variant="labelSm" color={LOOK} style={{ marginTop: 4 }}>
          {run ? 'Go back →' : 'Start →'}
        </T>
      </View>
    </GlassButton>
  );
}

const LOOK = '#0B7F7B';

const styles = StyleSheet.create({
  wide: { borderRadius: 20, backgroundColor: colors.tealSoft, borderWidth: 1, borderColor: '#A9DDD8', padding: 16, flexDirection: 'row', alignItems: 'center', gap: 12 },
  small: { flex: 1, padding: 14, flexDirection: 'row', alignItems: 'flex-start', gap: 12 },
  icon: { width: 48, height: 48, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
});
