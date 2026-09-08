import React, { useEffect } from 'react';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { ThemeProvider } from './src/theme/ThemeProvider';
import RootNavigator from './src/navigation/RootNavigator';
import { useGainTrackStore } from './src/store/useStore';
import { requestNotificationPermissions, rescheduleNotifications } from './src/notifications';

export default function App() {
  const hasHydrated = useGainTrackStore((s) => s.hasHydrated);
  const ensureTodayLog = useGainTrackStore((s) => s.ensureTodayLog);
  const settings = useGainTrackStore((s) => s.settings);

  useEffect(() => {
    if (!hasHydrated) return;
    ensureTodayLog();
  }, [hasHydrated, ensureTodayLog]);

  useEffect(() => {
    if (!hasHydrated) return;
    (async () => {
      const granted = await requestNotificationPermissions();
      if (granted) {
        await rescheduleNotifications(settings);
      }
    })();
    // Only re-run when hydration completes; per-setting rescheduling is
    // handled explicitly wherever a notification setting is changed.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hasHydrated]);

  if (!hasHydrated) {
    return null;
  }

  return (
    <SafeAreaProvider>
      <ThemeProvider>
        <RootNavigator />
        <StatusBar style="auto" />
      </ThemeProvider>
    </SafeAreaProvider>
  );
}
