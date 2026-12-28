import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import Svg, { G, Path, Text as SvgText } from 'react-native-svg';

import { LogoMark } from '@/components/Logo';
import { shortDay, stonePlace, WEEKLY, type WeeklyResult } from '@/content/weekly';
import { colors, fonts } from '@/theme';

const BODY = 'M4 84 V32 a28 28 0 0 1 56 0 V84z';
const CAP = 'M4 36 V32 a28 28 0 0 1 56 0 V36z';
export const capColor = (score: number) => (score >= WEEKLY.good ? colors.tealLight : colors.saffron);

const Line = ({ y, size, children, soft, fill }: { y: number; size: number; children: string; soft?: boolean; fill?: string }) => (
  <SvgText x={32} y={y} textAnchor="middle" fontFamily={soft ? fonts.bodySemibold : fonts.display} fontSize={size} fill={fill ?? (soft ? colors.ink2 : colors.ink)}>
    {children}
  </SvgText>
);

/** A kilometre stone for one Sunday, 64 × 84, drawn from its top left corner. For use inside an <Svg>. */
function StoneShape({ day, result }: { day: string; result: WeeklyResult }) {
  const place = stonePlace(result);
  return (
    <>
      <Path d={BODY} fill="#FFFFFF" />
      <Path d={CAP} fill={capColor(result.score)} />
      {place ? (
        <Line y={28} size={14}>
          {place}
        </Line>
      ) : null}
      <Line y={59} size={19}>{`${result.score}/${WEEKLY.count}`}</Line>
      <Line y={76} size={12.5} soft>
        {shortDay(day)}
      </Line>
    </>
  );
}

/** What a screen reader says for a stone. */
export const stoneLabel = (day: string, r: WeeklyResult) => `${r.score} of ${WEEKLY.count} on ${shortDay(day)}${stonePlace(r) ? `, ${stonePlace(r)} place` : ''}`;

export function Stone({ day, result, width = 64 }: { day: string; result: WeeklyResult; width?: number }) {
  return (
    <View accessible accessibilityRole="image" accessibilityLabel={stoneLabel(day, result)} style={{ width, height: (width * 84) / 64 }}>
      <Svg width="100%" height="100%" viewBox="0 0 64 84">
        <StoneShape day={day} result={result} />
      </Svg>
    </View>
  );
}

/** A stone without writing, for lists and the legend. */
export function PlainStone({ cap = colors.saffron, top, width = 36 }: { cap?: string; top?: string; width?: number }) {
  return (
    <Svg width={width} height={(width * 86) / 66} viewBox="-1 0 66 86">
      <Path d={BODY} fill="#FFFFFF" stroke="#CBC6EE" strokeWidth={2} />
      <Path d={CAP} fill={cap} />
      {top ? (
        <Line y={28} size={16}>
          {top}
        </Line>
      ) : null}
    </Svg>
  );
}

const W = 350;
const LOGO = 38;

/** The road on the dark cards: hills, the stones on it and the logo walking past. */
export function Road({ height, stones, next, logoX, label, style }: { height: number; stones: { day: string; result: WeeklyResult; x: number; scale?: number }[]; /** The dashed stone still to earn. */ next?: { day: string; now: boolean }; logoX: number; label: string; style?: StyleProp<ViewStyle> }) {
  const ground = height - 48;
  const foot = height - 44;
  return (
    <View accessible accessibilityRole="image" accessibilityLabel={label} style={[{ width: '100%', aspectRatio: W / height }, style]}>
      <Svg width="100%" height="100%" viewBox={`0 0 ${W} ${height}`}>
        <Path d={`M0 ${ground - 32} C60 ${ground - 68} 110 ${ground - 44} 170 ${ground - 70} S290 ${ground - 88} ${W} ${ground - 62} V${height} H0z`} fill="#332C86" />
        <Path d={`M0 ${ground} H${W} V${height} H0z`} fill={colors.primary} />
        <Path d={`M0 ${ground + 24} H${W}`} stroke="#A9A2F0" strokeWidth={3} strokeDasharray="16 14" />
        {stones.map(({ day, result, x, scale = 1 }) => (
          <G key={day} transform={`translate(${x} ${foot - 84 * scale}) scale(${scale})`}>
            <StoneShape day={day} result={result} />
          </G>
        ))}
        {next ? (
          <G transform={`translate(276 ${foot - 84})`}>
            <Path d={BODY} fill={next.now ? colors.saffronSoft : colors.hero} stroke={colors.saffron} strokeWidth={2.5} strokeDasharray="6 5" />
            <Line y={50} size={15} fill={next.now ? colors.ink : '#FFFFFF'}>
              {next.now ? 'Today' : 'Next'}
            </Line>
            <Line y={70} size={12.5} soft fill={next.now ? colors.ink : '#FFFFFF'}>
              {shortDay(next.day)}
            </Line>
          </G>
        ) : null}
      </Svg>
      <View style={[styles.logo, { left: `${((logoX - LOGO / 2) / W) * 100}%`, top: `${((height - 20 - LOGO) / height) * 100}%` }]}>
        <LogoMark size={28} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  logo: { position: 'absolute', width: LOGO, height: LOGO, borderRadius: LOGO / 2, backgroundColor: '#FFFFFF', alignItems: 'center', justifyContent: 'center' },
});
