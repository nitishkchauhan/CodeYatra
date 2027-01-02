import { router } from 'expo-router';
import { useState } from 'react';
import { Linking, Pressable, ScrollView, StyleSheet, TextInput, View } from 'react-native';
import Animated from 'react-native-reanimated';

import { field, NameField, nameOk } from './NameField';
import { Button } from '@/components/ui/Button';
import { Glyph, Icon } from '@/components/ui/Icon';
import { ScreenHeader } from '@/components/ui/ScreenHeader';
import { T } from '@/components/ui/Text';
import { useToast } from '@/components/ui/Toast';
import { DUEL, DUEL_MS, mySide, newKey, outcome, rightCount, rivals, type Duel } from '@/content/duel';
import { DUEL_KINDS, firstKind, kindTitle, pickDuel } from '@/content/duelPaper';
import { wantsPlacement } from '@/content/placement';
import { minutesText } from '@/content/weekly';
import { ActionBar } from '@/features/lesson/Shell';
import { PLAY_URL } from '@/lib/community';
import { readDuel } from '@/lib/duelLink';
import { haptic } from '@/lib/haptics';
import { stepIn } from '@/lib/motion';
import { track } from '@/lib/telemetry';
import { useNow } from '@/lib/useNow';
import { useProgress } from '@/state/progress';
import { card, colors } from '@/theme';

const PAST_SHOWN = 10;

function pastText(d: Duel): string {
  const me = mySide(d, '');
  const others = rivals(d);
  if (!others.length) return `You got ${rightCount(me.marks)} of ${DUEL.count}. Waiting for a friend`;
  if (others.length > 1) return `${others.length} friends played. You beat ${others.filter((f) => outcome(me, f) === 'won').length}`;
  const [f] = others;
  const score = `${rightCount(me.marks)}-${rightCount(f.marks)}`;
  return { won: `You beat ${f.name}, ${score}`, lost: `${f.name} won, ${rightCount(f.marks)}-${rightCount(me.marks)}`, draw: `A draw with ${f.name}, ${score}` }[outcome(me, f)];
}

