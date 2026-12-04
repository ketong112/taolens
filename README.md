# TaoLens — See What Bittensor's Forecasters See

A DKG forecast terminal for **Bittensor subnet 6 (Numinous)**. TaoLens shows the live
forecasting rounds, the miner leaderboard, per-round miner forecasts, daily judging
history and the events miners called — plus virtual paper forecasting so anyone can
test their own forecasting skill against the miners.

Built by **ardi ketong** for the **2026 Bittensor Global Hackathon, Track 3 — Build with
Subnets**. Solo entry.

## Live demo

Preview deployment URL — see `BUILD-SUMMARY.md` (added after the first deploy).

## What it shows

- **Rounds** — every SN6 round, newest first, with status, deadline, question count and
  forecast/miner counts. Open a round to see its questions and make a paper pick.
- **Leaderboard** — the live validator board: rank, UID, hotkey, score, weight, forecasts,
  events called and accuracy (right / (right + wrong) over judged statements). Your paper
  record is shown next to the miners.
- **Forecasts** — miner forecasts for a round: predicted relationship, top confidence,
  rationale, sources and the judging outcome. The open round honestly shows
  "No forecasts yet for this round" until miners submit.
- **Judging** — daily right/wrong history from the validator, as a chart and a table.
- **Events** — real-world events miners called, with the statement each miner made.
- **My Paper Picks** — your virtual picks, virtual balance (starts at 1,000 virtual TAO)
  and paper accuracy. Picks are scored from the judged miner statements for the same
  question once the round is judged.

## Data source

All data comes from the **Numinous SN6 DKG API** at `https://api.numinouslabs.io` —
keyless, no auth, plain GET requests. The browser calls it directly; there is no server
proxy and no API key. This project uses **no CoinGecko data at all**.

Endpoints used:

- `GET /api/health` — API status
- `GET /api/v3/dkg/board` — ranked miners
- `GET /api/v3/dkg/rounds` and `GET /api/v3/dkg/rounds/{id}` — rounds and questions
- `GET /api/v3/dkg/rounds/{id}/forecasts` — miner forecasts for a round
- `GET /api/v3/dkg/judging` — daily right/wrong history
- `GET /api/v3/dkg/calls` — events and the miners who called them

Responses are cached in memory for 60 seconds and time out after 10 seconds. A failed
request never returns fake data — the page shows an honest "SN6 data unavailable right
now" state instead.

**Honesty rules:** every number on screen is traceable to the live API. Empty rounds
show an honest empty state. Paper forecasts are virtual, stored only in your browser
(`localStorage`), and scored only from judged miner statements for the same question:
if any miner statement for that question was judged right, an edge formed; if every
judged statement was wrong, no edge formed; otherwise the pick stays awaiting judging.

## Run it locally

```bash
npm install
npm run dev
```

Build for production:

```bash
npm run build
```

Optional: set `VITE_DKG_API_BASE` to point at a different SN6 API host. The default is
`https://api.numinouslabs.io`.

## Stack

Vite + React 19 + TypeScript + Tailwind CSS v4. No backend, no database, no accounts.
