import React, { useState } from 'react';
import { GateStore } from '../../hooks/useGateStore';
import { MistakeLog } from './MistakeLog';
import { MistakeSheet } from './MistakeSheet';
import { MockSheet } from './MockSheet';
import { MockTracker } from './MockTracker';

interface MistakesViewProps {
  store: GateStore;
}

export const MistakesView: React.FC<MistakesViewProps> = ({ store }) => {
  const [tab, setTab] = useState<'mistakes' | 'mocks'>('mistakes');
  const [formOpen, setFormOpen] = useState(false);

  const revisionCount = store.state.mistakes.filter((entry) => entry.needsRevision).length;

  return (
    <div>
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="display text-[30px] leading-tight text-ink sm:text-[34px]">Log</h1>
          <p className="lede mt-1 text-secondary">
            Mistakes and mock scores — the two records that move marks.
          </p>
        </div>
        <button type="button" onClick={() => setFormOpen(true)} className="btn-line">
          + Record {tab === 'mistakes' ? 'mistake' : 'test'}
        </button>
      </header>

      <div className="mt-5 flex items-baseline justify-between border-b border-rule">
        <div className="flex gap-6">
          {(
            [
              { id: 'mistakes', label: 'Mistakes' },
              { id: 'mocks', label: 'Mocks' },
            ] as const
          ).map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id)}
              aria-current={tab === item.id ? 'page' : undefined}
              className={`-mb-px border-b-2 pb-2 text-[13px] transition-colors duration-150 ease-out ${
                tab === item.id
                  ? 'border-accent font-medium text-ink'
                  : 'border-transparent text-secondary hover:text-ink'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
        <span className="num pb-2 text-[10.5px] uppercase tracking-[0.08em] text-muted">
          {tab === 'mistakes'
            ? `${revisionCount} to revise`
            : `${store.state.mocks.length} logged`}
        </span>
      </div>

      <div className="mt-4">
        {tab === 'mistakes' ? <MistakeLog store={store} /> : <MockTracker store={store} />}
      </div>

      <MistakeSheet
        open={formOpen && tab === 'mistakes'}
        onClose={() => setFormOpen(false)}
        onSave={store.actions.addMistake}
      />
      <MockSheet
        open={formOpen && tab === 'mocks'}
        onClose={() => setFormOpen(false)}
        onSave={store.actions.addMock}
      />
    </div>
  );
};
