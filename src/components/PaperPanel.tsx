// Paper pick controls for one round question.
// The question asks whether a new relationship involving this entity
// will form before the horizon. YES = an edge will form, NO = it will
// not. Stakes are virtual TAO, stored only in the browser.

import { useState } from 'react';
import type { PaperForecast, PaperSide } from '../lib/paper';
import { PAPER_STAKES } from '../lib/paper';

interface Props {
  roundId: string;
  questionId: string;
  entity: string;
  existing: PaperForecast | undefined;
  onPlace: (pick: Omit<PaperForecast, 'id' | 'createdAt'>) => void;
  onRemove: (id: string) => void;
}

export default function PaperPanel({ roundId, questionId, entity, existing, onPlace, onRemove }: Props) {
  const [side, setSide] = useState<PaperSide>('yes');
  const [stake, setStake] = useState<number>(PAPER_STAKES[1]);
  const [error, setError] = useState<string | null>(null);

  if (existing) {
    return (
      <div className="mt-3 flex flex-wrap items-center gap-3 rounded-lg border border-emerald-900/60 bg-emerald-950/30 px-3 py-2 text-xs">
        <span className="font-semibold text-emerald-300">
          Paper pick saved: {existing.side === 'yes' ? 'YES — an edge will form' : 'NO — no edge will form'} · {existing.stake} virtual TAO
        </span>
        <span className="text-zinc-400">Scored when this round is judged.</span>
        <button
          type="button"
          onClick={() => onRemove(existing.id)}
          className="ml-auto rounded-md border border-zinc-700 px-2 py-1 font-semibold text-zinc-300 hover:bg-zinc-800"
        >
          Remove pick
        </button>
      </div>
    );
  }

  return (
    <div className="mt-3 rounded-lg border border-zinc-800 bg-zinc-900/60 px-3 py-3">
      <p className="text-xs font-semibold text-zinc-300">
        Paper forecast — will a new relationship involving {entity} form before the horizon?
      </p>
      <div className="mt-2 flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => setSide('yes')}
          aria-pressed={side === 'yes'}
          className={`rounded-lg px-3 py-1.5 text-xs font-semibold ${side === 'yes' ? 'bg-emerald-400 text-zinc-950' : 'border border-zinc-700 text-zinc-300 hover:bg-zinc-800'}`}
        >
          YES — edge forms
        </button>
        <button
          type="button"
          onClick={() => setSide('no')}
          aria-pressed={side === 'no'}
          className={`rounded-lg px-3 py-1.5 text-xs font-semibold ${side === 'no' ? 'bg-red-400 text-zinc-950' : 'border border-zinc-700 text-zinc-300 hover:bg-zinc-800'}`}
        >
          NO — no edge
        </button>
        <label className="ml-1 flex items-center gap-1.5 text-xs text-zinc-400">
          Virtual stake
          <select
            value={stake}
            onChange={(e) => setStake(Number(e.target.value))}
            className="rounded-md border border-zinc-700 bg-zinc-900 px-2 py-1.5 text-xs text-zinc-100"
          >
            {PAPER_STAKES.map((s) => (
              <option key={s} value={s}>
                {s} TAO
              </option>
            ))}
          </select>
        </label>
        <button
          type="button"
          onClick={() => {
            try {
              onPlace({ roundId, questionId, entity, side, stake });
              setError(null);
            } catch (err) {
              setError(err instanceof Error ? err.message : 'Could not save this pick.');
            }
          }}
          className="rounded-lg bg-zinc-100 px-3 py-1.5 text-xs font-semibold text-zinc-900 hover:bg-white"
        >
          Save paper pick
        </button>
      </div>
      <p className="mt-2 text-[11px] leading-relaxed text-zinc-500">
        Virtual only — no real funds, no signup. Saved in your browser. Scored from the judged
        miner statements for this question once the round is judged.
      </p>
      {error ? <p className="mt-1 text-xs text-red-300">{error}</p> : null}
    </div>
  );
}
