import React, { useMemo, useState } from 'react';
import {
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Dumbbell,
  Minus,
  Plus,
  Search,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import { usePlanner } from '../store/usePlannerStore';
import { parseWorkoutQuickLog } from '../utils/parser';
import { AnatomyFigure } from './AnatomyFigure';
import { MuscleGroup } from '../types';
import {
  EXERCISE_LIBRARY,
  ExerciseTemplate,
  MUSCLE_DISPLAY_NAMES,
  WORKOUT_SPLIT_PRESETS,
} from '../data/workoutLibrary';

const CATEGORIES: Array<'All' | ExerciseTemplate['category']> = [
  'All',
  'Chest',
  'Back',
  'Shoulders',
  'Arms',
  'Legs',
  'Core',
];

const MUSCLE_TO_CATEGORY: Record<MuscleGroup, ExerciseTemplate['category']> = {
  chest: 'Chest',
  lats: 'Back',
  upperBack: 'Back',
  traps: 'Back',
  shoulders: 'Shoulders',
  biceps: 'Arms',
  triceps: 'Arms',
  forearms: 'Arms',
  quads: 'Legs',
  hamstrings: 'Legs',
  glutes: 'Legs',
  calves: 'Legs',
  abs: 'Core',
};

const ALL_MUSCLES: MuscleGroup[] = [
  'chest',
  'shoulders',
  'triceps',
  'lats',
  'upperBack',
  'biceps',
  'quads',
  'hamstrings',
  'glutes',
  'calves',
  'abs',
  'forearms',
  'traps',
];

export const WorkoutView: React.FC = () => {
  const {
    state,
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
    addRestSeconds,
    skipRestTimer,
    startRestTimer,
  } = usePlanner();

  const activeDay =
    state.workoutWeek.find((d) => d.id === state.activeWorkoutDayId) ??
    state.workoutWeek[2];

  const [expandedExId, setExpandedExId] = useState<string>(
    activeDay.exercises[0]?.id ?? ''
  );
  const [hoveredExId, setHoveredExId] = useState<string | null>(null);
  const [hoveredMuscle, setHoveredMuscle] = useState<MuscleGroup | null>(null);
  const [quickInput, setQuickInput] = useState('');
  const [muscleRange, setMuscleRange] = useState<'today' | '7d' | '30d'>('today');
  const [bottomRightTab, setBottomRightTab] = useState<'pb' | 'history'>('pb');
  const [justFinished, setJustFinished] = useState(false);

  // Split switcher popover & Add Exercise modal
  const [splitMenuOpen, setSplitMenuOpen] = useState(false);
  const [pickerOpen, setPickerOpen] = useState(false);
  const [pickerCategory, setPickerCategory] = useState<
    'All' | ExerciseTemplate['category']
  >('All');
  const [pickerSearch, setPickerSearch] = useState('');
  const [customMode, setCustomMode] = useState(false);
  const [customName, setCustomName] = useState('');
  const [customMuscles, setCustomMuscles] = useState<MuscleGroup[]>(['chest']);
  const [customWeight, setCustomWeight] = useState('100');
  const [customReps, setCustomReps] = useState('10');
  const [customSets, setCustomSets] = useState('3');

  const resolvedExpandedId = activeDay.exercises.some((e) => e.id === expandedExId)
    ? expandedExId
    : activeDay.exercises[0]?.id ?? '';

  const totalSets = activeDay.exercises.reduce((sum, e) => sum + e.sets.length, 0);
  const doneSets = activeDay.exercises.reduce(
    (sum, e) => sum + e.sets.filter((s) => s.done).length,
    0
  );

  // Planned target muscles for the active workout (shows WHAT you're gonna train today!)
  const plannedMuscleSets = useMemo(() => {
    const planned: Partial<Record<MuscleGroup, number>> = {};
    activeDay.exercises.forEach((ex) => {
      const remaining = ex.sets.length;
      ex.primaryMuscles.forEach((m) => {
        planned[m] = (planned[m] ?? 0) + remaining;
      });
      ex.secondaryMuscles.forEach((m) => {
        planned[m] = (planned[m] ?? 0) + Math.max(1, Math.ceil(remaining * 0.5));
      });
    });
    return planned;
  }, [activeDay]);

  // Trained (completed) muscles
  const trainedMuscleCounts = useMemo(
    () => getMuscleSetCounts(muscleRange),
    [getMuscleSetCounts, muscleRange]
  );

  // Target chips list for "Training today" strip: sorted by primary set volume
  const targetMuscleChips = useMemo(() => {
    const primaryTotal: Partial<Record<MuscleGroup, number>> = {};
    const primaryDone: Partial<Record<MuscleGroup, number>> = {};
    activeDay.exercises.forEach((ex) => {
      const exDone = ex.sets.filter((s) => s.done).length;
      ex.primaryMuscles.forEach((m) => {
        primaryTotal[m] = (primaryTotal[m] ?? 0) + ex.sets.length;
        primaryDone[m] = (primaryDone[m] ?? 0) + exDone;
      });
    });
    // Include secondary muscles if not already primary
    activeDay.exercises.forEach((ex) => {
      const exDone = ex.sets.filter((s) => s.done).length;
      ex.secondaryMuscles.forEach((m) => {
        if (primaryTotal[m] === undefined) {
          primaryTotal[m] = (primaryTotal[m] ?? 0) + ex.sets.length;
          primaryDone[m] = (primaryDone[m] ?? 0) + exDone;
        }
      });
    });

    return (Object.keys(primaryTotal) as MuscleGroup[])
      .map((m) => ({
        muscle: m,
        label: MUSCLE_DISPLAY_NAMES[m],
        done: primaryDone[m] ?? 0,
        total: primaryTotal[m] ?? 0,
      }))
      .sort((a, b) => b.total - a.total);
  }, [activeDay]);

  // Spotlight muscles when hovering an exercise or muscle chip
  const hoveredExercise = useMemo(
    () => activeDay.exercises.find((e) => e.id === hoveredExId) ?? null,
    [activeDay.exercises, hoveredExId]
  );

  const highlightMuscles = useMemo<MuscleGroup[]>(() => {
    if (hoveredMuscle) return [hoveredMuscle];
    if (hoveredExercise) {
      return [...hoveredExercise.primaryMuscles, ...hoveredExercise.secondaryMuscles];
    }
    return [];
  }, [hoveredMuscle, hoveredExercise]);

  // Honest weekly aggregate stats
  const weekStats = useMemo(() => {
    const workoutDays = state.workoutWeek.filter((d) => d.type !== 'rest');
    const doneWorkouts = workoutDays.filter((d) => d.completed).length;
    let totalVolume = 0;
    state.workoutWeek.forEach((d) => {
      d.exercises.forEach((ex) => {
        ex.sets.forEach((s) => {
          if (s.done) totalVolume += s.weight * s.reps;
        });
      });
    });
    return {
      doneWorkouts,
      totalWorkouts: workoutDays.length,
      displayVolume: totalVolume,
    };
  }, [state.workoutWeek]);

  const parsedQuick = useMemo(
    () => parseWorkoutQuickLog(quickInput, activeDay.exercises),
    [quickInput, activeDay.exercises]
  );

  const handleQuickLogSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!parsedQuick) return;
    quickLogWorkoutSet(
      activeDay.id,
      parsedQuick.exerciseName,
      parsedQuick.weight,
      parsedQuick.reps,
      parsedQuick.matchedExerciseId
    );
    if (parsedQuick.matchedExerciseId) {
      setExpandedExId(parsedQuick.matchedExerciseId);
    }
    setQuickInput('');
  };

  // Dynamic caption below the anatomy figure
  const anatomyCaption = useMemo(() => {
    if (hoveredExercise) {
      const prim = hoveredExercise.primaryMuscles
        .map((m) => MUSCLE_DISPLAY_NAMES[m])
        .join(', ');
      const sec = hoveredExercise.secondaryMuscles
        .map((m) => MUSCLE_DISPLAY_NAMES[m])
        .join(', ');
      return sec
        ? `${hoveredExercise.name} → ${prim} (primary) · ${sec}`
        : `${hoveredExercise.name} → ${prim}`;
    }
    if (hoveredMuscle) {
      const t = trainedMuscleCounts[hoveredMuscle] ?? 0;
      const p = plannedMuscleSets[hoveredMuscle] ?? 0;
      return `${MUSCLE_DISPLAY_NAMES[hoveredMuscle]} · ${t} trained${p > 0 ? `, ${p} planned` : ' · Click to add exercise'}`;
    }

    const trainedEntries = (
      Object.entries(trainedMuscleCounts) as [MuscleGroup, number][]
    )
      .filter(([, count]) => count > 0)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 4);

    if (trainedEntries.length > 0) {
      return trainedEntries
        .map(([m, c], idx) =>
          idx === 0
            ? `${MUSCLE_DISPLAY_NAMES[m]} ${c} ${c === 1 ? 'set' : 'sets'}`
            : `${MUSCLE_DISPLAY_NAMES[m].toLowerCase()} ${c}`
        )
        .join(', ');
    }

    if (muscleRange === 'today' && targetMuscleChips.length > 0) {
      const list = targetMuscleChips
        .slice(0, 4)
        .map((c) => `${c.label} (${c.total})`)
        .join(' · ');
      return `Up next today: ${list}`;
    }

    return 'Click any muscle on the body or "+ Add exercise" to plan your session';
  }, [
    hoveredExercise,
    hoveredMuscle,
    trainedMuscleCounts,
    plannedMuscleSets,
    muscleRange,
    targetMuscleChips,
  ]);

  const filteredLibrary = useMemo(() => {
    const q = pickerSearch.trim().toLowerCase();
    return EXERCISE_LIBRARY.filter((item) => {
      if (pickerCategory !== 'All' && item.category !== pickerCategory) return false;
      if (!q) return true;
      return (
        item.name.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q) ||
        item.primaryMuscles.some((m) =>
          MUSCLE_DISPLAY_NAMES[m].toLowerCase().includes(q)
        )
      );
    });
  }, [pickerCategory, pickerSearch]);

  const handleOpenPickerForMuscle = (muscle: MuscleGroup) => {
    setCustomMode(false);
    setPickerCategory(MUSCLE_TO_CATEGORY[muscle] ?? 'All');
    setPickerSearch('');
    setPickerOpen(true);
  };

  const handleAddCustomExercise = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customName.trim()) return;
    const newId = addExerciseToWorkoutDay(activeDay.id, {
      kind: 'custom',
      name: customName.trim(),
      primaryMuscles: customMuscles.length > 0 ? customMuscles : ['chest'],
      secondaryMuscles: [],
      weight: parseInt(customWeight, 10) || 0,
      reps: parseInt(customReps, 10) || 10,
      sets: parseInt(customSets, 10) || 3,
    });
    if (newId) setExpandedExId(newId);
    setCustomName('');
    setPickerOpen(false);
    setCustomMode(false);
  };

  const restDisplay = `${Math.floor(restTimer.secondsLeft / 60)}:${String(restTimer.secondsLeft % 60).padStart(2, '0')}`;

  return (
    <div
      className="fade-in-view workout-view"
      style={{
        display: 'flex',
        flexDirection: 'column',
        gap: 14,
        height: '100%',
        minHeight: 620,
      }}
    >
      {/* Top Header Row */}
      <div className="view-header-row" style={{ marginBottom: 0 }}>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: 12,
            position: 'relative',
          }}
        >
          <h1 className="view-h1">{activeDay.title}</h1>

          {/* Change Split / What You're Training Switcher */}
          <div style={{ position: 'relative' }}>
            <button
              type="button"
              onClick={() => setSplitMenuOpen((v) => !v)}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 6,
                padding: '6px 12px',
                borderRadius: 999,
                fontSize: 12.5,
                fontWeight: 500,
                background: 'rgba(255, 255, 255, 0.08)',
                border: '1px solid rgba(255, 255, 255, 0.14)',
                color: '#ffffff',
              }}
            >
              <span>Change split</span>
              <ChevronDown size={14} />
            </button>

            {splitMenuOpen && (
              <div
                className="glass-card-deep fade-in-view"
                style={{
                  position: 'absolute',
                  top: 'calc(100% + 8px)',
                  left: 0,
                  zIndex: 45,
                  width: 268,
                  padding: 8,
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 4,
                }}
              >
                <div
                  style={{
                    fontSize: 11,
                    color: 'var(--text-muted)',
                    padding: '4px 10px',
                    fontWeight: 600,
                    textTransform: 'uppercase',
                    letterSpacing: '0.04em',
                  }}
                >
                  Choose what to train
                </div>
                {WORKOUT_SPLIT_PRESETS.map((preset) => (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => {
                      applyWorkoutSplitPreset(activeDay.id, preset.id);
                      setSplitMenuOpen(false);
                    }}
                    style={{
                      textAlign: 'left',
                      padding: '9px 11px',
                      borderRadius: 11,
                      background:
                        activeDay.title === preset.title
                          ? 'rgba(86, 240, 190, 0.16)'
                          : 'transparent',
                      border:
                        activeDay.title === preset.title
                          ? '1px solid rgba(94, 244, 196, 0.35)'
                          : '1px solid transparent',
                    }}
                  >
                    <div style={{ fontSize: 13.5, fontWeight: 600, color: '#fff' }}>
                      {preset.title}
                    </div>
                    <div style={{ fontSize: 11.5, color: 'var(--text-secondary)' }}>
                      {preset.subtitle}
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>

          <span className="view-sub" style={{ marginLeft: 2 }}>
            {activeDay.type === 'strength'
              ? `${doneSets} of ${totalSets} sets done`
              : activeDay.type === 'cardio'
                ? `${activeDay.cardioDistance ?? ''} ${activeDay.cardioDuration ? `· ${activeDay.cardioDuration}` : ''}`
                : 'Active recovery day'}
          </span>
        </div>

        {/* Right Actions: + Add exercise, Rest Timer Pill, Finish */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
          <button
            type="button"
            onClick={() => {
              setPickerCategory('All');
              setPickerSearch('');
              setCustomMode(false);
              setPickerOpen(true);
            }}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 6,
              padding: '8px 14px',
              borderRadius: 999,
              fontSize: 13,
              fontWeight: 500,
              background: 'rgba(66, 196, 255, 0.16)',
              border: '1px solid rgba(102, 212, 255, 0.42)',
              color: '#c4f1ff',
            }}
          >
            <Plus size={15} />
            <span>Add exercise</span>
          </button>

          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 10,
              padding: '6px 8px 6px 16px',
              borderRadius: 999,
              background: 'rgba(13, 22, 26, 0.72)',
              backdropFilter: 'blur(20px)',
              border: restTimer.running
                ? '1px solid rgba(94, 244, 196, 0.65)'
                : '1px solid rgba(94, 244, 196, 0.34)',
              boxShadow: restTimer.running
                ? '0 0 22px rgba(74, 242, 184, 0.25)'
                : 'none',
            }}
          >
            <button
              type="button"
              onClick={() => startRestTimer(120)}
              style={{
                display: 'inline-flex',
                alignItems: 'baseline',
                gap: 8,
              }}
              title="Start/reset 2:00 rest timer"
            >
              <span style={{ fontSize: 13, color: 'var(--text-secondary)' }}>
                Rest
              </span>
              <span
                style={{
                  fontSize: 17,
                  fontWeight: 600,
                  fontVariantNumeric: 'tabular-nums',
                  color: '#ffffff',
                }}
              >
                {restDisplay}
              </span>
            </button>
            <button
              type="button"
              onClick={() => addRestSeconds(30)}
              style={{
                padding: '5px 11px',
                borderRadius: 999,
                fontSize: 12,
                fontWeight: 500,
                background: 'rgba(255, 255, 255, 0.1)',
                color: '#ffffff',
              }}
            >
              +30 s
            </button>
            <button
              type="button"
              onClick={skipRestTimer}
              style={{
                padding: '5px 11px',
                borderRadius: 999,
                fontSize: 12,
                fontWeight: 500,
                background: 'rgba(255, 255, 255, 0.08)',
                color: 'var(--text-secondary)',
              }}
            >
              Skip
            </button>
          </div>

          <button
            type="button"
            className="pill-white-btn"
            onClick={() => {
              finishActiveWorkout(activeDay.id);
              setJustFinished(true);
              setTimeout(() => setJustFinished(false), 2600);
            }}
          >
            {justFinished ? 'Saved ✓' : 'Finish'}
          </button>
        </div>
      </div>

      {/* WHAT YOU'RE TRAINING TODAY Banner (Target Muscle Chips) */}
      {activeDay.type === 'strength' && targetMuscleChips.length > 0 && (
        <div
          className="glass-card"
          style={{
            padding: '10px 16px',
            borderRadius: 16,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: 10,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
            <span
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 6,
                fontSize: 12.5,
                fontWeight: 600,
                color: '#9ee8ff',
              }}
            >
              <Dumbbell size={14} color="#58ceff" />
              <span>Training today:</span>
            </span>

            {targetMuscleChips.map((chip) => {
              const allTrained = chip.done >= chip.total && chip.total > 0;
              const partiallyTrained = chip.done > 0;
              return (
                <button
                  key={chip.muscle}
                  type="button"
                  onMouseEnter={() => setHoveredMuscle(chip.muscle)}
                  onMouseLeave={() => setHoveredMuscle(null)}
                  onClick={() => handleOpenPickerForMuscle(chip.muscle)}
                  title={`Hover to spotlight ${chip.label}, click to add ${chip.label} exercises`}
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 6,
                    padding: '4px 11px',
                    borderRadius: 999,
                    fontSize: 12.5,
                    fontWeight: 500,
                    background: allTrained
                      ? 'rgba(86, 240, 190, 0.24)'
                      : partiallyTrained
                        ? 'rgba(86, 240, 190, 0.14)'
                        : 'rgba(66, 196, 255, 0.14)',
                    border: allTrained
                      ? '1px solid rgba(94, 244, 196, 0.58)'
                      : partiallyTrained
                        ? '1px solid rgba(94, 244, 196, 0.35)'
                        : '1px solid rgba(98, 208, 255, 0.36)',
                    color: '#ffffff',
                    transition: 'all 0.15s ease',
                  }}
                >
                  {allTrained && <Check size={12} color="#56f0be" strokeWidth={3} />}
                  <span>{chip.label}</span>
                  <span
                    style={{
                      fontSize: 11.5,
                      color: partiallyTrained ? 'var(--mint-bright)' : '#9ce8ff',
                      fontVariantNumeric: 'tabular-nums',
                    }}
                  >
                    {chip.done}/{chip.total} sets
                  </span>
                </button>
              );
            })}
          </div>

          <span style={{ fontSize: 11.5, color: 'var(--text-muted)' }}>
            Hover any exercise or chip to spotlight muscles
          </span>
        </div>
      )}

      {/* 2-Column Main Studio Grid */}
      <div
        className="workout-studio-grid"
        style={{
          display: 'grid',
          gridTemplateColumns: 'minmax(0, 1.52fr) minmax(330px, 1fr)',
          gap: 18,
          flex: 1,
          minHeight: 0,
        }}
      >
        {/* LEFT COLUMN: Quick Log + Exercises + This Week Strip */}
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            gap: 14,
            minHeight: 0,
          }}
        >
          <div
            className="glass-card-deep workout-exercises-panel"
            style={{
              padding: 16,
              display: 'flex',
              flexDirection: 'column',
              gap: 12,
              flex: 1,
              overflowY: 'auto',
              minWidth: 0,
            }}
          >
            {/* Quick Log Bar ("bench 190 x 5") */}
            {activeDay.type === 'strength' && (
              <div>
                <form
                  onSubmit={handleQuickLogSubmit}
                  style={{ display: 'flex', alignItems: 'center', gap: 10 }}
                >
                  <input
                    type="text"
                    value={quickInput}
                    onChange={(e) => setQuickInput(e.target.value)}
                    placeholder="Quick log a set, e.g. bench 190 x 5"
                    style={{
                      flex: 1,
                      padding: '10px 16px',
                      borderRadius: 12,
                      background: 'rgba(8, 14, 18, 0.65)',
                      border: '1px solid rgba(94, 244, 196, 0.45)',
                      boxShadow: '0 0 0 2px rgba(86, 240, 190, 0.08)',
                      fontSize: 14,
                      outline: 'none',
                      color: '#ffffff',
                    }}
                  />
                  <button
                    type="submit"
                    className="pill-white-btn"
                    style={{ borderRadius: 12, padding: '10px 20px' }}
                  >
                    Log
                  </button>
                </form>

                {parsedQuick && (
                  <div
                    style={{
                      fontSize: 12.5,
                      color: 'var(--mint-bright)',
                      marginTop: 7,
                      paddingLeft: 4,
                      fontWeight: 500,
                    }}
                  >
                    {parsedQuick.exerciseName} {parsedQuick.weight} lb ×{' '}
                    {parsedQuick.reps}
                  </div>
                )}
              </div>
            )}

            {/* Strength Exercises Accordion List */}
            {activeDay.type === 'strength' ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {activeDay.exercises.length === 0 && (
                  <div
                    style={{
                      padding: '32px 16px',
                      textAlign: 'center',
                      color: 'var(--text-secondary)',
                    }}
                  >
                    No exercises planned for this day yet. Click{' '}
                    <strong style={{ color: '#fff' }}>+ Add exercise</strong> or{' '}
                    <strong style={{ color: '#fff' }}>Change split</strong> above.
                  </div>
                )}

                {activeDay.exercises.map((ex) => {
                  const isExpanded = ex.id === resolvedExpandedId;
                  const firstUndoneIdx = ex.sets.findIndex((s) => !s.done);
                  const lastSet = ex.sets[0];

                  if (!isExpanded) {
                    return (
                      <div
                        key={ex.id}
                        onClick={() => setExpandedExId(ex.id)}
                        onMouseEnter={() => setHoveredExId(ex.id)}
                        onMouseLeave={() => setHoveredExId(null)}
                        style={{
                          display: 'grid',
                          gridTemplateColumns: '1fr auto auto',
                          alignItems: 'center',
                          gap: 14,
                          padding: '12px 16px',
                          borderRadius: 14,
                          background:
                            hoveredExId === ex.id
                              ? 'rgba(66, 196, 255, 0.09)'
                              : 'rgba(255, 255, 255, 0.04)',
                          border:
                            hoveredExId === ex.id
                              ? '1px solid rgba(102, 212, 255, 0.35)'
                              : '1px solid rgba(255, 255, 255, 0.08)',
                          cursor: 'pointer',
                          transition: 'all 0.16s ease',
                        }}
                      >
                        <div>
                          <div style={{ fontSize: 15, fontWeight: 500 }}>
                            {ex.name}
                          </div>
                          <div
                            style={{
                              display: 'flex',
                              gap: 5,
                              flexWrap: 'wrap',
                              marginTop: 4,
                            }}
                          >
                            {ex.primaryMuscles.map((m) => (
                              <span
                                key={m}
                                style={{
                                  fontSize: 10.5,
                                  padding: '1px 7px',
                                  borderRadius: 999,
                                  background: 'rgba(66, 196, 255, 0.16)',
                                  color: '#a8ebff',
                                }}
                              >
                                {MUSCLE_DISPLAY_NAMES[m]}
                              </span>
                            ))}
                            {ex.secondaryMuscles.map((m) => (
                              <span
                                key={m}
                                style={{
                                  fontSize: 10.5,
                                  padding: '1px 7px',
                                  borderRadius: 999,
                                  background: 'rgba(255, 255, 255, 0.07)',
                                  color: 'var(--text-secondary)',
                                }}
                              >
                                {MUSCLE_DISPLAY_NAMES[m]}
                              </span>
                            ))}
                          </div>
                        </div>

                        <div style={{ display: 'flex', gap: 6 }}>
                          {ex.sets.map((s) => (
                            <span
                              key={s.id}
                              style={{
                                width: 8,
                                height: 8,
                                borderRadius: '50%',
                                border: s.done
                                  ? '1px solid #56f0be'
                                  : '1.4px solid rgba(255,255,255,0.42)',
                                background: s.done ? '#56f0be' : 'transparent',
                                boxShadow: s.done
                                  ? '0 0 8px rgba(86,240,190,0.7)'
                                  : 'none',
                              }}
                            />
                          ))}
                        </div>

                        <span
                          style={{
                            fontSize: 12.5,
                            color: 'var(--text-secondary)',
                            fontVariantNumeric: 'tabular-nums',
                          }}
                        >
                          {lastSet?.lastWeight
                            ? `Last ${lastSet.lastWeight} lb × ${lastSet.lastReps}`
                            : `${ex.sets.length} sets planned`}
                        </span>
                      </div>
                    );
                  }

                  return (
                    <div
                      key={ex.id}
                      onMouseEnter={() => setHoveredExId(ex.id)}
                      onMouseLeave={() => setHoveredExId(null)}
                      style={{
                        borderRadius: 16,
                        background: 'rgba(255, 255, 255, 0.05)',
                        border: '1px solid rgba(255, 255, 255, 0.12)',
                        padding: '14px 16px 12px',
                      }}
                    >
                      <div
                        style={{
                          display: 'flex',
                          alignItems: 'flex-start',
                          justifyContent: 'space-between',
                          gap: 10,
                          marginBottom: 10,
                        }}
                      >
                        <div>
                          <div style={{ fontSize: 16, fontWeight: 600 }}>
                            {ex.name}
                          </div>
                          <div
                            style={{
                              display: 'flex',
                              alignItems: 'center',
                              gap: 6,
                              flexWrap: 'wrap',
                              marginTop: 5,
                            }}
                          >
                            {ex.primaryMuscles.map((m) => (
                              <span
                                key={m}
                                style={{
                                  fontSize: 11,
                                  fontWeight: 500,
                                  padding: '2px 8px',
                                  borderRadius: 999,
                                  background: 'rgba(66, 196, 255, 0.2)',
                                  border: '1px solid rgba(102, 212, 255, 0.35)',
                                  color: '#bdf0ff',
                                }}
                              >
                                Primary: {MUSCLE_DISPLAY_NAMES[m]}
                              </span>
                            ))}
                            {ex.secondaryMuscles.map((m) => (
                              <span
                                key={m}
                                style={{
                                  fontSize: 11,
                                  padding: '2px 8px',
                                  borderRadius: 999,
                                  background: 'rgba(255, 255, 255, 0.07)',
                                  color: 'var(--text-secondary)',
                                }}
                              >
                                {MUSCLE_DISPLAY_NAMES[m]}
                              </span>
                            ))}
                          </div>
                        </div>

                        <div
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: 10,
                            fontSize: 12.5,
                            color: 'var(--text-secondary)',
                          }}
                        >
                          <span>
                            {ex.bestReps > 0
                              ? ex.bestWeight > 0
                                ? `Best ${ex.bestWeight} lb × ${ex.bestReps}, ${ex.bestDate}`
                                : `Best ${ex.bestReps} reps, ${ex.bestDate}`
                              : 'No personal best yet'}
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              removeExerciseFromWorkoutDay(activeDay.id, ex.id)
                            }
                            title="Remove exercise"
                            style={{
                              color: 'var(--text-muted)',
                              padding: 4,
                              display: 'inline-flex',
                            }}
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </div>

                      {/* Column headers */}
                      <div
                        className="workout-set-header"
                        style={{
                          display: 'grid',
                          gridTemplateColumns: '38px 1.1fr 1.25fr 1fr 34px',
                          alignItems: 'center',
                          padding: '0 8px 6px',
                          fontSize: 11.5,
                          color: 'var(--text-muted)',
                        }}
                      >
                        <span>Set</span>
                        <span className="workout-last-col">Last time</span>
                        <span style={{ textAlign: 'center' }}>Weight</span>
                        <span style={{ textAlign: 'center' }}>Reps</span>
                        <span />
                      </div>

                      {/* Set Rows */}
                      <div
                        style={{
                          display: 'flex',
                          flexDirection: 'column',
                          gap: 4,
                        }}
                      >
                        {ex.sets.map((s, idx) => {
                          const isNextActive = idx === firstUndoneIdx;
                          return (
                            <div
                              key={s.id}
                              className="workout-set-row"
                              style={{
                                display: 'grid',
                                gridTemplateColumns:
                                  '38px 1.1fr 1.25fr 1fr 34px',
                                alignItems: 'center',
                                padding: '8px 8px',
                                borderRadius: 11,
                                background: isNextActive
                                  ? 'linear-gradient(90deg, rgba(64, 214, 158, 0.28) 0%, rgba(44, 156, 118, 0.18) 100%)'
                                  : s.done
                                    ? 'rgba(86, 240, 190, 0.08)'
                                    : 'transparent',
                                border: isNextActive
                                  ? '1px solid rgba(94, 244, 196, 0.32)'
                                  : '1px solid transparent',
                                transition: 'all 0.18s ease',
                              }}
                            >
                              <span
                                style={{
                                  fontSize: 13.5,
                                  color: 'var(--text-secondary)',
                                  fontVariantNumeric: 'tabular-nums',
                                }}
                              >
                                {idx + 1}
                              </span>

                              <span
                                className="workout-last-col"
                                style={{
                                  fontSize: 13,
                                  color: 'var(--text-secondary)',
                                  fontVariantNumeric: 'tabular-nums',
                                }}
                              >
                                {s.lastWeight > 0
                                  ? `${s.lastWeight} lb × ${s.lastReps}`
                                  : '—'}
                              </span>

                              {/* Weight stepper */}
                              <div
                                style={{
                                  display: 'flex',
                                  alignItems: 'center',
                                  justifyContent: 'center',
                                  gap: 8,
                                }}
                              >
                                {isNextActive && (
                                  <button
                                    type="button"
                                    onClick={() =>
                                      updateWorkoutSet(
                                        activeDay.id,
                                        ex.id,
                                        s.id,
                                        s.weight - 5,
                                        s.reps
                                      )
                                    }
                                    style={{
                                      width: 24,
                                      height: 24,
                                      borderRadius: '50%',
                                      background: 'rgba(255,255,255,0.14)',
                                      display: 'inline-flex',
                                      alignItems: 'center',
                                      justifyContent: 'center',
                                    }}
                                  >
                                    <Minus size={12} />
                                  </button>
                                )}
                                <span
                                  style={{
                                    fontSize: 14,
                                    fontWeight: 500,
                                    fontVariantNumeric: 'tabular-nums',
                                    minWidth: 52,
                                    textAlign: 'center',
                                  }}
                                >
                                  {s.weight} lb
                                </span>
                                {isNextActive && (
                                  <button
                                    type="button"
                                    onClick={() =>
                                      updateWorkoutSet(
                                        activeDay.id,
                                        ex.id,
                                        s.id,
                                        s.weight + 5,
                                        s.reps
                                      )
                                    }
                                    style={{
                                      width: 24,
                                      height: 24,
                                      borderRadius: '50%',
                                      background: 'rgba(255,255,255,0.14)',
                                      display: 'inline-flex',
                                      alignItems: 'center',
                                      justifyContent: 'center',
                                    }}
                                  >
                                    <Plus size={12} />
                                  </button>
                                )}
                              </div>

                              {/* Reps stepper */}
                              <div
                                style={{
                                  display: 'flex',
                                  alignItems: 'center',
                                  justifyContent: 'center',
                                  gap: 8,
                                }}
                              >
                                {isNextActive && (
                                  <button
                                    type="button"
                                    onClick={() =>
                                      updateWorkoutSet(
                                        activeDay.id,
                                        ex.id,
                                        s.id,
                                        s.weight,
                                        s.reps - 1
                                      )
                                    }
                                    style={{
                                      width: 24,
                                      height: 24,
                                      borderRadius: '50%',
                                      background: 'rgba(255,255,255,0.14)',
                                      display: 'inline-flex',
                                      alignItems: 'center',
                                      justifyContent: 'center',
                                    }}
                                  >
                                    <Minus size={12} />
                                  </button>
                                )}
                                <span
                                  style={{
                                    fontSize: 14,
                                    fontWeight: 500,
                                    fontVariantNumeric: 'tabular-nums',
                                    minWidth: 24,
                                    textAlign: 'center',
                                  }}
                                >
                                  {s.reps}
                                </span>
                                {isNextActive && (
                                  <button
                                    type="button"
                                    onClick={() =>
                                      updateWorkoutSet(
                                        activeDay.id,
                                        ex.id,
                                        s.id,
                                        s.weight,
                                        s.reps + 1
                                      )
                                    }
                                    style={{
                                      width: 24,
                                      height: 24,
                                      borderRadius: '50%',
                                      background: 'rgba(255,255,255,0.14)',
                                      display: 'inline-flex',
                                      alignItems: 'center',
                                      justifyContent: 'center',
                                    }}
                                  >
                                    <Plus size={12} />
                                  </button>
                                )}
                              </div>

                              <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                                <button
                                  type="button"
                                  className={`mint-check ${s.done ? 'checked' : ''}`}
                                  style={{ width: 22, height: 22 }}
                                  onClick={() =>
                                    toggleWorkoutSet(activeDay.id, ex.id, s.id)
                                  }
                                  aria-label={`Mark set ${idx + 1} ${s.done ? 'incomplete' : 'complete'}`}
                                >
                                  {s.done && <Check size={13} strokeWidth={3} />}
                                </button>
                              </div>
                            </div>
                          );
                        })}
                      </div>

                      <div
                        style={{
                          display: 'flex',
                          gap: 16,
                          marginTop: 10,
                          paddingLeft: 8,
                        }}
                      >
                        <button
                          type="button"
                          onClick={() => addWorkoutSet(activeDay.id, ex.id)}
                          style={{
                            fontSize: 12.5,
                            color: 'var(--text-secondary)',
                            textDecoration: 'underline',
                            textUnderlineOffset: 3,
                          }}
                        >
                          Add a set
                        </button>
                        <button
                          type="button"
                          onClick={() => removeWorkoutSet(activeDay.id, ex.id)}
                          style={{
                            fontSize: 12.5,
                            color: 'var(--text-secondary)',
                            textDecoration: 'underline',
                            textUnderlineOffset: 3,
                          }}
                        >
                          Remove a set
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div
                style={{
                  padding: '38px 20px',
                  textAlign: 'center',
                  color: 'var(--text-secondary)',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  gap: 12,
                }}
              >
                <div style={{ fontSize: 20, fontWeight: 500, color: '#fff' }}>
                  {activeDay.type === 'cardio'
                    ? `${activeDay.title} — ${activeDay.cardioDistance ?? ''}`
                    : 'Rest & Recovery'}
                </div>
                <p style={{ fontSize: 14, maxWidth: 420 }}>
                  {activeDay.type === 'cardio'
                    ? 'Zone 2 aerobic base session. Want to turn this into a lifting day instead?'
                    : 'Stretch, hydrate, and recharge — or pick a split below if you want to train today.'}
                </p>
                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', justifyContent: 'center' }}>
                  {WORKOUT_SPLIT_PRESETS.slice(0, 4).map((p) => (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => applyWorkoutSplitPreset(activeDay.id, p.id)}
                      className="draft-chip add-time"
                      style={{ padding: '6px 13px', fontSize: 12.5 }}
                    >
                      Train {p.title}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Bottom "This week" Card */}
          <div className="glass-card-deep" style={{ padding: '14px 16px' }}>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                marginBottom: 12,
              }}
            >
              <div style={{ display: 'flex', alignItems: 'baseline', gap: 10 }}>
                <span style={{ fontSize: 15, fontWeight: 600 }}>This week</span>
                <span style={{ fontSize: 13, color: 'var(--text-secondary)' }}>
                  {weekStats.doneWorkouts} of {weekStats.totalWorkouts} done,{' '}
                  {weekStats.displayVolume.toLocaleString()} lb lifted
                </span>
              </div>
              <div style={{ display: 'flex', gap: 6, color: 'var(--text-secondary)' }}>
                <ChevronLeft size={16} />
                <ChevronRight size={16} />
              </div>
            </div>

            <div
              className="workout-week-strip"
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(7, minmax(0, 1fr))',
                gap: 8,
              }}
            >
              {state.workoutWeek.map((day) => {
                const isSelected = day.id === activeDay.id;
                const dDone = day.exercises.reduce(
                  (sum, e) => sum + e.sets.filter((s) => s.done).length,
                  0
                );
                const dTotal =
                  day.exercises.reduce((sum, e) => sum + e.sets.length, 0) ||
                  day.totalPlannedSets;

                return (
                  <button
                    key={day.id}
                    type="button"
                    className="workout-week-card"
                    onClick={() => setActiveWorkoutDay(day.id)}
                    style={{
                      textAlign: 'left',
                      padding: '10px 10px',
                      borderRadius: 13,
                      background: isSelected
                        ? 'rgba(42, 118, 92, 0.32)'
                        : 'rgba(255, 255, 255, 0.04)',
                      border: isSelected
                        ? '1px solid rgba(94, 244, 196, 0.5)'
                        : '1px solid rgba(255, 255, 255, 0.07)',
                      boxShadow: isSelected
                        ? '0 0 18px rgba(76, 240, 185, 0.16)'
                        : 'none',
                      transition: 'all 0.16s ease',
                    }}
                  >
                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 5,
                        fontSize: 11.5,
                        color: isSelected
                          ? 'var(--mint-bright)'
                          : 'var(--text-secondary)',
                        marginBottom: 4,
                      }}
                    >
                      <span>{day.dayShort}</span>
                      {day.completed && (
                        <Check size={12} color="#56f0be" strokeWidth={3} />
                      )}
                    </div>
                    <div
                      style={{
                        fontSize: 13,
                        fontWeight: 600,
                        color: '#ffffff',
                        marginBottom: 3,
                        whiteSpace: 'nowrap',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                      }}
                    >
                      {day.title}
                    </div>
                    <div
                      style={{
                        fontSize: 11,
                        color: isSelected
                          ? 'rgba(170, 255, 224, 0.86)'
                          : 'var(--text-muted)',
                      }}
                    >
                      {day.type === 'strength'
                        ? dDone > 0 && !day.completed
                          ? `${dDone} of ${dTotal} sets`
                          : `${dTotal} sets`
                        : day.type === 'cardio'
                          ? day.cardioDistance ?? 'Cardio'
                          : '—'}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN: Dual Glowing Anatomy Heatmap (Planned + Trained!) + Personal Bests */}
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            gap: 14,
            minHeight: 0,
          }}
        >
          <div
            className="glass-card-deep"
            style={{
              padding: '15px 18px 16px',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 10,
            }}
          >
            <div
              style={{
                width: '100%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                flexWrap: 'wrap',
                gap: 8,
              }}
            >
              <div className="segmented-bar">
                {(
                  [
                    { id: 'today', label: 'Today' },
                    { id: '7d', label: 'Last 7 days' },
                    { id: '30d', label: 'Last 30' },
                  ] as const
                ).map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    className={`segmented-item ${muscleRange === tab.id ? 'active' : ''}`}
                    onClick={() => setMuscleRange(tab.id)}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              {/* Color Legend: Planned vs Trained */}
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: 11.5 }}>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5, color: '#9ee8ff' }}>
                  <span
                    style={{
                      width: 8,
                      height: 8,
                      borderRadius: '50%',
                      background: '#4cc4ff',
                      boxShadow: '0 0 8px #4cc4ff',
                    }}
                  />
                  Up next
                </span>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5, color: 'var(--mint-bright)' }}>
                  <span
                    style={{
                      width: 8,
                      height: 8,
                      borderRadius: '50%',
                      background: '#56f0be',
                      boxShadow: '0 0 8px #56f0be',
                    }}
                  />
                  Trained
                </span>
              </div>
            </div>

            <div className="workout-anatomy-wrap" style={{ padding: '4px 0', width: '100%', display: 'flex', justifyContent: 'center' }}>
              <AnatomyFigure
                muscles={trainedMuscleCounts}
                plannedMuscles={muscleRange === 'today' ? plannedMuscleSets : undefined}
                highlightMuscles={highlightMuscles}
                onMuscleClick={handleOpenPickerForMuscle}
                mode="both"
                height={252}
              />
            </div>

            <div
              style={{
                fontSize: 12.5,
                color: hoveredExercise || hoveredMuscle ? '#c4f1ff' : 'rgba(232, 246, 242, 0.88)',
                textAlign: 'center',
                fontWeight: 500,
                lineHeight: 1.4,
              }}
            >
              {anatomyCaption}
            </div>
          </div>

          {/* Personal Bests / History Card */}
          <div
            className="glass-card-deep"
            style={{
              padding: '14px 18px',
              flex: 1,
              display: 'flex',
              flexDirection: 'column',
              gap: 12,
              overflowY: 'auto',
            }}
          >
            <div>
              <div className="segmented-bar">
                <button
                  type="button"
                  className={`segmented-item ${bottomRightTab === 'pb' ? 'active' : ''}`}
                  onClick={() => setBottomRightTab('pb')}
                >
                  Personal bests
                </button>
                <button
                  type="button"
                  className={`segmented-item ${bottomRightTab === 'history' ? 'active' : ''}`}
                  onClick={() => setBottomRightTab('history')}
                >
                  History
                </button>
              </div>
            </div>

            {bottomRightTab === 'pb' ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 11 }}>
                {state.personalBests.length === 0 ? (
                  <div style={{ fontSize: 13, color: 'var(--text-muted)' }}>
                    Check off a set to record your first personal best.
                  </div>
                ) : (
                  state.personalBests.map((pb) => (
                    <div
                      key={pb.id}
                      style={{
                        display: 'grid',
                        gridTemplateColumns: '1fr auto 52px',
                        alignItems: 'center',
                        gap: 10,
                        fontSize: 13.5,
                      }}
                    >
                      <span style={{ color: 'rgba(255,255,255,0.92)' }}>
                        {pb.exercise}
                      </span>
                      <span
                        style={{
                          fontWeight: 600,
                          fontVariantNumeric: 'tabular-nums',
                          color: '#ffffff',
                        }}
                      >
                        {pb.value}
                      </span>
                      <span
                        style={{
                          textAlign: 'right',
                          fontSize: 12.5,
                          color: 'var(--text-secondary)',
                        }}
                      >
                        {pb.date}
                      </span>
                    </div>
                  ))
                )}
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 11 }}>
                {state.workoutHistory.length === 0 ? (
                  <div style={{ fontSize: 13, color: 'var(--text-muted)' }}>
                    Press Finish after a workout to log your session history.
                  </div>
                ) : (
                  state.workoutHistory.map((h) => (
                    <div
                      key={h.id}
                      style={{
                        display: 'grid',
                        gridTemplateColumns: '1fr auto 52px',
                        alignItems: 'center',
                        gap: 10,
                        fontSize: 13.5,
                      }}
                    >
                      <span style={{ color: 'rgba(255,255,255,0.92)' }}>
                        {h.title}
                      </span>
                      <span
                        style={{
                          fontSize: 12.5,
                          color: 'var(--mint-bright)',
                          fontVariantNumeric: 'tabular-nums',
                        }}
                      >
                        {h.volumeLb > 0
                          ? `${h.volumeLb.toLocaleString()} lb`
                          : `${h.setsDone} session`}
                      </span>
                      <span
                        style={{
                          textAlign: 'right',
                          fontSize: 12.5,
                          color: 'var(--text-secondary)',
                        }}
                      >
                        {h.date}
                      </span>
                    </div>
                  ))
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* ADD EXERCISE MODAL */}
      {pickerOpen && (
        <div
          onClick={() => setPickerOpen(false)}
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 75,
            background: 'rgba(5, 10, 14, 0.74)',
            backdropFilter: 'blur(12px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: 20,
          }}
        >
          <div
            className="glass-card-deep fade-in-view"
            onClick={(e) => e.stopPropagation()}
            style={{
              width: '100%',
              maxWidth: 640,
              maxHeight: '84vh',
              padding: 24,
              display: 'flex',
              flexDirection: 'column',
              gap: 14,
            }}
          >
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
              }}
            >
              <div>
                <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 21, fontWeight: 500 }}>
                  Add exercise to {activeDay.title}
                </h2>
                <p style={{ fontSize: 12.5, color: 'var(--text-secondary)', marginTop: 2 }}>
                  Pick from the library or build your own — target muscles update automatically.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setPickerOpen(false)}
                style={{
                  width: 32,
                  height: 32,
                  borderRadius: '50%',
                  background: 'rgba(255,255,255,0.08)',
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <X size={16} />
              </button>
            </div>

            <div className="segmented-bar" style={{ alignSelf: 'flex-start' }}>
              <button
                type="button"
                className={`segmented-item ${!customMode ? 'active' : ''}`}
                onClick={() => setCustomMode(false)}
              >
                Exercise library
              </button>
              <button
                type="button"
                className={`segmented-item ${customMode ? 'active' : ''}`}
                onClick={() => setCustomMode(true)}
              >
                Custom exercise
              </button>
            </div>

            {!customMode ? (
              <>
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 10,
                    padding: '9px 14px',
                    borderRadius: 12,
                    background: 'rgba(8, 14, 18, 0.62)',
                    border: '1px solid rgba(255,255,255,0.1)',
                  }}
                >
                  <Search size={15} color="rgba(220,238,236,0.5)" />
                  <input
                    type="text"
                    autoFocus
                    placeholder="Search exercises or muscles (e.g. bench, quads, biceps)..."
                    value={pickerSearch}
                    onChange={(e) => setPickerSearch(e.target.value)}
                    style={{
                      flex: 1,
                      background: 'transparent',
                      border: 'none',
                      outline: 'none',
                      fontSize: 14,
                    }}
                  />
                </div>

                <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                  {CATEGORIES.map((cat) => (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setPickerCategory(cat)}
                      style={{
                        padding: '5px 12px',
                        borderRadius: 999,
                        fontSize: 12,
                        fontWeight: 500,
                        background:
                          pickerCategory === cat
                            ? 'rgba(86, 240, 190, 0.22)'
                            : 'rgba(255,255,255,0.06)',
                        border:
                          pickerCategory === cat
                            ? '1px solid rgba(94, 244, 196, 0.45)'
                            : '1px solid rgba(255,255,255,0.08)',
                        color: pickerCategory === cat ? '#ffffff' : 'var(--text-secondary)',
                      }}
                    >
                      {cat}
                    </button>
                  ))}
                </div>

                <div
                  style={{
                    flex: 1,
                    overflowY: 'auto',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 8,
                    paddingRight: 4,
                  }}
                >
                  {filteredLibrary.map((tpl) => (
                    <div
                      key={tpl.id}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        gap: 12,
                        padding: '11px 14px',
                        borderRadius: 13,
                        background: 'rgba(255,255,255,0.04)',
                        border: '1px solid rgba(255,255,255,0.08)',
                      }}
                    >
                      <div>
                        <div style={{ fontSize: 14.5, fontWeight: 500 }}>
                          {tpl.name}
                        </div>
                        <div
                          style={{
                            display: 'flex',
                            gap: 5,
                            flexWrap: 'wrap',
                            marginTop: 4,
                          }}
                        >
                          {tpl.primaryMuscles.map((m) => (
                            <span
                              key={m}
                              style={{
                                fontSize: 10.5,
                                padding: '1px 7px',
                                borderRadius: 999,
                                background: 'rgba(66, 196, 255, 0.16)',
                                color: '#a8ebff',
                              }}
                            >
                              {MUSCLE_DISPLAY_NAMES[m]}
                            </span>
                          ))}
                          {tpl.secondaryMuscles.map((m) => (
                            <span
                              key={m}
                              style={{
                                fontSize: 10.5,
                                padding: '1px 7px',
                                borderRadius: 999,
                                background: 'rgba(255,255,255,0.07)',
                                color: 'var(--text-secondary)',
                              }}
                            >
                              {MUSCLE_DISPLAY_NAMES[m]}
                            </span>
                          ))}
                        </div>
                      </div>

                      <button
                        type="button"
                        className="pill-mint-btn"
                        style={{ padding: '6px 14px', fontSize: 12.5 }}
                        onClick={() => {
                          const id = addExerciseToWorkoutDay(activeDay.id, {
                            kind: 'template',
                            templateId: tpl.id,
                          });
                          if (id) setExpandedExId(id);
                          setPickerOpen(false);
                        }}
                      >
                        + Add
                      </button>
                    </div>
                  ))}
                </div>
              </>
            ) : (
              <form
                onSubmit={handleAddCustomExercise}
                style={{ display: 'flex', flexDirection: 'column', gap: 14 }}
              >
                <label style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                  <span style={{ fontSize: 12.5, color: 'var(--text-secondary)' }}>
                    Exercise name
                  </span>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Dumbbell pullover"
                    value={customName}
                    onChange={(e) => setCustomName(e.target.value)}
                    style={{
                      padding: '10px 14px',
                      borderRadius: 12,
                      background: 'rgba(8, 14, 18, 0.62)',
                      border: '1px solid rgba(255,255,255,0.1)',
                      fontSize: 14,
                      outline: 'none',
                    }}
                  />
                </label>

                <div>
                  <div style={{ fontSize: 12.5, color: 'var(--text-secondary)', marginBottom: 8 }}>
                    Target muscles (lights up on body map)
                  </div>
                  <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                    {ALL_MUSCLES.map((m) => {
                      const active = customMuscles.includes(m);
                      return (
                        <button
                          key={m}
                          type="button"
                          onClick={() =>
                            setCustomMuscles((prev) =>
                              prev.includes(m)
                                ? prev.filter((x) => x !== m)
                                : [...prev, m]
                            )
                          }
                          style={{
                            padding: '5px 11px',
                            borderRadius: 999,
                            fontSize: 12,
                            background: active
                              ? 'rgba(66, 196, 255, 0.24)'
                              : 'rgba(255,255,255,0.06)',
                            border: active
                              ? '1px solid rgba(102, 212, 255, 0.55)'
                              : '1px solid rgba(255,255,255,0.09)',
                            color: '#ffffff',
                          }}
                        >
                          {MUSCLE_DISPLAY_NAMES[m]}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 10 }}>
                  <label style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
                    <span style={{ fontSize: 12, color: 'var(--text-secondary)' }}>Sets</span>
                    <input
                      type="number"
                      min={1}
                      max={10}
                      value={customSets}
                      onChange={(e) => setCustomSets(e.target.value)}
                      style={{
                        padding: '9px 12px',
                        borderRadius: 10,
                        background: 'rgba(8, 14, 18, 0.6)',
                        border: '1px solid rgba(255,255,255,0.1)',
                        outline: 'none',
                      }}
                    />
                  </label>
                  <label style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
                    <span style={{ fontSize: 12, color: 'var(--text-secondary)' }}>Weight (lb)</span>
                    <input
                      type="number"
                      min={0}
                      value={customWeight}
                      onChange={(e) => setCustomWeight(e.target.value)}
                      style={{
                        padding: '9px 12px',
                        borderRadius: 10,
                        background: 'rgba(8, 14, 18, 0.6)',
                        border: '1px solid rgba(255,255,255,0.1)',
                        outline: 'none',
                      }}
                    />
                  </label>
                  <label style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
                    <span style={{ fontSize: 12, color: 'var(--text-secondary)' }}>Reps</span>
                    <input
                      type="number"
                      min={1}
                      value={customReps}
                      onChange={(e) => setCustomReps(e.target.value)}
                      style={{
                        padding: '9px 12px',
                        borderRadius: 10,
                        background: 'rgba(8, 14, 18, 0.6)',
                        border: '1px solid rgba(255,255,255,0.1)',
                        outline: 'none',
                      }}
                    />
                  </label>
                </div>

                <button
                  type="submit"
                  className="pill-mint-btn"
                  style={{
                    alignSelf: 'flex-end',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 6,
                  }}
                >
                  <Sparkles size={14} />
                  <span>Add custom exercise</span>
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
