import { Exercise, MuscleGroup } from '../types';

export interface ExerciseTemplate {
  id: string;
  name: string;
  category: 'Chest' | 'Back' | 'Shoulders' | 'Arms' | 'Legs' | 'Core';
  primaryMuscles: MuscleGroup[];
  secondaryMuscles: MuscleGroup[];
  defaultWeight: number;
  defaultReps: number;
  defaultSets: number;
}

export const MUSCLE_DISPLAY_NAMES: Record<MuscleGroup, string> = {
  chest: 'Chest',
  shoulders: 'Shoulders',
  triceps: 'Triceps',
  biceps: 'Biceps',
  forearms: 'Forearms',
  abs: 'Core / Abs',
  quads: 'Quads',
  hamstrings: 'Hamstrings',
  glutes: 'Glutes',
  calves: 'Calves',
  lats: 'Lats',
  upperBack: 'Upper Back',
  traps: 'Traps',
};

export const EXERCISE_LIBRARY: ExerciseTemplate[] = [
  // Chest
  { id: 'lib-bench', name: 'Bench press', category: 'Chest', primaryMuscles: ['chest'], secondaryMuscles: ['shoulders', 'triceps'], defaultWeight: 135, defaultReps: 5, defaultSets: 3 },
  { id: 'lib-incline', name: 'Incline dumbbell press', category: 'Chest', primaryMuscles: ['chest'], secondaryMuscles: ['shoulders', 'triceps'], defaultWeight: 50, defaultReps: 10, defaultSets: 3 },
  { id: 'lib-fly', name: 'Cable chest fly', category: 'Chest', primaryMuscles: ['chest'], secondaryMuscles: ['shoulders'], defaultWeight: 30, defaultReps: 12, defaultSets: 3 },
  { id: 'lib-dips', name: 'Chest dips', category: 'Chest', primaryMuscles: ['chest', 'triceps'], secondaryMuscles: ['shoulders'], defaultWeight: 0, defaultReps: 10, defaultSets: 3 },
  { id: 'lib-pushup', name: 'Weighted push-ups', category: 'Chest', primaryMuscles: ['chest'], secondaryMuscles: ['triceps', 'abs'], defaultWeight: 25, defaultReps: 12, defaultSets: 3 },

  // Back
  { id: 'lib-pullup', name: 'Pull-ups', category: 'Back', primaryMuscles: ['lats', 'upperBack'], secondaryMuscles: ['biceps', 'forearms'], defaultWeight: 0, defaultReps: 8, defaultSets: 3 },
  { id: 'lib-latpull', name: 'Lat pulldown', category: 'Back', primaryMuscles: ['lats'], secondaryMuscles: ['biceps', 'upperBack'], defaultWeight: 120, defaultReps: 10, defaultSets: 3 },
  { id: 'lib-row', name: 'Barbell row', category: 'Back', primaryMuscles: ['upperBack', 'lats'], secondaryMuscles: ['biceps', 'traps'], defaultWeight: 135, defaultReps: 8, defaultSets: 3 },
  { id: 'lib-cablerow', name: 'Seated cable row', category: 'Back', primaryMuscles: ['upperBack', 'lats'], secondaryMuscles: ['biceps'], defaultWeight: 110, defaultReps: 10, defaultSets: 3 },
  { id: 'lib-facepull', name: 'Face pull', category: 'Back', primaryMuscles: ['upperBack', 'shoulders'], secondaryMuscles: ['traps'], defaultWeight: 45, defaultReps: 15, defaultSets: 3 },
  { id: 'lib-shrug', name: 'Dumbbell shrugs', category: 'Back', primaryMuscles: ['traps'], secondaryMuscles: ['forearms'], defaultWeight: 65, defaultReps: 12, defaultSets: 3 },

  // Shoulders
  { id: 'lib-ohp', name: 'Overhead press', category: 'Shoulders', primaryMuscles: ['shoulders'], secondaryMuscles: ['triceps'], defaultWeight: 95, defaultReps: 6, defaultSets: 3 },
  { id: 'lib-lateral', name: 'Lateral raise', category: 'Shoulders', primaryMuscles: ['shoulders'], secondaryMuscles: ['traps'], defaultWeight: 20, defaultReps: 14, defaultSets: 3 },
  { id: 'lib-arnold', name: 'Arnold press', category: 'Shoulders', primaryMuscles: ['shoulders'], secondaryMuscles: ['triceps'], defaultWeight: 40, defaultReps: 10, defaultSets: 3 },
  { id: 'lib-reardelt', name: 'Rear delt fly', category: 'Shoulders', primaryMuscles: ['shoulders', 'upperBack'], secondaryMuscles: ['traps'], defaultWeight: 20, defaultReps: 15, defaultSets: 3 },

  // Arms
  { id: 'lib-tricep', name: 'Tricep pushdown', category: 'Arms', primaryMuscles: ['triceps'], secondaryMuscles: ['forearms'], defaultWeight: 50, defaultReps: 12, defaultSets: 3 },
  { id: 'lib-skull', name: 'Skullcrushers', category: 'Arms', primaryMuscles: ['triceps'], secondaryMuscles: ['forearms'], defaultWeight: 60, defaultReps: 10, defaultSets: 3 },
  { id: 'lib-curl', name: 'Incline dumbbell curl', category: 'Arms', primaryMuscles: ['biceps'], secondaryMuscles: ['forearms'], defaultWeight: 30, defaultReps: 10, defaultSets: 3 },
  { id: 'lib-hammer', name: 'Hammer curl', category: 'Arms', primaryMuscles: ['biceps', 'forearms'], secondaryMuscles: [], defaultWeight: 30, defaultReps: 12, defaultSets: 3 },
  { id: 'lib-barcurl', name: 'EZ-bar curl', category: 'Arms', primaryMuscles: ['biceps'], secondaryMuscles: ['forearms'], defaultWeight: 65, defaultReps: 10, defaultSets: 3 },

  // Legs
  { id: 'lib-squat', name: 'Barbell back squat', category: 'Legs', primaryMuscles: ['quads', 'glutes'], secondaryMuscles: ['hamstrings', 'abs'], defaultWeight: 185, defaultReps: 5, defaultSets: 3 },
  { id: 'lib-legpress', name: 'Leg press', category: 'Legs', primaryMuscles: ['quads', 'glutes'], secondaryMuscles: ['hamstrings'], defaultWeight: 270, defaultReps: 10, defaultSets: 3 },
  { id: 'lib-rdl', name: 'Romanian deadlift', category: 'Legs', primaryMuscles: ['hamstrings', 'glutes'], secondaryMuscles: ['upperBack', 'forearms'], defaultWeight: 155, defaultReps: 8, defaultSets: 3 },
  { id: 'lib-legcurl', name: 'Leg curl', category: 'Legs', primaryMuscles: ['hamstrings'], secondaryMuscles: ['calves'], defaultWeight: 85, defaultReps: 12, defaultSets: 3 },
  { id: 'lib-lunge', name: 'Bulgarian split squat', category: 'Legs', primaryMuscles: ['quads', 'glutes'], secondaryMuscles: ['hamstrings'], defaultWeight: 35, defaultReps: 10, defaultSets: 3 },
  { id: 'lib-hipthrust', name: 'Barbell hip thrust', category: 'Legs', primaryMuscles: ['glutes'], secondaryMuscles: ['hamstrings'], defaultWeight: 185, defaultReps: 10, defaultSets: 3 },
  { id: 'lib-calf', name: 'Calf raise', category: 'Legs', primaryMuscles: ['calves'], secondaryMuscles: [], defaultWeight: 120, defaultReps: 15, defaultSets: 3 },

  // Core
  { id: 'lib-legraise', name: 'Hanging leg raise', category: 'Core', primaryMuscles: ['abs'], secondaryMuscles: ['forearms'], defaultWeight: 0, defaultReps: 12, defaultSets: 3 },
  { id: 'lib-crunch', name: 'Cable crunch', category: 'Core', primaryMuscles: ['abs'], secondaryMuscles: [], defaultWeight: 70, defaultReps: 15, defaultSets: 3 },
  { id: 'lib-abwheel', name: 'Ab wheel rollout', category: 'Core', primaryMuscles: ['abs'], secondaryMuscles: ['shoulders', 'lats'], defaultWeight: 0, defaultReps: 12, defaultSets: 3 },
];

