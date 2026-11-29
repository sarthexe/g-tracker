import React from 'react';
import { CalendarDays, LayoutDashboard, NotebookPen, PenLine } from 'lucide-react';
import { ViewId } from '../../types';
import { Theme } from '../../hooks/useTheme';
import { SyncStatus } from '../../hooks/useCloudSync';

interface NavItem {
  id: ViewId;
  label: string;
  mobileLabel: string;
  icon: React.ComponentType<{ className?: string }>;
}

export const NAV_ITEMS: NavItem[] = [
  { id: 'today', label: 'Today', mobileLabel: 'Today', icon: LayoutDashboard },
  { id: 'calendar', label: 'December', mobileLabel: 'December', icon: CalendarDays },
  { id: 'syllabus', label: 'Blueprint', mobileLabel: 'Blueprint', icon: PenLine },
  { id: 'mistakes', label: 'Log', mobileLabel: 'Log', icon: NotebookPen },
  { id: 'phase2', label: 'Phase 2', mobileLabel: 'Phase 2', icon: PenLine },
];

export const MOBILE_TABS = NAV_ITEMS.slice(0, 4);

interface AppHeaderProps {
  activeView: ViewId;
  onSelectView: (view: ViewId) => void;
  onOpenData: () => void;
  daysToExam: number;
  theme: Theme;
  onSetTheme: (theme: Theme) => void;
  signedIn: boolean;
  syncStatus: SyncStatus;
  syncLabel: string;
}

const SYNC_DOT: Record<SyncStatus, string> = {
  disabled: 'bg-muted',
  'signed-out': 'bg-muted',
  idle: 'border border-ink',
  syncing: 'border border-ink',
  synced: 'bg-ink',
  error: 'bg-accent',
};

export const AppHeader: React.FC<AppHeaderProps> = ({
  activeView,
  onSelectView,
  onOpenData,
  daysToExam,
  theme,
  onSetTheme,
  signedIn,
  syncStatus,
  syncLabel,
}) => (
  <>
    <header className="sticky top-0 z-40 bg-canvas">
      <div className="mx-auto flex h-12 w-full max-w-ledger items-center justify-between gap-3 px-5 sm:px-6">
        <span className="flex shrink-0 items-baseline gap-2 whitespace-nowrap">
          <span className="num text-[11px] font-medium uppercase tracking-[0.08em] text-ink">
            G-Tracker
          </span>
          <span className="num hidden text-[11px] uppercase tracking-[0.08em] text-muted min-[380px]:inline">
            / GATE CSE ’27
          </span>
        </span>

        <div className="flex shrink-0 items-center gap-3">
          <span className="num text-[11px] uppercase tracking-[0.08em] text-secondary">
            {Math.max(0, daysToExam)}D LEFT
          </span>

          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => onSetTheme('paper')}
              aria-pressed={theme === 'paper'}
              className={`num inline-flex h-9 items-center px-1 text-[11px] uppercase tracking-[0.08em] ${
                theme === 'paper' ? 'font-semibold text-ink' : 'text-muted hover:text-secondary'
              }`}
            >
              Paper
            </button>
            <span className="num text-[11px] text-rule">/</span>
            <button
              type="button"
              onClick={() => onSetTheme('ink')}
              aria-pressed={theme === 'ink'}
              className={`num inline-flex h-9 items-center px-1 text-[11px] uppercase tracking-[0.08em] ${
                theme === 'ink' ? 'font-semibold text-ink' : 'text-muted hover:text-secondary'
              }`}
            >
              Ink
            </button>
          </div>

          <button
            type="button"
            onClick={onOpenData}
            title={signedIn ? syncLabel : 'Backup, sync and settings'}
            className="num inline-flex h-9 items-center gap-1.5 px-1 text-[11px] uppercase tracking-[0.08em] text-secondary hover:text-ink"
          >
            Data
            {signedIn && (
              <span aria-hidden className={`h-1.5 w-1.5 rounded-full ${SYNC_DOT[syncStatus]}`} />
            )}
          </button>
        </div>
      </div>

      <div className="rule-b" />

      <nav className="mx-auto hidden w-full max-w-ledger items-center gap-7 border-b border-rule px-5 sm:px-6 md:flex">
        {NAV_ITEMS.map((item) => {
          const active = activeView === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectView(item.id)}
              aria-current={active ? 'page' : undefined}
              className={`-mb-px border-b-2 py-2.5 text-[13px] transition-colors duration-150 ease-out ${
                active
                  ? 'border-accent font-medium text-ink'
                  : 'border-transparent text-secondary hover:text-ink'
              }`}
            >
              {item.label}
            </button>
          );
        })}
        <span className="num ml-auto text-[10.5px] uppercase tracking-[0.08em] text-muted">
          IST ledger
        </span>
      </nav>
    </header>

    <nav
      className="fixed bottom-0 left-0 right-0 z-40 border-t border-rule bg-canvas md:hidden"
      style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}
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
              className={`flex min-h-[56px] flex-col items-center justify-center gap-1 text-[10.5px] ${
                active ? 'font-medium text-ink' : 'text-muted'
              }`}
            >
              <Icon className="h-[18px] w-[18px]" />
              {item.mobileLabel}
            </button>
          );
        })}
      </div>
    </nav>
  </>
);
