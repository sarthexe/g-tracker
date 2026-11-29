import React, { useMemo, useState } from 'react';
import { Check } from 'lucide-react';
import { SYLLABUS_BLUEPRINT } from '../../data/gateSyllabus';
import { GateStore } from '../../hooks/useGateStore';
import { FailureReason } from '../../types';
import { formatShortDate } from '../../utils/date';

interface MistakeLogProps {
  store: GateStore;
}

const REASONS: FailureReason[] = ['Concept Gap', 'Silly Calc', 'Missed Edge Case', 'MSQ Trap'];
const SUBJECTS = [...SYLLABUS_BLUEPRINT.map((row) => row.subject), 'Other'];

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
    <div>
      <div className="flex flex-wrap items-center gap-2 border-b border-rule pb-3">
        <select
          value={filterSubject}
          onChange={(event) => setFilterSubject(event.target.value)}
          aria-label="Filter by subject"
          className="field w-auto py-1.5 text-[12px]"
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
          className="field w-auto py-1.5 text-[12px]"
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
          className="flex items-center gap-1.5 py-1 text-[12px] text-secondary hover:text-ink"
        >
          <span
            className={`flex h-[13px] w-[13px] items-center justify-center border-[1.5px] ${
              onlyRevision ? 'border-ink bg-ink text-canvas' : 'border-rule text-transparent'
            }`}
            style={{ borderRadius: '2px' }}
          >
            <Check className="h-2.5 w-2.5 stroke-[2.5]" />
          </span>
          Needs revision ({revisionCount})
        </button>

        <input
          type="search"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Search takeaways"
          aria-label="Search mistakes"
          className="field ml-auto w-full py-1.5 text-[12px] sm:w-48"
        />
      </div>

      {filtered.map((entry) => (
        <article key={entry.id} className="flex items-start gap-4 border-b border-rule py-4">
          <div className="min-w-0 flex-1">
            <p
              className={`text-[14px] leading-relaxed ${
                entry.needsRevision ? 'text-ink' : 'text-muted'
              }`}
            >
              {entry.takeaway}
            </p>
            <p className="num mt-1.5 text-[10.5px] uppercase tracking-[0.04em] text-muted">
              {entry.subject} · {entry.source} · {entry.questionType} · {entry.reason} ·{' '}
              {formatShortDate(entry.createdAt)}
            </p>
          </div>

          <button
            type="button"
            onClick={() => store.actions.toggleMistakeRevision(entry.id)}
            aria-pressed={!entry.needsRevision}
            className="flex shrink-0 items-center gap-1.5 pt-0.5 text-[11.5px] text-secondary hover:text-ink"
          >
            <span
              className={`flex h-[14px] w-[14px] items-center justify-center border-[1.5px] ${
                entry.needsRevision ? 'border-rule text-transparent' : 'border-ink bg-ink text-canvas'
              }`}
              style={{ borderRadius: '2px' }}
            >
              <Check className="h-2.5 w-2.5 stroke-[2.5]" />
            </span>
            Reviewed
          </button>

          <button
            type="button"
            onClick={() => store.actions.deleteMistake(entry.id)}
            className="-mr-1 -mt-1 p-1.5 text-muted hover:text-ink"
            aria-label="Delete mistake"
          >
            ×
          </button>
        </article>
      ))}

      {filtered.length === 0 && (
        <div className="border-b border-rule py-10">
          <p className="text-[13.5px] leading-relaxed text-secondary">
            {mistakes.length === 0
              ? 'No entries yet. Record the first wrong answer within ten minutes of finishing a PYQ set.'
              : 'Nothing matches these filters.'}
          </p>
        </div>
      )}
    </div>
  );
};
