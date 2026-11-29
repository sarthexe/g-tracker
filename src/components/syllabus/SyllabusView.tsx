import React, { useMemo } from 'react';
import { Ban, Crosshair, Info, ShieldAlert, Target } from 'lucide-react';
import { DROPPED_SYLLABUS, SYLLABUS_BLUEPRINT, TARGET_FLOOR } from '../../data/gateSyllabus';
import { GateStore } from '../../hooks/useGateStore';
import { SyllabusTier } from '../../types';
import { getProjectedMarks, getSyllabusCoverage } from '../../utils/selectors';

interface SyllabusViewProps {
  store: GateStore;
}

const TIER_STYLE: Record<SyllabusTier, string> = {
  'Non-negotiable': 'border-emerald-500/40 bg-emerald-500/15 text-emerald-300',
  'Tier 1': 'border-violet-500/35 bg-violet-500/15 text-violet-300',
  'Tier 2': 'border-sky-500/35 bg-sky-500/15 text-sky-300',
  Selective: 'border-amber-500/35 bg-amber-500/15 text-amber-300',
};

export const SyllabusView: React.FC<SyllabusViewProps> = ({ store }) => {
  const { projected, targetMin, targetMax } = useMemo(
    () => getProjectedMarks(store.state),
    [store.state]
  );
  const coverage = useMemo(() => getSyllabusCoverage(store.state), [store.state]);
  const gapToFloor = Math.max(0, TARGET_FLOOR - projected);

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl font-semibold tracking-tight text-zinc-100 sm:text-2xl">
          High-ROI Marks Blueprint
        </h1>
        <p className="mt-0.5 text-xs text-zinc-500">
          65+ strategy · set mastery per subject to project your raw score
        </p>
      </div>

      {/* Score projection */}
      <section className="war-card p-4 sm:p-5">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div>
            <div className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-wider text-zinc-500">
              <Target className="h-3 w-3 text-emerald-400" />
              Projected raw marks
            </div>
            <div className="mt-1 flex items-baseline gap-1.5">
              <span
                className={`font-mono text-3xl font-bold ${
                  projected >= TARGET_FLOOR ? 'text-emerald-400' : 'text-amber-400'
                }`}
              >
                {projected.toFixed(1)}
              </span>
              <span className="font-mono text-xs text-zinc-500">/ 100</span>
            </div>
            <p className="mt-1 text-[11px] text-zinc-500">
              {gapToFloor > 0
                ? `${gapToFloor.toFixed(1)} marks below the ${TARGET_FLOOR} floor`
                : `Above the ${TARGET_FLOOR} floor — hold the revision cadence`}
            </p>
          </div>

          <div>
            <div className="font-mono text-[10px] uppercase tracking-wider text-zinc-500">
              Subject targets
            </div>
            <div className="mt-1 flex items-baseline gap-1.5">
              <span className="font-mono text-3xl font-bold text-zinc-100">
                {targetMin}–{targetMax}
              </span>
              <span className="font-mono text-xs text-zinc-500">marks</span>
            </div>
            <p className="mt-1 text-[11px] text-zinc-500">
              Sum of the eight section targets below
            </p>
          </div>

          <div>
            <div className="font-mono text-[10px] uppercase tracking-wider text-zinc-500">
              Syllabus coverage
            </div>
            <div className="mt-1 flex items-baseline gap-1.5">
              <span className="font-mono text-3xl font-bold text-zinc-100">{coverage}%</span>
            </div>
            <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-zinc-800">
              <div
                className="h-full bg-emerald-500 transition-all"
                style={{ width: `${coverage}%` }}
              />
            </div>
          </div>
        </div>

        <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-zinc-800">
          <div
            className={`h-full transition-all ${projected >= TARGET_FLOOR ? 'bg-emerald-400' : 'bg-amber-400'}`}
            style={{ width: `${Math.min(100, projected)}%` }}
          />
        </div>
        <div className="mt-1 flex justify-between font-mono text-[10px] text-zinc-600">
          <span>0</span>
          <span className="text-emerald-500/80">65 floor</span>
          <span>100</span>
        </div>
      </section>

      {/* Blueprint rows */}
      <section className="space-y-2.5">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-medium text-zinc-200">Subject mastery</h2>
          <span className="font-mono text-[10px] uppercase tracking-wider text-zinc-500">
            Weight · Target
          </span>
        </div>

        <div className="space-y-2">
          {SYLLABUS_BLUEPRINT.map((row) => {
            const mastery = store.state.mastery[row.key] ?? 0;
            const projectedRow = (mastery / 100) * ((row.targetMin + row.targetMax) / 2);

            return (
              <div key={row.key} className="war-card p-3.5 sm:p-4">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="text-sm font-medium text-zinc-100">{row.subject}</h3>
                      <span
                        className={`rounded border px-1.5 py-0.5 font-mono text-[10px] font-medium ${TIER_STYLE[row.tier]}`}
                      >
                        {row.tier}
                      </span>
                    </div>
                    <div className="mt-0.5 font-mono text-[10px] text-zinc-500">
                      Weight {row.weight} marks · target {row.targetMin}–{row.targetMax}
                    </div>
                  </div>

                  <div className="text-right">
                    <div className="font-mono text-sm font-semibold text-zinc-100">
                      {projectedRow.toFixed(1)}
                      <span className="text-[10px] font-normal text-zinc-500">
                        {' '}
                        / {row.targetMax}
                      </span>
                    </div>
                    <div className="font-mono text-[10px] uppercase tracking-wider text-zinc-500">
                      projected
                    </div>
                  </div>
                </div>

                <p className="mt-1.5 text-[11px] leading-relaxed text-zinc-500">{row.note}</p>

                <div className="mt-2.5 flex items-center gap-3">
                  <input
                    type="range"
                    min={0}
                    max={100}
                    step={5}
                    value={mastery}
                    onChange={(event) =>
                      store.actions.setMastery(row.key, Number(event.target.value))
                    }
                    aria-label={`${row.subject} mastery`}
                    className="h-1.5 flex-1 cursor-pointer rounded-lg bg-zinc-800"
                  />
                  <span
                    className={`w-10 text-right font-mono text-xs font-medium ${
                      mastery >= 80
                        ? 'text-emerald-400'
                        : mastery >= 40
                          ? 'text-amber-400'
                          : 'text-zinc-500'
                    }`}
                  >
                    {mastery}%
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Dropped syllabus guardrail */}
      <section className="war-card overflow-hidden border-amber-500/25">
        <div className="flex items-center gap-2 border-b border-zinc-800/80 px-4 py-3 sm:px-5">
          <ShieldAlert className="h-4 w-4 text-amber-400" />
          <div>
            <h2 className="text-sm font-medium text-zinc-100">Do-not-study guardrail</h2>
            <p className="text-[11px] text-zinc-500">
              Deliberate omissions — protecting time is part of the 65+ plan.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 divide-y divide-zinc-800/70 sm:grid-cols-2 sm:divide-y-0">
          <div className="px-4 py-3.5 sm:border-r sm:border-zinc-800/70 sm:px-5">
            <div className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-wider text-amber-300/90">
              <Ban className="h-3 w-3" />
              Intentionally skipped
            </div>
            <ul className="mt-2 space-y-1.5">
              {DROPPED_SYLLABUS.skipped.map((item) => (
                <li key={item} className="flex gap-2 text-[11px] leading-relaxed text-zinc-400">
                  <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-amber-500/70" />
                  {item}
                </li>
              ))}
            </ul>
          </div>

          <div className="px-4 py-3.5 sm:px-5">
            <div className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-wider text-rose-300/90">
              <Info className="h-3 w-3" />
              Removed in GATE 2027
            </div>
            <ul className="mt-2 space-y-1.5">
              {DROPPED_SYLLABUS.removedInGate2027.map((item) => (
                <li key={item} className="flex gap-2 text-[11px] leading-relaxed text-zinc-400">
                  <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-rose-500/70" />
                  {item}
                </li>
              ))}
            </ul>
            <div className="mt-3 flex items-start gap-1.5 rounded-lg border border-zinc-800 bg-zinc-950/60 px-2.5 py-2 text-[10px] leading-relaxed text-zinc-500">
              <Crosshair className="mt-0.5 h-3 w-3 shrink-0 text-emerald-400/80" />
              Only cache, pipelining, IPv4 subnetting and TCP are in scope for COA & CN.
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
