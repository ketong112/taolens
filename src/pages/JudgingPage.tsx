// Judging history: daily right/wrong counts from the validator,
// as a bar chart and a table. Accuracy per day = right / (right + wrong).

import { useEffect, useState } from 'react';
import { fetchJudging } from '../lib/api';
import type { JudgingDay } from '../lib/types';
import { EmptyState, ErrorState, Loading, formatNumber, formatPct } from '../components/ui';

export default function JudgingPage() {
  const [days, setDays] = useState<JudgingDay[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  const load = () => {
    setError(null);
    fetchJudging()
      .then((list) => setDays([...list].sort((a, b) => a.day.localeCompare(b.day))))
      .catch((err: unknown) => setError(err instanceof Error ? err.message : 'Failed to load judging history.'));
  };

  useEffect(load, []);

  if (error) return <ErrorState message={error} onRetry={load} />;
  if (!days) return <Loading />;
  if (days.length === 0) return <EmptyState title="No judging history yet" />;

  const maxTotal = Math.max(...days.map((d) => d.right + d.wrong), 1);
  const totalRight = days.reduce((s, d) => s + d.right, 0);
  const totalWrong = days.reduce((s, d) => s + d.wrong, 0);
  const totalEvents = days.reduce((s, d) => s + d.events, 0);
  const overall = totalRight + totalWrong > 0 ? totalRight / (totalRight + totalWrong) : null;

  return (
    <div>
      <h2 className="text-lg font-bold text-zinc-100">Judging history</h2>
      <p className="mt-1 text-xs leading-relaxed text-zinc-400">
        Every day the validator judges the miners&apos; statements against real events. Green is
        right, red is wrong. Overall accuracy across this window:{' '}
        <span className="font-semibold text-zinc-200">{formatPct(overall)}</span> (
        {formatNumber(totalRight)} right / {formatNumber(totalWrong)} wrong,{' '}
        {formatNumber(totalEvents)} events).
      </p>

      <div className="mt-5 rounded-xl border border-zinc-800 bg-zinc-900/60 p-4">
        <div className="flex h-48 items-end gap-1">
          {days.map((d) => {
            const total = d.right + d.wrong;
            const rightPct = total > 0 ? (d.right / total) * 100 : 0;
            const heightPct = Math.max((total / maxTotal) * 100, 2);
            return (
              <div key={d.day} className="group flex h-full flex-1 flex-col justify-end" title={`${d.day}: ${d.right} right, ${d.wrong} wrong, ${d.events} events`}>
                <div className="flex w-full flex-col justify-end overflow-hidden rounded-t" style={{ height: `${heightPct}%` }}>
                  <div className="w-full bg-emerald-400" style={{ height: `${rightPct}%` }} />
                  <div className="w-full flex-1 bg-red-400/80" />
                </div>
                <span className="mt-1 truncate text-center text-[10px] text-zinc-500">
                  {d.day.slice(5)}
                </span>
              </div>
            );
          })}
        </div>
        <p className="mt-2 text-center text-[11px] text-zinc-500">
          Daily judged statements — green right, red wrong. Hover a bar for exact counts.
        </p>
      </div>

      <div className="mt-5 overflow-x-auto rounded-xl border border-zinc-800">
        <table className="w-full min-w-[560px] text-left text-sm">
          <thead>
            <tr className="border-b border-zinc-800 bg-zinc-900/80 text-xs uppercase tracking-wide text-zinc-400">
              <th className="px-4 py-3 font-semibold">Day</th>
              <th className="px-4 py-3 font-semibold">Right</th>
              <th className="px-4 py-3 font-semibold">Wrong</th>
              <th className="px-4 py-3 font-semibold">Events</th>
              <th className="px-4 py-3 font-semibold">Accuracy</th>
            </tr>
          </thead>
          <tbody>
            {[...days].reverse().map((d) => {
              const total = d.right + d.wrong;
              return (
                <tr key={d.day} className="border-b border-zinc-800/60 last:border-0 hover:bg-zinc-900/50">
                  <td className="px-4 py-2.5 font-medium text-zinc-100">{d.day}</td>
                  <td className="px-4 py-2.5 text-emerald-300">{formatNumber(d.right)}</td>
                  <td className="px-4 py-2.5 text-red-300">{formatNumber(d.wrong)}</td>
                  <td className="px-4 py-2.5 text-zinc-300">{formatNumber(d.events)}</td>
                  <td className="px-4 py-2.5 text-zinc-200">{formatPct(total > 0 ? d.right / total : null)}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
