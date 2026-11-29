import React, { useMemo, useState } from 'react';
import { Ban, ChevronDown, Crosshair, ShieldAlert, Target } from 'lucide-react';
import { DROPPED_SYLLABUS, SYLLABUS_BLUEPRINT, TARGET_FLOOR } from '../../data/gateSyllabus';
import { GateStore } from '../../hooks/useGateStore';
import { SyllabusTier } from '../../types';
import { getProjectedMarks, getTierProgress } from '../../utils/selectors';

interface SyllabusViewProps {
  store: GateStore;
}

const TIER_CLASS: Record<SyllabusTier, string> = {
  'Non-negotiable': 'border-success-border bg-success-soft text-success',
  'Tier 1': 'border-accent-border bg-accent-soft text-accent',
  'Tier 2': 'border-hairline bg-inset text-muted',
  Selective: 'border-warn-border bg-warn-soft text-warn',
};

export const SyllabusView: React.FC<SyllabusViewProps> = ({ store }) => {
  const [guardrailOpen, setGuardrailOpen] = useState(false);

  const { projected, targetMin, targetMax } = useMemo(
    () => getProjectedMarks(store.state),
    [store.state]
  );
  const tiers = useMemo(() => getTierProgress(store.state), [store.state]);
  const gap = Math.max(0, TARGET_FLOOR - projected);
  const onTarget = projected >= TARGET_FLOOR;

  return (
    <div className="space-y-4">
      <header>
        <h1 className="text-[22px] font-bold tracking-[-0.025em] text-ink sm:text-[24px]">
          Marks Blueprint
        </h1>
        <p className="mt-0.5 text-[13px] text-muted">
          Set mastery honestly — the projection updates instantly against the 65+ floor.
        </p>
      </header>

      {/* Projected marks gauge */}
      <section className="card p-4 sm:p-5">
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
          <div>
            <div className="flex items-center gap-1.5">
              <Target className="h-3.5 w-3.5 text-accent" />
              <span className="eyebrow">Projected raw marks</span>
            </div>
            <div className="mt-1 flex items-baseline gap-1.5">
              <span
                className={`num text-[34px] font-bold leading-none tracking-[-0.03em] ${
                  onTarget ? 'text-success' : 'text-ink'
                }`}
              >
                {projected.toFixed(1)}
              </span>
              <span className="num text-[13px] text-faint">/ 100</span>
            </div>
            <p className="mt-1.5 text-[12px] leading-relaxed text-muted">
              {onTarget
                ? `Above the ${TARGET_FLOOR} floor — protect the revision cadence.`
                : `${gap.toFixed(1)} marks below the ${TARGET_FLOOR} floor.`}{' '}
              Section targets sum to {targetMin}–{targetMax}.
            </p>

            <div className="relative mt-3">
              <div className="h-2 w-full overflow-hidden rounded-full bg-inset">
                <div
                  className={`h-full smooth ${onTarget ? 'bg-success' : 'bg-accent'}`}
                  style={{ width: `${Math.min(100, projected)}%` }}
                />
              </div>
              <div
                className="absolute top-0 h-2 w-px bg-faint"
                style={{ left: '65%' }}
                aria-hidden
              />
            </div>
            <div className="mt-1 flex justify-between num text-[10px] text-faint">
              <span>0</span>
              <span className="text-muted">65 floor</span>
              <span>100</span>
            </div>
          </div>

          <div className="space-y-2">
            {tiers.map((tier) => (
              <div key={tier.key} className="inset px-3 py-2">
                <div className="flex items-baseline justify-between gap-2">
                  <span className="text-[12px] font-semibold text-ink">{tier.label}</span>
                  <span className="num text-[10.5px] text-faint">
                    {tier.targetMin}–{tier.targetMax} marks
                  </span>
                </div>
                <div className="mt-1.5 flex items-center gap-2">
                  <span className="h-1.5 flex-1 overflow-hidden rounded-full bg-card">
                    <span
                      className="block h-full rounded-full bg-accent smooth"
                      style={{ width: `${tier.mastery}%` }}
                    />
                  </span>
                  <span className="num w-8 text-right text-[10.5px] text-muted">
                    {tier.mastery}%
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Subject cards */}
      <div className="grid grid-cols-1 gap-2.5 md:grid-cols-2">
        {SYLLABUS_BLUEPRINT.map((row) => {
          const mastery = store.state.mastery[row.key] ?? 0;

          return (
            <section key={row.key} className="card p-4">
              <div className="flex items-start justify-between gap-2">
                <h2 className="text-[14px] font-semibold leading-snug tracking-[-0.01em] text-ink">
                  {row.subject}
                </h2>
                <span
                  className={`shrink-0 rounded-full border px-2 py-0.5 text-[9.5px] font-bold uppercase tracking-[0.05em] ${TIER_CLASS[row.tier]}`}
                >
                  {row.tier}
                </span>
              </div>

              <div className="mt-1 flex flex-wrap items-baseline gap-x-2 text-[11px]">
                <span className="num text-faint">Weight {row.weight}</span>
                <span className="text-faint">·</span>
                <span className="num font-medium text-muted">
                  Target {row.targetMin}–{row.targetMax}
                </span>
              </div>

              <p className="mt-2 text-[12px] leading-relaxed text-muted">{row.note}</p>

              <div className="mt-3 flex items-center gap-3">
                <input
                  type="range"
                  min={0}
                  max={100}
                  step={5}
                  value={mastery}
                  onChange={(event) => store.actions.setMastery(row.key, Number(event.target.value))}
                  aria-label={`${row.subject} mastery`}
                  className="h-1.5 flex-1 cursor-pointer appearance-none rounded-full bg-inset"
                />
                <span
                  className={`num w-9 text-right text-[12px] font-semibold ${
                    mastery >= 80 ? 'text-success' : mastery >= 40 ? 'text-warn' : 'text-faint'
                  }`}
                >
                  {mastery}%
                </span>
              </div>
            </section>
          );
        })}
      </div>

      {/* Do-not-study guardrail */}
      <section className="card overflow-hidden border-danger-border">
        <button
          type="button"
          onClick={() => setGuardrailOpen((prev) => !prev)}
          aria-expanded={guardrailOpen}
          className="smooth flex w-full items-center gap-2.5 px-4 py-3 text-left hover:bg-inset active:scale-[0.995]"
        >
          <ShieldAlert className="h-4 w-4 shrink-0 text-danger" />
          <span className="min-w-0 flex-1">
            <span className="block text-[13px] font-semibold text-ink">Do-not-study guardrail</span>
            <span className="block text-[11.5px] text-muted">
              Deliberate omissions — protecting time is part of the plan.
            </span>
          </span>
          <ChevronDown
            className={`smooth h-4 w-4 shrink-0 text-faint ${guardrailOpen ? 'rotate-180' : ''}`}
          />
        </button>

        {guardrailOpen && (
          <div className="grid grid-cols-1 gap-4 border-t border-hairline bg-danger-soft px-4 py-4 sm:grid-cols-2">
            <div>
              <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.08em] text-danger">
                <Ban className="h-3 w-3" />
                Intentionally skipped
              </div>
              <ul className="mt-2 space-y-1.5">
                {DROPPED_SYLLABUS.skipped.map((item) => (
                  <li key={item} className="flex gap-2 text-[12px] leading-relaxed text-muted">
                    <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-danger" />
                    {item}
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.08em] text-danger">
                <Crosshair className="h-3 w-3" />
                Removed in GATE 2027
              </div>
              <ul className="mt-2 space-y-1.5">
                {DROPPED_SYLLABUS.removedInGate2027.map((item) => (
                  <li key={item} className="flex gap-2 text-[12px] leading-relaxed text-muted">
                    <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-danger" />
                    {item}
                  </li>
                ))}
              </ul>
              <p className="mt-2.5 text-[11px] leading-relaxed text-faint">
                In scope for COA & CN: cache, pipelining, IPv4 subnetting, TCP only.
              </p>
            </div>
          </div>
        )}
      </section>
    </div>
  );
};
