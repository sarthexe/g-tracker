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

const STATUS_DOT: Record<DayStatus, React.ReactNode> = {
  done: <span className="h-2 w-2 rounded-full bg-ink" />,
  partial: (
    <span
      className="h-2 w-2 rounded-full border"
      style={{
        borderColor: 'var(--accent)',
        background: 'linear-gradient(90deg, var(--accent) 50%, transparent 50%)',
      }}
    />
  ),
  backlog: <span className="h-2 w-2 rounded-full bg-accent" />,
  upcoming: <span className="h-2 w-2 rounded-full border border-rule" />,
  today: <span className="h-2 w-2 rounded-full border border-ink" />,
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
    <div>
      <header>
        <h1 className="display text-[30px] leading-tight text-ink sm:text-[34px]">December</h1>
        <p className="lede mt-1 text-secondary">
          Nov 29 – Dec 31 · 33 days · Tier 1 and 2 with the full PYQ set.
        </p>
      </header>

      <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1.5 border-y border-rule py-2.5">
        {domains.map((item) => (
          <button
            key={item}
            type="button"
            onClick={() => setDomain(item)}
            className={`text-[12px] underline-offset-4 ${
              domain === item
                ? 'font-medium text-ink underline decoration-ink'
                : 'text-secondary hover:text-ink'
            }`}
          >
            {item === 'All' ? 'All' : item}
          </button>
        ))}
        <span className="num ml-auto hidden text-[10.5px] uppercase tracking-[0.08em] text-muted sm:inline">Tap a day</span>
      </div>

      <div>
        {visibleWeeks.map((week) => {
          const stats = getWeekStats(store.state, week.week);
          const isOpen = openWeeks.includes(week.week);
          const plans = DAY_PLANS.filter((plan) => plan.week === week.week);

          return (
            <section key={week.week}>
              <button
                type="button"
                onClick={() => toggleWeek(week.week)}
                aria-expanded={isOpen}
                className="flex w-full items-baseline justify-between gap-3 border-b border-rule py-3 text-left"
              >
                <span className="flex min-w-0 items-baseline gap-3">
                  <span className="num shrink-0 text-[10.5px] uppercase tracking-[0.08em] text-muted">
                    W{String(week.week).padStart(2, '0')}
                  </span>
                  <span className="min-w-0">
                    <span className="block text-[14.5px] font-medium leading-snug text-ink">
                      {week.title}
                    </span>
                    <span className="num mt-0.5 block text-[10.5px] text-muted">{week.range}</span>
                  </span>
                </span>

                <span className="flex shrink-0 items-baseline gap-3">
                  <span className="num text-[10.5px] text-muted">
                    {stats.pyqSolved}/{stats.pyqTarget} · {stats.daysDone}/{stats.daysTotal}d
                  </span>
                  <ChevronDown
                    className={`h-3.5 w-3.5 text-muted transition-transform duration-150 ease-out ${
                      isOpen ? 'rotate-180' : ''
                    }`}
                  />
                </span>
              </button>

              {isOpen && (
                <div className="border-b border-rule">
                  {plans.map((plan) => {
                    const status = getDayStatus(store.state, plan, today);
                    const progress = getProgress(store.state, plan.date);
                    const isToday = plan.date === today;

                    return (
                      <button
                        key={plan.date}
                        type="button"
                        onClick={() => onSelectDate(plan.date)}
                        className="flex w-full items-center gap-3 border-b border-rule py-2.5 pl-1 text-left last:border-b-0 hover:bg-surface"
                      >
                        <span
                          className={`num w-[74px] shrink-0 whitespace-nowrap text-[11px] ${
                            isToday ? 'font-semibold text-ink' : 'text-secondary'
                          }`}
                        >
                          {plan.weekday} {formatShortDate(plan.date)}
                        </span>
                        <span
                          className={`min-w-0 flex-1 truncate text-[13px] ${
                            status === 'done' ? 'text-muted' : 'text-ink'
                          }`}
                        >
                          {plan.headline}
                        </span>
                        <span
                          className={`num shrink-0 text-[10.5px] ${
                            progress.pyqSolved >= plan.pyqTarget ? 'text-ink' : 'text-muted'
                          }`}
                        >
                          {progress.pyqSolved}/{plan.pyqTarget}
                        </span>
                        {STATUS_DOT[status]}
                      </button>
                    );
                  })}
                </div>
              )}
            </section>
          );
        })}
      </div>

      <div className="mt-5 flex items-baseline justify-between">
        <span className="text-[11px] text-muted">
          Hollow = upcoming · half = partial · solid = complete
        </span>
        <button
          type="button"
          onClick={onOpenPhase2}
          className="text-[12.5px] text-secondary underline decoration-rule underline-offset-2 hover:text-ink"
        >
          Phase 2 plan →
        </button>
      </div>
    </div>
  );
};
