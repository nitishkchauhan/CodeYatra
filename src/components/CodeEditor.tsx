import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, useWindowDimensions, View, type NativeSyntheticEvent, type TextInputSelectionChangeEventData } from 'react-native';

import { haptic } from '@/lib/haptics';
import { LANG_COLOR } from './Code';
import { colors, fonts } from '@/theme';

const C = colors.code;
const CHAR_W = 8.1; // Roboto Mono at 13.5px
const LINE_H = 22;
/** Width taken by the line-number gutter (34) and the input's side padding (4 + 14). */
const CHROME_W = 34 + 4 + 14;
/** Largest code size relative to normal; bigger stops fitting a phone even with scrolling. */
const MAX_CODE_SCALE = 1.6;

export type EditorLang = 'python' | 'javascript' | 'html' | 'css' | 'sql';

const LANG_NAME: Record<EditorLang, string> = { python: 'Python', javascript: 'JavaScript', html: 'HTML', css: 'CSS', sql: 'SQL' };

const KEYS: Record<EditorLang, { label: string; insert: string; caret?: number }[]> = {
  python: [
    { label: 'Tab', insert: '    ' },
    { label: '( )', insert: '()', caret: 1 },
    { label: ':', insert: ':' },
    { label: '" "', insert: '""', caret: 1 },
    { label: '[ ]', insert: '[]', caret: 1 },
    { label: '=', insert: ' = ' },
    { label: '#', insert: '# ' },
  ],
  javascript: [
    { label: 'Tab', insert: '  ' },
    { label: '( )', insert: '()', caret: 1 },
    { label: '{ }', insert: '{}', caret: 1 },
    { label: ';', insert: ';' },
    { label: '" "', insert: '""', caret: 1 },
    { label: '=>', insert: ' => ' },
    { label: '[ ]', insert: '[]', caret: 1 },
  ],
  html: [
    { label: 'Tab', insert: '  ' },
    { label: '< >', insert: '<>', caret: 1 },
    { label: '</', insert: '</' },
    { label: '=', insert: '=' },
    { label: '" "', insert: '""', caret: 1 },
    { label: '/', insert: '/' },
  ],
  css: [
    { label: 'Tab', insert: '  ' },
    { label: '{ }', insert: '{}', caret: 1 },
    { label: ':', insert: ': ' },
    { label: ';', insert: ';' },
    { label: '#', insert: '#' },
    { label: '.', insert: '.' },
    { label: 'px', insert: 'px' },
  ],
  sql: [
    { label: 'SELECT', insert: 'SELECT ' },
    { label: 'FROM', insert: 'FROM ' },
    { label: 'WHERE', insert: 'WHERE ' },
    { label: '*', insert: '*' },
    { label: "' '", insert: "''", caret: 1 },
    { label: ',', insert: ', ' },
    { label: ';', insert: ';' },
  ],
};

type Selection = { start: number; end: number };

/**
 * A phone-friendly code editor: no autocorrect, auto-indent after ":" or "{",
 * a key row for the symbols that are awkward on mobile keyboards, line numbers
 * and horizontal scrolling instead of wrapping.
 */
