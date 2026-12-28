import { router } from 'expo-router';
import { View } from 'react-native';

import { Button } from './ui/Button';
import { T } from './ui/Text';
import { placementResults, PLACEMENT, scoreOf, weeksLeft } from '@/content/placement';
import { Hill } from '@/features/placement/Hill';
import { hero, ScoreHero, SOFT } from '@/features/placement/ScoreHero';
import { useProgress } from '@/state/progress';

export const startPlacement = () => router.push({ pathname: '/mock/[kind]', params: { kind: 'placement' } });

/** Home, for placement learners: an invite to the test, then the latest score with the weeks left. */
export function PlacementCard() {
  const { state, today } = useProgress();
  const results = placementResults(state.mockResults);

  if (!results.length) {
    return (
      <View style={hero.card}>
        <View style={{ paddingTop: 18, paddingHorizontal: 20, gap: 6 }}>
          <T variant="title" color="#FFFFFF" accessibilityRole="header">
            How ready are you for placements?
          </T>
          <T color={SOFT}>Take a {PLACEMENT.minutes} minute test. Get a score out of 100 and see what to study next.</T>
        </View>
        <Hill score={null} style={{ marginTop: -14 }} />
        <View style={{ padding: 16, paddingTop: 14, backgroundColor: '#4B3FD8' }}>
          <Button variant="saffron" height={52} label="Check my score" onPress={startPlacement} />
        </View>
      </View>
    );
  }

  const first = results.length > 1 ? scoreOf(results[results.length - 1]) : null;
  return (
    <View style={{ gap: 10 }}>
      <ScoreHero score={scoreOf(results[0])} first={first} weeks={weeksLeft(state.placementMonth, today)} />
      <View style={{ flexDirection: 'row', gap: 10 }}>
        <Button variant="outline" height={50} label="See my report" onPress={() => router.push('/placement')} style={{ flex: 1 }} />
        <Button variant="saffron" height={50} label="Take it again" onPress={startPlacement} style={{ flex: 1 }} />
      </View>
    </View>
  );
}
