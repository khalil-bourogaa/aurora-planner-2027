import React from 'react';
import { PlannerProvider, usePlanner } from './store/usePlannerStore';
import { AuroraBackground } from './components/AuroraBackground';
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
  const { state, activeTab } = usePlanner();

  return (
    <div className="app-shell">
      <AuroraBackground theme={state.settings.auroraTheme} />
      <Sidebar />
      <main className="main-viewport">
        {activeTab === 'today' && <TodayView />}
        {activeTab === 'week' && <WeekView />}
        {activeTab === 'goals' && <GoalsView />}
        {activeTab === 'habits' && <HabitsView />}
        {activeTab === 'workout' && <WorkoutView />}
        {activeTab === 'focus' && <FocusView />}
        {activeTab === 'journal' && <JournalView />}
        {activeTab === 'settings' && <SettingsView />}
      </main>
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
