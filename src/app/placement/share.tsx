import { Redirect } from 'expo-router';
import { useState } from 'react';
import { ScrollView, StyleSheet, Switch, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Button } from '@/components/ui/Button';
import { ScreenHeader } from '@/components/ui/ScreenHeader';
import { T } from '@/components/ui/Text';
import { PLACEMENT, placementResults, scoreOf } from '@/content/placement';
import { ActionBar } from '@/features/lesson/Shell';
import { Hill } from '@/features/placement/Hill';
import { hero, SOFT } from '@/features/placement/ScoreHero';
import { PLAY_URL } from '@/lib/community';
import { useSharePicture } from '@/lib/sharePicture';
import { useProgress } from '@/state/progress';
import { colors, fonts } from '@/theme';

/** A picture of the placement score for WhatsApp. It shows the score or the growth, never the weak topics. */
export default function ShareScore() {
  const { state } = useProgress();
  const firstName = state.name.trim().split(/\s+/)[0];
  const [named, setNamed] = useState(!!firstName);
  const results = placementResults(state.mockResults);
  const score = results.length ? scoreOf(results[0]) : 0;
  const first = results.length > 1 ? scoreOf(results[results.length - 1]) : null;
  const up = first === null ? 0 : score - first;
  const text = `${up > 0 ? `My placement score went from ${first} to ${score}.` : `I got ${score} out of 100 in the placement test.`} What is yours? ${PLAY_URL}`;

  const { shot, busy, sharePicture, shareText } = useSharePicture(text, 'share_score', 'Share your score');
  if (!results.length) return <Redirect href="/" />;

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.bg }}>
      <ScreenHeader title="Share your score" subtitle="Your weak topics are never on the card" close />
      <ScrollView contentContainerStyle={{ padding: 16, paddingTop: 8, gap: 14 }}>
        <View ref={shot} collapsable={false} style={[hero.card, { borderRadius: 0 }]}>
          <View style={{ paddingTop: 20, paddingHorizontal: 20 }}>
            <T variant="label" color={SOFT} style={{ fontSize: 16, lineHeight: 22 }} numberOfLines={1}>
              {named && firstName ? `${firstName}’s` : 'My'} placement score
            </T>
            <T style={[hero.score, { fontSize: 64, lineHeight: 70 }]}>
              {score}
              <T style={hero.of}> / 100</T>
            </T>
            <T variant="label" color={colors.tealLight} style={{ fontSize: 15, lineHeight: 21 }}>
              {up > 0 ? `Up ${up} points since the first test` : `Next stop: ${score >= PLACEMENT.goal ? 100 : PLACEMENT.goal}`}
            </T>
          </View>
          <Hill score={score} first={first} style={{ marginTop: -24 }} />
          <View style={styles.brand}>
            <T style={{ fontFamily: fonts.display, fontSize: 18, color: '#FFFFFF' }}>
              Code<T style={{ fontFamily: fonts.display, fontSize: 18, color: colors.saffron }}>Yatra</T>
            </T>
            <T color={SOFT}>What is your score?</T>
          </View>
        </View>

        {firstName ? (
          <View style={styles.name}>
            <T variant="label" style={{ flex: 1, fontSize: 15 }}>
              Show my name
            </T>
            <Switch accessibilityLabel="Show my name" value={named} onValueChange={setNamed} trackColor={{ true: colors.primary, false: '#8A87A3' }} thumbColor="#FFFFFF" />
          </View>
        ) : null}
      </ScrollView>
      <ActionBar>
        <Button variant="saffron" label={busy ? 'Preparing…' : 'Share my score'} disabled={busy} onPress={sharePicture} />
        <Button variant="ghost" height={46} label="Send a message with the app link" onPress={shareText} />
      </ActionBar>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  brand: { backgroundColor: colors.brand, paddingHorizontal: 20, paddingVertical: 14, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  name: { minHeight: 54, borderRadius: 16, backgroundColor: colors.surface, paddingHorizontal: 16, flexDirection: 'row', alignItems: 'center' },
});
