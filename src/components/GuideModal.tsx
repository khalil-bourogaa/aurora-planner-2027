import React, { useState } from 'react';
import {
  BookOpen,
  CalendarDays,
  CheckCircle2,
  Compass,
  Droplets,
  Dumbbell,
  Mountain,
  Play,
  Sparkles,
  Timer,
  X,
} from 'lucide-react';
import { usePlanner } from '../store/usePlannerStore';

const GUIDE_SECTIONS = [
  {
    id: 'sentence',
    icon: Sparkles,
    title: 'One-Sentence Planning',
    summary: 'Add multiple timed tasks in seconds without filling out forms.',
    tips: [
      'Type tasks separated by commas: "gym at 8, call Sam at 9, plan the launch".',
      'Watch live chips appear right below the input bar before you even hit Add.',
      'Tap any time chip (like "8:00 PM?") to flip AM/PM, tap "Today" to switch to Tomorrow, or click "Add time".',
      'Made a typo? Click "Undo" right after adding.',
    ],
  },
  {
    id: 'widgets',
    icon: Droplets,
    title: 'Today Dashboard Widgets',
    summary: 'Your day, hydration, habits, workout, and focus timer in one glance.',
    tips: [
      'Today Card: Check off tasks as you finish them. The glowing "Now" line marks the current time.',
      'Water Card: Tap +4, +8, or +24 oz to fill the animated glass. Click the pencil icon to change your daily target.',
      'Habits Card: Tap any habit to log today and grow your streak. Manage full 14-day grids in the Habits tab.',
      'Focus Ring: Pick 25, 50, or 90 minutes and press Play right from the dashboard.',
      '14-Day Strip: Click any date at the bottom to preview upcoming days.',
    ],
  },
  {
    id: 'workout',
    icon: Dumbbell,
    title: 'Workout & Live Muscle Map',
    summary: 'Log sets quickly and watch your anatomical muscle heatmap light up.',
    tips: [
      'Quick Log Bar: Type "bench 190 x 5" or "ohp 115 x 6" and press Log to instantly record a set.',
      'Use the - / + steppers on the active row to adjust weight or reps, then check the circle to log it.',
      'Checking a set starts a 2:00 Rest Timer (+30 s / Skip) and illuminates the exact Front & Back muscles worked.',
      'Switch between Today, Last 7 days, and Last 30 to track training volume and Personal Bests.',
    ],
  },
  {
    id: 'week-goals',
    icon: CalendarDays,
    title: 'Week, Goals, Focus & Journal',
    summary: 'Zoom out to plan your week and connect daily habits to 2027 goals.',
    tips: [
      'Week tab: Switch between List (7 vertical columns with + quick-add), Hours (time-blocked grid), and Month.',
      'Goals tab: Break big 2027 goals into steps, set a target month, and link a Habit to track momentum.',
      'Focus tab: Full-screen timer with an optional built-in "Aurora noise" ambient soundscape.',
      'Journal tab: Capture your mood, daily wins, and tomorrow’s top priority.',
    ],
  },
];

