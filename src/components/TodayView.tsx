import React, { useMemo, useState, useRef } from 'react';
import { Check, Mic, Play, Pause, RotateCcw, Pencil } from 'lucide-react';
import { usePlanner } from '../store/usePlannerStore';
import {
  addDaysISO,
  formatMinutesTo12h,
  parseDaySentence,
  parseISODate,
} from '../utils/parser';
import { ParsedTaskDraft, MuscleGroup } from '../types';
import { AnatomyFigure } from './AnatomyFigure';
import { WaterGlass } from './WaterGlass';
import { MUSCLE_DISPLAY_NAMES } from '../data/workoutLibrary';

const WEEKDAYS_LONG = [
  'Sunday',
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
];
const WEEKDAYS_SHORT = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const MONTHS_LONG = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];
const MONTHS_SHORT = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
];

export const TodayView: React.FC = () => {
  const {
    state,
    todayISO,
    selectedDateISO,
    setSelectedDateISO,
    nowMinutes,
    addParsedTasks,
    toggleTask,
    undoLastAddedTasks,
    lastAddedCount,
    addWater,
    resetWater,
    toggleHabitForDate,
    setActiveTab,
    focusTimer,
    setFocusPreset,
    toggleFocusRunning,
    updateSettings,
    setGuideOpen,
  } = usePlanner();

  const [sentence, setSentence] = useState('');
  const [draftOverrides, setDraftOverrides] = useState<
    Record<string, Partial<ParsedTaskDraft>>
  >({});
  const [editingTimeDraftId, setEditingTimeDraftId] = useState<string | null>(null);
  const [listening, setListening] = useState(false);
  const [showAllTasks, setShowAllTasks] = useState(false);
  const [editingWaterGoal, setEditingWaterGoal] = useState(false);
  const [waterGoalInput, setWaterGoalInput] = useState(String(state.settings.waterGoalOz));
  const inputRef = useRef<HTMLInputElement | null>(null);

  // Greeting & formatted date
  const headerDateObj = parseISODate(todayISO);
  const formattedDate = `${WEEKDAYS_LONG[headerDateObj.getDay()]}, ${MONTHS_LONG[headerDateObj.getMonth()]} ${headerDateObj.getDate()}`;
  const greetingPrefix =
    nowMinutes < 12 * 60
      ? 'Good morning'
      : nowMinutes < 17 * 60
        ? 'Good afternoon'
        : 'Good evening';

  // Live parsed drafts from one-sentence bar
  const parsedDrafts = useMemo(() => {
    const base = parseDaySentence(sentence, todayISO, nowMinutes);
    return base.map((d) => ({
      ...d,
      ...(draftOverrides[d.id] || {}),
    }));
  }, [sentence, todayISO, nowMinutes, draftOverrides]);

  const handleToggleDraftAmPm = (draft: ParsedTaskDraft) => {
    if (draft.timeMinutes === undefined) {
      setEditingTimeDraftId(draft.id);
      return;
    }
    const flipped = (draft.timeMinutes + 12 * 60) % 1440;
    setDraftOverrides((prev) => ({
      ...prev,
      [draft.id]: {
        ...(prev[draft.id] || {}),
        timeMinutes: flipped,
        time: formatMinutesTo12h(flipped),
        timeInferred: false,
      },
    }));
  };

  const handleToggleDraftDay = (draft: ParsedTaskDraft) => {
    const nextDay = draft.dayLabel === 'Today' ? 'Tomorrow' : 'Today';
    const nextDate = nextDay === 'Today' ? todayISO : addDaysISO(todayISO, 1);
    setDraftOverrides((prev) => ({
      ...prev,
      [draft.id]: {
        ...(prev[draft.id] || {}),
        dayLabel: nextDay,
        date: nextDate,
      },
    }));
  };

  const handleSetDraftTime = (draftId: string, time24: string) => {
    if (!time24) {
      setEditingTimeDraftId(null);
      return;
    }
    const [h, m] = time24.split(':').map(Number);
    const mins = h * 60 + m;
    setDraftOverrides((prev) => ({
      ...prev,
      [draftId]: {
        ...(prev[draftId] || {}),
        timeMinutes: mins,
        time: formatMinutesTo12h(mins),
        timeInferred: false,
      },
    }));
    setEditingTimeDraftId(null);
  };

  const handleSubmitSentence = (e: React.FormEvent) => {
    e.preventDefault();
    if (parsedDrafts.length === 0) return;
    addParsedTasks(parsedDrafts);
    setSentence('');
    setDraftOverrides({});
    setEditingTimeDraftId(null);
  };

  const handleVoiceInput = () => {
    interface BrowserSpeechRec {
      lang: string;
      interimResults: boolean;
      onresult: ((ev: { results: ArrayLike<{ 0: { transcript: string } }> }) => void) | null;
      onerror: (() => void) | null;
      onend: (() => void) | null;
      start: () => void;
    }
    const win = window as unknown as {
      SpeechRecognition?: new () => BrowserSpeechRec;
      webkitSpeechRecognition?: new () => BrowserSpeechRec;
    };
    const SpeechRec = win.SpeechRecognition || win.webkitSpeechRecognition;

    if (!SpeechRec) {
      setSentence('gym at 8, call Sam at 9, plan the launch');
      inputRef.current?.focus();
      return;
    }

    const rec = new SpeechRec();
    rec.lang = 'en-US';
    rec.interimResults = true;
    setListening(true);
    rec.onresult = (ev) => {
      const transcript = Array.from(ev.results)
        .map((r) => r[0].transcript)
        .join('');
      setSentence(transcript);
    };
    rec.onerror = () => setListening(false);
    rec.onend = () => setListening(false);
    rec.start();
  };

  // Tasks for selectedDateISO (defaults to Today)
  const dayTasks = useMemo(() => {
    return state.tasks
      .filter((t) => t.date === selectedDateISO)
      .sort((a, b) => (a.timeMinutes ?? 9999) - (b.timeMinutes ?? 9999));
  }, [state.tasks, selectedDateISO]);

  const doneCount = dayTasks.filter((t) => t.done).length;
  const visibleTasks = showAllTasks ? dayTasks : dayTasks.slice(0, 4);
  const hiddenCount = Math.max(0, dayTasks.length - visibleTasks.length);

  // Position of the "Now" line inside visibleTasks (only on Today)
  const isViewingToday = selectedDateISO === todayISO;
  const nowInsertIdx = useMemo(() => {
    if (!isViewingToday) return -1;
    const idx = visibleTasks.findIndex(
      (t) => t.timeMinutes !== undefined && t.timeMinutes >= nowMinutes
    );
    return idx === -1 ? visibleTasks.length : idx;
  }, [visibleTasks, isViewingToday, nowMinutes]);

  // Active Workout summary for Today card (uses activeWorkoutDayId so split changes sync immediately!)
  const activeWorkout =
    state.workoutWeek.find((w) => w.id === state.activeWorkoutDayId) ??
    state.workoutWeek.find((w) => w.date === todayISO) ??
    state.workoutWeek[2];
  const workoutSetsTotal =
    activeWorkout.exercises.reduce((sum, e) => sum + e.sets.length, 0) ||
    activeWorkout.totalPlannedSets;
  const workoutSetsDone = activeWorkout.exercises.reduce(
    (sum, e) => sum + e.sets.filter((s) => s.done).length,
    0
  );

  // Separate trained (mint) vs planned (cyan-blue) muscles on Today's Workout card!
  const { trainedTodayMuscles, plannedTodayMuscles, targetMuscleSummary } = useMemo(() => {
    const trained: Partial<Record<MuscleGroup, number>> = {};
    const planned: Partial<Record<MuscleGroup, number>> = {};
    const orderedTargets: MuscleGroup[] = [];

    activeWorkout.exercises.forEach((ex) => {
      const done = ex.sets.filter((s) => s.done).length;
      ex.primaryMuscles.forEach((m) => {
        planned[m] = (planned[m] ?? 0) + ex.sets.length;
        if (done > 0) trained[m] = (trained[m] ?? 0) + done;
        if (!orderedTargets.includes(m)) orderedTargets.push(m);
      });
      ex.secondaryMuscles.forEach((m) => {
        planned[m] = (planned[m] ?? 0) + Math.max(1, Math.ceil(ex.sets.length * 0.5));
        if (done > 0) trained[m] = (trained[m] ?? 0) + done;
      });
    });

    const summary = orderedTargets
      .slice(0, 3)
      .map((m) => MUSCLE_DISPLAY_NAMES[m])
      .join(' · ');

    return {
      trainedTodayMuscles: trained,
      plannedTodayMuscles: planned,
      targetMuscleSummary: summary,
    };
  }, [activeWorkout]);

  // Water for today
  const waterOz = state.waterByDate[todayISO] ?? 0;
  const waterGoal = state.settings.waterGoalOz;

  // Habits for today
  const habitsDoneToday = state.habits.filter((h) =>
    h.completedDates.includes(todayISO)
  ).length;

  // Focus circular progress
  const totalFocusSec = focusTimer.durationMinutes * 60;
  const focusProgress = totalFocusSec > 0 ? focusTimer.secondsLeft / totalFocusSec : 1;
  const ringRadius = 40;
  const ringCircumference = 2 * Math.PI * ringRadius;
  const ringOffset = ringCircumference * (1 - focusProgress);
  const focusDisplay = focusTimer.running
    ? `${Math.floor(focusTimer.secondsLeft / 60)}:${String(focusTimer.secondsLeft % 60).padStart(2, '0')}`
    : String(focusTimer.durationMinutes);

  // 14-day horizontal strip starting from todayISO
  const stripDays = useMemo(() => {
    return Array.from({ length: 14 }, (_, i) => {
      const iso = addDaysISO(todayISO, i);
      const dt = parseISODate(iso);
      const tasksForDay = state.tasks.filter((t) => t.date === iso);
      const isFirstOfMonth = dt.getDate() === 1;
      const topLabel =
        i === 0
          ? 'Today'
          : isFirstOfMonth
            ? `${WEEKDAYS_SHORT[dt.getDay()]}, ${MONTHS_SHORT[dt.getMonth()]}`
            : WEEKDAYS_SHORT[dt.getDay()];
      return {
        iso,
        topLabel,
        dayNum: dt.getDate(),
        tasks: tasksForDay,
      };
    });
  }, [todayISO, state.tasks]);

  const selectedDayTitle = useMemo(() => {
    if (selectedDateISO === todayISO) return 'Today';
    const dt = parseISODate(selectedDateISO);
    return `${WEEKDAYS_SHORT[dt.getDay()]} ${dt.getDate()}`;
  }, [selectedDateISO, todayISO]);

  return (
    <div className="today-view fade-in-view">
      {/* Top Greeting & Smart One-Sentence Input */}
      <section className="today-header-zone">
        <div className="today-date-label">{formattedDate}</div>
        <h1 className="today-greeting">
          {greetingPrefix}, {state.settings.name}
        </h1>

        <div className="sentence-bar-wrap">
          <form className="sentence-bar" onSubmit={handleSubmitSentence}>
            <input
              ref={inputRef}
              type="text"
              className="sentence-input"
              placeholder="Type your day in one sentence"
              value={sentence}
              onChange={(e) => setSentence(e.target.value)}
              aria-label="Type your day in one sentence"
            />
            <button
              type="button"
              className={`mic-btn ${listening ? 'listening' : ''}`}
              onClick={handleVoiceInput}
              title="Dictate or insert example sentence"
            >
              <Mic size={16} />
            </button>
            <button type="submit" className="pill-white-btn">
              Add
            </button>
          </form>

          {/* Live Smart Parsing Preview Chips (Frames 00:02 - 00:03) */}
          {parsedDrafts.length > 0 && (
            <div className="parsed-drafts-panel">
              {parsedDrafts.map((draft, idx) => (
                <div key={draft.id} className="parsed-draft-row">
                  <span className="draft-title-text">{draft.title}</span>
                  <button
                    type="button"
                    className="draft-chip"
                    onClick={() => handleToggleDraftDay(draft)}
                    title="Click to toggle Today / Tomorrow"
                  >
                    {draft.dayLabel}
                  </button>

                  {editingTimeDraftId === draft.id ? (
                    <input
                      type="time"
                      autoFocus
                      defaultValue="19:00"
                      onBlur={(e) => handleSetDraftTime(draft.id, e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          handleSetDraftTime(draft.id, e.currentTarget.value);
                        }
                      }}
                      className="draft-chip"
                      style={{ padding: '2px 8px', width: 105 }}
                    />
                  ) : draft.time ? (
                    <button
                      type="button"
                      className="draft-chip"
                      onClick={() => handleToggleDraftAmPm(draft)}
                      title="Click to flip AM/PM"
                    >
                      {draft.time}
                      {draft.timeInferred
                        ? idx === 0
                          ? '? tap to change'
                          : '?'
                        : ''}
                    </button>
                  ) : (
                    <button
                      type="button"
                      className="draft-chip add-time"
                      onClick={() => setEditingTimeDraftId(draft.id)}
                    >
                      Add time
                    </button>
                  )}
                </div>
              ))}
            </div>
          )}

          {/* Undo Toast (Frame 00:04: "Added 3 things. Undo") */}
          {parsedDrafts.length === 0 && lastAddedCount > 0 && (
            <div className="undo-toast">
              <span>
                Added {lastAddedCount} {lastAddedCount === 1 ? 'thing' : 'things'}.
              </span>
              <button
                type="button"
                className="undo-link"
                onClick={undoLastAddedTasks}
              >
                Undo
              </button>
            </div>
          )}

          {/* Friendly starter prompt when Today is blank */}
          {parsedDrafts.length === 0 && lastAddedCount === 0 && dayTasks.length === 0 && (
            <div
              style={{
                marginTop: 10,
                paddingLeft: 6,
                display: 'flex',
                alignItems: 'center',
                flexWrap: 'wrap',
                gap: 8,
                fontSize: 12.5,
                color: 'rgba(226, 244, 240, 0.78)',
              }}
            >
              <span>Try:</span>
              <button
                type="button"
                className="draft-chip"
                onClick={() => {
                  setSentence('gym at 8, call Sam at 9, plan the launch');
                  inputRef.current?.focus();
                }}
              >
                “gym at 8, call Sam at 9, plan the launch”
              </button>
              <button
                type="button"
                className="draft-chip add-time"
                onClick={() => setGuideOpen(true)}
              >
                How it works
              </button>
            </div>
          )}
        </div>
      </section>

      {/* Bottom 5 Glass Widgets + 14-Day Calendar Strip */}
      <section className="today-bottom-stack">
        <div className="widgets-grid">
          {/* 1. TODAY TASKS CARD */}
          <div className="glass-card widget-card">
            <div className="widget-header">
              <span className="widget-title">{selectedDayTitle}</span>
              <span className="widget-meta">
                {doneCount} of {dayTasks.length} done
              </span>
            </div>

            <div className="today-task-list">
              {visibleTasks.length === 0 ? (
                <div
                  style={{
                    color: 'var(--text-muted)',
                    fontSize: 13,
                    paddingTop: 12,
                  }}
                >
                  Clear sky. Type above to plan this day.
                </div>
              ) : (
                visibleTasks.map((task, idx) => (
                  <React.Fragment key={task.id}>
                    {idx === nowInsertIdx && (
                      <div className="now-divider">
                        <span className="now-label">Now</span>
                        <div className="now-line" />
                        <span className="now-time">
                          {formatMinutesTo12h(nowMinutes)}
                        </span>
                      </div>
                    )}
                    <div
                      className="today-task-row"
                      onClick={() => toggleTask(task.id)}
                    >
                      <span
                        className={`mint-check ${task.done ? 'checked' : ''}`}
                      >
                        {task.done && <Check size={12} strokeWidth={3} />}
                      </span>
                      <span
                        className={`today-task-title ${task.done ? 'done' : ''}`}
                      >
                        {task.title}
                      </span>
                      {task.time && (
                        <span className="today-task-time">{task.time}</span>
                      )}
                    </div>
                  </React.Fragment>
                ))
              )}

              {isViewingToday &&
                visibleTasks.length > 0 &&
                nowInsertIdx === visibleTasks.length && (
                  <div className="now-divider">
                    <span className="now-label">Now</span>
                    <div className="now-line" />
                    <span className="now-time">
                      {formatMinutesTo12h(nowMinutes)}
                    </span>
                  </div>
                )}
            </div>

            {dayTasks.length > 4 && (
              <button
                type="button"
                onClick={() => setShowAllTasks((v) => !v)}
                style={{
                  alignSelf: 'flex-start',
                  marginTop: 8,
                  fontSize: 12,
                  color: 'var(--text-secondary)',
                  textDecoration: 'underline',
                  textUnderlineOffset: 3,
                }}
              >
                {showAllTasks ? 'Show less' : `${hiddenCount} more`}
              </button>
            )}
          </div>

          {/* 2. WORKOUT CARD (With rising anatomical muscle figure showing planned vs trained!) */}
          <div className="glass-card widget-card workout-widget-card">
            <div className="workout-widget-figure">
              <AnatomyFigure
                muscles={trainedTodayMuscles}
                plannedMuscles={plannedTodayMuscles}
                mode="front"
                height={224}
              />
            </div>

            <div className="workout-widget-info">
              <span
                style={{
                  fontSize: 12,
                  fontWeight: 500,
                  color: workoutSetsDone > 0 ? 'var(--mint-bright)' : '#9ee8ff',
                }}
              >
                {workoutSetsDone > 0 ? 'In progress' : 'Training today'}
              </span>
              <div
                style={{
                  fontSize: 21,
                  fontWeight: 600,
                  letterSpacing: '-0.02em',
                  lineHeight: 1.15,
                  color: '#fff',
                }}
              >
                {activeWorkout.title}
              </div>
              {targetMuscleSummary && (
                <div
                  style={{
                    fontSize: 11.5,
                    color: 'rgba(182, 236, 255, 0.88)',
                    lineHeight: 1.3,
                  }}
                >
                  {targetMuscleSummary}
                </div>
              )}
              <div
                style={{
                  fontSize: 12,
                  color: 'var(--text-secondary)',
                  marginBottom: 12,
                }}
              >
                {workoutSetsDone > 0
                  ? `${workoutSetsDone} of ${workoutSetsTotal} sets done`
                  : `${workoutSetsTotal} sets planned`}
              </div>

              <button
                type="button"
                className="pill-mint-btn"
                onClick={() => setActiveTab('workout')}
                style={{ padding: '8px 24px', fontSize: 13 }}
              >
                {workoutSetsDone >= workoutSetsTotal && workoutSetsTotal > 0
                  ? 'Done ✓'
                  : workoutSetsDone > 0
                    ? 'Continue'
                    : 'Start'}
              </button>
            </div>
          </div>

          {/* 3. WATER CARD (With rising 3D frosted glass!) */}
          <div className="glass-card widget-card water-widget-card">
            <div className="water-widget-glass-wrap">
              <WaterGlass currentOz={waterOz} goalOz={waterGoal} height={198} />
            </div>

            <div
              style={{
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                height: '100%',
              }}
            >
              <div>
                <div
                  style={{
                    fontSize: 12,
                    fontWeight: 500,
                    color: 'var(--text-secondary)',
                  }}
                >
                  Water
                </div>
                <div
                  style={{
                    fontSize: 29,
                    fontWeight: 600,
                    lineHeight: 1.1,
                    letterSpacing: '-0.03em',
                    marginTop: 2,
                    fontVariantNumeric: 'tabular-nums',
                  }}
                >
                  {waterOz}
                </div>
                {editingWaterGoal ? (
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      const v = parseInt(waterGoalInput, 10);
                      if (v >= 16 && v <= 256) {
                        updateSettings({ waterGoalOz: v });
                      }
                      setEditingWaterGoal(false);
                    }}
                    style={{ marginTop: 3 }}
                  >
                    <input
                      type="number"
                      autoFocus
                      value={waterGoalInput}
                      onChange={(e) => setWaterGoalInput(e.target.value)}
                      onBlur={() => setEditingWaterGoal(false)}
                      style={{
                        width: 64,
                        fontSize: 12,
                        background: 'rgba(255,255,255,0.1)',
                        border: '1px solid var(--mint-border)',
                        borderRadius: 6,
                        padding: '2px 6px',
                        outline: 'none',
                      }}
                    />
                  </form>
                ) : (
                  <div
                    style={{
                      fontSize: 12,
                      color: 'var(--text-secondary)',
                      marginTop: 1,
                    }}
                  >
                    of {waterGoal} oz
                  </div>
                )}
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                <div style={{ display: 'flex', gap: 6 }}>
                  <button
                    type="button"
                    className="water-quick-btn"
                    onClick={() => addWater(4)}
                  >
                    +4
                  </button>
                  <button
                    type="button"
                    className="water-quick-btn"
                    onClick={() => addWater(8)}
                  >
                    +8
                  </button>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <button
                    type="button"
                    className="water-quick-btn"
                    onClick={() => addWater(24)}
                  >
                    +24
                  </button>
                  <button
                    type="button"
                    onClick={() => resetWater()}
                    title="Reset water"
                    style={{
                      color: 'var(--text-muted)',
                      padding: 4,
                      display: 'inline-flex',
                    }}
                  >
                    <RotateCcw size={12} />
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setWaterGoalInput(String(waterGoal));
                      setEditingWaterGoal(true);
                    }}
                    title="Edit daily water goal"
                    style={{
                      color: 'var(--text-muted)',
                      padding: 4,
                      display: 'inline-flex',
                    }}
                  >
                    <Pencil size={12} />
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* 4. HABITS CARD */}
          <div className="glass-card widget-card">
            <div className="widget-header">
              <button
                type="button"
                className="widget-title"
                onClick={() => setActiveTab('habits')}
              >
                Habits
              </button>
              <span className="widget-meta">
                {habitsDoneToday} of {state.habits.length}
              </span>
            </div>

            <div className="today-task-list">
              {state.habits.length === 0 ? (
                <div
                  style={{
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'flex-start',
                    gap: 10,
                    paddingTop: 8,
                  }}
                >
                  <span style={{ fontSize: 13, color: 'var(--text-muted)' }}>
                    No habits tracked yet.
                  </span>
                  <button
                    type="button"
                    className="draft-chip add-time"
                    onClick={() => setActiveTab('habits')}
                  >
                    + Add your first habit
                  </button>
                </div>
              ) : (
                state.habits.slice(0, 4).map((habit) => {
                  const done = habit.completedDates.includes(todayISO);
                  return (
                    <div
                      key={habit.id}
                      className="today-task-row"
                      onClick={() => toggleHabitForDate(habit.id, todayISO)}
                    >
                      <span className={`mint-check ${done ? 'checked' : ''}`}>
                        {done && <Check size={12} strokeWidth={3} />}
                      </span>
                      <span
                        className={`today-task-title ${done ? 'done' : ''}`}
                      >
                        {habit.name}
                      </span>
                      <span
                        style={{
                          fontSize: 12,
                          fontWeight: 500,
                          color: done ? 'var(--mint-bright)' : 'var(--text-secondary)',
                          fontVariantNumeric: 'tabular-nums',
                        }}
                      >
                        {habit.streak}
                      </span>
                    </div>
                  );
                })
              )}
            </div>
          </div>

          {/* 5. FOCUS CARD */}
          <div className="glass-card widget-card focus-widget-card">
            <button
              type="button"
              onClick={toggleFocusRunning}
              title={focusTimer.running ? 'Pause focus timer' : 'Start focus timer'}
              style={{
                position: 'relative',
                width: 102,
                height: 102,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                marginTop: 4,
              }}
            >
              <svg
                width="102"
                height="102"
                viewBox="0 0 102 102"
                style={{ transform: 'rotate(-90deg)' }}
              >
                <circle
                  cx="51"
                  cy="51"
                  r={ringRadius}
                  fill="none"
                  stroke="rgba(255, 255, 255, 0.1)"
                  strokeWidth="5.5"
                />
                <circle
                  cx="51"
                  cy="51"
                  r={ringRadius}
                  fill="none"
                  stroke="#56f0be"
                  strokeWidth="5.5"
                  strokeLinecap="round"
                  strokeDasharray={ringCircumference}
                  strokeDashoffset={ringOffset}
                  style={{
                    transition: 'stroke-dashoffset 0.45s ease',
                    filter: 'drop-shadow(0 0 8px rgba(86, 240, 190, 0.65))',
                  }}
                />
              </svg>
              <div
                style={{
                  position: 'absolute',
                  inset: 0,
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 4,
                    fontSize: focusTimer.running ? 18 : 22,
                    fontWeight: 600,
                    fontVariantNumeric: 'tabular-nums',
                    color: '#ffffff',
                  }}
                >
                  {focusTimer.running ? (
                    <Pause size={13} fill="#56f0be" color="#56f0be" />
                  ) : (
                    <Play size={12} fill="#ffffff" color="#ffffff" />
                  )}
                  <span>{focusDisplay}</span>
                </div>
                <span
                  style={{
                    fontSize: 10.5,
                    color: 'var(--text-secondary)',
                    marginTop: 1,
                  }}
                >
                  Focus
                </span>
              </div>
            </button>

            <div className="focus-preset-row">
              {[25, 50, 90].map((mins) => (
                <button
                  key={mins}
                  type="button"
                  className={`focus-preset-btn ${focusTimer.durationMinutes === mins ? 'active' : ''}`}
                  onClick={() => setFocusPreset(mins)}
                >
                  {mins}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Bottom 14-Day Calendar Strip */}
        <div className="day-strip" role="tablist" aria-label="14 day overview">
          {stripDays.map((d) => {
            const isSelected = d.iso === selectedDateISO;
            const visibleDots = d.tasks.slice(0, 4);
            const overflow = Math.max(0, d.tasks.length - 4);
            return (
              <button
                key={d.iso}
                type="button"
                role="tab"
                aria-selected={isSelected}
                className={`day-strip-cell ${isSelected ? 'selected' : ''}`}
                onClick={() => {
                  setSelectedDateISO(d.iso);
                  setShowAllTasks(false);
                }}
              >
                <span className="day-strip-dow">{d.topLabel}</span>
                <span className="day-strip-num">{d.dayNum}</span>
                <div className="day-strip-dots">
                  {visibleDots.map((t) => (
                    <span
                      key={t.id}
                      className={`strip-dot ${t.done ? 'done' : ''}`}
                    />
                  ))}
                  {overflow > 0 && (
                    <span className="strip-dot-more">+{overflow}</span>
                  )}
                </div>
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
};
