import React from 'react';
import {
  Sun,
  CalendarDays,
  Mountain,
  CheckCircle2,
  Dumbbell,
  Timer,
  BookOpen,
  HelpCircle,
  SlidersHorizontal,
  LogOut,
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
  const {
    currentUser,
    signOut,
    activeTab,
    setActiveTab,
    focusTimer,
    guideOpen,
    setGuideOpen,
  } = usePlanner();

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

      <div className="sidebar-nav-group" style={{ gap: 4 }}>
        <button
          type="button"
          className={`sidebar-btn ${guideOpen ? 'active' : ''}`}
          onClick={() => setGuideOpen(true)}
          title="How Aurora works (Guide & Tour)"
        >
          <HelpCircle size={18} strokeWidth={1.75} />
          <span>Guide</span>
        </button>

        <button
          type="button"
          className={`sidebar-btn ${activeTab === 'settings' ? 'active' : ''}`}
          onClick={() => setActiveTab('settings')}
          title="Settings"
        >
          <SlidersHorizontal size={18} strokeWidth={activeTab === 'settings' ? 2.1 : 1.75} />
          <span>Settings</span>
        </button>

        <button
          type="button"
          className="sidebar-btn"
          onClick={signOut}
          title={
            currentUser
              ? `Sign out (${currentUser.name})`
              : 'Sign out'
          }
          style={{ opacity: 0.8 }}
        >
          <LogOut size={17} strokeWidth={1.75} />
          <span>{currentUser?.isDemo ? 'Exit' : 'Sign out'}</span>
        </button>
      </div>
    </aside>
  );
};
