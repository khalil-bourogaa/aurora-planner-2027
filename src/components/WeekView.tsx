import React, { useMemo, useState } from 'react';
import { Check, ChevronLeft, ChevronRight, Plus, X } from 'lucide-react';
import { usePlanner } from '../store/usePlannerStore';
import {
  addDaysISO,
  formatMinutesTo12h,
  parseISODate,
  parseTimeStringToMinutes,
} from '../utils/parser';

const DOW_SHORT = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const MONTH_SHORT = [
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
const MONTH_LONG = [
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

function getMondayISO(refISO: string): string {
  const dt = parseISODate(refISO);
  const dow = dt.getDay(); // 0=Sun..6=Sat
  const diff = dow === 0 ? -6 : 1 - dow;
  return addDaysISO(refISO, diff);
}

const HOLIDAYS: Record<string, string> = {
  '2027-01-01': "New Year's Day",
  '2026-12-31': "New Year's Eve",
  '2026-12-25': 'Christmas Day',
};

export const WeekView: React.FC = () => {
  const { state, todayISO, nowMinutes, toggleTask, addSingleTask, deleteTask } =
    usePlanner();

  const [weekOffset, setWeekOffset] = useState(0);
  const [viewMode, setViewMode] = useState<'list' | 'hours' | 'month'>('list');
  const [addingDateISO, setAddingDateISO] = useState<string | null>(null);
  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [newTaskTime, setNewTaskTime] = useState('');

  const baseMondayISO = useMemo(() => {
    const thisMon = getMondayISO(todayISO);
    return addDaysISO(thisMon, weekOffset * 7);
  }, [todayISO, weekOffset]);

  const weekDays = useMemo(() => {
    return Array.from({ length: 7 }, (_, i) => {
      const iso = addDaysISO(baseMondayISO, i);
      const dt = parseISODate(iso);
      const tasks = state.tasks
        .filter((t) => t.date === iso)
        .sort((a, b) => (a.timeMinutes ?? 9999) - (b.timeMinutes ?? 9999));
      return {
        iso,
        dow: DOW_SHORT[dt.getDay()],
        dayNum: dt.getDate(),
        monthShort: MONTH_SHORT[dt.getMonth()],
        year: dt.getFullYear(),
        isToday: iso === todayISO,
        holiday: HOLIDAYS[iso],
        tasks,
      };
    });
  }, [baseMondayISO, state.tasks, todayISO]);

  const rangeTitle = useMemo(() => {
    const first = weekDays[0];
    const last = weekDays[6];
    if (viewMode === 'month') {
      const midDt = parseISODate(weekDays[3].iso);
      return `${MONTH_LONG[midDt.getMonth()]} ${midDt.getFullYear()}`;
    }
    if (first.monthShort === last.monthShort) {
      return `${first.monthShort} ${first.dayNum} – ${last.dayNum}, ${last.year}`;
    }
    return `${first.monthShort} ${first.dayNum} – ${last.monthShort} ${last.dayNum}, ${last.year}`;
  }, [weekDays, viewMode]);

  const handleQuickAdd = (e: React.FormEvent, dateISO: string) => {
    e.preventDefault();
    if (!newTaskTitle.trim()) {
      setAddingDateISO(null);
      return;
    }
    const mins = newTaskTime ? parseTimeStringToMinutes(newTaskTime) : undefined;
    const formatted = mins !== undefined ? formatMinutesTo12h(mins) : undefined;
    addSingleTask(newTaskTitle.trim(), dateISO, formatted, mins);
    setNewTaskTitle('');
    setNewTaskTime('');
    setAddingDateISO(null);
  };

  // Month grid data
  const monthGrid = useMemo(() => {
    const anchor = parseISODate(weekDays[3].iso);
    const firstOfMonth = new Date(anchor.getFullYear(), anchor.getMonth(), 1);
    const startDow = (firstOfMonth.getDay() + 6) % 7; // Mon=0
    const startISO = addDaysISO(
      `${firstOfMonth.getFullYear()}-${String(firstOfMonth.getMonth() + 1).padStart(2, '0')}-01`,
      -startDow
    );
    return Array.from({ length: 35 }, (_, i) => {
      const iso = addDaysISO(startISO, i);
      const dt = parseISODate(iso);
      const tasks = state.tasks.filter((t) => t.date === iso);
      return {
        iso,
        dayNum: dt.getDate(),
        inCurrentMonth: dt.getMonth() === anchor.getMonth(),
        isToday: iso === todayISO,
        tasks,
      };
    });
  }, [weekDays, state.tasks, todayISO]);

  const hoursList = Array.from({ length: 16 }, (_, i) => i + 6); // 6 AM .. 9 PM

  return (
    <div
      className="fade-in-view"
      style={{
        display: 'flex',
        flexDirection: 'column',
        gap: 16,
        height: '100%',
        minHeight: 600,
      }}
    >
      {/* Header Row (Frames 00:11 - 00:12) */}
      <div className="view-header-row" style={{ marginBottom: 0 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
          <h1 className="view-h1">{rangeTitle}</h1>
          <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
            <button
              type="button"
              onClick={() => setWeekOffset((w) => w - (viewMode === 'month' ? 4 : 1))}
              style={{
                width: 30,
                height: 30,
                borderRadius: '50%',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: 'var(--text-secondary)',
                background: 'rgba(255,255,255,0.06)',
              }}
              aria-label="Previous"
            >
              <ChevronLeft size={16} />
            </button>
            <button
              type="button"
              onClick={() => setWeekOffset((w) => w + (viewMode === 'month' ? 4 : 1))}
              style={{
                width: 30,
                height: 30,
                borderRadius: '50%',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: 'var(--text-secondary)',
                background: 'rgba(255,255,255,0.06)',
              }}
              aria-label="Next"
            >
              <ChevronRight size={16} />
            </button>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <button
            type="button"
            onClick={() => setWeekOffset(0)}
            style={{
              padding: '7px 14px',
              borderRadius: 12,
              fontSize: 13,
              fontWeight: 500,
              color: weekOffset === 0 ? 'var(--text-secondary)' : '#ffffff',
              background: 'rgba(14, 21, 25, 0.55)',
              border: '1px solid rgba(255, 255, 255, 0.09)',
            }}
          >
            This week
          </button>

          <div className="segmented-bar">
            {(['list', 'hours', 'month'] as const).map((m) => (
              <button
                key={m}
                type="button"
                className={`segmented-item ${viewMode === m ? 'active' : ''}`}
                onClick={() => setViewMode(m)}
                style={{ textTransform: 'capitalize' }}
              >
                {m}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* LIST VIEW (7 Tall Frosted Columns — Frames 00:11-00:12) */}
      {viewMode === 'list' && (
        <div
          className="glass-card-deep week-list-grid"
          style={{
            flex: 1,
            display: 'grid',
            gridTemplateColumns: 'repeat(7, minmax(0, 1fr))',
            overflow: 'hidden',
            minHeight: 0,
          }}
        >
          {weekDays.map((col, idx) => (
            <div
              key={col.iso}
              className="week-list-col"
              style={{
                display: 'flex',
                flexDirection: 'column',
                borderRight:
                  idx < 6 ? '1px solid rgba(255, 255, 255, 0.07)' : 'none',
                background: col.isToday
                  ? 'linear-gradient(180deg, rgba(86, 240, 190, 0.09) 0%, rgba(18, 28, 32, 0.25) 100%)'
                  : 'transparent',
                padding: '16px 10px 12px',
                minHeight: 0,
              }}
            >
              {/* Day Column Header */}
              <div style={{ padding: '0 4px 12px', minHeight: 46 }}>
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'baseline',
                    gap: 6,
                  }}
                >
                  <span
                    style={{
                      fontSize: 13.5,
                      color: col.isToday
                        ? 'var(--mint-bright)'
                        : 'var(--text-secondary)',
                      fontWeight: col.isToday ? 600 : 450,
                    }}
                  >
                    {col.dow}
                  </span>
                  <span
                    style={{
                      fontSize: 20,
                      fontWeight: 600,
                      color: '#ffffff',
                      fontVariantNumeric: 'tabular-nums',
                    }}
                  >
                    {col.dayNum}
                  </span>
                </div>
                {col.holiday && (
                  <div
                    style={{
                      fontSize: 11,
                      color: 'var(--text-secondary)',
                      marginTop: 2,
                    }}
                  >
                    {col.holiday}
                  </div>
                )}
              </div>

              {/* Event Cards Stack */}
              <div
                style={{
                  flex: 1,
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 8,
                  overflowY: 'auto',
                  paddingRight: 2,
                }}
              >
                {col.tasks.map((task) => (
                  <div
                    key={task.id}
                    onClick={() => toggleTask(task.id)}
                    style={{
                      padding: '10px 10px',
                      borderRadius: 13,
                      background: task.done
                        ? 'rgba(18, 36, 34, 0.62)'
                        : 'rgba(16, 24, 30, 0.68)',
                      border: task.done
                        ? '1px solid rgba(86, 240, 190, 0.16)'
                        : '1px solid rgba(255, 255, 255, 0.09)',
                      display: 'flex',
                      alignItems: 'flex-start',
                      gap: 8,
                      cursor: 'pointer',
                      position: 'relative',
                      transition: 'all 0.16s ease',
                    }}
                  >
                    <span
                      className={`mint-check ${task.done ? 'checked' : ''}`}
                      style={{ width: 18, height: 18, marginTop: 1 }}
                    >
                      {task.done && <Check size={11} strokeWidth={3} />}
                    </span>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div
                        style={{
                          fontSize: 13,
                          fontWeight: 500,
                          lineHeight: 1.25,
                          color: task.done
                            ? 'rgba(220, 238, 234, 0.68)'
                            : '#ffffff',
                          textDecoration: task.done ? 'line-through' : 'none',
                          wordBreak: 'break-word',
                        }}
                      >
                        {task.title}
                      </div>
                      {task.time && (
                        <div
                          style={{
                            fontSize: 11.5,
                            color: 'var(--text-secondary)',
                            marginTop: 3,
                            fontVariantNumeric: 'tabular-nums',
                          }}
                        >
                          {task.time}
                        </div>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        deleteTask(task.id);
                      }}
                      title="Delete task"
                      style={{
                        opacity: 0.35,
                        padding: 2,
                        color: '#fff',
                      }}
                    >
                      <X size={12} />
                    </button>
                  </div>
                ))}

                {/* Inline Quick Add Form */}
                {addingDateISO === col.iso && (
                  <form
                    onSubmit={(e) => handleQuickAdd(e, col.iso)}
                    style={{
                      padding: 10,
                      borderRadius: 13,
                      background: 'rgba(12, 22, 26, 0.88)',
                      border: '1px solid var(--mint-border)',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: 6,
                    }}
                  >
                    <input
                      type="text"
                      autoFocus
                      placeholder="Task title..."
                      value={newTaskTitle}
                      onChange={(e) => setNewTaskTitle(e.target.value)}
                      style={{
                        background: 'transparent',
                        border: 'none',
                        outline: 'none',
                        fontSize: 13,
                        color: '#fff',
                      }}
                    />
                    <div style={{ display: 'flex', gap: 6 }}>
                      <input
                        type="text"
                        placeholder="e.g. 3pm"
                        value={newTaskTime}
                        onChange={(e) => setNewTaskTime(e.target.value)}
                        style={{
                          flex: 1,
                          minWidth: 0,
                          background: 'rgba(255,255,255,0.07)',
                          borderRadius: 6,
                          border: 'none',
                          outline: 'none',
                          fontSize: 11.5,
                          padding: '4px 6px',
                          color: '#fff',
                        }}
                      />
                      <button
                        type="submit"
                        style={{
                          padding: '4px 9px',
                          borderRadius: 6,
                          background: '#56f0be',
                          color: '#062118',
                          fontSize: 11.5,
                          fontWeight: 600,
                        }}
                      >
                        Add
                      </button>
                    </div>
                  </form>
                )}
              </div>

              {/* Bottom + Add Trigger */}
              <button
                type="button"
                onClick={() => {
                  setAddingDateISO(col.iso);
                  setNewTaskTitle('');
                  setNewTaskTime('');
                }}
                style={{
                  marginTop: 8,
                  padding: '8px',
                  borderRadius: 10,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: 'var(--text-muted)',
                  transition: 'all 0.16s ease',
                }}
                title={`Add item to ${col.dow} ${col.dayNum}`}
              >
                <Plus size={16} />
              </button>
            </div>
          ))}
        </div>
      )}

      {/* HOURS VIEW */}
      {viewMode === 'hours' && (
        <div
          className="glass-card-deep"
          style={{
            flex: 1,
            display: 'flex',
            flexDirection: 'column',
            overflow: 'hidden',
          }}
        >
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: '64px repeat(7, minmax(0, 1fr))',
              borderBottom: '1px solid rgba(255,255,255,0.08)',
              padding: '12px 0',
            }}
          >
            <div />
            {weekDays.map((col) => (
              <div
                key={col.iso}
                style={{
                  textAlign: 'center',
                  color: col.isToday ? 'var(--mint-bright)' : '#ffffff',
                  fontWeight: 600,
                  fontSize: 14,
                }}
              >
                <span style={{ opacity: 0.7, fontWeight: 400, marginRight: 5 }}>
                  {col.dow}
                </span>
                {col.dayNum}
              </div>
            ))}
          </div>

          <div style={{ flex: 1, overflowY: 'auto' }}>
            {hoursList.map((hour) => {
              const label =
                hour === 12
                  ? '12 PM'
                  : hour > 12
                    ? `${hour - 12} PM`
                    : `${hour} AM`;
              const isNowHour = Math.floor(nowMinutes / 60) === hour;

              return (
                <div
                  key={hour}
                  style={{
                    display: 'grid',
                    gridTemplateColumns: '64px repeat(7, minmax(0, 1fr))',
                    minHeight: 54,
                    borderBottom: '1px solid rgba(255,255,255,0.05)',
                    position: 'relative',
                  }}
                >
                  <div
                    style={{
                      fontSize: 11,
                      color: isNowHour ? 'var(--mint)' : 'var(--text-muted)',
                      padding: '6px 10px 0 0',
                      textAlign: 'right',
                      fontVariantNumeric: 'tabular-nums',
                    }}
                  >
                    {label}
                  </div>
                  {weekDays.map((col) => {
                    const slotTasks = col.tasks.filter(
                      (t) =>
                        t.timeMinutes !== undefined &&
                        Math.floor(t.timeMinutes / 60) === hour
                    );
                    return (
                      <div
                        key={col.iso}
                        style={{
                          borderLeft: '1px solid rgba(255,255,255,0.05)',
                          padding: 4,
                          background: col.isToday
                            ? 'rgba(86, 240, 190, 0.03)'
                            : 'transparent',
                          display: 'flex',
                          flexDirection: 'column',
                          gap: 4,
                        }}
                      >
                        {slotTasks.map((t) => (
                          <button
                            key={t.id}
                            type="button"
                            onClick={() => toggleTask(t.id)}
                            style={{
                              textAlign: 'left',
                              padding: '5px 8px',
                              borderRadius: 8,
                              fontSize: 12,
                              background: t.done
                                ? 'rgba(86, 240, 190, 0.16)'
                                : 'rgba(255, 255, 255, 0.1)',
                              borderLeft: '2.5px solid #56f0be',
                              textDecoration: t.done ? 'line-through' : 'none',
                              color: '#fff',
                            }}
                          >
                            <div style={{ fontWeight: 500 }}>{t.title}</div>
                            <div style={{ fontSize: 10.5, opacity: 0.7 }}>
                              {t.time}
                            </div>
                          </button>
                        ))}
                      </div>
                    );
                  })}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* MONTH VIEW */}
      {viewMode === 'month' && (
        <div
          className="glass-card-deep"
          style={{
            flex: 1,
            display: 'flex',
            flexDirection: 'column',
            overflow: 'hidden',
          }}
        >
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(7, minmax(0, 1fr))',
              borderBottom: '1px solid rgba(255,255,255,0.08)',
              padding: '10px 14px',
              fontSize: 12,
              color: 'var(--text-secondary)',
            }}
          >
            {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((d) => (
              <div key={d}>{d}</div>
            ))}
          </div>

          <div
            style={{
              flex: 1,
              display: 'grid',
              gridTemplateColumns: 'repeat(7, minmax(0, 1fr))',
              gridTemplateRows: 'repeat(5, minmax(0, 1fr))',
            }}
          >
            {monthGrid.map((cell) => (
              <div
                key={cell.iso}
                style={{
                  borderRight: '1px solid rgba(255,255,255,0.05)',
                  borderBottom: '1px solid rgba(255,255,255,0.05)',
                  padding: '8px 10px',
                  opacity: cell.inCurrentMonth ? 1 : 0.42,
                  background: cell.isToday
                    ? 'rgba(86, 240, 190, 0.1)'
                    : 'transparent',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 4,
                  overflow: 'hidden',
                }}
              >
                <div
                  style={{
                    fontSize: 13,
                    fontWeight: cell.isToday ? 700 : 500,
                    color: cell.isToday ? 'var(--mint-bright)' : '#ffffff',
                  }}
                >
                  {cell.dayNum}
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
                  {cell.tasks.slice(0, 3).map((t) => (
                    <div
                      key={t.id}
                      onClick={() => toggleTask(t.id)}
                      style={{
                        fontSize: 11,
                        padding: '2px 6px',
                        borderRadius: 6,
                        background: t.done
                          ? 'rgba(86, 240, 190, 0.16)'
                          : 'rgba(255, 255, 255, 0.08)',
                        whiteSpace: 'nowrap',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        cursor: 'pointer',
                        textDecoration: t.done ? 'line-through' : 'none',
                      }}
                    >
                      {t.title}
                    </div>
                  ))}
                  {cell.tasks.length > 3 && (
                    <span style={{ fontSize: 10, color: 'var(--text-muted)' }}>
                      +{cell.tasks.length - 3} more
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
