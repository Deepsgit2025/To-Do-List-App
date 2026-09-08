import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TextInput, Pressable, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';

import { useGainTrackStore } from '../store/useStore';
import { useTheme } from '../theme/ThemeProvider';
import Card from '../components/Card';
import { MealTemplate } from '../types';

function EditableMeal({ meal }: { meal: MealTemplate }) {
  const theme = useTheme();
  const upsertMealTemplate = useGainTrackStore((s) => s.upsertMealTemplate);
  const removeMealTemplate = useGainTrackStore((s) => s.removeMealTemplate);
  const [planned, setPlanned] = useState(meal.planned);
  const [calories, setCalories] = useState(String(meal.estCalories));
  const [protein, setProtein] = useState(String(meal.estProtein));

  const commit = () => {
    upsertMealTemplate({
      ...meal,
      planned,
      estCalories: parseInt(calories, 10) || 0,
      estProtein: parseInt(protein, 10) || 0,
    });
  };

  const confirmDelete = () => {
    Alert.alert('Remove meal', `Remove "${meal.planned}"?`, [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Remove', style: 'destructive', onPress: () => removeMealTemplate(meal.id) },
    ]);
  };

  return (
    <View style={[styles.mealBlock, { borderColor: theme.border }]}>
      <View style={styles.topRow}>
        <Text style={[styles.time, { color: theme.textMuted }]}>{meal.time}</Text>
        <Pressable onPress={confirmDelete} hitSlop={6}>
          <Ionicons name="trash-outline" size={18} color={theme.danger} />
        </Pressable>
      </View>
      <TextInput
        value={planned}
        onChangeText={setPlanned}
        onEndEditing={commit}
        style={[styles.plannedInput, { color: theme.text, borderColor: theme.border }]}
        multiline
      />
      <View style={styles.macroRow}>
        <TextInput
          value={calories}
          onChangeText={setCalories}
          onEndEditing={commit}
          keyboardType="number-pad"
          style={[styles.macroInput, { color: theme.text, borderColor: theme.border }]}
        />
        <Text style={[styles.macroLabel, { color: theme.textMuted }]}>kcal</Text>
        <TextInput
          value={protein}
          onChangeText={setProtein}
          onEndEditing={commit}
          keyboardType="number-pad"
          style={[styles.macroInput, { color: theme.text, borderColor: theme.border }]}
        />
        <Text style={[styles.macroLabel, { color: theme.textMuted }]}>g protein</Text>
      </View>
    </View>
  );
}

export default function EditMealsScreen() {
  const theme = useTheme();
  const mealTemplates = useGainTrackStore((s) => s.mealTemplates);
  const upsertMealTemplate = useGainTrackStore((s) => s.upsertMealTemplate);

  const addMeal = () => {
    const id = `custom-meal-${Date.now()}`;
    upsertMealTemplate({
      id,
      mealSlot: 'midmorning',
      time: '12:00',
      planned: 'New meal',
      estCalories: 200,
      estProtein: 10,
    });
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.background }]} edges={['top']}>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.headerRow}>
          <Text style={[styles.hint, { color: theme.textMuted }]}>Tap a field, edit, then tap away to save.</Text>
          <Pressable onPress={addMeal} hitSlop={6}>
            <Ionicons name="add-circle-outline" size={22} color={theme.primary} />
          </Pressable>
        </View>
        <Card style={styles.card}>
          {[...mealTemplates]
            .sort((a, b) => a.time.localeCompare(b.time))
            .map((meal, idx) => (
              <View key={meal.id}>
                {idx > 0 && <View style={[styles.divider, { backgroundColor: theme.border }]} />}
                <EditableMeal meal={meal} />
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
  headerRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 },
  hint: { fontSize: 12, flex: 1, marginRight: 10, lineHeight: 17 },
  card: { paddingVertical: 4 },
  mealBlock: { paddingVertical: 10 },
  topRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 },
  time: { fontSize: 11, fontWeight: '700' },
  plannedInput: { borderWidth: 1, borderRadius: 8, paddingHorizontal: 10, paddingVertical: 8, fontSize: 13 },
  macroRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 8 },
  macroInput: { borderWidth: 1, borderRadius: 8, paddingHorizontal: 8, paddingVertical: 6, fontSize: 12, width: 56 },
  macroLabel: { fontSize: 11, marginRight: 10 },
  divider: { height: StyleSheet.hairlineWidth },
});
