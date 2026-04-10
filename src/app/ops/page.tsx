/**
 * [INPUT]:  @/lib/agent-data loadTickSummary + loadActions
 * [OUTPUT]: Server-rendered /ops page — headline tick summary
 *           (fired signals, counts, vetoes, applied) on top of the
 *           existing approval UI, which is delegated to a client
 *           sub-component so it can still host local state.
 * [POS]:    The DECIDE surface in the Sense→Propose→Decide flow.
 *           Now reflects real TS-agent state, not static mocks.
 * [PROTOCOL]: 变更时更新此头部，然后检查 CLAUDE.md
 */

import { Card, SectionHeader } from "@/components/card";
import { Clock, AlertTriangle, CheckCircle2, XCircle } from "lucide-react";
import { loadTickSummary, loadActions } from "@/lib/agent-data";
import { OpsActions } from "./ops-actions";

export const dynamic = "force-dynamic";

export default async function OpsPage() {
  const [tick, actions] = await Promise.all([loadTickSummary(), loadActions()]);

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <SectionHeader
          title="Agent Ops"
          subtitle="Review and approve Agent recommendations"
        />
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 px-4 py-2 rounded-full bg-card border border-border">
            <Clock className="w-4 h-4 text-muted" />
            <span className="text-sm text-muted">
              Last tick:{" "}
              {tick ? new Date(tick.now).toLocaleString() : "never"}
            </span>
          </div>
        </div>
      </div>

      {/* Phase 2/3 tick rollup */}
      {tick && (
        <div className="grid grid-cols-6 gap-4">
          <div className="bg-card border border-border rounded-2xl p-4 text-center">
            <div className="text-2xl font-semibold text-white">
              {tick.counts.total}
            </div>
            <div className="text-xs text-muted uppercase tracking-wider mt-1">
              Findings
            </div>
          </div>
          <div className="bg-card border border-border rounded-2xl p-4 text-center">
            <div className="text-2xl font-semibold text-accent-blue">
              {tick.counts.new}
            </div>
            <div className="text-xs text-muted uppercase tracking-wider mt-1">
              New
            </div>
          </div>
          <div className="bg-card border border-border rounded-2xl p-4 text-center">
            <div className="text-2xl font-semibold text-accent-yellow">
              {tick.counts.proposed}
            </div>
            <div className="text-xs text-muted uppercase tracking-wider mt-1">
              Proposed
            </div>
          </div>
          <div className="bg-card border border-border rounded-2xl p-4 text-center">
            <div className="text-2xl font-semibold text-accent-red">
              {tick.counts.vetoes}
            </div>
            <div className="text-xs text-muted uppercase tracking-wider mt-1">
              Vetoed
            </div>
          </div>
          <div className="bg-card border border-border rounded-2xl p-4 text-center">
            <div className="text-2xl font-semibold text-accent-green">
              {tick.counts.applied}
            </div>
            <div className="text-xs text-muted uppercase tracking-wider mt-1">
              Applied
            </div>
          </div>
          <div className="bg-card border border-border rounded-2xl p-4 text-center">
            <div className="text-2xl font-semibold text-muted">
              {tick.fired_signals.length}
            </div>
            <div className="text-xs text-muted uppercase tracking-wider mt-1">
              Signals
            </div>
          </div>
        </div>
      )}

      {/* Verifier verdicts */}
      {tick && (tick.vetoes.length > 0 || tick.applied.length > 0) && (
        <Card>
          <div className="flex items-center gap-2 mb-4">
            <AlertTriangle className="w-4 h-4 text-accent-yellow" />
            <h3 className="text-white font-semibold">Latest verdicts</h3>
          </div>
          <div className="space-y-3">
            {tick.applied.map((a) => (
              <div
                key={`a-${a.finding_id}`}
                className="flex items-start gap-3 text-sm border border-border rounded-xl p-3"
              >
                <CheckCircle2
                  className={`w-4 h-4 mt-0.5 ${
                    a.ok ? "text-accent-green" : "text-accent-red"
                  }`}
                />
                <div className="flex-1 min-w-0">
                  <div className="text-white font-mono text-xs">
                    {a.finding_id} · {a.executor}
                  </div>
                  <div className="text-muted text-xs break-all">{a.note}</div>
                </div>
              </div>
            ))}
            {tick.vetoes.map((v) => (
              <div
                key={`v-${v.finding_id}-${v.verifier}`}
                className="flex items-start gap-3 text-sm border border-border rounded-xl p-3"
              >
                <XCircle className="w-4 h-4 mt-0.5 text-accent-red" />
                <div className="flex-1 min-w-0">
                  <div className="text-white font-mono text-xs">
                    {v.finding_id} · {v.verifier}
                  </div>
                  <div className="text-muted text-xs">{v.reason}</div>
                </div>
              </div>
            ))}
          </div>
        </Card>
      )}

      {/* Approval UI — delegated to client component */}
      <OpsActions initialActions={actions} />
    </div>
  );
}
