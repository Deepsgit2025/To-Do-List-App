export type TaskCategory = 'workout' | 'diet' | 'study' | 'sleep' | 'custom';

export interface DailyTask {
  id: string;
  category: TaskCategory;
  label: string;
  scheduledTime: string; // "HH:mm"
  completed: boolean;
}

export type MealSlot =
  | 'preworkout'
  | 'breakfast'
  | 'midmorning'
  | 'lunch'
  | 'eveningsnack'
  | 'dinner'
  | 'beforebed';

export interface MealEntry {
  id: string;
  mealSlot: MealSlot;
  planned: string;
  eaten: boolean;
  customNote?: string;
  estCalories: number;
  estProtein: number;
}

export interface MealTemplate {
  id: string;
  mealSlot: MealSlot;
  time: string; // "HH:mm"
  planned: string;
  estCalories: number;
  estProtein: number;
}

export interface DayLog {
  date: string; // "YYYY-MM-DD"
  tasks: DailyTask[];
  workoutSet1Done: boolean;
  workoutSet2Done: boolean;
  mealsLogged: MealEntry[];
  waterGlasses: number;
  weightKg?: number;
  sleepHours?: number;
  notes?: string;
  completionPercent: number;
}

export type ExerciseSession = 'set1' | 'set2' | 'warmup' | 'arms';

export interface Exercise {
  id: string;
  sessionId: ExerciseSession;
  name: string;
  sets: number;
  reps: string;
  instructions: string[];
  completedToday: boolean;
  currentLoadNote?: string;
  isTimeBased?: boolean;
  timeSeconds?: number;
}

export interface WeeklyWeightEntry {
  date: string;
  weightKg: number;
}

export interface ScheduleTemplateItem {
  id: string;
  time: string; // "HH:mm"
  label: string;
  category: TaskCategory;
}

export interface NotificationSettings {
  workoutSet1Enabled: boolean;
  workoutSet1Time: string;
  workoutSet2Enabled: boolean;
  workoutSet2Time: string;
  mealRemindersEnabled: boolean;
  dinnerTime: string;
  sleepReminderEnabled: boolean;
  sleepTime: string;
}

export interface AppSettings {
  darkMode: boolean;
  notifications: NotificationSettings;
  dailyCalorieTarget: number;
  dailyProteinTarget: number;
  waterTargetGlasses: number;
}
