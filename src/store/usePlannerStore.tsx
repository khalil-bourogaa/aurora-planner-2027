import React, { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react';
import {
  AuroraTheme,
  Exercise,
  Goal,
  JournalEntry,
  MuscleGroup,
  NavTab,
  ParsedTaskDraft,
  PlannerState,
  PlannerTask,
  UserAccount,
  UserSettings,
  WorkoutDayPlan,
} from '../types';
import { DEMO_TODAY, INITIAL_STATE } from '../data/initialData';
import { createFreshPlannerState } from '../data/freshData';
import {
  buildExercisesForPreset,
  EXERCISE_LIBRARY,
  instantiateExerciseFromTemplate,
  WORKOUT_SPLIT_PRESETS,
} from '../data/workoutLibrary';
import { formatDateISO, formatMinutesTo12h } from '../utils/parser';
import {
  authenticateAccount,
  getDemoAccount,
  getSavedSession,
  getStorageKeyForUser,
  registerAccount,
  saveSession,
} from '../utils/auth';

interface FocusTimerState {
  durationMinutes: number;
  secondsLeft: number;
  running: boolean;
  linkedTaskTitle: string;
}

interface RestTimerState {
  secondsLeft: number;
  running: boolean;
}

interface OnboardingInput {
  name: string;
  waterGoalOz: number;
  auroraTheme: AuroraTheme;
  starterHabits: string[];
  initialDrafts: ParsedTaskDraft[];
}

interface PlannerContextValue {
  currentUser: UserAccount | null;
  signUp: (
    name: string,
    email: string,
    password: string
  ) => Promise<{ ok: true } | { ok: false; error: string }>;
  signIn: (
    email: string,
    password: string
  ) => Promise<{ ok: true } | { ok: false; error: string }>;
  enterDemoMode: () => void;
  signOut: () => void;
  completeOnboarding: (opts: OnboardingInput) => void;

  // Guide & Spotlight Tour
  guideOpen: boolean;
  setGuideOpen: (open: boolean) => void;
  tourStep: number | null;
  startTour: () => void;
  setTourStep: (step: number | null) => void;
  closeTour: () => void;

  state: PlannerState;
  activeTab: NavTab;
  setActiveTab: (tab: NavTab) => void;
  todayISO: string;
  selectedDateISO: string;
  setSelectedDateISO: (iso: string) => void;
  nowMinutes: number;

  // Tasks
  addParsedTasks: (drafts: ParsedTaskDraft[]) => string[];
  addSingleTask: (title: string, date: string, time?: string, timeMinutes?: number) => void;
  toggleTask: (taskId: string) => void;
  deleteTask: (taskId: string) => void;
  undoLastAddedTasks: () => void;
  lastAddedCount: number;

  // Water
  addWater: (deltaOz: number, dateISO?: string) => void;
  resetWater: (dateISO?: string) => void;

  // Habits
  toggleHabitForDate: (habitId: string, dateISO: string) => void;
  addHabit: (name: string) => void;
  deleteHabit: (habitId: string) => void;

  // Goals
  addGoal: (title: string) => string;
  updateGoal: (goalId: string, patch: Partial<Goal>) => void;
  deleteGoal: (goalId: string) => void;
  toggleGoalStep: (goalId: string, stepId: string) => void;
  addGoalStep: (goalId: string, title: string) => void;
  deleteGoalStep: (goalId: string, stepId: string) => void;

  // Workouts
  setActiveWorkoutDay: (dayId: string) => void;
  toggleWorkoutSet: (dayId: string, exerciseId: string, setId: string) => void;
  updateWorkoutSet: (dayId: string, exerciseId: string, setId: string, weight: number, reps: number) => void;
  addWorkoutSet: (dayId: string, exerciseId: string) => void;
  removeWorkoutSet: (dayId: string, exerciseId: string) => void;
  addExerciseToWorkoutDay: (
    dayId: string,
    templateIdOrCustom:
      | { kind: 'template'; templateId: string }
      | { kind: 'custom'; name: string; primaryMuscles: MuscleGroup[]; secondaryMuscles: MuscleGroup[]; weight: number; reps: number; sets: number }
  ) => string | undefined;
  removeExerciseFromWorkoutDay: (dayId: string, exerciseId: string) => void;
  applyWorkoutSplitPreset: (dayId: string, presetId: string) => void;
  quickLogWorkoutSet: (dayId: string, exerciseName: string, weight: number, reps: number, matchedExerciseId?: string) => void;
  finishActiveWorkout: (dayId: string) => void;
  getMuscleSetCounts: (range: 'today' | '7d' | '30d') => Partial<Record<MuscleGroup, number>>;

  // Rest timer (Workout)
  restTimer: RestTimerState;
  startRestTimer: (seconds?: number) => void;
  addRestSeconds: (delta: number) => void;
  skipRestTimer: () => void;

  // Focus timer (shared Today + Focus view)
  focusTimer: FocusTimerState;
  setFocusPreset: (mins: number) => void;
  toggleFocusRunning: () => void;
  resetFocusTimer: () => void;
  setFocusLinkedTask: (title: string) => void;

  // Journal
  saveJournalEntry: (entry: Omit<JournalEntry, 'id' | 'updatedAt'>) => void;

  // Settings
  updateSettings: (patch: Partial<UserSettings>) => void;
  clearAllData: () => void;
  loadSampleData: () => void;
  importStateJSON: (json: string) => boolean;
}

const PlannerContext = createContext<PlannerContextValue | null>(null);

function loadStateForUser(user: UserAccount | null): PlannerState {
  if (!user) {
    return createFreshPlannerState('');
  }
  if (user.isDemo) {
    return INITIAL_STATE;
  }
  try {
    const raw = localStorage.getItem(getStorageKeyForUser(user.id));
    if (!raw) return createFreshPlannerState(user.name);
    const parsed = JSON.parse(raw) as PlannerState;
    if (!parsed || !parsed.settings || !Array.isArray(parsed.tasks)) {
      return createFreshPlannerState(user.name);
    }
    if (typeof parsed.hasCompletedOnboarding !== 'boolean') {
      parsed.hasCompletedOnboarding = true;
    }
    return parsed;
  } catch {
    return createFreshPlannerState(user.name);
  }
}

export const PlannerProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [currentUser, setCurrentUser] = useState<UserAccount | null>(() =>
    getSavedSession()
  );
  const [state, setState] = useState<PlannerState>(() =>
    loadStateForUser(getSavedSession())
  );
  const [activeTab, setActiveTab] = useState<NavTab>('today');
  const [lastAddedIds, setLastAddedIds] = useState<string[]>([]);
  const [guideOpen, setGuideOpen] = useState(false);
  const [tourStep, setTourStep] = useState<number | null>(null);
  const undoTimeoutRef = useRef<number | null>(null);

  const todayISO = state.settings.useDemoDate ? DEMO_TODAY : formatDateISO(new Date());
  const [selectedDateISO, setSelectedDateISO] = useState<string>(todayISO);

  useEffect(() => {
    setSelectedDateISO(todayISO);
  }, [todayISO]);

  // Real-time clock for live mode
  const [liveNowMins, setLiveNowMins] = useState<number>(() => {
    const n = new Date();
    return n.getHours() * 60 + n.getMinutes();
  });

  useEffect(() => {
    const id = window.setInterval(() => {
      const n = new Date();
      setLiveNowMins(n.getHours() * 60 + n.getMinutes());
    }, 30000);
    return () => window.clearInterval(id);
  }, []);

  const nowMinutes = state.settings.useDemoDate
    ? state.settings.currentDemoTimeMinutes
    : liveNowMins;

  // Persist to per-user localStorage key (never overwrite real accounts from demo mode)
  useEffect(() => {
    if (!currentUser || currentUser.isDemo) return;
    try {
      localStorage.setItem(getStorageKeyForUser(currentUser.id), JSON.stringify(state));
    } catch {
      // ignore storage quota
    }
  }, [state, currentUser]);

  // Auth actions
  const signUp = useCallback(
    async (name: string, email: string, password: string) => {
      const res = await registerAccount(name, email, password);
      if (!res.ok) return res;
      const fresh = createFreshPlannerState(res.account.name);
      localStorage.setItem(getStorageKeyForUser(res.account.id), JSON.stringify(fresh));
      setCurrentUser(res.account);
      setState(fresh);
      setActiveTab('today');
      setLastAddedIds([]);
      return { ok: true as const };
    },
    []
  );

  const signIn = useCallback(async (email: string, password: string) => {
    const res = await authenticateAccount(email, password);
    if (!res.ok) return res;
    const loaded = loadStateForUser(res.account);
    setCurrentUser(res.account);
    setState(loaded);
    setActiveTab('today');
    setLastAddedIds([]);
    return { ok: true as const };
  }, []);

  const enterDemoMode = useCallback(() => {
    const demoAcc = getDemoAccount();
    saveSession(demoAcc);
    setCurrentUser(demoAcc);
    setState(INITIAL_STATE);
    setActiveTab('today');
    setLastAddedIds([]);
  }, []);

  const signOut = useCallback(() => {
    saveSession(null);
    setCurrentUser(null);
    setState(createFreshPlannerState(''));
    setActiveTab('today');
    setGuideOpen(false);
    setTourStep(null);
    setLastAddedIds([]);
  }, []);

  const completeOnboarding = useCallback((opts: OnboardingInput) => {
    const now = Date.now();
    const initialTasks: PlannerTask[] = opts.initialDrafts.map((d, i) => ({
      id: `t-${now}-${i}`,
      title: d.title,
      date: d.date,
      time: d.time,
      timeMinutes: d.timeMinutes,
      done: false,
      createdAt: now + i,
    }));

    const starterHabits = opts.starterHabits.map((name, idx) => ({
      id: `h-onb-${now}-${idx}`,
      name,
      streak: 0,
      completedDates: [],
      targetPerWeek: 7,
    }));

    setState((prev) => ({
      ...prev,
      tasks: [...prev.tasks, ...initialTasks],
      habits: starterHabits.length > 0 ? starterHabits : prev.habits,
      settings: {
        ...prev.settings,
        name: opts.name.trim() || prev.settings.name,
        waterGoalOz: opts.waterGoalOz,
        auroraTheme: opts.auroraTheme,
      },
      hasCompletedOnboarding: true,
    }));
  }, []);

  // Guide & Spotlight Tour
  const startTour = useCallback(() => {
    setGuideOpen(false);
    setActiveTab('today');
    setTourStep(0);
  }, []);

  const closeTour = useCallback(() => {
    setTourStep(null);
  }, []);

  // Focus timer state
  const [focusTimer, setFocusTimer] = useState<FocusTimerState>({
    durationMinutes: 50,
    secondsLeft: 50 * 60,
    running: false,
    linkedTaskTitle: 'Deep focus',
  });

  useEffect(() => {
    if (!focusTimer.running) return;
    const timer = window.setInterval(() => {
      setFocusTimer((prev) => {
        if (prev.secondsLeft <= 1) {
          setState((s) => ({
            ...s,
            focusSessions: [
              {
                id: `fs-${Date.now()}`,
                date: todayISO,
                durationMinutes: prev.durationMinutes,
                label: prev.linkedTaskTitle || 'Deep focus',
                completedAt: formatMinutesTo12h(nowMinutes),
              },
              ...s.focusSessions,
            ],
          }));
          return {
            ...prev,
            running: false,
            secondsLeft: prev.durationMinutes * 60,
          };
        }
        return { ...prev, secondsLeft: prev.secondsLeft - 1 };
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [focusTimer.running, todayISO, nowMinutes]);

  // Rest timer state (Workout)
  const [restTimer, setRestTimer] = useState<RestTimerState>({
    secondsLeft: 120,
    running: false,
  });

  useEffect(() => {
    if (!restTimer.running) return;
    const timer = window.setInterval(() => {
      setRestTimer((prev) => {
        if (prev.secondsLeft <= 1) {
          return { secondsLeft: 0, running: false };
        }
        return { ...prev, secondsLeft: prev.secondsLeft - 1 };
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [restTimer.running]);

  const startRestTimer = useCallback((seconds = 120) => {
    setRestTimer({ secondsLeft: seconds, running: true });
  }, []);

  const addRestSeconds = useCallback((delta: number) => {
    setRestTimer((prev) => ({
      secondsLeft: Math.max(0, prev.secondsLeft + delta),
      running: true,
    }));
  }, []);

  const skipRestTimer = useCallback(() => {
    setRestTimer({ secondsLeft: 120, running: false });
  }, []);

  // Tasks
  const addParsedTasks = useCallback((drafts: ParsedTaskDraft[]) => {
    if (drafts.length === 0) return [];
    const now = Date.now();
    const newTasks: PlannerTask[] = drafts.map((d, i) => ({
      id: `t-${now}-${i}`,
      title: d.title,
      date: d.date,
      time: d.time,
      timeMinutes: d.timeMinutes,
      done: false,
      createdAt: now + i,
    }));
    setState((prev) => ({
      ...prev,
      tasks: [...prev.tasks, ...newTasks],
    }));
    const ids = newTasks.map((t) => t.id);
    setLastAddedIds(ids);
    if (undoTimeoutRef.current) window.clearTimeout(undoTimeoutRef.current);
    undoTimeoutRef.current = window.setTimeout(() => {
      setLastAddedIds([]);
    }, 12000);
    return ids;
  }, []);

  const addSingleTask = useCallback(
    (title: string, date: string, time?: string, timeMinutes?: number) => {
      const clean = title.trim();
      if (!clean) return;
      const newTask: PlannerTask = {
        id: `t-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        title: clean,
        date,
        time,
        timeMinutes,
        done: false,
        createdAt: Date.now(),
      };
      setState((prev) => ({ ...prev, tasks: [...prev.tasks, newTask] }));
    },
    []
  );

  const toggleTask = useCallback((taskId: string) => {
    setState((prev) => ({
      ...prev,
      tasks: prev.tasks.map((t) => (t.id === taskId ? { ...t, done: !t.done } : t)),
    }));
  }, []);

  const deleteTask = useCallback((taskId: string) => {
    setState((prev) => ({
      ...prev,
      tasks: prev.tasks.filter((t) => t.id !== taskId),
    }));
  }, []);

  const undoLastAddedTasks = useCallback(() => {
    if (lastAddedIds.length === 0) return;
    setState((prev) => ({
      ...prev,
      tasks: prev.tasks.filter((t) => !lastAddedIds.includes(t.id)),
    }));
    setLastAddedIds([]);
  }, [lastAddedIds]);

  // Water
  const addWater = useCallback(
    (deltaOz: number, dateISO?: string) => {
      const target = dateISO || todayISO;
      setState((prev) => {
        const cur = prev.waterByDate[target] ?? 0;
        const next = Math.max(0, Math.min(prev.settings.waterGoalOz * 2, cur + deltaOz));
        return {
          ...prev,
          waterByDate: { ...prev.waterByDate, [target]: next },
        };
      });
    },
    [todayISO]
  );

  const resetWater = useCallback(
    (dateISO?: string) => {
      const target = dateISO || todayISO;
      setState((prev) => ({
        ...prev,
        waterByDate: { ...prev.waterByDate, [target]: 0 },
      }));
    },
    [todayISO]
  );

  // Habits
  const toggleHabitForDate = useCallback((habitId: string, dateISO: string) => {
    setState((prev) => ({
      ...prev,
      habits: prev.habits.map((h) => {
        if (h.id !== habitId) return h;
        const exists = h.completedDates.includes(dateISO);
        const completedDates = exists
          ? h.completedDates.filter((d) => d !== dateISO)
          : [...h.completedDates, dateISO];
        const streak = exists ? Math.max(0, h.streak - 1) : h.streak + 1;
        return { ...h, completedDates, streak };
      }),
    }));
  }, []);

  const addHabit = useCallback((name: string) => {
    const clean = name.trim();
    if (!clean) return;
    setState((prev) => ({
      ...prev,
      habits: [
        ...prev.habits,
        {
          id: `h-${Date.now()}`,
          name: clean,
          streak: 0,
          completedDates: [],
          targetPerWeek: 7,
        },
      ],
    }));
  }, []);

  const deleteHabit = useCallback((habitId: string) => {
    setState((prev) => ({
      ...prev,
      habits: prev.habits.filter((h) => h.id !== habitId),
    }));
  }, []);

  // Goals
  const addGoal = useCallback((title: string) => {
    const id = `g-${Date.now()}`;
    const clean = title.trim();
    if (!clean) return id;
    const newGoal: Goal = {
      id,
      title: clean,
      why: '',
      steps: [],
      numberToReach: '',
      linkedHabitId: 'none',
      aimMonth: 'December',
    };
    setState((prev) => ({
      ...prev,
      goals: [newGoal, ...prev.goals],
    }));
    return id;
  }, []);

  const updateGoal = useCallback((goalId: string, patch: Partial<Goal>) => {
    setState((prev) => ({
      ...prev,
      goals: prev.goals.map((g) => (g.id === goalId ? { ...g, ...patch } : g)),
    }));
  }, []);

  const deleteGoal = useCallback((goalId: string) => {
    setState((prev) => ({
      ...prev,
      goals: prev.goals.filter((g) => g.id !== goalId),
    }));
  }, []);

  const toggleGoalStep = useCallback((goalId: string, stepId: string) => {
    setState((prev) => ({
      ...prev,
      goals: prev.goals.map((g) =>
        g.id !== goalId
          ? g
          : {
              ...g,
              steps: g.steps.map((st) =>
                st.id === stepId ? { ...st, done: !st.done } : st
              ),
            }
      ),
    }));
  }, []);

  const addGoalStep = useCallback((goalId: string, title: string) => {
    const clean = title.trim();
    if (!clean) return;
    setState((prev) => ({
      ...prev,
      goals: prev.goals.map((g) =>
        g.id !== goalId
          ? g
          : {
              ...g,
              steps: [
                ...g.steps,
                { id: `gs-${Date.now()}`, title: clean, done: false },
              ],
            }
      ),
    }));
  }, []);

  const deleteGoalStep = useCallback((goalId: string, stepId: string) => {
    setState((prev) => ({
      ...prev,
      goals: prev.goals.map((g) =>
        g.id !== goalId
          ? g
          : { ...g, steps: g.steps.filter((st) => st.id !== stepId) }
      ),
    }));
  }, []);

  // Workouts
  const setActiveWorkoutDay = useCallback((dayId: string) => {
    setState((prev) => ({ ...prev, activeWorkoutDayId: dayId }));
  }, []);

  const shortTodayLabel = (() => {
    const dt = new Date(`${todayISO}T12:00:00`);
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    return `${months[dt.getMonth()]} ${dt.getDate()}`;
  })();

  const toggleWorkoutSet = useCallback(
    (dayId: string, exerciseId: string, setId: string) => {
      let newlyCompleted = false;
      setState((prev) => {
        const nextWeek = prev.workoutWeek.map((day) => {
          if (day.id !== dayId) return day;
          const nextExercises = day.exercises.map((ex) => {
            if (ex.id !== exerciseId) return ex;
            const nextSets = ex.sets.map((st) => {
              if (st.id !== setId) return st;
              if (!st.done) newlyCompleted = true;
              return { ...st, done: !st.done };
            });
            return { ...ex, sets: nextSets };
          });
          const allDone =
            nextExercises.length > 0 &&
            nextExercises.every((ex) => ex.sets.every((s) => s.done));
          return { ...day, exercises: nextExercises, completed: allDone };
        });

        let nextPBs = prev.personalBests;
        const targetDay = nextWeek.find((d) => d.id === dayId);
        const targetEx = targetDay?.exercises.find((e) => e.id === exerciseId);
        const targetSet = targetEx?.sets.find((s) => s.id === setId);
        if (targetEx && targetSet && targetSet.done) {
          const score = Math.max(1, targetSet.weight) * targetSet.reps;
          const bestScore = targetEx.bestWeight * targetEx.bestReps;
          if (score > bestScore) {
            targetEx.bestWeight = targetSet.weight;
            targetEx.bestReps = targetSet.reps;
            targetEx.bestDate = shortTodayLabel;
            const existsIdx = nextPBs.findIndex(
              (pb) => pb.exercise.toLowerCase() === targetEx.name.toLowerCase()
            );
            const updatedPB = {
              id: existsIdx >= 0 ? nextPBs[existsIdx].id : `pb-${Date.now()}`,
              exercise: targetEx.name,
              value:
                targetSet.weight > 0
                  ? `${targetSet.weight} lb × ${targetSet.reps}`
                  : `${targetSet.reps} reps`,
              date: shortTodayLabel,
            };
            if (existsIdx >= 0) {
              nextPBs = [
                updatedPB,
                ...nextPBs.filter((_, idx) => idx !== existsIdx),
              ];
            } else {
              nextPBs = [updatedPB, ...nextPBs];
            }
          }
        }

        return { ...prev, workoutWeek: nextWeek, personalBests: nextPBs };
      });
      if (newlyCompleted) {
        startRestTimer(120);
      }
    },
    [startRestTimer, shortTodayLabel]
  );

  const updateWorkoutSet = useCallback(
    (dayId: string, exerciseId: string, setId: string, weight: number, reps: number) => {
      setState((prev) => ({
        ...prev,
        workoutWeek: prev.workoutWeek.map((day) =>
          day.id !== dayId
            ? day
            : {
                ...day,
                exercises: day.exercises.map((ex) =>
                  ex.id !== exerciseId
                    ? ex
                    : {
                        ...ex,
                        sets: ex.sets.map((st) =>
                          st.id !== setId
                            ? st
                            : {
                                ...st,
                                weight: Math.max(0, weight),
                                reps: Math.max(1, reps),
                              }
                        ),
                      }
                ),
              }
        ),
      }));
    },
    []
  );

  const addWorkoutSet = useCallback((dayId: string, exerciseId: string) => {
    setState((prev) => ({
      ...prev,
      workoutWeek: prev.workoutWeek.map((day) => {
        if (day.id !== dayId) return day;
        const nextExercises = day.exercises.map((ex) => {
          if (ex.id !== exerciseId) return ex;
          const last = ex.sets[ex.sets.length - 1] ?? {
            weight: 100,
            reps: 8,
            lastWeight: 0,
            lastReps: 0,
          };
          return {
            ...ex,
            sets: [
              ...ex.sets,
              {
                id: `set-${Date.now()}`,
                weight: last.weight,
                reps: last.reps,
                lastWeight: last.lastWeight,
                lastReps: last.lastReps,
                done: false,
              },
            ],
          };
        });
        const totalSets = nextExercises.reduce((sum, e) => sum + e.sets.length, 0);
        return { ...day, exercises: nextExercises, totalPlannedSets: totalSets };
      }),
    }));
  }, []);

  const removeWorkoutSet = useCallback((dayId: string, exerciseId: string) => {
    setState((prev) => ({
      ...prev,
      workoutWeek: prev.workoutWeek.map((day) => {
        if (day.id !== dayId) return day;
        const nextExercises = day.exercises.map((ex) => {
          if (ex.id !== exerciseId || ex.sets.length <= 1) return ex;
          return { ...ex, sets: ex.sets.slice(0, -1) };
        });
        const totalSets = nextExercises.reduce((sum, e) => sum + e.sets.length, 0);
        return { ...day, exercises: nextExercises, totalPlannedSets: totalSets };
      }),
    }));
  }, []);

  const addExerciseToWorkoutDay = useCallback(
    (
      dayId: string,
      spec:
        | { kind: 'template'; templateId: string }
        | {
            kind: 'custom';
            name: string;
            primaryMuscles: MuscleGroup[];
            secondaryMuscles: MuscleGroup[];
            weight: number;
            reps: number;
            sets: number;
          }
    ): string | undefined => {
      let created: Exercise | null = null;
      if (spec.kind === 'template') {
        const tpl = EXERCISE_LIBRARY.find((t) => t.id === spec.templateId);
        if (!tpl) return undefined;
        created = instantiateExerciseFromTemplate(tpl);
      } else {
        const clean = spec.name.trim();
        if (!clean) return undefined;
        const stamp = `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
        created = {
          id: `ex-custom-${stamp}`,
          name: clean,
          primaryMuscles:
            spec.primaryMuscles.length > 0 ? spec.primaryMuscles : ['chest'],
          secondaryMuscles: spec.secondaryMuscles,
          bestWeight: 0,
          bestReps: 0,
          bestDate: '—',
          sets: Array.from({ length: Math.max(1, spec.sets) }, (_, i) => ({
            id: `set-${stamp}-${i + 1}`,
            weight: Math.max(0, spec.weight),
            reps: Math.max(1, spec.reps),
            lastWeight: 0,
            lastReps: 0,
            done: false,
          })),
        };
      }

      if (!created) return undefined;
      const newEx = created;
      setState((prev) => ({
        ...prev,
        workoutWeek: prev.workoutWeek.map((day) => {
          if (day.id !== dayId) return day;
          const nextExercises = [...day.exercises, newEx];
          const totalSets = nextExercises.reduce((sum, e) => sum + e.sets.length, 0);
          return {
            ...day,
            type: 'strength',
            title: day.type === 'rest' ? 'Custom workout' : day.title,
            exercises: nextExercises,
            totalPlannedSets: totalSets,
            completed: false,
          };
        }),
      }));
      return newEx.id;
    },
    []
  );

  const removeExerciseFromWorkoutDay = useCallback(
    (dayId: string, exerciseId: string) => {
      setState((prev) => ({
        ...prev,
        workoutWeek: prev.workoutWeek.map((day) => {
          if (day.id !== dayId) return day;
          const nextExercises = day.exercises.filter((e) => e.id !== exerciseId);
          const totalSets = nextExercises.reduce((sum, e) => sum + e.sets.length, 0);
          return { ...day, exercises: nextExercises, totalPlannedSets: totalSets };
        }),
      }));
    },
    []
  );

  const applyWorkoutSplitPreset = useCallback((dayId: string, presetId: string) => {
    const preset = WORKOUT_SPLIT_PRESETS.find((p) => p.id === presetId);
    if (!preset) return;
    const exercises = buildExercisesForPreset(presetId);
    const totalSets = exercises.reduce((sum, e) => sum + e.sets.length, 0);
    setState((prev) => ({
      ...prev,
      workoutWeek: prev.workoutWeek.map((day) =>
        day.id !== dayId
          ? day
          : {
              ...day,
              type: 'strength',
              title: preset.title,
              exercises,
              totalPlannedSets: totalSets,
              completed: false,
            }
      ),
    }));
  }, []);

  const quickLogWorkoutSet = useCallback(
    (
      dayId: string,
      exerciseName: string,
      weight: number,
      reps: number,
      matchedExerciseId?: string
    ) => {
      setState((prev) => {
        const nextWeek = prev.workoutWeek.map((day) => {
          if (day.id !== dayId) return day;
          let found = false;
          const nextExercises = day.exercises.map((ex) => {
            if (
              (matchedExerciseId && ex.id === matchedExerciseId) ||
              ex.name.toLowerCase() === exerciseName.toLowerCase()
            ) {
              found = true;
              const nextIncompleteIdx = ex.sets.findIndex((s) => !s.done);
              if (nextIncompleteIdx >= 0) {
                const updatedSets = ex.sets.map((s, idx) =>
                  idx === nextIncompleteIdx ? { ...s, weight, reps, done: true } : s
                );
                return { ...ex, sets: updatedSets };
              }
              return {
                ...ex,
                sets: [
                  ...ex.sets,
                  {
                    id: `set-${Date.now()}`,
                    weight,
                    reps,
                    lastWeight: weight,
                    lastReps: reps,
                    done: true,
                  },
                ],
              };
            }
            return ex;
          });

          if (!found) {
            const newEx: Exercise = {
              id: `ex-${Date.now()}`,
              name: exerciseName,
              primaryMuscles: ['chest'],
              secondaryMuscles: ['shoulders', 'triceps'],
              bestWeight: weight,
              bestReps: reps,
              bestDate: shortTodayLabel,
              sets: [
                {
                  id: `set-${Date.now()}`,
                  weight,
                  reps,
                  lastWeight: 0,
                  lastReps: 0,
                  done: true,
                },
              ],
            };
            nextExercises.push(newEx);
          }

          const totalSets = nextExercises.reduce((sum, e) => sum + e.sets.length, 0);
          return { ...day, exercises: nextExercises, totalPlannedSets: totalSets };
        });

        let nextPBs = prev.personalBests;
        const existingPB = nextPBs.find(
          (pb) => pb.exercise.toLowerCase() === exerciseName.toLowerCase()
        );
        const pbEntry = {
          id: existingPB?.id ?? `pb-${Date.now()}`,
          exercise: exerciseName,
          value: `${weight} lb × ${reps}`,
          date: shortTodayLabel,
        };
        nextPBs = [
          pbEntry,
          ...nextPBs.filter(
            (pb) => pb.exercise.toLowerCase() !== exerciseName.toLowerCase()
          ),
        ];

        return { ...prev, workoutWeek: nextWeek, personalBests: nextPBs };
      });
      startRestTimer(120);
    },
    [startRestTimer, shortTodayLabel]
  );

  const finishActiveWorkout = useCallback(
    (dayId: string) => {
      setState((prev) => {
        const target = prev.workoutWeek.find((d) => d.id === dayId);
        if (!target) return prev;
        let setsDone = 0;
        let volumeLb = 0;
        const muscles: Partial<Record<MuscleGroup, number>> = {};
        target.exercises.forEach((ex) => {
          ex.sets.forEach((s) => {
            if (s.done) {
              setsDone += 1;
              volumeLb += s.weight * s.reps;
              ex.primaryMuscles.forEach((m) => {
                muscles[m] = (muscles[m] ?? 0) + 1;
              });
              ex.secondaryMuscles.forEach((m) => {
                muscles[m] = (muscles[m] ?? 0) + 1;
              });
            }
          });
        });

        const nextWeek: WorkoutDayPlan[] = prev.workoutWeek.map((d) =>
          d.id === dayId ? { ...d, completed: true } : d
        );

        const historyEntry = {
          id: `wh-${Date.now()}`,
          date: shortTodayLabel,
          title: target.title,
          setsDone,
          volumeLb,
          muscles,
        };

        return {
          ...prev,
          workoutWeek: nextWeek,
          workoutHistory: [
            historyEntry,
            ...prev.workoutHistory.filter(
              (h) => h.title !== target.title || h.date !== historyEntry.date
            ),
          ],
        };
      });
      setRestTimer({ secondsLeft: 120, running: false });
    },
    [shortTodayLabel]
  );

  const getMuscleSetCounts = useCallback(
    (range: 'today' | '7d' | '30d'): Partial<Record<MuscleGroup, number>> => {
      const counts: Partial<Record<MuscleGroup, number>> = {};
      const activeDay =
        state.workoutWeek.find((d) => d.id === state.activeWorkoutDayId) ??
        state.workoutWeek[2];

      const accumulateDay = (day: WorkoutDayPlan) => {
        day.exercises.forEach((ex) => {
          const doneCount = ex.sets.filter((s) => s.done).length;
          if (doneCount === 0) return;
          ex.primaryMuscles.forEach((m) => {
            counts[m] = (counts[m] ?? 0) + doneCount;
          });
          ex.secondaryMuscles.forEach((m) => {
            counts[m] = (counts[m] ?? 0) + doneCount;
          });
        });
      };

      if (range === 'today') {
        if (activeDay) accumulateDay(activeDay);
        return counts;
      }

      // 7 days: real logged sets this week + logged history
      state.workoutWeek.forEach(accumulateDay);
      state.workoutHistory.slice(0, range === '7d' ? 7 : 30).forEach((h) => {
        (Object.keys(h.muscles) as MuscleGroup[]).forEach((m) => {
          counts[m] = (counts[m] ?? 0) + (h.muscles[m] ?? 0);
        });
      });

      return counts;
    },
    [state.workoutWeek, state.activeWorkoutDayId, state.workoutHistory]
  );

  // Focus timer controls
  const setFocusPreset = useCallback((mins: number) => {
    setFocusTimer((prev) => ({
      ...prev,
      durationMinutes: mins,
      secondsLeft: mins * 60,
      running: false,
    }));
  }, []);

  const toggleFocusRunning = useCallback(() => {
    setFocusTimer((prev) => ({ ...prev, running: !prev.running }));
  }, []);

  const resetFocusTimer = useCallback(() => {
    setFocusTimer((prev) => ({
      ...prev,
      secondsLeft: prev.durationMinutes * 60,
      running: false,
    }));
  }, []);

  const setFocusLinkedTask = useCallback((title: string) => {
    setFocusTimer((prev) => ({ ...prev, linkedTaskTitle: title }));
  }, []);

  // Journal
  const saveJournalEntry = useCallback(
    (entry: Omit<JournalEntry, 'id' | 'updatedAt'>) => {
      const updatedAt = formatMinutesTo12h(nowMinutes);
      setState((prev) => {
        const exists = prev.journalEntries.find((j) => j.date === entry.date);
        if (exists) {
          return {
            ...prev,
            journalEntries: prev.journalEntries.map((j) =>
              j.date === entry.date ? { ...j, ...entry, updatedAt } : j
            ),
          };
        }
        return {
          ...prev,
          journalEntries: [
            { id: `j-${Date.now()}`, ...entry, updatedAt },
            ...prev.journalEntries,
          ],
        };
      });
    },
    [nowMinutes]
  );

  // Settings
  const updateSettings = useCallback((patch: Partial<UserSettings>) => {
    setState((prev) => ({
      ...prev,
      settings: { ...prev.settings, ...patch },
    }));
  }, []);

  const clearAllData = useCallback(() => {
    setState((prev) => ({
      ...createFreshPlannerState(prev.settings.name, {
        waterGoalOz: prev.settings.waterGoalOz,
        auroraTheme: prev.settings.auroraTheme,
      }),
      hasCompletedOnboarding: true,
    }));
  }, []);

  const loadSampleData = useCallback(() => {
    setState((prev) => ({
      ...INITIAL_STATE,
      settings: {
        ...INITIAL_STATE.settings,
        name: prev.settings.name || INITIAL_STATE.settings.name,
        auroraTheme: prev.settings.auroraTheme,
      },
      hasCompletedOnboarding: true,
    }));
  }, []);

  const importStateJSON = useCallback((json: string): boolean => {
    try {
      const parsed = JSON.parse(json) as PlannerState;
      if (!parsed || !parsed.settings || !Array.isArray(parsed.tasks)) return false;
      setState({ ...parsed, hasCompletedOnboarding: true });
      return true;
    } catch {
      return false;
    }
  }, []);

  return (
    <PlannerContext.Provider
      value={{
        currentUser,
        signUp,
        signIn,
        enterDemoMode,
        signOut,
        completeOnboarding,
        guideOpen,
        setGuideOpen,
        tourStep,
        startTour,
        setTourStep,
        closeTour,
        state,
        activeTab,
        setActiveTab,
        todayISO,
        selectedDateISO,
        setSelectedDateISO,
        nowMinutes,
        addParsedTasks,
        addSingleTask,
        toggleTask,
        deleteTask,
        undoLastAddedTasks,
        lastAddedCount: lastAddedIds.length,
        addWater,
        resetWater,
        toggleHabitForDate,
        addHabit,
        deleteHabit,
        addGoal,
        updateGoal,
        deleteGoal,
        toggleGoalStep,
        addGoalStep,
        deleteGoalStep,
        setActiveWorkoutDay,
        toggleWorkoutSet,
        updateWorkoutSet,
        addWorkoutSet,
        removeWorkoutSet,
        addExerciseToWorkoutDay,
        removeExerciseFromWorkoutDay,
        applyWorkoutSplitPreset,
        quickLogWorkoutSet,
        finishActiveWorkout,
        getMuscleSetCounts,
        restTimer,
        startRestTimer,
        addRestSeconds,
        skipRestTimer,
        focusTimer,
        setFocusPreset,
        toggleFocusRunning,
        resetFocusTimer,
        setFocusLinkedTask,
        saveJournalEntry,
        updateSettings,
        clearAllData,
        loadSampleData,
        importStateJSON,
      }}
    >
      {children}
    </PlannerContext.Provider>
  );
};

export function usePlanner() {
  const ctx = useContext(PlannerContext);
  if (!ctx) throw new Error('usePlanner must be used inside PlannerProvider');
  return ctx;
}
