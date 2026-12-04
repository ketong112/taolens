// Calls / events feed: real-world events the miners called, with the
// miners who forecast each one and the statement they made.

import { useEffect, useState } from 'react';
import { fetchCalls } from '../lib/api';
import type { CallEvent } from '../lib/types';
import { EmptyState, ErrorState, Loading, formatDate } from '../components/ui';

export default function CallsPage() {
  const [events, setEvents] = useState<CallEvent[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  const load = () => {
    setError(null);
    fetchCalls(30)
      .then(setEvents)
      .catch((err: unknown) => setError(err instanceof Error ? err.message : 'Failed to load the events feed.'));
  };

  useEffect(load, []);

  if (error) return <ErrorState message={error} onRetry={load} />;
  if (!events) return <Loading />;
  if (events.length === 0) return <EmptyState title="No judged events yet" />;

  return (
    <div>
      <h2 className="text-lg font-bold text-zinc-100">Events miners called</h2>
      <p className="mt-1 text-xs leading-relaxed text-zinc-400">
        Real-world events reported to the subnet, and the miners who forecast the relationship
        each event would create. Judged outcomes appear once the validator scores them.
      </p>
      <ul className="mt-4 space-y-3">
        {events.map((item) => (
          <li key={item.event.id} className="rounded-xl border border-zinc-800 bg-zinc-900/60 px-4 py-3">
            <p className="text-sm leading-relaxed text-zinc-100">{item.event.description}</p>
            <p className="mt-1 text-xs text-zinc-500">Reported {formatDate(item.event.reported_at)}</p>
            <ul className="mt-3 space-y-2 border-t border-zinc-800/70 pt-3">
              {item.calls.map((c, i) => (
                <li key={`${c.miner_uid}-${i}`} className="text-xs leading-relaxed">
                  <span className="font-semibold text-zinc-200">UID {c.miner_uid}</span>
                  <span className="text-zinc-400"> called </span>
                  {c.statement ? (
                    <span className="text-zinc-200">
                      {c.statement.head ?? '—'} →{' '}
                      <span className="font-semibold text-emerald-300">{c.statement.relation ?? '—'}</span>
                      {' → '}
                      {c.statement.tail ?? '—'}
                    </span>
                  ) : (
                    <span className="text-zinc-200">{c.question.entity}</span>
                  )}
                  <span className="text-zinc-500">
                    {' '}· received {formatDate(c.received_at)}
                    {c.judged_at ? ` · judged ${formatDate(c.judged_at)}` : ' · awaiting judging'}
                  </span>
                  {c.statement?.rationale ? (
                    <span className="mt-0.5 block text-zinc-500">{c.statement.rationale}</span>
                  ) : null}
                </li>
              ))}
            </ul>
          </li>
        ))}
      </ul>
    </div>
  );
}
