import React, { useMemo } from 'react';
import { Check } from 'lucide-react';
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

  return (
    <div>
      <header>
        <h1 className="display text-[30px] leading-tight text-ink sm:text-[34px]">Phase 2</h1>
        <p className="lede mt-1 text-secondary">
          Jan 1 – Feb 5 · 9–10 hrs/day · subject tests, alternate-day FLTs, mistake lock-in.
        </p>
      </header>

      <div className="mt-4 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 border-y border-rule py-2.5">
        <span className="num text-[10.5px] uppercase tracking-[0.08em] text-muted">
          {GATE_EXAM_WINDOW.map((date: string) => formatShortDate(date)).join(' · ')}
        </span>
        <span className="num text-[10.5px] uppercase tracking-[0.08em] text-muted">
          {doneItems}/{totalItems} milestones
        </span>
      </div>

      <div className="mt-1.5 flex flex-wrap items-baseline gap-x-5 gap-y-1 text-[12px] text-secondary">
        <span>
          Band <span className="num text-ink">60–70</span>
        </span>
        <span>Primary countdown Feb 6</span>
        <span>Sleep 7:00 AM / 12:00 AM</span>
      </div>

      <div>
        {PHASE2_MILESTONES.map((milestone, milestoneIndex) => {
          const milestoneDone = milestone.items.filter(
            (_, index) => store.state.phase2Milestones[`${milestone.id}:${index}`]
          ).length;

          return (
            <section key={milestone.id} className="mt-6">
              <div className="flex items-baseline justify-between gap-3 border-b border-rule pb-2">
                <h2 className="flex items-baseline gap-2.5 text-[14.5px] font-medium text-ink">
                  <span className="num text-[10.5px] text-muted">
                    {String(milestoneIndex + 1).padStart(2, '0')}
                  </span>
                  {milestone.title}
                </h2>
                <span className="num shrink-0 text-[10px] text-muted">
                  {milestoneDone}/{milestone.items.length}
                </span>
              </div>
              <p className="mt-2 text-[12.5px] leading-relaxed text-secondary">{milestone.detail}</p>

              <div className="mt-1">
                {milestone.items.map((item, itemIndex) => {
                  const key = `${milestone.id}:${itemIndex}`;
                  const checked = Boolean(store.state.phase2Milestones[key]);

                  return (
                    <button
                      key={key}
                      type="button"
                      onClick={() => store.actions.toggleMilestone(key)}
                      aria-pressed={checked}
                      className="flex w-full items-start gap-3 border-b border-rule py-3 text-left"
                    >
                      <span
                        className={`mt-[2px] flex h-[16px] w-[16px] shrink-0 items-center justify-center border-[1.5px] transition-colors duration-150 ease-out ${
                          checked
                            ? 'border-ink bg-ink text-canvas'
                            : 'border-rule text-transparent'
                        }`}
                        style={{ borderRadius: '2px' }}
                      >
                        <Check className="h-2.5 w-2.5 stroke-[2.5]" />
                      </span>
                      <span
                        className={`text-[13px] leading-relaxed ${
                          checked ? 'text-muted line-through' : 'text-ink'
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

      <p className="mt-5 text-[12px] leading-relaxed text-muted">
        Phase 1 exit: finish Week 5 by Dec 31 with the full PYQ set attempted. Phase 2 opens Jan 1
        with no new Tier 3 topics.
      </p>
    </div>
  );
};
