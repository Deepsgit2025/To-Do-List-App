import React, { useMemo, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, Pressable, TextInput, Modal } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useGainTrackStore } from '../store/useStore';
import { useTheme } from '../theme/ThemeProvider';
import Card from '../components/Card';
import ContributionHeatmap from '../components/ContributionHeatmap';
import WeightChart from '../components/WeightChart';

export default function ProgressScreen() {
  const theme = useTheme();
  const dayLogs = useGainTrackStore((s) => s.dayLogs);
  const weeklyWeights = useGainTrackStore((s) => s.weeklyWeights);
  const addWeeklyWeight = useGainTrackStore((s) => s.addWeeklyWeight);
  const currentStreak = useGainTrackStore((s) => s.getCurrentStreak());
  const longestStreak = useGainTrackStore((s) => s.getLongestStreak());

  const [weightModalVisible, setWeightModalVisible] = useState(false);
  const [weightDraft, setWeightDraft] = useState('');

  const stats = useMemo(() => {
    const logs = Object.values(dayLogs);
    const totalDaysTracked = logs.length;
    const totalWorkouts = logs.filter((l) => l.workoutSet1Done || l.workoutSet2Done).length;
    const avgCompletion = totalDaysTracked
      ? Math.round(logs.reduce((sum, l) => sum + l.completionPercent, 0) / totalDaysTracked)
      : 0;
    return { totalDaysTracked, totalWorkouts, avgCompletion };
  }, [dayLogs]);

  const saveWeight = () => {
    const value = parseFloat(weightDraft);
    if (!isNaN(value) && value > 0) {
      addWeeklyWeight(value);
    }
    setWeightDraft('');
    setWeightModalVisible(false);
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.background }]} edges={['top']}>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={[styles.header, { color: theme.text }]}>Progress</Text>

        <Card style={styles.card}>
          <Text style={[styles.cardTitle, { color: theme.text }]}>Contribution heatmap</Text>
          <ContributionHeatmap dayLogs={dayLogs} weeks={26} />
        </Card>

        <View style={styles.streakRow}>
          <Card style={styles.streakCard}>
            <Text style={[styles.streakValue, { color: theme.warning }]}>🔥 {currentStreak}</Text>
            <Text style={[styles.streakLabel, { color: theme.textMuted }]}>Current streak</Text>
          </Card>
          <Card style={styles.streakCard}>
            <Text style={[styles.streakValue, { color: theme.primary }]}>🏆 {longestStreak}</Text>
            <Text style={[styles.streakLabel, { color: theme.textMuted }]}>Longest streak</Text>
          </Card>
        </View>

        <Card style={styles.card}>
          <View style={styles.cardHeaderRow}>
            <Text style={[styles.cardTitle, { color: theme.text }]}>Weight over time</Text>
            <Pressable
              onPress={() => setWeightModalVisible(true)}
              style={[styles.addWeightButton, { backgroundColor: theme.primary }]}
            >
              <Text style={styles.addWeightText}>+ Add weight</Text>
            </Pressable>
          </View>
          <WeightChart entries={weeklyWeights} />
        </Card>

        <Card style={styles.card}>
          <Text style={[styles.cardTitle, { color: theme.text }]}>Stats</Text>
          <View style={styles.statsRow}>
            <View style={styles.statItem}>
              <Text style={[styles.statValue, { color: theme.text }]}>{stats.totalWorkouts}</Text>
              <Text style={[styles.statLabel, { color: theme.textMuted }]}>Workouts</Text>
            </View>
            <View style={styles.statItem}>
              <Text style={[styles.statValue, { color: theme.text }]}>{stats.totalDaysTracked}</Text>
              <Text style={[styles.statLabel, { color: theme.textMuted }]}>Days tracked</Text>
            </View>
            <View style={styles.statItem}>
              <Text style={[styles.statValue, { color: theme.text }]}>{stats.avgCompletion}%</Text>
              <Text style={[styles.statLabel, { color: theme.textMuted }]}>Avg completion</Text>
            </View>
          </View>
        </Card>
      </ScrollView>

      <Modal
        visible={weightModalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setWeightModalVisible(false)}
      >
        <View style={styles.modalBackdrop}>
          <View style={[styles.modalCard, { backgroundColor: theme.card }]}>
            <Text style={[styles.modalTitle, { color: theme.text }]}>Log this week's weight</Text>
            <TextInput
              value={weightDraft}
              onChangeText={setWeightDraft}
              placeholder="e.g. 68.5"
              placeholderTextColor={theme.textMuted}
              keyboardType="decimal-pad"
              style={[styles.input, { color: theme.text, borderColor: theme.border }]}
            />
            <View style={styles.modalActions}>
              <Pressable onPress={() => setWeightModalVisible(false)} style={styles.modalButton}>
                <Text style={{ color: theme.textMuted }}>Cancel</Text>
              </Pressable>
              <Pressable onPress={saveWeight} style={styles.modalButton}>
                <Text style={{ color: theme.primary, fontWeight: '700' }}>Save</Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { padding: 20, paddingBottom: 40 },
  header: { fontSize: 22, fontWeight: '700', marginBottom: 16 },
  card: { marginBottom: 16 },
  cardHeaderRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  cardTitle: { fontSize: 15, fontWeight: '700', marginBottom: 12 },
  streakRow: { flexDirection: 'row', gap: 12, marginBottom: 16 },
  streakCard: { flex: 1, alignItems: 'center' },
  streakValue: { fontSize: 22, fontWeight: '800' },
  streakLabel: { fontSize: 12, marginTop: 4 },
  addWeightButton: { borderRadius: 8, paddingHorizontal: 10, paddingVertical: 6 },
  addWeightText: { color: '#fff', fontSize: 12, fontWeight: '700' },
  statsRow: { flexDirection: 'row', justifyContent: 'space-between' },
  statItem: { alignItems: 'center', flex: 1 },
  statValue: { fontSize: 18, fontWeight: '800' },
  statLabel: { fontSize: 11, marginTop: 4, textAlign: 'center' },
  modalBackdrop: { flex: 1, backgroundColor: 'rgba(0,0,0,0.4)', alignItems: 'center', justifyContent: 'center' },
  modalCard: { width: '82%', borderRadius: 16, padding: 20 },
  modalTitle: { fontSize: 15, fontWeight: '700', marginBottom: 12 },
  input: { borderWidth: 1, borderRadius: 8, paddingHorizontal: 12, paddingVertical: 8, fontSize: 14 },
  modalActions: { flexDirection: 'row', justifyContent: 'flex-end', gap: 20, marginTop: 16 },
  modalButton: { paddingVertical: 6, paddingHorizontal: 4 },
});
