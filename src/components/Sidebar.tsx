import React from 'react';
import {
  Sun,
  CalendarDays,
  Mountain,
  CheckCircle2,
  Dumbbell,
  Timer,
  BookOpen,
  SlidersHorizontal,
} from 'lucide-react';
import { NavTab } from '../types';
import { usePlanner } from '../store/usePlannerStore';

const TOP_ITEMS: { id: NavTab; label: string; icon: React.ComponentType<{ size?: number; strokeWidth?: number }> }[] = [
  { id: 'today', label: 'Today', icon: Sun },
  { id: 'week', label: 'Week', icon: CalendarDays },
  { id: 'goals', label: 'Goals', icon: Mountain },
  { id: 'habits', label: 'Habits', icon: CheckCircle2 },
  { id: 'workout', label: 'Workout', icon: Dumbbell },
  { id: 'focus', label: 'Focus', icon: Timer },
  { id: 'journal', label: 'Journal', icon: BookOpen },
];

export const Sidebar: React.FC = () => {
  const { activeTab, setActiveTab, focusTimer } = usePlanner();

  return (
    <aside className="sidebar-rail" aria-label="Primary navigation">
      <nav className="sidebar-nav-group">
        {TOP_ITEMS.map(({ id, label, icon: Icon }) => {
          const isActive = activeTab === id;
          return (
            <button
              key={id}
              type="button"
              className={`sidebar-btn ${isActive ? 'active' : ''}`}
              onClick={() => setActiveTab(id)}
              title={label}
            >
              <Icon size={19} strokeWidth={isActive ? 2.1 : 1.75} />
              <span>{label}</span>
              {id === 'focus' && focusTimer.running && (
                <span
                  style={{
                    position: 'absolute',
                    top: 7,
                    right: 11,
                    width: 6,
                    height: 6,
                    borderRadius: '50%',
                    background: '#56f0be',
                    boxShadow: '0 0 8px #56f0be',
                  }}
                />
              )}
            </button>
          );
        })}
      </nav>

      <div className="sidebar-nav-group">
        <button
          type="button"
          className={`sidebar-btn ${activeTab === 'settings' ? 'active' : ''}`}
          onClick={() => setActiveTab('settings')}
          title="Settings"
        >
          <SlidersHorizontal size={19} strokeWidth={activeTab === 'settings' ? 2.1 : 1.75} />
          <span>Settings</span>
        </button>
      </div>
    </aside>
  );
};
