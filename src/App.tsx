import React from 'react';
import { Cloud, CloudOff, RefreshCw, Smartphone, Sparkles } from 'lucide-react';
import { PlannerProvider, usePlanner } from './store/usePlannerStore';
import { AuroraBackground } from './components/AuroraBackground';
import { AuthScreen } from './components/AuthScreen';
import { OnboardingModal } from './components/OnboardingModal';
import { GuideModal } from './components/GuideModal';
import { SpotlightTour } from './components/SpotlightTour';
import { InstallAppModal } from './components/InstallAppModal';
import { Sidebar } from './components/Sidebar';
import { TodayView } from './components/TodayView';
import { WeekView } from './components/WeekView';
import { GoalsView } from './components/GoalsView';
import { HabitsView } from './components/HabitsView';
import { WorkoutView } from './components/WorkoutView';
import { FocusView } from './components/FocusView';
import { JournalView } from './components/JournalView';
import { SettingsView } from './components/SettingsView';

const PlannerShell: React.FC = () => {
  const {
    currentUser,
    authLoading,
    syncStatus,
    signOut,
    state,
    activeTab,
    setInstallModalOpen,
  } = usePlanner();

  if (authLoading) {
    return (
      <div className="app-shell">
        <AuroraBackground theme={state.settings.auroraTheme} />
        <div
          style={{
            position: 'relative',
            zIndex: 20,
            width: '100%',
            height: '100%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 10,
            fontSize: 15,
            color: 'rgba(232, 248, 244, 0.85)',
          }}
        >
          <Sparkles size={18} color="#56f0be" />
          <span>Connecting Aurora…</span>
        </div>
      </div>
    );
  }

  if (!currentUser) {
    return (
      <div className="app-shell">
        <AuroraBackground theme={state.settings.auroraTheme} />
        <AuthScreen />
        <InstallAppModal />
      </div>
    );
  }

  return (
    <div className="app-shell">
      <AuroraBackground theme={state.settings.auroraTheme} />
      <Sidebar />
      <main className="main-viewport">
        {/* Top-right status pill: Demo Mode OR Live Phone & PC Cloud Sync */}
        <div className="top-status-bar">
          {currentUser.isDemo ? (
            <div className="top-status-pill">
              <Sparkles size={13} color="#56f0be" />
              <span style={{ color: 'rgba(232, 248, 244, 0.9)' }}>
                Demo · Sample data
              </span>
              <button
                type="button"
                onClick={() => signOut()}
                className="pill-white-btn"
                style={{ padding: '4px 11px', fontSize: 11.5 }}
              >
                Create account
              </button>
            </div>
          ) : (
            <button
              type="button"
              className="top-status-pill"
              onClick={() => setInstallModalOpen(true)}
              title="Real-time cloud sync status — click to install on Phone & PC"
            >
              {syncStatus === 'syncing' ? (
                <RefreshCw size={13} color="#7ce3ff" className="spin-icon" />
              ) : syncStatus === 'offline' ? (
                <CloudOff size={13} color="#fbbf24" />
              ) : (
                <Cloud size={13} color="#56f0be" />
              )}
              <span
                style={{
                  color:
                    syncStatus === 'offline'
                      ? '#fde68a'
                      : 'rgba(232, 248, 244, 0.9)',
                }}
              >
                {syncStatus === 'syncing'
                  ? 'Syncing…'
                  : syncStatus === 'offline'
                    ? 'Offline'
                    : 'Synced'}
              </span>
              <span
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 4,
                  padding: '3px 9px',
                  borderRadius: 999,
                  background: 'rgba(66, 196, 255, 0.16)',
                  color: '#bdf0ff',
                  fontSize: 11.5,
                  fontWeight: 500,
                }}
              >
                <Smartphone size={11} />
                <span>Phone & PC</span>
              </span>
            </button>
          )}
        </div>

        {activeTab === 'today' && <TodayView />}
        {activeTab === 'week' && <WeekView />}
        {activeTab === 'goals' && <GoalsView />}
        {activeTab === 'habits' && <HabitsView />}
        {activeTab === 'workout' && <WorkoutView />}
        {activeTab === 'focus' && <FocusView />}
        {activeTab === 'journal' && <JournalView />}
        {activeTab === 'settings' && <SettingsView />}
      </main>

      {!currentUser.isDemo && !state.hasCompletedOnboarding && (
        <OnboardingModal />
      )}
      <GuideModal />
      <SpotlightTour />
      <InstallAppModal />
    </div>
  );
};

export function App() {
  return (
    <PlannerProvider>
      <PlannerShell />
    </PlannerProvider>
  );
}

export default App;
