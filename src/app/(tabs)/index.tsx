import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ChallengeCard } from '@/components/ChallengeCard';
import { DailyCards } from '@/components/DailyCards';
import { ForYouCard } from '@/components/ForYouCard';
import { ModulePath } from '@/components/ModulePath';
import { MyPathCard } from '@/components/MyPathCard';
import { PlacementCard } from '@/components/PlacementCard';
import { ReviewCard, useRevisionCount } from '@/components/ReviewCard';
import { StageSheet } from '@/components/StageSheet';
import { SundayCard } from '@/components/SundayCard';
import { TrackBadge } from '@/components/TrackBadge';
import { TrackRail } from '@/components/TrackRail';
import { Yatri } from '@/components/Yatri';
import { Button } from '@/components/ui/Button';
import { alpha, GlassCard } from '@/components/ui/Glass';
import { Glyph } from '@/components/ui/Icon';
import { Ring } from '@/components/ui/Progress';
import { T } from '@/components/ui/Text';
import { useToast } from '@/components/ui/Toast';
import { findStage, stageLessonStatuses, stageProgress, type LessonStatus } from '@/content';
import { pathStageIds, suggestionFor } from '@/content/paths/recommend';
import { wantsPlacement } from '@/content/placement';
import { weeklyPhase } from '@/content/weekly';
import { greetingKey, useT } from '@/i18n';
import { useNow } from '@/lib/useNow';
import { useProgress } from '@/state/progress';
import { glass } from '@/theme';

const fmt = (n: number) => n.toLocaleString('en-IN');
/** Width of a card in the swipeable Today row. */
const TODAY_W = 270;