export function CodeEditor({
  value,
  onChange,
  lang,
  file,
  minLines = 8,
}: {
  value: string;
  onChange: (v: string) => void;
  lang: EditorLang;
  file: string;
  minLines?: number;
}) {
  const [selection, setSelection] = useState<Selection>({ start: value.length, end: value.length });
  const [forced, setForced] = useState<Selection | undefined>(undefined);
  // Respect the system text size, but scale the code, line numbers and width together
  // (capped) so line numbers stay aligned and long lines are never cut off.
  const scale = Math.min(useWindowDimensions().fontScale || 1, MAX_CODE_SCALE);
  const lineH = LINE_H * scale;
  const lines = value.split('\n');
  // Gutter + input padding, plus two spare characters so a line never wraps (a wrapped
  // line would push every later line out of step with its line number).
  const width = Math.max(320, (Math.max(...lines.map((l) => l.length)) + 2) * CHAR_W * scale + CHROME_W);
  const height = Math.max(minLines, lines.length) * lineH + 20;
  const unit = lang === 'python' ? '    ' : '  ';

  const place = (next: string, caret: number) => {
    onChange(next);
    const s = { start: caret, end: caret };
    setSelection(s);
    setForced(s);
  };

  const insert = (text: string, caretOffset = text.length) => {
    haptic.tap();
    const { start, end } = selection;
    place(value.slice(0, start) + text + value.slice(end), start + caretOffset);
  };

  const onChangeText = (next: string) => {
    setForced(undefined);
    // Auto-indent: a new line keeps the indent of the line above, plus one level after ":" or "{".
    // Phones differ in whether they report the new caret before or after the new text, so look at both places.
    const at = [selection.start, selection.start - 1].find((i) => next[i] === '\n' && next.slice(0, i) + next.slice(i + 1) === value);
    if (at !== undefined) {
      const line = value.slice(0, at).split('\n').at(-1)!;
      const indent = line.match(/^\s*/)?.[0] ?? '';
      const opens = lang === 'html' ? /<(?!\/|img|br|input|meta|link|hr)[^>]*[^/]>\s*$/.test(line) : /[:{]\s*$/.test(line);
      const extra = indent + (opens ? unit : '');
      if (extra) {
        place(next.slice(0, at + 1) + extra + next.slice(at + 1), at + 1 + extra.length);
        return;
      }
    }
    onChange(next);
  };

  return (
    <View style={styles.frame}>
      <View style={styles.head}>
        <View style={[styles.dot, { backgroundColor: LANG_COLOR[lang] }]} />
        <Text style={styles.file}>{file}</Text>
        <Text style={styles.meta}>{lines.length} lines</Text>
      </View>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} keyboardShouldPersistTaps="handled">
        <View style={{ flexDirection: 'row', width, minHeight: height }}>
          <View style={styles.gutter}>
            {lines.map((_, i) => (
              <Text key={i} allowFontScaling={false} style={[styles.lineNo, { fontSize: 12 * scale, lineHeight: lineH }]}>
                {i + 1}
              </Text>
            ))}
          </View>
          <TextInput
            value={value}
            onChangeText={onChangeText}
            onSelectionChange={(e: NativeSyntheticEvent<TextInputSelectionChangeEventData>) => {
              const s = e.nativeEvent.selection;
              setSelection(s);
              // Once the caret is where we put it, let go, so a tap can move it again.
              if (forced && s.start === forced.start && s.end === forced.end) setForced(undefined);
            }}
            selection={forced}
            multiline
            scrollEnabled={false}
            autoCapitalize="none"
            autoCorrect={false}
            autoComplete="off"
            spellCheck={false}
            keyboardType="ascii-capable"
            textAlignVertical="top"
            accessibilityLabel={`Code editor, ${LANG_NAME[lang]}`}
            allowFontScaling={false}
            style={[styles.input, { minHeight: height, fontSize: 13.5 * scale, lineHeight: lineH }]}
            selectionColor={colors.saffron}
          />
        </View>
      </ScrollView>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} keyboardShouldPersistTaps="always" contentContainerStyle={styles.keys}>
        {KEYS[lang].map((k) => (
          <Pressable key={k.label} accessibilityRole="button" accessibilityLabel={`Insert ${k.label}`} onPress={() => insert(k.insert, k.caret)} style={({ pressed }) => [styles.key, pressed && { backgroundColor: '#2A2660' }]}>
            <Text style={styles.keyText}>{k.label}</Text>
          </Pressable>
        ))}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  frame: { borderRadius: 16, backgroundColor: C.bg, overflow: 'hidden' },
  head: { height: 36, flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 14, borderBottomWidth: 1, borderBottomColor: C.line },
  dot: { width: 7, height: 7, borderRadius: 4 },
  file: { fontFamily: fonts.mono, fontSize: 12, color: '#FFFFFF', flex: 1 },
  meta: { fontFamily: fonts.body, fontSize: 11, color: C.comment },
  gutter: { width: 34, paddingTop: 10, alignItems: 'flex-end', paddingRight: 8 },
  lineNo: { fontFamily: fonts.mono, fontSize: 12, lineHeight: LINE_H, color: C.gutter },
  input: { flex: 1, paddingTop: 10, paddingBottom: 10, paddingRight: 14, paddingLeft: 4, fontFamily: fonts.mono, fontSize: 13.5, lineHeight: LINE_H, color: C.text },
  keys: { flexDirection: 'row', gap: 6, padding: 8, borderTopWidth: 1, borderTopColor: C.line },
  key: { minWidth: 48, height: 40, borderRadius: 10, backgroundColor: C.bar, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 10 },
  keyText: { fontFamily: fonts.mono, fontSize: 14, color: '#FFFFFF' },
});
