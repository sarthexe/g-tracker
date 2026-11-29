import React, { useState } from 'react';
import { SYLLABUS_BLUEPRINT } from '../../data/gateSyllabus';
import { FailureReason, MistakeEntry, QuestionType } from '../../types';
import { createId, getTodayISO } from '../../utils/date';
import { Sheet } from '../ui/Sheet';

interface MistakeSheetProps {
  open: boolean;
  onClose: () => void;
  onSave: (entry: MistakeEntry) => void;
}

const SUBJECTS = [...SYLLABUS_BLUEPRINT.map((row) => row.subject), 'Other'];
const TYPES: QuestionType[] = ['MCQ', 'NAT', 'MSQ'];
const REASONS: FailureReason[] = ['Concept Gap', 'Silly Calc', 'Missed Edge Case', 'MSQ Trap'];

export const MistakeSheet: React.FC<MistakeSheetProps> = ({ open, onClose, onSave }) => {
  const [subject, setSubject] = useState(SUBJECTS[0]);
  const [source, setSource] = useState('');
  const [questionType, setQuestionType] = useState<QuestionType>('MCQ');
  const [reason, setReason] = useState<FailureReason>('Concept Gap');
  const [takeaway, setTakeaway] = useState('');
  const [error, setError] = useState<string | null>(null);

  const reset = () => {
    setSource('');
    setTakeaway('');
    setError(null);
  };

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    if (!takeaway.trim()) {
      setError('One line: what will you remember next time?');
      return;
    }

    onSave({
      id: createId('mis'),
      createdAt: getTodayISO(),
      subject,
      source: source.trim() || 'Unspecified source',
      questionType,
      reason,
      takeaway: takeaway.trim(),
      needsRevision: true,
    });
    reset();
    onClose();
  };

  const segClass = (active: boolean) =>
    `min-h-[38px] flex-1 border px-2 text-[12px] transition-colors duration-150 ease-out ${
      active
        ? 'border-ink bg-ink text-canvas'
        : 'border-rule text-secondary hover:border-ink hover:text-ink'
    }`;

  return (
    <Sheet
      open={open}
      onClose={() => {
        reset();
        onClose();
      }}
      title="Record a mistake"
      description="Fifteen seconds now saves the same error in February."
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label htmlFor="mistake-subject" className="eyebrow">
            Subject
          </label>
          <select
            id="mistake-subject"
            value={subject}
            onChange={(event) => setSubject(event.target.value)}
            className="field mt-1.5"
          >
            {SUBJECTS.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="mistake-source" className="eyebrow">
            Source
          </label>
          <input
            id="mistake-source"
            type="text"
            value={source}
            onChange={(event) => setSource(event.target.value)}
            placeholder="PYQ 2019 · Mock 3 · GO Q12"
            className="field mt-1.5"
          />
        </div>

        <div>
          <span className="eyebrow">Question type</span>
          <div className="mt-1.5 flex">
            {TYPES.map((type) => (
              <button
                key={type}
                type="button"
                onClick={() => setQuestionType(type)}
                className={`${segClass(questionType === type)} num -ml-px first:ml-0`}
              >
                {type}
              </button>
            ))}
          </div>
        </div>

        <div>
          <span className="eyebrow">Reason</span>
          <div className="mt-1.5 flex flex-wrap gap-1.5">
            {REASONS.map((item) => (
              <button
                key={item}
                type="button"
                onClick={() => setReason(item)}
                className={`min-h-[36px] border px-2.5 text-[12px] transition-colors duration-150 ease-out ${
                  reason === item
                    ? 'border-ink bg-ink text-canvas'
                    : 'border-rule text-secondary hover:border-ink hover:text-ink'
                }`}
              >
                {item}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label htmlFor="mistake-takeaway" className="eyebrow">
            Takeaway
          </label>
          <input
            id="mistake-takeaway"
            type="text"
            value={takeaway}
            onChange={(event) => setTakeaway(event.target.value)}
            placeholder="Check GM = AM before claiming diagonalizable"
            className="field mt-1.5"
            autoFocus
          />
        </div>

        {error && <p className="text-[12px] text-ink">{error}</p>}

        <div className="-mx-5 -mb-5 flex gap-2 border-t border-rule px-5 py-3 sm:-mx-6 sm:-mb-6 sm:px-6">
          <button type="button" onClick={onClose} className="btn-line flex-1">
            Cancel
          </button>
          <button type="submit" className="btn flex-1">
            Save
          </button>
        </div>
      </form>
    </Sheet>
  );
};
