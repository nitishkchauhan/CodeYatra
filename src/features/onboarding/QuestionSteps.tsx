import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import Svg, { Circle, G, Path } from 'react-native-svg';

import { MarkShapes } from '@/components/Logo';
import { Yatri } from '@/components/Yatri';
import { CodeBlock } from '@/components/Code';
import { Button } from '@/components/ui/Button';
import { T } from '@/components/ui/Text';
import { LANGS, type Lang } from '@/content/paths';
import { LANG_NAME, type Interest, type Who, type Why, type Year } from '@/content/paths/recommend';
import { haptic } from '@/lib/haptics';
import { popIn } from '@/lib/motion';
import { colors, fonts } from '@/theme';

import { GOALS, LANG_SAMPLES, MAKES, SAMPLE_OUTPUT, WHO_STOPS, YEARS } from './data';
import { Frame, Pill, useMove } from './Frame';
import { MakeArt } from './MakeArt';

const ROAD = 'M40 17 C40 34 20 30 24 56 S110 110 100 148 S16 200 24 240 S110 294 100 332 S16 390 24 424 L24 446';

/* ---------- Where are you now ---------- */

export function WhoStep({
  name,
  who,
  year,
  onWho,
  onYear,
  onNext,
}: {
  name: string;
  who: Who | null;
  year: Year | null;
  onWho: (w: Who) => void;
  onYear: (y: Year) => void;
  onNext: () => void;
}) {
  const move = useMove(550);
  const [width, setWidth] = useState(320);
  const at = WHO_STOPS.find((s) => s.id === who);
  return (
    <Frame
      title={name.trim() ? `Where are you now, ${name.trim()}?` : 'Where are you now?'}
      sub="Tap your stop on the road."
      footer={
        <>
          {who === 'college' ? (
            <Animated.View entering={FadeInDown.duration(240)} style={{ marginBottom: 8, gap: 8 }}>
              <T variant="heading">Which year?</T>
              <View style={styles.row} accessibilityRole="radiogroup">
                {YEARS.map((y) => (
                  <Pill key={y.id} label={y.label} spoken={y.spoken} on={year === y.id} onPress={() => onYear(y.id)} />
                ))}
              </View>
            </Animated.View>
          ) : null}
          <Button variant="saffron" label="Continue" disabled={!who || (who === 'college' && !year)} onPress={onNext} />
        </>
      }>
      <View style={{ height: 470, marginTop: 8 }} accessibilityRole="radiogroup" onLayout={(e) => setWidth(e.nativeEvent.layout.width)}>
        <Svg width={140} height={470} style={StyleSheet.absoluteFill}>
          <Path d={ROAD} fill="none" stroke="#FFFFFF" strokeWidth={34} strokeLinecap="round" />
          <Path d={ROAD} fill="none" stroke={colors.primaryMuted} strokeWidth={3} strokeDasharray="2 13" strokeLinecap="round" />
        </Svg>
        {WHO_STOPS.map((s) => {
          const on = s.id === who;
          return (
            <Pressable
              key={s.id}
              accessibilityRole="radio"
              accessibilityState={{ checked: on }}
              accessibilityLabel={`${s.title}, ${s.sub}`}
              onPress={() => {
                haptic.tap();
                onWho(s.id);
              }}
              style={[styles.stop, { left: s.x, top: s.y, width: width - s.x }]}>
              <View style={[styles.stopDot, on && { backgroundColor: colors.saffron }]} />
              <View style={[styles.stopCard, on && { backgroundColor: colors.primary }]}>
                <T variant="heading" color={on ? '#FFFFFF' : colors.ink}>
                  {s.title}
                </T>
                <T variant="bodySm" color={on ? '#E4E1FF' : colors.ink2}>
                  {s.sub}
                </T>
              </View>
            </Pressable>
          );
        })}
        {/* The logo waits at the start of the road, then walks to the stop. */}
        <Animated.View
          pointerEvents="none"
          style={[styles.walker, { transform: [{ translateX: at ? at.x : width - 48 }, { translateY: at ? at.y + 12 : -34 }] }, move]}
          accessibilityElementsHidden
          importantForAccessibility="no-hide-descendants">
          <Svg width={48} height={48} viewBox="0 0 120 120">
            <Circle cx={60} cy={60} r={58} fill="#FFFFFF" />
            <G transform="translate(9 6) scale(0.86)">
              <MarkShapes />
            </G>
          </Svg>
        </Animated.View>
      </View>
    </Frame>
  );
}

