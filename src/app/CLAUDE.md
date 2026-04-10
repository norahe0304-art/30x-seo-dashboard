# src/app/
> L2 | 父级: /Users/nora/Desktop/JP SEO+Website analytics/30x-seo-dashboard/CLAUDE.md

App-router surface. Each top-level directory is a route segment; each
`api/<name>/route.ts` is a JSON endpoint. Server components read
`@/lib/agent-data` directly — client components only exist when they
need local state.

## Pages

page.tsx:          Redirects `/` → `/ops`
layout.tsx:        Root layout — Nav + max-w-7xl container
ops/page.tsx:      DECIDE surface. Server-rendered 5-state HITL rollup
                   (pending/approved/applied/rejected/failed) over the
                   real sandbox proposal queue. Delegates the pending
                   cards to `ops/ops-actions.tsx`.
ops/ops-actions.tsx: Client island — OpsQueue renders pending proposals
                   with Approve/Reject buttons that POST /api/decide
                   and call router.refresh() on success. No local-only
                   state — the sandbox file is the source of truth.
findings/page.tsx: Server-rendered list of every finding from the latest
                   tick, sorted by severity × confidence. The SENSE window
proposals/page.tsx: Server-rendered list of every sandbox proposal with
                   diff preview, rationale, NSM impact, and verdict
                   (applied PR link / veto reason / staged). The PROPOSE
                   + VERIFY + APPLY window
daily/page.tsx:    Legacy daily metrics view (mock-backed for now)
visibility/page.tsx: Legacy rank/visibility view (mock-backed for now)
logs/page.tsx:     Tick ledger entries rendered as log rows

## API routes (JSON over GET)

api/status/route.ts:    `{ connected, memoryStats, domain }`
api/actions/route.ts:   legacy pending action list (derived from findings)
api/logs/route.ts:      derived from tick ledger
api/findings/route.ts:  raw Phase 2/3 findings list
api/proposals/route.ts: proposals + vetoes + applied join
api/ticks/route.ts:     current tick summary + full history
api/decide/route.ts:    POST { finding_id, tick, decision } — flips the
                        sandbox proposal file to approved|rejected.
                        The HITL hand-off to the apply cron.

## Laws
- Pages are server components unless they need state → split a client island
- No page reads the filesystem directly; go through `@/lib/agent-data`
- `export const dynamic = "force-dynamic"` on every page that reads agent
  data — we never want a stale cached snapshot

[PROTOCOL]: 变更时更新此头部，然后检查 CLAUDE.md
