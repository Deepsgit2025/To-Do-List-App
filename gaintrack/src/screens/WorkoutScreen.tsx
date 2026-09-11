import React, { useEffect, useMemo, useRef, useState } from 'react';
import { View, Text, StyleSheet, Pressable, ScrollView, TextInput, Modal } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';

import { useGainTrackStore } from '../store/useStore';
import { useTheme } from '../theme/ThemeProvider';
import Card from '../components/Card';
import { Exercise, ExerciseSession } from '../types';
import { announceCountdownDone, announceCountdownStart, announceExercise, announceSessionDone } from '../utils/speech';

function CountdownButton({ exerciseName, seconds }: { exerciseName: string; seconds: number }) {
  const theme = useTheme();
  const [remaining, setRemaining] = useState<number | null>(null);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, []);

  const start = () => {
    if (remaining !== null) return;
    setRemaining(seconds);
    announceCountdownStart(exerciseName, seconds);
    intervalRef.current = setInterval(() => {
      setRemaining((prev) => {
        if (prev === null) return null;
        if (prev <= 1) {
          if (intervalRef.current) clearInterval(intervalRef.current);
          Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
          announceCountdownDone();
          return null;
        }
        return prev - 1;
      });
    }, 1000);
  };

  return (
    <Pressable
      onPress={start}
      style={[styles.timerButton, { borderColor: theme.primary }]}
      disabled={remaining !== null}
    >
      <Ionicons name="timer-outline" size={16} color={theme.primary} />
      <Text style={[styles.timerText, { color: theme.primary }]}>
        {remaining !== null ? `${remaining}s` : `Start ${seconds}s`}
      </Text>
    </Pressable>
  );
}

