import React, { useMemo, useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { DAY_PLANS, WEEKS } from '../../data/gateSchedule';
import { GateStore } from '../../hooks/useGateStore';
import { formatShortDate, getTodayISO } from '../../utils/date';
import { DayStatus, getDayStatus, getProgress, getWeekStats } from '../../utils/selectors';

interface CalendarViewProps {
  store: GateStore;
  onSelectDate: (date: string) => void;
  onOpenPhase2: () => void;
}

const DOT_CLASS: Record<DayStatus, string> = {
  done: 'bg-success',
  partial: 'bg-warn',
  backlog: 'bg-warn',
  upcoming: 'bg-faint',
  today: 'bg-accent',
};

const STATUS_LABEL: Record<DayStatus, string> = {
  done: 'Done',
  partial: 'Partial',
  backlog: 'Backlog',
  upcoming: 'Upcoming',
  today: 'Today',
};

export const CalendarView: React.FC<CalendarViewProps> = ({
  store,
  onSelectDate,
  onOpenPhase2,
}) => {
  const today = getTodayISO();
  const [domain, setDomain] = useState('All');
  const [openWeeks, setOpenWeeks] = useState<number[]>(() => {
    const current = DAY_PLANS.find((plan) => plan.date === today);
    return current ? [current.week] : [1];
  });

  const domains = useMemo(() => ['All', ...WEEKS.map((week) => week.domain)], []);
  const visibleWeeks = WEEKS.filter((week) => domain === 'All' || week.domain === domain);

  const toggleWeek = (week: number) =>
    setOpenWeeks((prev) =>
      prev.includes(week) ? prev.filter((item) => item !== week) : [...prev, week]
    );

  return (
    <div className="space-y-4">
      <header>
        <h1 className="text-[22px] font-bold tracking-[-0.025em] text-ink sm:text-[24px]">
          December Sprint
        </h1>
        <p className="mt-0.5 text-[13px] text-muted">
          Nov 29 → Dec 31 · 33 days · Tier 1 + Tier 2 with the full PYQ set
        </p>
      </header>

      <div className="-mx-1 flex flex-wrap gap-1.5 px-1">
        {domains.map((item) => (
          <button
            key={item}
            type="button"
            onClick={() => setDomain(item)}
            className={`smooth min-h-[38px] rounded-full border px-3 text-[11.5px] font-semibold active:scale-[0.97] ${
              domain === item
                ? 'border-accent-border bg-accent-soft text-accent'
                : 'border-hairline bg-inset text-muted hover:text-ink'
            }`}
          >
            {item === 'All' ? 'All weeks' : item}
          </button>
        ))}
      </div>

      <div className="space-y-2.5">
        {visibleWeeks.map((week) => {
          const stats = getWeekStats(store.state, week.week);
          const isOpen = openWeeks.includes(week.week);
          const plans = DAY_PLANS.filter((plan) => plan.week === week.week);

          return (
            <section key={week.week} className="card overflow-hidden">
              <button
                type="button"
                onClick={() => toggleWeek(week.week)}
                aria-expanded={isOpen}
                className="smooth flex w-full items-start gap-3 px-4 py-3.5 text-left hover:bg-inset active:scale-[0.995]"
              >
                <span className="num mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-inset text-[11px] font-bold text-muted">
                  {week.week}
                </span>

                <span className="min-w-0 flex-1">
                  <span className="flex flex-wrap items-baseline gap-x-2">
                    <span className="text-[13.5px] font-semibold tracking-[-0.01em] text-ink">
                      {week.title}
                    </span>
                    <span className="num text-[10.5px] text-faint">{week.range}</span>
                  </span>
                  <span className="mt-1 flex items-center gap-2">
                    <span className="h-1 w-full max-w-[110px] overflow-hidden rounded-full bg-inset">
                      <span
                        className="block h-full rounded-full bg-accent smooth"
                        style={{
                          width: `${
                            stats.pyqTarget > 0
                              ? Math.min(100, Math.round((stats.pyqSolved / stats.pyqTarget) * 100))
                              : 0
                          }%`,
                        }}
                      />
                    </span>
                    <span className="num text-[10.5px] text-faint">
                      {stats.pyqSolved}/{stats.pyqTarget} PYQs
                    </span>
                    <span className="hidden text-[10.5px] text-faint sm:inline">
                      · {stats.daysDone}/{stats.daysTotal} days
                    </span>
                  </span>
                </span>

                <span className="flex shrink-0 items-center gap-2">
                  <ChevronDown
                    className={`smooth h-4 w-4 text-faint ${isOpen ? 'rotate-180' : ''}`}
                  />
                </span>
              </button>

              {isOpen && (
                <div className="border-t border-hairline">
                  {plans.map((plan) => {
                    const status = getDayStatus(store.state, plan, today);
                    const progress = getProgress(store.state, plan.date);
                    const isToday = plan.date === today;

                    return (
                      <button
                        key={plan.date}
                        type="button"
                        onClick={() => onSelectDate(plan.date)}
                        className={`smooth flex w-full items-center gap-2.5 border-b border-hairline px-4 py-2.5 text-left last:border-b-0 hover:bg-inset active:scale-[0.995] ${
                          isToday ? 'bg-accent-soft' : ''
                        }`}
                      >
                        <span
                          className={`h-1.5 w-1.5 shrink-0 rounded-full ${DOT_CLASS[status]}`}
                          aria-label={STATUS_LABEL[status]}
                        />
                        <span className="num w-[54px] shrink-0 text-[11px] text-muted">
                          {plan.weekday} {formatShortDate(plan.date).split(' ')[1]}
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-[12.5px] font-medium text-ink">
                            {plan.headline}
                          </span>
                          <span className="block truncate text-[10.5px] text-faint">
                            {plan.subject}
                          </span>
                        </span>
                        <span
                          className={`num shrink-0 text-[10.5px] ${
                            progress.pyqSolved >= plan.pyqTarget
                              ? 'font-semibold text-success'
                              : 'text-faint'
                          }`}
                        >
                          {progress.pyqSolved}/{plan.pyqTarget}
                        </span>
                      </button>
                    );
                  })}
                </div>
              )}
            </section>
          );
        })}
      </div>

      <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 px-1 text-[10.5px] text-faint">
        <span className="inline-flex items-center gap-1.5">
          <span className="h-1.5 w-1.5 rounded-full bg-success" /> Done
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-1.5 w-1.5 rounded-full bg-warn" /> Partial / backlog
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-1.5 w-1.5 rounded-full bg-faint" /> Upcoming
        </span>
        <span className="ml-auto">Tap a day to open it</span>
        <button
          type="button"
          onClick={onOpenPhase2}
          className="smooth font-semibold text-accent hover:text-ink active:scale-[0.98]"
        >
          Phase 2 plan →
        </button>
      </div>
    </div>
  );
};
