import { Platform } from 'react-native';
import type * as NotifeeNS from '@notifee/react-native';

import { AppSettings } from '../types';

const CHANNEL_ID = 'gaintrack-task-alarms';
const ALARM_ID_PREFIX = 'gaintrack-alarm-';
export const ALARM_DATA_TYPE = 'task-alarm';

/**
 * `@notifee/react-native` is native-only: its module constructor throws
 * synchronously if evaluated where there's no native module registry (web,
 * SSR, etc). Every function below is only ever called on native platforms
 * (callers check `Platform.OS`), so we require it lazily here rather than
 * with a static import, which would run at bundle-load time on every platform.
 */
function loadNotifee(): typeof NotifeeNS {
  // eslint-disable-next-line @typescript-eslint/no-var-requires
  return require('@notifee/react-native');
}

async function ensureAlarmChannel() {
  if (Platform.OS !== 'android') return;
  const { default: notifee, AndroidImportance } = loadNotifee();
  await notifee.createChannel({
    id: CHANNEL_ID,
    name: 'Task alarms',
    importance: AndroidImportance.HIGH,
    sound: 'default',
    vibration: true,
    vibrationPattern: [300, 500, 300, 500],
  });
}

export async function requestNotificationPermissions(): Promise<boolean> {
  if (Platform.OS === 'web') return false;
  const { default: notifee, AuthorizationStatus } = loadNotifee();
  const settings = await notifee.requestPermission();
  await ensureAlarmChannel();
  return (
    settings.authorizationStatus === AuthorizationStatus.AUTHORIZED ||
    settings.authorizationStatus === AuthorizationStatus.PROVISIONAL
  );
}

/** Deep-links to the OS "Alarms & reminders" screen (Android 12+ requires this to be
 * granted manually for exact-time full-screen alarms to fire reliably). */
export async function openExactAlarmSettings() {
  if (Platform.OS !== 'android') return;
  const { default: notifee } = loadNotifee();
  await notifee.openAlarmPermissionSettings();
}

function parseTime(time: string): { hour: number; minute: number } {
  const [hour, minute] = time.split(':').map((v) => parseInt(v, 10));
  return { hour, minute };
}

function nextDailyTrigger(hour: number, minute: number): number {
  const now = new Date();
  const date = new Date(now.getFullYear(), now.getMonth(), now.getDate(), hour, minute, 0, 0);
  if (date.getTime() <= now.getTime()) {
    date.setDate(date.getDate() + 1);
  }
  return date.getTime();
}

async function scheduleAlarm(id: string, title: string, body: string, time: string) {
  const { default: notifee, AndroidCategory, AndroidImportance, AndroidVisibility, RepeatFrequency, TriggerType } =
    loadNotifee();
  const { hour, minute } = parseTime(time);
  await notifee.createTriggerNotification(
    {
      id: `${ALARM_ID_PREFIX}${id}`,
      title,
      body,
      data: { type: ALARM_DATA_TYPE, label: body },
      android: {
        channelId: CHANNEL_ID,
        category: AndroidCategory.ALARM,
        importance: AndroidImportance.HIGH,
        visibility: AndroidVisibility.PUBLIC,
        fullScreenAction: { id: 'default' },
        pressAction: { id: 'default' },
        autoCancel: true,
        timeoutAfter: 3000,
      },
    },
    {
      type: TriggerType.TIMESTAMP,
      timestamp: nextDailyTrigger(hour, minute),
      repeatFrequency: RepeatFrequency.DAILY,
      alarmManager: { allowWhileIdle: true },
    }
  );
}

export async function cancelAllGainTrackNotifications() {
  if (Platform.OS === 'web') return;
  const { default: notifee } = loadNotifee();
  const ids = await notifee.getTriggerNotificationIds();
  const mine = ids.filter((id) => id.startsWith(ALARM_ID_PREFIX));
  if (mine.length) await notifee.cancelTriggerNotifications(mine);
}

export async function rescheduleNotifications(settings: AppSettings) {
  if (Platform.OS === 'web') return;
  await cancelAllGainTrackNotifications();
  await ensureAlarmChannel();
  const { notifications } = settings;

  if (notifications.workoutSet1Enabled) {
    await scheduleAlarm(
      'workout-set1',
      '💪 Workout Set 1',
      'Time for your morning Push + Core session.',
      notifications.workoutSet1Time
    );
  }
  if (notifications.workoutSet2Enabled) {
    await scheduleAlarm(
      'workout-set2',
      '💪 Workout Set 2',
      'Time for your evening Legs + Pull + Core session.',
      notifications.workoutSet2Time
    );
  }
  if (notifications.mealRemindersEnabled) {
    await scheduleAlarm(
      'dinner',
      '🍽️ Dinner time',
      "Don't forget to log your dinner in GainTrack.",
      notifications.dinnerTime
    );
  }
  if (notifications.sleepReminderEnabled) {
    await scheduleAlarm('sleep', '🌙 Wind down', 'Time to start winding down for sleep.', notifications.sleepTime);
  }
}