/* ---------- Goal ---------- */

export function GoalStep({ goal, onGoal, onNext }: { goal: Why | null; onGoal: (g: Why) => void; onNext: () => void }) {
  const chosen = GOALS.find((g) => g.id === goal);
  return (
    <Frame title="Fill the blank with your goal" sub="You will fill code blanks like this in lessons too." footer={<Button variant="saffron" label="Continue" disabled={!goal} onPress={onNext} />}>
      <View style={styles.goalCode}>
        <Text style={styles.code}>my_goal =</Text>
        <View style={[styles.slot, chosen && styles.slotFull]} accessibilityLiveRegion="polite">
          {chosen ? (
            <Animated.Text key={chosen.id} entering={popIn()} style={[styles.code, { color: colors.code.string }]}>
              {`"${chosen.label}"`}
            </Animated.Text>
          ) : (
            <Text style={[styles.code, { color: '#B9B5E6' }]}>tap one below</Text>
          )}
        </View>
      </View>
      <View style={styles.tokens} accessibilityRole="radiogroup">
        {GOALS.map((g) => {
          const on = g.id === goal;
          return (
            <Pressable
              key={g.id}
              accessibilityRole="radio"
              accessibilityState={{ checked: on }}
              accessibilityLabel={g.label}
              onPress={() => {
                haptic.tap();
                onGoal(g.id);
              }}
              style={({ pressed }) => [styles.token, on ? styles.tokenUsed : null, pressed && { transform: [{ translateY: 2 }] }]}>
              <Text style={[styles.code, { fontSize: 15, color: on ? colors.ink2 : colors.ink }]}>{g.label}</Text>
            </Pressable>
          );
        })}
      </View>
      {chosen ? (
        <Animated.View key={chosen.id} entering={FadeInDown.duration(240)} style={styles.reply} accessibilityLiveRegion="polite">
          <Yatri size={52} mood="celebrate" />
          <View style={styles.bubble}>
            <T variant="body">{chosen.reply}</T>
          </View>
        </Animated.View>
      ) : null}
    </Frame>
  );
}

/* ---------- Language (placements) ---------- */

export function LangStep({ lang, onLang, onNext }: { lang: Lang; onLang: (l: Lang) => void; onNext: () => void }) {
  const s = LANG_SAMPLES[lang];
  return (
    <Frame
      title="Pick your language for coding rounds"
      sub="Same program, three languages. Tap to compare."
      footer={
        <>
          <T variant="bodySm" color={colors.ink2} style={{ textAlign: 'center', fontSize: 14 }}>
            Not sure? Python is the easiest start.
          </T>
          <Button variant="saffron" label={`Use ${LANG_NAME[lang]}`} onPress={onNext} />
        </>
      }>
      <View style={[styles.row, { marginTop: 18 }]} accessibilityRole="radiogroup">
        {LANGS.map((l) => (
          <Pill key={l} label={LANG_NAME[l]} on={l === lang} onPress={() => onLang(l)} />
        ))}
      </View>
      <View style={styles.sample}>
        <Animated.View key={lang} entering={FadeInDown.duration(220)} style={{ flex: 1 }}>
          <CodeBlock lines={s.lines} lang={s.code} />
        </Animated.View>
        <View style={styles.sampleOut}>
          <Text style={[styles.code, { fontSize: 15, color: colors.code.func }]}>Output: {SAMPLE_OUTPUT}</Text>
          <Text style={[styles.code, { fontSize: 15, color: '#B9B5E6' }]}>{s.lines.length} lines</Text>
        </View>
      </View>
      <T variant="body" style={{ marginTop: 16, fontSize: 16 }} accessibilityLiveRegion="polite">
        {s.why}
      </T>
    </Frame>
  );
}

