import React, { useState } from 'react';
import { MockEntry, MockType } from '../../types';
import { createId, getTodayISO } from '../../utils/date';
import { Sheet } from '../ui/Sheet';

interface MockSheetProps {
  open: boolean;
  onClose: () => void;
  onSave: (entry: MockEntry) => void;
}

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

  const segClass = (active: boolean) =>
    `min-h-[38px] flex-1 border px-2 text-[12px] transition-colors duration-150 ease-out ${
      active
        ? 'border-ink bg-ink text-canvas'
        : 'border-rule text-secondary hover:border-ink hover:text-ink'
    }`;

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
      accuracy: Number.isNaN(parseFloat(accuracy))
        ? 0
        : Math.max(0, Math.min(100, parseFloat(accuracy))),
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
      title="Record a test"
      description="Score, accuracy and the MCQ / NAT / MSQ split."
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="flex">
          {(['FLT', 'Subject'] as MockType[]).map((item) => (
            <button
              key={item}
              type="button"
              onClick={() => setType(item)}
              className={`${segClass(type === item)} -ml-px first:ml-0`}
            >
              {item === 'FLT' ? 'Full-length' : 'Subject'}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-2 gap-3">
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
            placeholder="GO Classes FLT 4"
            className="field mt-1.5"
            required
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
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
          <div className="mt-1.5 flex">
            {[
              { id: 'mcq', label: 'MCQ', value: mcq, set: setMcq },
              { id: 'nat', label: 'NAT', value: nat, set: setNat },
              { id: 'msq', label: 'MSQ', value: msq, set: setMsq },
            ].map((field) => (
              <div key={field.id} className="-ml-px flex-1 first:ml-0">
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
                  style={{ borderRadius: 0 }}
                />
              </div>
            ))}
          </div>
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
