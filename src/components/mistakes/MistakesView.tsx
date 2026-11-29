import React, { useState } from 'react';
import { BarChart3, NotebookPen, Plus } from 'lucide-react';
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
    <div className="space-y-3">
      <header>
        <h1 className="text-[22px] font-bold tracking-[-0.025em] text-ink sm:text-[24px]">
          Mistakes & Mocks
        </h1>
        <p className="mt-0.5 text-[13px] text-muted">
          The two artefacts that turn practice into marks.
        </p>
      </header>

      <div
        className="sticky top-14 z-20 -mx-4 flex items-center gap-2 border-b border-hairline px-4 py-2 backdrop-blur-xl sm:-mx-6 sm:px-6"
        style={{ backgroundColor: 'var(--nav-bg)' }}
      >
        <div className="flex w-full items-center gap-0.5 rounded-control border border-hairline bg-inset p-0.5 sm:w-auto">
          <button
            type="button"
            onClick={() => setTab('mistakes')}
            className={`smooth inline-flex min-h-[42px] flex-1 items-center justify-center gap-1.5 rounded-[9px] px-3 text-[12px] font-semibold active:scale-[0.98] sm:flex-none ${
              tab === 'mistakes' ? 'bg-card text-ink' : 'text-muted hover:text-ink'
            }`}
          >
            <NotebookPen className="h-3.5 w-3.5" />
            Mistakes
            {revisionCount > 0 && (
              <span className="num rounded-full bg-warn-soft px-1.5 text-[10px] font-bold text-warn">
                {revisionCount}
              </span>
            )}
          </button>
          <button
            type="button"
            onClick={() => setTab('mocks')}
            className={`smooth inline-flex min-h-[42px] flex-1 items-center justify-center gap-1.5 rounded-[9px] px-3 text-[12px] font-semibold active:scale-[0.98] sm:flex-none ${
              tab === 'mocks' ? 'bg-card text-ink' : 'text-muted hover:text-ink'
            }`}
          >
            <BarChart3 className="h-3.5 w-3.5" />
            Mocks
            {store.state.mocks.length > 0 && (
              <span className="num rounded-full bg-inset px-1.5 text-[10px] font-bold text-muted">
                {store.state.mocks.length}
              </span>
            )}
          </button>
        </div>

        <button type="button" onClick={() => setFormOpen(true)} className="btn ml-auto shrink-0 px-3">
          <Plus className="h-4 w-4" />
          <span className="hidden sm:inline">{tab === 'mistakes' ? 'Log mistake' : 'Log test'}</span>
          <span className="sm:hidden">{tab === 'mistakes' ? 'Mistake' : 'Test'}</span>
        </button>
      </div>

      {tab === 'mistakes' ? <MistakeLog store={store} /> : <MockTracker store={store} />}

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
