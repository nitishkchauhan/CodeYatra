import { router } from 'expo-router';
import { useCallback, useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, Share, StyleSheet, View } from 'react-native';
import Animated from 'react-native-reanimated';

import { Stone } from './Stone';
import { LearnerSheet } from '@/components/LearnerSheet';
import { Button } from '@/components/ui/Button';
import { ScreenHeader } from '@/components/ui/ScreenHeader';
import { T } from '@/components/ui/Text';
import { compareText, longDay, minutesText, nth, WEEKLY } from '@/content/weekly';
import { ActionBar } from '@/features/lesson/Shell';
import { hero, SOFT } from '@/features/placement/ScoreHero';
import { PLAY_URL } from '@/lib/community';
import { stepIn } from '@/lib/motion';
import { track } from '@/lib/telemetry';
import { rowsToShow, weeklyRanking, type RankRow } from '@/lib/weeklyRanking';
import { useAccount } from '@/state/account';
import { useProgress } from '@/state/progress';
import { card, colors } from '@/theme';

const inviteFriend = () =>
  Share.share({ message: `Take the CodeYatra Sunday challenge with me. We both get the same ${WEEKLY.count} questions, so we can see who is ahead. ${PLAY_URL}` }).catch(() => {});

/** From 9 PM on Sunday: the learner's place, everyone near them, and the way to the answers. */
export function Ranking({ day }: { day: string }) {
  const progress = useProgress();
  const { session, enabled } = useAccount();
  const me = session?.user.id ?? null;
  const result = progress.state.weekly[day];
  const [rows, setRows] = useState<RankRow[] | null>(null);
  const [state, setState] = useState<'loading' | 'failed' | 'ready'>('loading');
  const [selected, setSelected] = useState<RankRow | null>(null);
  const save = useRef(progress.updateWeekly);

  const load = useCallback(async () => {
    const all = await weeklyRanking(day);
    if (!all) return setState('failed');
    setRows(all);
    setState('ready');
    const mine = all.find((r) => r.user_id === me);
    // The stone keeps the place, so it is there without internet too.
    if (mine) save.current(day, { sent: true, place: mine.place, of: mine.took_part });
  }, [day, me]);
  useEffect(() => {
    if (!me) return;
    track('weekly_ranking');
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void load();
  }, [me, load]);

  const mine = rows?.find((r) => r.user_id === me);
  const place = mine?.place ?? result.place;
  const of = mine?.took_part ?? result.of ?? 0;
  const solo = of === 1;
  // In the lower half the card leads with the score, not the place.
  const low = !!place && place > 3 && place > of / 2;
  const scoreLine = `${result.score} of ${WEEKLY.count}`;
  const time = minutesText(result.seconds);
  const [title, line1, line2] = !place
    ? [scoreLine, `Finished in ${time}`, '']
    : solo
      ? ['Just you', 'Nobody else took it this time', `${scoreLine} in ${time}`]
      : low
        ? [scoreLine, `${of} students took it`, `You finished in ${time}`]
        : [nth(place), `of ${of} students`, `${scoreLine} in ${time}`];
  const shown = rows && me ? rowsToShow(rows, me) : [];

  return (
    <>
      <ScreenHeader title="Ranking" close />
      <ScrollView style={{ flex: 1 }} contentContainerStyle={{ padding: 20, paddingTop: 4, gap: 14 }}>
        <Animated.View entering={stepIn()} style={[hero.card, styles.top]}>
          <View style={{ flex: 1, gap: 2 }}>
            <T variant="label" color={SOFT} style={{ fontSize: 15 }}>
              {longDay(day)}
            </T>
            <T variant="display" color="#FFFFFF" accessibilityRole="header" adjustsFontSizeToFit numberOfLines={1} style={{ fontSize: 38, lineHeight: 46 }}>
              {title}
            </T>
            <T color={SOFT}>
              {line1}
              {line2 ? `\n${line2}` : ''}
            </T>
          </View>
          <Stone day={day} result={{ ...result, place, of }} width={88} />
        </Animated.View>

        <T variant="heading" style={{ fontSize: 17, lineHeight: 24 }}>
          {compareText(day, progress.state.weekly)}
        </T>

        {!enabled ? (
          <T color={colors.ink2}>The ranking needs an account, and accounts are not switched on in this version of the app.</T>
        ) : !session ? (
          <View style={[card, { padding: 16, gap: 8 }]}>
            <T variant="heading">Sign in for the next ranking</T>
            <T color={colors.ink2}>Your stone is safe on this phone. With an account you also see how other students did.</T>
            <Button label="Sign in" height={48} onPress={() => router.push('/account')} style={{ marginTop: 4 }} />
          </View>
        ) : state === 'loading' ? (
          <ActivityIndicator color={colors.primary} style={{ marginTop: 24 }} />
        ) : state === 'failed' ? (
          <View style={[card, { padding: 16, gap: 10 }]}>
            <T>The ranking could not be loaded. Check your internet.</T>
            <Button
              variant="outline"
              height={48}
              label="Try again"
              onPress={() => {
                setState('loading');
                void load();
              }}
            />
          </View>
        ) : solo ? (
          <View style={[card, { padding: 16, gap: 8 }]}>
            <T variant="heading">Bring a friend next Sunday</T>
            <T color={colors.ink2}>You both get the same questions, so you can see who is ahead.</T>
            <Button variant="outline" height={48} label="Invite a friend" onPress={inviteFriend} style={{ marginTop: 4 }} />
          </View>
        ) : (
          <>
            {!mine ? <T color={colors.ink2}>Your result did not reach the ranking before 9 PM, so you are not in this list. Your stone is safe.</T> : null}
            {shown.length ? (
              <View style={[card, { overflow: 'hidden' }]}>
                {shown.map((r, i) => {
                  const my = r.user_id === me;
                  // The first row after places that are left out.
                  const gap = i > 0 && r.place > i + 1 && shown[i - 1].place <= i;
                  return (
                    <Pressable
                      key={r.user_id}
                      accessibilityRole="button"
                      accessibilityLabel={`${nth(r.place)}, ${r.display_name}${my ? ' (you)' : ''}, ${r.score} of ${WEEKLY.count} in ${minutesText(r.seconds)}${my ? '' : ', open profile'}`}
                      disabled={my}
                      onPress={() => setSelected(r)}
                      style={({ pressed }) => [styles.row, i > 0 && (gap ? styles.gap : styles.line), my && { backgroundColor: '#E4E1FF' }, pressed && { backgroundColor: colors.lineSoft }]}>
                      <View style={[styles.place, r.place <= 3 && { backgroundColor: '#FFD9A0' }]}>
                        <T variant="label">{r.place}</T>
                      </View>
                      <T variant="label" numberOfLines={1} style={{ flex: 1, fontSize: 15 }}>
                        {my ? 'You' : r.display_name}
                      </T>
                      <T variant="label" style={{ fontSize: 15 }}>
                        {r.score} of {WEEKLY.count}
                      </T>
                      <T color={colors.ink2} style={{ width: 40, textAlign: 'right' }}>
                        {minutesText(r.seconds)}
                      </T>
                    </Pressable>
                  );
                })}
              </View>
            ) : (
              <T color={colors.ink2}>Nobody is in this ranking.</T>
            )}
            {shown.some((r) => r.user_id !== me) ? <T variant="caption" style={{ fontSize: 13 }}>Tap a student to report or block them.</T> : null}
          </>
        )}
      </ScrollView>
      <ActionBar>
        <View style={{ flexDirection: 'row', gap: 10 }}>
          <Button variant="outline" label="See answers" onPress={() => router.push({ pathname: '/weekly/answers', params: { day } })} style={{ flex: 1 }} />
          <Button variant="saffron" label="Share my stone" onPress={() => router.push({ pathname: '/weekly/share', params: { day } })} style={{ flex: 1 }} />
        </View>
      </ActionBar>
      {selected ? (
        <LearnerSheet
          key={selected.user_id}
          learner={{ ...selected, week_xp: 0, note: `${selected.score} of ${WEEKLY.count} in ${minutesText(selected.seconds)}` }}
          onClose={() => setSelected(null)}
          onBlocked={(id) => setRows((all) => all && all.filter((r) => r.user_id !== id))}
        />
      ) : null}
    </>
  );
}

const styles = StyleSheet.create({
  top: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 18, paddingHorizontal: 20 },
  row: { minHeight: 56, flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 14 },
  line: { borderTopWidth: 1, borderTopColor: colors.line },
  /** Places are left out between this row and the one above. */
  gap: { borderTopWidth: 3, borderTopColor: colors.primaryMuted, borderStyle: 'dashed' },
  place: { minWidth: 32, height: 32, borderRadius: 10, paddingHorizontal: 6, backgroundColor: colors.primarySoft, alignItems: 'center', justifyContent: 'center' },
});
