import { router } from 'expo-router';
import { useState } from 'react';
import { ScrollView, View } from 'react-native';
import Animated from 'react-native-reanimated';

import { NameField, nameOk } from './NameField';
import { Yatri } from '@/components/Yatri';
import { Button } from '@/components/ui/Button';
import { Glyph } from '@/components/ui/Icon';
import { ScreenHeader } from '@/components/ui/ScreenHeader';
import { T } from '@/components/ui/Text';
import { DUEL } from '@/content/duel';
import { kindTitle } from '@/content/duelPaper';
import { ActionBar } from '@/features/lesson/Shell';
import { hero, SOFT } from '@/features/placement/ScoreHero';
import type { DuelLink } from '@/lib/duelLink';
import { stepIn } from '@/lib/motion';
import { track } from '@/lib/telemetry';
import { useProgress } from '@/state/progress';

/** A friend's challenge, before answering it. Their score stays hidden until the end. */
export function Invited({ link }: { link: DuelLink }) {
  const { state, startDuel, setName } = useProgress();
  const [name, setTyped] = useState('');
  const known = !!state.name.trim();
  const busy = state.duelRun;
  return (
    <>
      <ScreenHeader title="Challenge a friend" close />
      <ScrollView style={{ flex: 1 }} contentContainerStyle={{ padding: 16, paddingTop: 4, gap: 16 }} keyboardShouldPersistTaps="handled">
        <Animated.View entering={stepIn()} style={{ gap: 16 }}>
          <View style={[hero.card, { padding: 22, alignItems: 'center', gap: 8 }]}>
            <Yatri size={88} bob dark />
            <T variant="display" color="#FFFFFF" accessibilityRole="header" style={{ textAlign: 'center' }}>
              {link.host.name} has challenged you
            </T>
            <T color={SOFT} style={{ textAlign: 'center' }}>
              {kindTitle(link.kind)}: the same {DUEL.count} questions {link.host.name} answered, in {DUEL.minutes} minutes.
            </T>
          </View>
          {known ? null : <NameField value={name} onChange={setTyped} />}
          <View style={{ gap: 10 }}>
            <T>You get one try, and the clock does not stop.</T>
            <T>More right answers wins. Same score? The faster one wins.</T>
          </View>
        </Animated.View>
      </ScrollView>
      <ActionBar>
        {busy ? (
          <Button label="Finish your other challenge first" onPress={() => router.push({ pathname: '/challenge/take', params: { id: busy.id } })} />
        ) : (
          <Button
            variant="saffron"
            label="Start now"
            icon={(c) => <Glyph name="play" size={18} color={c} />}
            disabled={!known && !nameOk(name)}
            onPress={() => {
              if (!known) setName(name.trim());
              startDuel({ id: link.id, kind: link.kind, asked: link.asked, host: link.host });
              track('duel_start', { kind: link.kind, challenged: true });
              router.replace({ pathname: '/challenge/take', params: { id: link.id } });
            }}
          />
        )}
      </ActionBar>
    </>
  );
}
