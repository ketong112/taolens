// My paper forecasts: every virtual pick, scored live from the judged
// miner statements for the same question. Nothing here is real money;
// the virtual balance starts at 1,000 TAO and moves only with settled
// picks (win: +stake, loss: -stake, open: stake committed).

import { useEffect, useState } from 'react';
import { fetchRoundForecasts } from '../lib/api';
import {
  PAPER_START_BALANCE,
  committedStake,
  paperBalance,
  paperStats,
  scorePaper,
  usePaper,
} from '../lib/paper';
import type { PaperResult } from '../lib/paper';
import { EmptyState, ErrorState, StatusChip, formatDate, formatNumber } from '../components/ui';

export default function PaperPage() {
  const { paper, removePaper: remove } = usePaper();
  const [results, setResults] = useState<Map<string, PaperResult>>(new Map());
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (paper.forecasts.length === 0) {
      setResults(new Map());
      return;
    }
    setLoading(true);
    setError(null);
    const roundIds = [...new Set(paper.forecasts.map((f) => f.roundId))];
    let cancelled = false;
    Promise.all(roundIds.map((id) => fetchRoundForecasts(id, { limit: 1000 }).catch(() => [])))
      .then((perRound) => {
        if (cancelled) return;
        const next = new Map<string, PaperResult>();
        for (const pick of paper.forecasts) {
          const idx = roundIds.indexOf(pick.roundId);
          next.set(pick.id, scorePaper(pick, perRound[idx] ?? []));
        }
        setResults(next);
      })
      .catch((err: unknown) => {
        if (!cancelled) setError(err instanceof Error ? err.message : 'Could not score picks right now.');
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [paper.forecasts]);

  const stats = paperStats(paper, results);
  const balance = paperBalance(paper, results);
  const committed = committedStake(paper, results);

  return (
    <div>
      <h2 className="text-lg font-bold text-zinc-100">My paper forecasts</h2>
      <p className="mt-1 text-xs leading-relaxed text-zinc-400">
        Virtual picks only — no real funds, no signup, stored in your browser. A pick is scored
        from the judged miner statements for the same question: if any miner statement was judged
        right, an edge formed; if every judged statement was wrong, no edge formed.
      </p>

      <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl border border-zinc-800 bg-zinc-900/60 px-4 py-3">
          <p className="text-[11px] uppercase tracking-wide text-zinc-500">Virtual balance</p>
          <p className="mt-1 text-lg font-bold text-zinc-100">{formatNumber(balance)} TAO</p>
          <p className="text-xs text-zinc-400">Started at {formatNumber(PAPER_START_BALANCE)} TAO</p>
        </div>
        <div className="rounded-xl border border-zinc-800 bg-zinc-900/60 px-4 py-3">
          <p className="text-[11px] uppercase tracking-wide text-zinc-500">Paper accuracy</p>
          <p className="mt-1 text-lg font-bold text-zinc-100">
            {stats.accuracy === null ? '—' : `${(stats.accuracy * 100).toFixed(1)}%`}
          </p>
          <p className="text-xs text-zinc-400">
            {stats.wins} won · {stats.losses} lost
          </p>
        </div>
        <div className="rounded-xl border border-zinc-800 bg-zinc-900/60 px-4 py-3">
          <p className="text-[11px] uppercase tracking-wide text-zinc-500">Awaiting judging</p>
          <p className="mt-1 text-lg font-bold text-zinc-100">{stats.pending} picks</p>
          <p className="text-xs text-zinc-400">{formatNumber(committed)} TAO committed</p>
        </div>
        <div className="rounded-xl border border-zinc-800 bg-zinc-900/60 px-4 py-3">
          <p className="text-[11px] uppercase tracking-wide text-zinc-500">Total picks</p>
          <p className="mt-1 text-lg font-bold text-zinc-100">{formatNumber(paper.forecasts.length)}</p>
          <p className="text-xs text-zinc-400">Make picks on the Rounds page</p>
        </div>
      </div>

      {error ? (
        <div className="mt-4">
          <ErrorState message={error} />
        </div>
      ) : null}

      {paper.forecasts.length === 0 ? (
        <div className="mt-4">
          <EmptyState
            title="No paper picks yet"
            body="Open a round that is still accepting forecasts and save a YES or NO pick with a virtual stake."
          />
        </div>
      ) : (
        <div className="mt-5 overflow-x-auto rounded-xl border border-zinc-800">
          <table className="w-full min-w-[640px] text-left text-sm">
            <thead>
              <tr className="border-b border-zinc-800 bg-zinc-900/80 text-xs uppercase tracking-wide text-zinc-400">
                <th className="px-4 py-3 font-semibold">Entity</th>
                <th className="px-4 py-3 font-semibold">Pick</th>
                <th className="px-4 py-3 font-semibold">Stake</th>
                <th className="px-4 py-3 font-semibold">Placed</th>
                <th className="px-4 py-3 font-semibold">Result</th>
                <th className="px-4 py-3 font-semibold">P/L (virtual)</th>
                <th className="px-4 py-3 font-semibold" />
              </tr>
            </thead>
            <tbody>
              {[...paper.forecasts].reverse().map((f) => {
                const result = results.get(f.id) ?? 'pending';
                const pl = result === 'won' ? f.stake : result === 'lost' ? -f.stake : null;
                return (
                  <tr key={f.id} className="border-b border-zinc-800/60 last:border-0 hover:bg-zinc-900/50">
                    <td className="px-4 py-2.5 font-medium text-zinc-100">{f.entity}</td>
                    <td className="px-4 py-2.5 text-zinc-300">
                      {f.side === 'yes' ? 'YES — edge forms' : 'NO — no edge'}
                    </td>
                    <td className="px-4 py-2.5 text-zinc-300">{formatNumber(f.stake)} TAO</td>
                    <td className="px-4 py-2.5 text-xs text-zinc-400">{formatDate(f.createdAt)}</td>
                    <td className="px-4 py-2.5">
                      <StatusChip status={result === 'pending' ? 'awaiting judging' : result} />
                    </td>
                    <td className={`px-4 py-2.5 font-semibold ${pl === null ? 'text-zinc-400' : pl > 0 ? 'text-emerald-300' : 'text-red-300'}`}>
                      {pl === null ? '—' : `${pl > 0 ? '+' : ''}${formatNumber(pl)} TAO`}
                    </td>
                    <td className="px-4 py-2.5 text-right">
                      <button
                        type="button"
                        onClick={() => remove(f.id)}
                        className="rounded-md border border-zinc-700 px-2 py-1 text-xs font-semibold text-zinc-300 hover:bg-zinc-800"
                      >
                        Remove
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
      {loading ? <p className="mt-3 text-xs text-zinc-500">Scoring picks against live judged data…</p> : null}
    </div>
  );
}
