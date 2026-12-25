// Anonymous crash reports and usage events. No user id, name or email is sent,
// and learners can switch it off in Profile. Failures here never affect the app.
import AsyncStorage from '@react-native-async-storage/async-storage';
import Constants from 'expo-constants';
import { Platform } from 'react-native';

import { supabase } from './supabase';

let enabled = true;
export const setTelemetryEnabled = (on: boolean) => {
  enabled = on;
};

const version = Constants.expoConfig?.version ?? 'dev';

function send(kind: 'event' | 'error', name: string, props: Record<string, string | number | boolean> = {}) {
  if (!enabled || !supabase || __DEV__) return;
  supabase
    .from('app_events')
    .insert({ kind, name: name.slice(0, 80), props, app_version: version, platform: Platform.OS })
    .then(
      () => {},
      () => {},
    );
}

/** A product event, e.g. track('lesson_complete', { lesson: 'c-hello' }). */
export const track = (name: string, props?: Record<string, string | number | boolean>) => send('event', name, props);

const OPENS_KEY = 'codeyatra/opens/v1';

/**
 * Counts the app being used, at most once a day: app_open { day: 0 } on the first day, { day: 7 } a week later.
 * The first day is kept on the phone only. It is not an ID: the event just says how many days have passed.
 */
export async function trackAppOpen(today: string) {
  if (!enabled) return;
  try {
    const { first, last } = JSON.parse((await AsyncStorage.getItem(OPENS_KEY)) ?? '{}') as { first?: string; last?: string };
    if (last === today) return;
    const start = first ?? today;
    await AsyncStorage.setItem(OPENS_KEY, JSON.stringify({ first: start, last: today }));
    track('app_open', { day: Math.round((Date.parse(today) - Date.parse(start)) / 86400000) });
  } catch {
    // Counting is never worth an error.
  }
}

/** An unexpected error, with a short stack so we can find the cause. */
export function reportError(error: unknown, where: string) {
  const e = error instanceof Error ? error : new Error(String(error));
  send('error', `${where}: ${e.message}`.slice(0, 80), { stack: (e.stack ?? '').slice(0, 1200) });
}
