import React from 'react';
import {
  CalendarDays,
  Flag,
  GraduationCap,
  LayoutDashboard,
  NotebookPen,
  Settings,
  Timer,
} from 'lucide-react';
import { ViewId } from '../../types';

interface NavItem {
  id: ViewId;
  label: string;
  shortLabel: string;
  shortcut: string;
  icon: React.ComponentType<{ className?: string }>;
}

export const NAV_ITEMS: NavItem[] = [
  { id: 'today', label: 'Today', shortLabel: 'Today', shortcut: '1', icon: LayoutDashboard },
  { id: 'calendar', label: 'December Sprint', shortLabel: 'Sprint', shortcut: '2', icon: CalendarDays },
  { id: 'syllabus', label: 'Marks Blueprint', shortLabel: 'Marks', shortcut: '3', icon: GraduationCap },
  { id: 'mistakes', label: 'Mistakes & Mocks', shortLabel: 'Log', shortcut: '4', icon: NotebookPen },
  { id: 'phase2', label: 'Phase 2 Plan', shortLabel: 'Phase 2', shortcut: '5', icon: Flag },
];

interface NavigationProps {
  activeView: ViewId;
  onSelectView: (view: ViewId) => void;
  onOpenSettings: () => void;
  daysToExam: number;
}

export const DesktopSidebar: React.FC<NavigationProps> = ({
  activeView,
  onSelectView,
  onOpenSettings,
  daysToExam,
}) => (
  <aside className="hidden md:flex md:w-60 md:shrink-0 md:flex-col md:border-r md:border-zinc-800/80 md:bg-[#09090b]">
    <div className="flex h-16 flex-col justify-center px-4">
      <div className="flex items-center gap-2.5">
        <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-emerald-500/30 bg-emerald-500/10">
          <GraduationCap className="h-4 w-4 text-emerald-400" />
        </div>
        <div>
          <div className="text-sm font-semibold leading-tight tracking-tight text-zinc-100">
            GATE 2027
          </div>
          <div className="font-mono text-[10px] uppercase tracking-wider text-zinc-500">
            War Room
          </div>
        </div>
      </div>
    </div>

    <div className="mx-3 mb-3 rounded-xl border border-emerald-500/20 bg-emerald-500/[0.06] px-3.5 py-2.5">
      <div className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-wider text-emerald-400/90">
        <Timer className="h-3 w-3" />
        Exam countdown
      </div>
      <div className="mt-0.5 flex items-baseline gap-1.5">
        <span className="font-mono text-2xl font-bold text-emerald-400">
          {Math.max(0, daysToExam)}
        </span>
        <span className="font-mono text-[11px] text-zinc-400">days</span>
      </div>
      <div className="font-mono text-[10px] text-zinc-500">Sat, Feb 6 2027</div>
    </div>

    <nav className="flex-1 space-y-0.5 px-2.5">
      {NAV_ITEMS.map((item) => {
        const Icon = item.icon;
        const active = activeView === item.id;
        return (
          <button
            key={item.id}
            type="button"
            onClick={() => onSelectView(item.id)}
            className={`group flex w-full items-center justify-between rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
              active
                ? 'bg-zinc-900 text-zinc-100'
                : 'text-zinc-400 hover:bg-zinc-900/50 hover:text-zinc-200'
            }`}
          >
            <span className="flex items-center gap-2.5">
              <Icon
                className={`h-4 w-4 ${active ? 'text-emerald-400' : 'text-zinc-500 group-hover:text-zinc-300'}`}
              />
              {item.label}
            </span>
            <kbd className={`font-mono text-[10px] ${active ? 'text-zinc-500' : 'text-zinc-600'}`}>
              {item.shortcut}
            </kbd>
          </button>
        );
      })}
    </nav>

    <div className="border-t border-zinc-800/80 p-2.5">
      <button
        type="button"
        onClick={onOpenSettings}
        className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium text-zinc-400 transition-colors hover:bg-zinc-900/60 hover:text-zinc-200"
      >
        <Settings className="h-3.5 w-3.5 text-zinc-500" />
        Backup & Settings
      </button>
    </div>
  </aside>
);

export const MobileHeaderAndTabs: React.FC<NavigationProps> = ({
  activeView,
  onSelectView,
  onOpenSettings,
  daysToExam,
}) => (
  <>
    <header className="sticky top-0 z-30 flex items-center justify-between border-b border-zinc-800/80 bg-[#09090b]/95 px-4 py-2.5 backdrop-blur md:hidden">
      <div className="flex items-center gap-2.5">
        <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-emerald-500/30 bg-emerald-500/10">
          <GraduationCap className="h-4 w-4 text-emerald-400" />
        </div>
        <div>
          <div className="text-sm font-semibold leading-tight text-zinc-100">GATE 2027</div>
          <div className="font-mono text-[10px] uppercase tracking-wider text-zinc-500">War Room</div>
        </div>
      </div>

      <div className="flex items-center gap-2">
        <div className="rounded-lg border border-emerald-500/25 bg-emerald-500/[0.07] px-2.5 py-1 text-right">
          <div className="font-mono text-base font-bold leading-none text-emerald-400">
            {Math.max(0, daysToExam)}
          </div>
          <div className="font-mono text-[9px] uppercase tracking-wider text-zinc-500">days</div>
        </div>
        <button
          type="button"
          onClick={onOpenSettings}
          className="rounded-lg border border-zinc-800 bg-[#18181b] p-2 text-zinc-300"
          aria-label="Open settings"
        >
          <Settings className="h-4 w-4" />
        </button>
      </div>
    </header>

    <nav className="fixed bottom-0 left-0 right-0 z-30 border-t border-zinc-800/80 bg-[#09090b]/95 pb-[env(safe-area-inset-bottom)] backdrop-blur md:hidden">
      <div className="grid grid-cols-5">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const active = activeView === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectView(item.id)}
              className={`flex min-h-[52px] flex-col items-center justify-center gap-1 text-[10px] font-medium transition-colors ${
                active ? 'text-emerald-400' : 'text-zinc-500'
              }`}
            >
              <Icon className="h-[18px] w-[18px]" />
              <span>{item.shortLabel}</span>
            </button>
          );
        })}
      </div>
    </nav>
  </>
);
