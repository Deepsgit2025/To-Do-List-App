import React, { useEffect, useState } from 'react';
import { Platform } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import type * as NotifeeNS from '@notifee/react-native';

import { ThemeProvider } from './src/theme/ThemeProvider';
import RootNavigator from './src/navigation/RootNavigator';
import { useGainTrackStore } from './src/store/useStore';
import { requestNotificationPermissions, rescheduleNotifications, ALARM_DATA_TYPE } from './src/notifications';
import AlarmOverlay from './src/alarms/AlarmOverlay';

export default function App() {
  const hasHydrated = useGainTrackStore((s) => s.hasHydrated);
  const ensureTodayLog = useGainTrackStore((s) => s.ensureTodayLog);
  const settings = useGainTrackStore((s) => s.settings);
  const [activeAlarmLabel, setActiveAlarmLabel] = useState<string | null>(null);

  useEffect(() => {
    if (!hasHydrated) return;
    ensureTodayLog();
  }, [hasHydrated, ensureTodayLog]);

  useEffect(() => {
    if (!hasHydrated || Platform.OS === 'web') return;
    (async () => {
      try {
        const granted = await requestNotificationPermissions();
        if (granted) {
          await rescheduleNotifications(settings);
        }
      } catch {
        // Notifications are best-effort; ignore platforms/contexts that reject them.
      }
    })();
    // Only re-run when hydration completes; per-setting rescheduling is
    // handled explicitly wherever a notification setting is changed.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hasHydrated]);

  useEffect(() => {
    if (Platform.OS !== 'android') return;

    // Lazy-require: notifee's native module throws if evaluated outside a
    // native runtime, so it must never be statically imported at module scope.
    // eslint-disable-next-line @typescript-eslint/no-var-requires
    const { default: notifee, EventType } = require('@notifee/react-native') as typeof NotifeeNS;

    const showIfAlarm = (data: Record<string, unknown> | undefined) => {
      if (data?.type === ALARM_DATA_TYPE && typeof data.label === 'string') {
        setActiveAlarmLabel(data.label);
      }
    };

    notifee
      .getInitialNotification()
      .then((initial) => showIfAlarm(initial?.notification.data as Record<string, unknown> | undefined));

    const unsubscribe = notifee.onForegroundEvent(({ type, detail }) => {
      if (type === EventType.PRESS || type === EventType.DELIVERED) {
        showIfAlarm(detail.notification?.data as Record<string, unknown> | undefined);
      }
    });

    return unsubscribe;
  }, []);

  if (!hasHydrated) {
    return null;
  }

  return (
    <SafeAreaProvider>
      <ThemeProvider>
        <RootNavigator />
        <StatusBar style="auto" />
        {activeAlarmLabel && (
          <AlarmOverlay label={activeAlarmLabel} onDismiss={() => setActiveAlarmLabel(null)} />
        )}
      </ThemeProvider>
    </SafeAreaProvider>
  );
}
