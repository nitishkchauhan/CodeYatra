import { StyleSheet, View } from 'react-native';
import Animated from 'react-native-reanimated';

import { Icon } from '@/components/ui/Icon';
import { T } from '@/components/ui/Text';
import { DUEL, outcome, rightCount, type DuelSide } from '@/content/duel';
import { minutesText } from '@/content/weekly';
import { hero, SOFT } from '@/features/placement/ScoreHero';
import { popIn } from '@/lib/motion';
import { colors, fonts } from '@/theme';

/** Who won, and why: the headline over the two scores. */
export function headline(me: DuelSide, friend: DuelSide): { title: string; sub: string } {
  const o = outcome(me, friend);
  const same = rightCount(me.marks) === rightCount(friend.marks);
  if (o === 'draw') return { title: 'It’s a draw!', sub: 'Same score in the same time. Play again to settle it.' };
  if (o === 'won') return { title: 'You won!', sub: same ? 'Same score, but you were faster.' : `You got more right than ${friend.name}.` };
  return { title: `${friend.name} won`, sub: same ? `Same score, but ${friend.name} was faster.` : 'See the answers below, then ask for a rematch.' };
}

/** The dark card with the result. Without a friend's result yet, it shows only this learner's score. */
export function ScoreBoard({ me, friend, note }: { me: DuelSide; friend?: DuelSide; note: string }) {
  const { title, sub } = friend ? headline(me, friend) : { title: `You got ${rightCount(me.marks)} of ${DUEL.count}`, sub: note };
  const o = friend ? outcome(me, friend) : null;
  return (
    <Animated.View entering={popIn()} style={[hero.card, styles.card]}>
      <View style={{ gap: 4 }}>
        <T variant="display" color="#FFFFFF" accessibilityRole="header" style={{ textAlign: 'center' }}>
          {title}
        </T>
        <T color={SOFT} style={{ textAlign: 'center' }}>
          {sub}
        </T>
        {friend && note ? (
          <T variant="label" color={colors.tealLight} style={{ textAlign: 'center' }}>
            {note}
          </T>
        ) : null}
      </View>
      <View style={{ flexDirection: 'row', gap: 10 }}>
        <Side name="You" side={me} ahead={o === 'won'} />
        {friend ? <Side name={friend.name} side={friend} ahead={o === 'lost'} /> : <Waiting />}
      </View>
    </Animated.View>
  );
}

function Side({ name, side, ahead }: { name: string; side: DuelSide; ahead: boolean }) {
  const right = rightCount(side.marks);
  return (
    <View accessible accessibilityLabel={`${name}: ${right} of ${DUEL.count} right in ${minutesText(side.seconds)}${ahead ? ', winner' : ''}`} style={[styles.side, ahead && styles.ahead]}>
      <T variant="label" color={ahead ? colors.ink : '#FFFFFF'} numberOfLines={1} style={{ fontSize: 15 }}>
        {name}
      </T>
      <T style={[styles.score, ahead && { color: colors.ink }]}>{right}</T>
      <Marks marks={side.marks} light={ahead} />
      <T color={ahead ? colors.ink : SOFT}>{minutesText(side.seconds)}</T>
    </View>
  );
}

/** One dot for each question: a tick for right, a cross for wrong or skipped. */
function Marks({ marks, light }: { marks: string; light: boolean }) {
  return (
    <View style={{ flexDirection: 'row', gap: 3 }}>
      {Array.from(marks, (m, i) => (
        <View key={i} style={[styles.dot, { backgroundColor: m === '1' ? colors.success : light ? '#FFFFFF' : '#3D36A0' }]}>
          <Icon name={m === '1' ? 'check' : 'cross'} size={13} color={m === '1' ? '#FFFFFF' : light ? colors.ink : SOFT} strokeWidth={3} />
        </View>
      ))}
    </View>
  );
}

function Waiting() {
  return (
    <View style={[styles.side, styles.waiting]}>
      <T variant="label" color={SOFT} style={{ fontSize: 15 }}>
        Your friend
      </T>
      <T style={[styles.score, { color: SOFT }]}>?</T>
      <T color={SOFT}>Not played yet</T>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { paddingVertical: 22, paddingHorizontal: 14, gap: 18 },
  side: { flex: 1, alignItems: 'center', gap: 6, borderRadius: 18, paddingVertical: 14, paddingHorizontal: 6, backgroundColor: '#2E2880', borderWidth: 2, borderColor: 'transparent' },
  ahead: { backgroundColor: colors.saffron },
  waiting: { backgroundColor: 'transparent', borderColor: '#5A52B8', borderStyle: 'dashed', justifyContent: 'center' },
  score: { fontFamily: fonts.display, fontSize: 52, lineHeight: 60, color: '#FFFFFF' },
  dot: { width: 20, height: 20, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
});
