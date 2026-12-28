import { StyleSheet, View } from 'react-native';

import { Hill } from './Hill';
import { T } from '@/components/ui/Text';
import { weeksText } from '@/content/placement';
import { colors, fonts } from '@/theme';

/** The dark card with the score, the weeks left and the hill, on Home and on the report. */
export function ScoreHero({ score, shown = score, first, weeks, walk }: { score: number; /** The number on screen while it counts up. */ shown?: number; first: number | null; weeks: number | null; walk?: boolean }) {
  return (
    <View style={hero.card}>
      <View style={hero.top}>
        <View accessible accessibilityLabel={`Placement score ${score} out of 100`} style={{ flex: 1 }}>
          <T variant="label" color={SOFT} style={{ fontSize: 15 }}>
            Placement score
          </T>
          <T style={hero.score}>
            {shown}
            <T style={hero.of}> / 100</T>
          </T>
        </View>
        {weeks !== null ? <WeeksChip weeks={weeks} /> : null}
      </View>
      <Hill score={score} first={first} walk={walk} style={{ marginTop: -18 }} />
    </View>
  );
}

function WeeksChip({ weeks }: { weeks: number }) {
  return (
    <View style={hero.weeks}>
      <T variant="label" color={colors.ink}>
        {weeksText(weeks)}
      </T>
    </View>
  );
}

/** Quiet text on the dark card. */
export const SOFT = '#DAD7F8';

export const hero = StyleSheet.create({
  card: { borderRadius: 24, backgroundColor: colors.hero, overflow: 'hidden' },
  top: { flexDirection: 'row', alignItems: 'flex-start', gap: 10, paddingTop: 18, paddingHorizontal: 20 },
  score: { fontFamily: fonts.display, fontSize: 56, lineHeight: 62, color: '#FFFFFF' },
  of: { fontFamily: fonts.display, fontSize: 20, color: SOFT },
  weeks: { minHeight: 36, justifyContent: 'center', paddingHorizontal: 12, borderRadius: 12, backgroundColor: colors.saffron },
});
