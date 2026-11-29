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
import { DAY_PLANS, SPRINT_START_DATE } from '../../data/gateSchedule';
import { BACKLOG_RULE, CALCULATOR_RULE } from '../../data/gateSyllabus';
import { GateStore } from '../../hooks/useGateStore';
import { AccuracyTag } from '../../types';
import { formatLongDate, formatShortDate, getTodayISO } from '../../utils/date';
import {
  getBacklogDays,
  getProgress,
  getSprintDayNumber,
  resolveBlocks,
} from '../../utils/selectors';

interface TodayViewProps {
  store: GateStore;
  selectedDate: string;
  onChangeDate: (date: string) => void;
  onJumpToToday: () => void;
  onOpenPhase2: () => void;
  phaseLabel: string;
}

const ACCURACY_META: Record<AccuracyTag, { label: string; className: string }> = {
  untagged: { label: 'Tag accuracy', className: 'text-faint hover:text-ink' },
  high: { label: 'Accurate', className: 'text-success' },
  mixed: { label: 'Mixed', className: 'text-warn' },
  low: { label: 'Weak', className: 'text-danger' },
};

const SEGMENTS = 20;

export const TodayView: React.FC<TodayViewProps> = ({
  store,
  selectedDate,
  onChangeDate,
  onJumpToToday,
  onOpenPhase2,
  phaseLabel,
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
      <div className="space-y-4">
        <DateNav
          date={selectedDate}
          onPrev={() => shiftDay(-1)}
          onNext={() => shiftDay(1)}
          onJump={onJumpToToday}
          disablePrev={isFirst}
          disableNext={isLast}
          isToday={false}
          dayLabel=""
        />
        <div className="card p-8 text-center">
          <Crosshair className="mx-auto h-6 w-6 text-faint" />
          <h2 className="mt-2 text-[15px] font-semibold text-ink">Nothing scheduled here</h2>
          <p className="mx-auto mt-1 max-w-sm text-[13px] leading-relaxed text-muted">
            The seeded sprint runs {formatShortDate(SPRINT_START_DATE)} → Dec 31. January onwards
            follows the Phase 2 mock sprint.
          </p>
          <div className="mt-4 flex flex-wrap justify-center gap-2">
            <button
              type="button"
              onClick={() => onChangeDate(DAY_PLANS[0].date)}
              className="btn-ghost"
            >
              Sprint start
            </button>
            <button type="button" onClick={onOpenPhase2} className="btn">
              Phase 2 plan
            </button>
          </div>
        </div>
      </div>
    );
  }

  const blocks = resolveBlocks(plan);
  const progress = getProgress(store.state, plan.date);
  const completedCount = blocks.filter((block) =>
    progress.completedBlocks.includes(block.key)
  ).length;
  const dayNumber = getSprintDayNumber(plan.date);
  const completionPct = blocks.length > 0 ? Math.round((completedCount / blocks.length) * 100) : 0;

  const pyqPct =
    plan.pyqTarget > 0 ? Math.min(100, Math.round((progress.pyqSolved / plan.pyqTarget) * 100)) : 0;
  const targetHit = progress.pyqSolved >= plan.pyqTarget;
  const filledSegments = Math.min(SEGMENTS, Math.round((pyqPct / 100) * SEGMENTS));
  const accuracy = ACCURACY_META[progress.accuracy];

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between md:hidden">
        <button
          type="button"
          onClick={onOpenPhase2}
          className="smooth inline-flex min-h-[32px] items-center gap-1 whitespace-nowrap rounded-full border border-hairline bg-inset px-2.5 text-[11px] font-semibold text-muted active:scale-[0.97]"
          aria-label="Open Phase 2 plan"
        >
          <span className="h-1.5 w-1.5 rounded-full bg-accent" />
          {phaseLabel}
          <ChevronRight className="h-3 w-3 text-faint" />
        </button>
        <span className="num text-[10.5px] uppercase tracking-[0.08em] text-faint">IST</span>
      </div>

      <DateNav
        date={selectedDate}
        onPrev={() => shiftDay(-1)}
        onNext={() => shiftDay(1)}
        onJump={onJumpToToday}
        disablePrev={isFirst}
        disableNext={isLast}
        isToday={selectedDate === today}
        dayLabel={`Day ${dayNumber} / 33`}
      />

      {backlog.length > 1 && (
        <div className="rounded-control border border-warn-border bg-warn-soft px-3.5 py-3">
          <div className="flex items-start gap-2.5">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-warn" />
            <div className="min-w-0">
              <div className="text-[13px] font-semibold text-ink">
                {backlog.length} previous days incomplete
              </div>
              <p className="mt-0.5 text-[12px] leading-relaxed text-muted">{BACKLOG_RULE}</p>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {backlog.slice(0, 4).map((item) => (
                  <button
                    key={item.date}
                    type="button"
                    onClick={() => onChangeDate(item.date)}
                    className="smooth rounded-full border border-warn-border bg-card px-2.5 py-1 text-[11px] font-medium text-ink hover:border-warn active:scale-[0.97]"
                  >
                    Open {formatShortDate(item.date)}
                  </button>
                ))}
                {backlog.length > 4 && (
                  <span className="self-center text-[11px] text-muted">
                    +{backlog.length - 4} more
                  </span>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Hero focus card */}
      <section className="card relative overflow-hidden">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-x-0 top-0 h-56"
          style={{
            background:
              'radial-gradient(70% 100% at 50% 0%, var(--wash) 0%, transparent 72%)',
          }}
        />

        {/* Completion bar on the top edge */}
        <div className="absolute inset-x-0 top-0 h-[3px] bg-inset">
          <div
            className={`h-full smooth ${completionPct === 100 ? 'bg-success' : 'bg-accent'}`}
            style={{ width: `${completionPct}%` }}
          />
        </div>

        <div className="relative p-4 pt-5 sm:p-6 sm:pt-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="eyebrow">Week {plan.week}</span>
              <span className="text-faint">·</span>
              <span className="text-[11px] font-semibold uppercase tracking-[0.08em] text-accent">
                {plan.subject}
              </span>
              <span className="chip num">{plan.dayType === 'weekend' ? '8–9 hrs' : '3.5–4 hrs'}</span>
            </div>
            <span className="num text-[11px] font-medium text-muted">
              {completedCount}/{blocks.length} blocks · {completionPct}%
            </span>
          </div>

          <h2 className="mt-2.5 max-w-[22ch] text-[24px] font-bold leading-[1.15] tracking-[-0.025em] text-ink sm:max-w-[30ch] sm:text-[28px]">
            {plan.headline}
          </h2>

          {plan.startNote && (
            <div className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-accent-soft px-2.5 py-1 text-[11.5px] font-semibold text-accent">
              <Sparkles className="h-3 w-3" />
              {plan.startNote}
            </div>
          )}

          <div className="mt-3 flex flex-wrap gap-1.5">
            {plan.subtopics.map((topic) => (
              <span key={topic} className="chip">
                {topic}
              </span>
            ))}
          </div>

          <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            <div className="inset px-3 py-2.5">
              <div className="flex items-center gap-1.5">
                <span className="rounded-[5px] bg-accent-soft px-1.5 py-0.5 text-[9.5px] font-bold uppercase tracking-[0.08em] text-accent">
                  GA
                </span>
                <span className="eyebrow">Drill</span>
              </div>
              <p className="mt-1 text-[13px] font-medium leading-snug text-ink">{plan.gaDrill}</p>
            </div>

            <div className="inset px-3 py-2.5">
              <span className="eyebrow">Deliverable</span>
              <p className="mt-1 text-[13px] leading-relaxed text-muted">{plan.deliverable}</p>
            </div>
          </div>

          <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
            <span className="chip">
              <Target className="h-3 w-3 text-accent" />
              {plan.pyqTarget} PYQs today
            </span>
            <span className="chip">
              <Calculator className="h-3 w-3 text-success" />
              {CALCULATOR_RULE}
            </span>
          </div>
        </div>
      </section>

      {/* Time blocks */}
      <section className="space-y-2">
        <div className="flex items-baseline justify-between px-0.5">
          <h3 className="text-[15px] font-semibold tracking-[-0.01em] text-ink">Today&apos;s blocks</h3>
          <span className="num text-[11.5px] text-faint">
            {completedCount}/{blocks.length} done
          </span>
        </div>

        {blocks.map((block) => {
          const checked = progress.completedBlocks.includes(block.key);
          return (
            <button
              key={block.key}
              type="button"
              onClick={() => store.actions.toggleBlock(plan.date, block.key)}
              aria-pressed={checked}
              className={`card smooth flex min-h-[68px] w-full items-start gap-3 p-4 text-left hover:border-hairline-strong active:scale-[0.99] ${
                checked ? 'border-success-border bg-success-soft' : ''
              }`}
            >
              <span
                className={`mt-0.5 flex h-[22px] w-[22px] shrink-0 items-center justify-center rounded-full border smooth ${
                  checked
                    ? 'border-success bg-success text-white'
                    : 'border-hairline-strong bg-inset text-transparent'
                }`}
              >
                <Check className="h-3 w-3 stroke-[3]" />
              </span>

              <span className={`min-w-0 flex-1 smooth ${checked ? 'opacity-55' : ''}`}>
                <span className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
                  <span className="text-[15px] font-semibold tracking-[-0.01em] text-ink">
                    {block.label}
                  </span>
                  <span className="num text-[12px] text-faint">{block.window}</span>
                  <span className="chip ml-auto hidden sm:inline-flex">{block.focus}</span>
                </span>
                <span className="mt-1 block text-[13px] leading-relaxed text-muted">
                  {block.detail}
                </span>
                <span className="mt-1 block text-[11.5px] text-faint sm:hidden">{block.focus}</span>
              </span>
            </button>
          );
        })}
      </section>

      {/* PYQ counter */}
      <section
        className={`card smooth p-4 ${targetHit ? 'border-success-border bg-success-soft' : ''}`}
      >
        <div className="flex flex-wrap items-center gap-3">
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-baseline gap-x-2 gap-y-1">
              <span className="text-[13px] font-semibold text-ink">Today&apos;s PYQs</span>
              <span className="num text-[20px] font-bold leading-none text-ink">
                {progress.pyqSolved}
                <span className="text-[13px] font-medium text-faint"> / {plan.pyqTarget}</span>
              </span>
              {targetHit && (
                <span className="rounded-full bg-success-soft px-2 py-0.5 text-[10px] font-bold uppercase tracking-[0.06em] text-success">
                  Target hit
                </span>
              )}
            </div>

            <div className="mt-2 flex gap-1">
              {Array.from({ length: SEGMENTS }).map((_, index) => (
                <span
                  key={index}
                  className={`h-2 flex-1 rounded-full smooth ${
                    index < filledSegments
                      ? targetHit
                        ? 'bg-success'
                        : 'bg-accent'
                      : 'bg-inset'
                  }`}
                />
              ))}
            </div>

            <button
              type="button"
              onClick={() => store.actions.cycleAccuracy(plan.date)}
              className={`smooth mt-2 inline-flex min-h-[36px] items-center gap-1.5 rounded-full border px-2.5 text-[11.5px] font-medium active:scale-[0.97] ${
                progress.accuracy === 'untagged'
                  ? 'border-hairline bg-inset text-muted hover:text-ink'
                  : `border-hairline bg-inset ${accuracy.className}`
              }`}
              title="Cycle accuracy tag: untagged → accurate → mixed → weak"
            >
              <Gauge className="h-3.5 w-3.5" />
              {accuracy.label}
            </button>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => store.actions.bumpPyq(plan.date, -1)}
              className="btn-ghost w-11 min-w-[44px] px-0"
              aria-label="Decrease PYQs by one"
            >
              <Minus className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => store.actions.bumpPyq(plan.date, 1)}
              className="btn-ghost num w-14 px-0 text-[14px] font-bold"
            >
              +1
            </button>
            <button
              type="button"
              onClick={() => store.actions.bumpPyq(plan.date, 5)}
              className="btn num w-14 px-0 text-[14px] font-bold"
            >
              +5
            </button>
          </div>
        </div>
      </section>
    </div>
  );
};

