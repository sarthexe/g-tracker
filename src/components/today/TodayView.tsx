import React from 'react';
import {
  AlertTriangle,
  Calculator,
  Check,
  ChevronLeft,
  ChevronRight,
  Crosshair,
  Gauge,
  Minus,
  Sparkles,
  Target,
} from 'lucide-react';
import { DAY_PLANS, getWeekMeta, SPRINT_START_DATE } from '../../data/gateSchedule';
import { BACKLOG_RULE, CALCULATOR_RULE } from '../../data/gateSyllabus';
import { GateStore } from '../../hooks/useGateStore';
import { AccuracyTag } from '../../types';
import { formatLongDate, formatShortDate, getTodayISO } from '../../utils/date';
import { getBacklogDays, getProgress, getSprintDayNumber, resolveBlocks } from '../../utils/selectors';

interface TodayViewProps {
  store: GateStore;
  selectedDate: string;
  onChangeDate: (date: string) => void;
  onJumpToToday: () => void;
  onOpenPhase2: () => void;
}

const ACCURACY_META: Record<AccuracyTag, { label: string; className: string }> = {
  untagged: {
    label: 'Tag accuracy',
    className: 'border-zinc-800 bg-zinc-950 text-zinc-400 hover:text-zinc-200',
  },
  high: {
    label: 'Accurate',
    className: 'border-emerald-500/40 bg-emerald-500/15 text-emerald-300',
  },
  mixed: {
    label: 'Mixed',
    className: 'border-amber-500/40 bg-amber-500/15 text-amber-300',
  },
  low: {
    label: 'Guessed / weak',
    className: 'border-rose-500/40 bg-rose-500/15 text-rose-300',
  },
};

