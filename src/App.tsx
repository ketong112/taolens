// TaoLens — a DKG forecast terminal for Bittensor subnet 6 (Numinous).
// Live data comes from the keyless Numinous SN6 API; the browser calls it
// directly. Paper forecasts are virtual and live only in localStorage.

import { useEffect, useState } from 'react';
import { fetchHealth } from './lib/api';
import RoundsPage from './pages/RoundsPage';
import LeaderboardPage from './pages/LeaderboardPage';
import ForecastsPage from './pages/ForecastsPage';
import JudgingPage from './pages/JudgingPage';
import CallsPage from './pages/CallsPage';
import PaperPage from './pages/PaperPage';

type Tab = 'rounds' | 'leaderboard' | 'forecasts' | 'judging' | 'calls' | 'paper';

const TABS: { id: Tab; label: string }[] = [
  { id: 'rounds', label: 'Rounds' },
  { id: 'leaderboard', label: 'Leaderboard' },
  { id: 'forecasts', label: 'Forecasts' },
  { id: 'judging', label: 'Judging' },
  { id: 'calls', label: 'Events' },
  { id: 'paper', label: 'My Paper Picks' },
];

export default function App() {
  const [tab, setTab] = useState<Tab>('rounds');
  const [apiOk, setApiOk] = useState<boolean | null>(null);

  useEffect(() => {
    fetchHealth()
      .then((h) => setApiOk(h.status === 'ok'))
      .catch(() => setApiOk(false));
  }, []);

  return (
    <div className="min-h-screen bg-[#0f1115] text-zinc-100">
      <header className="border-b border-zinc-800">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-3 px-4 py-4">
          <div>
            <h1 className="text-xl font-extrabold tracking-tight">
              TaoLens <span className="text-emerald-400">·</span>{' '}
              <span className="text-base font-semibold text-zinc-300">
                See what Bittensor&apos;s forecasters see
              </span>
            </h1>
            <p className="mt-0.5 text-xs text-zinc-400">
              Live forecasting rounds, miner leaderboard and judging history from Numinous subnet 6
              (SN6) — plus virtual paper forecasting. No signup, no real funds.
            </p>
          </div>
          <span
            className={`ml-auto inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-semibold ${
              apiOk === true
                ? 'border-emerald-800 bg-emerald-950 text-emerald-300'
                : apiOk === false
                  ? 'border-red-800 bg-red-950 text-red-300'
                  : 'border-zinc-700 bg-zinc-900 text-zinc-400'
            }`}
            title="Live status of api.numinouslabs.io"
          >
            <span className={`inline-block h-2 w-2 rounded-full ${apiOk === true ? 'bg-emerald-400' : apiOk === false ? 'bg-red-400' : 'bg-zinc-500'}`} />
            {apiOk === true ? 'SN6 API live' : apiOk === false ? 'SN6 API unreachable' : 'Checking SN6 API…'}
          </span>
        </div>
        <nav className="mx-auto flex max-w-6xl gap-1 overflow-x-auto px-4 pb-3">
          {TABS.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              aria-current={tab === t.id ? 'page' : undefined}
              className={`whitespace-nowrap rounded-lg px-3.5 py-2 text-sm font-semibold ${
                tab === t.id ? 'bg-zinc-100 text-zinc-900' : 'text-zinc-400 hover:bg-zinc-900 hover:text-zinc-100'
              }`}
            >
              {t.label}
            </button>
          ))}
        </nav>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-6">
        {tab === 'rounds' ? <RoundsPage /> : null}
        {tab === 'leaderboard' ? <LeaderboardPage /> : null}
        {tab === 'forecasts' ? <ForecastsPage /> : null}
        {tab === 'judging' ? <JudgingPage /> : null}
        {tab === 'calls' ? <CallsPage /> : null}
        {tab === 'paper' ? <PaperPage /> : null}
      </main>

      <footer className="border-t border-zinc-800">
        <div className="mx-auto max-w-6xl px-4 py-5 text-xs leading-relaxed text-zinc-500">
          <p>
            Data: Numinous SN6 Decentralized Knowledge Graph API (api.numinouslabs.io), Bittensor
            subnet 6. All numbers on this page come from that live API — nothing is invented, and
            an unavailable API shows an honest error instead of placeholder data.
          </p>
          <p className="mt-1">
            Paper forecasts are virtual, stored only in your browser (localStorage), and scored
            from the judged miner statements for the same question. Built by ardi ketong for the
            2026 Bittensor Global Hackathon, Track 3 — Build with Subnets.
          </p>
        </div>
      </footer>
    </div>
  );
}
