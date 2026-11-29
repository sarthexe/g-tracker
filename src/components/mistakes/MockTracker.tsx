import React, { useMemo } from 'react';
import {
  Area,
  CartesianGrid,
  ComposedChart,
  ReferenceArea,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { BarChart3, Trash2 } from 'lucide-react';
import { TARGET_BAND, TARGET_FLOOR } from '../../data/gateSyllabus';
import { GateStore } from '../../hooks/useGateStore';
import { MockEntry } from '../../types';
import { formatShortDate } from '../../utils/date';

interface MockTrackerProps {
  store: GateStore;
}

export const MockTracker: React.FC<MockTrackerProps> = ({ store }) => {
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

  return (
    <div className="space-y-3">
      {stats && (
        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
          {[
            { label: 'Latest', value: stats.latest.score, tone: 'text-ink' },
            { label: 'Average', value: stats.average, tone: 'text-ink' },
            { label: 'Best', value: stats.best, tone: 'text-success' },
          ].map((card) => (
            <div key={card.label} className="card px-3.5 py-2.5">
              <div className="eyebrow">{card.label}</div>
              <div className={`num mt-1 text-[20px] font-bold leading-none ${card.tone}`}>
                {card.value.toFixed(1)}
              </div>
            </div>
          ))}
          <div className="card px-3.5 py-2.5">
            <div className="eyebrow">In 60–70 band</div>
            <div className="num mt-1 text-[20px] font-bold leading-none text-ink">
              {stats.inBand}
              <span className="text-[12px] font-medium text-faint"> / {mocks.length}</span>
            </div>
          </div>
        </div>
      )}

      <section className="card p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <BarChart3 className="h-4 w-4 text-accent" />
            <h2 className="text-[14px] font-semibold tracking-[-0.01em] text-ink">Score trend</h2>
          </div>
          <span className="num text-[10.5px] text-faint">
            band {TARGET_BAND.min}–{TARGET_BAND.max} · floor {TARGET_FLOOR}
          </span>
        </div>

        <div className="mt-3 h-56 w-full">
          {chartData.length > 0 ? (
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart data={chartData} margin={{ top: 8, right: 8, left: -22, bottom: 0 }}>
                <defs>
                  <linearGradient id="mockScoreFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="var(--accent)" stopOpacity={0.22} />
                    <stop offset="100%" stopColor="var(--accent)" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
                <XAxis
                  dataKey="shortDate"
                  stroke="var(--border)"
                  tick={{ fill: 'var(--text-3)', fontSize: 10, fontFamily: 'JetBrains Mono, monospace' }}
                  tickLine={false}
                  axisLine={false}
                />
                <YAxis
                  domain={[0, 100]}
                  stroke="var(--border)"
                  tick={{ fill: 'var(--text-3)', fontSize: 10, fontFamily: 'JetBrains Mono, monospace' }}
                  tickLine={false}
                  axisLine={false}
                />
                <ReferenceArea
                  y1={TARGET_BAND.min}
                  y2={TARGET_BAND.max}
                  fill="var(--success)"
                  fillOpacity={0.09}
                />
                <ReferenceLine y={TARGET_FLOOR} stroke="var(--success)" strokeDasharray="4 4" />
                <Tooltip
                  content={({ active, payload }) => {
                    if (!active || !payload?.length) return null;
                    const item = payload[0].payload as MockEntry & { shortDate: string };
                    return (
                      <div className="rounded-control border border-hairline bg-card px-3 py-2 text-[11px] shadow-lg">
                        <div className="font-semibold text-ink">{item.name}</div>
                        <div className="num mt-0.5 text-[10px] text-faint">
                          {item.shortDate} · {item.type === 'FLT' ? 'Full-Length' : 'Subject'}
                        </div>
                        <div className="num mt-1.5 space-y-0.5">
                          <div className="flex justify-between gap-4">
                            <span className="text-muted">Score</span>
                            <span className="font-semibold text-ink">{item.score.toFixed(1)}</span>
                          </div>
                          <div className="flex justify-between gap-4">
                            <span className="text-muted">Accuracy</span>
                            <span className="text-ink">{item.accuracy}%</span>
                          </div>
                          <div className="flex justify-between gap-4">
                            <span className="text-muted">Attempted</span>
                            <span className="text-ink">{item.attempted}</span>
                          </div>
                        </div>
                      </div>
                    );
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="score"
                  stroke="var(--accent)"
                  strokeWidth={2}
                  fill="url(#mockScoreFill)"
                  dot={{ r: 3, fill: 'var(--accent)', stroke: 'var(--card, #121216)', strokeWidth: 2 }}
                  activeDot={{ r: 5, fill: 'var(--accent)', stroke: 'var(--card, #121216)', strokeWidth: 2 }}
                />
              </ComposedChart>
            </ResponsiveContainer>
          ) : (
            <div className="flex h-full items-center justify-center rounded-control border border-dashed border-hairline px-6 text-center">
              <p className="max-w-[34ch] text-[12.5px] leading-relaxed text-muted">
                No tests logged yet. Phase 2 begins Jan 1 — benchmark scores from the first FLT will
                plot here against the 60–70 band.
              </p>
            </div>
          )}
        </div>
      </section>

      {mocks.length > 0 && (
        <div className="card overflow-hidden">
          {[...mocks]
            .sort((a, b) => b.date.localeCompare(a.date))
            .map((mock) => (
              <div
                key={mock.id}
                className="flex items-center gap-3 border-b border-hairline px-4 py-3 last:border-b-0 hover:bg-inset"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-baseline gap-x-2">
                    <span className="truncate text-[12.5px] font-semibold text-ink">{mock.name}</span>
                    <span className="rounded-md bg-inset px-1.5 py-0.5 text-[9.5px] font-semibold uppercase tracking-[0.05em] text-muted">
                      {mock.type === 'FLT' ? 'FLT' : 'Subject'}
                    </span>
                    <span className="num text-[10px] text-faint">{formatShortDate(mock.date)}</span>
                  </div>
                  <div className="num mt-0.5 flex flex-wrap gap-x-2.5 text-[10.5px] text-muted">
                    <span>Acc {mock.accuracy}%</span>
                    <span>Att {mock.attempted}</span>
                    <span className="text-faint">
                      M{mock.mcq} · N{mock.nat} · S{mock.msq}
                    </span>
                  </div>
                </div>

                <span
                  className={`num shrink-0 text-[15px] font-bold ${
                    mock.score >= TARGET_BAND.min ? 'text-success' : 'text-ink'
                  }`}
                >
                  {mock.score.toFixed(1)}
                </span>

                <button
                  type="button"
                  onClick={() => store.actions.deleteMock(mock.id)}
                  className="smooth -m-2 flex h-11 w-11 shrink-0 items-center justify-center rounded-lg text-muted hover:text-danger active:scale-95"
                  aria-label="Delete test"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            ))}
        </div>
      )}
    </div>
  );
};
