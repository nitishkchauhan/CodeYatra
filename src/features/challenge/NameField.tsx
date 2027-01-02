import { StyleSheet, TextInput, View } from 'react-native';

import { T } from '@/components/ui/Text';
import { hasBlockedWords } from '@/lib/moderation';
import { colors, fonts } from '@/theme';

export const nameOk = (name: string) => !!name.trim() && !hasBlockedWords(name);

/** Asks for a first name when the app doesn't know it yet, so the friend sees who they play against. */
export function NameField({ value, onChange }: { value: string; onChange: (name: string) => void }) {
  return (
    <View style={{ gap: 6 }}>
      <T variant="label" style={{ fontSize: 15 }}>
        Your first name
      </T>
      <TextInput
        value={value}
        onChangeText={onChange}
        placeholder="So your friend knows it’s you"
        placeholderTextColor={colors.ink3}
        autoCapitalize="words"
        autoComplete="given-name"
        autoCorrect={false}
        maxLength={24}
        accessibilityLabel="Your first name"
        style={field.input}
      />
      {hasBlockedWords(value) ? <T color={colors.dangerInk}>Please use your real first name.</T> : null}
    </View>
  );
}

export const field = StyleSheet.create({
  input: { minHeight: 52, borderRadius: 14, borderWidth: 1, borderColor: '#8A87A3', backgroundColor: colors.surface, paddingHorizontal: 14, fontFamily: fonts.body, fontSize: 16, color: colors.ink },
});
