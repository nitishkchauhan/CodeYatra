import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';

import { indiaTime, WEEKLY } from '@/content/weekly';

const CHANNEL = 'streak';
const SUNDAY_CHANNEL = 'sunday';
/** Sunday challenge notifications have fixed ids, so the daily reminder can be changed without losing them. */
const SUNDAY = 'sunday-';

/** Who the reminder is for, so it can speak to them: name, daily minutes and career path. */
export type ReminderContext = { name?: string; minutes?: number; pathTitle?: string | null };

/** The reminder text for a learner, varied by day of the month. */
export function reminderMessage({ name, minutes, pathTitle }: ReminderContext = {}, day = new Date().getDate()) {
  const who = name?.trim() ? `${name.trim()}, ` : '';
  const time = minutes ? `${minutes} minutes` : 'Five minutes';
  const options = [
    { title: `${who}Yatri is waiting for you`, body: `${time} of code today keeps your streak alive.` },
    { title: 'Your streak is on the line', body: pathTitle ? `One lesson closer to becoming a ${pathTitle}.` : 'One short lesson keeps the yatra going.' },
    { title: `${who}your lesson is ready`, body: `${time} today. Let’s keep the yatra going!` },
  ];
  return options[day % options.length];
}

if (Platform.OS !== 'web') {
  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldPlaySound: false,
      shouldSetBadge: false,
      shouldShowBanner: true,
      shouldShowList: true,
    }),
  });
}

/**
 * Schedules (or clears) the daily streak reminder. Returns false when
 * notifications are unavailable or the learner declined permission.
 */
export async function syncReminder(reminder: { enabled: boolean; hour: number; minute: number }, context?: ReminderContext): Promise<boolean> {
  if (Platform.OS === 'web') return !reminder.enabled;
  const waiting = await Notifications.getAllScheduledNotificationsAsync();
  await Promise.all(waiting.filter((n) => !n.identifier.startsWith(SUNDAY)).map((n) => Notifications.cancelScheduledNotificationAsync(n.identifier)));
  if (!reminder.enabled) return true;

  const { status } = await Notifications.requestPermissionsAsync();
  if (status !== 'granted') return false;

  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync(CHANNEL, {
      name: 'Daily streak reminder',
      importance: Notifications.AndroidImportance.DEFAULT,
    });
  }
  const message = reminderMessage(context);
  await Notifications.scheduleNotificationAsync({
    content: message,
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.DAILY,
      hour: reminder.hour,
      minute: reminder.minute,
      channelId: CHANNEL,
    },
  });
  return true;
}

/** `start`: every Sunday at 10 AM. `ranking`: once, when today's ranking opens. */
export type SundayAlert = 'start' | 'ranking';
const REMIND_HOUR = 10;

/** Whether an alert is set on this phone. */
export async function sundayAlertOn(alert: SundayAlert): Promise<boolean> {
  if (Platform.OS === 'web') return false;
  return (await Notifications.getAllScheduledNotificationsAsync()).some((n) => n.identifier === SUNDAY + alert);
}

/** Sets or clears an alert. `day` is the Sunday whose ranking to wait for. Returns false when notifications are off. */
export async function setSundayAlert(alert: SundayAlert, on: boolean, day: string): Promise<boolean> {
  if (Platform.OS === 'web') return !on;
  const identifier = SUNDAY + alert;
  await Notifications.cancelScheduledNotificationAsync(identifier);
  if (!on) return true;
  const { status } = await Notifications.requestPermissionsAsync();
  if (status !== 'granted') return false;
  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync(SUNDAY_CHANNEL, { name: 'Sunday challenge', importance: Notifications.AndroidImportance.DEFAULT });
  }
  await Notifications.scheduleNotificationAsync(
    alert === 'start'
      ? {
          identifier,
          content: { title: 'Today’s Sunday challenge is ready', body: `${WEEKLY.count} questions in ${WEEKLY.minutes} minutes. You can take it until 9 PM.` },
          trigger: { type: Notifications.SchedulableTriggerInputTypes.WEEKLY, weekday: 1, hour: REMIND_HOUR, minute: 0, channelId: SUNDAY_CHANNEL },
        }
      : {
          identifier,
          content: { title: 'The Sunday ranking is open', body: 'See your place and the right answers.' },
          trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date: indiaTime(day, WEEKLY.close), channelId: SUNDAY_CHANNEL },
        },
  );
  return true;
}
