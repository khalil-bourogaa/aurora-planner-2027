import React from 'react';
import { ArrowLeft, ArrowRight, Sparkles, X } from 'lucide-react';
import { usePlanner } from '../store/usePlannerStore';

const TOUR_STEPS = [
  {
    title: 'Type your day in one sentence',
    body: 'Enter comma-separated plans like "gym at 8, call Sam at 9, finish slides". Aurora parses each time automatically — tap any parsed chip to flip AM/PM or switch to Tomorrow.',
    tab: 'today' as const,
  },
  {
    title: 'Your 5 daily dashboard widgets',
    body: 'Everything you actually log lives across the bottom: check off Today tasks, tap Start to log a Workout, pour Water (+4/+8/+24 oz), check off Habits, or start a Focus ring.',
    tab: 'today' as const,
  },
  {
    title: 'Interactive Workout & Muscle Map',
    body: 'Type "bench 190 x 5" in the quick logger or check off sets in the table. Every completed set triggers your 2:00 rest timer and illuminates the exact Front & Back muscles worked.',
    tab: 'workout' as const,
  },
  {
    title: 'Week calendar & 2027 Goals',
    body: 'Use Week to view your schedule in List, Hours, or Month layouts, and use Goals to break big 2027 ambitions into milestones linked to your daily habits.',
    tab: 'goals' as const,
  },
  {
    title: 'You’re in full control',
    body: 'Need a refresher anytime? Click "Guide" in the left sidebar. Manage your account, name, sky theme, or Sign Out anytime from the sidebar or Settings.',
    tab: 'today' as const,
  },
];

export const SpotlightTour: React.FC = () => {
  const { tourStep, setTourStep, closeTour, setActiveTab } = usePlanner();

  if (tourStep === null) return null;

  const step = TOUR_STEPS[tourStep] ?? TOUR_STEPS[0];
  const isLast = tourStep >= TOUR_STEPS.length - 1;

  const goTo = (nextIdx: number) => {
    const bounded = Math.max(0, Math.min(TOUR_STEPS.length - 1, nextIdx));
    setTourStep(bounded);
    setActiveTab(TOUR_STEPS[bounded].tab);
  };

  return (
    <div
      style={{
        position: 'fixed',
        bottom: 24,
        right: 28,
        zIndex: 65,
        width: 'min(410px, calc(100vw - 40px))',
      }}
    >
      <div
        className="glass-card-deep fade-in-view"
        style={{
          padding: '18px 20px',
          border: '1px solid rgba(94, 244, 196, 0.5)',
          boxShadow:
            '0 18px 50px rgba(0, 0, 0, 0.58), 0 0 28px rgba(74, 242, 184, 0.22)',
          display: 'flex',
          flexDirection: 'column',
          gap: 12,
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
            <Sparkles size={15} color="#56f0be" />
            <span
              style={{
                fontSize: 12,
                fontWeight: 600,
                color: 'var(--mint-bright)',
              }}
            >
              Interactive Tour · {tourStep + 1} / {TOUR_STEPS.length}
            </span>
          </div>
          <button
            type="button"
            onClick={closeTour}
            style={{ color: 'var(--text-muted)', padding: 3 }}
            aria-label="Close tour"
          >
            <X size={15} />
          </button>
        </div>

        <h3 style={{ fontSize: 16.5, fontWeight: 600, color: '#ffffff' }}>
          {step.title}
        </h3>
        <p
          style={{
            fontSize: 13.5,
            lineHeight: 1.5,
            color: 'rgba(232, 246, 242, 0.86)',
          }}
        >
          {step.body}
        </p>

        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            marginTop: 4,
          }}
        >
          <button
            type="button"
            disabled={tourStep === 0}
            onClick={() => goTo(tourStep - 1)}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 5,
              fontSize: 13,
              color: tourStep === 0 ? 'var(--text-muted)' : 'var(--text-secondary)',
              opacity: tourStep === 0 ? 0.5 : 1,
            }}
          >
            <ArrowLeft size={14} />
            <span>Back</span>
          </button>

          {isLast ? (
            <button
              type="button"
              className="pill-mint-btn"
              onClick={closeTour}
              style={{ padding: '7px 18px', fontSize: 13 }}
            >
              Done
            </button>
          ) : (
            <button
              type="button"
              className="pill-mint-btn"
              onClick={() => goTo(tourStep + 1)}
              style={{
                padding: '7px 16px',
                fontSize: 13,
                display: 'inline-flex',
                alignItems: 'center',
                gap: 6,
              }}
            >
              <span>Next</span>
              <ArrowRight size={14} />
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
