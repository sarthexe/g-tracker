import React, { useMemo } from 'react';
import {
  Line,
  LineChart,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { TARGET_BAND } from '../../data/gateSyllabus';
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
    <div>
      {stats && (
        <div className="num flex flex-wrap items-baseline gap-x-5 gap-y-1 border-b border-rule pb-3 text-[10.5px] uppercase tracking-[0.06em] text-muted">
          <span>
            Latest <span className="text-[13px] font-medium text-ink">{stats.latest.score.toFixed(1)}</span>
          </span>
          <span>
            Avg <span className="text-[13px] font-medium text-ink">{stats.average.toFixed(1)}</span>
          </span>
          <span>
            Best <span className="text-[13px] font-medium text-ink">{stats.best.toFixed(1)}</span>
          </span>
          <span className="ml-auto">
            In band {stats.inBand}/{mocks.length}
          </span>
        </div>
      )}

      <div className="h-[210px] w-full pt-4">
        {chartData.length > 0 ? (
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={chartData} margin={{ top: 6, right: 22, left: -28, bottom: 0 }}>
              <XAxis
                dataKey="shortDate"
                stroke="var(--rule)"
                tick={{ fill: 'var(--muted)', fontSize: 10, fontFamily: 'IBM Plex Mono, monospace' }}
                tickLine={false}
                axisLine={{ stroke: 'var(--rule)' }}
                dy={4}
              />
              <YAxis domain={[0, 100]} hide />
              <ReferenceLine
                y={60}
                stroke="var(--muted)"
                strokeDasharray="3 4"
                strokeWidth={1}
                label={{
                  value: '60',
                  position: 'right',
                  fill: 'var(--muted)',
                  fontSize: 10,
                  fontFamily: 'IBM Plex Mono, monospace',
                }}
              />
              <ReferenceLine
                y={70}
                stroke="var(--muted)"
                strokeDasharray="3 4"
                strokeWidth={1}
                label={{
                  value: '70',
                  position: 'right',
                  fill: 'var(--muted)',
                  fontSize: 10,
                  fontFamily: 'IBM Plex Mono, monospace',
                }}
              />
              <Tooltip
                cursor={{ stroke: 'var(--rule)' }}
                content={({ active, payload }) => {
                  if (!active || !payload?.length) return null;
                  const item = payload[0].payload as MockEntry & { shortDate: string };
                  return (
                    <div className="border border-rule bg-canvas px-2.5 py-2 text-[11px]">
                      <div className="font-medium text-ink">{item.name}</div>
                      <div className="num mt-0.5 text-[10px] text-muted">
                        {item.shortDate} · {item.type === 'FLT' ? 'FLT' : 'Subject'}
                      </div>
                      <div className="num mt-1 text-[11px] text-ink">
                        {item.score.toFixed(1)} / acc {item.accuracy}% / att {item.attempted}
                      </div>
                    </div>
                  );
                }}
              />
              <Line
                type="monotone"
                dataKey="score"
                stroke="var(--ink)"
                strokeWidth={1.5}
                dot={{ r: 2.5, fill: 'var(--ink)', strokeWidth: 0 }}
                activeDot={{ r: 4, fill: 'var(--ink)', strokeWidth: 0 }}
                isAnimationActive={false}
              />
            </LineChart>
          </ResponsiveContainer>
        ) : (
          <div className="flex h-full items-center justify-center border-y border-rule px-6 text-center">
            <p className="max-w-[36ch] text-[12.5px] leading-relaxed text-secondary">
              No tests logged. Phase 2 starts Jan 1 — the first benchmark FLT plots here against 60
              and 70.
            </p>
          </div>
        )}
      </div>

      {mocks.length > 0 && (
        <div className="mt-2">
          {[...mocks]
            .sort((a, b) => b.date.localeCompare(a.date))
            .map((mock) => (
              <div
                key={mock.id}
                className="flex items-baseline gap-3 border-b border-rule py-2.5"
              >
                <span className="num w-[62px] shrink-0 text-[10.5px] text-muted">
                  {formatShortDate(mock.date)}
                </span>
                <span className="min-w-0 flex-1 truncate text-[13px] text-ink">{mock.name}</span>
                <span className="num shrink-0 text-[10px] uppercase tracking-[0.04em] text-muted">
                  {mock.type === 'FLT' ? 'FLT' : 'Subj'} · acc {mock.accuracy}% · M{mock.mcq}/N
                  {mock.nat}/S{mock.msq}
                </span>
                <span className="num w-12 shrink-0 text-right text-[13px] font-medium text-ink">
                  {mock.score.toFixed(1)}
                </span>
                <button
                  type="button"
                  onClick={() => store.actions.deleteMock(mock.id)}
                  className="-mr-1 p-1 text-muted hover:text-ink"
                  aria-label="Delete test"
                >
                  ×
                </button>
              </div>
            ))}
        </div>
      )}
    </div>
  );
};
