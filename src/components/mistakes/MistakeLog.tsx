import React, { useMemo, useState } from 'react';
import { CheckCircle2, RotateCcw, Search, Trash2 } from 'lucide-react';
import { SYLLABUS_BLUEPRINT } from '../../data/gateSyllabus';
import { GateStore } from '../../hooks/useGateStore';
import { FailureReason } from '../../types';
import { formatShortDate } from '../../utils/date';

interface MistakeLogProps {
  store: GateStore;
}

const REASONS: FailureReason[] = ['Concept Gap', 'Silly Calc', 'Missed Edge Case', 'MSQ Trap'];
const SUBJECTS = [...SYLLABUS_BLUEPRINT.map((row) => row.subject), 'Other'];

const REASON_CLASS: Record<FailureReason, string> = {
  'Concept Gap': 'border-accent-border bg-accent-soft text-accent',
  'Silly Calc': 'border-warn-border bg-warn-soft text-warn',
  'Missed Edge Case': 'border-hairline bg-inset text-muted',
  'MSQ Trap': 'border-danger-border bg-danger-soft text-danger',
};

export const MistakeLog: React.FC<MistakeLogProps> = ({ store }) => {
  const [filterSubject, setFilterSubject] = useState('All');
  const [filterReason, setFilterReason] = useState<'All' | FailureReason>('All');
  const [onlyRevision, setOnlyRevision] = useState(false);
  const [search, setSearch] = useState('');

  const mistakes = store.state.mistakes;
  const revisionCount = mistakes.filter((entry) => entry.needsRevision).length;

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase();
    return mistakes.filter((entry) => {
      if (filterSubject !== 'All' && entry.subject !== filterSubject) return false;
      if (filterReason !== 'All' && entry.reason !== filterReason) return false;
      if (onlyRevision && !entry.needsRevision) return false;
      if (
        query &&
        !entry.takeaway.toLowerCase().includes(query) &&
        !entry.source.toLowerCase().includes(query) &&
        !entry.subject.toLowerCase().includes(query)
      ) {
        return false;
      }
      return true;
    });
  }, [mistakes, filterSubject, filterReason, onlyRevision, search]);

  return (
    <div className="space-y-3">
      <div className="card p-2.5">
        <div className="flex flex-wrap items-center gap-1.5">
          <select
            value={filterSubject}
            onChange={(event) => setFilterSubject(event.target.value)}
            aria-label="Filter by subject"
            className="field h-11 min-h-0 w-auto py-0 text-[12px]"
          >
            <option value="All">All subjects</option>
            {SUBJECTS.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>

          <select
            value={filterReason}
            onChange={(event) => setFilterReason(event.target.value as 'All' | FailureReason)}
            aria-label="Filter by reason"
            className="field h-11 min-h-0 w-auto py-0 text-[12px]"
          >
            <option value="All">All reasons</option>
            {REASONS.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={() => setOnlyRevision((prev) => !prev)}
            aria-pressed={onlyRevision}
            className={`smooth inline-flex h-11 items-center gap-1.5 rounded-control border px-2.5 text-[11.5px] font-semibold active:scale-[0.97] ${
              onlyRevision
                ? 'border-warn-border bg-warn-soft text-warn'
                : 'border-hairline bg-inset text-muted hover:text-ink'
            }`}
          >
            <RotateCcw className="h-3 w-3" />
            Revise ({revisionCount})
          </button>

          <div className="relative ml-auto w-full sm:w-52">
            <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-faint" />
            <input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search takeaways"
              aria-label="Search mistakes"
              className="field h-11 min-h-0 py-0 pl-8 text-[12px]"
            />
          </div>
        </div>
      </div>

      {filtered.map((entry) => (
        <article key={entry.id} className="card p-3.5">
          <div className="flex items-start justify-between gap-2">
            <div className="flex min-w-0 flex-wrap items-center gap-1.5">
              <span className="chip">{entry.subject}</span>
              <span className="num truncate text-[10.5px] text-faint">{entry.source}</span>
              <span className="chip num">{entry.questionType}</span>
              <span
                className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold ${REASON_CLASS[entry.reason]}`}
              >
                {entry.reason}
              </span>
            </div>

            <button
              type="button"
              onClick={() => store.actions.deleteMistake(entry.id)}
              className="smooth -m-2 flex h-11 w-11 shrink-0 items-center justify-center rounded-lg text-muted hover:text-danger active:scale-95"
              aria-label="Delete mistake"
            >
              <Trash2 className="h-3.5 w-3.5" />
            </button>
          </div>

          <p className="mt-2 text-[13px] leading-relaxed text-ink">{entry.takeaway}</p>

          <div className="mt-2.5 flex items-center justify-between gap-2">
            <span className="num text-[10.5px] text-faint">{formatShortDate(entry.createdAt)}</span>
            <button
              type="button"
              onClick={() => store.actions.toggleMistakeRevision(entry.id)}
              aria-pressed={!entry.needsRevision}
              className={`smooth inline-flex min-h-[44px] items-center gap-1.5 rounded-full border px-3 text-[11.5px] font-semibold active:scale-[0.97] ${
                entry.needsRevision
                  ? 'border-warn-border bg-warn-soft text-warn'
                  : 'border-success-border bg-success-soft text-success'
              }`}
            >
              {entry.needsRevision ? (
                <>
                  <RotateCcw className="h-3 w-3" />
                  Needs revision
                </>
              ) : (
                <>
                  <CheckCircle2 className="h-3 w-3" />
                  Reviewed
                </>
              )}
            </button>
          </div>
        </article>
      ))}

      {filtered.length === 0 && (
        <div className="card px-6 py-12 text-center">
          <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-full bg-accent-soft">
            <CheckCircle2 className="h-5 w-5 text-accent" />
          </div>
          <h3 className="mt-3 text-[14px] font-semibold text-ink">
            {mistakes.length === 0 ? 'A clean slate' : 'Nothing matches these filters'}
          </h3>
          <p className="mx-auto mt-1 max-w-xs text-[12.5px] leading-relaxed text-muted">
            {mistakes.length === 0
              ? 'Log the first wrong answer within ten minutes of finishing a PYQ set — that habit is worth more than extra lectures.'
              : 'Relax the filters to see the rest of your notebook.'}
          </p>
        </div>
      )}
    </div>
  );
};