export default function LearnScreen() {
  const t = useT();
  const toast = useToast();
  const { state, todayXp, streak, setStage } = useProgress();
  const [sheet, setSheet] = useState(false);
  const revision = useRevisionCount();

  const stage = findStage(state.stageId);
  const statuses = stageLessonStatuses(stage, state.completed);
  const { pct } = stageProgress(stage, state.completed);
  const currentUnit = stage.units.find((u) => u.lessons.some((l) => statuses.get(l.id) === 'current'));
  const currentLesson = currentUnit?.lessons.find((l) => statuses.get(l.id) === 'current');
  const placement = wantsPlacement(state);
  // The questions are for placement students. The card leads Home while there is something to take or see, and waits lower down on other days.
  const phase = weeklyPhase(useNow(60_000), state.weekly, state.weeklyRun);
  const sunday = placement || Object.keys(state.weekly).length > 0 || state.weeklyRun ? (phase.is === 'week' ? 'later' : 'first') : null;
  // The placement card already leads to the test, so the same idea isn't suggested twice.
  const suggestion = suggestionFor(state.about, state.pathId);
  const forYou = suggestion && !(placement && suggestion.id === 'mock');
  const goal = state.dailyGoal;
  const goalMet = todayXp >= goal;
  const name = state.name || 'Explorer';
  const goalNote = goalMet
    ? 'Goal reached. Great work today!'
    : goal - todayXp <= 30
      ? 'One lesson is enough to reach it'
      : `About ${Math.ceil((goal - todayXp) / 25)} lessons to reach it`;

  const open = (id: string, status: LessonStatus) => {
    if (status === 'soon') toast('This lesson is being written. Check back soon!');
    else if (status === 'locked') toast(`Finish “${currentLesson?.title ?? 'the current module'}” first. Modules unlock in order.`);
    else router.push({ pathname: '/lesson/[id]', params: { id } });
  };

  return (
    <View style={{ flex: 1 }}>
      <SafeAreaView edges={['top']} style={{ flex: 1 }}>
        <ScrollView contentContainerStyle={styles.content}>
          <Animated.View entering={FadeInDown.duration(320)} style={styles.header}>
            <View style={{ flex: 1 }}>
              <T variant="caption" color={glass.text2} style={{ fontSize: 13 }}>
                {t(greetingKey(new Date().getHours()))}
              </T>
              <T variant="title" color={glass.text} numberOfLines={1}>
                {name}
              </T>
            </View>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={`${t('dailyGoal')}: ${Math.min(todayXp, 999)} of ${goal} XP. ${goalNote}`}
              onPress={() => toast(`${t('dailyGoal')} ${Math.min(todayXp, 999)} / ${goal} XP · ${goalNote}`)}
              style={[styles.chip, { paddingHorizontal: 4 }]}>
              {/* Just the ring, so the name still fits on 360 px phones; the numbers are in the tap message and label. */}
              <View style={{ alignItems: 'center', justifyContent: 'center' }}>
                <Ring value={todayXp / goal} size={30} stroke={4} color={goalMet ? glass.violet : '#FF9F1C'} track={glass.track} />
                <View style={{ position: 'absolute' }}>
                  <Glyph name={goalMet ? 'star' : 'bolt'} size={12} color={goalMet ? glass.violet : '#E07B00'} />
                </View>
              </View>
            </Pressable>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={`${streak} day streak`}
              onPress={() => toast(todayXp > 0 ? 'Streak safe for today' : 'Finish a lesson today to keep your streak')}
              style={styles.chip}>
              <Glyph name="flame" size={18} color={todayXp > 0 ? glass.saffron : '#FDBA74'} />
              <T variant="label" color={glass.text}>
                {streak}
              </T>
            </Pressable>
            <Pressable accessibilityRole="button" accessibilityLabel={`${fmt(state.xp)} XP`} onPress={() => router.push('/leaderboard')} style={styles.chip}>
              <Glyph name="bolt" size={18} color={glass.violetLight} />
              <T variant="label" color={glass.text}>
                {fmt(state.xp)}
              </T>
            </Pressable>
          </Animated.View>

          {sunday === 'first' ? (
            <Animated.View entering={FadeInDown.delay(30).duration(320)}>
              <SundayCard />
            </Animated.View>
          ) : null}

          {placement ? (
            <Animated.View entering={FadeInDown.delay(40).duration(320)}>
              <PlacementCard />
            </Animated.View>
          ) : null}

          <Animated.View entering={FadeInDown.delay(60).duration(320)} style={{ gap: 10 }}>
            <TrackRail glass first={pathStageIds(state.pathId)} value={stage.id} onChange={setStage} onMore={() => setSheet(true)} />
          </Animated.View>

          <Animated.View entering={FadeInDown.delay(120).duration(320)}>
            <GlassCard strong radius={24} tint={alpha(stage.color, 0.16)} style={styles.hero}>
              <View style={styles.heroTop}>
                <TrackBadge stage={stage} size={40} />
                <View style={{ flex: 1 }}>
                  <T variant="kicker" color={glass.violet} numberOfLines={1}>
                    {stage.section.toUpperCase()} · {stage.audience.toUpperCase()}
                  </T>
                  <T variant="heading" color={glass.text} style={{ fontSize: 18 }}>
                    {stage.name}
                  </T>
                </View>
                <View style={{ alignItems: 'center', justifyContent: 'center' }}>
                  <Ring value={pct / 100} color={glass.violet} track={glass.track} size={48} />
                  <T variant="labelSm" color={glass.text} style={{ position: 'absolute', fontSize: 11 }}>
                    {pct}%
                  </T>
                </View>
              </View>

              <View style={styles.heroBody}>
                <View style={{ flex: 1, gap: 6 }}>
                  {currentLesson && currentUnit ? (
                    <>
                      <T variant="kicker" color={glass.saffron}>
                        {`MODULE ${stage.units.indexOf(currentUnit) + 1} · ${currentUnit.title.toUpperCase()}`}
                      </T>
                      <T variant="title" color={glass.text}>
                        {currentLesson.title}
                      </T>
                      <T variant="bodySm" color={glass.text2}>
                        {currentLesson.meta}
                      </T>
                    </>
                  ) : (
                    <>
                      <T variant="kicker" color={glass.saffron}>
                        ALL CAUGHT UP
                      </T>
                      <T variant="title" color={glass.text}>
                        New {stage.short} lessons are on the way
                      </T>
                      <T variant="bodySm" color={glass.text2}>
                        Keep your streak with a practice challenge.
                      </T>
                    </>
                  )}
                </View>
                <Yatri size={78} bob interactive mood={currentLesson ? 'happy' : 'celebrate'} />
              </View>

              {currentLesson && currentUnit ? (
                <Button
                  variant="saffron"
                  label={stage.units.indexOf(currentUnit) === 0 && currentUnit.lessons.indexOf(currentLesson) === 0 && pct === 0 ? t('startLesson') : t('continueLesson')}
                  icon={(c) => <Glyph name="play" size={18} color={c} />}
                  height={52}
                  onPress={() => open(currentLesson.id, 'current')}
                />
              ) : (
                <Button variant="saffron" label={t('startPractice')} height={52} onPress={() => router.navigate('/practice')} />
              )}
            </GlassCard>
          </Animated.View>

          <Animated.View entering={FadeInDown.delay(180).duration(320)} style={{ gap: 8 }}>
            <T variant="heading" color={glass.text} style={{ paddingHorizontal: 2 }}>
              Today
            </T>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              snapToInterval={TODAY_W + 10}
              decelerationRate="fast"
              style={{ marginHorizontal: -16, flexGrow: 0 }}
              contentContainerStyle={{ paddingHorizontal: 16, gap: 10, alignItems: 'stretch' }}>
              <View style={{ width: TODAY_W }}>
                <MyPathCard style={{ flex: 1 }} />
              </View>
              <View style={{ width: TODAY_W }}>
                <ChallengeCard />
              </View>
              {revision.due || revision.weak ? (
                <View style={{ width: TODAY_W }}>
                  <ReviewCard style={{ flex: 1 }} />
                </View>
              ) : null}
              {forYou ? (
                <View style={{ width: TODAY_W }}>
                  <ForYouCard style={{ flex: 1 }} />
                </View>
              ) : null}
              <View style={{ width: TODAY_W + 30 }}>
                <DailyCards style={{ flex: 1 }} />
              </View>
            </ScrollView>
          </Animated.View>

          {sunday === 'later' ? <SundayCard /> : null}

          <View style={styles.unitHead}>
            <T variant="heading" color={glass.text}>
              Your journey
            </T>
            <T variant="labelSm" color={glass.text3}>
              {stage.units.length} modules
            </T>
          </View>
          <ModulePath stage={stage} statuses={statuses} completed={state.completed} upNext={t('upNext')} onOpen={open} />
        </ScrollView>
      </SafeAreaView>
      <StageSheet visible={sheet} onClose={() => setSheet(false)} />
    </View>
  );
}

const styles = StyleSheet.create({
  content: { padding: 16, paddingBottom: 40, gap: 14 },
  header: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  chip: {
    minHeight: 40,
    paddingHorizontal: 12,
    borderRadius: 20,
    backgroundColor: glass.fill,
    borderWidth: 1,
    borderColor: glass.border,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  hero: { padding: 16, gap: 14 },
  heroTop: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  heroBody: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  unitHead: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline', paddingHorizontal: 2, marginTop: 6 },
});
