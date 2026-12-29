import React, { useState } from 'react';
import { Check, Trash2, X } from 'lucide-react';
import { usePlanner } from '../store/usePlannerStore';
import { MONTHS } from '../data/initialData';

export const GoalsView: React.FC = () => {
  const {
    state,
    addGoal,
    updateGoal,
    deleteGoal,
    toggleGoalStep,
    addGoalStep,
    deleteGoalStep,
  } = usePlanner();

  const [newGoalTitle, setNewGoalTitle] = useState('');
  const [expandedGoalId, setExpandedGoalId] = useState<string>(
    state.goals[0]?.id ?? ''
  );
  const [stepInputs, setStepInputs] = useState<Record<string, string>>({});

  const handleAddGoal = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newGoalTitle.trim()) return;
    const id = addGoal(newGoalTitle.trim());
    setExpandedGoalId(id);
    setNewGoalTitle('');
  };

  const handleAddStep = (e: React.FormEvent, goalId: string) => {
    e.preventDefault();
    const val = (stepInputs[goalId] || '').trim();
    if (!val) return;
    addGoalStep(goalId, val);
    setStepInputs((prev) => ({ ...prev, [goalId]: '' }));
  };

  return (
    <div
      className="fade-in-view"
      style={{
        display: 'flex',
        flexDirection: 'column',
        gap: 18,
        maxWidth: 920,
        width: '100%',
        paddingBottom: 28,
      }}
    >
      {/* Header (Frames 00:13 - 00:14) */}
      <h1 className="view-h1">What you want from 2027</h1>

      {/* Main Container Card */}
      <div
        className="glass-card-deep"
        style={{
          padding: 20,
          display: 'flex',
          flexDirection: 'column',
          gap: 14,
        }}
      >
        {/* Add Goal Input Bar */}
        <form
          onSubmit={handleAddGoal}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 12,
            paddingBottom: 6,
            borderBottom: '1px solid rgba(255, 255, 255, 0.08)',
          }}
        >
          <input
            type="text"
            value={newGoalTitle}
            onChange={(e) => setNewGoalTitle(e.target.value)}
            placeholder="Add a goal, like: read 12 books"
            style={{
              flex: 1,
              background: 'transparent',
              border: 'none',
              outline: 'none',
              fontSize: 15,
              padding: '8px 6px',
              color: '#ffffff',
            }}
          />
          <button type="submit" className="pill-white-btn">
            Add goal
          </button>
        </form>

        {/* Goals List */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {state.goals.length === 0 && (
            <div
              style={{
                padding: '28px 16px',
                textAlign: 'center',
                color: 'var(--text-secondary)',
                fontSize: 14,
              }}
            >
              No goals yet — type a 2027 goal above (like <strong style={{ color: '#fff' }}>Launch my project</strong> or <strong style={{ color: '#fff' }}>Read 12 books</strong>) and press Add goal.
            </div>
          )}
          {state.goals.map((goal) => {
            const isExpanded = expandedGoalId === goal.id;
            const totalSteps = goal.steps.length;
            const doneSteps = goal.steps.filter((s) => s.done).length;
            const progressPct =
              totalSteps > 0 ? Math.round((doneSteps / totalSteps) * 100) : 0;
            const linkedHabit = state.habits.find(
              (h) => h.id === goal.linkedHabitId
            );

            return (
              <div
                key={goal.id}
                style={{
                  borderRadius: 18,
                  background: isExpanded
                    ? 'rgba(255, 255, 255, 0.055)'
                    : 'rgba(255, 255, 255, 0.035)',
                  border: isExpanded
                    ? '1px solid rgba(255, 255, 255, 0.14)'
                    : '1px solid rgba(255, 255, 255, 0.08)',
                  padding: '16px 18px',
                  transition: 'all 0.2s ease',
                }}
              >
                {/* Goal Header */}
                <button
                  type="button"
                  onClick={() =>
                    setExpandedGoalId(isExpanded ? '' : goal.id)
                  }
                  style={{
                    width: '100%',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: 12,
                    textAlign: 'left',
                  }}
                >
                  <span style={{ fontSize: 16.5, fontWeight: 600 }}>
                    {goal.title}
                  </span>
                  <span
                    style={{
                      fontSize: 13,
                      color: 'var(--text-secondary)',
                      whiteSpace: 'nowrap',
                    }}
                  >
                    {doneSteps} of {totalSteps} steps · by {goal.aimMonth}
                  </span>
                </button>

                {/* Glowing Progress Bar */}
                <div
                  style={{
                    marginTop: 12,
                    height: 4,
                    borderRadius: 99,
                    background: 'rgba(255, 255, 255, 0.12)',
                    overflow: 'hidden',
                  }}
                >
                  <div
                    style={{
                      width: `${progressPct}%`,
                      height: '100%',
                      borderRadius: 99,
                      background:
                        'linear-gradient(90deg, #56f0be 0%, #8effd9 100%)',
                      boxShadow: '0 0 12px rgba(86, 240, 190, 0.75)',
                      transition: 'width 0.35s cubic-bezier(0.22, 1, 0.36, 1)',
                    }}
                  />
                </div>

                {/* Expanded Goal Editor */}
                {isExpanded && (
                  <div
                    style={{
                      marginTop: 16,
                      display: 'flex',
                      flexDirection: 'column',
                      gap: 12,
                    }}
                  >
                    <input
                      type="text"
                      value={goal.title}
                      onChange={(e) =>
                        updateGoal(goal.id, { title: e.target.value })
                      }
                      style={{
                        width: '100%',
                        padding: '11px 14px',
                        borderRadius: 12,
                        background: 'rgba(8, 14, 18, 0.55)',
                        border: '1px solid rgba(255, 255, 255, 0.1)',
                        fontSize: 14.5,
                        outline: 'none',
                      }}
                    />

                    <input
                      type="text"
                      value={goal.why}
                      placeholder="Why this matters to you"
                      onChange={(e) =>
                        updateGoal(goal.id, { why: e.target.value })
                      }
                      style={{
                        width: '100%',
                        padding: '11px 14px',
                        borderRadius: 12,
                        background: 'rgba(8, 14, 18, 0.45)',
                        border: '1px solid rgba(255, 255, 255, 0.08)',
                        fontSize: 14,
                        color: 'rgba(235, 246, 244, 0.88)',
                        outline: 'none',
                      }}
                    />

                    {/* Milestone Steps Checklist */}
                    <div
                      style={{
                        display: 'flex',
                        flexDirection: 'column',
                        gap: 10,
                        padding: '6px 4px',
                      }}
                    >
                      {goal.steps.map((step) => (
                        <div
                          key={step.id}
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: 12,
                          }}
                        >
                          <button
                            type="button"
                            className={`mint-check ${step.done ? 'checked' : ''}`}
                            onClick={() => toggleGoalStep(goal.id, step.id)}
                          >
                            {step.done && <Check size={12} strokeWidth={3} />}
                          </button>
                          <span
                            onClick={() => toggleGoalStep(goal.id, step.id)}
                            style={{
                              flex: 1,
                              fontSize: 14.5,
                              cursor: 'pointer',
                              color: step.done
                                ? 'rgba(220, 236, 234, 0.56)'
                                : '#ffffff',
                              textDecoration: step.done
                                ? 'line-through'
                                : 'none',
                            }}
                          >
                            {step.title}
                          </span>
                          <button
                            type="button"
                            onClick={() => deleteGoalStep(goal.id, step.id)}
                            style={{
                              color: 'var(--text-muted)',
                              padding: 4,
                            }}
                            title="Remove step"
                          >
                            <X size={14} />
                          </button>
                        </div>
                      ))}
                    </div>

                    {/* Add a step row */}
                    <form
                      onSubmit={(e) => handleAddStep(e, goal.id)}
                      style={{ display: 'flex', gap: 10 }}
                    >
                      <input
                        type="text"
                        placeholder="Add a step"
                        value={stepInputs[goal.id] ?? ''}
                        onChange={(e) =>
                          setStepInputs((prev) => ({
                            ...prev,
                            [goal.id]: e.target.value,
                          }))
                        }
                        style={{
                          flex: 1,
                          padding: '10px 14px',
                          borderRadius: 12,
                          background: 'rgba(8, 14, 18, 0.5)',
                          border: '1px solid rgba(255, 255, 255, 0.08)',
                          fontSize: 14,
                          outline: 'none',
                        }}
                      />
                      <button
                        type="submit"
                        style={{
                          padding: '10px 18px',
                          borderRadius: 12,
                          background: 'rgba(255, 255, 255, 0.1)',
                          border: '1px solid rgba(255, 255, 255, 0.12)',
                          fontSize: 13.5,
                          fontWeight: 500,
                        }}
                      >
                        Add step
                      </button>
                    </form>

                    {/* Metadata Grid: Number to reach / Count a habit / Aim for */}
                    <div
                      style={{
                        display: 'grid',
                        gridTemplateColumns: '1fr 1fr',
                        gap: 14,
                        marginTop: 4,
                      }}
                    >
                      <label
                        style={{
                          display: 'flex',
                          flexDirection: 'column',
                          gap: 6,
                        }}
                      >
                        <span
                          style={{
                            fontSize: 12,
                            color: 'var(--text-secondary)',
                          }}
                        >
                          Number to reach
                        </span>
                        <input
                          type="text"
                          value={goal.numberToReach}
                          placeholder="e.g. 100 workouts"
                          onChange={(e) =>
                            updateGoal(goal.id, {
                              numberToReach: e.target.value,
                            })
                          }
                          style={{
                            padding: '10px 12px',
                            borderRadius: 11,
                            background: 'rgba(8, 14, 18, 0.52)',
                            border: '1px solid rgba(255, 255, 255, 0.09)',
                            fontSize: 13.5,
                            outline: 'none',
                          }}
                        />
                      </label>

                      <label
                        style={{
                          display: 'flex',
                          flexDirection: 'column',
                          gap: 6,
                        }}
                      >
                        <span
                          style={{
                            fontSize: 12,
                            color: 'var(--text-secondary)',
                          }}
                        >
                          Count a habit
                          {linkedHabit && (
                            <span
                              style={{
                                marginLeft: 8,
                                color: 'var(--mint-bright)',
                              }}
                            >
                              · {linkedHabit.streak}d streak
                            </span>
                          )}
                        </span>
                        <select
                          value={goal.linkedHabitId}
                          onChange={(e) =>
                            updateGoal(goal.id, {
                              linkedHabitId: e.target.value,
                            })
                          }
                          style={{
                            padding: '10px 12px',
                            borderRadius: 11,
                            background: 'rgba(12, 20, 24, 0.85)',
                            border: '1px solid rgba(255, 255, 255, 0.09)',
                            fontSize: 13.5,
                            outline: 'none',
                          }}
                        >
                          <option value="none">None</option>
                          {state.habits.map((h) => (
                            <option key={h.id} value={h.id}>
                              {h.name}
                            </option>
                          ))}
                        </select>
                      </label>

                      <label
                        style={{
                          display: 'flex',
                          flexDirection: 'column',
                          gap: 6,
                        }}
                      >
                        <span
                          style={{
                            fontSize: 12,
                            color: 'var(--text-secondary)',
                          }}
                        >
                          Aim for
                        </span>
                        <select
                          value={goal.aimMonth}
                          onChange={(e) =>
                            updateGoal(goal.id, { aimMonth: e.target.value })
                          }
                          style={{
                            padding: '10px 12px',
                            borderRadius: 11,
                            background: 'rgba(12, 20, 24, 0.85)',
                            border: '1px solid rgba(255, 255, 255, 0.09)',
                            fontSize: 13.5,
                            outline: 'none',
                          }}
                        >
                          {MONTHS.map((m) => (
                            <option key={m} value={m}>
                              {m}
                            </option>
                          ))}
                        </select>
                      </label>

                      <div
                        style={{
                          display: 'flex',
                          alignItems: 'flex-end',
                          justifyContent: 'flex-end',
                        }}
                      >
                        <button
                          type="button"
                          onClick={() => deleteGoal(goal.id)}
                          style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: 6,
                            fontSize: 13,
                            color: '#f87171',
                            padding: '8px 12px',
                            borderRadius: 10,
                          }}
                        >
                          <Trash2 size={14} />
                          <span>Delete goal</span>
                        </button>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
