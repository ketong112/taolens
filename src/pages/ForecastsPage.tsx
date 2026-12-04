// Forecasts view: miner forecasts for one round.
// Defaults to the most recent round that actually has forecasts, so the
// page shows real data on first load. The open round honestly shows
// "No forecasts yet for this round" until miners submit.

import { useEffect, useState } from 'react';
import { fetchRoundForecasts, fetchRounds, topConfidence } from '../lib/api';
import type { RoundForecast, RoundSummary } from '../lib/types';
import { EmptyState, ErrorState, Loading, StatusChip, formatDate, formatNumber } from '../components/ui';

const PAGE_SIZE = 50;

export default function ForecastsPage() {
  const [rounds, setRounds] = useState<RoundSummary[] | null>(null);
  const [roundId, setRoundId] = useState<string | null>(null);
  const [forecasts, setForecasts] = useState<RoundForecast[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [offset, setOffset] = useState(0);
  const [hasMore, setHasMore] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);

  useEffect(() => {
    fetchRounds()
      .then((list) => {
        setRounds(list);
        const withData = list.find((r) => (r.forecasts ?? 0) > 0);
        setRoundId((withData ?? list[0])?.id ?? null);
      })
      .catch((err: unknown) => setError(err instanceof Error ? err.message : 'Failed to load rounds.'));
  }, []);

  useEffect(() => {
    if (!roundId) return;
    setForecasts(null);
    setOffset(0);
    setError(null);
    fetchRoundForecasts(roundId, { limit: PAGE_SIZE, offset: 0 })
      .then((list) => {
        setForecasts(list);
        setHasMore(list.length === PAGE_SIZE);
      })
      .catch((err: unknown) => setError(err instanceof Error ? err.message : 'Failed to load forecasts.'));
  }, [roundId]);

  const loadMore = () => {
    if (!roundId || !forecasts) return;
    setLoadingMore(true);
    const next = offset + PAGE_SIZE;
    fetchRoundForecasts(roundId, { limit: PAGE_SIZE, offset: next })
      .then((list) => {
        setForecasts([...forecasts, ...list]);
        setOffset(next);
        setHasMore(list.length === PAGE_SIZE);
      })
      .catch(() => undefined)
      .finally(() => setLoadingMore(false));
  };

  if (error && !rounds) return <ErrorState message={error} onRetry={() => window.location.reload()} />;
  if (!rounds) return <Loading />;

  const selected = rounds.find((r) => r.id === roundId) ?? rounds[0];

  return (
    <div>
      <div className="flex flex-wrap items-center gap-3">
        <h2 className="text-lg font-bold text-zinc-100">Miner forecasts</h2>
        <label className="flex items-center gap-2 text-xs text-zinc-400">
          Round
          <select
            value={roundId ?? ''}
            onChange={(e) => setRoundId(e.target.value)}
            className="rounded-md border border-zinc-700 bg-zinc-900 px-2 py-1.5 text-xs text-zinc-100"
          >
            {rounds.map((r) => (
              <option key={r.id} value={r.id}>
                {r.published_at.slice(0, 10)} · {r.status} · {formatNumber(r.forecasts)} forecasts
              </option>
            ))}
          </select>
        </label>
        {selected ? <StatusChip status={selected.status} /> : null}
      </div>
      <p className="mt-1 text-xs leading-relaxed text-zinc-400">
        Each forecast is one miner&apos;s predicted relationship for one question, with the
        distribution over candidate tails and the judging outcome once it is judged.
      </p>

      {error ? (
        <div className="mt-4">
          <ErrorState message={error} onRetry={() => setRoundId(selected?.id ?? null)} />
        </div>
      ) : forecasts === null ? (
        <div className="mt-4">
          <Loading label="Loading forecasts…" />
        </div>
      ) : forecasts.length === 0 ? (
        <div className="mt-4">
          <EmptyState
            title="No forecasts yet for this round"
            body="Miners have not submitted forecasts for this round yet. Pick a judging round above to see real forecasts."
          />
        </div>
      ) : (
        <>
          <ul className="mt-4 space-y-3">
            {forecasts.map((f, i) => {
              const st = f.statements[0];
              const conf = st?.statement ? topConfidence(st.statement.distribution) : null;
              return (
                <li key={`${f.miner_uid}-${f.question.id}-${i}`} className="rounded-xl border border-zinc-800 bg-zinc-900/60 px-4 py-3">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-sm font-semibold text-zinc-100">
                      UID {f.miner_uid} · {f.question.entity}
                    </span>
                    {st ? <StatusChip status={st.status} /> : null}
                    <span className="ml-auto text-xs text-zinc-500">{formatDate(f.received_at)}</span>
                  </div>
                  {st?.statement ? (
                    <p className="mt-1.5 text-sm text-zinc-300">
                      {st.statement.head ?? '—'} <span className="text-zinc-500">→</span>{' '}
                      <span className="font-semibold text-emerald-300">{st.statement.relation ?? '—'}</span>{' '}
                      <span className="text-zinc-500">→</span> {st.statement.tail ?? '—'}
                      {conf !== null ? (
                        <span className="ml-2 text-xs text-zinc-400">
                          top confidence {(conf * 100).toFixed(1)}%
                        </span>
                      ) : null}
                    </p>
                  ) : null}
                  {st?.reason ? (
                    <p className="mt-1 text-xs text-zinc-500">{st.reason}</p>
                  ) : null}
                  {st?.statement?.rationale ? (
                    <p className="mt-1.5 line-clamp-3 text-xs leading-relaxed text-zinc-400">
                      {st.statement.rationale}
                    </p>
                  ) : null}
                  {st?.statement?.sources && st.statement.sources.length > 0 ? (
                    <p className="mt-1.5 flex flex-wrap gap-x-3 gap-y-1">
                      {st.statement.sources.slice(0, 3).map((s) => (
                        <a
                          key={s.url}
                          href={s.url}
                          target="_blank"
                          rel="noreferrer"
                          className="text-xs text-sky-400 hover:underline"
                        >
                          {s.title ?? s.url}
                        </a>
                      ))}
                    </p>
                  ) : null}
                  {f.statements.length > 1 ? (
                    <p className="mt-1 text-xs text-zinc-500">
                      + {f.statements.length - 1} more statement{f.statements.length - 1 > 1 ? 's' : ''} in this forecast
                    </p>
                  ) : null}
                  {f.invalid_reason ? (
                    <p className="mt-1 text-xs text-red-300">Invalid: {f.invalid_reason}</p>
                  ) : null}
                </li>
              );
            })}
          </ul>
          {hasMore ? (
            <div className="mt-4 text-center">
              <button
                type="button"
                onClick={loadMore}
                disabled={loadingMore}
                className="rounded-lg bg-zinc-100 px-4 py-2 text-xs font-semibold text-zinc-900 hover:bg-white disabled:opacity-50"
              >
                {loadingMore ? 'Loading…' : `Load more (${formatNumber(forecasts.length)} shown)`}
              </button>
            </div>
          ) : null}
        </>
      )}
    </div>
  );
}
