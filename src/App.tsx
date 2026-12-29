import React from 'react';
import { Sparkles } from 'lucide-react';
import { PlannerProvider, usePlanner } from './store/usePlannerStore';
import { AuroraBackground } from './components/AuroraBackground';
import { AuthScreen } from './components/AuthScreen';
import { OnboardingModal } from './components/OnboardingModal';
import { GuideModal } from './components/GuideModal';
import { SpotlightTour } from './components/SpotlightTour';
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
  const { currentUser, signOut, state, activeTab } = usePlanner();

  if (!currentUser) {
    return (
      <div className="app-shell">
        <AuroraBackground theme={state.settings.auroraTheme} />
        <AuthScreen />
      </div>
    );
  }

  return (
    <div className="app-shell">
      <AuroraBackground theme={state.settings.auroraTheme} />
      <Sidebar />
      <main className="main-viewport">
        {/* Clear labeled Demo Mode banner so sample data is never confused with real user activity */}
        {currentUser.isDemo && (
          <div
            style={{
              position: 'fixed',
              top: 18,
              right: 28,
              zIndex: 40,
              display: 'inline-flex',
              alignItems: 'center',
              gap: 10,
              padding: '7px 8px 7px 14px',
              borderRadius: 999,
              background: 'rgba(13, 22, 26, 0.76)',
              backdropFilter: 'blur(18px)',
              border: '1px solid rgba(94, 244, 196, 0.36)',
              boxShadow: '0 8px 26px rgba(0, 0, 0, 0.35)',
              fontSize: 12.5,
            }}
          >
            <Sparkles size={13} color="#56f0be" />
            <span style={{ color: 'rgba(232, 248, 244, 0.9)' }}>
              Demo mode · Sample data
            </span>
            <button
              type="button"
              onClick={signOut}
              className="pill-white-btn"
              style={{ padding: '5px 12px', fontSize: 12 }}
            >
              Create my account
            </button>
          </div>
        )}

        {activeTab === 'today' && <TodayView />}
        {activeTab === 'week' && <WeekView />}
        {activeTab === 'goals' && <GoalsView />}
        {activeTab === 'habits' && <HabitsView />}
        {activeTab === 'workout' && <WorkoutView />}
        {activeTab === 'focus' && <FocusView />}
        {activeTab === 'journal' && <JournalView />}
        {activeTab === 'settings' && <SettingsView />}
      </main>

      {!currentUser.isDemo && !state.hasCompletedOnboarding && <OnboardingModal />}
      <GuideModal />
      <SpotlightTour />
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