function ExerciseRow({ exercise }: { exercise: Exercise }) {
  const theme = useTheme();
  const [expanded, setExpanded] = useState(false);
  const [editing, setEditing] = useState(false);
  const [noteDraft, setNoteDraft] = useState(exercise.currentLoadNote ?? '');
  const toggleExercise = useGainTrackStore((s) => s.toggleExercise);
  const updateExerciseLoadNote = useGainTrackStore((s) => s.updateExerciseLoadNote);

  const toggleExpanded = () => {
    setExpanded((e) => {
      const next = !e;
      if (next) announceExercise(exercise);
      return next;
    });
  };

  return (
    <View style={[styles.exerciseRow, { borderColor: theme.border }]}>
      <View style={styles.exerciseHeader}>
        <Pressable onPress={() => toggleExercise(exercise.id)} hitSlop={6}>
          <Ionicons
            name={exercise.completedToday ? 'checkmark-circle' : 'ellipse-outline'}
            size={22}
            color={exercise.completedToday ? theme.success : theme.textMuted}
          />
        </Pressable>
        <Pressable style={styles.exerciseTitleWrap} onPress={toggleExpanded}>
          <Text style={[styles.exerciseName, { color: theme.text }]}>{exercise.name}</Text>
          <Text style={[styles.exerciseMeta, { color: theme.textMuted }]}>
            {exercise.sets} x {exercise.reps}
            {exercise.currentLoadNote ? ` · ${exercise.currentLoadNote}` : ''}
          </Text>
        </Pressable>
        <Pressable onPress={() => announceExercise(exercise)} hitSlop={6}>
          <Ionicons name="volume-high-outline" size={19} color={theme.primary} />
        </Pressable>
        <Pressable onPress={() => setEditing(true)} hitSlop={6}>
          <Ionicons name="pencil-outline" size={18} color={theme.textMuted} />
        </Pressable>
        <Pressable onPress={toggleExpanded} hitSlop={6}>
          <Ionicons name={expanded ? 'chevron-up' : 'chevron-down'} size={18} color={theme.textMuted} />
        </Pressable>
      </View>

      {expanded && (
        <View style={styles.exerciseDetail}>
          {exercise.instructions.map((line, i) => (
            <Text key={i} style={[styles.instructionLine, { color: theme.textMuted }]}>
              {i + 1}. {line}
            </Text>
          ))}
          {exercise.isTimeBased && exercise.timeSeconds && (
            <CountdownButton exerciseName={exercise.name} seconds={exercise.timeSeconds} />
          )}
        </View>
      )}

      <Modal visible={editing} transparent animationType="fade" onRequestClose={() => setEditing(false)}>
        <View style={styles.modalBackdrop}>
          <View style={[styles.modalCard, { backgroundColor: theme.card }]}>
            <Text style={[styles.modalTitle, { color: theme.text }]}>Update load / progress</Text>
            <TextInput
              value={noteDraft}
              onChangeText={setNoteDraft}
              placeholder="e.g. 2x1L bottles"
              placeholderTextColor={theme.textMuted}
              style={[styles.input, { color: theme.text, borderColor: theme.border }]}
            />
            <View style={styles.modalActions}>
              <Pressable onPress={() => setEditing(false)} style={styles.modalButton}>
                <Text style={{ color: theme.textMuted }}>Cancel</Text>
              </Pressable>
              <Pressable
                onPress={() => {
                  updateExerciseLoadNote(exercise.id, noteDraft);
                  setEditing(false);
                }}
                style={styles.modalButton}
              >
                <Text style={{ color: theme.primary, fontWeight: '700' }}>Save</Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

function SessionCard({
  title,
  session,
  subtitle,
}: {
  title: string;
  session: ExerciseSession;
  subtitle: string;
}) {
  const theme = useTheme();
  const [collapsed, setCollapsed] = useState(false);
  const allExercises = useGainTrackStore((s) => s.exercises);
  const exercises = useMemo(() => allExercises.filter((e) => e.sessionId === session), [allExercises, session]);
  const markSessionDone = useGainTrackStore((s) => s.markSessionDone);

  const doneCount = exercises.filter((e) => e.completedToday).length;

  return (
    <Card style={styles.sessionCard}>
      <Pressable style={styles.sessionHeader} onPress={() => setCollapsed((c) => !c)}>
        <View>
          <Text style={[styles.sessionTitle, { color: theme.text }]}>{title}</Text>
          <Text style={[styles.sessionSubtitle, { color: theme.textMuted }]}>{subtitle}</Text>
        </View>
        <View style={styles.sessionHeaderRight}>
          <Text style={[styles.sessionProgress, { color: theme.textMuted }]}>
            {doneCount}/{exercises.length}
          </Text>
          <Ionicons name={collapsed ? 'chevron-down' : 'chevron-up'} size={20} color={theme.textMuted} />
        </View>
      </Pressable>

      {!collapsed && (
        <>
          {exercises.map((ex) => (
            <ExerciseRow key={ex.id} exercise={ex} />
          ))}
          {(session === 'set1' || session === 'set2') && (
            <Pressable
              onPress={() => {
                markSessionDone(session);
                announceSessionDone(title);
              }}
              style={[styles.markDoneButton, { backgroundColor: theme.primary }]}
            >
              <Text style={styles.markDoneText}>Mark full session done</Text>
            </Pressable>
          )}
        </>
      )}
    </Card>
  );
}

export default function WorkoutScreen() {
  const theme = useTheme();
  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.background }]} edges={['top']}>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={[styles.header, { color: theme.text }]}>Workout</Text>
        <SessionCard title="Warm-up" session="warmup" subtitle="Before either session" />
        <SessionCard title="Set 1 — Morning" session="set1" subtitle="Push + Core · 6:00 AM" />
        <SessionCard title="Set 2 — Evening" session="set2" subtitle="Legs + Pull + Core · 6:35 PM" />
        <SessionCard title="Arms — Biceps & Triceps" session="arms" subtitle="Optional bonus · anytime" />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { padding: 20, paddingBottom: 40 },
  header: { fontSize: 22, fontWeight: '700', marginBottom: 16 },
  sessionCard: { marginBottom: 16, padding: 0, overflow: 'hidden' },
  sessionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
  },
  sessionHeaderRight: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  sessionTitle: { fontSize: 16, fontWeight: '700' },
  sessionSubtitle: { fontSize: 12, marginTop: 2 },
  sessionProgress: { fontSize: 13, fontWeight: '600' },
  exerciseRow: { borderTopWidth: StyleSheet.hairlineWidth, paddingHorizontal: 16, paddingVertical: 10 },
  exerciseHeader: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  exerciseTitleWrap: { flex: 1 },
  exerciseName: { fontSize: 14, fontWeight: '600' },
  exerciseMeta: { fontSize: 12, marginTop: 2 },
  exerciseDetail: { marginTop: 8, marginLeft: 32 },
  instructionLine: { fontSize: 12, marginBottom: 4, lineHeight: 17 },
  timerButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 6,
    alignSelf: 'flex-start',
    marginTop: 4,
  },
  timerText: { fontSize: 12, fontWeight: '600' },
  markDoneButton: { margin: 16, borderRadius: 10, paddingVertical: 12, alignItems: 'center' },
  markDoneText: { color: '#fff', fontWeight: '700', fontSize: 14 },
  modalBackdrop: { flex: 1, backgroundColor: 'rgba(0,0,0,0.4)', alignItems: 'center', justifyContent: 'center' },
  modalCard: { width: '82%', borderRadius: 16, padding: 20 },
  modalTitle: { fontSize: 15, fontWeight: '700', marginBottom: 12 },
  input: { borderWidth: 1, borderRadius: 8, paddingHorizontal: 12, paddingVertical: 8, fontSize: 14 },
  modalActions: { flexDirection: 'row', justifyContent: 'flex-end', gap: 20, marginTop: 16 },
  modalButton: { paddingVertical: 6, paddingHorizontal: 4 },
});
