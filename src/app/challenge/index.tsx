import { Redirect, useLocalSearchParams } from 'expo-router';
import { useEffect } from 'react';
import { KeyboardAvoidingView } from 'react-native-keyboard-controller';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Invited } from '@/features/challenge/Invited';
import { NewChallenge } from '@/features/challenge/NewChallenge';
import { readDuel, type DuelLink } from '@/lib/duelLink';
import { track } from '@/lib/telemetry';
import { useProgress } from '@/state/progress';
import { colors } from '@/theme';

/** Challenge a friend: start one, or open a friend's link (codeyatra://challenge?c=…, from docs/challenge.html). */
export default function Challenge() {
  const { c } = useLocalSearchParams<{ c?: string }>();
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.bg }}>
      <KeyboardAvoidingView behavior="padding" style={{ flex: 1 }}>
        <Open code={c} />
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

function Open({ code }: { code?: string }) {
  const { state } = useProgress();
  const read = code ? readDuel(code) : null;
  if (!read) return <NewChallenge />;
  if (read.is !== 'ok') return <NewChallenge problem={read.is} />;
  const { link } = read;
  if (state.duelRun?.id === link.id) return <Redirect href={{ pathname: '/challenge/take', params: { id: link.id } }} />;
  if (state.duels.some((d) => d.id === link.id)) return <Played link={link} />;
  return <Invited link={link} />;
}

/** A link of a challenge this learner has already taken. If a friend's result came with it, it is added first. */
function Played({ link }: { link: DuelLink }) {
  const { state, addDuelFriend } = useProgress();
  const duel = state.duels.find((d) => d.id === link.id)!;
  const friend = !duel.host && link.friend && link.friend.key !== duel.key ? link.friend : null;
  const missing = friend && !duel.friends.some((f) => f.key === friend.key) ? friend : null;
  useEffect(() => {
    if (!missing) return;
    addDuelFriend(link.id, missing);
    track('duel_result');
    // Runs once: after that the friend is no longer missing.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [link.id, missing?.key]);
  if (missing) return null;
  return <Redirect href={{ pathname: '/challenge/result', params: { id: link.id, ...(friend ? { vs: friend.key } : {}) } }} />;
}