export const GuideModal: React.FC = () => {
  const { guideOpen, setGuideOpen, startTour, setActiveTab } = usePlanner();
  const [activeId, setActiveId] = useState(GUIDE_SECTIONS[0].id);

  if (!guideOpen) return null;

  const current =
    GUIDE_SECTIONS.find((s) => s.id === activeId) ?? GUIDE_SECTIONS[0];
  const Icon = current.icon;

  return (
    <div
      onClick={() => setGuideOpen(false)}
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 70,
        background: 'rgba(5, 10, 14, 0.72)',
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
          maxWidth: 760,
          padding: 26,
          display: 'flex',
          flexDirection: 'column',
          gap: 18,
          maxHeight: '88vh',
          overflowY: 'auto',
        }}
      >
        {/* Top bar */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 12,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div
              style={{
                width: 36,
                height: 36,
                borderRadius: 12,
                background: 'rgba(86, 240, 190, 0.16)',
                border: '1px solid rgba(94, 244, 196, 0.35)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <BookOpen size={18} color="#56f0be" />
            </div>
            <div>
              <h2
                style={{
                  fontFamily: 'var(--font-display)',
                  fontSize: 22,
                  fontWeight: 500,
                }}
              >
                How Aurora Works
              </h2>
              <p style={{ fontSize: 12.5, color: 'var(--text-secondary)' }}>
                Quick guide to planning, workouts, habits, and goals
              </p>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <button
              type="button"
              className="pill-mint-btn"
              onClick={startTour}
              style={{
                padding: '8px 15px',
                fontSize: 12.5,
                display: 'inline-flex',
                alignItems: 'center',
                gap: 6,
              }}
            >
              <Compass size={14} />
              <span>Start interactive tour</span>
            </button>

            <button
              type="button"
              onClick={() => setGuideOpen(false)}
              style={{
                width: 34,
                height: 34,
                borderRadius: '50%',
                background: 'rgba(255,255,255,0.08)',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
              aria-label="Close guide"
            >
              <X size={16} />
            </button>
          </div>
        </div>

        {/* 2-Column Guide Body */}
        <div
          className="guide-modal-grid"
          style={{
            display: 'grid',
            gridTemplateColumns: '220px 1fr',
            gap: 16,
          }}
        >
          {/* Left section nav */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            {GUIDE_SECTIONS.map((sec) => {
              const SecIcon = sec.icon;
              const isAct = sec.id === activeId;
              return (
                <button
                  key={sec.id}
                  type="button"
                  onClick={() => setActiveId(sec.id)}
                  style={{
                    textAlign: 'left',
                    padding: '11px 13px',
                    borderRadius: 13,
                    display: 'flex',
                    alignItems: 'center',
                    gap: 10,
                    fontSize: 13.5,
                    fontWeight: isAct ? 600 : 450,
                    background: isAct
                      ? 'rgba(86, 240, 190, 0.16)'
                      : 'rgba(255, 255, 255, 0.03)',
                    border: isAct
                      ? '1px solid rgba(94, 244, 196, 0.4)'
                      : '1px solid transparent',
                    color: isAct ? '#ffffff' : 'var(--text-secondary)',
                  }}
                >
                  <SecIcon
                    size={16}
                    color={isAct ? '#56f0be' : 'rgba(220,238,236,0.55)'}
                  />
                  <span>{sec.title}</span>
                </button>
              );
            })}
          </div>

          {/* Right detail pane */}
          <div
            style={{
              padding: 20,
              borderRadius: 18,
              background: 'rgba(255, 255, 255, 0.04)',
              border: '1px solid rgba(255, 255, 255, 0.08)',
              display: 'flex',
              flexDirection: 'column',
              gap: 14,
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <Icon size={20} color="#56f0be" />
              <h3 style={{ fontSize: 18, fontWeight: 600 }}>{current.title}</h3>
            </div>
            <p style={{ fontSize: 13.5, color: 'var(--text-secondary)' }}>
              {current.summary}
            </p>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {current.tips.map((tip, i) => (
                <div
                  key={i}
                  style={{
                    display: 'flex',
                    alignItems: 'flex-start',
                    gap: 10,
                    fontSize: 13.5,
                    lineHeight: 1.5,
                    color: 'rgba(242, 250, 248, 0.92)',
                  }}
                >
                  <CheckCircle2
                    size={15}
                    color="#56f0be"
                    style={{ marginTop: 3, flexShrink: 0 }}
                  />
                  <span>{tip}</span>
                </div>
              ))}
            </div>

            {/* Quick Jump Shortcuts */}
            <div
              style={{
                marginTop: 'auto',
                paddingTop: 12,
                borderTop: '1px solid rgba(255,255,255,0.08)',
                display: 'flex',
                flexWrap: 'wrap',
                gap: 8,
              }}
            >
              {(
                [
                  { tab: 'today', label: 'Go to Today', icon: Play },
                  { tab: 'workout', label: 'Open Workout', icon: Dumbbell },
                  { tab: 'goals', label: 'Set 2027 Goals', icon: Mountain },
                  { tab: 'focus', label: 'Focus Timer', icon: Timer },
                ] as const
              ).map((item) => (
                <button
                  key={item.tab}
                  type="button"
                  onClick={() => {
                    setActiveTab(item.tab);
                    setGuideOpen(false);
                  }}
                  style={{
                    padding: '6px 12px',
                    borderRadius: 999,
                    fontSize: 12,
                    fontWeight: 500,
                    background: 'rgba(255,255,255,0.08)',
                    border: '1px solid rgba(255,255,255,0.1)',
                    color: '#ffffff',
                  }}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