/** Start a challenge, paste a friend's link, and see past challenges. `problem` is set when an opened link could not be read. */
export function NewChallenge({ problem }: { problem?: 'broken' | 'update' }) {
  const toast = useToast();
  const { state, startDuel, setName } = useProgress();
  const [kind, setKind] = useState(() => firstKind(wantsPlacement(state), state.stageId, state.about?.lang));
  const [name, setTyped] = useState('');
  const [pasted, setPasted] = useState('');
  const known = !!state.name.trim();
  const run = state.duelRun;
  const now = useNow(1000);
  const left = run ? Math.max(0, Math.ceil((run.startedAt + DUEL_MS - now) / 1000)) : 0;

  const start = () => {
    if (!known) setName(name.trim());
    const id = newKey(8);
    startDuel({ id, kind, asked: pickDuel(kind, state.duels.map((d) => d.asked), Date.now()) });
    track('duel_start', { kind, challenged: false });
    router.replace({ pathname: '/challenge/take', params: { id } });
  };
  const openPasted = () => {
    const read = readDuel(pasted);
    if (read.is === 'broken') return toast('That is not a full challenge link. Copy the whole message and try again.');
    const code = /#([\w-]+)/.exec(pasted)?.[1] ?? pasted.trim();
    setPasted('');
    router.push({ pathname: '/challenge', params: { c: code } });
  };

  return (
    <>
      <ScreenHeader title="Challenge a friend" close />
      <ScrollView style={{ flex: 1 }} contentContainerStyle={{ padding: 16, paddingTop: 4, gap: 18 }} keyboardShouldPersistTaps="handled">
        {problem ? (
          <View style={[styles.problem, { gap: 8 }]} accessibilityRole="alert">
            <T variant="heading">{problem === 'update' ? 'This challenge needs the newest CodeYatra' : 'This link is not complete'}</T>
            <T>{problem === 'update' ? 'Update the app, then tap your friend’s link again.' : 'Ask your friend to send it again, or copy their whole message and paste it below.'}</T>
            {problem === 'update' ? <Button label="Update on Google Play" height={48} onPress={() => void Linking.openURL(PLAY_URL)} /> : null}
          </View>
        ) : null}

        <Animated.View entering={stepIn()} style={{ gap: 18 }}>
          <View style={{ gap: 6 }}>
            <T variant="display" accessibilityRole="header">
              Same {DUEL.count} questions. Who wins?
            </T>
            <T color={colors.ink2}>You answer first, in {DUEL.minutes} minutes. Then send the link to a friend on WhatsApp, and they get the same questions.</T>
          </View>

          <View style={{ gap: 8 }} accessibilityRole="radiogroup">
            {DUEL_KINDS.map((k) => {
              const on = k.id === kind;
              return (
                <Pressable
                  key={k.id}
                  accessibilityRole="radio"
                  accessibilityLabel={`${k.title}: ${k.sub}`}
                  accessibilityState={{ checked: on }}
                  onPress={() => {
                    haptic.tap();
                    setKind(k.id);
                  }}
                  style={[styles.kind, on && styles.kindOn]}>
                  <View style={[styles.radio, on && { borderColor: colors.primary, backgroundColor: colors.primary }]}>{on ? <Icon name="check" size={14} color="#FFFFFF" strokeWidth={3} /> : null}</View>
                  <View style={{ flex: 1 }}>
                    <T variant="label" style={{ fontSize: 15 }}>
                      {k.title}
                    </T>
                    <T variant="bodySm" color={colors.ink2}>
                      {k.sub}
                    </T>
                  </View>
                </Pressable>
              );
            })}
          </View>

          {known ? null : <NameField value={name} onChange={setTyped} />}

          <View style={{ gap: 8 }}>
            <T variant="heading">Got a link from a friend?</T>
            <T color={colors.ink2}>Tap it in WhatsApp. If it doesn’t open here, paste the message:</T>
            <View style={{ flexDirection: 'row', gap: 8 }}>
              <TextInput
                value={pasted}
                onChangeText={setPasted}
                placeholder="Paste it here"
                placeholderTextColor={colors.ink3}
                autoCapitalize="none"
                autoCorrect={false}
                accessibilityLabel="Your friend’s message or link"
                style={[field.input, { flex: 1 }]}
              />
              <Button variant="outline" height={52} label="Open" disabled={!pasted.trim()} onPress={openPasted} />
            </View>
          </View>

          {state.duels.length ? (
            <View style={{ gap: 8 }}>
              <T variant="heading">Your challenges</T>
              <View style={[card, { paddingHorizontal: 16, paddingVertical: 6 }]}>
                {state.duels.slice(0, PAST_SHOWN).map((d) => (
                  <Pressable
                    key={d.id}
                    accessibilityRole="button"
                    accessibilityLabel={`${kindTitle(d.kind)}. ${pastText(d)}`}
                    onPress={() => router.push({ pathname: '/challenge/result', params: { id: d.id } })}
                    style={styles.past}>
                    <View style={{ flex: 1 }}>
                      <T variant="label" style={{ fontSize: 15 }}>
                        {pastText(d)}
                      </T>
                      <T variant="bodySm" color={colors.ink2}>
                        {kindTitle(d.kind)}
                      </T>
                    </View>
                    <Icon name="chevronRight" size={18} color={colors.ink3} />
                  </Pressable>
                ))}
              </View>
            </View>
          ) : null}
        </Animated.View>
      </ScrollView>
      <ActionBar>
        {run ? (
          <Button variant="saffron" label={`Go back, ${minutesText(left)} left`} onPress={() => router.push({ pathname: '/challenge/take', params: { id: run.id } })} />
        ) : (
          <Button variant="saffron" label="Start my 5 questions" icon={(c) => <Glyph name="play" size={18} color={c} />} disabled={!known && !nameOk(name)} onPress={start} />
        )}
      </ActionBar>
    </>
  );
}

const styles = StyleSheet.create({
  problem: { borderRadius: 18, padding: 16, backgroundColor: colors.warnSoft, borderWidth: 1, borderColor: colors.warnLine },
  kind: { minHeight: 60, flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 14, paddingVertical: 8, borderRadius: 16, backgroundColor: colors.surface, borderWidth: 2, borderColor: colors.surface },
  kindOn: { borderColor: colors.primary },
  radio: { width: 24, height: 24, borderRadius: 12, borderWidth: 2, borderColor: '#8A87A3', alignItems: 'center', justifyContent: 'center' },
  past: { minHeight: 60, flexDirection: 'row', alignItems: 'center', gap: 8 },
});
