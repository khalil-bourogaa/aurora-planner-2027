import React, { useEffect, useState } from 'react';
import { Sparkles } from 'lucide-react';
import { usePlanner } from '../store/usePlannerStore';

const MOODS = [
  { val: 1, label: 'Drained' },
  { val: 2, label: 'Low' },
  { val: 3, label: 'Steady' },
  { val: 4, label: 'Energized' },
  { val: 5, label: 'Unstoppable' },
];

export const JournalView: React.FC = () => {
  const { state, todayISO, saveJournalEntry } = usePlanner();
  const [activeDate, setActiveDate] = useState(todayISO);

  const currentEntry = state.journalEntries.find((j) => j.date === activeDate);

  const [mood, setMood] = useState(currentEntry?.mood ?? 4);
  const [wentWell, setWentWell] = useState(currentEntry?.wentWell ?? '');
  const [tomorrowFocus, setTomorrowFocus] = useState(
    currentEntry?.tomorrowFocus ?? ''
  );
  const [notes, setNotes] = useState(currentEntry?.notes ?? '');
  const [savedFlag, setSavedFlag] = useState(false);

  useEffect(() => {
    const found = state.journalEntries.find((j) => j.date === activeDate);
    setMood(found?.mood ?? 4);
    setWentWell(found?.wentWell ?? '');
    setTomorrowFocus(found?.tomorrowFocus ?? '');
    setNotes(found?.notes ?? '');
  }, [activeDate, state.journalEntries]);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    saveJournalEntry({
      date: activeDate,
      mood,
      wentWell,
      tomorrowFocus,
      notes,
    });
    setSavedFlag(true);
    setTimeout(() => setSavedFlag(false), 2000);
  };

  return (
    <div
      className="fade-in-view journal-studio-grid"
      style={{
        display: 'grid',
        gridTemplateColumns: 'minmax(0, 1.55fr) minmax(260px, 0.8fr)',
        gap: 18,
        maxWidth: 1120,
        width: '100%',
        paddingBottom: 24,
      }}
    >
      {/* Editor */}
      <form
        onSubmit={handleSave}
        className="glass-card-deep"
        style={{
          padding: 24,
          display: 'flex',
          flexDirection: 'column',
          gap: 18,
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: 10,
          }}
        >
          <div>
            <h1 className="view-h1" style={{ fontSize: 30 }}>
              Evening reflection
            </h1>
            <div style={{ fontSize: 13, color: 'var(--text-secondary)', marginTop: 2 }}>
              {activeDate === todayISO ? `Today · ${activeDate}` : activeDate}
            </div>
          </div>

          <button type="submit" className="pill-white-btn">
            {savedFlag ? 'Saved ✓' : 'Save entry'}
          </button>
        </div>

        {/* Energy / Mood Selector */}
        <div>
          <div
            style={{
              fontSize: 12.5,
              color: 'var(--text-secondary)',
              marginBottom: 8,
            }}
          >
            Energy & mood
          </div>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            {MOODS.map((m) => (
              <button
                key={m.val}
                type="button"
                onClick={() => setMood(m.val)}
                style={{
                  padding: '7px 14px',
                  borderRadius: 999,
                  fontSize: 13,
                  fontWeight: 500,
                  background:
                    mood === m.val
                      ? 'rgba(86, 240, 190, 0.24)'
                      : 'rgba(255, 255, 255, 0.06)',
                  border:
                    mood === m.val
                      ? '1px solid rgba(94, 244, 196, 0.55)'
                      : '1px solid rgba(255, 255, 255, 0.08)',
                  color: mood === m.val ? '#ffffff' : 'var(--text-secondary)',
                }}
              >
                {m.label}
              </button>
            ))}
          </div>
        </div>

        <label style={{ display: 'flex', flexDirection: 'column', gap: 7 }}>
          <span style={{ fontSize: 13, color: 'var(--text-secondary)' }}>
            What went well today?
          </span>
          <textarea
            rows={2}
            value={wentWell}
            onChange={(e) => setWentWell(e.target.value)}
            placeholder="Wins, moments of clarity, or progress..."
            style={{
              padding: '12px 14px',
              borderRadius: 14,
              background: 'rgba(8, 14, 18, 0.52)',
              border: '1px solid rgba(255,255,255,0.09)',
              fontSize: 14.5,
              lineHeight: 1.5,
              resize: 'vertical',
              outline: 'none',
            }}
          />
        </label>

        <label style={{ display: 'flex', flexDirection: 'column', gap: 7 }}>
          <span style={{ fontSize: 13, color: 'var(--text-secondary)' }}>
            One priority for tomorrow
          </span>
          <input
            type="text"
            value={tomorrowFocus}
            onChange={(e) => setTomorrowFocus(e.target.value)}
            placeholder="If only one thing gets done tomorrow..."
            style={{
              padding: '12px 14px',
              borderRadius: 14,
              background: 'rgba(8, 14, 18, 0.52)',
              border: '1px solid rgba(255,255,255,0.09)',
              fontSize: 14.5,
              outline: 'none',
            }}
          />
        </label>

        <label style={{ display: 'flex', flexDirection: 'column', gap: 7 }}>
          <span style={{ fontSize: 13, color: 'var(--text-secondary)' }}>
            Open thoughts
          </span>
          <textarea
            rows={5}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Clear your mind under the northern lights..."
            style={{
              padding: '12px 14px',
              borderRadius: 14,
              background: 'rgba(8, 14, 18, 0.52)',
              border: '1px solid rgba(255,255,255,0.09)',
              fontSize: 14.5,
              lineHeight: 1.6,
              resize: 'vertical',
              outline: 'none',
            }}
          />
        </label>
      </form>

      {/* Past Entries */}
      <div
        className="glass-card-deep"
        style={{
          padding: 20,
          display: 'flex',
          flexDirection: 'column',
          gap: 12,
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 8,
            fontSize: 14.5,
            fontWeight: 600,
          }}
        >
          <Sparkles size={15} color="#56f0be" />
          <span>Past entries</span>
        </div>

        {state.journalEntries.length === 0 && (
          <div style={{ fontSize: 13, color: 'var(--text-muted)' }}>
            No saved entries yet. Write your first reflection on the left and press Save entry.
          </div>
        )}
        {state.journalEntries.map((entry) => {
          const isSelected = entry.date === activeDate;
          return (
            <button
              key={entry.id}
              type="button"
              onClick={() => setActiveDate(entry.date)}
              style={{
                textAlign: 'left',
                padding: '12px 14px',
                borderRadius: 14,
                background: isSelected
                  ? 'rgba(86, 240, 190, 0.14)'
                  : 'rgba(255, 255, 255, 0.04)',
                border: isSelected
                  ? '1px solid rgba(94, 244, 196, 0.42)'
                  : '1px solid rgba(255, 255, 255, 0.07)',
              }}
            >
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  fontSize: 12,
                  color: isSelected
                    ? 'var(--mint-bright)'
                    : 'var(--text-secondary)',
                  marginBottom: 4,
                }}
              >
                <span>{entry.date}</span>
                <span>{entry.updatedAt}</span>
              </div>
              <div
                style={{
                  fontSize: 13.5,
                  color: '#fff',
                  display: '-webkit-box',
                  WebkitLineClamp: 2,
                  WebkitBoxOrient: 'vertical',
                  overflow: 'hidden',
                }}
              >
                {entry.wentWell || entry.notes}
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
};
