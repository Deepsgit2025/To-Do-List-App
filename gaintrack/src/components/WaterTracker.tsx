import React from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import { useTheme } from '../theme/ThemeProvider';
import { useGainTrackStore } from '../store/useStore';
import { todayKey } from '../utils/date';

export default function WaterTracker() {
  const theme = useTheme();
  const today = todayKey();
  const glasses = useGainTrackStore((s) => s.dayLogs[today]?.waterGlasses ?? 0);
  const target = useGainTrackStore((s) => s.settings.waterTargetGlasses);
  const addWater = useGainTrackStore((s) => s.addWater);

  const cups = Array.from({ length: Math.max(target, glasses) }, (_, i) => i < glasses);

  return (
    <View>
      <View style={styles.headerRow}>
        <Text style={[styles.title, { color: theme.text }]}>Water</Text>
        <Text style={[styles.subtitle, { color: theme.textMuted }]}>
          {glasses}/{target} glasses
        </Text>
      </View>
      <View style={styles.cupsRow}>
        {cups.map((filled, i) => (
          <Pressable
            key={i}
            onPress={() => addWater(today, filled ? -1 : 1)}
            hitSlop={4}
            style={styles.cupButton}
          >
            <Ionicons
              name={filled ? 'water' : 'water-outline'}
              size={26}
              color={filled ? theme.primary : theme.textMuted}
            />
          </Pressable>
        ))}
        <Pressable
          onPress={() => addWater(today, 1)}
          style={[styles.addButton, { backgroundColor: theme.primaryLight }]}
        >
          <Ionicons name="add" size={18} color={theme.primaryDark} />
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  headerRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 },
  title: { fontSize: 16, fontWeight: '700' },
  subtitle: { fontSize: 13 },
  cupsRow: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 6 },
  cupButton: { padding: 2 },
  addButton: {
    width: 30,
    height: 30,
    borderRadius: 15,
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: 4,
  },
});
