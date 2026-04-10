# 30x-seo-dashboard — Read-only window onto the seo-ops TS agent
Next.js 16.2.2 + React 19.2.4 + Tailwind + lucide-react

<directory>
src/app/      — App-router pages + API routes (6 pages, 5 API routes)
src/lib/      — agent-data.ts (agent bridge) + mock-data.ts (fallback fixtures)
src/components/ — Nav + Card primitives shared by every page
public/       — Static assets; `public/data/` is the mirror drop from seo-ops
</directory>

<config>
AGENTS.md     — Upstream reminder: this is NOT the Next.js in your training data
.env.local    — AGENT_DATA_DIR points at the tenant dir read by agent-data.ts
tailwind.config.ts, tsconfig.json — stock
</config>

## Pipeline alignment (Phase 2/3)

Reads `$AGENT_DATA_DIR/` directly on every request:
- `reports/current/tick.json`     → tick summary + vetoes + applied
- `reports/current/findings.json` → full finding list with proposed_diff
- `sandbox/proposals/{tick}/*`    → compiled diffs staged for review
- `ledger/ledger.ndjson`          → tick history
- `output/latest_run.json`        → legacy rollup
- `memory/executions/`, `pending_actions.json` → legacy shim fallback

No polling, no mirror copy, no build step. Change agent state → refresh page.

法则: 只读·单一数据源·服务端渲染·客户端仅做 UI 状态
[PROTOCOL]: 变更时更新此头部，然后检查 CLAUDE.md
