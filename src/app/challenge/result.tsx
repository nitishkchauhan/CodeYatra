import { Redirect, router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, Share, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { CodeBlock } from '@/components/Code';
import { Button } from '@/components/ui/Button';
import { ScreenHeader } from '@/components/ui/ScreenHeader';
import { T } from '@/components/ui/Text';
import { useToast } from '@/components/ui/Toast';
import { compareSides, DUEL, mySide, outcome, rightCount, rivals, type DuelSide } from '@/content/duel';
import { kindTitle, questionsOf } from '@/content/duelPaper';
import { questionPart } from '@/content/placement';
import { minutesText } from '@/content/weekly';
import { ScoreBoard } from '@/features/challenge/ScoreBoard';
import { ActionBar } from '@/features/lesson/Shell';
import { duelUrl } from '@/lib/duelLink';
import { track } from '@/lib/telemetry';
import { mockReward } from '@/state/model';
import { useProgress } from '@/state/progress';
import { card, colors } from '@/theme';

/** The words sent with the link. The challenger's score stays a surprise; the friend's reply tells who won. */
function message(kind: string, me: DuelSide, host?: DuelSide): string {
  if (!host) return `Can you beat me? I answered ${DUEL.count} questions on CodeYatra (${kindTitle(kind)}). You get the same ones, and ${DUEL.minutes} minutes:`;
  const score = `${rightCount(me.marks)}-${rightCount(host.marks)}`;
  const o = outcome(me, host);
  const tied = rightCount(me.marks) === rightCount(host.marks);
  if (o === 'draw') return `It’s a draw! We both got ${rightCount(me.marks)} of ${DUEL.count} in your CodeYatra challenge. Open this to see it:`;
  if (o === 'won') return `I won your CodeYatra challenge ${score}${tied ? ', I was faster' : ''}! Open this to see it:`;
  return `You won the CodeYatra challenge${tied ? `, we both got ${rightCount(me.marks)} but you were faster` : ` ${rightCount(host.marks)}-${rightCount(me.marks)}`}. Open this to see it:`;
}

/** One finished challenge: who won, the link to send, and the answers. */
export default function ChallengeResult() {
  const { id, vs } = useLocalSearchParams<{ id: string; vs?: string }>();
  const toast = useToast();
  const { state } = useProgress();
  const [picked, setPicked] = useState<string | null>(null);
  const duel = state.duels.find((d) => d.id === id);
  if (!duel) return <Redirect href="/challenge" />;

  const me = mySide(duel, state.name);
  const others = rivals(duel);
  const friend = others.find((f) => f.key === (picked ?? vs)) ?? others[0];
  const paper = questionsOf(duel.asked) ?? [];
  const { xp, coins } = mockReward(rightCount(me.marks));
  const earned = xp ? `+${xp} XP, +${coins} ${coins === 1 ? 'coin' : 'coins'}` : '';
  const table = [{ ...me, key: 'me' }, ...others].sort(compareSides);

  const send = async () => {
    track('duel_share', { reply: !!duel.host });
    await Share.share({ message: `${message(duel.kind, me, duel.host)}\n${duelUrl(duel, state.name)}` }).catch(() => toast('Could not share right now'));
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.bg }}>
      <ScreenHeader title="Challenge a friend" subtitle={`${kindTitle(duel.kind)} · ${DUEL.count} questions`} close />
      <ScrollView style={{ flex: 1 }} contentContainerStyle={{ padding: 16, paddingTop: 4, gap: 14, paddingBottom: 24 }}>
        <ScoreBoard key={friend?.key} me={me} friend={friend} note={friend ? earned : [`In ${minutesText(me.seconds)}`, earned].filter(Boolean).join('  ·  ')} />

        {duel.host ? (
          <T>Send your result back, so {friend.name} can see who won too.</T>
        ) : friend ? null : (
          <T>Now send it to a friend. When they finish, they send you a link back. Tap it to see who won.</T>
        )}

        {others.length > 1 ? (
          <View style={[card, { paddingHorizontal: 16, paddingVertical: 8 }]}>
            {table.map((p, i) => {
              const mine = p.key === 'me';
              return (
                <Pressable
                  key={p.key}
                  disabled={mine}
                  accessibilityRole={mine ? undefined : 'button'}
                  accessibilityLabel={`${i + 1}. ${mine ? 'You' : p.name}, ${rightCount(p.marks)} of ${DUEL.count} in ${minutesText(p.seconds)}`}
                  onPress={() => setPicked(p.key)}
                  style={styles.row}>
                  <T variant="label" color={colors.ink2} style={{ width: 24 }}>
                    {i + 1}
                  </T>
                  <T variant="label" color={mine ? colors.primary : colors.ink} numberOfLines={1} style={{ flex: 1, fontSize: 15 }}>
                    {mine ? 'You' : p.name}
                  </T>
                  <T color={colors.ink2}>
                    {rightCount(p.marks)} of {DUEL.count} · {minutesText(p.seconds)}
                  </T>
                </Pressable>
              );
            })}
          </View>
        ) : null}

        {paper.length ? (
          <T variant="heading" accessibilityRole="header" style={{ marginTop: 4 }}>
            The answers
          </T>
        ) : null}
        {paper.map((q, i) => {
          const pick = duel.picks[i] ?? null;
          return (
            <View key={q.id} style={[card, { padding: 16, gap: 6 }]}>
              <T variant="labelSm" color={colors.primary} style={{ fontSize: 13 }}>
                {questionPart(q)}
              </T>
              <T variant="heading">{q.prompt}</T>
              {q.code && q.lang ? (
                <View style={styles.code}>
                  <CodeBlock lines={q.code} lang={q.lang} />
                </View>
              ) : null}
              <T color={pick === 0 ? colors.successInk : colors.dangerInk}>
                {pick === 0 ? `You got it right: ${q.options[0]}` : pick === null ? 'You skipped this one' : `Your answer: ${q.options[pick]}`}
              </T>
              {pick !== 0 ? (
                <T variant="label" color={colors.successInk} style={{ fontSize: 15, lineHeight: 21 }}>
                  Right answer: {q.options[0]}
                </T>
              ) : null}
              <T>{q.explain}</T>
              {friend ? <T color={colors.ink2}>{friend.marks[i] === '1' ? `${friend.name} got it right` : `${friend.name} missed it`}</T> : null}
            </View>
          );
        })}
      </ScrollView>
      <ActionBar>
        <Button variant="saffron" label={duel.host ? `Send my result to ${duel.host.name}` : others.length ? 'Send to another friend' : 'Send to a friend'} onPress={send} />
        {others.length ? <Button variant="ghost" height={46} label={duel.host ? 'Challenge a friend myself' : 'Play again with new questions'} onPress={() => router.replace('/challenge')} /> : null}
      </ActionBar>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 8, minHeight: 48 },
  code: { borderRadius: 14, backgroundColor: colors.code.bg, overflow: 'hidden', paddingVertical: 4, marginVertical: 4 },
});
