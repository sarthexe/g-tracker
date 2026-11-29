import React, { useState } from 'react';
import { BarChart3, NotebookPen } from 'lucide-react';
import { GateStore } from '../../hooks/useGateStore';
import { MistakeLog } from './MistakeLog';
import { MockTracker } from './MockTracker';

interface MistakesViewProps {
  store: GateStore;
}

export const MistakesView: React.FC<MistakesViewProps> = ({ store }) => {
  const [tab, setTab] = useState<'mistakes' | 'mocks'>('mistakes');
  const revisionCount = store.state.mistakes.filter((entry) => entry.needsRevision).length;

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-semibold tracking-tight text-zinc-100 sm:text-2xl">
            Mistakes & Mocks
          </h1>
          <p className="mt-0.5 text-xs text-zinc-500">
            The two artefacts that convert practice into marks.
          </p>
        </div>

        <div className="inline-flex rounded-lg border border-zinc-800 bg-zinc-950 p-1">
          <button
            type="button"
            onClick={() => setTab('mistakes')}
            className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
              tab === 'mistakes' ? 'bg-zinc-800 text-zinc-100' : 'text-zinc-400 hover:text-zinc-200'
            }`}
          >
            <NotebookPen className="h-3.5 w-3.5" />
            Mistake log{revisionCount > 0 ? ` · ${revisionCount}` : ''}
          </button>
          <button
            type="button"
            onClick={() => setTab('mocks')}
            className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
              tab === 'mocks' ? 'bg-zinc-800 text-zinc-100' : 'text-zinc-400 hover:text-zinc-200'
            }`}
          >
            <BarChart3 className="h-3.5 w-3.5" />
            Mock tracker{store.state.mocks.length > 0 ? ` · ${store.state.mocks.length}` : ''}
          </button>
        </div>
      </div>

      {tab === 'mistakes' ? <MistakeLog store={store} /> : <MockTracker store={store} />}
    </div>
  );
};
