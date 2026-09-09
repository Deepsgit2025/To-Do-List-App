import React from 'react';
import { View, Text, StyleSheet, ScrollView, TextInput, Platform } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useGainTrackStore } from '../store/useStore';
import { useTheme } from '../theme/ThemeProvider';
import Card from '../components/Card';
import { requestNotificationPermissions, rescheduleNotifications } from '../notifications';
import { AppSettings } from '../types';

const TIME_REGEX = /^([01]\d|2[0-3]):([0-5]\d)$/;

const NOTIFICATION_SYNC: Record<string, keyof AppSettings['notifications']> = {
  'workout-set1': 'workoutSet1Time',
  'workout-set2': 'workoutSet2Time',
  dinner: 'dinnerTime',
  sleep: 'sleepTime',
};

export default function EditScheduleScreen() {
  const theme = useTheme();
  const schedule = useGainTrackStore((s) => s.schedule);
  const updateScheduleItem = useGainTrackStore((s) => s.updateScheduleItem);
  const settings = useGainTrackStore((s) => s.settings);
  const updateNotificationSettings = useGainTrackStore((s) => s.updateNotificationSettings);

  const handleTimeChange = async (id: string, time: string) => {
    updateScheduleItem(id, { time });
    if (!TIME_REGEX.test(time)) return;

    const notifKey = NOTIFICATION_SYNC[id];
    if (notifKey) {
      const nextNotifications = { ...settings.notifications, [notifKey]: time };
      updateNotificationSettings({ [notifKey]: time } as Partial<AppSettings['notifications']>);
      if (Platform.OS === 'web') return;
      try {
        const granted = await requestNotificationPermissions();
        if (granted) {
          await rescheduleNotifications({ ...settings, notifications: nextNotifications });
        }
      } catch {
        // Notifications are best-effort; ignore platforms/contexts that reject them.
      }
    }
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.background }]} edges={['top']}>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={[styles.hint, { color: theme.textMuted }]}>
          Times use 24-hour HH:mm format. Editing workout/dinner/sleep times also updates their reminders.
        </Text>
        <Card style={styles.card}>
          {schedule.map((item, idx) => (
            <View key={item.id}>
              {idx > 0 && <View style={[styles.divider, { backgroundColor: theme.border }]} />}
              <View style={styles.row}>
                <Text style={[styles.label, { color: theme.text }]} numberOfLines={1}>
                  {item.label}
                </Text>
                <TextInput
                  defaultValue={item.time}
                  onEndEditing={(e) => handleTimeChange(item.id, e.nativeEvent.text)}
                  placeholder="HH:mm"
                  placeholderTextColor={theme.textMuted}
                  style={[styles.timeInput, { color: theme.text, borderColor: theme.border }]}
                  maxLength={5}
                />
              </View>
            </View>
          ))}
        </Card>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { padding: 20, paddingBottom: 40 },
  hint: { fontSize: 12, marginBottom: 14, lineHeight: 17 },
  card: { paddingVertical: 4 },
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: 10 },
  label: { fontSize: 14, fontWeight: '500', flex: 1, marginRight: 12 },
  timeInput: { borderWidth: 1, borderRadius: 8, paddingHorizontal: 10, paddingVertical: 6, width: 72, textAlign: 'center' },
  divider: { height: StyleSheet.hairlineWidth },
});
