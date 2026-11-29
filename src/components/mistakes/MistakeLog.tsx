import React, { useMemo, useState } from 'react';
import { CheckCircle2, Filter, Plus, RotateCcw, Search, Trash2, X } from 'lucide-react';
import { SYLLABUS_BLUEPRINT } from '../../data/gateSyllabus';
import { GateStore } from '../../hooks/useGateStore';
import { FailureReason, MistakeEntry, QuestionType } from '../../types';
import { createId, formatShortDate, getTodayISO } from '../../utils/date';

interface MistakeLogProps {
  store: GateStore;
}

const QUESTION_TYPES: QuestionType[] = ['MCQ', 'NAT', 'MSQ'];
const REASONS: FailureReason[] = ['Concept Gap', 'Silly Calc', 'Missed Edge Case', 'MSQ Trap'];

const REASON_STYLE: Record<FailureReason, string> = {
  'Concept Gap': 'border-sky-500/30 bg-sky-500/10 text-sky-300',
  'Silly Calc': 'border-amber-500/30 bg-amber-500/10 text-amber-300',
  'Missed Edge Case': 'border-violet-500/30 bg-violet-500/10 text-violet-300',
  'MSQ Trap': 'border-rose-500/30 bg-rose-500/10 text-rose-300',
};

const SUBJECTS = [...SYLLABUS_BLUEPRINT.map((row) => row.subject), 'Other'];

