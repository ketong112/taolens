// Types for the Numinous SN6 Decentralized Knowledge Graph (DKG) API.
// Base: https://api.numinouslabs.io — keyless, JSON, all GET.
// Verified live 4 Dec 2026. See /api/openapi.json on that host.

export interface BoardMiner {
  rank: number;
  uid: number;
  hotkey: string;
  score: number;
  weight: number;
  events_called: number;
  forecasts: number;
  statements_right: number;
  statements_wrong: number;
  last_forecast_at: string | null;
}

export interface BoardResponse {
  validator_uid: number;
  validator_hotkey: string;
  spec_version: number;
  scored_at: string;
  posted_at: string;
  latest_scored_at: string;
  burn_uid: number;
  miners: BoardMiner[];
}

export interface RoundSummary {
  id: string;
  published_at: string;
  deadline_at: string;
  horizon_end_at: string;
  status: 'accepting' | 'judging' | 'closed' | string;
  questions: number;
  forecasts: number | null;
  miners: number | null;
  statements_right: number | null;
  statements_wrong: number | null;
}

export interface RoundQuestion {
  id: string;
  entity_id: string;
  entity: string;
  counterparty_id: string | null;
  counterparty: string | null;
  relationship: string | null;
  horizon_end_at: string;
}

export interface RoundCounts {
  forecasts: number;
  invalid: number;
  released: number;
  statements_right: number;
  statements_wrong: number;
  miners: number;
  invalid_reasons?: { reason: string; forecasts: number }[];
  wrong_reasons?: { reason: string; statements: number }[];
}

export interface RoundDetail {
  id: string;
  published_at: string;
  deadline_at: string;
  horizon_end_at: string;
  status: string;
  counts: RoundCounts | null;
  questions: { question: RoundQuestion; counts: unknown }[];
}

export interface ForecastStatement {
  position: number;
  status: 'right' | 'wrong' | 'waiting' | string;
  reason: string | null;
  event: unknown;
  judged_at: string | null;
  statement: {
    head: string | null;
    relation: string | null;
    tail: string | null;
    place: string | null;
    distribution: number[];
    rationale?: string | null;
    sources?: { url: string; title?: string; note?: string | null }[] | null;
  } | null;
}

export interface RoundForecast {
  round_id: string;
  question: RoundQuestion;
  miner_uid: number;
  miner_hotkey: string;
  received_at: string;
  invalid_reason: string | null;
  statements: ForecastStatement[];
}

export interface JudgingDay {
  day: string;
  right: number;
  wrong: number;
  events: number;
}

export interface CallEvent {
  event: {
    id: string;
    description: string;
    reported_at: string;
  };
  calls: {
    miner_uid: number;
    miner_hotkey: string;
    round_id: string;
    deadline_at: string;
    question: RoundQuestion;
    received_at: string;
    judged_at: string | null;
    statement?: {
      head: string | null;
      relation: string | null;
      tail: string | null;
      rationale?: string | null;
    } | null;
  }[];
}

export interface Company {
  entity_id: string;
  name: string;
  relationships: number;
  relationships_last_week: number;
  latest_at: string;
}

export interface GrowthDay {
  day: string;
  relationships: number;
  events: number;
  entities: number;
}

export interface GraphGrowth {
  relationships: number;
  events: number;
  entities: number;
  days: GrowthDay[];
}

export interface MinerDetail {
  uid: number;
  hotkey: string;
  validator_uid: number;
  forecasts: number;
  invalid: number;
  statements_right: number;
  statements_wrong: number;
  days: {
    scored_at: string;
    score: number;
    rank: number;
    weight: number;
  }[];
}
