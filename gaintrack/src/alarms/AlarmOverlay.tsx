import React, { useEffect, useRef } from 'react';
import { View, Text, StyleSheet, Vibration, Platform, Pressable } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import { useTheme } from '../theme/ThemeProvider';

const ALARM_DURATION_MS = 3000;
const VIBRATION_PATTERN = [0, 400, 200, 400, 200, 400];

interface Props {
  label: string;
  onDismiss: () => void;
}

export default function AlarmOverlay({ label, onDismiss }: Props) {
  const theme = useTheme();
  const onDismissRef = useRef(onDismiss);
  onDismissRef.current = onDismiss;

  useEffect(() => {
    if (Platform.OS !== 'web') {
      Vibration.vibrate(VIBRATION_PATTERN);
    }
    const timer = setTimeout(() => onDismissRef.current(), ALARM_DURATION_MS);
    return () => {
      clearTimeout(timer);
      if (Platform.OS !== 'web') Vibration.cancel();
    };
  }, []);

  return (
    <Pressable
      style={[StyleSheet.absoluteFill, styles.container, { backgroundColor: theme.primary }]}
      onPress={onDismiss}
    >
      <Ionicons name="alarm" size={72} color="#fff" />
      <Text style={styles.eyebrow}>GAINTRACK ALARM</Text>
      <Text style={styles.label}>{label}</Text>
      <Text style={styles.hint}>Tap anywhere to dismiss</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 999,
    elevation: 999,
    paddingHorizontal: 32,
  },
  eyebrow: { color: 'rgba(255,255,255,0.75)', fontSize: 13, fontWeight: '700', letterSpacing: 1, marginTop: 20 },
  label: { color: '#fff', fontSize: 28, fontWeight: '800', marginTop: 10, textAlign: 'center' },
  hint: { color: 'rgba(255,255,255,0.7)', fontSize: 13, marginTop: 28 },
});
