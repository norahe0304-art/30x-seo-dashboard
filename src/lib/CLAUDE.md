# src/lib/
> L2 | 父级: /Users/nora/Desktop/JP SEO+Website analytics/30x-seo-dashboard/CLAUDE.md

Single source of truth for every byte the dashboard displays. Everything
upstream of these files is "the seo-ops agent"; everything downstream is
"Next.js pages + API routes".

## Members

agent-data.ts: Server-only bridge to `$AGENT_DATA_DIR/` (the seo-ops tenant
  directory). Exports Phase 2/3 loaders (`loadTickSummary`, `loadFindings`,
  `loadProposals`, `loadTickHistory`, `loadLatestRun`) and legacy adapters
  (`loadActions`, `loadLogs`, `loadMemoryStats`, `isAgentConnected`) built
  on top of them so older pages still render. Also defines the dashboard
  type surface: `DashboardFinding`, `DashboardProposal`, `DashboardVeto`,
  `DashboardApplied`, `DashboardTickSummary`, `DashboardTickHistoryEntry`.

mock-data.ts: Pure fixtures — AgentAction/LogEntry/etc types + sample data
  for demo mode. Types here are imported by pages; mock data is only used
  as a fallback when `isAgentConnected()` returns false.

## Laws
- agent-data.ts NEVER imports mock-data beyond its types
- All disk IO lives here. Pages and API routes must not read files directly
- New agent-side data → extend loaders here first, then pages
- Legacy adapters stay until all consumers migrate to Phase 2/3 types

[PROTOCOL]: 变更时更新此头部，然后检查 CLAUDE.md
