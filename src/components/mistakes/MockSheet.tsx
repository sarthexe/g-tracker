import React, { useState } from 'react';
import { MockEntry, MockType } from '../../types';
import { createId, getTodayISO } from '../../utils/date';
import { Sheet } from '../ui/Sheet';

interface MockSheetProps {
  open: boolean;
  onClose: () => void;
  onSave: (entry: MockEntry) => void;
}

const chipClass = (active: boolean) =>
  `smooth min-h-[44px] rounded-full border px-3.5 text-[12px] font-semibold active:scale-[0.97] ${
    active
      ? 'border-accent-border bg-accent-soft text-accent'
      : 'border-hairline bg-inset text-muted hover:text-ink'
  }`;

export const MockSheet: React.FC<MockSheetProps> = ({ open, onClose, onSave }) => {
  const [date, setDate] = useState(getTodayISO());
  const [name, setName] = useState('');
  const [type, setType] = useState<MockType>('FLT');
  const [score, setScore] = useState('');
  const [accuracy, setAccuracy] = useState('');
  const [attempted, setAttempted] = useState('');
  const [mcq, setMcq] = useState('');
  const [nat, setNat] = useState('');
  const [msq, setMsq] = useState('');
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    const scoreNum = parseFloat(score);

    if (!name.trim()) {
      setError('Give the test a name.');
      return;
    }
    if (Number.isNaN(scoreNum)) {
      setError('Score must be a number between -33 and 100.');
      return;
    }

    const toInt = (value: string) => {
      const parsed = parseInt(value, 10);
      return Number.isNaN(parsed) ? 0 : Math.max(0, parsed);
    };

    onSave({
      id: createId('mock'),
      date,
      name: name.trim(),
      type,
      score: Math.max(-33, Math.min(100, scoreNum)),
      accuracy: Number.isNaN(parseFloat(accuracy)) ? 0 : Math.max(0, Math.min(100, parseFloat(accuracy))),
      attempted: toInt(attempted),
      mcq: toInt(mcq),
      nat: toInt(nat),
      msq: toInt(msq),
    });

    setName('');
    setScore('');
    setAccuracy('');
    setAttempted('');
    setMcq('');
    setNat('');
    setMsq('');
    setError(null);
    onClose();
  };

  return (
    <Sheet
      open={open}
      onClose={onClose}
      title="Log a test"
      description="Score, accuracy, and the MCQ / NAT / MSQ split."
    >
      <form onSubmit={handleSubmit} className="space-y-3.5">
        <div className="flex gap-1.5">
          {(['FLT', 'Subject'] as MockType[]).map((item) => (
            <button
              key={item}
              type="button"
              onClick={() => setType(item)}
              className={`${chipClass(type === item)} flex-1`}
            >
              {item === 'FLT' ? 'Full-Length Test' : 'Subject Test'}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          <div>
            <label htmlFor="mock-date" className="eyebrow">
              Date
            </label>
            <input
              id="mock-date"
              type="date"
              value={date}
              onChange={(event) => setDate(event.target.value)}
              className="field num mt-1.5"
              required
            />
          </div>
          <div>
            <label htmlFor="mock-score" className="eyebrow">
              Score / 100
            </label>
            <input
              id="mock-score"
              type="number"
              step="0.01"
              min="-33"
              max="100"
              value={score}
              onChange={(event) => setScore(event.target.value)}
              placeholder="62.5"
              className="field num mt-1.5"
              required
            />
          </div>
        </div>

        <div>
          <label htmlFor="mock-name" className="eyebrow">
            Test name
          </label>
          <input
            id="mock-name"
            type="text"
            value={name}
            onChange={(event) => setName(event.target.value)}
            placeholder="GO Classes FLT #4"
            className="field mt-1.5"
            required
          />
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          <div>
            <label htmlFor="mock-acc" className="eyebrow">
              Accuracy %
            </label>
            <input
              id="mock-acc"
              type="number"
              min="0"
              max="100"
              step="0.1"
              value={accuracy}
              onChange={(event) => setAccuracy(event.target.value)}
              placeholder="78"
              className="field num mt-1.5"
            />
          </div>
          <div>
            <label htmlFor="mock-att" className="eyebrow">
              Attempted
            </label>
            <input
              id="mock-att"
              type="number"
              min="0"
              max="65"
              value={attempted}
              onChange={(event) => setAttempted(event.target.value)}
              placeholder="48"
              className="field num mt-1.5"
            />
          </div>
        </div>

        <div>
          <span className="eyebrow">Question split</span>
          <div className="mt-1.5 grid grid-cols-3 gap-2">
            {[
              { id: 'mcq', label: 'MCQ', value: mcq, set: setMcq },
              { id: 'nat', label: 'NAT', value: nat, set: setNat },
              { id: 'msq', label: 'MSQ', value: msq, set: setMsq },
            ].map((field) => (
              <div key={field.id}>
                <label htmlFor={`mock-${field.id}`} className="sr-only">
                  {field.label}
                </label>
                <input
                  id={`mock-${field.id}`}
                  type="number"
                  min="0"
                  value={field.value}
                  onChange={(event) => field.set(event.target.value)}
                  placeholder={field.label}
                  className="field num text-center"
                />
              </div>
            ))}
          </div>
        </div>

        {error && <p className="text-[12px] text-danger">{error}</p>}

        <div className="sticky bottom-0 -mx-5 -mb-5 mt-1 flex gap-2 border-t border-hairline bg-card px-5 py-3 sm:-mx-6 sm:-mb-6 sm:px-6">
          <button type="button" onClick={onClose} className="btn-ghost flex-1">
            Cancel
          </button>
          <button type="submit" className="btn flex-1">
            Save test
          </button>
        </div>
      </form>
    </Sheet>
  );
};
