import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { KeyboardController } from 'react-native-keyboard-controller';
import Animated, { FadeInDown } from 'react-native-reanimated';

import { Logo } from '@/components/Logo';
import { Button } from '@/components/ui/Button';
import { T } from '@/components/ui/Text';
import { haptic } from '@/lib/haptics';
import { hasBlockedWords } from '@/lib/moderation';
import { popIn } from '@/lib/motion';
import { colors, fonts } from '@/theme';

/**
 * The first screen: one real line of Python with the learner's name in it. The output of this line is always the same
 * text, so it is shown directly instead of downloading Python for it.
 */
export function HelloStep({ name, onName, onNext, onSignIn }: { name: string; onName: (v: string) => void; onNext: () => void; onSignIn?: () => void }) {
  const [ran, setRan] = useState(false);
  const rude = hasBlockedWords(name);

  const run = () => {
    KeyboardController.dismiss();
    if (rude) return;
    haptic.success();
    setRan(true);
  };

  return (
    <View style={{ flex: 1 }}>
      <ScrollView contentContainerStyle={styles.body} keyboardShouldPersistTaps="handled">
        <View style={{ alignSelf: 'flex-start' }}>
          <Logo height={30} />
        </View>
        <T variant="display" accessibilityRole="header" style={styles.title}>
          Run your first line of code
        </T>
        <T variant="body" color={colors.ink2} style={styles.sub}>
          Type your name, then tap Run.
        </T>

        <View style={styles.editor}>
          <View style={styles.bar}>
            <Text style={styles.file}>hello.py</Text>
          </View>
          <View style={styles.line}>
            <Text style={styles.code}>
              <Text style={{ color: colors.code.builtin }}>print</Text>(<Text style={{ color: colors.code.string }}>{'"Hello, '}</Text>
            </Text>
            <TextInput
              value={name}
              onChangeText={(v) => {
                setRan(false);
                onName(v);
              }}
              onSubmitEditing={run}
              placeholder="your name"
              placeholderTextColor={colors.code.gutter}
              autoCapitalize="words"
              autoComplete="given-name"
              autoCorrect={false}
              maxLength={24}
              returnKeyType="go"
              accessibilityLabel="Your first name"
              style={[styles.input, rude && { borderBottomColor: '#FF8A8E' }]}
            />
            <Text style={styles.code}>
              <Text style={{ color: colors.code.string }}>{'"'}</Text>)
            </Text>
          </View>
          <View style={styles.console} accessibilityLiveRegion="polite">
            {ran ? (
              <Animated.Text entering={popIn()} style={styles.output}>
                {`Hello, ${name.trim() || 'world'}`}
              </Animated.Text>
            ) : (
              <Text style={styles.waiting}>Your output shows here</Text>
            )}
          </View>
        </View>

        {rude ? (
          <T variant="body" color={colors.danger} accessibilityLiveRegion="polite" style={{ marginTop: 16 }}>
            Other learners see this name. Please choose a different one.
          </T>
        ) : ran ? (
          <Animated.View entering={FadeInDown.duration(260)} style={{ marginTop: 18 }}>
            <T variant="body" style={styles.sub}>
              That is your first line of Python. Next, a few quick taps to build your plan.
            </T>
          </Animated.View>
        ) : null}
      </ScrollView>

      <View style={styles.footer}>
        <Button variant="saffron" label={ran ? 'Continue' : 'Run'} disabled={rude} onPress={ran ? onNext : run} />
        {onSignIn ? (
          <Pressable accessibilityRole="button" onPress={onSignIn} style={styles.signIn}>
            <T variant="label" color={colors.primary} style={{ fontSize: 15 }}>
              I already have an account
            </T>
          </Pressable>
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  body: { flexGrow: 1, padding: 20, paddingTop: 24 },
  title: { marginTop: 32, fontSize: 34, lineHeight: 40 },
  sub: { fontSize: 16, lineHeight: 23, marginTop: 8 },
  editor: { marginTop: 24, borderRadius: 22, backgroundColor: colors.code.bg, overflow: 'hidden', boxShadow: '0 16px 36px rgba(45,35,120,0.22)' },
  bar: { paddingVertical: 11, paddingHorizontal: 18, backgroundColor: colors.code.bar },
  file: { fontFamily: fonts.bodySemibold, fontSize: 14, color: '#B9B5E6' },
  line: { flexDirection: 'row', alignItems: 'center', paddingVertical: 24, paddingHorizontal: 18 },
  code: { fontFamily: fonts.monoMedium, fontSize: 16, color: colors.code.text },
  input: {
    flex: 1,
    minWidth: 60,
    height: 48,
    marginHorizontal: 2,
    paddingHorizontal: 8,
    paddingVertical: 0,
    borderBottomWidth: 2,
    borderBottomColor: colors.saffron,
    borderTopLeftRadius: 6,
    borderTopRightRadius: 6,
    backgroundColor: colors.code.line,
    fontFamily: fonts.monoMedium,
    fontSize: 16,
    color: colors.code.string,
  },
  console: { minHeight: 84, padding: 18, justifyContent: 'center', alignItems: 'flex-start', backgroundColor: colors.code.console },
  output: { fontFamily: fonts.mono, fontSize: 21, lineHeight: 29, color: colors.code.func },
  waiting: { fontFamily: fonts.mono, fontSize: 15, color: '#A9A4D6' },
  footer: { paddingHorizontal: 20, paddingTop: 8, paddingBottom: 12, gap: 4 },
  signIn: { minHeight: 48, alignItems: 'center', justifyContent: 'center' },
});
