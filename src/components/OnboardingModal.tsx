import React, { useMemo, useState } from 'react';
import { ArrowLeft, ArrowRight, Check, Droplets, Sparkles, Wand2 } from 'lucide-react';
import { usePlanner } from '../store/usePlannerStore';
import { AuroraTheme } from '../types';
import { parseDaySentence } from '../utils/parser';

const STARTER_HABIT_IDEAS = [
  'Read 20 pages',
  'Stretch',
  'Lights out by 11',
  'Plan tomorrow',
  'Walk 8,000 steps',
  'Meditate 10 min',
  'No phone in bed',
  'Drink morning water',
];

const THEMES: { id: AuroraTheme; label: string; swatch: string }[] = [
  {
    id: 'emerald',
    label: 'Emerald Borealis',
    swatch: 'linear-gradient(135deg, #24f586, #28a69e)',
  },
  {
    id: 'arctic',
    label: 'Arctic Cyan',
    swatch: 'linear-gradient(135deg, #2ee8f0, #3b82f6)',
  },
  {
    id: 'violet',
    label: 'Nordic Violet',
    swatch: 'linear-gradient(135deg, #52eeb4, #a46cff)',
  },
];

export const OnboardingModal: React.FC = () => {
  const { state, todayISO, nowMinutes, updateSettings, completeOnboarding, startTour } =
    usePlanner();

  const [step, setStep] = useState(0);
  const [name, setName] = useState(state.settings.name);
  const [waterGoal, setWaterGoal] = useState(state.settings.waterGoalOz);
  const [theme, setTheme] = useState<AuroraTheme>(state.settings.auroraTheme);
  const [selectedHabits, setSelectedHabits] = useState<string[]>([
    'Read 20 pages',
    'Stretch',
    'Plan tomorrow',
  ]);
  const [sampleSentence, setSampleSentence] = useState('');

  const parsedPreview = useMemo(
    () => parseDaySentence(sampleSentence, todayISO, nowMinutes),
    [sampleSentence, todayISO, nowMinutes]
  );

  const toggleHabitIdea = (label: string) => {
    setSelectedHabits((prev) =>
      prev.includes(label) ? prev.filter((x) => x !== label) : [...prev, label]
    );
  };

  const handleFinish = (launchTour: boolean) => {
    completeOnboarding({
      name,
      waterGoalOz: waterGoal,
      auroraTheme: theme,
      starterHabits: selectedHabits,
      initialDrafts: parsedPreview,
    });
    if (launchTour) {
      startTour();
    }
  };

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 60,
        background: 'rgba(5, 10, 14, 0.72)',
        backdropFilter: 'blur(14px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 20,
      }}
    >
      <div
        className="glass-card-deep fade-in-view"
        style={{
          width: '100%',
          maxWidth: 560,
          padding: '28px 30px 24px',
          display: 'flex',
          flexDirection: 'column',
          gap: 20,
        }}
      >
        {/* Step Progress Header */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <Sparkles size={16} color="#56f0be" />
            <span style={{ fontSize: 12.5, fontWeight: 600, color: 'var(--mint-bright)' }}>
              Quick Setup · Step {step + 1} of 3
            </span>
          </div>
          <button
            type="button"
            onClick={() => handleFinish(false)}
            style={{
              fontSize: 12.5,
              color: 'var(--text-secondary)',
              textDecoration: 'underline',
              textUnderlineOffset: 3,
            }}
          >
            Skip setup
          </button>
        </div>

        {/* Progress Bar */}
        <div
          style={{
            height: 4,
            borderRadius: 99,
            background: 'rgba(255,255,255,0.1)',
            overflow: 'hidden',
          }}
        >
          <div
            style={{
              width: `${((step + 1) / 3) * 100}%`,
              height: '100%',
              background: 'linear-gradient(90deg, #56f0be, #8effd9)',
              transition: 'width 0.3s ease',
            }}
          />
        </div>

        {/* STEP 1: Name, Water Goal, Aurora Theme */}
        {step === 0 && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
            <div>
              <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 24, fontWeight: 500 }}>
                Welcome, {name || 'Friend'}
              </h2>
              <p style={{ fontSize: 13.5, color: 'var(--text-secondary)', marginTop: 4 }}>
                Everything starts at 0 — nothing is pre-checked or faked. Let’s tailor your workspace.
              </p>
            </div>

            <label style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              <span style={{ fontSize: 12.5, color: 'var(--text-secondary)' }}>
                Display name
              </span>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                style={{
                  padding: '10px 14px',
                  borderRadius: 12,
                  background: 'rgba(8, 14, 18, 0.6)',
                  border: '1px solid rgba(255,255,255,0.12)',
                  fontSize: 14.5,
                  outline: 'none',
                }}
              />
            </label>

            <div>
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 6,
                  fontSize: 12.5,
                  color: 'var(--text-secondary)',
                  marginBottom: 8,
                }}
              >
                <Droplets size={14} color="#62d4ff" />
                <span>Daily water target</span>
              </div>
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                {[48, 64, 80, 100].map((oz) => (
                  <button
                    key={oz}
                    type="button"
                    onClick={() => setWaterGoal(oz)}
                    style={{
                      padding: '8px 16px',
                      borderRadius: 12,
                      fontSize: 13.5,
                      fontWeight: 600,
                      background:
                        waterGoal === oz
                          ? 'rgba(86, 240, 190, 0.22)'
                          : 'rgba(255,255,255,0.06)',
                      border:
                        waterGoal === oz
                          ? '1px solid rgba(94, 244, 196, 0.5)'
                          : '1px solid rgba(255,255,255,0.1)',
                    }}
                  >
                    {oz} oz
                  </button>
                ))}
              </div>
            </div>

            <div>
              <div style={{ fontSize: 12.5, color: 'var(--text-secondary)', marginBottom: 8 }}>
                Northern Lights sky palette
              </div>
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                {THEMES.map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => {
                      setTheme(t.id);
                      updateSettings({ auroraTheme: t.id });
                    }}
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: 8,
                      padding: '8px 13px',
                      borderRadius: 12,
                      fontSize: 13,
                      background:
                        theme === t.id
                          ? 'rgba(255,255,255,0.12)'
                          : 'rgba(255,255,255,0.04)',
                      border:
                        theme === t.id
                          ? '1px solid rgba(94, 244, 196, 0.5)'
                          : '1px solid rgba(255,255,255,0.08)',
                    }}
                  >
                    <span
                      style={{
                        width: 15,
                        height: 15,
                        borderRadius: '50%',
                        background: t.swatch,
                      }}
                    />
                    <span>{t.label}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* STEP 2: Starter Habits (all unchecked!) */}
        {step === 1 && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div>
              <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 24, fontWeight: 500 }}>
                Choose habits to track
              </h2>
              <p style={{ fontSize: 13.5, color: 'var(--text-secondary)', marginTop: 4 }}>
                Pick any daily habits you want to build. They all start fresh at{' '}
                <strong style={{ color: '#fff' }}>0 done today</strong> — you check them off when you actually do them.
              </p>
            </div>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 9 }}>
              {STARTER_HABIT_IDEAS.map((label) => {
                const active = selectedHabits.includes(label);
                return (
                  <button
                    key={label}
                    type="button"
                    onClick={() => toggleHabitIdea(label)}
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: 7,
                      padding: '9px 14px',
                      borderRadius: 999,
                      fontSize: 13.5,
                      background: active
                        ? 'rgba(86, 240, 190, 0.2)'
                        : 'rgba(255, 255, 255, 0.05)',
                      border: active
                        ? '1px solid rgba(94, 244, 196, 0.5)'
                        : '1px solid rgba(255, 255, 255, 0.1)',
                      color: '#ffffff',
                    }}
                  >
                    <span
                      className={`mint-check ${active ? 'checked' : ''}`}
                      style={{ width: 16, height: 16 }}
                    >
                      {active && <Check size={10} strokeWidth={3} />}
                    </span>
                    <span>{label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* STEP 3: Try One-Sentence Planning */}
        {step === 2 && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 15 }}>
            <div>
              <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 24, fontWeight: 500 }}>
                Plan your day in one sentence
              </h2>
              <p style={{ fontSize: 13.5, color: 'var(--text-secondary)', marginTop: 4 }}>
                Separate tasks with commas and include times like{' '}
                <code style={{ color: 'var(--mint-bright)' }}>at 8</code> or{' '}
                <code style={{ color: 'var(--mint-bright)' }}>tomorrow at 10am</code>.
                Try typing one now (optional):
              </p>
            </div>

            <input
              type="text"
              placeholder="e.g. gym at 8, call Sam at 9, plan the week"
              value={sampleSentence}
              onChange={(e) => setSampleSentence(e.target.value)}
              style={{
                padding: '12px 16px',
                borderRadius: 14,
                background: 'rgba(8, 14, 18, 0.65)',
                border: '1px solid rgba(94, 244, 196, 0.42)',
                fontSize: 14.5,
                outline: 'none',
              }}
            />

            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              <button
                type="button"
                onClick={() =>
                  setSampleSentence('deep work at 9am, gym at 6pm, read tonight')
                }
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 6,
                  fontSize: 12,
                  padding: '5px 11px',
                  borderRadius: 999,
                  background: 'rgba(255,255,255,0.07)',
                  color: 'var(--mint-bright)',
                }}
              >
                <Wand2 size={12} />
                <span>Try example sentence</span>
              </button>
            </div>

            {parsedPreview.length > 0 && (
              <div
                style={{
                  padding: '12px 14px',
                  borderRadius: 14,
                  background: 'rgba(86, 240, 190, 0.08)',
                  border: '1px solid rgba(86, 240, 190, 0.24)',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 7,
                }}
              >
                <span style={{ fontSize: 11.5, color: 'var(--mint-bright)', fontWeight: 600 }}>
                  Live preview — will be added to your schedule:
                </span>
                {parsedPreview.map((d) => (
                  <div
                    key={d.id}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 8,
                      fontSize: 13.5,
                    }}
                  >
                    <span style={{ fontWeight: 500 }}>{d.title}</span>
                    <span className="draft-chip">{d.dayLabel}</span>
                    {d.time && <span className="draft-chip">{d.time}</span>}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Footer Buttons */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            marginTop: 6,
          }}
        >
          {step > 0 ? (
            <button
              type="button"
              onClick={() => setStep((s) => s - 1)}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 6,
                padding: '9px 14px',
                borderRadius: 999,
                fontSize: 13.5,
                color: 'var(--text-secondary)',
              }}
            >
              <ArrowLeft size={15} />
              <span>Back</span>
            </button>
          ) : (
            <div />
          )}

          {step < 2 ? (
            <button
              type="button"
              className="pill-mint-btn"
              onClick={() => setStep((s) => s + 1)}
              style={{ display: 'inline-flex', alignItems: 'center', gap: 7 }}
            >
              <span>Next</span>
              <ArrowRight size={15} />
            </button>
          ) : (
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <button
                type="button"
                onClick={() => handleFinish(true)}
                style={{
                  padding: '9px 16px',
                  borderRadius: 999,
                  fontSize: 13,
                  fontWeight: 500,
                  background: 'rgba(255,255,255,0.09)',
                  border: '1px solid rgba(255,255,255,0.14)',
                }}
              >
                Finish + Quick Tour
              </button>
              <button
                type="button"
                className="pill-mint-btn"
                onClick={() => handleFinish(false)}
              >
                Open my planner
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
