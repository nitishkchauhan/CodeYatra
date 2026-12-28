import { useEffect, useState } from 'react';
import { Platform, StyleSheet, Switch, View } from 'react-native';

import { T } from '@/components/ui/Text';
import { useToast } from '@/components/ui/Toast';
import { setSundayAlert, sundayAlertOn, type SundayAlert } from '@/lib/reminders';
import { track } from '@/lib/telemetry';
import { colors } from '@/theme';

const TEXT: Record<SundayAlert, { off: string; on: string }> = {
  start: { off: 'Remind me on Sunday', on: 'Reminder set for Sunday, 10 AM' },
  ranking: { off: 'Tell me when it opens', on: 'We will tell you at 9 PM' },
};

/** Turns a Sunday notification on or off. It belongs to this phone, so it is not part of the synced progress. */
export function AlertSwitch({ alert, day }: { alert: SundayAlert; day: string }) {
  const toast = useToast();
  const [on, setOn] = useState(false);
  useEffect(() => {
    let alive = true;
    sundayAlertOn(alert)
      .then((v) => alive && setOn(v))
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, [alert]);

  const change = async (next: boolean) => {
    setOn(next);
    const ok = await setSundayAlert(alert, next, day).catch(() => false);
    if (ok) return track('sunday_alert', { alert, on: next });
    setOn(!next);
    if (next) toast(Platform.OS === 'web' ? 'Reminders work in the Android app' : 'Allow notifications to get reminders');
  };
  const text = TEXT[alert][on ? 'on' : 'off'];
  return <SwitchRow label={TEXT[alert].off} text={text} value={on} onChange={change} />;
}

export function SwitchRow({ label, text = label, value, onChange }: { label: string; text?: string; value: boolean; onChange: (on: boolean) => void }) {
  return (
    <View style={styles.row}>
      <T variant="label" style={{ flex: 1, fontSize: 15 }}>
        {text}
      </T>
      <Switch accessibilityLabel={label} value={value} onValueChange={onChange} trackColor={{ true: colors.primary, false: '#8A87A3' }} thumbColor="#FFFFFF" />
    </View>
  );
}

const styles = StyleSheet.create({
  row: { minHeight: 54, borderRadius: 16, backgroundColor: colors.surface, paddingHorizontal: 16, flexDirection: 'row', alignItems: 'center', gap: 12 },
});
