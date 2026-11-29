import React from 'react';
import {
  CalendarDays,
  ChevronRight,
  Flag,
  GraduationCap,
  LayoutDashboard,
  NotebookPen,
  Settings,
  Sun,
  Moon,
} from 'lucide-react';
import { ViewId } from '../../types';
import { Theme } from '../../hooks/useTheme';

interface NavItem {
  id: ViewId;
  label: string;
  shortLabel: string;
  icon: React.ComponentType<{ className?: string }>;
}

export const NAV_ITEMS: NavItem[] = [
  { id: 'today', label: 'Today', shortLabel: 'Today', icon: LayoutDashboard },
  { id: 'calendar', label: 'Sprint', shortLabel: 'Sprint', icon: CalendarDays },
  { id: 'syllabus', label: 'Syllabus', shortLabel: 'Syllabus', icon: GraduationCap },
  { id: 'mistakes', label: 'Log', shortLabel: 'Log', icon: NotebookPen },
  { id: 'phase2', label: 'Phase 2', shortLabel: 'Phase 2', icon: Flag },
];

/** The mobile bar intentionally carries four tabs; Phase 2 lives behind the phase pill. */
export const MOBILE_TABS = NAV_ITEMS.slice(0, 4);

interface AppHeaderProps {
  activeView: ViewId;
  onSelectView: (view: ViewId) => void;
  onOpenSettings: () => void;
  onOpenPhase2: () => void;
  daysToExam: number;
  theme: Theme;
  onToggleTheme: () => void;
  phaseLabel: string;
}

export const AppHeader: React.FC<AppHeaderProps> = ({
  activeView,
  onSelectView,
  onOpenSettings,
  onOpenPhase2,
  daysToExam,
  theme,
  onToggleTheme,
  phaseLabel,
}) => {
  return (
    <>
      <header
        className="sticky top-0 z-40 border-b border-hairline backdrop-blur-xl"
        style={{ backgroundColor: 'var(--nav-bg)' }}
      >
        <div className="mx-auto flex h-14 w-full max-w-workspace items-center gap-2 px-4 sm:px-6">
          <div className="flex shrink-0 items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-[10px] border border-hairline bg-accent-soft">
              <GraduationCap className="h-[17px] w-[17px] text-accent" />
            </div>
            <div className="hidden min-[360px]:block">
              <div className="text-[13px] font-bold leading-tight tracking-[-0.02em] text-ink">
                GATE <span className="hidden sm:inline">2027</span>
                <span className="sm:hidden">&apos;27</span>
              </div>
              <div className="text-[9.5px] font-semibold uppercase tracking-[0.12em] text-faint">
                War Room
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={onOpenPhase2}
            className="smooth ml-1 hidden min-h-[32px] items-center gap-1 whitespace-nowrap rounded-full border border-hairline bg-inset px-2.5 text-[11px] font-semibold text-muted hover:text-ink active:scale-[0.97] md:inline-flex"
            aria-label="Open Phase 2 plan"
          >
            <span className="h-1.5 w-1.5 rounded-full bg-accent" />
            <span>{phaseLabel}</span>
            <ChevronRight className="h-3 w-3 text-faint" />
          </button>

          <nav className="mx-auto hidden items-center gap-0.5 rounded-control border border-hairline bg-inset p-1 md:flex">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const active = activeView === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSelectView(item.id)}
                  aria-current={active ? 'page' : undefined}
                  className={`smooth inline-flex min-h-[36px] items-center gap-1.5 rounded-[9px] px-2.5 text-[12.5px] font-semibold active:scale-[0.97] ${
                    active
                      ? 'bg-card text-ink shadow-sm'
                      : 'text-muted hover:text-ink'
                  }`}
                >
                  <Icon className={`h-[15px] w-[15px] ${active ? 'text-accent' : 'text-faint'}`} />
                  {item.label}
                </button>
              );
            })}
          </nav>

          <div className="ml-auto flex shrink-0 items-center gap-1.5">
            <div
              className="flex items-baseline gap-1 rounded-control border border-hairline bg-inset px-2.5 py-1.5"
              title="Days until GATE 2027 (Feb 6)"
            >
              <span className="num text-[15px] font-bold leading-none text-ink">
                {Math.max(0, daysToExam)}
              </span>
              <span className="text-[9.5px] font-semibold uppercase tracking-[0.08em] text-faint">
                d
              </span>
            </div>
            <button
              type="button"
              onClick={onToggleTheme}
              className="icon-btn"
              aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
              title={theme === 'dark' ? 'Light mode' : 'Dark mode'}
            >
              {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>
            <button
              type="button"
              onClick={onOpenSettings}
              className="icon-btn"
              aria-label="Backup and settings"
              title="Backup & settings"
            >
              <Settings className="h-4 w-4" />
            </button>
          </div>
        </div>
      </header>

      <nav
        className="fixed bottom-0 left-0 right-0 z-40 border-t border-hairline backdrop-blur-xl md:hidden"
        style={{ backgroundColor: 'var(--nav-bg)', paddingBottom: 'env(safe-area-inset-bottom)' }}
      >
        <div className="mx-auto grid max-w-md grid-cols-4">
          {MOBILE_TABS.map((item) => {
            const Icon = item.icon;
            const active = activeView === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectView(item.id)}
                aria-current={active ? 'page' : undefined}
                className={`smooth flex min-h-[56px] flex-col items-center justify-center gap-1 text-[10.5px] font-semibold active:scale-[0.97] ${
                  active ? 'text-accent' : 'text-muted'
                }`}
              >
                <Icon className="h-[19px] w-[19px]" />
                {item.shortLabel}
              </button>
            );
          })}
        </div>
      </nav>
    </>
  );
};
