// "Watch it": a 30 to 60 second animation of a hard idea, with play, pause, back and next, then one question.
// The films are data (src/content/films); this file draws any of them.
import { useEffect, useMemo, useRef, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import Animated, { FadeIn, FadeInDown, FadeOut, useReducedMotion, type CSSStyle } from 'react-native-reanimated';
import Svg, { Line, Polygon } from 'react-native-svg';
import type { ViewStyle } from 'react-native';

import { ActionBar, StepHeader } from './Shell';
import { AskBlock } from './V4';
import { CodeBlock } from '@/components/Code';
import { Glyph, Icon } from '@/components/ui/Icon';
import { T } from '@/components/ui/Text';
import type { WatchStep as Watch } from '@/content';
import { FILMS } from '@/content/films';
import { frameMs, STAGE_W, type Edge, type Frame, type Node, type Tone } from '@/content/films/stage';
import { haptic } from '@/lib/haptics';
import { useScreenActive } from '@/lib/motion';
import { colors, fonts } from '@/theme';

const MOVE = 480;
/** Height of one line in CodeBlock. */
const CODE_LINE = 24;
/** Boxes glide to their new place and colour. */
const travel: CSSStyle<ViewStyle> = { transitionProperty: ['transform', 'backgroundColor', 'borderColor', 'opacity', 'width', 'height'], transitionDuration: MOVE, transitionTimingFunction: 'ease-in-out' };

const TONES: Record<Tone, { bg: string; line: string; ink: string }> = {
  plain: { bg: colors.surface, line: '#CFCBE6', ink: colors.ink },
  active: { bg: colors.primary, line: colors.primary, ink: '#FFFFFF' },
  good: { bg: colors.successSoft, line: colors.success, ink: colors.successInk },
  bad: { bg: colors.dangerSoft, line: colors.danger, ink: colors.dangerInk },
  dim: { bg: colors.lineSoft, line: colors.line, ink: colors.ink3 },
  warm: { bg: colors.saffronSoft, line: colors.saffron, ink: colors.saffronInk },
};
const EDGE: Record<Tone, string> = { plain: '#8E89C4', active: colors.primary, good: colors.success, bad: colors.danger, dim: '#DAD7EA', warm: colors.saffron };

/** Bare words need darker colours than lines do, so they can be read. */
const LABEL: Record<Tone, string> = { plain: colors.ink2, active: colors.primary, good: colors.successInk, bad: colors.dangerInk, dim: colors.ink3, warm: colors.saffronInk };

/** One box on the stage. It keeps its place in the tree while its id stays, so it moves instead of blinking. */
function Piece({ n, k, still }: { n: Node; k: number; still: boolean }) {
  const t = TONES[n.tone ?? 'plain'];
  const at: ViewStyle = { position: 'absolute', left: 0, top: 0, width: n.w * k, height: n.h * k, transform: [{ translateX: n.x * k }, { translateY: n.y * k }] };
  const motion = still ? null : travel;
  const size = (s: number) => s * k;
  // Long text shrinks a little before it would be cut.
  const fit = Math.min(14, Math.max(9.5, (n.w - 6) / Math.max(1, n.text.length) / 0.61));
  if (n.shape === 'label') {
    return (
      <Animated.View entering={still ? undefined : FadeIn.duration(260)} exiting={still ? undefined : FadeOut.duration(160)} style={[at, styles.center, motion]}>
        <T style={{ fontFamily: fonts.bodySemibold, fontSize: size(12), lineHeight: size(17), color: n.tone && n.tone !== 'plain' ? LABEL[n.tone] : colors.ink2 }} numberOfLines={1}>
          {n.text}
        </T>
      </Animated.View>
    );
  }
  if (n.shape === 'panel') {
    return (
      <Animated.View entering={still ? undefined : FadeIn.duration(260)} exiting={still ? undefined : FadeOut.duration(160)} style={[at, { borderRadius: size(12), borderWidth: 1.5, borderStyle: 'dashed', borderColor: EDGE[n.tone ?? 'plain'], backgroundColor: n.tone === 'dim' ? 'transparent' : 'rgba(75,63,216,0.05)', paddingHorizontal: size(8), paddingTop: size(3) }, motion]}>
        <T style={{ fontFamily: fonts.bodySemibold, fontSize: size(11), lineHeight: size(15), color: n.tone && n.tone !== 'plain' ? LABEL[n.tone] : colors.ink2 }} numberOfLines={1}>
          {n.text}
        </T>
      </Animated.View>
    );
  }
  if (n.shape === 'ptr') {
    return (
      <Animated.View entering={still ? undefined : FadeIn.duration(260)} exiting={still ? undefined : FadeOut.duration(160)} style={[at, { alignItems: 'center' }, motion]}>
        <View style={{ width: 0, height: 0, borderLeftWidth: size(5), borderRightWidth: size(5), borderBottomWidth: size(7), borderLeftColor: 'transparent', borderRightColor: 'transparent', borderBottomColor: EDGE[n.tone ?? 'active'] }} />
        <T style={{ fontFamily: fonts.monoMedium, fontSize: size(12), lineHeight: size(17), color: EDGE[n.tone ?? 'active'] }} numberOfLines={1}>
          {n.text}
        </T>
      </Animated.View>
    );
  }
  return (
    <Animated.View entering={still ? undefined : FadeIn.duration(260)} exiting={still ? undefined : FadeOut.duration(160)} style={[at, motion]}>
      {n.sub !== undefined ? (
        <View style={{ position: 'absolute', top: size(-15), left: size(-20), right: size(-20), alignItems: 'center' }}>
          <T style={{ fontFamily: fonts.mono, fontSize: size(10), lineHeight: size(14), color: colors.ink3 }} numberOfLines={1}>
            {n.sub}
          </T>
        </View>
      ) : null}
      <Animated.View style={[styles.center, { flex: 1, borderRadius: n.shape === 'circle' ? size(n.w / 2) : size(9), borderWidth: 1.5, backgroundColor: t.bg, borderColor: t.line }, still ? null : tint]}>
        <T style={{ fontFamily: fonts.monoMedium, fontSize: size(fit), lineHeight: size(fit * 1.3), color: t.ink, textAlign: 'center' }} numberOfLines={1}>
          {n.text}
        </T>
      </Animated.View>
    </Animated.View>
  );
}
const tint: CSSStyle<ViewStyle> = { transitionProperty: ['backgroundColor', 'borderColor'], transitionDuration: MOVE };

/** Where the line from the middle of `a` to the middle of `b` leaves `a`. */
function rim(a: Node, b: Node) {
  const [ax, ay, bx, by] = [a.x + a.w / 2, a.y + a.h / 2, b.x + b.w / 2, b.y + b.h / 2];
  const [dx, dy] = [bx - ax, by - ay];
  const len = Math.hypot(dx, dy) || 1;
  if (a.shape === 'circle') return { x: ax + (dx / len) * (a.w / 2), y: ay + (dy / len) * (a.w / 2) };
  const s = Math.min(dx ? a.w / 2 / Math.abs(dx) : Infinity, dy ? a.h / 2 / Math.abs(dy) : Infinity);
  return { x: ax + dx * s, y: ay + dy * s };
}

function Arrow({ e, nodes, k, height, still }: { e: Edge; nodes: Map<string, Node>; k: number; height: number; still: boolean }) {
  const [a, b] = [nodes.get(e.from), nodes.get(e.to)];
  if (!a || !b) return null;
  const p = rim(a, b);
  const q = rim(b, a);
  const len = Math.hypot(q.x - p.x, q.y - p.y) || 1;
  const [ux, uy] = [(q.x - p.x) / len, (q.y - p.y) / len];
  const c = EDGE[e.tone ?? 'plain'];
  const tip = e.arrow === false ? q : { x: q.x - ux * 7, y: q.y - uy * 7 };
  return (
    <Animated.View key={`${p.x},${p.y},${q.x},${q.y}`} entering={still ? undefined : FadeIn.delay(MOVE - 160).duration(220)} style={StyleSheet.absoluteFill}>
      <Svg width={STAGE_W * k} height={height * k} viewBox={`0 0 ${STAGE_W} ${height}`}>
        <Line x1={p.x} y1={p.y} x2={tip.x} y2={tip.y} stroke={c} strokeWidth={e.tone && e.tone !== 'plain' && e.tone !== 'dim' ? 2.6 : 1.8} />
        {e.arrow === false ? null : <Polygon points={`${q.x},${q.y} ${q.x - ux * 9 - uy * 4.5},${q.y - uy * 9 + ux * 4.5} ${q.x - ux * 9 + uy * 4.5},${q.y - uy * 9 - ux * 4.5}`} fill={c} />}
      </Svg>
    </Animated.View>
  );
}

export function Stage({ frame, height, width, still }: { frame: Frame; height: number; width: number; still: boolean }) {
  const k = Math.min(1.3, width / STAGE_W);
  const nodes = useMemo(() => new Map(frame.nodes.map((n) => [n.id, n])), [frame]);
  // Panels go behind everything else; sorting by id keeps each box's place in the tree, so it can glide.
  const sorted = useMemo(() => [...frame.nodes].sort((a, b) => Number(b.shape === 'panel') - Number(a.shape === 'panel') || (a.id < b.id ? -1 : 1)), [frame]);
  return (
    <View style={{ width: STAGE_W * k, height: height * k, alignSelf: 'center' }} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      {(frame.edges ?? []).map((e) => (
        <Arrow key={`${e.from}>${e.to}`} e={e} nodes={nodes} k={k} height={height} still={still} />
      ))}
      {sorted.map((n) => (
        <Piece key={n.id} n={n} k={k} still={still} />
      ))}
    </View>
  );
}

export function WatchStep({ step, onDone, onMistake }: { step: Watch; onDone: () => void; onMistake: () => void }) {
  const film = FILMS[step.film];
  const still = useReducedMotion();
  const front = useScreenActive();
  const [at, setAt] = useState(0);
  const [playing, setPlaying] = useState(!still);
  const [seen, setSeen] = useState(false);
  const [width, setWidth] = useState(0);
  const [room, setRoom] = useState(0);
  const scroller = useRef<ScrollView>(null);
  const coder = useRef<ScrollView>(null);
  const last = film.frames.length - 1;
  const frame = film.frames[at];
  const running = playing && front && at < last;

  useEffect(() => {
    if (!running) return;
    const t = setTimeout(() => setAt((a) => Math.min(last, a + 1)), frameMs(frame));
    return () => clearTimeout(t);
  }, [running, frame, last]);

  // The question comes once the last frame has been up long enough to read, and then stays.
  useEffect(() => {
    if (seen || at !== last) return;
    const t = setTimeout(() => setSeen(true), still ? 0 : 1600);
    return () => clearTimeout(t);
  }, [at, last, seen, still]);
  useEffect(() => {
    if (!seen) return;
    const t = setTimeout(() => scroller.current?.scrollToEnd({ animated: !still }), 200);
    return () => clearTimeout(t);
  }, [seen, still]);

  // On a small phone long code would push the picture off the screen, so the code gets what is left and follows its own line.
  const codeAll = (film.code?.length ?? 0) * CODE_LINE + 20;
  const printed = Math.max(0, ...film.frames.map((f) => f.out?.length ?? 0));
  const spare = room - film.height * Math.min(1.3, width / STAGE_W) - (printed ? 32 + 18 * printed : 0) - 110;
  const codeBox = room > 0 && width > 0 ? Math.min(codeAll, Math.max(CODE_LINE * 3 + 20, spare)) : codeAll;
  useEffect(() => {
    if (frame.line && codeBox < codeAll) coder.current?.scrollTo({ y: Math.max(0, 10 + (frame.line - 0.5) * CODE_LINE - codeBox / 2), animated: !still });
  }, [frame, codeBox, codeAll, still]);

  const go = (i: number) => {
    haptic.tap();
    setPlaying(false);
    setAt(Math.max(0, Math.min(last, i)));
  };

  return (
    <View style={{ flex: 1 }}>
      <ScrollView ref={scroller} style={{ flex: 1 }} onLayout={(e) => setRoom(Math.max(room, e.nativeEvent.layout.height))} contentContainerStyle={styles.content}>
        <StepHeader kicker="WATCH IT" title={film.title} color={colors.primary} />
        {film.code ? (
          <ScrollView ref={coder} nestedScrollEnabled showsVerticalScrollIndicator={false} style={[styles.code, { height: codeBox }]}>
            <CodeBlock lines={film.code} lang={film.lang ?? 'python'} highlight={frame.line ? frame.line - 1 : null} />
          </ScrollView>
        ) : null}
        <View style={styles.stage} onLayout={(e) => setWidth(e.nativeEvent.layout.width - 2)}>
          {width > 0 ? <Stage frame={frame} height={film.height} width={width} still={still} /> : <View style={{ height: film.height }} />}
        </View>
        {printed ? (
          <View style={[styles.console, { minHeight: 20 + 18 * printed }]}>
            {frame.out?.length ? null : <T style={[styles.consoleText, { color: '#8F8BB8' }]}>Output</T>}
            {(frame.out ?? []).map((l, i) => (
              <T key={i} style={styles.consoleText}>
                {l}
              </T>
            ))}
          </View>
        ) : null}
        {seen ? (
          <Animated.View entering={still ? undefined : FadeInDown.duration(260)} style={{ gap: 8 }}>
            <T variant="kicker" color={colors.primary}>
              NOW YOU
            </T>
            <AskBlock ask={film.ask} onSolved={onDone} onMistake={onMistake} onFeedback={() => scroller.current?.scrollToEnd({ animated: !still })} />
          </Animated.View>
        ) : null}
      </ScrollView>
      <ActionBar>
        {/* The words stay above the controls, so they can be read however long the code is. They make room for the question at the end. */}
        {seen && at === last ? null : (
          <View style={styles.say} accessibilityLiveRegion="polite">
            <T variant="body" color={colors.ink} style={{ fontSize: 15, lineHeight: 22 }}>
              {frame.say}
            </T>
          </View>
        )}
        <View style={{ flexDirection: 'row', gap: 3 }} accessibilityRole="progressbar" accessibilityLabel={`Scene ${at + 1} of ${last + 1}`}>
          {film.frames.map((_, i) => (
            <View key={i} style={{ flex: 1, height: 4, borderRadius: 2, backgroundColor: i <= at ? colors.primary : colors.line }} />
          ))}
        </View>
        <View style={styles.controls}>
          <Pressable accessibilityRole="button" accessibilityLabel="Back one scene" disabled={at === 0} onPress={() => go(at - 1)} style={[styles.ctrl, at === 0 && styles.off]}>
            <Icon name="back" size={18} color={colors.ink} />
          </Pressable>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={at === last ? 'Watch again' : running ? 'Pause' : 'Play'}
            onPress={() => {
              haptic.tap();
              if (at === last) setAt(0);
              setPlaying(at === last || !playing);
            }}
            style={[styles.ctrl, styles.main]}>
            {running ? (
              <View style={{ flexDirection: 'row', gap: 4 }}>
                <View style={styles.bar} />
                <View style={styles.bar} />
              </View>
            ) : (
              <Glyph name="play" size={16} color="#FFFFFF" />
            )}
            <T variant="labelSm" color="#FFFFFF">
              {at === last ? 'Watch again' : running ? 'Pause' : 'Play'}
            </T>
          </Pressable>
          <Pressable accessibilityRole="button" accessibilityLabel="Next scene" disabled={at === last} onPress={() => go(at + 1)} style={[styles.ctrl, at === last && styles.off]}>
            <View style={{ transform: [{ rotate: '180deg' }] }}>
              <Icon name="back" size={18} color={colors.ink} />
            </View>
          </Pressable>
        </View>
      </ActionBar>
    </View>
  );
}

const styles = StyleSheet.create({
  content: { paddingHorizontal: 20, paddingTop: 8, paddingBottom: 24, gap: 12 },
  center: { alignItems: 'center', justifyContent: 'center' },
  code: { borderRadius: 14, backgroundColor: colors.code.bg, overflow: 'hidden' },
  stage: { borderRadius: 16, borderWidth: 1, borderColor: colors.line, backgroundColor: colors.surfaceTint, overflow: 'hidden' },
  console: { borderRadius: 12, backgroundColor: colors.code.console, paddingHorizontal: 12, paddingVertical: 10 },
  consoleText: { fontFamily: fonts.mono, fontSize: 13, lineHeight: 18, color: '#E6E3FF' },
  // Room for three lines, so the controls don't jump from scene to scene.
  say: { minHeight: 66, justifyContent: 'center' },
  controls: { flexDirection: 'row', gap: 10, justifyContent: 'center' },
  ctrl: { minWidth: 52, height: 48, borderRadius: 14, borderWidth: 1.5, borderColor: colors.line, backgroundColor: colors.surface, alignItems: 'center', justifyContent: 'center' },
  main: { flex: 1, flexDirection: 'row', gap: 8, backgroundColor: colors.primary, borderColor: colors.primary },
  bar: { width: 4, height: 14, borderRadius: 1, backgroundColor: '#FFFFFF' },
  off: { opacity: 0.4 },
});
