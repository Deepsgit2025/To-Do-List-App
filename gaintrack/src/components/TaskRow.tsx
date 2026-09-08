import React from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import { DailyTask } from '../types';
import { useTheme } from '../theme/ThemeProvider';

const CATEGORY_ICONS: Record<DailyTask['category'], keyof typeof Ionicons.glyphMap> = {
  workout: 'barbell-outline',
  diet: 'restaurant-outline',
  study: 'book-outline',
  sleep: 'moon-outline',
  custom: 'ellipse-outline',
};

interface Props {
  task: DailyTask;
  onToggle: () => void;
}

export default function TaskRow({ task, onToggle }: Props) {
  const theme = useTheme();
  return (
    <Pressable style={styles.row} onPress={onToggle}>
      <Ionicons
        name={task.completed ? 'checkmark-circle' : 'ellipse-outline'}
        size={24}
        color={task.completed ? theme.success : theme.textMuted}
      />
      <View style={styles.middle}>
        <Text
          style={[
            styles.label,
            { color: task.completed ? theme.textMuted : theme.text },
            task.completed && styles.strike,
          ]}
        >
          {task.label}
        </Text>
        <Text style={[styles.time, { color: theme.textMuted }]}>{task.scheduledTime}</Text>
      </View>
      <Ionicons name={CATEGORY_ICONS[task.category]} size={18} color={theme.textMuted} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', paddingVertical: 10 },
  middle: { flex: 1, marginLeft: 12 },
  label: { fontSize: 15, fontWeight: '500' },
  strike: { textDecorationLine: 'line-through' },
  time: { fontSize: 12, marginTop: 2 },
});
