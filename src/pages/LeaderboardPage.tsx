// Leaderboard: live SN6 DKG board, ranked by the validator score,
// plus your own paper record shown next to the miners.

import { useEffect, useState } from 'react';
import { accuracy, fetchBoard, fetchRoundForecasts } from '../lib/api';
import type { BoardResponse } from '../lib/types';
import { loadPaper, paperStats, scorePaper } from '../lib/paper';
import type { PaperResult } from '../lib/paper';
import MinerTable from '../components/MinerTable';
import { EmptyState, ErrorState, Loading, formatDate, formatNumber, formatPct } from '../components/ui';

export default function LeaderboardPage() {
  const [board, setBoard] = useState<BoardResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [paperAccuracy, setPaperAccuracy] = useState<number | null>(null);
  const [paperCounts, setPaperCounts] = useState({ wins: 0, losses: 0, pending: 0 });

  const load = () => {
    setError(null);
    fetchBoard()
      .then(setBoard)
      .catch((err: unknown) => setError(err instanceof Error ? err.message : 'Failed to load the board.'));
  };

  useEffect(load, []);

  // Score the user's paper picks against live judged forecasts, so the
  // paper accuracy shown here is derived from real API data, not assumed.
  useEffect(() => {
    const paper = loadPaper();
    if (paper.forecasts.length === 0) return;
    const roundIds = [...new Set(paper.forecasts.map((f) => f.roundId))];
    let cancelled = false;
    Promise.all(roundIds.map((id) => fetchRoundForecasts(id, { limit: 1000 }).catch(() => [])))
      .then((perRound) => {
        if (cancelled) return;
        const results = new Map<string, PaperResult>();
        paper.forecasts.forEach((pick) => {
          const roundIndex = roundIds.indexOf(pick.roundId);
          results.set(pick.id, scorePaper(pick, perRound[roundIndex] ?? []));
        });
        const stats = paperStats(paper, results);
        setPaperAccuracy(stats.accuracy);
        setPaperCounts({ wins: stats.wins, losses: stats.losses, pending: stats.pending });
      })
      .catch(() => undefined);
    return () => {
      cancelled = true;
    };
  }, []);

  if (error) return <ErrorState message={error} onRetry={load} />;
  if (!board) return <Loading />;

  const top = board.miners[0];
  const topAccuracy = top ? accuracy(top.statements_right, top.statements_wrong) : null;

  return (
    <div>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl border border-zinc-800 bg-zinc-900/60 px-4 py-3">
          <p className="text-[11px] uppercase tracking-wide text-zinc-500">Top miner</p>
          <p className="mt-1 text-lg font-bold text-zinc-100">
            {top ? `UID ${top.uid} · ${top.score.toFixed(2)}` : '—'}
          </p>
          <p className="text-xs text-zinc-400">
            {topAccuracy !== null ? `Accuracy ${formatPct(topAccuracy)}` : 'No judged statements yet'}
          </p>
        </div>
        <div className="rounded-xl border border-zinc-800 bg-zinc-900/60 px-4 py-3">
          <p className="text-[11px] uppercase tracking-wide text-zinc-500">Miners scored</p>
          <p className="mt-1 text-lg font-bold text-zinc-100">{formatNumber(board.miners.length)}</p>
          <p className="text-xs text-zinc-400">Scored {formatDate(board.scored_at)}</p>
        </div>
        <div className="rounded-xl border border-zinc-800 bg-zinc-900/60 px-4 py-3">
          <p className="text-[11px] uppercase tracking-wide text-zinc-500">Your paper record</p>
          <p className="mt-1 text-lg font-bold text-zinc-100">
            {paperAccuracy === null ? 'No settled picks yet' : `Accuracy ${formatPct(paperAccuracy)}`}
          </p>
          <p className="text-xs text-zinc-400">
            {paperCounts.wins + paperCounts.losses + paperCounts.pending === 0
              ? 'Make a paper pick on an open round to start.'
              : `${paperCounts.wins} won · ${paperCounts.losses} lost · ${paperCounts.pending} awaiting judging`}
          </p>
        </div>
        <div className="rounded-xl border border-zinc-800 bg-zinc-900/60 px-4 py-3">
          <p className="text-[11px] uppercase tracking-wide text-zinc-500">Validator</p>
          <p className="mt-1 text-lg font-bold text-zinc-100">UID {board.validator_uid}</p>
          <p className="text-xs text-zinc-400">Spec v{board.spec_version} · Burn UID {board.burn_uid}</p>
        </div>
      </div>

      <h2 className="mt-6 text-lg font-bold text-zinc-100">Miner leaderboard</h2>
      <p className="mt-1 text-xs text-zinc-400">
        Ranked by the validator score. Accuracy counts judged statements only — a miner with no
        judged statements yet shows no accuracy.
      </p>
      {board.miners.length === 0 ? (
        <EmptyState title="No miners on the board yet" />
      ) : (
        <div className="mt-4">
          <MinerTable miners={board.miners} />
        </div>
      )}
    </div>
  );
}
