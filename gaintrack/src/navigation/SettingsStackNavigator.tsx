import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

import { SettingsStackParamList } from './types';
import SettingsScreen from '../screens/SettingsScreen';
import EditScheduleScreen from '../screens/EditScheduleScreen';
import EditExercisesScreen from '../screens/EditExercisesScreen';
import EditMealsScreen from '../screens/EditMealsScreen';
import { useTheme } from '../theme/ThemeProvider';

const Stack = createNativeStackNavigator<SettingsStackParamList>();

export default function SettingsStackNavigator() {
  const theme = useTheme();
  return (
    <Stack.Navigator
      screenOptions={{
        headerStyle: { backgroundColor: theme.card },
        headerTintColor: theme.text,
        headerShadowVisible: false,
      }}
    >
      <Stack.Screen name="SettingsHome" component={SettingsScreen} options={{ title: 'Settings' }} />
      <Stack.Screen name="EditSchedule" component={EditScheduleScreen} options={{ title: 'Daily Schedule' }} />
      <Stack.Screen name="EditExercises" component={EditExercisesScreen} options={{ title: 'Exercises' }} />
      <Stack.Screen name="EditMeals" component={EditMealsScreen} options={{ title: 'Meals' }} />
    </Stack.Navigator>
  );
}
