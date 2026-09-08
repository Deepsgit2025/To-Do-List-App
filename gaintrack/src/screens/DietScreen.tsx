import React, { useMemo, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, Pressable, TextInput } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';

import { useGainTrackStore } from '../store/useStore';
import { useTheme } from '../theme/ThemeProvider';
import { todayKey } from '../utils/date';
import Card from '../components/Card';
import WaterTracker from '../components/WaterTracker';
import { MealEntry } from '../types';

const SLOT_TIME: Record<string, string> = {
  preworkout: '06:30',
  breakfast: '07:00',
  midmorning: '11:00',
  lunch: '13:00',
  eveningsnack: '18:30',
  dinner: '19:20',
  beforebed: '22:15',
};

function MealCard({ meal }: { meal: MealEntry }) {
  const theme = useTheme();
  const today = todayKey();
  const toggleMealEaten = useGainTrackStore((s) => s.toggleMealEaten);
  const setMealNote = useGainTrackStore((s) => s.setMealNote);
  const [noteVisible, setNoteVisible] = useState(!!meal.customNote);
  const [note, setNote] = useState(meal.customNote ?? '');

  return (
    <Card style={styles.mealCard}>
      <View style={styles.mealHeader}>
        <View style={{ flex: 1 }}>
          <Text style={[styles.mealTime, { color: theme.textMuted }]}>
            {SLOT_TIME[meal.mealSlot] ?? ''}
          </Text>
          <Text style={[styles.mealPlanned, { color: theme.text }]}>{meal.planned}</Text>
          <Text style={[styles.mealMacros, { color: theme.textMuted }]}>
            ~{meal.estCalories} kcal · {meal.estProtein}g protein
          </Text>
        </View>
        <Pressable onPress={() => toggleMealEaten(today, meal.id)} hitSlop={6}>
          <Ionicons
            name={meal.eaten ? 'checkmark-circle' : 'ellipse-outline'}
            size={26}
            color={meal.eaten ? theme.success : theme.textMuted}
          />
        </Pressable>
      </View>
      {noteVisible ? (
        <TextInput
          value={note}
          onChangeText={(t) => {
            setNote(t);
            setMealNote(today, meal.id, t);
          }}
          placeholder="Substitution / note"
          placeholderTextColor={theme.textMuted}
          style={[styles.noteInput, { color: theme.text, borderColor: theme.border }]}
        />
      ) : (
        <Pressable onPress={() => setNoteVisible(true)}>
          <Text style={[styles.addNote, { color: theme.primary }]}>+ Add note</Text>
        </Pressable>
      )}
    </Card>
  );
}

export default function DietScreen() {
  const theme = useTheme();
  const today = todayKey();
  const log = useGainTrackStore((s) => s.dayLogs[today]);
  const calorieTarget = useGainTrackStore((s) => s.settings.dailyCalorieTarget);
  const proteinTarget = useGainTrackStore((s) => s.settings.dailyProteinTarget);

  const meals = useMemo(() => {
    if (!log) return [];
    return [...log.mealsLogged].sort(
      (a, b) => (SLOT_TIME[a.mealSlot] ?? '').localeCompare(SLOT_TIME[b.mealSlot] ?? '')
    );
  }, [log]);

  if (!log) {
    return (
      <SafeAreaView style={[styles.container, { backgroundColor: theme.background }]}>
        <Text style={{ color: theme.text }}>Loading…</Text>
      </SafeAreaView>
    );
  }

  const loggedCount = meals.filter((m) => m.eaten).length;
  const totalCalories = meals.filter((m) => m.eaten).reduce((sum, m) => sum + m.estCalories, 0);
  const totalProtein = meals.filter((m) => m.eaten).reduce((sum, m) => sum + m.estProtein, 0);

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.background }]} edges={['top']}>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={[styles.header, { color: theme.text }]}>Diet</Text>

        <Card style={styles.tallyCard}>
          <Text style={[styles.tallyTitle, { color: theme.text }]}>
            {loggedCount}/{meals.length} meals logged
          </Text>
          <View style={styles.badgeRow}>
            <View style={[styles.badge, { backgroundColor: theme.primaryLight }]}>
              <Text style={[styles.badgeText, { color: theme.primaryDark }]}>
                {totalCalories}/{calorieTarget} kcal
              </Text>
            </View>
            <View style={[styles.badge, { backgroundColor: theme.primaryLight }]}>
              <Text style={[styles.badgeText, { color: theme.primaryDark }]}>
                {totalProtein}/{proteinTarget}g protein
              </Text>
            </View>
          </View>
        </Card>

        <Card style={styles.waterCard}>
          <WaterTracker />
        </Card>

        {meals.map((meal) => (
          <MealCard key={meal.id} meal={meal} />
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { padding: 20, paddingBottom: 40 },
  header: { fontSize: 22, fontWeight: '700', marginBottom: 16 },
  tallyCard: { marginBottom: 16 },
  tallyTitle: { fontSize: 15, fontWeight: '700', marginBottom: 10 },
  badgeRow: { flexDirection: 'row', gap: 8 },
  badge: { borderRadius: 8, paddingHorizontal: 10, paddingVertical: 6 },
  badgeText: { fontSize: 12, fontWeight: '700' },
  waterCard: { marginBottom: 16 },
  mealCard: { marginBottom: 12 },
  mealHeader: { flexDirection: 'row', alignItems: 'flex-start' },
  mealTime: { fontSize: 11, fontWeight: '600', marginBottom: 2 },
  mealPlanned: { fontSize: 14, fontWeight: '600' },
  mealMacros: { fontSize: 12, marginTop: 4 },
  noteInput: { marginTop: 10, borderWidth: 1, borderRadius: 8, paddingHorizontal: 10, paddingVertical: 6, fontSize: 13 },
  addNote: { fontSize: 12, fontWeight: '600', marginTop: 10 },
});