export interface WorkoutSplitPreset {
  id: string;
  title: string;
  subtitle: string;
  exerciseIds: string[];
}

export const WORKOUT_SPLIT_PRESETS: WorkoutSplitPreset[] = [
  {
    id: 'split-push',
    title: 'Push day',
    subtitle: 'Chest · Shoulders · Triceps',
    exerciseIds: ['lib-bench', 'lib-ohp', 'lib-incline', 'lib-lateral', 'lib-tricep'],
  },
  {
    id: 'split-pull',
    title: 'Pull day',
    subtitle: 'Lats · Upper Back · Biceps',
    exerciseIds: ['lib-pullup', 'lib-row', 'lib-facepull', 'lib-curl', 'lib-hammer'],
  },
  {
    id: 'split-legs',
    title: 'Leg day',
    subtitle: 'Quads · Glutes · Hamstrings · Calves',
    exerciseIds: ['lib-squat', 'lib-rdl', 'lib-legcurl', 'lib-lunge', 'lib-calf'],
  },
  {
    id: 'split-upper',
    title: 'Upper body',
    subtitle: 'Chest · Back · Shoulders · Arms',
    exerciseIds: ['lib-bench', 'lib-row', 'lib-ohp', 'lib-latpull', 'lib-curl', 'lib-tricep'],
  },
  {
    id: 'split-full',
    title: 'Full body',
    subtitle: 'Quads · Chest · Back · Core',
    exerciseIds: ['lib-squat', 'lib-bench', 'lib-pullup', 'lib-rdl', 'lib-lateral', 'lib-legraise'],
  },
  {
    id: 'split-arms-core',
    title: 'Arms & Core',
    subtitle: 'Biceps · Triceps · Forearms · Abs',
    exerciseIds: ['lib-barcurl', 'lib-skull', 'lib-hammer', 'lib-tricep', 'lib-legraise', 'lib-crunch'],
  },
];

export function instantiateExerciseFromTemplate(tpl: ExerciseTemplate): Exercise {
  const stamp = `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
  return {
    id: `ex-${tpl.id}-${stamp}`,
    name: tpl.name,
    primaryMuscles: [...tpl.primaryMuscles],
    secondaryMuscles: [...tpl.secondaryMuscles],
    bestWeight: 0,
    bestReps: 0,
    bestDate: '—',
    sets: Array.from({ length: tpl.defaultSets }, (_, i) => ({
      id: `set-${stamp}-${i + 1}`,
      weight: tpl.defaultWeight,
      reps: tpl.defaultReps,
      lastWeight: 0,
      lastReps: 0,
      done: false,
    })),
  };
}

export function buildExercisesForPreset(presetId: string): Exercise[] {
  const preset = WORKOUT_SPLIT_PRESETS.find((p) => p.id === presetId);
  if (!preset) return [];
  return preset.exerciseIds
    .map((id) => EXERCISE_LIBRARY.find((t) => t.id === id))
    .filter((t): t is ExerciseTemplate => Boolean(t))
    .map(instantiateExerciseFromTemplate);
}
