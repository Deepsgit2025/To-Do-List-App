import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';

import {
  AppSettings,
  DailyTask,
  DayLog,
  Exercise,
  MealEntry,
  MealTemplate,
  ScheduleTemplateItem,
  WeeklyWeightEntry,
} from '../types';
import {
  ALL_EXERCISES,
  DAILY_CALORIE_TARGET,
  DAILY_PROTEIN_TARGET,
  DEFAULT_MEALS,
  DEFAULT_SCHEDULE,
  WATER_TARGET_GLASSES,
} from '../data/seed';
import { dateKeyDaysAgo, todayKey } from '../utils/date';

const STREAK_THRESHOLD = 1;

function buildTasksFromSchedule(schedule: ScheduleTemplateItem[]): DailyTask[] {
  return schedule.map((item) => ({
    id: item.id,
    category: item.category,
    label: item.label,
    scheduledTime: item.time,
    completed: false,
  }));
}

function buildMealsFromTemplate(templates: MealTemplate[]): MealEntry[] {
  return templates.map((m) => ({
    id: m.id,
    mealSlot: m.mealSlot,
    planned: m.planned,
    eaten: false,
    estCalories: m.estCalories,
    estProtein: m.estProtein,
  }));
}

function computeCompletionPercent(log: Pick<DayLog, 'tasks'>): number {
  if (log.tasks.length === 0) return 0;
  const done = log.tasks.filter((t) => t.completed).length;
  return Math.round((done / log.tasks.length) * 100);
}

function createEmptyDayLog(
  date: string,
  schedule: ScheduleTemplateItem[],
  mealTemplates: MealTemplate[]
): DayLog {
  return {
    date,
    tasks: buildTasksFromSchedule(schedule),
    workoutSet1Done: false,
    workoutSet2Done: false,
    mealsLogged: buildMealsFromTemplate(mealTemplates),
    waterGlasses: 0,
    completionPercent: 0,
  };
}

function seededRandom(seed: number): number {
  const x = Math.sin(seed) * 10000;
  return x - Math.floor(x);
}

function generateMockHistory(
  schedule: ScheduleTemplateItem[],
  mealTemplates: MealTemplate[]
): Record<string, DayLog> {
  const logs: Record<string, DayLog> = {};
  for (let i = 1; i <= 182; i++) {
    const date = dateKeyDaysAgo(i);
    const rand = seededRandom(i * 7.13);
    const skip = rand < 0.12;
    const tasks = buildTasksFromSchedule(schedule).map((t, idx) => {
      const taskRand = seededRandom(i * 31.7 + idx * 3.1);
      return { ...t, completed: !skip && taskRand > 0.25 };
    });
    const meals = buildMealsFromTemplate(mealTemplates).map((m, idx) => {
      const mealRand = seededRandom(i * 17.3 + idx * 5.9);
      return { ...m, eaten: !skip && mealRand > 0.3 };
    });
    const log: DayLog = {
      date,
      tasks,
      workoutSet1Done: !skip && seededRandom(i * 2.2) > 0.35,
      workoutSet2Done: !skip && seededRandom(i * 4.4) > 0.4,
      mealsLogged: meals,
      waterGlasses: skip ? 0 : Math.round(seededRandom(i * 9.9) * 8),
      completionPercent: 0,
      sleepHours: skip ? undefined : 6 + Math.round(seededRandom(i * 6.6) * 3),
    };
    log.completionPercent = computeCompletionPercent(log);
    logs[date] = log;
  }
  return logs;
}

function generateMockWeights(): WeeklyWeightEntry[] {
  const entries: WeeklyWeightEntry[] = [];
  let weight = 68;
  for (let i = 12; i >= 0; i--) {
    weight += (seededRandom(i * 3.3) - 0.4) * 0.5;
    entries.push({ date: dateKeyDaysAgo(i * 7), weightKg: Math.round(weight * 10) / 10 });
  }
  return entries;
}

const DEFAULT_SETTINGS: AppSettings = {
  darkMode: false,
  notifications: {
    workoutSet1Enabled: true,
    workoutSet1Time: '06:00',
    workoutSet2Enabled: true,
    workoutSet2Time: '18:35',
    mealRemindersEnabled: false,
    dinnerTime: '19:20',
    sleepReminderEnabled: true,
    sleepTime: '22:15',
  },
  dailyCalorieTarget: DAILY_CALORIE_TARGET,
  dailyProteinTarget: DAILY_PROTEIN_TARGET,
  waterTargetGlasses: WATER_TARGET_GLASSES,
};

interface GainTrackState {
  hasHydrated: boolean;
  hasSeededMockHistory: boolean;
  schedule: ScheduleTemplateItem[];
  mealTemplates: MealTemplate[];
  dayLogs: Record<string, DayLog>;
  exercises: Exercise[];
  weeklyWeights: WeeklyWeightEntry[];
  settings: AppSettings;

