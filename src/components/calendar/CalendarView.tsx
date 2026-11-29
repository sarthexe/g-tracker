import React, { useMemo, useState } from 'react';
import { ChevronDown, ChevronRight, Flame, Target } from 'lucide-react';
import { DAY_PLANS, WEEKS } from '../../data/gateSchedule';
import { GateStore } from '../../hooks/useGateStore';
import { formatShortDate, getTodayISO } from '../../utils/date';
import { DayStatus, getProgress, getWeekStats, getDayStatus } from '../../utils/selectors';

interface CalendarViewProps {
  store: GateStore;
  onSelectDate: (date: string) => void;
}

const STATUS_META: Record<DayStatus, { label: string; dot: string; tile: string }> = {
  done: {
    label: 'Done',
    dot: 'bg-emerald-400',
    tile: 'border-emerald-500/30 bg-emerald-500/[0.07]',
  },
  partial: {
    label: 'Partial',
    dot: 'bg-amber-400',
    tile: 'border-amber-500/30 bg-amber-500/[0.06]',
  },
  backlog: {
    label: 'Backlog',
    dot: 'bg-rose-400',
    tile: 'border-rose-500/30 bg-rose-500/[0.06]',
  },
  upcoming: {
    label: 'Upcoming',
    dot: 'bg-zinc-600',
    tile: 'border-zinc-800 bg-[#18181b]',
  },
  today: {
    label: 'Today',
    dot: 'bg-sky-400',
    tile: 'border-sky-500/40 bg-sky-500/[0.08]',
  },
};

