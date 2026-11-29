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

const chipClass = (active: boolean) =>
  `smooth min-h-[44px] rounded-full border px-3 text-[12px] font-semibold active:scale-[0.97] ${
    active
      ? 'border-accent-border bg-accent-soft text-accent'
      : 'border-hairline bg-inset text-muted hover:text-ink'
  }`;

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

  return (
    <Sheet
      open={open}
      onClose={() => {
        reset();
        onClose();
      }}
      title="Log a mistake"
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
            placeholder="PYQ 2019 · Mock #3 · GO Class Q12"
            className="field mt-1.5"
          />
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <span className="eyebrow">Question type</span>
            <div className="mt-1.5 flex gap-1.5">
              {TYPES.map((type) => (
                <button
                  key={type}
                  type="button"
                  onClick={() => setQuestionType(type)}
                  className={`${chipClass(questionType === type)} num flex-1`}
                >
                  {type}
                </button>
              ))}
            </div>
          </div>

          <div>
            <span className="eyebrow">Failure reason</span>
            <div className="mt-1.5 flex flex-wrap gap-1.5">
              {REASONS.map((item) => (
                <button
                  key={item}
                  type="button"
                  onClick={() => setReason(item)}
                  className={chipClass(reason === item)}
                >
                  {item}
                </button>
              ))}
            </div>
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

        {error && <p className="text-[12px] text-danger">{error}</p>}

        <div className="sticky bottom-0 -mx-5 -mb-5 mt-1 flex gap-2 border-t border-hairline bg-card px-5 py-3 sm:-mx-6 sm:-mb-6 sm:px-6">
          <button type="button" onClick={onClose} className="btn-ghost flex-1">
            Cancel
          </button>
          <button type="submit" className="btn flex-1">
            Save mistake
          </button>
        </div>
      </form>
    </Sheet>
  );
};
