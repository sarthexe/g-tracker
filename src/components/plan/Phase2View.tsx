import React, { useMemo } from 'react';
import { CalendarClock, Check, Flag, Moon, Target } from 'lucide-react';
import { GATE_EXAM_WINDOW } from '../../data/gateSchedule';
import { PHASE2_MILESTONES } from '../../data/gateSyllabus';
import { GateStore } from '../../hooks/useGateStore';
import { formatShortDate } from '../../utils/date';

interface Phase2ViewProps {
  store: GateStore;
}

export const Phase2View: React.FC<Phase2ViewProps> = ({ store }) => {
  const totalItems = useMemo(
    () => PHASE2_MILESTONES.reduce((acc, milestone) => acc + milestone.items.length, 0),
    []
  );

  const doneItems = useMemo(() => {
    let count = 0;
    for (const milestone of PHASE2_MILESTONES) {
      milestone.items.forEach((_, index) => {
        if (store.state.phase2Milestones[`${milestone.id}:${index}`]) count += 1;
      });
    }
    return count;
  }, [store.state.phase2Milestones]);

  const overallPct = totalItems > 0 ? Math.round((doneItems / totalItems) * 100) : 0;

  return (
    <div className="space-y-4">
      <header>
        <h1 className="text-[22px] font-bold tracking-[-0.025em] text-ink sm:text-[24px]">
          Phase 2 · Mock Sprint
        </h1>
        <p className="mt-0.5 text-[13px] text-muted">
          Jan 1 → Feb 5, 2027 · 9–10 hrs/day · subject tests, alternate-day FLTs, mistake lock-in
        </p>
      </header>

      <section className="card p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Flag className="h-4 w-4 text-accent" />
            <h2 className="text-[14px] font-semibold tracking-[-0.01em] text-ink">
              Sprint readiness
            </h2>
          </div>
          <span className="num text-[11.5px] text-muted">
            <span className="font-semibold text-ink">{doneItems}</span>/{totalItems} milestones
          </span>
        </div>

        <div className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-inset">
          <div className="h-full bg-accent smooth" style={{ width: `${overallPct}%` }} />
        </div>

        <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
          <div className="inset px-3 py-2.5">
            <div className="flex items-center gap-1.5">
              <CalendarClock className="h-3.5 w-3.5 text-accent" />
              <span className="eyebrow">Exam window</span>
            </div>
            <div className="num mt-1 text-[11.5px] leading-relaxed text-ink">
              {GATE_EXAM_WINDOW.map((date: string) => formatShortDate(date)).join(' · ')}
            </div>
            <div className="mt-1 text-[10.5px] text-faint">Primary countdown: Feb 6, 2027</div>
          </div>

          <div className="inset px-3 py-2.5">
            <div className="flex items-center gap-1.5">
              <Target className="h-3.5 w-3.5 text-success" />
              <span className="eyebrow">Score band</span>
            </div>
            <div className="num mt-1 text-[15px] font-bold text-ink">60–70 marks</div>
            <div className="mt-1 flex items-center gap-1 text-[10.5px] text-faint">
              <Moon className="h-3 w-3" />
              Sleep locked · wake 7:00 AM, bed by 12:00 AM
            </div>
          </div>
        </div>
      </section>

      <div className="space-y-2.5">
        {PHASE2_MILESTONES.map((milestone, milestoneIndex) => {
          const milestoneDone = milestone.items.filter(
            (_, index) => store.state.phase2Milestones[`${milestone.id}:${index}`]
          ).length;
          const complete = milestoneDone === milestone.items.length;

          return (
            <section
              key={milestone.id}
              className={`card overflow-hidden ${complete ? 'border-success-border' : ''}`}
            >
              <div className="flex items-start gap-3 border-b border-hairline px-4 py-3">
                <span
                  className={`num mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-md text-[11px] font-bold ${
                    complete ? 'bg-success-soft text-success' : 'bg-inset text-muted'
                  }`}
                >
                  {milestoneIndex + 1}
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-baseline gap-x-2">
                    <h2 className="text-[13.5px] font-semibold tracking-[-0.01em] text-ink">
                      {milestone.title}
                    </h2>
                    <span className="num text-[10px] text-faint">{milestone.window}</span>
                  </div>
                  <p className="mt-0.5 text-[11.5px] leading-relaxed text-muted">
                    {milestone.detail}
                  </p>
                </div>
                <span className="num shrink-0 text-[10px] text-faint">
                  {milestoneDone}/{milestone.items.length}
                </span>
              </div>

              <div>
                {milestone.items.map((item, itemIndex) => {
                  const key = `${milestone.id}:${itemIndex}`;
                  const checked = Boolean(store.state.phase2Milestones[key]);

                  return (
                    <button
                      key={key}
                      type="button"
                      onClick={() => store.actions.toggleMilestone(key)}
                      aria-pressed={checked}
                      className="smooth flex min-h-[44px] w-full items-start gap-2.5 border-b border-hairline px-4 py-2.5 text-left last:border-b-0 hover:bg-inset active:scale-[0.995]"
                    >
                      <span
                        className={`mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-[5px] border smooth ${
                          checked
                            ? 'border-success bg-success text-white'
                            : 'border-hairline-strong bg-inset text-transparent'
                        }`}
                      >
                        <Check className="h-3 w-3 stroke-[3]" />
                      </span>
                      <span
                        className={`text-[12.5px] leading-relaxed ${
                          checked ? 'text-faint' : 'text-ink'
                        }`}
                      >
                        {item}
                      </span>
                    </button>
                  );
                })}
              </div>
            </section>
          );
        })}
      </div>

      <p className="px-1 text-[11.5px] leading-relaxed text-faint">
        <span className="font-semibold text-muted">Phase 1 exit criteria:</span> finish Week 5 by Dec
        31 with the full 2010–2026 PYQ set attempted. Phase 2 starts Jan 1 with zero new Tier 3
        topics.
      </p>
    </div>
  );
};
