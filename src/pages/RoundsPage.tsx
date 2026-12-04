// Rounds view: every SN6 DKG round, newest first, with a detail view
// for the selected round (questions, counts, paper picks on open rounds).

import { useEffect, useState } from 'react';
import { fetchRound, fetchRounds } from '../lib/api';
import type { RoundDetail, RoundSummary } from '../lib/types';
import { usePaper } from '../lib/paper';
import PaperPanel from '../components/PaperPanel';
import { EmptyState, ErrorState, Loading, StatusChip, formatDate, formatNumber } from '../components/ui';

export default function RoundsPage() {
  const [rounds, setRounds] = useState<RoundSummary[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [detail, setDetail] = useState<RoundDetail | null>(null);
  const [detailError, setDetailError] = useState<string | null>(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const { paper, placePaper, removePaper } = usePaper();

  const loadRounds = () => {
    setError(null);
    fetchRounds()
      .then((list) => {
        setRounds(list);
        if (!selectedId && list.length > 0) setSelectedId(list[0].id);
      })
      .catch((err: unknown) => setError(err instanceof Error ? err.message : 'Failed to load rounds.'));
  };

  useEffect(loadRounds, []); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!selectedId) return;
    setDetail(null);
    setDetailError(null);
    setDetailLoading(true);
    fetchRound(selectedId)
      .then(setDetail)
      .catch((err: unknown) => setDetailError(err instanceof Error ? err.message : 'Failed to load round.'))
      .finally(() => setDetailLoading(false));
  }, [selectedId]);

  if (error) return <ErrorState message={error} onRetry={loadRounds} />;
  if (!rounds) return <Loading />;

  const selected = rounds.find((r) => r.id === selectedId) ?? rounds[0];

  return (
    <div className="grid gap-6 lg:grid-cols-[340px_1fr]">
      <section>
        <h2 className="text-lg font-bold text-zinc-100">Forecast rounds</h2>
        <p className="mt-1 text-xs leading-relaxed text-zinc-400">
          One round per day. Miners forecast which new relationships will appear in the knowledge
          graph before the horizon. The open round accepts forecasts until its deadline.
        </p>
        <div className="mt-4 space-y-2">
          {rounds.map((r) => (
            <button
              key={r.id}
              type="button"
              onClick={() => setSelectedId(r.id)}
              className={`w-full rounded-xl border px-4 py-3 text-left ${r.id === selected?.id ? 'border-emerald-500/60 bg-emerald-950/20' : 'border-zinc-800 bg-zinc-900/60 hover:border-zinc-700'}`}
            >
              <span className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-zinc-100">
                  Round {r.published_at.slice(0, 10)}
                </span>
                <StatusChip status={r.status} />
              </span>
              <span className="mt-1 block text-xs text-zinc-400">
                {formatNumber(r.questions)} questions · deadline {formatDate(r.deadline_at)}
              </span>
              <span className="mt-0.5 block text-xs text-zinc-500">
                {r.forecasts === null
                  ? 'Forecasts not counted yet'
                  : `${formatNumber(r.forecasts)} forecasts · ${formatNumber(r.miners)} miners`}
              </span>
            </button>
          ))}
        </div>
      </section>

      <section>
        {detailLoading ? (
          <Loading label="Loading round questions…" />
        ) : detailError ? (
          <ErrorState message={detailError} onRetry={() => setSelectedId(selected?.id ?? null)} />
        ) : detail && selected ? (
          <div>
            <div className="flex flex-wrap items-center gap-3">
              <h2 className="text-lg font-bold text-zinc-100">Round {selected.published_at.slice(0, 10)}</h2>
              <StatusChip status={selected.status} />
            </div>
            <p className="mt-1 text-xs text-zinc-400">
              Published {formatDate(selected.published_at)} · Deadline {formatDate(selected.deadline_at)} ·
              Horizon {formatDate(selected.horizon_end_at)}
            </p>
            {detail.counts ? (
              <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-6">
                {[
                  ['Forecasts', detail.counts.forecasts],
                  ['Miners', detail.counts.miners],
                  ['Right', detail.counts.statements_right],
                  ['Wrong', detail.counts.statements_wrong],
                  ['Invalid', detail.counts.invalid],
                  ['Released', detail.counts.released],
                ].map(([label, value]) => (
                  <div key={label as string} className="rounded-xl border border-zinc-800 bg-zinc-900/60 px-3 py-2.5">
                    <p className="text-[11px] uppercase tracking-wide text-zinc-500">{label}</p>
                    <p className="text-lg font-bold text-zinc-100">{formatNumber(value as number)}</p>
                  </div>
                ))}
              </div>
            ) : (
              <p className="mt-4 rounded-xl border border-zinc-800 bg-zinc-900/60 px-4 py-3 text-xs text-zinc-400">
                No judging counts yet — this round is still accepting forecasts.
              </p>
            )}

            <h3 className="mt-6 text-sm font-bold text-zinc-100">
              Questions ({detail.questions.length})
            </h3>
            {detail.questions.length === 0 ? (
              <EmptyState title="No questions in this round" />
            ) : (
              <ul className="mt-3 space-y-3">
                {detail.questions.map(({ question: q }) => (
                  <li key={q.id} className="rounded-xl border border-zinc-800 bg-zinc-900/60 px-4 py-3">
                    <p className="text-sm font-semibold text-zinc-100">{q.entity}</p>
                    <p className="mt-0.5 text-xs text-zinc-400">
                      {q.counterparty ? `With ${q.counterparty} · ` : ''}
                      {q.relationship ? `${q.relationship} · ` : ''}
                      Horizon {formatDate(q.horizon_end_at)}
                    </p>
                    {selected.status === 'accepting' ? (
                      <PaperPanel
                        roundId={selected.id}
                        questionId={q.id}
                        entity={q.entity}
                        existing={paper.forecasts.find(
                          (f) => f.roundId === selected.id && f.questionId === q.id,
                        )}
                        onPlace={placePaper}
                        onRemove={removePaper}
                      />
                    ) : null}
                  </li>
                ))}
              </ul>
            )}
          </div>
        ) : (
          <EmptyState title="Select a round" body="Pick a round on the left to see its questions." />
        )}
      </section>
    </div>
  );
}
