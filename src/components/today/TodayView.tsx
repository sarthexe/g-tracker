import React from 'react';
import { Check, ChevronLeft, ChevronRight } from 'lucide-react';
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
}

const BLOCK_NAME: Record<string, string> = {
  morning: 'Morning concept',
  commute: 'Commute / breaks',
  night: 'Night PYQs',
  afternoon: 'Afternoon concepts',
  evening: 'Evening backlog',
};

const ACCURACY_LABEL: Record<AccuracyTag, string> = {
  untagged: 'untagged',
  high: 'accurate',
  mixed: 'mixed',
  low: 'weak',
};

const SEGMENTS = 12;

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
      <div>
        <DateRow
          date={selectedDate}
          onPrev={() => shiftDay(-1)}
          onNext={() => shiftDay(1)}
          onJump={onJumpToToday}
          disablePrev={isFirst}
          disableNext={isLast}
          isToday={false}
        />
        <div className="mt-8 border-t border-rule pt-6">
          <p className="text-[14px] leading-relaxed text-secondary">
            The seeded sprint runs {formatShortDate(SPRINT_START_DATE)} to Dec 31. January onwards
            follows the Phase 2 mock sprint.
          </p>
          <div className="mt-4 flex gap-2">
            <button
              type="button"
              onClick={() => onChangeDate(DAY_PLANS[0].date)}
              className="btn-line"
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
  const completionPct = blocks.length > 0 ? Math.round((completedCount / blocks.length) * 100) : 0;
  const dayNumber = getSprintDayNumber(plan.date);
  const targetHit = progress.pyqSolved >= plan.pyqTarget;
  const filledSegments =
    plan.pyqTarget > 0
      ? Math.min(SEGMENTS, Math.round((progress.pyqSolved / plan.pyqTarget) * SEGMENTS))
      : 0;

  return (
    <div>
      <div className="flex items-baseline justify-between gap-3">
        <span className="eyebrow">
          Week {String(plan.week).padStart(2, '0')} · {plan.subject}
        </span>
        <span className="num text-[10.5px] uppercase tracking-[0.08em] text-muted">
          Day {String(dayNumber).padStart(2, '0')}/33
        </span>
      </div>

      <DateRow
        date={selectedDate}
        onPrev={() => shiftDay(-1)}
        onNext={() => shiftDay(1)}
        onJump={onJumpToToday}
        disablePrev={isFirst}
        disableNext={isLast}
        isToday={selectedDate === today}
      />

      <div className="mt-4 h-[2px] w-full bg-rule">
        <div
          className="h-full bg-accent transition-[width] duration-150 ease-out"
          style={{ width: `${completionPct}%` }}
        />
      </div>
      <div className="mt-1.5 flex items-baseline justify-between">
        <span className="num text-[10.5px] uppercase tracking-[0.08em] text-muted">
          {completedCount}/{blocks.length} blocks
        </span>
        <span className="num text-[10.5px] text-muted">{completionPct}%</span>
      </div>

      {plan.startNote && (
        <p className="num mt-3 text-[10.5px] uppercase tracking-[0.08em] text-ink">
          {plan.startNote}
        </p>
      )}

      {backlog.length > 1 && (
        <div className="mt-5 border-l-2 border-accent pl-3">
          <p className="text-[13px] font-medium text-ink">
            {backlog.length} earlier days incomplete
          </p>
          <p className="mt-0.5 text-[12.5px] leading-relaxed text-secondary">{BACKLOG_RULE}</p>
          <div className="mt-1.5 flex flex-wrap gap-x-3 gap-y-1">
            {backlog.slice(0, 4).map((item) => (
              <button
                key={item.date}
                type="button"
                onClick={() => onChangeDate(item.date)}
                className="num text-[11px] text-secondary underline decoration-rule underline-offset-2 hover:text-ink"
              >
                {formatShortDate(item.date)}
              </button>
            ))}
            {backlog.length > 4 && (
              <span className="num text-[11px] text-muted">+{backlog.length - 4}</span>
            )}
          </div>
        </div>
      )}

      {/* Today's assignment */}
      <section className="mt-6">
        <h2 className="text-[18px] font-medium leading-[1.4] text-ink">{plan.headline}</h2>
        <p className="lede mt-1.5 text-secondary">{plan.subtopics.join(' · ')}</p>

        <dl className="mt-4 border-t border-rule">
          <div className="flex items-baseline gap-4 border-b border-rule py-2.5">
            <dt className="eyebrow w-[88px] shrink-0">GA drill</dt>
            <dd className="text-[14px] text-ink">{plan.gaDrill}</dd>
          </div>
          <div className="flex items-baseline gap-4 border-b border-rule py-2.5">
            <dt className="eyebrow w-[88px] shrink-0">Deliverable</dt>
            <dd className="text-[13.5px] leading-relaxed text-secondary">{plan.deliverable}</dd>
          </div>
          <div className="flex items-baseline gap-4 py-2.5">
            <dt className="eyebrow w-[88px] shrink-0">Rule</dt>
            <dd className="text-[12.5px] text-muted">
              {CALCULATOR_RULE} · {plan.pyqTarget} PYQs
            </dd>
          </div>
        </dl>
      </section>

      {/* Time blocks */}
      <section className="mt-7">
        <div className="flex items-baseline justify-between border-b border-rule pb-2">
          <h3 className="eyebrow">Blocks</h3>
          <span className="num text-[10.5px] text-muted">
            {completedCount}/{blocks.length}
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
              className="flex w-full items-start gap-3.5 border-b border-rule py-4 text-left"
            >
              <span
                className={`mt-[3px] flex h-[18px] w-[18px] shrink-0 items-center justify-center border-[1.5px] transition-colors duration-150 ease-out ${
                  checked ? 'border-ink bg-ink text-canvas' : 'border-rule bg-transparent text-transparent'
                }`}
                style={{ borderRadius: '2px' }}
              >
                <Check className="h-3 w-3 stroke-[2.5]" />
              </span>

              <span className="min-w-0 flex-1">
                <span className="flex items-baseline justify-between gap-3">
                  <span
                    className={`text-[15px] font-medium ${
                      checked ? 'text-muted line-through' : 'text-ink'
                    }`}
                  >
                    {BLOCK_NAME[block.key] ?? block.label}
                  </span>
                  <span className="num shrink-0 text-[11.5px] text-muted">{block.window}</span>
                </span>
                <span
                  className={`mt-1 block text-[13px] leading-relaxed ${
                    checked ? 'text-muted' : 'text-secondary'
                  }`}
                >
                  {block.focus} — {block.detail}
                </span>
              </span>
            </button>
          );
        })}
      </section>

      {/* PYQ counter */}
      <section className="mt-6 border-t border-rule pt-4">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <div className="eyebrow">GateOverflow PYQs</div>
            <div className="mt-1 flex items-baseline gap-2">
              <span className="num text-[22px] font-medium leading-none text-ink">
                {progress.pyqSolved}
              </span>
              <span className="num text-[13px] text-muted">/ {plan.pyqTarget}</span>
              {targetHit && (
                <span className="num ml-1 text-[10.5px] uppercase tracking-[0.08em] text-ink">
                  Done
                </span>
              )}
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => store.actions.bumpPyq(plan.date, -1)}
              className="btn-line num w-11 px-0 text-[13px]"
              aria-label="Decrease PYQs by one"
            >
              −1
            </button>
            <button
              type="button"
              onClick={() => store.actions.bumpPyq(plan.date, 1)}
              className="btn-line num w-12 px-0 text-[13px]"
            >
              +1
            </button>
            <button
              type="button"
              onClick={() => store.actions.bumpPyq(plan.date, 5)}
              className="btn-line num w-12 px-0 text-[13px]"
            >
              +5
            </button>
          </div>
        </div>

        <div className="mt-3 flex gap-[3px]">
          {Array.from({ length: SEGMENTS }).map((_, index) => (
            <span
              key={index}
              className={`h-[3px] flex-1 ${index < filledSegments ? 'bg-ink' : 'bg-rule'}`}
            />
          ))}
        </div>

        <button
          type="button"
          onClick={() => store.actions.cycleAccuracy(plan.date)}
          className="num -my-1 mt-2 inline-flex items-center py-1.5 text-[10.5px] uppercase tracking-[0.08em] text-muted hover:text-ink"
        >
          Accuracy: {ACCURACY_LABEL[progress.accuracy]}
        </button>
      </section>
    </div>
  );
};