export const TodayView: React.FC<TodayViewProps> = ({
  store,
  selectedDate,
  onChangeDate,
  onJumpToToday,
  onOpenPhase2,
}) => {
  const today = getTodayISO();
  const plan = DAY_PLANS.find((item) => item.date === selectedDate);
  const backlog = getBacklogDays(store.state, today);

  const shiftDay = (delta: number) => {
    const index = DAY_PLANS.findIndex((item) => item.date === selectedDate);
    const nextIndex = Math.min(DAY_PLANS.length - 1, Math.max(0, index + delta));
    const nextPlan = DAY_PLANS[nextIndex];
    if (nextPlan) onChangeDate(nextPlan.date);
  };

  const isFirst = DAY_PLANS[0]?.date === selectedDate;
  const isLast = DAY_PLANS[DAY_PLANS.length - 1]?.date === selectedDate;

  if (!plan) {
    return (
      <div className="space-y-5">
        <PageHeader
          date={selectedDate}
          onPrev={() => shiftDay(-1)}
          onNext={() => shiftDay(1)}
          onJump={onJumpToToday}
          disablePrev={isFirst}
          disableNext={isLast}
        />
        <div className="war-card p-6 text-center">
          <Crosshair className="mx-auto h-7 w-7 text-zinc-600" />
          <h2 className="mt-2 text-sm font-medium text-zinc-200">
            No December sprint plan for this date
          </h2>
          <p className="mt-1 text-xs text-zinc-500">
            The seeded sprint covers {formatShortDate(SPRINT_START_DATE)} → Dec 31. January onwards
            follows the Phase 2 mock sprint.
          </p>
          <div className="mt-4 flex flex-wrap justify-center gap-2">
            <button
              type="button"
              onClick={() => onChangeDate(DAY_PLANS[0].date)}
              className="war-btn-secondary text-xs"
            >
              Go to sprint start
            </button>
            <button type="button" onClick={onOpenPhase2} className="war-btn-primary text-xs">
              Open Phase 2 plan
            </button>
          </div>
        </div>
      </div>
    );
  }

  const week = getWeekMeta(plan.week);
  const blocks = resolveBlocks(plan);
  const progress = getProgress(store.state, plan.date);
  const completedCount = blocks.filter((block) =>
    progress.completedBlocks.includes(block.key)
  ).length;
  const dayNumber = getSprintDayNumber(plan.date);
  const pyqPct =
    plan.pyqTarget > 0 ? Math.min(100, Math.round((progress.pyqSolved / plan.pyqTarget) * 100)) : 0;
  const accuracy = ACCURACY_META[progress.accuracy];

  return (
    <div className="space-y-5">
      <PageHeader
        date={selectedDate}
        onPrev={() => shiftDay(-1)}
        onNext={() => shiftDay(1)}
        onJump={onJumpToToday}
        disablePrev={isFirst}
        disableNext={isLast}
        trailing={
          <div className="flex items-center gap-1.5">
            <span className="rounded-md border border-zinc-800 bg-zinc-950 px-2 py-1 font-mono text-[10px] text-zinc-400">
              Day {dayNumber}/33
            </span>
            {selectedDate === today && (
              <span className="rounded-md bg-emerald-500/15 px-2 py-1 font-mono text-[10px] font-medium text-emerald-300">
                TODAY
              </span>
            )}
          </div>
        }
      />

      {/* Day header card */}
      <section className="war-card overflow-hidden">
        <div className="border-b border-zinc-800/80 px-4 py-3 sm:px-5">
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-md border border-violet-500/30 bg-violet-500/10 px-2 py-0.5 font-mono text-[10px] font-medium uppercase tracking-wider text-violet-300">
              Week {plan.week}
            </span>
            <span className="text-xs text-zinc-400">{week.title}</span>
            <span className="ml-auto font-mono text-[10px] uppercase tracking-wider text-zinc-500">
              {plan.dayType === 'weekend' ? 'Weekend · 8–9 hrs' : 'Weekday · 3.5–4 hrs'}
            </span>
          </div>

          <h2 className="mt-2 text-lg font-semibold leading-snug text-zinc-100 sm:text-xl">
            {plan.subject}
          </h2>
          <p className="mt-1 text-sm leading-relaxed text-zinc-300">{plan.topic}</p>

          {plan.startNote && (
            <div className="mt-2 inline-flex items-center gap-1.5 rounded-md bg-emerald-500/10 px-2 py-1 text-[11px] font-medium text-emerald-300">
              <Sparkles className="h-3 w-3" />
              {plan.startNote}
            </div>
          )}
        </div>

        <div className="grid grid-cols-1 divide-y divide-zinc-800/70 sm:grid-cols-2 sm:divide-y-0">
          <div className="px-4 py-3 sm:border-r sm:border-zinc-800/70 sm:px-5">
            <div className="font-mono text-[10px] uppercase tracking-wider text-zinc-500">
              Deliverable
            </div>
            <p className="mt-1 text-xs leading-relaxed text-zinc-200">{plan.deliverable}</p>
          </div>
          <div className="px-4 py-3 sm:px-5">
            <div className="font-mono text-[10px] uppercase tracking-wider text-zinc-500">
              GA drill
            </div>
            <p className="mt-1 text-xs text-zinc-200">{plan.gaDrill}</p>
            <div className="mt-2 flex flex-wrap items-center gap-1.5">
              <span className="rounded border border-zinc-800 bg-zinc-950 px-1.5 py-0.5 font-mono text-[10px] text-zinc-400">
                Target {plan.pyqTarget} PYQs
              </span>
              <span className="inline-flex items-center gap-1 rounded border border-emerald-500/25 bg-emerald-500/[0.08] px-1.5 py-0.5 font-mono text-[10px] text-emerald-300">
                <Calculator className="h-2.5 w-2.5" />
                {CALCULATOR_RULE}
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Backlog guardrail */}
      {backlog.length > 1 && (
        <div className="rounded-xl border border-amber-500/30 bg-amber-500/[0.07] px-3.5 py-3">
          <div className="flex items-start gap-2.5">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
            <div>
              <div className="text-sm font-medium text-amber-200">
                Backlog breach: {backlog.length} previous days incomplete
              </div>
              <p className="mt-0.5 text-xs leading-relaxed text-amber-200/80">{BACKLOG_RULE}</p>
              <div className="mt-1.5 flex flex-wrap gap-1.5">
                {backlog.slice(0, 5).map((item) => (
                  <button
                    key={item.date}
                    type="button"
                    onClick={() => onChangeDate(item.date)}
                    className="rounded border border-amber-500/30 bg-amber-500/10 px-1.5 py-0.5 font-mono text-[10px] text-amber-200 hover:bg-amber-500/20"
                  >
                    {formatShortDate(item.date)}
                  </button>
                ))}
                {backlog.length > 5 && (
                  <span className="font-mono text-[10px] text-amber-200/70">
                    +{backlog.length - 5} more
                  </span>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Time blocks */}
      <section className="space-y-2.5">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-medium text-zinc-200">Time blocks</h3>
          <span className="font-mono text-xs text-zinc-500">
            <span className="text-emerald-400">{completedCount}</span>/{blocks.length} done
          </span>
        </div>

        <div className="space-y-2">
          {blocks.map((block) => {
            const checked = progress.completedBlocks.includes(block.key);
            return (
              <button
                key={block.key}
                type="button"
                onClick={() => store.actions.toggleBlock(plan.date, block.key)}
                className={`flex w-full items-start gap-3 rounded-xl border px-3.5 py-3 text-left transition-colors ${
                  checked
                    ? 'border-emerald-500/30 bg-emerald-500/[0.06]'
                    : 'border-zinc-800 bg-[#18181b] hover:border-zinc-700'
                }`}
              >
                <span
                  className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border transition-colors ${
                    checked
                      ? 'border-emerald-500 bg-emerald-500 text-zinc-950'
                      : 'border-zinc-700 bg-zinc-950 text-transparent'
                  }`}
                >
                  <Check className="h-3.5 w-3.5 stroke-[3]" />
                </span>

                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                    <span
                      className={`text-sm font-medium ${checked ? 'text-zinc-400' : 'text-zinc-100'}`}
                    >
                      {block.label}
                    </span>
                    <span className="font-mono text-[11px] text-zinc-500">{block.window}</span>
                    <span className="rounded bg-zinc-900 px-1.5 py-0.5 font-mono text-[10px] text-zinc-400">
                      {block.focus}
                    </span>
                  </div>
                  <p className="mt-1 text-xs leading-relaxed text-zinc-400">{block.detail}</p>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* PYQ counter */}
      <section className="war-card p-4 sm:p-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <Target className="h-4 w-4 text-emerald-400" />
              <h3 className="text-sm font-medium text-zinc-100">PYQ counter</h3>
            </div>
            <p className="mt-0.5 text-xs text-zinc-500">
              GateOverflow 2010–2026 · today&apos;s topic only
            </p>
          </div>

          <div className="flex items-baseline gap-1 font-mono">
            <span className="text-2xl font-bold text-emerald-400">{progress.pyqSolved}</span>
            <span className="text-sm text-zinc-500">/ {plan.pyqTarget}</span>
          </div>
        </div>

        <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-zinc-800">
          <div
            className={`h-full transition-all ${pyqPct >= 100 ? 'bg-emerald-400' : 'bg-emerald-500'}`}
            style={{ width: `${pyqPct}%` }}
          />
        </div>

        <div className="mt-3 flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => store.actions.bumpPyq(plan.date, -1)}
            className="war-btn-secondary px-2.5 py-1.5 text-xs"
            aria-label="Decrease by one"
          >
            <Minus className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => store.actions.bumpPyq(plan.date, 1)}
            className="war-btn-secondary px-3 py-1.5 font-mono text-xs"
          >
            +1
          </button>
          <button
            type="button"
            onClick={() => store.actions.bumpPyq(plan.date, 5)}
            className="rounded-lg border border-emerald-500/30 bg-emerald-500/15 px-3 py-1.5 font-mono text-xs font-semibold text-emerald-300 hover:bg-emerald-500/25"
          >
            +5
          </button>

          <button
            type="button"
            onClick={() => store.actions.cycleAccuracy(plan.date)}
            className={`ml-auto inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-[11px] font-medium transition-colors ${accuracy.className}`}
            title="Cycle accuracy tag: untagged → accurate → mixed → guessed"
          >
            <Gauge className="h-3 w-3" />
            {accuracy.label}
          </button>
        </div>
      </section>
    </div>
  );
};

interface PageHeaderProps {
  date: string;
  onPrev: () => void;
  onNext: () => void;
  onJump: () => void;
  disablePrev: boolean;
  disableNext: boolean;
  trailing?: React.ReactNode;
}

const PageHeader: React.FC<PageHeaderProps> = ({
  date,
  onPrev,
  onNext,
  onJump,
  disablePrev,
  disableNext,
  trailing,
}) => (
  <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
    <div>
      <div className="flex items-center gap-2">
        <h1 className="text-xl font-semibold tracking-tight text-zinc-100 sm:text-2xl">
          {formatLongDate(date)}
        </h1>
        {trailing}
      </div>
      <p className="mt-0.5 text-xs text-zinc-500">
        Phase 1 · Office + commute mode · IST schedule
      </p>
    </div>

    <div className="flex items-center gap-1.5">
      <button
        type="button"
        onClick={onPrev}
        disabled={disablePrev}
        className="war-btn-secondary px-2 py-2 disabled:opacity-30"
        aria-label="Previous day"
      >
        <ChevronLeft className="h-4 w-4" />
      </button>
      <button type="button" onClick={onJump} className="war-btn-secondary px-3 py-2 text-xs">
        Jump to today
      </button>
      <button
        type="button"
        onClick={onNext}
        disabled={disableNext}
        className="war-btn-secondary px-2 py-2 disabled:opacity-30"
        aria-label="Next day"
      >
        <ChevronRight className="h-4 w-4" />
      </button>
    </div>
  </div>
);
