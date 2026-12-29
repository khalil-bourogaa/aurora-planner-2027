export type NavTab =
  | 'today'
  | 'week'
  | 'goals'
  | 'habits'
  | 'workout'
  | 'focus'
  | 'journal'
  | 'settings';

export type AuroraTheme = 'emerald' | 'arctic' | 'violet';

export type MuscleGroup =
  | 'chest'
  | 'shoulders'
  | 'triceps'
  | 'biceps'
  | 'forearms'
  | 'abs'
  | 'quads'
  | 'hamstrings'
  | 'glutes'
  | 'calves'
  | 'lats'
  | 'upperBack'
  | 'traps';

export interface UserAccount {
  id: string;
  name: string;
  email: string;
  isDemo?: boolean;
  createdAt: number;
}

export interface PlannerTask {
  id: string;
  title: string;
  date: string; // YYYY-MM-DD
  time?: string; // e.g., "8:00 AM" or "7:00 PM"
  timeMinutes?: number; // minutes since midnight for sorting & Hours view
  done: boolean;
  createdAt: number;
}

export interface ParsedTaskDraft {
  id: string;
  title: string;
  dayLabel: 'Today' | 'Tomorrow';
  date: string;
  time?: string;
  timeMinutes?: number;
  timeInferred?: boolean;
}

export interface Habit {
  id: string;
  name: string;
  streak: number;
  completedDates: string[]; // YYYY-MM-DD
  targetPerWeek?: number;
}

export interface GoalStep {
  id: string;
  title: string;
  done: boolean;
}

export interface Goal {
  id: string;
  title: string;
  why: string;
  steps: GoalStep[];
  numberToReach: string;
  linkedHabitId: string; // 'none' or Habit.id
  aimMonth: string; // 'January' .. 'December'
}

export interface WorkoutSet {
  id: string;
  weight: number;
  reps: number;
  lastWeight: number;
  lastReps: number;
  done: boolean;
}

export interface Exercise {
  id: string;
  name: string;
  primaryMuscles: MuscleGroup[];
  secondaryMuscles: MuscleGroup[];
  bestWeight: number;
  bestReps: number;
  bestDate: string;
  sets: WorkoutSet[];
}

export interface WorkoutDayPlan {
  id: string;
  date: string; // YYYY-MM-DD
  dayShort: string; // e.g., "Mon 28"
  title: string; // e.g., "Push day", "Leg day", "Easy run", "Rest"
  type: 'strength' | 'cardio' | 'rest';
  cardioDistance?: string; // e.g., "3.11 mi"
  cardioDuration?: string; // e.g., "24:39"
  completed: boolean;
  totalPlannedSets: number;
  exercises: Exercise[];
}

export interface PersonalBest {
  id: string;
  exercise: string;
  value: string;
  date: string;
}

export interface WorkoutHistoryItem {
  id: string;
  date: string;
  title: string;
  setsDone: number;
  volumeLb: number;
  muscles: Partial<Record<MuscleGroup, number>>;
}

export interface FocusSession {
  id: string;
  date: string;
  durationMinutes: number;
  label: string;
  completedAt: string;
}

export interface JournalEntry {
  id: string;
  date: string; // YYYY-MM-DD
  mood: number; // 1-5
  wentWell: string;
  tomorrowFocus: string;
  notes: string;
  updatedAt: string;
}

export interface UserSettings {
  name: string;
  waterGoalOz: number;
  auroraTheme: AuroraTheme;
  useDemoDate: boolean; // false for real users; true only in showcase demo
  currentDemoTimeMinutes: number; // 18*60 + 42 => 6:42 PM
}

export interface PlannerState {
  tasks: PlannerTask[];
  waterByDate: Record<string, number>;
  habits: Habit[];
  goals: Goal[];
  workoutWeek: WorkoutDayPlan[];
  activeWorkoutDayId: string;
  personalBests: PersonalBest[];
  workoutHistory: WorkoutHistoryItem[];
  focusSessions: FocusSession[];
  journalEntries: JournalEntry[];
  settings: UserSettings;
  hasCompletedOnboarding: boolean;
}
