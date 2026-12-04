// Paper forecasting: virtual picks stored in localStorage only.
// No backend, no signup, no real funds. A paper pick says whether a new
// relationship (edge) involving an entity will form before the round
// horizon. Picks are scored only from the judged miner statements for
// the same question, fetched live from the SN6 DKG API:
//   - any judged statement "right"  -> an edge formed  -> YES wins
//   - every statement judged, none "right" -> no edge formed -> NO wins
//   - otherwise -> still awaiting judging (no score is invented)

import { useCallback, useState } from 'react';
import type { RoundForecast } from './types';

export type PaperSide = 'yes' | 'no';
export type PaperResult = 'won' | 'lost' | 'pending';

export interface PaperForecast {
  id: string;
  roundId: string;
  questionId: string;
  entity: string;
  side: PaperSide;
  stake: number;
  createdAt: string;
}

export interface PaperState {
  forecasts: PaperForecast[];
}

export const PAPER_STORAGE_KEY = 'taolens-paper-v1';
export const PAPER_START_BALANCE = 1000;
export const PAPER_STAKES = [10, 25, 50, 100];

export function loadPaper(): PaperState {
  try {
    const raw = localStorage.getItem(PAPER_STORAGE_KEY);
    if (!raw) return { forecasts: [] };
    const parsed = JSON.parse(raw) as PaperState;
    if (!parsed || !Array.isArray(parsed.forecasts)) return { forecasts: [] };
    return { forecasts: parsed.forecasts.filter((f) => f && f.id && f.roundId && f.questionId) };
  } catch {
    return { forecasts: [] };
  }
}

function savePaper(state: PaperState) {
  try {
    localStorage.setItem(PAPER_STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Storage full or unavailable: the pick stays in memory for this session.
  }
}

export function paperId(): string {
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}

/** Virtual balance: start + settled P/L - stakes still committed in open picks. */
export function paperBalance(
  state: PaperState,
  results: Map<string, PaperResult>,
): number {
  let balance = PAPER_START_BALANCE;
  for (const f of state.forecasts) {
    const r = results.get(f.id) ?? 'pending';
    if (r === 'won') balance += f.stake;
    else if (r === 'lost') balance -= f.stake;
    else balance -= f.stake; // committed while awaiting judging
  }
  return balance;
}

/** Stakes currently committed in picks that are still awaiting judging. */
export function committedStake(state: PaperState, results: Map<string, PaperResult>): number {
  return state
    .forecasts
    .filter((f) => (results.get(f.id) ?? 'pending') === 'pending')
    .reduce((sum, f) => sum + f.stake, 0);
}

export function placePaper(
  state: PaperState,
  pick: Omit<PaperForecast, 'id' | 'createdAt'>,
): PaperState {
  if (!Number.isFinite(pick.stake) || pick.stake <= 0) {
    throw new Error('Stake must be greater than zero.');
  }
  if (state.forecasts.some((f) => f.roundId === pick.roundId && f.questionId === pick.questionId)) {
    throw new Error('You already have a paper pick on this question.');
  }
  const committed = state.forecasts.reduce((sum, f) => sum + f.stake, 0);
  if (committed + pick.stake > PAPER_START_BALANCE) {
    throw new Error(`Not enough virtual balance. ${PAPER_START_BALANCE - committed} virtual TAO is still free.`);
  }
  const next: PaperState = {
    forecasts: [
      ...state.forecasts,
      { ...pick, id: paperId(), createdAt: new Date().toISOString() },
    ],
  };
  savePaper(next);
  return next;
}

export function removePaper(state: PaperState, id: string): PaperState {
  const next: PaperState = { forecasts: state.forecasts.filter((f) => f.id !== id) };
  savePaper(next);
  return next;
}

/** Score one paper pick against the judged miner forecasts for its question. */
export function scorePaper(
  pick: PaperForecast,
  roundForecasts: RoundForecast[],
): PaperResult {
  const mine = roundForecasts.filter((rf) => rf.question.id === pick.questionId);
  if (mine.length === 0) return 'pending';
  let judged = 0;
  let anyRight = false;
  for (const rf of mine) {
    for (const st of rf.statements) {
      if (st.status === 'right') {
        anyRight = true;
        judged += 1;
      } else if (st.status === 'wrong') {
        judged += 1;
      }
    }
  }
  if (anyRight) return pick.side === 'yes' ? 'won' : 'lost';
  if (judged > 0) return pick.side === 'no' ? 'won' : 'lost';
  return 'pending';
}

export function paperStats(
  state: PaperState,
  results: Map<string, PaperResult>,
): { wins: number; losses: number; pending: number; accuracy: number | null } {
  let wins = 0;
  let losses = 0;
  let pending = 0;
  for (const f of state.forecasts) {
    const r = results.get(f.id) ?? 'pending';
    if (r === 'won') wins += 1;
    else if (r === 'lost') losses += 1;
    else pending += 1;
  }
  const total = wins + losses;
  return { wins, losses, pending, accuracy: total > 0 ? wins / total : null };
}

export function usePaper() {
  const [state, setState] = useState<PaperState>(loadPaper);
  const place = useCallback((pick: Omit<PaperForecast, 'id' | 'createdAt'>) => {
    setState((prev) => placePaper(prev, pick));
  }, []);
  const remove = useCallback((id: string) => {
    setState((prev) => removePaper(prev, id));
  }, []);
  return { paper: state, placePaper: place, removePaper: remove };
}
