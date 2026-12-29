import { AuroraTheme, PlannerState, WorkoutDayPlan } from '../types';
import { addDaysISO, formatDateISO, parseISODate } from '../utils/parser';

const DOW_SHORT = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

function getMondayISO(refISO: string): string {
  const dt = parseISODate(refISO);
  const dow = dt.getDay();
  const diff = dow === 0 ? -6 : 1 - dow;
  return addDaysISO(refISO, diff);
}

/**
 * Creates a completely honest, fresh planner state for a new user:
 * - Zero fake completed tasks, zero fake completed workouts, 0 oz water, 0 streaks.
 * - Uses real live date & user's own name.
 * - Includes clean, unstarted workout templates ready to log when the user chooses.
 */
export function createFreshPlannerState(
  userName: string,
  options?: {
    waterGoalOz?: number;
    auroraTheme?: AuroraTheme;
    starterHabits?: string[];
  }
): PlannerState {
  const todayISO = formatDateISO(new Date());
  const mondayISO = getMondayISO(todayISO);

  const dayMeta = Array.from({ length: 7 }, (_, i) => {
    const iso = addDaysISO(mondayISO, i);
    const dt = parseISODate(iso);
    return {
      iso,
      dayShort: `${DOW_SHORT[dt.getDay()]} ${dt.getDate()}`,
    };
  });

  const workoutWeek: WorkoutDayPlan[] = [
    {
      id: 'wd-mon',
      date: dayMeta[0].iso,
      dayShort: dayMeta[0].dayShort,
      title: 'Leg day',
      type: 'strength',
      completed: false,
      totalPlannedSets: 9,
      exercises: [
        {
          id: 'ex-squat',
          name: 'Barbell back squat',
          primaryMuscles: ['quads', 'glutes'],
          secondaryMuscles: ['hamstrings'],
          bestWeight: 0,
          bestReps: 0,
          bestDate: '—',
          sets: [
            { id: 'sq-1', weight: 135, reps: 5, lastWeight: 0, lastReps: 0, done: false },
            { id: 'sq-2', weight: 135, reps: 5, lastWeight: 0, lastReps: 0, done: false },
            { id: 'sq-3', weight: 135, reps: 5, lastWeight: 0, lastReps: 0, done: false },
          ],
        },
        {
          id: 'ex-rdl',
          name: 'Romanian deadlift',
          primaryMuscles: ['hamstrings', 'glutes'],
          secondaryMuscles: ['upperBack'],
          bestWeight: 0,
          bestReps: 0,
          bestDate: '—',
          sets: [
            { id: 'rdl-1', weight: 115, reps: 8, lastWeight: 0, lastReps: 0, done: false },
            { id: 'rdl-2', weight: 115, reps: 8, lastWeight: 0, lastReps: 0, done: false },
            { id: 'rdl-3', weight: 115, reps: 8, lastWeight: 0, lastReps: 0, done: false },
          ],
        },
        {
          id: 'ex-calf',
          name: 'Calf raise',
          primaryMuscles: ['calves'],
          secondaryMuscles: [],
          bestWeight: 0,
          bestReps: 0,
          bestDate: '—',
          sets: [
            { id: 'cr-1', weight: 90, reps: 12, lastWeight: 0, lastReps: 0, done: false },
            { id: 'cr-2', weight: 90, reps: 12, lastWeight: 0, lastReps: 0, done: false },
            { id: 'cr-3', weight: 90, reps: 12, lastWeight: 0, lastReps: 0, done: false },
          ],
        },
      ],
    },
    {
      id: 'wd-tue',
      date: dayMeta[1].iso,
      dayShort: dayMeta[1].dayShort,
      title: 'Easy run',
      type: 'cardio',
      cardioDistance: '3.0 mi',
      completed: false,
      totalPlannedSets: 0,
      exercises: [],
    },
    {
      id: 'wd-wed',
      date: dayMeta[2].iso,
      dayShort: dayMeta[2].dayShort,
      title: 'Push day',
      type: 'strength',
      completed: false,
      totalPlannedSets: 12,
      exercises: [
        {
          id: 'ex-bench',
          name: 'Bench press',
          primaryMuscles: ['chest'],
          secondaryMuscles: ['shoulders', 'triceps'],
          bestWeight: 0,
          bestReps: 0,
          bestDate: '—',
          sets: [
            { id: 'bp-1', weight: 135, reps: 5, lastWeight: 0, lastReps: 0, done: false },
            { id: 'bp-2', weight: 135, reps: 5, lastWeight: 0, lastReps: 0, done: false },
            { id: 'bp-3', weight: 135, reps: 5, lastWeight: 0, lastReps: 0, done: false },
          ],
        },
        {
          id: 'ex-ohp',
          name: 'Overhead press',
          primaryMuscles: ['shoulders'],
          secondaryMuscles: ['triceps'],
          bestWeight: 0,
          bestReps: 0,
          bestDate: '—',
          sets: [
            { id: 'ohp-1', weight: 95, reps: 6, lastWeight: 0, lastReps: 0, done: false },
            { id: 'ohp-2', weight: 95, reps: 6, lastWeight: 0, lastReps: 0, done: false },
            { id: 'ohp-3', weight: 95, reps: 6, lastWeight: 0, lastReps: 0, done: false },
          ],
        },
        {
          id: 'ex-incline',
          name: 'Incline dumbbell press',
          primaryMuscles: ['chest'],
          secondaryMuscles: ['shoulders', 'triceps'],
          bestWeight: 0,
          bestReps: 0,
          bestDate: '—',
          sets: [
            { id: 'inc-1', weight: 45, reps: 10, lastWeight: 0, lastReps: 0, done: false },
            { id: 'inc-2', weight: 45, reps: 10, lastWeight: 0, lastReps: 0, done: false },
            { id: 'inc-3', weight: 45, reps: 10, lastWeight: 0, lastReps: 0, done: false },
          ],
        },
        {
          id: 'ex-tricep',
          name: 'Tricep pushdown',
          primaryMuscles: ['triceps'],
          secondaryMuscles: [],
          bestWeight: 0,
          bestReps: 0,
          bestDate: '—',
          sets: [
            { id: 'tri-1', weight: 40, reps: 12, lastWeight: 0, lastReps: 0, done: false },
            { id: 'tri-2', weight: 40, reps: 12, lastWeight: 0, lastReps: 0, done: false },
            { id: 'tri-3', weight: 40, reps: 12, lastWeight: 0, lastReps: 0, done: false },
          ],
        },
      ],
    },
    {
      id: 'wd-thu',
      date: dayMeta[3].iso,
      dayShort: dayMeta[3].dayShort,
      title: 'Rest',
      type: 'rest',
      completed: false,
      totalPlannedSets: 0,
      exercises: [],
    },
    {
      id: 'wd-fri',
      date: dayMeta[4].iso,
      dayShort: dayMeta[4].dayShort,
      title: 'Pull day',
      type: 'strength',
      completed: false,
      totalPlannedSets: 9,
      exercises: [
        {
          id: 'ex-pullup',
          name: 'Pull-ups',
          primaryMuscles: ['lats', 'upperBack'],
          secondaryMuscles: ['biceps'],
          bestWeight: 0,
          bestReps: 0,
          bestDate: '—',
          sets: [
            { id: 'pu-1', weight: 0, reps: 8, lastWeight: 0, lastReps: 0, done: false },
            { id: 'pu-2', weight: 0, reps: 8, lastWeight: 0, lastReps: 0, done: false },
            { id: 'pu-3', weight: 0, reps: 8, lastWeight: 0, lastReps: 0, done: false },
          ],
        },
        {
          id: 'ex-row',
          name: 'Barbell row',
          primaryMuscles: ['upperBack', 'lats'],
          secondaryMuscles: ['biceps', 'traps'],
          bestWeight: 0,
          bestReps: 0,
          bestDate: '—',
          sets: [
            { id: 'rw-1', weight: 115, reps: 8, lastWeight: 0, lastReps: 0, done: false },
            { id: 'rw-2', weight: 115, reps: 8, lastWeight: 0, lastReps: 0, done: false },
            { id: 'rw-3', weight: 115, reps: 8, lastWeight: 0, lastReps: 0, done: false },
          ],
        },
        {
          id: 'ex-curl',
          name: 'Dumbbell curl',
          primaryMuscles: ['biceps'],
          secondaryMuscles: ['forearms'],
          bestWeight: 0,
          bestReps: 0,
          bestDate: '—',
          sets: [
            { id: 'bc-1', weight: 25, reps: 10, lastWeight: 0, lastReps: 0, done: false },
            { id: 'bc-2', weight: 25, reps: 10, lastWeight: 0, lastReps: 0, done: false },
            { id: 'bc-3', weight: 25, reps: 10, lastWeight: 0, lastReps: 0, done: false },
          ],
        },
      ],
    },
    {
      id: 'wd-sat',
      date: dayMeta[5].iso,
      dayShort: dayMeta[5].dayShort,
      title: 'Rest',
      type: 'rest',
      completed: false,
      totalPlannedSets: 0,
      exercises: [],
    },
    {
      id: 'wd-sun',
      date: dayMeta[6].iso,
      dayShort: dayMeta[6].dayShort,
      title: 'Easy run',
      type: 'cardio',
      cardioDistance: '3.0 mi',
      completed: false,
      totalPlannedSets: 0,
      exercises: [],
    },
  ];

  // Pick today's matching weekday workout (or Push day if today is rest/cardio)
  const todayPlan =
    workoutWeek.find((d) => d.date === todayISO && d.type === 'strength') ??
    workoutWeek[2];

  const habits = (options?.starterHabits ?? []).map((name, idx) => ({
    id: `h-init-${Date.now()}-${idx}`,
    name,
    streak: 0,
    completedDates: [],
    targetPerWeek: 7,
  }));

  return {
    tasks: [],
    waterByDate: {},
    habits,
    goals: [],
    workoutWeek,
    activeWorkoutDayId: todayPlan.id,
    personalBests: [],
    workoutHistory: [],
    focusSessions: [],
    journalEntries: [],
    settings: {
      name: userName.trim() || 'Friend',
      waterGoalOz: options?.waterGoalOz ?? 64,
      auroraTheme: options?.auroraTheme ?? 'emerald',
      useDemoDate: false,
      currentDemoTimeMinutes: 18 * 60 + 42,
    },
    hasCompletedOnboarding: false,
  };
}