export const MistakeLog: React.FC<MistakeLogProps> = ({ store }) => {
  const [showForm, setShowForm] = useState(false);
  const [subject, setSubject] = useState(SUBJECTS[0]);
  const [source, setSource] = useState('');
  const [questionType, setQuestionType] = useState<QuestionType>('MCQ');
  const [reason, setReason] = useState<FailureReason>('Concept Gap');
  const [takeaway, setTakeaway] = useState('');
  const [error, setError] = useState<string | null>(null);

  const [filterSubject, setFilterSubject] = useState('All');
  const [filterReason, setFilterReason] = useState<'All' | FailureReason>('All');
  const [onlyRevision, setOnlyRevision] = useState(false);
  const [search, setSearch] = useState('');

  const mistakes = store.state.mistakes;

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

  const revisionCount = mistakes.filter((entry) => entry.needsRevision).length;

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    if (!takeaway.trim()) {
      setError('Write the one-line takeaway — that is the part you will revise.');
      return;
    }

    const entry: MistakeEntry = {
      id: createId('mis'),
      createdAt: getTodayISO(),
      subject,
      source: source.trim() || 'Unspecified source',
      questionType,
      reason,
      takeaway: takeaway.trim(),
      needsRevision: true,
    };

    store.actions.addMistake(entry);
    setSource('');
    setTakeaway('');
    setError(null);
    setShowForm(false);
  };

  return (
    <div className="space-y-3.5">
      <div className="war-card overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-zinc-800/80 px-4 py-3 sm:px-5">
          <div className="flex items-center gap-2">
            <h2 className="text-sm font-medium text-zinc-100">Mistake notebook</h2>
            <span className="font-mono text-[10px] text-zinc-500">
              {mistakes.length} logged · {revisionCount} to revise
            </span>
          </div>
          <button
            type="button"
            onClick={() => setShowForm((prev) => !prev)}
            className={showForm ? 'war-btn-secondary text-xs' : 'war-btn-primary text-xs'}
          >
            {showForm ? <X className="h-3.5 w-3.5" /> : <Plus className="h-3.5 w-3.5" />}
            {showForm ? 'Cancel' : 'Log mistake'}
          </button>
        </div>

        {showForm && (
          <form onSubmit={handleSubmit} className="border-b border-zinc-800 bg-zinc-950/60 p-4 sm:px-5">
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-12">
              <div className="sm:col-span-4">
                <label className="mb-1 block text-[10px] uppercase tracking-wider text-zinc-500">
                  Subject
                </label>
                <select
                  value={subject}
                  onChange={(event) => setSubject(event.target.value)}
                  className="war-select w-full text-xs"
                >
                  {SUBJECTS.map((item) => (
                    <option key={item} value={item}>
                      {item}
                    </option>
                  ))}
                </select>
              </div>
              <div className="sm:col-span-4">
                <label className="mb-1 block text-[10px] uppercase tracking-wider text-zinc-500">
                  Source
                </label>
                <input
                  type="text"
                  placeholder="PYQ 2019 / Mock #3 / GO Class Q12"
                  value={source}
                  onChange={(event) => setSource(event.target.value)}
                  className="war-input text-xs"
                />
              </div>
              <div className="sm:col-span-4">
                <label className="mb-1 block text-[10px] uppercase tracking-wider text-zinc-500">
                  Question type
                </label>
                <div className="grid grid-cols-3 gap-1">
                  {QUESTION_TYPES.map((type) => (
                    <button
                      key={type}
                      type="button"
                      onClick={() => setQuestionType(type)}
                      className={`rounded-md border py-1.5 font-mono text-[11px] font-medium transition-colors ${
                        questionType === type
                          ? 'border-emerald-500/40 bg-emerald-500/15 text-emerald-300'
                          : 'border-zinc-800 bg-zinc-950 text-zinc-400'
                      }`}
                    >
                      {type}
                    </button>
                  ))}
                </div>
              </div>

              <div className="sm:col-span-12">
                <label className="mb-1 block text-[10px] uppercase tracking-wider text-zinc-500">
                  Failure reason
                </label>
                <div className="flex flex-wrap gap-1.5">
                  {REASONS.map((item) => (
                    <button
                      key={item}
                      type="button"
                      onClick={() => setReason(item)}
                      className={`rounded-md border px-2.5 py-1 text-[11px] font-medium transition-colors ${
                        reason === item
                          ? REASON_STYLE[item]
                          : 'border-zinc-800 bg-zinc-950 text-zinc-400 hover:text-zinc-200'
                      }`}
                    >
                      {item}
                    </button>
                  ))}
                </div>
              </div>

              <div className="sm:col-span-12">
                <label className="mb-1 block text-[10px] uppercase tracking-wider text-zinc-500">
                  Takeaway (one line)
                </label>
                <input
                  type="text"
                  placeholder="Always check GM == AM before claiming diagonalizable"
                  value={takeaway}
                  onChange={(event) => setTakeaway(event.target.value)}
                  className="war-input text-xs"
                  required
                />
              </div>
            </div>

            {error && <p className="mt-2 text-[11px] text-rose-400">{error}</p>}

            <div className="mt-3 flex justify-end">
              <button type="submit" className="war-btn-primary text-xs">
                Save mistake
              </button>
            </div>
          </form>
        )}

        {/* Filters */}
        <div className="flex flex-col gap-2 border-b border-zinc-800/70 px-4 py-2.5 sm:flex-row sm:items-center sm:justify-between sm:px-5">
          <div className="flex flex-wrap items-center gap-1.5">
            <Filter className="h-3 w-3 text-zinc-500" />
            <select
              value={filterSubject}
              onChange={(event) => setFilterSubject(event.target.value)}
              className="war-select py-1 text-[11px]"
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
              className="war-select py-1 text-[11px]"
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
              className={`inline-flex items-center gap-1 rounded-md border px-2 py-1 text-[11px] font-medium transition-colors ${
                onlyRevision
                  ? 'border-amber-500/40 bg-amber-500/15 text-amber-300'
                  : 'border-zinc-800 bg-zinc-950 text-zinc-400'
              }`}
            >
              <RotateCcw className="h-3 w-3" />
              Needs revision ({revisionCount})
            </button>
          </div>

          <div className="relative w-full sm:w-52">
            <Search className="pointer-events-none absolute left-2.5 top-2 h-3.5 w-3.5 text-zinc-500" />
            <input
              type="text"
              placeholder="Search takeaways..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              className="war-input py-1.5 pl-8 text-xs"
            />
          </div>
        </div>

        <div className="divide-y divide-zinc-800/60">
          {filtered.map((entry) => (
            <div key={entry.id} className="flex items-start justify-between gap-3 px-4 py-3 sm:px-5">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="text-[11px] font-medium text-zinc-200">{entry.subject}</span>
                  <span className="font-mono text-[10px] text-zinc-500">{entry.source}</span>
                  <span className="rounded border border-zinc-800 bg-zinc-950 px-1.5 py-0.5 font-mono text-[10px] text-zinc-400">
                    {entry.questionType}
                  </span>
                  <span
                    className={`rounded border px-1.5 py-0.5 font-mono text-[10px] ${REASON_STYLE[entry.reason]}`}
                  >
                    {entry.reason}
                  </span>
                  <span className="font-mono text-[10px] text-zinc-600">
                    {formatShortDate(entry.createdAt)}
                  </span>
                </div>
                <p className="mt-1 text-xs leading-relaxed text-zinc-300">{entry.takeaway}</p>
              </div>

              <div className="flex shrink-0 items-center gap-1">
                <button
                  type="button"
                  onClick={() => store.actions.toggleMistakeRevision(entry.id)}
                  className={`inline-flex items-center gap-1 rounded-md border px-2 py-1 text-[10px] font-medium transition-colors ${
                    entry.needsRevision
                      ? 'border-amber-500/35 bg-amber-500/10 text-amber-300'
                      : 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300'
                  }`}
                >
                  {entry.needsRevision ? (
                    <>
                      <RotateCcw className="h-3 w-3" />
                      Revise
                    </>
                  ) : (
                    <>
                      <CheckCircle2 className="h-3 w-3" />
                      Done
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => store.actions.deleteMistake(entry.id)}
                  className="rounded p-1.5 text-zinc-500 hover:text-rose-400"
                  aria-label="Delete mistake"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          ))}

          {filtered.length === 0 && (
            <div className="px-4 py-10 text-center text-xs text-zinc-500">
              {mistakes.length === 0
                ? 'No mistakes logged yet. Every wrong PYQ goes here within 10 minutes.'
                : 'No entries match these filters.'}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
