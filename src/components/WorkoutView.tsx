import React, { useMemo, useState } from 'react';
import { Check, ChevronLeft, ChevronRight, MoreHorizontal, Minus, Plus } from 'lucide-react';
import { usePlanner } from '../store/usePlannerStore';
import { parseWorkoutQuickLog } from '../utils/parser';
import { AnatomyFigure } from './AnatomyFigure';
import { MuscleGroup } from '../types';

const MUSCLE_LABELS: Record<MuscleGroup, string> = {
  chest: 'Chest',
  shoulders: 'shoulders',
  triceps: 'triceps',
  biceps: 'biceps',
  forearms: 'forearms',
  abs: 'abs',
  quads: 'quads',
  hamstrings: 'hamstrings',
  glutes: 'glutes',
  calves: 'calves',
  lats: 'lats',
  upperBack: 'upper back',
  traps: 'traps',
};

export const WorkoutView: React.FC = () => {
  const {
    state,
    setActiveWorkoutDay,
    toggleWorkoutSet,
    updateWorkoutSet,
    addWorkoutSet,
    removeWorkoutSet,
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
  const [quickInput, setQuickInput] = useState('');
  const [muscleRange, setMuscleRange] = useState<'today' | '7d' | '30d'>('today');
  const [bottomRightTab, setBottomRightTab] = useState<'pb' | 'history'>('pb');
  const [justFinished, setJustFinished] = useState(false);

  // Keep expanded exercise valid when switching days
  const resolvedExpandedId = activeDay.exercises.some((e) => e.id === expandedExId)
    ? expandedExId
    : activeDay.exercises[0]?.id ?? '';

  const totalSets = activeDay.exercises.reduce((sum, e) => sum + e.sets.length, 0);
  const doneSets = activeDay.exercises.reduce(
    (sum, e) => sum + e.sets.filter((s) => s.done).length,
    0
  );

  // Weekly aggregate stats ("2 of 5 done, 27,290 lb lifted")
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
    // Honest exact volume lifted from actually completed sets
    const displayVolume = totalVolume;
    return {
      doneWorkouts,
      totalWorkouts: workoutDays.length,
      displayVolume,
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

  const muscleCounts = useMemo(
    () => getMuscleSetCounts(muscleRange),
    [getMuscleSetCounts, muscleRange]
  );

  const muscleSummaryText = useMemo(() => {
    const entries = (Object.entries(muscleCounts) as [MuscleGroup, number][])
      .filter(([, count]) => count > 0)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 4);
    if (entries.length === 0) return 'Check off a set to illuminate worked muscles';
    return entries
      .map(([muscle, count], idx) => {
        const label =
          idx === 0
            ? MUSCLE_LABELS[muscle].charAt(0).toUpperCase() +
              MUSCLE_LABELS[muscle].slice(1)
            : MUSCLE_LABELS[muscle];
        if (idx === 0) {
          return `${label} ${count} ${count === 1 ? 'set' : 'sets'}`;
        }
        return `${label} ${count}`;
      })
      .join(', ');
  }, [muscleCounts]);

  const restDisplay = `${Math.floor(restTimer.secondsLeft / 60)}:${String(restTimer.secondsLeft % 60).padStart(2, '0')}`;

  return (
    <div
      className="fade-in-view"
      style={{
        display: 'flex',
        flexDirection: 'column',
        gap: 16,
        height: '100%',
        minHeight: 620,
      }}
    >
      {/* Top Header Row */}
      <div className="view-header-row" style={{ marginBottom: 4 }}>
        <div style={{ display: 'flex', alignItems: 'baseline', flexWrap: 'wrap' }}>
          <h1 className="view-h1">{activeDay.title}</h1>
          <span className="view-sub">
            {activeDay.type === 'strength'
              ? `${doneSets} of ${totalSets} sets done`
              : activeDay.type === 'cardio'
                ? `${activeDay.cardioDistance ?? ''} ${activeDay.cardioDuration ? `· ${activeDay.cardioDuration}` : ''}`
                : 'Active recovery day'}
          </span>
        </div>

        {/* Rest Timer Pill + Finish Button (Frames 00:08-00:09) */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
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

      {/* 2-Column Main Studio Grid */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'minmax(0, 1.52fr) minmax(320px, 1fr)',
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
          {/* Exercises & Quick Log Glass Panel */}
          <div
            className="glass-card-deep"
            style={{
              padding: 16,
              display: 'flex',
              flexDirection: 'column',
              gap: 12,
              flex: 1,
              overflowY: 'auto',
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
                    placeholder="Quick log, e.g. bench 190 x 5"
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
                {activeDay.exercises.map((ex) => {
                  const isExpanded = ex.id === resolvedExpandedId;
                  const firstUndoneIdx = ex.sets.findIndex((s) => !s.done);
                  const lastSet = ex.sets[0];

                  if (!isExpanded) {
                    return (
                      <div
                        key={ex.id}
                        onClick={() => setExpandedExId(ex.id)}
                        style={{
                          display: 'grid',
                          gridTemplateColumns: '1fr auto auto auto',
                          alignItems: 'center',
                          gap: 14,
                          padding: '13px 16px',
                          borderRadius: 14,
                          background: 'rgba(255, 255, 255, 0.04)',
                          border: '1px solid rgba(255, 255, 255, 0.08)',
                          cursor: 'pointer',
                          transition: 'all 0.16s ease',
                        }}
                      >
                        <span style={{ fontSize: 15, fontWeight: 500 }}>
                          {ex.name}
                        </span>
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
                            : 'Not logged yet'}
                        </span>
                        <MoreHorizontal
                          size={15}
                          color="rgba(255,255,255,0.45)"
                        />
                      </div>
                    );
                  }

                  return (
                    <div
                      key={ex.id}
                      style={{
                        borderRadius: 16,
                        background: 'rgba(255, 255, 255, 0.05)',
                        border: '1px solid rgba(255, 255, 255, 0.11)',
                        padding: '14px 16px 12px',
                      }}
                    >
                      <div
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          marginBottom: 10,
                        }}
                      >
                        <span style={{ fontSize: 16, fontWeight: 600 }}>
                          {ex.name}
                        </span>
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
                            {ex.bestWeight > 0
                              ? `Best ${ex.bestWeight} lb × ${ex.bestReps}, ${ex.bestDate}`
                              : 'No personal best yet'}
                          </span>
                          <MoreHorizontal size={15} />
                        </div>
                      </div>

                      {/* Column headers */}
                      <div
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
                        <span>Last time</span>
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

                              {/* Complete Set Circle */}
                              <div
                                style={{
                                  display: 'flex',
                                  justifyContent: 'flex-end',
                                }}
                              >
                                <button
                                  type="button"
                                  className={`mint-check ${s.done ? 'checked' : ''}`}
                                  style={{ width: 22, height: 22 }}
                                  onClick={() =>
                                    toggleWorkoutSet(activeDay.id, ex.id, s.id)
                                  }
                                  aria-label={`Mark set ${idx + 1} ${s.done ? 'incomplete' : 'complete'}`}
                                >
                                  {s.done && (
                                    <Check size={13} strokeWidth={3} />
                                  )}
                                </button>
                              </div>
                            </div>
                          );
                        })}
                      </div>

                      {/* Add / Remove a set */}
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
                  padding: '44px 20px',
                  textAlign: 'center',
                  color: 'var(--text-secondary)',
                }}
              >
                <div
                  style={{
                    fontSize: 20,
                    fontWeight: 500,
                    color: '#fff',
                    marginBottom: 8,
                  }}
                >
                  {activeDay.type === 'cardio'
                    ? `${activeDay.title} — ${activeDay.cardioDistance ?? ''}`
                    : 'Rest & Recovery'}
                </div>
                <p style={{ fontSize: 14 }}>
                  {activeDay.type === 'cardio'
                    ? 'Zone 2 aerobic base session. Stay conversational and steady.'
                    : 'Stretch, hydrate, and recharge for your next heavy session.'}
                </p>
              </div>
            )}
          </div>

          {/* Bottom "This week" Card (Frame 00:10) */}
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

        {/* RIGHT COLUMN: Dual Glowing Anatomy Heatmap + Personal Bests / History */}
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            gap: 14,
            minHeight: 0,
          }}
        >
          {/* Anatomy Heatmap Card (Frames 00:08 - 00:09) */}
          <div
            className="glass-card-deep"
            style={{
              padding: '16px 18px 18px',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 14,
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

            <div style={{ padding: '6px 0' }}>
              <AnatomyFigure
                muscles={muscleCounts}
                mode="both"
                height={264}
              />
            </div>

            <div
              style={{
                fontSize: 13,
                color: 'rgba(232, 246, 242, 0.88)',
                textAlign: 'center',
                fontWeight: 450,
              }}
            >
              {muscleSummaryText}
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
    </div>
  );
};