  setHasHydrated: (v: boolean) => void;
  ensureTodayLog: () => void;
  getLog: (date: string) => DayLog;
  toggleTask: (date: string, taskId: string) => void;
  addWater: (date: string, delta: number) => void;
  toggleMealEaten: (date: string, mealId: string) => void;
  setMealNote: (date: string, mealId: string, note: string) => void;
  toggleExercise: (exerciseId: string) => void;
  markSessionDone: (session: 'set1' | 'set2') => void;
  updateExerciseLoadNote: (exerciseId: string, note: string) => void;
  upsertExercise: (exercise: Exercise) => void;
  removeExercise: (exerciseId: string) => void;
  upsertMealTemplate: (meal: MealTemplate) => void;
  removeMealTemplate: (mealId: string) => void;
  addWeeklyWeight: (weightKg: number, date?: string) => void;
  updateScheduleItem: (id: string, updates: Partial<ScheduleTemplateItem>) => void;
  updateSettings: (updates: Partial<AppSettings>) => void;
  updateNotificationSettings: (updates: Partial<AppSettings['notifications']>) => void;
  resetAllData: () => void;
  getCurrentStreak: () => number;
  getLongestStreak: () => number;
}

export const useGainTrackStore = create<GainTrackState>()(
  persist(
    (set, get) => ({
      hasHydrated: false,
      hasSeededMockHistory: false,
      schedule: DEFAULT_SCHEDULE,
      mealTemplates: DEFAULT_MEALS,
      dayLogs: {},
      exercises: ALL_EXERCISES,
      weeklyWeights: [],
      settings: DEFAULT_SETTINGS,

      setHasHydrated: (v) => set({ hasHydrated: v }),

      ensureTodayLog: () => {
        const state = get();
        const today = todayKey();
        let dayLogs = state.dayLogs;
        let exercises = state.exercises;

        if (!state.hasSeededMockHistory) {
          const mockLogs = generateMockHistory(state.schedule, state.mealTemplates);
          dayLogs = { ...mockLogs, ...dayLogs };
          set({ weeklyWeights: generateMockWeights(), hasSeededMockHistory: true });
        }

        if (!dayLogs[today]) {
          dayLogs = { ...dayLogs, [today]: createEmptyDayLog(today, state.schedule, state.mealTemplates) };
          exercises = exercises.map((e) => ({ ...e, completedToday: false }));
        }

        set({ dayLogs, exercises });
      },

      getLog: (date) => {
        const state = get();
        return state.dayLogs[date] ?? createEmptyDayLog(date, state.schedule, state.mealTemplates);
      },

      toggleTask: (date, taskId) =>
        set((state) => {
          const log = state.dayLogs[date] ?? createEmptyDayLog(date, state.schedule, state.mealTemplates);
          const tasks = log.tasks.map((t) => (t.id === taskId ? { ...t, completed: !t.completed } : t));
          const updated: DayLog = { ...log, tasks };
          updated.completionPercent = computeCompletionPercent(updated);
          return { dayLogs: { ...state.dayLogs, [date]: updated } };
        }),

      addWater: (date, delta) =>
        set((state) => {
          const log = state.dayLogs[date] ?? createEmptyDayLog(date, state.schedule, state.mealTemplates);
          const waterGlasses = Math.max(0, Math.min(10, log.waterGlasses + delta));
          return { dayLogs: { ...state.dayLogs, [date]: { ...log, waterGlasses } } };
        }),

      toggleMealEaten: (date, mealId) =>
        set((state) => {
          const log = state.dayLogs[date] ?? createEmptyDayLog(date, state.schedule, state.mealTemplates);
          const mealsLogged = log.mealsLogged.map((m) => (m.id === mealId ? { ...m, eaten: !m.eaten } : m));
          return { dayLogs: { ...state.dayLogs, [date]: { ...log, mealsLogged } } };
        }),

      setMealNote: (date, mealId, note) =>
        set((state) => {
          const log = state.dayLogs[date] ?? createEmptyDayLog(date, state.schedule, state.mealTemplates);
          const mealsLogged = log.mealsLogged.map((m) => (m.id === mealId ? { ...m, customNote: note } : m));
          return { dayLogs: { ...state.dayLogs, [date]: { ...log, mealsLogged } } };
        }),

      toggleExercise: (exerciseId) =>
        set((state) => ({
          exercises: state.exercises.map((e) =>
            e.id === exerciseId ? { ...e, completedToday: !e.completedToday } : e
          ),
        })),

      markSessionDone: (session) =>
        set((state) => {
          const today = todayKey();
          const log = state.dayLogs[today] ?? createEmptyDayLog(today, state.schedule, state.mealTemplates);
          const taskId = session === 'set1' ? 'workout-set1' : 'workout-set2';
          const tasks = log.tasks.map((t) => (t.id === taskId ? { ...t, completed: true } : t));
          const updatedLog: DayLog = {
            ...log,
            tasks,
            workoutSet1Done: session === 'set1' ? true : log.workoutSet1Done,
            workoutSet2Done: session === 'set2' ? true : log.workoutSet2Done,
          };
          updatedLog.completionPercent = computeCompletionPercent(updatedLog);
          return {
            dayLogs: { ...state.dayLogs, [today]: updatedLog },
            exercises: state.exercises.map((e) =>
              e.sessionId === session ? { ...e, completedToday: true } : e
            ),
          };
        }),

      updateExerciseLoadNote: (exerciseId, note) =>
        set((state) => ({
          exercises: state.exercises.map((e) =>
            e.id === exerciseId ? { ...e, currentLoadNote: note } : e
          ),
        })),

      upsertExercise: (exercise) =>
        set((state) => {
          const exists = state.exercises.some((e) => e.id === exercise.id);
          const exercises = exists
            ? state.exercises.map((e) => (e.id === exercise.id ? exercise : e))
            : [...state.exercises, exercise];
          return { exercises };
        }),

      removeExercise: (exerciseId) =>
        set((state) => ({ exercises: state.exercises.filter((e) => e.id !== exerciseId) })),

      upsertMealTemplate: (meal) =>
        set((state) => {
          const exists = state.mealTemplates.some((m) => m.id === meal.id);
          const mealTemplates = exists
            ? state.mealTemplates.map((m) => (m.id === meal.id ? meal : m))
            : [...state.mealTemplates, meal];
          return { mealTemplates };
        }),

      removeMealTemplate: (mealId) =>
        set((state) => ({ mealTemplates: state.mealTemplates.filter((m) => m.id !== mealId) })),

      addWeeklyWeight: (weightKg, date) =>
        set((state) => {
          const d = date ?? todayKey();
          const existingIdx = state.weeklyWeights.findIndex((w) => w.date === d);
          const entry: WeeklyWeightEntry = { date: d, weightKg };
          const weeklyWeights =
            existingIdx >= 0
              ? state.weeklyWeights.map((w, i) => (i === existingIdx ? entry : w))
              : [...state.weeklyWeights, entry].sort((a, b) => a.date.localeCompare(b.date));
          const log = state.dayLogs[d];
          const dayLogs = log ? { ...state.dayLogs, [d]: { ...log, weightKg } } : state.dayLogs;
          return { weeklyWeights, dayLogs };
        }),

      updateScheduleItem: (id, updates) =>
        set((state) => ({
          schedule: state.schedule.map((item) => (item.id === id ? { ...item, ...updates } : item)),
        })),

      updateSettings: (updates) =>
        set((state) => ({ settings: { ...state.settings, ...updates } })),

      updateNotificationSettings: (updates) =>
        set((state) => ({
          settings: {
            ...state.settings,
            notifications: { ...state.settings.notifications, ...updates },
          },
        })),

      resetAllData: () =>
        set({
          hasSeededMockHistory: false,
          schedule: DEFAULT_SCHEDULE,
          mealTemplates: DEFAULT_MEALS,
          dayLogs: {},
          exercises: ALL_EXERCISES,
          weeklyWeights: [],
          settings: DEFAULT_SETTINGS,
        }),

      getCurrentStreak: () => {
        const state = get();
        const todayLog = state.dayLogs[todayKey()];
        const startOffset = todayLog && todayLog.completionPercent >= STREAK_THRESHOLD ? 0 : 1;
        let streak = 0;
        for (let i = startOffset; i < 3650; i++) {
          const log = state.dayLogs[dateKeyDaysAgo(i)];
          if (!log || log.completionPercent < STREAK_THRESHOLD) break;
          streak += 1;
        }
        return streak;
      },

      getLongestStreak: () => {
        const state = get();
        const dates = Object.keys(state.dayLogs).sort();
        let longest = 0;
        let current = 0;
        let prevDate: string | null = null;
        for (const date of dates) {
          const log = state.dayLogs[date];
          const counted = log.completionPercent >= STREAK_THRESHOLD;
          const isConsecutive =
            prevDate !== null && new Date(date).getTime() - new Date(prevDate).getTime() === 86400000;
          current = counted ? (isConsecutive ? current + 1 : 1) : 0;
          longest = Math.max(longest, current);
          prevDate = date;
        }
        return longest;
      },
    }),
    {
      name: 'gaintrack-storage',
      storage: createJSONStorage(() => AsyncStorage),
      onRehydrateStorage: () => (state) => {
        state?.setHasHydrated(true);
      },
    }
  )
);
