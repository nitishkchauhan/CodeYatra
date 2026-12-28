import { Redirect, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Button } from '@/components/ui/Button';
import { ScreenHeader } from '@/components/ui/ScreenHeader';
import { T } from '@/components/ui/Text';
import { longDay, plusDays, stonePlace, WEEKLY } from '@/content/weekly';
import { ActionBar } from '@/features/lesson/Shell';
import { hero, SOFT } from '@/features/placement/ScoreHero';
import { SwitchRow } from '@/features/weekly/AlertSwitch';
import { Road } from '@/features/weekly/Stone';
import { PLAY_URL } from '@/lib/community';
import { useSharePicture } from '@/lib/sharePicture';
import { useProgress } from '@/state/progress';
import { colors, fonts } from '@/theme';

/** A picture of one Sunday stone for WhatsApp. It never shows the wrong answers, and a place only for the first three. */
export default function ShareStone() {
  const { day } = useLocalSearchParams<{ day: string }>();
  const { state } = useProgress();
  const firstName = state.name.trim().split(/\s+/)[0];
  const [named, setNamed] = useState(!!firstName);
  const result = state.weekly[day];
  const score = result?.score ?? 0;
  const { shot, busy, sharePicture, shareText } = useSharePicture(`I got ${score} of ${WEEKLY.count} in the CodeYatra Sunday challenge. Join me next Sunday: ${PLAY_URL}`, 'share_stone', 'Share your stone');
  if (!result) return <Redirect href="/" />;

  const place = stonePlace(result);
  const up = score - (state.weekly[plusDays(day, -7)]?.score ?? score);
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.bg }}>
      <ScreenHeader title="Share your stone" subtitle="Your wrong answers are never on the card" close />
      <ScrollView contentContainerStyle={{ padding: 16, paddingTop: 8, gap: 14 }}>
        <View ref={shot} collapsable={false} style={[hero.card, { borderRadius: 0 }]}>
          <View style={{ paddingTop: 20, paddingHorizontal: 20 }}>
            <T variant="label" color={SOFT} style={{ fontSize: 16, lineHeight: 22 }} numberOfLines={1}>
              {named && firstName ? `${firstName}’s` : 'My'} Sunday challenge
            </T>
            <T variant="display" color="#FFFFFF" style={{ fontSize: 40, lineHeight: 48 }}>
              {score} of {WEEKLY.count}
            </T>
            <T variant="label" color={colors.tealLight} style={{ fontSize: 15, lineHeight: 21 }}>
              {place ? `${place} of ${result.of} students` : up > 0 ? `Up ${up} since last Sunday` : longDay(day)}
            </T>
          </View>
          <Road height={176} stones={[{ day, result, x: 212, scale: 1.5 }]} logoX={176} label="Your stone on the road" style={{ marginTop: -16 }} />
          <View style={styles.brand}>
            <T style={{ fontFamily: fonts.display, fontSize: 18, color: '#FFFFFF' }}>
              Code<T style={{ fontFamily: fonts.display, fontSize: 18, color: colors.saffron }}>Yatra</T>
            </T>
            <T color={SOFT}>Join me next Sunday</T>
          </View>
        </View>
        {firstName ? <SwitchRow label="Show my name" value={named} onChange={setNamed} /> : null}
      </ScrollView>
      <ActionBar>
        <Button variant="saffron" label={busy ? 'Preparing…' : 'Share my stone'} disabled={busy} onPress={sharePicture} />
        <Button variant="ghost" height={46} label="Send a message with the app link" onPress={shareText} />
      </ActionBar>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  brand: { backgroundColor: colors.brand, paddingHorizontal: 20, paddingVertical: 14, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
});
