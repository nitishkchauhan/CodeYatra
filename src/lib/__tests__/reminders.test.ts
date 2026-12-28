import { beforeEach, describe, expect, it, jest } from '@jest/globals';
import * as Notifications from 'expo-notifications';

import { reminderMessage, setSundayAlert, sundayAlertOn, syncReminder } from '../reminders';

const mockSet = new Map<string, unknown>();
jest.mock('expo-notifications', () => ({
  setNotificationHandler: jest.fn(),
  setNotificationChannelAsync: jest.fn(),
  requestPermissionsAsync: jest.fn(async () => ({ status: 'granted' })),
  getAllScheduledNotificationsAsync: jest.fn(async () => [...mockSet.keys()].map((identifier) => ({ identifier }))),
  cancelScheduledNotificationAsync: jest.fn(async (id: string) => void mockSet.delete(id)),
  scheduleNotificationAsync: jest.fn(async (n: { identifier?: string }) => void mockSet.set(n.identifier ?? `random-${mockSet.size}`, n)),
  SchedulableTriggerInputTypes: { DAILY: 'daily', WEEKLY: 'weekly', DATE: 'date' },
  AndroidImportance: { DEFAULT: 3 },
}));

describe('Sunday alerts', () => {
  beforeEach(() => mockSet.clear());

  it('stay when the daily reminder changes', async () => {
    await setSundayAlert('start', true, '2027-01-03');
    await syncReminder({ enabled: true, hour: 19, minute: 0 });
    await syncReminder({ enabled: true, hour: 8, minute: 0 });
    // One daily reminder and the Sunday one.
    expect(mockSet.size).toBe(2);
    expect(await sundayAlertOn('start')).toBe(true);
    await syncReminder({ enabled: false, hour: 8, minute: 0 });
    expect([...mockSet.keys()]).toEqual(['sunday-start']);
    await setSundayAlert('start', false, '2027-01-03');
    expect(await sundayAlertOn('start')).toBe(false);
  });

  it('come on Sundays at 10 AM, and once at 9 PM India time', async () => {
    await setSundayAlert('start', true, '2027-01-03');
    await setSundayAlert('ranking', true, '2027-01-03');
    expect(mockSet.get('sunday-start')).toMatchObject({ trigger: { type: 'weekly', weekday: 1, hour: 10, minute: 0 } });
    expect(mockSet.get('sunday-ranking')).toMatchObject({ trigger: { type: 'date', date: Date.parse('2027-01-03T15:30:00Z') } });
  });

  it('say so when notifications are not allowed', async () => {
    jest.mocked(Notifications.requestPermissionsAsync).mockResolvedValueOnce({ status: 'denied' } as never);
    expect(await setSundayAlert('start', true, '2027-01-03')).toBe(false);
    expect(mockSet.size).toBe(0);
  });
});

describe('daily reminder text', () => {
  it('speaks to the learner by name, minutes and path', () => {
    const ctx = { name: 'Angela', minutes: 20, pathTitle: 'Data Analyst' };
    expect(reminderMessage(ctx, 0)).toEqual({ title: 'Angela, Yatri is waiting for you', body: '20 minutes of code today keeps your streak alive.' });
    expect(reminderMessage(ctx, 1).body).toBe('One lesson closer to becoming a Data Analyst.');
    expect(reminderMessage(ctx, 2).title).toBe('Angela, your lesson is ready');
  });

  it('still reads well without a name or path', () => {
    expect(reminderMessage({}, 0)).toEqual({ title: 'Yatri is waiting for you', body: 'Five minutes of code today keeps your streak alive.' });
    expect(reminderMessage({ name: '  ' }, 1).body).toBe('One short lesson keeps the yatra going.');
  });
});
