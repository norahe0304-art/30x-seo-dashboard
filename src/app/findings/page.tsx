/**
 * [INPUT]:  @/lib/agent-data loadFindings + loadTickSummary
 * [OUTPUT]: Server-rendered /findings page — lists every finding from
 *           the latest tick with severity, status, signal, and whether
 *           it has a proposed diff.
 * [POS]:    Primary read-only surface onto the agent's SENSE phase.
 *           Sibling of /proposals (propose phase) and /ops (decide).
 * [PROTOCOL]: 变更时更新此头部，然后检查 CLAUDE.md
 */

import { Card, SectionHeader } from "@/components/card";
import {
  loadFindings,
  loadTickSummary,
  type DashboardFinding,
  type FindingStatus,
} from "@/lib/agent-data";

export const dynamic = "force-dynamic";

const statusTag: Record<FindingStatus, string> = {
  new: "tag-blue",
  persisting: "tag-yellow",
  regressed: "tag-red",
  resolved: "tag-green",
};

function sevTag(sev: number): string {
  if (sev >= 0.8) return "tag-red";
  if (sev >= 0.4) return "tag-yellow";
  return "tag-gray";
}

function FindingRow({ f }: { f: DashboardFinding }) {
  const loc = f.locator.length > 80 ? f.locator.slice(0, 77) + "..." : f.locator;
  return (
    <div className="border border-border rounded-2xl p-5 hover:bg-card-hover transition-colors">
      <div className="flex items-start justify-between gap-4">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-2 flex-wrap">
            <span className="text-xs text-muted uppercase tracking-widest font-mono">
              {f.signal}
            </span>
            <span className={`tag ${statusTag[f.status]}`}>{f.status}</span>
            <span className={`tag ${sevTag(f.severity)}`}>
              sev {f.severity.toFixed(2)}
            </span>
            <span className="tag tag-gray">conf {f.confidence.toFixed(2)}</span>
            {f.proposed_diff && <span className="tag tag-green">diff ready</span>}
          </div>
          <div className="text-sm text-white font-mono break-all">{loc}</div>
          {f.evidence[0] && (
            <p className="text-sm text-muted mt-2 line-clamp-2">
              {f.evidence[0].summary}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}

export default async function FindingsPage() {
  const [findings, tick] = await Promise.all([loadFindings(), loadTickSummary()]);

  const byStatus = {
    new: findings.filter((f) => f.status === "new").length,
    persisting: findings.filter((f) => f.status === "persisting").length,
    regressed: findings.filter((f) => f.status === "regressed").length,
    resolved: findings.filter((f) => f.status === "resolved").length,
  };
  const withDiff = findings.filter((f) => f.proposed_diff !== null).length;

  const sorted = [...findings].sort(
    (a, b) => b.severity * b.confidence - a.severity * a.confidence,
  );

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <SectionHeader
          title="Findings"
          subtitle={
            tick
              ? `Latest tick · ${new Date(tick.now).toLocaleString()} · ${tick.fired_signals.length} signals fired`
              : "No tick data yet"
          }
        />
      </div>

      <div className="grid grid-cols-5 gap-4">
        <div className="bg-card border border-border rounded-2xl p-4 text-center">
          <div className="text-2xl font-semibold text-white">{findings.length}</div>
          <div className="text-xs text-muted uppercase tracking-wider mt-1">Total</div>
        </div>
        <div className="bg-card border border-border rounded-2xl p-4 text-center">
          <div className="text-2xl font-semibold text-accent-blue">{byStatus.new}</div>
          <div className="text-xs text-muted uppercase tracking-wider mt-1">New</div>
        </div>
        <div className="bg-card border border-border rounded-2xl p-4 text-center">
          <div className="text-2xl font-semibold text-accent-yellow">{byStatus.persisting}</div>
          <div className="text-xs text-muted uppercase tracking-wider mt-1">Persisting</div>
        </div>
        <div className="bg-card border border-border rounded-2xl p-4 text-center">
          <div className="text-2xl font-semibold text-accent-red">{byStatus.regressed}</div>
          <div className="text-xs text-muted uppercase tracking-wider mt-1">Regressed</div>
        </div>
        <div className="bg-card border border-border rounded-2xl p-4 text-center">
          <div className="text-2xl font-semibold text-accent-green">{withDiff}</div>
          <div className="text-xs text-muted uppercase tracking-wider mt-1">With Diff</div>
        </div>
      </div>

      {sorted.length > 0 ? (
        <Card>
          <h3 className="text-white font-semibold mb-4">
            Ranked by severity × confidence
          </h3>
          <div className="space-y-3">
            {sorted.map((f) => (
              <FindingRow key={f.id} f={f} />
            ))}
          </div>
        </Card>
      ) : (
        <Card>
          <p className="text-muted text-sm">
            No findings yet. This dashboard only reads what the seo-ops agent
            writes to <code className="text-accent-blue">$AGENT_DATA_DIR</code> —
            trigger a tick from the agent itself to populate this page.
          </p>
        </Card>
      )}
    </div>
  );
}
