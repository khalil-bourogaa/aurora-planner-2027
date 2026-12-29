import React, { useMemo, useState } from 'react';
import { Check, Flame, Plus, Trash2 } from 'lucide-react';
import { usePlanner } from '../store/usePlannerStore';
import { addDaysISO, parseISODate } from '../utils/parser';

const DOW_TINY = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];

export const HabitsView: React.FC = () => {
  const { state, todayISO, toggleHabitForDate, addHabit, deleteHabit } =
    usePlanner();
  const [newName, setNewName] = useState('');

  const last14Days = useMemo(() => {
    return Array.from({ length: 14 }, (_, i) => {
      const iso = addDaysISO(todayISO, i - 13);
      const dt = parseISODate(iso);
      return {
        iso,
        dow: DOW_TINY[dt.getDay()],
        dayNum: dt.getDate(),
        isToday: iso === todayISO,
      };
    });
  }, [todayISO]);

  const doneToday = state.habits.filter((h) =>
    h.completedDates.includes(todayISO)
  ).length;

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) return;
    addHabit(newName.trim());
    setNewName('');
  };

  return (
    <div
      className="fade-in-view"
      style={{
        display: 'flex',
        flexDirection: 'column',
        gap: 18,
        maxWidth: 980,
        width: '100%',
      }}
    >
      <div className="view-header-row" style={{ marginBottom: 0 }}>
        <div style={{ display: 'flex', alignItems: 'baseline' }}>
          <h1 className="view-h1">Habits</h1>
          <span className="view-sub">
            {doneToday} of {state.habits.length} completed today
          </span>
        </div>
      </div>

      {/* Add Habit Bar */}
      <form
        onSubmit={handleAdd}
        className="glass-card-deep"
        style={{
          padding: '10px 12px 10px 18px',
          display: 'flex',
          alignItems: 'center',
          gap: 10,
        }}
      >
        <input
          type="text"
          value={newName}
          onChange={(e) => setNewName(e.target.value)}
          placeholder="Add a daily habit, e.g. Meditate 10 min"
          style={{
            flex: 1,
            background: 'transparent',
            border: 'none',
            outline: 'none',
            fontSize: 15,
          }}
        />
        <button
          type="submit"
          className="pill-white-btn"
          style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}
        >
          <Plus size={15} />
          <span>Add habit</span>
        </button>
      </form>

      {/* 14-Day Habit Matrix */}
      <div className="glass-card-deep habits-matrix-scroll" style={{ padding: 20 }}>
        <div className="habits-matrix-inner">
        {/* Header dates */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'minmax(170px, 1.4fr) repeat(14, 1fr) 72px 32px',
            alignItems: 'center',
            gap: 6,
            paddingBottom: 12,
            borderBottom: '1px solid rgba(255,255,255,0.08)',
            marginBottom: 12,
          }}
        >
          <span style={{ fontSize: 12.5, color: 'var(--text-secondary)' }}>
            Last 14 days
          </span>
          {last14Days.map((d) => (
            <div
              key={d.iso}
              style={{
                textAlign: 'center',
                fontSize: 11,
                color: d.isToday ? 'var(--mint-bright)' : 'var(--text-muted)',
                fontWeight: d.isToday ? 700 : 500,
              }}
            >
              <div>{d.dow}</div>
              <div>{d.dayNum}</div>
            </div>
          ))}
          <span
            style={{
              textAlign: 'right',
              fontSize: 12,
              color: 'var(--text-secondary)',
            }}
          >
            Streak
          </span>
          <span />
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {state.habits.map((habit) => (
            <div
              key={habit.id}
              style={{
                display: 'grid',
                gridTemplateColumns:
                  'minmax(170px, 1.4fr) repeat(14, 1fr) 72px 32px',
                alignItems: 'center',
                gap: 6,
                padding: '10px 8px',
                borderRadius: 14,
                background: 'rgba(255, 255, 255, 0.035)',
                border: '1px solid rgba(255, 255, 255, 0.06)',
              }}
            >
              <span style={{ fontSize: 14.5, fontWeight: 500, paddingLeft: 6 }}>
                {habit.name}
              </span>

              {last14Days.map((d) => {
                const checked = habit.completedDates.includes(d.iso);
                return (
                  <div
                    key={d.iso}
                    style={{ display: 'flex', justifyContent: 'center' }}
                  >
                    <button
                      type="button"
                      onClick={() => toggleHabitForDate(habit.id, d.iso)}
                      style={{
                        width: 24,
                        height: 24,
                        borderRadius: 8,
                        display: 'inline-flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        background: checked
                          ? 'linear-gradient(135deg, #6ef7cb, #3ad9a0)'
                          : 'rgba(255, 255, 255, 0.06)',
                        border: d.isToday
                          ? '1.5px solid rgba(94, 244, 196, 0.5)'
                          : '1px solid rgba(255, 255, 255, 0.08)',
                        color: '#062118',
                        boxShadow: checked
                          ? '0 0 12px rgba(86, 240, 190, 0.42)'
                          : 'none',
                        transition: 'all 0.16s ease',
                      }}
                      title={`${habit.name} on ${d.iso}`}
                    >
                      {checked && <Check size={13} strokeWidth={3} />}
                    </button>
                  </div>
                );
              })}

              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'flex-end',
                  gap: 4,
                  fontSize: 13.5,
                  fontWeight: 600,
                  color: habit.streak > 0 ? 'var(--mint-bright)' : 'var(--text-muted)',
                  fontVariantNumeric: 'tabular-nums',
                }}
              >
                <Flame size={14} />
                <span>{habit.streak}d</span>
              </div>

              <button
                type="button"
                onClick={() => deleteHabit(habit.id)}
                style={{
                  color: 'var(--text-muted)',
                  display: 'inline-flex',
                  justifyContent: 'center',
                }}
                title="Delete habit"
              >
                <Trash2 size={14} />
              </button>
            </div>
          ))}
        </div>
        </div>
      </div>
    </div>
  );
};
