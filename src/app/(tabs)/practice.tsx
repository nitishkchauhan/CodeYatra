import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import Animated, { FadeIn, FadeInDown } from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ChallengeCard } from '@/components/ChallengeCard';
import { ProjectCards } from '@/components/ProjectCards';
import { TrackBadge } from '@/components/TrackBadge';
import { TrackRail } from '@/components/TrackRail';
import { Icon } from '@/components/ui/Icon';
import { T } from '@/components/ui/Text';
import { useToast } from '@/components/ui/Toast';
import { findStage, hasContent } from '@/content';
import { INTERVIEW } from '@/content/interview';
import { placementResults, scoreOf } from '@/content/placement';
import { quoteOfDay } from '@/content/quotes';
import { revisionModules } from '@/content/revision';
import { useT } from '@/i18n';
import { useProgress } from '@/state/progress';
import { card, colors } from '@/theme';

function Tile({ icon, title, note, onPress }: { icon: 'reset' | 'brain'; title: string; note: string; onPress: () => void }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${title}: ${note}`}
      onPress={onPress}
      style={({ pressed }) => [card, styles.tile, { transform: [{ scale: pressed ? 0.98 : 1 }] }]}>
      <Icon name={icon} size={24} color={colors.primary} />
      <T variant="label">{title}</T>
      <T variant="caption" numberOfLines={2}>
        {note}
      </T>
    </Pressable>
  );
}

const DIFFICULTY = {
  Easy: { bg: colors.successSoft, ink: '#166534' },
  Medium: { bg: colors.saffronSoft, ink: colors.saffronInk },
  Hard: { bg: colors.dangerSoft, ink: colors.dangerInk },
} as const;

export default function PracticeScreen() {
  const t = useT();
  const toast = useToast();
  const { state, today } = useProgress();
  const placement = placementResults(state.mockResults)[0];
  const [stageId, setStageId] = useState(state.stageId);
  const stage = findStage(stageId);

  return (
    <SafeAreaView edges={['top']} style={{ flex: 1, backgroundColor: colors.bg }}>
      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 32, gap: 14 }}>
        <Animated.View entering={FadeInDown.duration(320)} style={{ gap: 2 }}>
          <T variant="display" accessibilityRole="header">
            {t('practice')}
          </T>
          <T variant="bodySm" color="#6E6A88">
            Short challenges that sharpen each skill
          </T>
        </Animated.View>

        <Animated.View entering={FadeInDown.delay(40).duration(320)}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Open the code playground"
            onPress={() => router.push('/playground')}
            style={({ pressed }) => [styles.playground, { transform: [{ scale: pressed ? 0.98 : 1 }] }]}>
            <View style={styles.playIcon}>
              <Icon name="practice" size={24} color="#FFFFFF" />
            </View>
            <View style={{ flex: 1, gap: 2 }}>
              <T variant="heading" color="#FFFFFF">
                Code playground
              </T>
              <T variant="bodySm" color="#C8C3F5">
                Python, JavaScript or a live web page
              </T>
            </View>
            <Icon name="chevronRight" size={20} color="#C8C3F5" />
          </Pressable>
        </Animated.View>

        <Animated.View entering={FadeInDown.delay(60).duration(320)}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Mock tests: your placement score and timed tests by topic"
            onPress={() => router.push('/mock')}
            style={({ pressed }) => [styles.mock, { transform: [{ scale: pressed ? 0.98 : 1 }] }]}>
            <View style={styles.mockIcon}>
              <Icon d="M12 8v4l3 2 M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z" size={24} color="#16142B" strokeWidth={2.2} />
            </View>
            <View style={{ flex: 1, gap: 2 }}>
              <T variant="heading">Mock tests and placement score</T>
              <T variant="bodySm" color={colors.ink2}>
                {placement ? `Placement score ${scoreOf(placement)}/100 · timed tests by topic` : 'A score out of 100, and timed tests by topic'}
              </T>
            </View>
            <Icon name="chevronRight" size={20} color={colors.saffronInk} />
          </Pressable>
        </Animated.View>

        <Animated.View entering={FadeInDown.delay(65).duration(320)}>
          <ChallengeCard wide />
        </Animated.View>

        <Animated.View entering={FadeInDown.delay(70).duration(320)} style={{ flexDirection: 'row', gap: 10 }}>
          <Tile
            icon="reset"
            title="Revise"
            note={(() => {
              const n = revisionModules(state.mistakes, state.checkpoints).length;
              return n ? `${n} ${n === 1 ? 'module needs' : 'modules need'} revision` : 'Recall and review';
            })()}
            onPress={() => router.push('/revise')}
          />
          <Tile icon="brain" title="Interview prep" note={`${INTERVIEW.length} questions with answers`} onPress={() => router.push('/interview')} />
        </Animated.View>

        {(() => {
          const q = quoteOfDay(today);
          return (
            <View style={styles.quote} accessible accessibilityLabel={`${q.text} ${q.by}${q.source ? `, ${q.source}` : ''}`}>
              <T variant="bodySm" color={colors.ink} style={{ fontStyle: 'italic' }}>
                “{q.text}”
              </T>
              <T variant="caption">
                {q.by}
                {q.source ? ` · ${q.source}` : ''}
              </T>
              {q.action ? (
                <Pressable accessibilityRole="button" onPress={() => router.push(q.action!.to)} hitSlop={6}>
                  <T variant="labelSm" color={colors.primary}>
                    {q.action.label} →
                  </T>
                </Pressable>
              ) : null}
            </View>
          );
        })()}

        <Animated.View entering={FadeInDown.delay(80).duration(320)}>
          <ProjectCards />
        </Animated.View>

        <T variant="heading" style={{ marginTop: 4 }}>
          Challenges by language
        </T>
        <TrackRail value={stage.id} onChange={setStageId} />

        <Animated.View key={stage.id} entering={FadeIn.duration(220)} style={{ gap: 14 }}>
          <View style={[styles.summary, { backgroundColor: stage.soft }]}>
            <TrackBadge stage={stage} size={48} />
            <View style={{ flex: 1, gap: 2 }}>
              <T variant="kicker" color={stage.color} style={{ letterSpacing: 0.8 }}>
                {stage.section.toUpperCase()} · {stage.practice.length} CHALLENGES
              </T>
              <T variant="heading" style={{ fontSize: 18, lineHeight: 23 }}>
                {stage.name}
              </T>
              <T variant="bodySm" color={colors.ink2}>
                {stage.blurb}
              </T>
            </View>
          </View>

          {stage.practice.map((p, i) => {
            const available = hasContent(p.id);
            const done = !!state.completed[p.id];
            const diff = DIFFICULTY[p.difficulty];
            return (
              <Animated.View key={p.id} entering={FadeInDown.delay(60 + i * 60).duration(300)}>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={`${p.title}, ${p.kind}, ${p.difficulty}${available ? '' : ', coming soon'}${done ? ', completed' : ''}`}
                  onPress={() => {
                    if (!available) toast('This challenge is being written. Check back soon!');
                    else
                      router.push({
                        pathname: '/lesson/[id]',
                        params: { id: p.id },
                      });
                  }}
                  style={({ pressed }) => [styles.item, { transform: [{ scale: pressed ? 0.98 : 1 }] }]}>
                  <TrackBadge stage={stage} size={44} dimmed={!available} />
                  <View style={{ flex: 1, gap: 4 }}>
                    <T variant="label" color={available ? colors.ink : '#6E6A88'}>
                      {p.title}
                    </T>
                    <View
                      style={{
                        flexDirection: 'row',
                        alignItems: 'center',
                        gap: 6,
                      }}>
                      <T variant="caption" style={{ fontFamily: 'Figtree_600SemiBold' }}>
                        {p.kind}
                      </T>
                      <View style={[styles.diff, { backgroundColor: diff.bg }]}>
                        <T variant="labelSm" color={diff.ink} style={{ fontSize: 10 }}>
                          {p.difficulty}
                        </T>
                      </View>
                    </View>
                  </View>
                  {done ? (
                    <View style={[styles.badge, { backgroundColor: colors.successSoft }]}>
                      <Icon name="check" size={14} color={colors.success} strokeWidth={2.6} />
                    </View>
                  ) : available ? (
                    <View
                      style={[
                        styles.badge,
                        {
                          backgroundColor: colors.saffronSoft,
                          paddingHorizontal: 9,
                        },
                      ]}>
                      <T variant="labelSm" color={colors.saffronInk}>
                        +{p.xp} XP
                      </T>
                    </View>
                  ) : (
                    <T variant="labelSm" color={colors.ink3} style={{ fontSize: 11 }}>
                      {t('soon')}
                    </T>
                  )}
                </Pressable>
              </Animated.View>
            );
          })}
        </Animated.View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  tile: { flex: 1, padding: 14, gap: 6, borderRadius: 18, minHeight: 112 },
  quote: { borderLeftWidth: 3, borderLeftColor: colors.saffron, paddingLeft: 12, paddingVertical: 4, gap: 4 },
  mock: { borderRadius: 20, backgroundColor: colors.saffronSoft, borderWidth: 1, borderColor: '#FFD9A3', padding: 16, flexDirection: 'row', alignItems: 'center', gap: 12 },
  mockIcon: { width: 48, height: 48, borderRadius: 14, backgroundColor: colors.saffron, alignItems: 'center', justifyContent: 'center' },
  playground: {
    borderRadius: 20,
    backgroundColor: colors.hero,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  playIcon: {
    width: 48,
    height: 48,
    borderRadius: 14,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  summary: {
    borderRadius: 18,
    padding: 14,
    gap: 12,
    flexDirection: 'row',
    alignItems: 'center',
  },
  item: {
    ...card,
    borderRadius: 16,
    padding: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  diff: {
    height: 18,
    paddingHorizontal: 6,
    borderRadius: 9,
    justifyContent: 'center',
  },
  badge: {
    minWidth: 28,
    height: 28,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
