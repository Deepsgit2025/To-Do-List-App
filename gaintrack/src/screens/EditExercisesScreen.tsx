import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TextInput, Pressable, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';

import { useGainTrackStore } from '../store/useStore';
import { useTheme } from '../theme/ThemeProvider';
import Card from '../components/Card';
import { Exercise, ExerciseSession } from '../types';

const SESSIONS: { id: ExerciseSession; label: string }[] = [
  { id: 'warmup', label: 'Warm-up' },
  { id: 'set1', label: 'Set 1 — Morning' },
  { id: 'set2', label: 'Set 2 — Evening' },
];

function EditableExercise({ exercise }: { exercise: Exercise }) {
  const theme = useTheme();
  const upsertExercise = useGainTrackStore((s) => s.upsertExercise);
  const removeExercise = useGainTrackStore((s) => s.removeExercise);
  const [name, setName] = useState(exercise.name);
  const [sets, setSets] = useState(String(exercise.sets));
  const [reps, setReps] = useState(exercise.reps);

  const commit = () => {
    upsertExercise({ ...exercise, name, sets: parseInt(sets, 10) || exercise.sets, reps });
  };

  const confirmDelete = () => {
    Alert.alert('Remove exercise', `Remove "${exercise.name}"?`, [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Remove', style: 'destructive', onPress: () => removeExercise(exercise.id) },
    ]);
  };

  return (
    <View style={[styles.exerciseBlock, { borderColor: theme.border }]}>
      <View style={styles.exerciseTopRow}>
        <TextInput
          value={name}
          onChangeText={setName}
          onEndEditing={commit}
          style={[styles.nameInput, { color: theme.text, borderColor: theme.border }]}
        />
        <Pressable onPress={confirmDelete} hitSlop={6}>
          <Ionicons name="trash-outline" size={18} color={theme.danger} />
        </Pressable>
      </View>
      <View style={styles.metaRow}>
        <TextInput
          value={sets}
          onChangeText={setSets}
          onEndEditing={commit}
          keyboardType="number-pad"
          style={[styles.metaInput, { color: theme.text, borderColor: theme.border }]}
        />
        <Text style={[styles.x, { color: theme.textMuted }]}>x</Text>
        <TextInput
          value={reps}
          onChangeText={setReps}
          onEndEditing={commit}
          style={[styles.metaInput, { flex: 1, color: theme.text, borderColor: theme.border }]}
        />
      </View>
    </View>
  );
}

export default function EditExercisesScreen() {
  const theme = useTheme();
  const exercises = useGainTrackStore((s) => s.exercises);
  const upsertExercise = useGainTrackStore((s) => s.upsertExercise);

  const addExercise = (session: ExerciseSession) => {
    const id = `custom-${session}-${Date.now()}`;
    upsertExercise({
      id,
      sessionId: session,
      name: 'New exercise',
      sets: 3,
      reps: '12',
      instructions: [],
      completedToday: false,
    });
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.background }]} edges={['top']}>
      <ScrollView contentContainerStyle={styles.content}>
        {SESSIONS.map((session) => (
          <View key={session.id} style={styles.sessionSection}>
            <View style={styles.sessionHeaderRow}>
              <Text style={[styles.sessionTitle, { color: theme.text }]}>{session.label}</Text>
              <Pressable onPress={() => addExercise(session.id)} hitSlop={6}>
                <Ionicons name="add-circle-outline" size={22} color={theme.primary} />
              </Pressable>
            </View>
            <Card style={styles.card}>
              {exercises
                .filter((e) => e.sessionId === session.id)
                .map((ex) => (
                  <EditableExercise key={ex.id} exercise={ex} />
                ))}
            </Card>
          </View>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { padding: 20, paddingBottom: 40 },
  sessionSection: { marginBottom: 20 },
  sessionHeaderRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 },
  sessionTitle: { fontSize: 15, fontWeight: '700' },
  card: { paddingVertical: 4 },
  exerciseBlock: { borderTopWidth: StyleSheet.hairlineWidth, paddingVertical: 10 },
  exerciseTopRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  nameInput: { flex: 1, borderWidth: 1, borderRadius: 8, paddingHorizontal: 10, paddingVertical: 6, fontSize: 14 },
  metaRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 8 },
  metaInput: { borderWidth: 1, borderRadius: 8, paddingHorizontal: 10, paddingVertical: 6, fontSize: 13, width: 56 },
  x: { fontSize: 13 },
});
