import React, { useEffect, useMemo, useState } from 'react';
import { AlertBanner } from './components/AlertBanner';
import { CalendarView } from './components/calendar/CalendarView';
import { AppHeader, NAV_ITEMS } from './components/layout/AppHeader';
import { SettingsModal } from './components/layout/SettingsModal';
import { MistakesView } from './components/mistakes/MistakesView';
import { Phase2View } from './components/plan/Phase2View';
import { SyllabusView } from './components/syllabus/SyllabusView';
import { TodayView } from './components/today/TodayView';
import { DAY_PLANS, GATE_EXAM_DATE, GOAPS_ALERT } from './data/gateSchedule';
import { useAuth } from './hooks/useAuth';
import { describeSync, useCloudSync } from './hooks/useCloudSync';
import { useGateStore } from './hooks/useGateStore';
import { useTheme } from './hooks/useTheme';
import { ViewId } from './types';
import { daysUntil, getTodayISO } from './utils/date';

function clampToSprint(date: string): string {
  const first = DAY_PLANS[0].date;
  const last = DAY_PLANS[DAY_PLANS.length - 1].date;
  if (date < first) return first;
  if (date > last) return last;
  return DAY_PLANS.some((plan) => plan.date === date) ? date : first;
}

function isTypingTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  const tag = target.tagName.toLowerCase();
  return tag === 'input' || tag === 'textarea' || tag === 'select' || target.isContentEditable;
}

export const App: React.FC = () => {
  const store = useGateStore();
  const auth = useAuth();
  const cloud = useCloudSync(auth.user, store.state, store.actions.importState);
  const { theme, setTheme } = useTheme();

  const [activeView, setActiveView] = useState<ViewId>('today');
  const [selectedDate, setSelectedDate] = useState<string>(() => clampToSprint(getTodayISO()));
  const [dataOpen, setDataOpen] = useState(false);

  const daysToExam = useMemo(() => daysUntil(GATE_EXAM_DATE), []);

  const showGoapsAlert =
    !store.state.alertDismissed && getTodayISO() <= GOAPS_ALERT.lastVisibleDate;

  const jumpToToday = () => {
    setSelectedDate(clampToSprint(getTodayISO()));
    setActiveView('today');
  };

  const openDate = (date: string) => {
    setSelectedDate(clampToSprint(date));
    setActiveView('today');
  };

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.metaKey || event.ctrlKey || event.altKey) return;
      if (isTypingTarget(event.target)) return;

      if (event.key === 'Escape' && dataOpen) {
        setDataOpen(false);
        return;
      }

      if (dataOpen) return;

      const index = ['1', '2', '3', '4', '5'].indexOf(event.key);
      if (index !== -1) {
        event.preventDefault();
        setActiveView(NAV_ITEMS[index].id);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [dataOpen]);

  const syncLabel = describeSync(cloud.status, cloud.lastSyncedAt);

  return (
    <div className="min-h-screen bg-canvas">
      <AppHeader
        activeView={activeView}
        onSelectView={setActiveView}
        onOpenData={() => setDataOpen(true)}
        daysToExam={daysToExam}
        theme={theme}
        onSetTheme={setTheme}
        signedIn={Boolean(auth.email)}
        syncStatus={cloud.status}
        syncLabel={syncLabel}
      />

      <main className="mx-auto w-full max-w-ledger px-5 pb-24 pt-5 sm:px-6 md:pb-16 md:pt-7">
        <AlertBanner visible={showGoapsAlert} onDismiss={store.actions.dismissAlert} />

        {activeView === 'today' && (
          <TodayView
            store={store}
            selectedDate={selectedDate}
            onChangeDate={setSelectedDate}
            onJumpToToday={jumpToToday}
            onOpenPhase2={() => setActiveView('phase2')}
          />
        )}

        {activeView === 'calendar' && (
          <CalendarView
            store={store}
            onSelectDate={openDate}
            onOpenPhase2={() => setActiveView('phase2')}
          />
        )}

        {activeView === 'syllabus' && <SyllabusView store={store} />}

        {activeView === 'mistakes' && <MistakesView store={store} />}

        {activeView === 'phase2' && <Phase2View store={store} />}
      </main>

      <SettingsModal
        open={dataOpen}
        onClose={() => setDataOpen(false)}
        state={store.state}
        onImport={store.actions.importState}
        onReset={store.actions.resetProgress}
        theme={theme}
        onSetTheme={setTheme}
        account={{
          configured: auth.configured,
          email: auth.email,
          loading: auth.loading,
          status: cloud.status,
          lastSyncedAt: cloud.lastSyncedAt,
          error: cloud.error,
          onSignIn: auth.signIn,
          onSignUp: auth.signUp,
          onSignOut: () => void auth.signOut(),
          onSyncNow: cloud.syncNow,
        }}
      />
    </div>
  );
};

export default App;
