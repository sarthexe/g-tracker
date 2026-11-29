import React, { useMemo, useState } from 'react';
import {
  CartesianGrid,
  Line,
  LineChart,
  ReferenceArea,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { BarChart3, Plus, Trash2, X } from 'lucide-react';
import { TARGET_BAND, TARGET_FLOOR } from '../../data/gateSyllabus';
import { GateStore } from '../../hooks/useGateStore';
import { MockEntry, MockType } from '../../types';
import { createId, formatShortDate, getTodayISO } from '../../utils/date';

interface MockTrackerProps {
  store: GateStore;
}

export const MockTracker: React.FC<MockTrackerProps> = ({ store }) => {
  const [showForm, setShowForm] = useState(false);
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

  const mocks = store.state.mocks;

  const chartData = useMemo(
    () =>
      [...mocks]
        .sort((a, b) => a.date.localeCompare(b.date))
        .map((mock) => ({ ...mock, shortDate: formatShortDate(mock.date) })),
    [mocks]
  );

  const stats = useMemo(() => {
    if (mocks.length === 0) return null;
    const sorted = [...mocks].sort((a, b) => a.date.localeCompare(b.date));
    const latest = sorted[sorted.length - 1];
    const average = sorted.reduce((acc, mock) => acc + mock.score, 0) / sorted.length;
    const best = Math.max(...sorted.map((mock) => mock.score));
    const inBand = sorted.filter(
      (mock) => mock.score >= TARGET_BAND.min && mock.score <= TARGET_BAND.max
    ).length;
    return { latest, average, best, inBand };
  }, [mocks]);

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    const scoreNum = parseFloat(score);
    const accuracyNum = parseFloat(accuracy);
    const attemptedNum = parseInt(attempted, 10);
    const mcqNum = parseInt(mcq || '0', 10);
    const natNum = parseInt(nat || '0', 10);
    const msqNum = parseInt(msq || '0', 10);

    if (!name.trim()) {
      setError('Give the test a name (e.g. GO Classes FLT #4).');
      return;
    }
    if (Number.isNaN(scoreNum)) {
      setError('Score must be a number between -33 and 100.');
      return;
    }

    const entry: MockEntry = {
      id: createId('mock'),
      date,
      name: name.trim(),
      type,
      score: Math.max(-33, Math.min(100, scoreNum)),
      accuracy: Number.isNaN(accuracyNum) ? 0 : Math.max(0, Math.min(100, accuracyNum)),
      attempted: Number.isNaN(attemptedNum) ? 0 : Math.max(0, attemptedNum),
      mcq: Number.isNaN(mcqNum) ? 0 : Math.max(0, mcqNum),
      nat: Number.isNaN(natNum) ? 0 : Math.max(0, natNum),
      msq: Number.isNaN(msqNum) ? 0 : Math.max(0, msqNum),
    };

    store.actions.addMock(entry);
    setName('');
    setScore('');
    setAccuracy('');
    setAttempted('');
    setMcq('');
    setNat('');
    setMsq('');
    setError(null);
    setShowForm(false);
  };

  return (
    <div className="space-y-4">
      <div className="war-card p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <BarChart3 className="h-4 w-4 text-emerald-400" />
            <h2 className="text-sm font-medium text-zinc-100">Mock score trend</h2>
            <span className="font-mono text-[10px] text-emerald-400/90">
              target {TARGET_BAND.min}–{TARGET_BAND.max}
            </span>
          </div>
          <button
            type="button"
            onClick={() => setShowForm((prev) => !prev)}
            className={showForm ? 'war-btn-secondary text-xs' : 'war-btn-primary text-xs'}
          >
            {showForm ? <X className="h-3.5 w-3.5" /> : <Plus className="h-3.5 w-3.5" />}
            {showForm ? 'Cancel' : 'Log test'}
          </button>
        </div>

        {stats && (
          <div className="mt-3 grid grid-cols-3 gap-2">
            <div className="rounded-lg border border-zinc-800 bg-zinc-950/60 px-2.5 py-2">
              <div className="text-[10px] uppercase tracking-wider text-zinc-500">Latest</div>
              <div className="font-mono text-sm font-semibold text-zinc-100">
                {stats.latest.score.toFixed(1)}
              </div>
            </div>
            <div className="rounded-lg border border-zinc-800 bg-zinc-950/60 px-2.5 py-2">
              <div className="text-[10px] uppercase tracking-wider text-zinc-500">Average</div>
              <div className="font-mono text-sm font-semibold text-zinc-100">
                {stats.average.toFixed(1)}
              </div>
            </div>
            <div className="rounded-lg border border-zinc-800 bg-zinc-950/60 px-2.5 py-2">
              <div className="text-[10px] uppercase tracking-wider text-zinc-500">Best</div>
              <div className="font-mono text-sm font-semibold text-emerald-400">
                {stats.best.toFixed(1)}
              </div>
            </div>
          </div>
        )}

        {showForm && (
          <form
            onSubmit={handleSubmit}
            className="mt-3 rounded-xl border border-zinc-800 bg-zinc-950/70 p-3.5"
          >
            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-12">
              <div className="sm:col-span-3">
                <label className="mb-1 block text-[10px] uppercase tracking-wider text-zinc-500">
                  Date
                </label>
                <input
                  type="date"
                  value={date}
                  onChange={(event) => setDate(event.target.value)}
                  className="war-input font-mono text-xs"
                  required
                />
              </div>
              <div className="sm:col-span-3">
                <label className="mb-1 block text-[10px] uppercase tracking-wider text-zinc-500">
                  Type
                </label>
                <select
                  value={type}
                  onChange={(event) => setType(event.target.value as MockType)}
                  className="war-select w-full text-xs"
                >
                  <option value="FLT">Full-Length Test</option>
                  <option value="Subject">Subject Test</option>
                </select>
              </div>
              <div className="col-span-2 sm:col-span-6">
                <label className="mb-1 block text-[10px] uppercase tracking-wider text-zinc-500">
                  Name
                </label>
                <input
                  type="text"
                  placeholder="GO Classes FLT #4"
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  className="war-input text-xs"
                  required
                />
              </div>
              <div className="sm:col-span-3">
                <label className="mb-1 block text-[10px] uppercase tracking-wider text-zinc-500">
                  Score /100
                </label>
                <input
                  type="number"
                  step="0.01"
                  min="-33"
                  max="100"
                  placeholder="62.5"
                  value={score}
                  onChange={(event) => setScore(event.target.value)}
                  className="war-input font-mono text-xs"
                  required
                />
              </div>
              <div className="sm:col-span-3">
                <label className="mb-1 block text-[10px] uppercase tracking-wider text-zinc-500">
                  Accuracy %
                </label>
                <input
                  type="number"
                  step="0.1"
                  min="0"
                  max="100"
                  placeholder="78"
                  value={accuracy}
                  onChange={(event) => setAccuracy(event.target.value)}
                  className="war-input font-mono text-xs"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="mb-1 block text-[10px] uppercase tracking-wider text-zinc-500">
                  Attempted
                </label>
                <input
                  type="number"
                  min="0"
                  max="65"
                  placeholder="48"
                  value={attempted}
                  onChange={(event) => setAttempted(event.target.value)}
                  className="war-input font-mono text-xs"
                />
              </div>
              <div className="sm:col-span-1">
                <label className="mb-1 block text-[10px] uppercase tracking-wider text-zinc-500">
                  MCQ
                </label>
                <input
                  type="number"
                  min="0"
                  placeholder="20"
                  value={mcq}
                  onChange={(event) => setMcq(event.target.value)}
                  className="war-input font-mono text-xs"
                />
              </div>
              <div className="sm:col-span-1">
                <label className="mb-1 block text-[10px] uppercase tracking-wider text-zinc-500">
                  NAT
                </label>
                <input
                  type="number"
                  min="0"
                  placeholder="10"
                  value={nat}
                  onChange={(event) => setNat(event.target.value)}
                  className="war-input font-mono text-xs"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="mb-1 block text-[10px] uppercase tracking-wider text-zinc-500">
                  MSQ
                </label>
                <input
                  type="number"
                  min="0"
                  placeholder="8"
                  value={msq}
                  onChange={(event) => setMsq(event.target.value)}
                  className="war-input font-mono text-xs"
                />
              </div>
            </div>

            {error && <p className="mt-2 text-[11px] text-rose-400">{error}</p>}

            <div className="mt-3 flex justify-end">
              <button type="submit" className="war-btn-primary text-xs">
                Save result
              </button>
            </div>
          </form>
        )}

        <div className="mt-4 h-56 w-full">
          {chartData.length > 0 ? (
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={chartData} margin={{ top: 8, right: 12, left: -18, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#27272a" vertical={false} />
                <XAxis
                  dataKey="shortDate"
                  stroke="#71717a"
                  tick={{ fill: '#a1a1aa', fontSize: 10, fontFamily: 'JetBrains Mono, monospace' }}
                  tickLine={false}
                  axisLine={{ stroke: '#27272a' }}
                />
                <YAxis
                  domain={[0, 100]}
                  stroke="#71717a"
                  tick={{ fill: '#a1a1aa', fontSize: 10, fontFamily: 'JetBrains Mono, monospace' }}
                  tickLine={false}
                  axisLine={false}
                />
                <ReferenceArea
                  y1={TARGET_BAND.min}
                  y2={TARGET_BAND.max}
                  fill="#10b981"
                  fillOpacity={0.12}
                />
                <ReferenceLine y={TARGET_FLOOR} stroke="#34d399" strokeDasharray="5 4" />
                <Tooltip
                  content={({ active, payload }) => {
                    if (!active || !payload?.length) return null;
                    const item = payload[0].payload as MockEntry & { shortDate: string };
                    return (
                      <div className="rounded-lg border border-zinc-700 bg-zinc-950/95 p-2.5 text-[11px] shadow-xl">
                        <div className="font-medium text-zinc-100">{item.name}</div>
                        <div className="mt-0.5 font-mono text-zinc-500">
                          {item.shortDate} · {item.type}
                        </div>
                        <div className="mt-1.5 space-y-0.5 font-mono">
                          <div className="flex justify-between gap-4">
                            <span className="text-zinc-400">Score</span>
                            <span className="font-semibold text-emerald-400">
                              {item.score.toFixed(1)}
                            </span>
                          </div>
                          <div className="flex justify-between gap-4">
                            <span className="text-zinc-400">Accuracy</span>
                            <span className="text-zinc-200">{item.accuracy}%</span>
                          </div>
                          <div className="flex justify-between gap-4">
                            <span className="text-zinc-400">Attempted</span>
                            <span className="text-zinc-200">{item.attempted}</span>
                          </div>
                        </div>
                      </div>
                    );
                  }}
                />
                <Line
                  type="monotone"
                  dataKey="score"
                  stroke="#34d399"
                  strokeWidth={2.5}
                  dot={{ r: 3.5, fill: '#10b981', stroke: '#09090b', strokeWidth: 2 }}
                  activeDot={{ r: 5, fill: '#34d399', stroke: '#09090b', strokeWidth: 2 }}
                />
              </LineChart>
            </ResponsiveContainer>
          ) : (
            <div className="flex h-full items-center justify-center rounded-xl border border-dashed border-zinc-800 px-4 text-center text-xs text-zinc-500">
              No mocks logged yet. Phase 2 starts Jan 1 — log benchmark FLTs here.
            </div>
          )}
        </div>
      </div>

      {mocks.length > 0 && (
        <div className="war-card overflow-hidden">
          <div className="border-b border-zinc-800/80 px-4 py-3 sm:px-5">
            <h3 className="text-sm font-medium text-zinc-100">Logged tests ({mocks.length})</h3>
          </div>
          <div className="divide-y divide-zinc-800/60">
            {[...mocks]
              .sort((a, b) => b.date.localeCompare(a.date))
              .map((mock) => (
                <div
                  key={mock.id}
                  className="flex items-start justify-between gap-3 px-4 py-3 hover:bg-zinc-900/40 sm:px-5"
                >
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-xs font-medium text-zinc-100">{mock.name}</span>
                      <span className="rounded border border-zinc-800 bg-zinc-950 px-1.5 py-0.5 font-mono text-[10px] text-zinc-400">
                        {mock.type === 'FLT' ? 'FLT' : 'Subject'}
                      </span>
                      <span className="font-mono text-[10px] text-zinc-500">
                        {formatShortDate(mock.date)}
                      </span>
                    </div>
                    <div className="mt-1 flex flex-wrap gap-x-3 gap-y-0.5 font-mono text-[11px] text-zinc-400">
                      <span>
                        Score{' '}
                        <strong
                          className={
                            mock.score >= TARGET_BAND.min ? 'text-emerald-400' : 'text-zinc-200'
                          }
                        >
                          {mock.score.toFixed(1)}
                        </strong>
                      </span>
                      <span>Acc {mock.accuracy}%</span>
                      <span>Attempted {mock.attempted}</span>
                      <span className="text-zinc-500">
                        M{mock.mcq} · N{mock.nat} · S{mock.msq}
                      </span>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => store.actions.deleteMock(mock.id)}
                    className="rounded p-1.5 text-zinc-500 hover:text-rose-400"
                    aria-label="Delete mock"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
          </div>
        </div>
      )}
    </div>
  );
};
