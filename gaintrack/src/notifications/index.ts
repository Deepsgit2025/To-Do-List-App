import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';

import { AppSettings } from '../types';

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: false,
    shouldSetBadge: false,
  }),
});

const CATEGORY_IDS = {
  workoutSet1: 'gaintrack-workout-set1',
  workoutSet2: 'gaintrack-workout-set2',
  dinner: 'gaintrack-dinner',
  sleep: 'gaintrack-sleep',
} as const;

export async function requestNotificationPermissions(): Promise<boolean> {
  const { status: existing } = await Notifications.getPermissionsAsync();
  let finalStatus = existing;
  if (existing !== 'granted') {
    const { status } = await Notifications.requestPermissionsAsync();
    finalStatus = status;
  }
  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync('default', {
      name: 'GainTrack reminders',
      importance: Notifications.AndroidImportance.DEFAULT,
    });
  }
  return finalStatus === 'granted';
}

function parseTime(time: string): { hour: number; minute: number } {
  const [hour, minute] = time.split(':').map((v) => parseInt(v, 10));
  return { hour, minute };
}

async function scheduleDaily(identifier: string, title: string, body: string, time: string) {
  const { hour, minute } = parseTime(time);
  await Notifications.scheduleNotificationAsync({
    identifier,
    content: { title, body },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.DAILY,
      hour,
      minute,
    },
  });
}

export async function cancelAllGainTrackNotifications() {
  await Promise.all(
    Object.values(CATEGORY_IDS).map((id) => Notifications.cancelScheduledNotificationAsync(id))
  );
}

export async function rescheduleNotifications(settings: AppSettings) {
  await cancelAllGainTrackNotifications();
  const { notifications } = settings;

  if (notifications.workoutSet1Enabled) {
    await scheduleDaily(
      CATEGORY_IDS.workoutSet1,
      '💪 Workout Set 1',
      'Time for your morning Push + Core session.',
      notifications.workoutSet1Time
    );
  }
  if (notifications.workoutSet2Enabled) {
    await scheduleDaily(
      CATEGORY_IDS.workoutSet2,
      '💪 Workout Set 2',
      'Time for your evening Legs + Pull + Core session.',
      notifications.workoutSet2Time
    );
  }
  if (notifications.mealRemindersEnabled) {
    await scheduleDaily(
      CATEGORY_IDS.dinner,
      '🍽️ Dinner time',
      "Don't forget to log your dinner in GainTrack.",
      notifications.dinnerTime
    );
  }
  if (notifications.sleepReminderEnabled) {
    await scheduleDaily(
      CATEGORY_IDS.sleep,
      '🌙 Wind down',
      'Time to start winding down for sleep.',
      notifications.sleepTime
    );
  }
}