export const CalendarView: React.FC<CalendarViewProps> = ({ store, onSelectDate }) => {
  const today = getTodayISO();
  const [domainFilter, setDomainFilter] = useState<string>('All');
  const [openWeeks, setOpenWeeks] = useState<number[]>(() => {
    const current = DAY_PLANS.find((plan) => plan.date === today);
    return current ? [current.week] : [1];
  });

  const domains = useMemo(() => ['All', ...WEEKS.map((week) => week.domain)], []);

  const visibleWeeks = WEEKS.filter(
    (week) => domainFilter === 'All' || week.domain === domainFilter
  );

  const toggleWeek = (week: number) => {
    setOpenWeeks((prev) =>
      prev.includes(week) ? prev.filter((item) => item !== week) : [...prev, week]
    );
  };

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl font-semibold tracking-tight text-zinc-100 sm:text-2xl">
          December Sprint Map
        </h1>
        <p className="mt-0.5 text-xs text-zinc-500">
          Nov 29 → Dec 31 · 33 days · 5 weeks · Tier 1 + Tier 2 syllabus and 2010–2026 PYQs
        </p>
      </div>

      <div className="flex flex-wrap gap-1.5">
        {domains.map((domain) => (
          <button
            key={domain}
            type="button"
            onClick={() => setDomainFilter(domain)}
            className={`rounded-full border px-3 py-1 text-[11px] font-medium transition-colors ${
              domainFilter === domain
                ? 'border-emerald-500/40 bg-emerald-500/15 text-emerald-300'
                : 'border-zinc-800 bg-zinc-950 text-zinc-400 hover:text-zinc-200'
            }`}
          >
            {domain === 'All' ? 'All weeks' : domain}
          </button>
        ))}
      </div>

      <div className="space-y-3">
        {visibleWeeks.map((week) => {
          const stats = getWeekStats(store.state, week.week);
          const isOpen = openWeeks.includes(week.week);
          const plans = DAY_PLANS.filter((plan) => plan.week === week.week);

          return (
            <section key={week.week} className="war-card overflow-hidden">
              <button
                type="button"
                onClick={() => toggleWeek(week.week)}
                className="flex w-full items-start justify-between gap-3 px-4 py-3.5 text-left hover:bg-zinc-900/40 sm:px-5"
              >
                <div className="flex min-w-0 items-start gap-2.5">
                  {isOpen ? (
                    <ChevronDown className="mt-0.5 h-4 w-4 shrink-0 text-zinc-400" />
                  ) : (
                    <ChevronRight className="mt-0.5 h-4 w-4 shrink-0 text-zinc-500" />
                  )}
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-emerald-400">
                        Week {week.week}
                      </span>
                      <span className="font-mono text-[10px] text-zinc-500">{week.range}</span>
                    </div>
                    <h2 className="mt-0.5 text-sm font-medium text-zinc-100">{week.title}</h2>
                    <p className="mt-0.5 text-[11px] leading-relaxed text-zinc-500">{week.focus}</p>
                  </div>
                </div>

                <div className="shrink-0 text-right">
                  <div className="font-mono text-xs text-zinc-300">
                    {stats.pyqSolved}
                    <span className="text-zinc-600">/{stats.pyqTarget}</span>
                  </div>
                  <div className="font-mono text-[10px] uppercase tracking-wider text-zinc-500">
                    PYQs
                  </div>
                  <div className="mt-1 flex items-center justify-end gap-1 font-mono text-[10px] text-zinc-500">
                    <Flame className="h-3 w-3 text-amber-400/80" />
                    {stats.daysDone}/{stats.daysTotal} days
                  </div>
                </div>
              </button>

              {isOpen && (
                <div className="border-t border-zinc-800/70 bg-zinc-950/30 p-3 sm:p-4">
                  <div className="mb-3 flex items-center gap-2">
                    <div className="h-1 flex-1 overflow-hidden rounded-full bg-zinc-800">
                      <div
                        className="h-full bg-emerald-500 transition-all"
                        style={{ width: `${stats.completionPct}%` }}
                      />
                    </div>
                    <span className="font-mono text-[10px] text-zinc-500">
                      {stats.completionPct}% blocks
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-4">
                    {plans.map((plan) => {
                      const status = getDayStatus(store.state, plan, today);
                      const meta = STATUS_META[status];
                      const progress = getProgress(store.state, plan.date);
                      const isSelected = plan.date === today;

                      return (
                        <button
                          key={plan.date}
                          type="button"
                          onClick={() => onSelectDate(plan.date)}
                          className={`flex min-h-[92px] flex-col justify-between rounded-xl border px-3 py-2.5 text-left transition-colors hover:border-zinc-600 ${meta.tile}`}
                        >
                          <div>
                            <div className="flex items-center justify-between gap-1">
                              <span className="font-mono text-[11px] text-zinc-400">
                                {plan.weekday} {formatShortDate(plan.date)}
                              </span>
                              <span className={`h-1.5 w-1.5 rounded-full ${meta.dot}`} />
                            </div>
                            <div className="mt-1 line-clamp-2 text-[11px] font-medium leading-snug text-zinc-100">
                              {plan.subject}
                            </div>
                          </div>

                          <div className="mt-1.5 flex items-center justify-between font-mono text-[10px]">
                            <span className="text-zinc-500">
                              {progress.pyqSolved}/{plan.pyqTarget}
                            </span>
                            <span
                              className={
                                status === 'done'
                                  ? 'text-emerald-400'
                                  : status === 'today' || isSelected
                                    ? 'text-sky-400'
                                    : status === 'backlog'
                                      ? 'text-rose-400'
                                      : status === 'partial'
                                        ? 'text-amber-400'
                                        : 'text-zinc-600'
                              }
                            >
                              {meta.label}
                            </span>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </section>
          );
        })}
      </div>

      <div className="flex flex-wrap items-center gap-3 rounded-xl border border-zinc-800/70 bg-zinc-950/40 px-3.5 py-2.5 text-[10px] text-zinc-500">
        <span className="inline-flex items-center gap-1.5">
          <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" /> Done
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-1.5 w-1.5 rounded-full bg-amber-400" /> Partial
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-1.5 w-1.5 rounded-full bg-rose-400" /> Backlog
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-1.5 w-1.5 rounded-full bg-sky-400" /> Today
        </span>
        <span className="ml-auto inline-flex items-center gap-1 font-mono">
          <Target className="h-3 w-3 text-emerald-400" /> Tap any day to open it
        </span>
      </div>
    </div>
  );
};
