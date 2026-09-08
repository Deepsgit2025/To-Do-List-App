import React, { useCallback, useState } from 'react';
import { View, Text, StyleSheet, FlatList, RefreshControl } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useGainTrackStore } from '../store/useStore';
import { useTheme } from '../theme/ThemeProvider';
import { todayKey, formatDisplayDate } from '../utils/date';
import ProgressRing from '../components/ProgressRing';
import TaskRow from '../components/TaskRow';
import Card from '../components/Card';
import WaterTracker from '../components/WaterTracker';
import { DailyTask } from '../types';

const COLLEGE_WINDOW = { start: '09:30', end: '18:20' };

function isDuringCollege(time: string) {
  return time >= COLLEGE_WINDOW.start && time < COLLEGE_WINDOW.end;
}

export default function TodayScreen() {
  const theme = useTheme();
  const today = todayKey();
  const ensureTodayLog = useGainTrackStore((s) => s.ensureTodayLog);
  const log = useGainTrackStore((s) => s.dayLogs[today]);
  const toggleTask = useGainTrackStore((s) => s.toggleTask);
  const currentStreak = useGainTrackStore((s) => s.getCurrentStreak());
  const [refreshing, setRefreshing] = useState(false);

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    ensureTodayLog();
    setTimeout(() => setRefreshing(false), 300);
  }, [ensureTodayLog]);

  if (!log) {
    return (
      <SafeAreaView style={[styles.container, { backgroundColor: theme.background }]}>
        <Text style={{ color: theme.text }}>Loading today's plan…</Text>
      </SafeAreaView>
    );
  }

  const renderTask = ({ item }: { item: DailyTask }) => {
    const mutedByCollege = isDuringCollege(item.scheduledTime) && item.category === 'study';
    return (
      <TaskRow
        task={mutedByCollege ? { ...item, label: `${item.label} (paused)` } : item}
        onToggle={() => toggleTask(today, item.id)}
      />
    );
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.background }]} edges={['top']}>
      <FlatList
        data={log.tasks}
        keyExtractor={(item) => item.id}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
        contentContainerStyle={styles.listContent}
        ListHeaderComponent={
          <View>
            <View style={styles.headerRow}>
              <View>
                <Text style={[styles.date, { color: theme.text }]}>{formatDisplayDate(today)}</Text>
                <Text style={[styles.streak, { color: theme.warning }]}>🔥 {currentStreak} day streak</Text>
              </View>
              <ProgressRing percent={log.completionPercent} />
            </View>
            <Card style={styles.waterCard}>
              <WaterTracker />
            </Card>
            <Text style={[styles.sectionHeader, { color: theme.textMuted }]}>
              Today's timeline · study reminders pause during college (9:30–6:20)
            </Text>
          </View>
        }
        renderItem={renderTask}
        ItemSeparatorComponent={() => <View style={[styles.separator, { backgroundColor: theme.border }]} />}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  listContent: { paddingHorizontal: 20, paddingBottom: 40 },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 12,
    marginBottom: 16,
  },
  date: { fontSize: 20, fontWeight: '700' },
  streak: { fontSize: 14, fontWeight: '600', marginTop: 6 },
  waterCard: { marginBottom: 20 },
  sectionHeader: { fontSize: 13, fontWeight: '600', marginBottom: 4, textTransform: 'uppercase' },
  separator: { height: StyleSheet.hairlineWidth, marginLeft: 36 },
});
