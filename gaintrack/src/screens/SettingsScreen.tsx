import React from 'react';
import { View, Text, StyleSheet, ScrollView, Alert, Platform } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import Constants from 'expo-constants';

import { useGainTrackStore } from '../store/useStore';
import { useTheme } from '../theme/ThemeProvider';
import Card from '../components/Card';
import { SettingsToggleRow, SettingsLinkRow } from '../components/SettingsRow';
import { SettingsStackParamList } from '../navigation/types';
import { requestNotificationPermissions, rescheduleNotifications, openExactAlarmSettings } from '../notifications';

type Props = NativeStackScreenProps<SettingsStackParamList, 'SettingsHome'>;

export default function SettingsScreen({ navigation }: Props) {
  const theme = useTheme();
  const settings = useGainTrackStore((s) => s.settings);
  const updateSettings = useGainTrackStore((s) => s.updateSettings);
  const updateNotificationSettings = useGainTrackStore((s) => s.updateNotificationSettings);
  const resetAllData = useGainTrackStore((s) => s.resetAllData);

  const onToggleNotification = async (key: keyof typeof settings.notifications, value: boolean) => {
    updateNotificationSettings({ [key]: value } as Partial<typeof settings.notifications>);
    if (Platform.OS === 'web') return;
    try {
      const granted = await requestNotificationPermissions();
      if (granted) {
        await rescheduleNotifications({
          ...settings,
          notifications: { ...settings.notifications, [key]: value },
        });
      }
    } catch {
      // Notifications are best-effort; ignore platforms/contexts that reject them.
    }
  };

  const handleReset = () => {
    Alert.alert(
      'Reset all data',
      'This will permanently erase all logged days, exercises, meals, and settings. This cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Reset', style: 'destructive', onPress: () => resetAllData() },
      ]
    );
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.background }]} edges={['top']}>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={[styles.header, { color: theme.text }]}>Settings</Text>

        <Text style={[styles.sectionLabel, { color: theme.textMuted }]}>Schedule & Content</Text>
        <Card style={styles.card}>
          <SettingsLinkRow
            label="Edit daily schedule"
            subtitle="Wake, workout, study, sleep times"
            onPress={() => navigation.navigate('EditSchedule')}
          />
          <View style={[styles.divider, { backgroundColor: theme.border }]} />
          <SettingsLinkRow
            label="Edit exercises"
            subtitle="Sets, reps, instructions, load notes"
            onPress={() => navigation.navigate('EditExercises')}
          />
          <View style={[styles.divider, { backgroundColor: theme.border }]} />
          <SettingsLinkRow
            label="Edit meals"
            subtitle="Meal slots, planned food, macros"
            onPress={() => navigation.navigate('EditMeals')}
          />
        </Card>

        <Text style={[styles.sectionLabel, { color: theme.textMuted }]}>Notifications</Text>
        {Platform.OS === 'android' && (
          <Card style={styles.card}>
            <SettingsLinkRow
              label="Enable full-screen alarms"
              subtitle="Android system setting — required for reminders to ring full-screen"
              onPress={() => openExactAlarmSettings()}
            />
          </Card>
        )}
        <Card style={styles.card}>
          <SettingsToggleRow
            label="Workout Set 1 reminder"
            subtitle={settings.notifications.workoutSet1Time}
            value={settings.notifications.workoutSet1Enabled}
            onValueChange={(v) => onToggleNotification('workoutSet1Enabled', v)}
          />
          <View style={[styles.divider, { backgroundColor: theme.border }]} />
          <SettingsToggleRow
            label="Workout Set 2 reminder"
            subtitle={settings.notifications.workoutSet2Time}
            value={settings.notifications.workoutSet2Enabled}
            onValueChange={(v) => onToggleNotification('workoutSet2Enabled', v)}
          />
          <View style={[styles.divider, { backgroundColor: theme.border }]} />
          <SettingsToggleRow
            label="Meal / dinner reminder"
            subtitle={settings.notifications.dinnerTime}
            value={settings.notifications.mealRemindersEnabled}
            onValueChange={(v) => onToggleNotification('mealRemindersEnabled', v)}
          />
          <View style={[styles.divider, { backgroundColor: theme.border }]} />
          <SettingsToggleRow
            label="Sleep wind-down reminder"
            subtitle={settings.notifications.sleepTime}
            value={settings.notifications.sleepReminderEnabled}
            onValueChange={(v) => onToggleNotification('sleepReminderEnabled', v)}
          />
        </Card>

        <Text style={[styles.sectionLabel, { color: theme.textMuted }]}>Appearance</Text>
        <Card style={styles.card}>
          <SettingsToggleRow
            label="Dark mode"
            value={settings.darkMode}
            onValueChange={(v) => updateSettings({ darkMode: v })}
          />
        </Card>

        <Text style={[styles.sectionLabel, { color: theme.textMuted }]}>Data</Text>
        <Card style={styles.card}>
          <SettingsLinkRow label="Reset all data" subtitle="Erase everything and start fresh" onPress={handleReset} />
        </Card>

        <Text style={[styles.footer, { color: theme.textMuted }]}>
          GainTrack v{Constants.expoConfig?.version ?? '1.0.0'} · {Platform.OS}
        </Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { padding: 20, paddingBottom: 40 },
  header: { fontSize: 22, fontWeight: '700', marginBottom: 16 },
  sectionLabel: { fontSize: 12, fontWeight: '700', textTransform: 'uppercase', marginBottom: 8, marginTop: 4 },
  card: { marginBottom: 16, paddingVertical: 4 },
  divider: { height: StyleSheet.hairlineWidth },
  footer: { textAlign: 'center', fontSize: 12, marginTop: 12 },
});
