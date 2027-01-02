import { ScrollView, StyleSheet, View } from 'react-native';

import { T } from '@/components/ui/Text';
import type { MockQuestion } from '@/content/mockBank';
import { tablesIn } from '@/content/sqlFixture';
import { card, colors, fonts } from '@/theme';

/** The sample tables that an SQL question is about. Without them, nobody could work out the answer. */
export function SampleTables({ q }: { q: MockQuestion }) {
  if (q.lang !== 'sql' || !q.code) return null;
  return (
    <>
      {tablesIn(q.code).map((t) => (
        <View key={t.name} style={[card, styles.card]}>
          <T variant="labelSm" color={colors.primary} style={styles.name}>
            {t.name}
          </T>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 6 }}>
            {/* Column by column, so every column is as wide as its longest cell. */}
            {t.head.map((h, c) => (
              <View key={h}>
                {[h, ...t.rows.map((r) => r[c])].map((cell, r) => (
                  <View key={r} style={[styles.cell, r === 0 && styles.head, r % 2 === 0 && r > 0 && styles.even]}>
                    <T style={[styles.text, r === 0 && styles.headText]} color={cell === 'NULL' ? colors.ink3 : colors.ink}>
                      {cell}
                    </T>
                  </View>
                ))}
              </View>
            ))}
          </ScrollView>
        </View>
      ))}
    </>
  );
}

const styles = StyleSheet.create({
  card: { paddingVertical: 10, paddingHorizontal: 0, gap: 6, overflow: 'hidden' },
  name: { fontFamily: fonts.monoMedium, fontSize: 13, paddingHorizontal: 12 },
  cell: { height: 24, justifyContent: 'center', paddingHorizontal: 3.5 },
  head: { backgroundColor: colors.primarySoft },
  even: { backgroundColor: colors.surfaceTint },
  text: { fontSize: 11, lineHeight: 16 },
  headText: { fontFamily: fonts.bodySemibold },
});
