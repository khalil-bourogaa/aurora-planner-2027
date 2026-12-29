import React, { useState } from 'react';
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
  Smartphone,
  Menu,
  X,
} from 'lucide-react';
import { NavTab } from '../types';
import { usePlanner } from '../store/usePlannerStore';

const TOP_ITEMS: {
  id: NavTab;
  label: string;
  icon: React.ComponentType<{ size?: number; strokeWidth?: number }>;
}[] = [
  { id: 'today', label: 'Today', icon: Sun },
  { id: 'week', label: 'Week', icon: CalendarDays },
  { id: 'goals', label: 'Goals', icon: Mountain },
  { id: 'habits', label: 'Habits', icon: CheckCircle2 },
  { id: 'workout', label: 'Workout', icon: Dumbbell },
  { id: 'focus', label: 'Focus', icon: Timer },
  { id: 'journal', label: 'Journal', icon: BookOpen },
];

const MOBILE_PRIMARY_TABS: NavTab[] = ['today', 'week', 'workout', 'goals'];

export const Sidebar: React.FC = () => {
  const {
    currentUser,
    signOut,
    activeTab,
    setActiveTab,
    focusTimer,
    guideOpen,
    setGuideOpen,
    setInstallModalOpen,
  } = usePlanner();

  const [mobileMoreOpen, setMobileMoreOpen] = useState(false);

  const isSecondaryActive =
    !MOBILE_PRIMARY_TABS.includes(activeTab) || mobileMoreOpen;

  return (
    <>
      {/* Desktop Left Frosted Rail */}
      <aside className="sidebar-rail desktop-only-rail" aria-label="Primary navigation">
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
            className="sidebar-btn"
            onClick={() => setInstallModalOpen(true)}
            title="Install on Phone & PC"
          >
            <Smartphone size={17} strokeWidth={1.75} color="#7ce3ff" />
            <span style={{ color: '#9ee8ff' }}>App</span>
          </button>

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
            <SlidersHorizontal
              size={18}
              strokeWidth={activeTab === 'settings' ? 2.1 : 1.75}
            />
            <span>Settings</span>
          </button>

          <button
            type="button"
            className="sidebar-btn"
            onClick={() => signOut()}
            title={currentUser ? `Sign out (${currentUser.name})` : 'Sign out'}
            style={{ opacity: 0.8 }}
          >
            <LogOut size={17} strokeWidth={1.75} />
            <span>{currentUser?.isDemo ? 'Exit' : 'Sign out'}</span>
          </button>
        </div>
      </aside>

      {/* Mobile Native Bottom Tab Bar */}
      <nav className="mobile-bottom-bar" aria-label="Mobile navigation">
        {MOBILE_PRIMARY_TABS.map((tabId) => {
          const item = TOP_ITEMS.find((t) => t.id === tabId)!;
          const Icon = item.icon;
          const isActive = activeTab === tabId && !mobileMoreOpen;
          return (
            <button
              key={tabId}
              type="button"
              className={`mobile-tab-btn ${isActive ? 'active' : ''}`}
              onClick={() => {
                setActiveTab(tabId);
                setMobileMoreOpen(false);
              }}
            >
              <Icon size={20} strokeWidth={isActive ? 2.2 : 1.8} />
              <span>{item.label}</span>
            </button>
          );
        })}

        <button
          type="button"
          className={`mobile-tab-btn ${isSecondaryActive ? 'active' : ''}`}
          onClick={() => setMobileMoreOpen((v) => !v)}
        >
          {mobileMoreOpen ? <X size={20} /> : <Menu size={20} />}
          <span>More</span>
        </button>
      </nav>

      {/* Mobile "More" Bottom Sheet Drawer */}
      {mobileMoreOpen && (
        <div
          className="mobile-more-backdrop"
          onClick={() => setMobileMoreOpen(false)}
        >
          <div
            className="glass-card-deep mobile-more-sheet fade-in-view"
            onClick={(e) => e.stopPropagation()}
          >
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(3, 1fr)',
                gap: 10,
              }}
            >
              {(
                [
                  { id: 'habits' as NavTab, label: 'Habits', icon: CheckCircle2 },
                  { id: 'focus' as NavTab, label: 'Focus', icon: Timer },
                  { id: 'journal' as NavTab, label: 'Journal', icon: BookOpen },
                  { id: 'settings' as NavTab, label: 'Settings', icon: SlidersHorizontal },
                ]
              ).map(({ id, label, icon: Icon }) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => {
                    setActiveTab(id);
                    setMobileMoreOpen(false);
                  }}
                  style={{
                    padding: '14px 8px',
                    borderRadius: 14,
                    background:
                      activeTab === id
                        ? 'rgba(86, 240, 190, 0.2)'
                        : 'rgba(255,255,255,0.06)',
                    border:
                      activeTab === id
                        ? '1px solid rgba(94, 244, 196, 0.45)'
                        : '1px solid rgba(255,255,255,0.09)',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    gap: 6,
                    fontSize: 12.5,
                    fontWeight: 500,
                  }}
                >
                  <Icon size={20} />
                  <span>{label}</span>
                </button>
              ))}

              <button
                type="button"
                onClick={() => {
                  setMobileMoreOpen(false);
                  setInstallModalOpen(true);
                }}
                style={{
                  padding: '14px 8px',
                  borderRadius: 14,
                  background: 'rgba(66, 196, 255, 0.14)',
                  border: '1px solid rgba(102, 212, 255, 0.34)',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  gap: 6,
                  fontSize: 12.5,
                  fontWeight: 500,
                  color: '#bdf0ff',
                }}
              >
                <Smartphone size={20} />
                <span>Install App</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setMobileMoreOpen(false);
                  setGuideOpen(true);
                }}
                style={{
                  padding: '14px 8px',
                  borderRadius: 14,
                  background: 'rgba(255,255,255,0.06)',
                  border: '1px solid rgba(255,255,255,0.09)',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  gap: 6,
                  fontSize: 12.5,
                  fontWeight: 500,
                }}
              >
                <HelpCircle size={20} />
                <span>Guide</span>
              </button>
            </div>

            <button
              type="button"
              onClick={() => {
                setMobileMoreOpen(false);
                signOut();
              }}
              style={{
                width: '100%',
                padding: '11px',
                borderRadius: 12,
                background: 'rgba(248, 113, 113, 0.14)',
                border: '1px solid rgba(248, 113, 113, 0.28)',
                color: '#fca5a5',
                fontSize: 13.5,
                fontWeight: 500,
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 7,
              }}
            >
              <LogOut size={15} />
              <span>{currentUser?.isDemo ? 'Exit demo' : 'Sign out'}</span>
            </button>
          </div>
        </div>
      )}
    </>
  );
};
