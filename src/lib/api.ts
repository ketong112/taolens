// Data layer for the Numinous SN6 DKG API.
// Base: https://api.numinouslabs.io — keyless, no auth, JSON over GET.
// The API sends permissive CORS (reflects the request Origin), so the
// browser calls it directly. No serverless proxy is needed.
//
// Behaviour: 60s in-memory cache per URL, 10s upstream timeout, typed
// errors. A failed fetch never returns fake data — callers render an
// honest "data unavailable" state instead.

import type {
  BoardResponse,
  CallEvent,
  Company,
  GraphGrowth,
  JudgingDay,
  MinerDetail,
  RoundDetail,
  RoundForecast,
  RoundSummary,
} from './types';

export const DKG_API_BASE =
  import.meta.env.VITE_DKG_API_BASE || 'https://api.numinouslabs.io';

const CACHE_TTL_MS = 60_000;
const cache = new Map<string, { at: number; data: unknown }>();

export class ApiError extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

async function getJson<T>(path: string): Promise<T> {
  const url = `${DKG_API_BASE}${path}`;
  const hit = cache.get(url);
  if (hit && Date.now() - hit.at < CACHE_TTL_MS) {
    return hit.data as T;
  }
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 10_000);
  let res: Response;
  try {
    res = await fetch(url, {
      signal: ctrl.signal,
      headers: { Accept: 'application/json' },
    });
  } catch (err) {
    clearTimeout(timer);
    throw new ApiError(0, err instanceof Error ? err.message : 'Network error');
  }
  clearTimeout(timer);
  if (!res.ok) {
    throw new ApiError(res.status, `SN6 API returned HTTP ${res.status}`);
  }
  const data = (await res.json()) as T;
  cache.set(url, { at: Date.now(), data });
  return data;
}

export function clearApiCache() {
  cache.clear();
}

export async function fetchHealth(): Promise<{ status: string }> {
  return getJson<{ status: string }>('/api/health');
}

export async function fetchBoard(): Promise<BoardResponse> {
  return getJson<BoardResponse>('/api/v3/dkg/board');
}

export async function fetchRounds(): Promise<RoundSummary[]> {
  const data = await getJson<{ rounds: RoundSummary[] }>('/api/v3/dkg/rounds');
  return data.rounds;
}

export async function fetchRound(id: string): Promise<RoundDetail> {
  return getJson<RoundDetail>(`/api/v3/dkg/rounds/${encodeURIComponent(id)}`);
}

export async function fetchRoundForecasts(
  roundId: string,
  opts: { limit?: number; offset?: number; outcome?: string; minerUid?: number } = {}
): Promise<RoundForecast[]> {
  const params = new URLSearchParams();
  if (opts.limit) params.set('limit', String(opts.limit));
  if (opts.offset) params.set('offset', String(opts.offset));
  if (opts.outcome) params.set('outcome', opts.outcome);
  if (opts.minerUid !== undefined) params.set('miner_uid', String(opts.minerUid));
  const qs = params.toString();
  const data = await getJson<{ forecasts: RoundForecast[] }>(
    `/api/v3/dkg/rounds/${encodeURIComponent(roundId)}/forecasts${qs ? `?${qs}` : ''}`
  );
  return data.forecasts;
}

export async function fetchJudging(): Promise<JudgingDay[]> {
  const data = await getJson<{ days: JudgingDay[] }>('/api/v3/dkg/judging');
  return data.days;
}

export async function fetchCalls(limit = 30): Promise<CallEvent[]> {
  const data = await getJson<{ events: CallEvent[] }>(
    `/api/v3/dkg/calls?limit=${limit}`
  );
  return data.events;
}

export async function fetchCompanies(): Promise<Company[]> {
  const data = await getJson<{ companies: Company[] }>(
    '/api/v3/dkg/graph/companies'
  );
  return data.companies;
}

export async function fetchGrowth(): Promise<GraphGrowth> {
  return getJson<GraphGrowth>('/api/v3/dkg/graph/growth');
}

export async function fetchMiner(uid: number, hotkey: string): Promise<MinerDetail> {
  return getJson<MinerDetail>(
    `/api/v3/dkg/miners/${uid}/${encodeURIComponent(hotkey)}`
  );
}

// ---- derived helpers (pure, unit-testable in the head) ----

export function accuracy(right: number, wrong: number): number | null {
  const total = right + wrong;
  return total > 0 ? right / total : null;
}

export function shortHotkey(hotkey: string): string {
  if (!hotkey) return '';
  return `${hotkey.slice(0, 6)}…${hotkey.slice(-4)}`;
}

export function topConfidence(distribution: number[] | undefined): number | null {
  if (!distribution || distribution.length === 0) return null;
  return distribution[0];
}