/* ---------- What to make (other goals) ---------- */

export function MakeStep({ make, onMake, onNext }: { make: Interest | null; onMake: (m: Interest) => void; onNext: () => void }) {
  return (
    <Frame title="What would you love to make?" sub="Tap one to see it move." footer={<Button variant="saffron" label="Continue" disabled={!make} onPress={onNext} />}>
      <View style={styles.tiles} accessibilityRole="radiogroup">
        {MAKES.map((m) => {
          const on = m.id === make;
          return (
            <Pressable
              key={m.id}
              accessibilityRole="radio"
              accessibilityState={{ checked: on }}
              accessibilityLabel={`${m.title}, ${m.sub}`}
              onPress={() => {
                haptic.tap();
                onMake(m.id);
              }}
              style={({ pressed }) => [styles.tile, { backgroundColor: m.tint, borderColor: on ? colors.primary : m.tint }, pressed && { transform: [{ scale: 0.98 }] }]}>
              <MakeArt id={m.id} moving={on} />
              <View>
                <T variant="heading">{m.title}</T>
                <T variant="bodySm" color="#4A4766">
                  {m.sub}
                </T>
              </View>
            </Pressable>
          );
        })}
      </View>
    </Frame>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: 8 },
  stop: { position: 'absolute', height: 72, flexDirection: 'row', alignItems: 'center', gap: 12 },
  stopDot: { width: 48, height: 48, borderRadius: 24, borderWidth: 4, borderColor: '#FFFFFF', backgroundColor: colors.primary, boxShadow: '0 3px 10px rgba(45,35,120,0.2)' },
  stopCard: { flex: 1, minHeight: 60, justifyContent: 'center', paddingHorizontal: 14, paddingVertical: 8, borderRadius: 16, backgroundColor: colors.surface },
  walker: { position: 'absolute', left: 0, top: 0, width: 48, height: 48 },
  code: { fontFamily: fonts.monoMedium, fontSize: 17, color: colors.code.text },
  goalCode: { marginTop: 20, padding: 18, gap: 12, borderRadius: 22, backgroundColor: colors.code.bg, boxShadow: '0 14px 32px rgba(45,35,120,0.2)' },
  slot: { minHeight: 56, borderRadius: 14, borderWidth: 2, borderStyle: 'dashed', borderColor: colors.code.gutter, backgroundColor: colors.code.bar, alignItems: 'center', justifyContent: 'center' },
  slotFull: { borderStyle: 'solid', borderColor: colors.code.string, backgroundColor: '#1B3A3A' },
  tokens: { marginTop: 18, flexDirection: 'row', flexWrap: 'wrap', gap: 9 },
  token: { minHeight: 48, paddingHorizontal: 15, borderRadius: 14, justifyContent: 'center', backgroundColor: colors.surface, boxShadow: '0 3px 0 #D5D0EE' },
  tokenUsed: { backgroundColor: '#DDDAEA', boxShadow: 'none' },
  reply: { marginTop: 18, flexDirection: 'row', alignItems: 'flex-start', gap: 10 },
  bubble: { flex: 1, paddingHorizontal: 16, paddingVertical: 12, borderRadius: 18, borderTopLeftRadius: 4, backgroundColor: colors.surface },
  sample: { marginTop: 14, height: 292, borderRadius: 22, overflow: 'hidden', backgroundColor: colors.code.bg, boxShadow: '0 14px 32px rgba(45,35,120,0.2)' },
  sampleOut: { flexDirection: 'row', justifyContent: 'space-between', paddingHorizontal: 16, paddingVertical: 12, backgroundColor: colors.code.console },
  tiles: { marginTop: 18, flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', rowGap: 12 },
  tile: { width: '48.2%', borderRadius: 20, borderWidth: 3, paddingHorizontal: 12, paddingBottom: 12, paddingTop: 8, gap: 6 },
});
