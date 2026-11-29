import React, { useMemo, useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { DROPPED_SYLLABUS, SYLLABUS_BLUEPRINT, TARGET_FLOOR } from '../../data/gateSyllabus';
import { GateStore } from '../../hooks/useGateStore';
import { getProjectedMarks, getSyllabusCoverage } from '../../utils/selectors';

interface SyllabusViewProps {
  store: GateStore;
}

export const SyllabusView: React.FC<SyllabusViewProps> = ({ store }) => {
  const [skipsOpen, setSkipsOpen] = useState(false);

  const { projected, targetMin, targetMax } = useMemo(
    () => getProjectedMarks(store.state),
    [store.state]
  );
  const coverage = useMemo(() => getSyllabusCoverage(store.state), [store.state]);
  const onTarget = projected >= TARGET_FLOOR;

  return (
    <div>
      <header>
        <h1 className="display text-[30px] leading-tight text-ink sm:text-[34px]">Blueprint</h1>
        <p className="lede mt-1 text-secondary">
          Marks allocation for 65+. Move a subject as its notes and PYQs actually land.
        </p>
      </header>

      <section className="mt-4 border-y border-rule py-4">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <div className="eyebrow">Target 65+</div>
            <div className="mt-1 flex items-baseline gap-2">
              <span className="num text-[26px] font-medium leading-none text-ink">
                {projected.toFixed(1)}
              </span>
              <span className="num text-[12px] text-muted">/ 100 projected</span>
            </div>
            <p className="mt-1.5 text-[12px] text-secondary">
              {onTarget
                ? 'Above the floor — hold the revision cadence.'
                : `${(TARGET_FLOOR - projected).toFixed(1)} marks below the ${TARGET_FLOOR} floor.`}{' '}
              <span className="num text-muted">
                {targetMin}–{targetMax} available
              </span>
            </p>
          </div>

          <div className="w-full sm:w-[190px]">
            <div className="flex items-baseline justify-between">
              <span className="eyebrow">Coverage</span>
              <span className="num text-[11px] text-muted">{coverage}%</span>
            </div>
            <div className="mt-1.5 flex gap-[3px]">
              {Array.from({ length: 10 }).map((_, index) => (
                <span
                  key={index}
                  className={`h-[3px] flex-1 ${
                    index < Math.round(coverage / 10) ? 'bg-ink' : 'bg-rule'
                  }`}
                />
              ))}
            </div>
          </div>
        </div>
      </section>

      <div>
        {SYLLABUS_BLUEPRINT.map((row) => {
          const mastery = store.state.mastery[row.key] ?? 0;

          return (
            <section key={row.key} className="border-b border-rule py-4">
              <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-0.5">
                <h2 className="text-[15px] font-medium leading-snug text-ink">{row.subject}</h2>
                <span className="num shrink-0 text-[10.5px] text-muted">
                  Target {row.targetMin}–{row.targetMax} · {row.weight}m
                </span>
              </div>

              <div className="mt-0.5">
                <span className="num text-[10px] uppercase tracking-[0.08em] text-muted">
                  {row.tier}
                </span>
                <span className="text-[12px] leading-relaxed text-secondary"> · {row.note}</span>
              </div>

              <div className="mt-2.5 flex items-center gap-3">
                <input
                  type="range"
                  min={0}
                  max={100}
                  step={5}
                  value={mastery}
                  onChange={(event) => store.actions.setMastery(row.key, Number(event.target.value))}
                  aria-label={`${row.subject} mastery`}
                  className="h-3 w-full"
                />
                <span className="num w-8 shrink-0 text-right text-[11px] text-muted">
                  {mastery}%
                </span>
              </div>
            </section>
          );
        })}
      </div>

      <section className="mt-2">
        <button
          type="button"
          onClick={() => setSkipsOpen((prev) => !prev)}
          aria-expanded={skipsOpen}
          className="flex w-full items-baseline justify-between gap-3 border-b border-rule py-3 text-left"
        >
          <span className="text-[13px] text-secondary">
            What we are intentionally skipping
            <span className="num ml-2 text-[10.5px] text-muted">
              {DROPPED_SYLLABUS.skipped.length + DROPPED_SYLLABUS.removedInGate2027.length} items
            </span>
          </span>
          <ChevronDown
            className={`h-3.5 w-3.5 shrink-0 text-muted transition-transform duration-150 ease-out ${
              skipsOpen ? 'rotate-180' : ''
            }`}
          />
        </button>

        {skipsOpen && (
          <div className="grid grid-cols-1 gap-5 border-b border-rule py-4 sm:grid-cols-2">
            <div>
              <div className="eyebrow">Dropped by choice</div>
              <ul className="mt-2 space-y-1.5">
                {DROPPED_SYLLABUS.skipped.map((item) => (
                  <li key={item} className="text-[12.5px] leading-relaxed text-secondary">
                    — {item}
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <div className="eyebrow">Removed in GATE 2027</div>
              <ul className="mt-2 space-y-1.5">
                {DROPPED_SYLLABUS.removedInGate2027.map((item) => (
                  <li key={item} className="text-[12.5px] leading-relaxed text-secondary">
                    — {item}
                  </li>
                ))}
              </ul>
              <p className="mt-2.5 text-[11.5px] text-muted">
                COA and CN in scope: cache, pipelining, IPv4 subnetting, TCP only.
              </p>
            </div>
          </div>
        )}
      </section>
    </div>
  );
};
