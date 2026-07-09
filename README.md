# 30x SEO Dashboard

A read-only Next.js dashboard over the output of a separate, private
`seo-ops` TypeScript agent. The dashboard never runs the agent and never
writes anything back to it; it just reads the JSON and NDJSON files the
agent already writes to its tenant data directory and renders them.

## What it shows

| Page | Source | Notes |
|------|--------|-------|
| `/ops` | live agent data | HITL queue: pending, approved, applied, rejected, failed proposals |
| `/findings` | live agent data | every finding from the latest tick, ranked by severity x confidence |
| `/proposals` | live agent data | proposed diffs, rationale, expected impact, verdicts |
| `/daily` | demo data | daily traffic pulse, marked with a Demo data badge |
| `/visibility` | demo data | 30 day rank and visibility trend, marked with a Demo data badge |
| `/logs` | demo data | agent run history, marked with a Demo data badge |

The three demo pages ship with realistic sample numbers so the dashboard
looks complete on a fresh checkout, but they do not read from the agent.
Wiring them to real data is on the roadmap; until then the badge next to
each title is the honest signal.

## Prerequisites

You need a running `seo-ops` agent (a separate, private project) that
writes to a tenant data directory on disk. This dashboard does not include
or run that agent, it only reads its output.

## Setup

```bash
npm install
cp .env.example .env.local
# edit .env.local: point AGENT_DATA_DIR at your seo-ops tenant directory
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). Without a real
`AGENT_DATA_DIR`, `/ops`, `/findings`, and `/proposals` render an honest
empty state rather than fake data.

```bash
npm run build   # production build
npm start        # serve the production build
```

## Configuration

See `.env.example` for the one variable this app reads:
`AGENT_DATA_DIR`, the absolute path to the agent's tenant directory. The
expected file layout under that directory is documented inline in
`.env.example` and in `src/lib/agent-data.ts`.

## Architecture

```
src/app/        App router pages and API routes (see src/app/CLAUDE.md)
src/lib/        agent-data.ts (reads $AGENT_DATA_DIR) + mock-data.ts (demo fixtures)
src/components/ Nav + Card primitives shared by every page
```

Server components read `src/lib/agent-data.ts` directly on every request,
there is no polling, no build-time snapshot, and no database. Refresh the
page after the agent runs a tick and you see the new state.