interface DateNavProps {
  date: string;
  onPrev: () => void;
  onNext: () => void;
  onJump: () => void;
  disablePrev: boolean;
  disableNext: boolean;
  isToday: boolean;
  dayLabel: string;
}

const DateNav: React.FC<DateNavProps> = ({
  date,
  onPrev,
  onNext,
  onJump,
  disablePrev,
  disableNext,
  isToday,
  dayLabel,
}) => (
  <div className="flex flex-wrap items-center justify-between gap-2">
    <div className="flex items-center gap-1">
      <button
        type="button"
        onClick={onPrev}
        disabled={disablePrev}
        className="icon-btn"
        aria-label="Previous day"
      >
        <ChevronLeft className="h-4 w-4" />
      </button>
      <div className="px-0.5">
        <h1 className="text-[17px] font-bold leading-tight tracking-[-0.02em] text-ink sm:text-[19px]">
          {formatLongDate(date)}
        </h1>
        <div className="num text-[11px] text-faint">{dayLabel}</div>
      </div>
      <button
        type="button"
        onClick={onNext}
        disabled={disableNext}
        className="icon-btn"
        aria-label="Next day"
      >
        <ChevronRight className="h-4 w-4" />
      </button>
    </div>

    <div className="flex items-center gap-1.5">
      {isToday ? (
        <span className="rounded-full bg-accent-soft px-2.5 py-1 text-[10.5px] font-bold uppercase tracking-[0.07em] text-accent">
          Today
        </span>
      ) : (
        <button type="button" onClick={onJump} className="btn-ghost h-9 min-h-[36px] px-3 text-[12px]">
          Jump to today
        </button>
      )}
    </div>
  </div>
);
