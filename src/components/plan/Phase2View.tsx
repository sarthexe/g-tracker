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
    <div className="space-y-5">
      <div>
        <h1 className="text-xl font-semibold tracking-tight text-zinc-100 sm:text-2xl">
          Phase 2 · Full-Time Mock Sprint
        </h1>
        <p className="mt-0.5 text-xs text-zinc-500">
          Jan 1 → Feb 5, 2027 · 9–10 hrs/day · subject tests, alternate-day FLTs, mistake lock-in
        </p>
      </div>

      <section className="war-card p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Flag className="h-4 w-4 text-emerald-400" />
            <h2 className="text-sm font-medium text-zinc-100">Sprint readiness</h2>
          </div>
          <span className="font-mono text-xs text-zinc-400">
            <span className="text-emerald-400">{doneItems}</span>/{totalItems} milestones
          </span>
        </div>
        <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-zinc-800">
          <div
            className="h-full bg-emerald-500 transition-all"
            style={{ width: `${overallPct}%` }}
          />
        </div>

        <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
          <div className="rounded-lg border border-zinc-800 bg-zinc-950/60 px-3 py-2.5">
            <div className="flex items-center gap-1.5 text-[10px] uppercase tracking-wider text-zinc-500">
              <CalendarClock className="h-3 w-3 text-emerald-400" />
              Exam window
            </div>
            <div className="mt-1 font-mono text-[11px] leading-relaxed text-zinc-300">
              {GATE_EXAM_WINDOW.map((date: string) => formatShortDate(date)).join(' · ')}
            </div>
            <div className="mt-1 text-[10px] text-zinc-500">
              Primary countdown target: Feb 6, 2027
            </div>
          </div>

          <div className="rounded-lg border border-zinc-800 bg-zinc-950/60 px-3 py-2.5">
            <div className="flex items-center gap-1.5 text-[10px] uppercase tracking-wider text-zinc-500">
              <Target className="h-3 w-3 text-emerald-400" />
              Score band
            </div>
            <div className="mt-1 font-mono text-sm font-semibold text-zinc-100">60–70 marks</div>
            <div className="mt-1 flex items-center gap-1 text-[10px] text-zinc-500">
              <Moon className="h-3 w-3" />
              Sleep locked: wake 7:00 AM, bed by 12:00 AM
            </div>
          </div>
        </div>
      </section>

      <div className="space-y-3">
        {PHASE2_MILESTONES.map((milestone, milestoneIndex) => {
          const milestoneDone = milestone.items.filter(
            (_, index) => store.state.phase2Milestones[`${milestone.id}:${index}`]
          ).length;
          const complete = milestoneDone === milestone.items.length;

          return (
            <section
              key={milestone.id}
              className={`war-card overflow-hidden ${
                complete ? 'border-emerald-500/30' : ''
              }`}
            >
              <div className="flex flex-wrap items-start justify-between gap-2 border-b border-zinc-800/80 px-4 py-3 sm:px-5">
                <div className="flex items-start gap-2.5">
                  <span
                    className={`mt-0.5 flex h-6 w-6 items-center justify-center rounded-md font-mono text-[11px] font-semibold ${
                      complete
                        ? 'bg-emerald-500/15 text-emerald-400'
                        : 'bg-zinc-900 text-zinc-400'
                    }`}
                  >
                    {milestoneIndex + 1}
                  </span>
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="text-sm font-medium text-zinc-100">{milestone.title}</h2>
                      <span className="font-mono text-[10px] text-zinc-500">
                        {milestone.window}
                      </span>
                    </div>
                    <p className="mt-0.5 text-[11px] leading-relaxed text-zinc-500">
                      {milestone.detail}
                    </p>
                  </div>
                </div>

                <span className="shrink-0 font-mono text-[10px] text-zinc-500">
                  {milestoneDone}/{milestone.items.length}
                </span>
              </div>

              <div className="divide-y divide-zinc-800/50 bg-zinc-950/30">
                {milestone.items.map((item, itemIndex) => {
                  const checklistKey = `${milestone.id}:${itemIndex}`;
                  const checked = Boolean(store.state.phase2Milestones[checklistKey]);

                  return (
                    <button
                      key={checklistKey}
                      type="button"
                      onClick={() => store.actions.toggleMilestone(checklistKey)}
                      className="flex w-full items-start gap-2.5 px-4 py-2.5 text-left hover:bg-zinc-900/40 sm:px-5"
                    >
                      <span
                        className={`mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded border transition-colors ${
                          checked
                            ? 'border-emerald-500 bg-emerald-500 text-zinc-950'
                            : 'border-zinc-700 bg-zinc-900 text-transparent'
                        }`}
                      >
                        <Check className="h-3 w-3 stroke-[3]" />
                      </span>
                      <span
                        className={`text-xs leading-relaxed ${
                          checked ? 'text-zinc-500 line-through' : 'text-zinc-300'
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

      <div className="rounded-xl border border-zinc-800/70 bg-zinc-950/40 px-3.5 py-3 text-[11px] leading-relaxed text-zinc-500">
        <strong className="text-zinc-300">Phase 1 exit criteria:</strong> finish Week 5 by Dec 31 with
        the full 2010–2026 PYQ set attempted. Phase 2 starts Jan 1 with zero new Tier 3 topics.
      </div>
    </div>
  );
};
