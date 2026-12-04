// Live miner leaderboard table (SN6 DKG board).
// Accuracy = statements_right / (statements_right + statements_wrong).

import type { BoardMiner } from '../lib/types';
import { accuracy, shortHotkey } from '../lib/api';
import { AccuracyBar, formatDate, formatNumber, formatPct } from './ui';

export default function MinerTable({ miners }: { miners: BoardMiner[] }) {
  return (
    <div className="overflow-x-auto rounded-xl border border-zinc-800">
      <table className="w-full min-w-[760px] text-left text-sm">
        <thead>
          <tr className="border-b border-zinc-800 bg-zinc-900/80 text-xs uppercase tracking-wide text-zinc-400">
            <th className="px-4 py-3 font-semibold">Rank</th>
            <th className="px-4 py-3 font-semibold">UID</th>
            <th className="px-4 py-3 font-semibold">Hotkey</th>
            <th className="px-4 py-3 font-semibold">Score</th>
            <th className="px-4 py-3 font-semibold">Weight</th>
            <th className="px-4 py-3 font-semibold">Forecasts</th>
            <th className="px-4 py-3 font-semibold">Events called</th>
            <th className="px-4 py-3 font-semibold">Accuracy</th>
            <th className="px-4 py-3 font-semibold">Last forecast</th>
          </tr>
        </thead>
        <tbody>
          {miners.map((m) => {
            const acc = accuracy(m.statements_right, m.statements_wrong);
            return (
              <tr key={m.uid} className="border-b border-zinc-800/60 last:border-0 hover:bg-zinc-900/50">
                <td className="px-4 py-2.5 font-semibold text-zinc-100">#{m.rank}</td>
                <td className="px-4 py-2.5 font-mono text-zinc-200">{m.uid}</td>
                <td className="px-4 py-2.5 font-mono text-xs text-zinc-400" title={m.hotkey}>
                  {shortHotkey(m.hotkey)}
                </td>
                <td className="px-4 py-2.5 font-semibold text-zinc-100">{m.score.toFixed(2)}</td>
                <td className="px-4 py-2.5 text-zinc-300">{formatPct(m.weight)}</td>
                <td className="px-4 py-2.5 text-zinc-300">{formatNumber(m.forecasts)}</td>
                <td className="px-4 py-2.5 text-zinc-300">{formatNumber(m.events_called)}</td>
                <td className="px-4 py-2.5">
                  <AccuracyBar value={acc} />
                  <span className="ml-2 text-xs text-zinc-500">
                    {formatNumber(m.statements_right)} right / {formatNumber(m.statements_wrong)} wrong
                  </span>
                </td>
                <td className="px-4 py-2.5 text-xs text-zinc-400">{formatDate(m.last_forecast_at)}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
