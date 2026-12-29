import React, { useEffect, useRef, useState } from 'react';
import { Pause, Play, RotateCcw, Volume2, VolumeX } from 'lucide-react';
import { usePlanner } from '../store/usePlannerStore';

export const FocusView: React.FC = () => {
  const {
    state,
    todayISO,
    focusTimer,
    setFocusPreset,
    toggleFocusRunning,
    resetFocusTimer,
    setFocusLinkedTask,
  } = usePlanner();

  const [ambientOn, setAmbientOn] = useState(false);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const gainRef = useRef<GainNode | null>(null);

  // Subtle built-in Web Audio API gentle aurora brown-noise soundscape (zero external assets!)
  useEffect(() => {
    if (!ambientOn) {
      if (gainRef.current && audioCtxRef.current) {
        gainRef.current.gain.setTargetAtTime(0, audioCtxRef.current.currentTime, 0.2);
      }
      return;
    }
    try {
      if (!audioCtxRef.current) {
        const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        const ctx = new AudioCtx();
        const bufferSize = ctx.sampleRate * 3;
        const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
        const data = buffer.getChannelData(0);
        let lastOut = 0;
        for (let i = 0; i < bufferSize; i++) {
          const white = Math.random() * 2 - 1;
          data[i] = (lastOut + 0.02 * white) / 1.02;
          lastOut = data[i];
          data[i] *= 0.8;
        }
        const noise = ctx.createBufferSource();
        noise.buffer = buffer;
        noise.loop = true;

        const filter = ctx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.value = 340;

        const gain = ctx.createGain();
        gain.gain.value = 0.08;

        noise.connect(filter);
        filter.connect(gain);
        gain.connect(ctx.destination);
        noise.start();

        audioCtxRef.current = ctx;
        gainRef.current = gain;
      } else {
        audioCtxRef.current.resume();
        if (gainRef.current) {
          gainRef.current.gain.setTargetAtTime(0.08, audioCtxRef.current.currentTime, 0.25);
        }
      }
    } catch {
      // Audio blocked by browser policy
    }
  }, [ambientOn]);

  useEffect(() => {
    return () => {
      audioCtxRef.current?.close().catch(() => {});
    };
  }, []);

  const totalSec = focusTimer.durationMinutes * 60;
  const progress = totalSec > 0 ? focusTimer.secondsLeft / totalSec : 1;
  const radius = 122;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference * (1 - progress);

  const mins = Math.floor(focusTimer.secondsLeft / 60);
  const secs = focusTimer.secondsLeft % 60;
  const todayTasks = state.tasks.filter((t) => t.date === todayISO);
  const totalFocusedToday = state.focusSessions
    .filter((s) => s.date === todayISO)
    .reduce((sum, s) => sum + s.durationMinutes, 0);

  return (
    <div
      className="fade-in-view focus-studio-grid"
      style={{
        display: 'grid',
        gridTemplateColumns: 'minmax(0, 1.35fr) minmax(280px, 0.85fr)',
        gap: 20,
        height: '100%',
        alignItems: 'center',
        maxWidth: 1080,
        width: '100%',
      }}
    >
      {/* Center Zen Timer Ring */}
      <div
        className="glass-card-deep"
        style={{
          padding: '34px 28px',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 24,
        }}
      >
        {/* Linked Task Selector */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 10,
            background: 'rgba(255,255,255,0.06)',
            padding: '7px 14px',
            borderRadius: 999,
            border: '1px solid rgba(255,255,255,0.1)',
          }}
        >
          <span style={{ fontSize: 12.5, color: 'var(--text-secondary)' }}>
            Focusing on
          </span>
          <select
            value={focusTimer.linkedTaskTitle}
            onChange={(e) => setFocusLinkedTask(e.target.value)}
            style={{
              background: 'transparent',
              border: 'none',
              outline: 'none',
              fontSize: 13.5,
              fontWeight: 600,
              color: '#ffffff',
            }}
          >
            <option value="Deep focus" style={{ background: '#0f181d' }}>
              Deep focus
            </option>
            {todayTasks.map((t) => (
              <option key={t.id} value={t.title} style={{ background: '#0f181d' }}>
                {t.title}
              </option>
            ))}
          </select>
        </div>

        {/* Large Glowing Ring */}
        <div style={{ position: 'relative', width: 280, height: 280 }}>
          <svg
            width="280"
            height="280"
            viewBox="0 0 280 280"
            style={{ transform: 'rotate(-90deg)' }}
          >
            <circle
              cx="140"
              cy="140"
              r={radius}
              fill="none"
              stroke="rgba(255,255,255,0.09)"
              strokeWidth="10"
            />
            <circle
              cx="140"
              cy="140"
              r={radius}
              fill="none"
              stroke="#56f0be"
              strokeWidth="10"
              strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={dashOffset}
              style={{
                transition: 'stroke-dashoffset 0.5s ease',
                filter: 'drop-shadow(0 0 14px rgba(86, 240, 190, 0.7))',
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
                fontFamily: 'var(--font-display)',
                fontSize: 56,
                fontWeight: 400,
                letterSpacing: '-0.03em',
                fontVariantNumeric: 'tabular-nums',
              }}
            >
              {String(mins).padStart(2, '0')}:{String(secs).padStart(2, '0')}
            </div>
            <span style={{ fontSize: 13, color: 'var(--text-secondary)' }}>
              {focusTimer.running ? 'In the flow' : 'Ready when you are'}
            </span>
          </div>
        </div>

        {/* Presets */}
        <div className="segmented-bar">
          {[15, 25, 50, 90].map((m) => (
            <button
              key={m}
              type="button"
              className={`segmented-item ${focusTimer.durationMinutes === m ? 'active' : ''}`}
              onClick={() => setFocusPreset(m)}
            >
              {m} min
            </button>
          ))}
        </div>

        {/* Controls */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <button
            type="button"
            className="pill-mint-btn"
            onClick={toggleFocusRunning}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 8,
              padding: '12px 30px',
              fontSize: 15,
            }}
          >
            {focusTimer.running ? <Pause size={16} /> : <Play size={16} />}
            <span>{focusTimer.running ? 'Pause' : 'Start session'}</span>
          </button>

          <button
            type="button"
            onClick={resetFocusTimer}
            style={{
              width: 44,
              height: 44,
              borderRadius: '50%',
              background: 'rgba(255,255,255,0.08)',
              border: '1px solid rgba(255,255,255,0.1)',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
            title="Reset timer"
          >
            <RotateCcw size={17} />
          </button>

          <button
            type="button"
            onClick={() => setAmbientOn((v) => !v)}
            style={{
              height: 44,
              padding: '0 16px',
              borderRadius: 999,
              background: ambientOn
                ? 'rgba(86, 240, 190, 0.2)'
                : 'rgba(255,255,255,0.08)',
              border: ambientOn
                ? '1px solid rgba(86, 240, 190, 0.45)'
                : '1px solid rgba(255,255,255,0.1)',
              display: 'inline-flex',
              alignItems: 'center',
              gap: 7,
              fontSize: 13,
              color: ambientOn ? 'var(--mint-bright)' : 'var(--text-secondary)',
            }}
          >
            {ambientOn ? <Volume2 size={15} /> : <VolumeX size={15} />}
            <span>Aurora noise</span>
          </button>
        </div>
      </div>

      {/* Right Column: Today's Completed Focus Sessions */}
      <div
        className="glass-card-deep"
        style={{
          padding: 22,
          display: 'flex',
          flexDirection: 'column',
          gap: 16,
          alignSelf: 'stretch',
        }}
      >
        <div>
          <div style={{ fontSize: 13, color: 'var(--text-secondary)' }}>
            Focused today
          </div>
          <div
            style={{
              fontFamily: 'var(--font-display)',
              fontSize: 34,
              fontWeight: 500,
              color: 'var(--mint-bright)',
              marginTop: 2,
            }}
          >
            {totalFocusedToday} min
          </div>
        </div>

        <div
          style={{
            borderTop: '1px solid rgba(255,255,255,0.08)',
            paddingTop: 14,
            display: 'flex',
            flexDirection: 'column',
            gap: 10,
          }}
        >
          <span style={{ fontSize: 13, fontWeight: 600 }}>Recent sessions</span>
          {state.focusSessions.length === 0 ? (
            <div style={{ fontSize: 13, color: 'var(--text-muted)' }}>
              No sessions completed yet. Start a timer to log your first one.
            </div>
          ) : (
            state.focusSessions.map((s) => (
              <div
                key={s.id}
                style={{
                  padding: '12px 14px',
                  borderRadius: 14,
                  background: 'rgba(255,255,255,0.04)',
                  border: '1px solid rgba(255,255,255,0.07)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                }}
              >
                <div>
                  <div style={{ fontSize: 14, fontWeight: 500 }}>{s.label}</div>
                  <div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>
                    {s.completedAt}
                  </div>
                </div>
                <span
                  style={{
                    fontSize: 13,
                    fontWeight: 600,
                    color: 'var(--mint-bright)',
                  }}
                >
                  {s.durationMinutes}m
                </span>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};