interface DateRowProps {
  date: string;
  onPrev: () => void;
  onNext: () => void;
  onJump: () => void;
  disablePrev: boolean;
  disableNext: boolean;
  isToday: boolean;
}

const DateRow: React.FC<DateRowProps> = ({
  date,
  onPrev,
  onNext,
  onJump,
  disablePrev,
  disableNext,
  isToday,
}) => (
  <div className="mt-1.5 flex items-end justify-between gap-3">
    <h1 className="display whitespace-nowrap text-[26px] leading-[1.1] text-ink sm:text-[34px]">
      {formatLongDate(date)}
    </h1>

    <div className="flex items-center gap-1.5 pb-1">
      {!isToday && (
        <button
          type="button"
          onClick={onJump}
          className="mr-1 text-[12.5px] text-secondary underline decoration-rule underline-offset-2 hover:text-ink"
        >
          Today
        </button>
      )}
      <button
        type="button"
        onClick={onPrev}
        disabled={disablePrev}
        className="icon-line"
        aria-label="Previous day"
      >
        <ChevronLeft className="h-4 w-4" />
      </button>
      <button
        type="button"
        onClick={onNext}
        disabled={disableNext}
        className="icon-line"
        aria-label="Next day"
      >
        <ChevronRight className="h-4 w-4" />
      </button>
    </div>
  </div>
);
