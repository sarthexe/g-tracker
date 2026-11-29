import React, { useEffect, useMemo, useState } from 'react';
import { AlertBanner } from './components/AlertBanner';
import { CalendarView } from './components/calendar/CalendarView';
import { DesktopSidebar, MobileHeaderAndTabs, NAV_ITEMS } from './components/layout/Navigation';
import { SettingsModal } from './components/layout/SettingsModal';
import { MistakesView } from './components/mistakes/MistakesView';
import { Phase2View } from './components/plan/Phase2View';
import { SyllabusView } from './components/syllabus/SyllabusView';
import { TodayView } from './components/today/TodayView';
import { DAY_PLANS, GATE_EXAM_DATE, GOAPS_ALERT } from './data/gateSchedule';
import { useGateStore } from './hooks/useGateStore';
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
  const [activeView, setActiveView] = useState<ViewId>('today');
  const [selectedDate, setSelectedDate] = useState<string>(() => clampToSprint(getTodayISO()));
  const [settingsOpen, setSettingsOpen] = useState(false);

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

  // Keyboard shortcuts: 1–5 switch views, Esc closes the modal.
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.metaKey || event.ctrlKey || event.altKey) return;
      if (isTypingTarget(event.target)) return;

      if (event.key === 'Escape' && settingsOpen) {
        setSettingsOpen(false);
        return;
      }

      if (settingsOpen) return;

      const index = ['1', '2', '3', '4', '5'].indexOf(event.key);
      if (index !== -1) {
        event.preventDefault();
        setActiveView(NAV_ITEMS[index].id);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [settingsOpen]);

  const navProps = {
    activeView,
    onSelectView: setActiveView,
    onOpenSettings: () => setSettingsOpen(true),
    daysToExam,
  };

  return (
    <div className="flex min-h-screen flex-col bg-[#09090b] text-zinc-100 md:flex-row">
      <DesktopSidebar {...navProps} />
      <MobileHeaderAndTabs {...navProps} />

      <main className="flex-1 overflow-x-hidden px-4 pb-24 pt-5 sm:px-6 md:px-8 md:pb-12 md:pt-7">
        <div className="mx-auto w-full max-w-3xl">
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
            <CalendarView store={store} onSelectDate={openDate} />
          )}

          {activeView === 'syllabus' && <SyllabusView store={store} />}

          {activeView === 'mistakes' && <MistakesView store={store} />}

          {activeView === 'phase2' && <Phase2View store={store} />}
        </div>
      </main>

      <SettingsModal
        open={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        state={store.state}
        onImport={store.actions.importState}
        onReset={store.actions.resetProgress}
      />
    </div>
  );
};

export default App;
