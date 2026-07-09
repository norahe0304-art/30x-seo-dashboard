/**
 * [INPUT]:  @/lib/agent-data loadProposals + loadTickSummary
 * [OUTPUT]: Server-rendered /proposals page — every sandbox proposal
 *           with its diff preview, rationale, NSM impact, verifier
 *           verdict (veto vs applied PR), and evidence.
 * [POS]:    The "propose + verify + apply" window into the agent.
 *           Sibling of /findings (sense) and /ops (decide).
 * [PROTOCOL]: 变更时更新此头部，然后检查 CLAUDE.md
 */

import { Card, SectionHeader } from "@/components/card";
import {
  loadProposals,
  loadTickSummary,
  type DashboardProposal,
  type DashboardVeto,
  type DashboardApplied,
} from "@/lib/agent-data";

export const dynamic = "force-dynamic";

type Verdict =
  | { kind: "applied"; entry: DashboardApplied }
  | { kind: "vetoed"; entry: DashboardVeto }
  | { kind: "pending" };

function verdictFor(
  finding_id: string,
  vetoes: DashboardVeto[],
  applied: DashboardApplied[],
): Verdict {
  const app = applied.find((a) => a.finding_id === finding_id);
  if (app) return { kind: "applied", entry: app };
  const v = vetoes.find((x) => x.finding_id === finding_id);
  if (v) return { kind: "vetoed", entry: v };
  return { kind: "pending" };
}

function ghPrUrl(note: string): string | null {
  // Receipts from githubPrExecutor serialise as JSON; sandbox receipts
  // don't contain one. Pluck the PR URL if present.
  try {
    const parsed = JSON.parse(note) as { pr_url?: string; url?: string };
    return parsed.pr_url || parsed.url || null;
  } catch {
    const match = note.match(/https?:\/\/github\.com\/[^\s"]+\/pull\/\d+/);
    return match ? match[0] : null;
  }
}

function ProposalCard({
  p,
  verdict,
}: {
  p: DashboardProposal;
  verdict: Verdict;
}) {
  const nsm = p.diff.payload.nsm_impact;
  const rationale = p.diff.payload.rationale as string | undefined;

  return (
    <div className="border border-border rounded-2xl p-5 space-y-3">
      <div className="flex items-start justify-between gap-4">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-2 flex-wrap">
            <span className="text-xs text-muted uppercase tracking-widest font-mono">
              {p.signal}
            </span>
            <span className="tag tag-gray font-mono">{p.diff.payload.op}</span>
            {verdict.kind === "applied" && verdict.entry.ok && (
              <span className="tag tag-green">applied</span>
            )}
            {verdict.kind === "applied" && !verdict.entry.ok && (
              <span className="tag tag-red">apply-failed</span>
            )}
            {verdict.kind === "vetoed" && <span className="tag tag-red">vetoed</span>}
            {verdict.kind === "pending" && (
              <span className="tag tag-yellow">staged</span>
            )}
          </div>
          <div className="text-sm text-white font-mono break-all">{p.locator}</div>
        </div>
      </div>

      {rationale && (
        <p className="text-sm text-muted italic border-l-2 border-border pl-3">
          &ldquo;{rationale}&rdquo;
        </p>
      )}

      <pre className="text-xs bg-bg border border-border rounded-xl p-3 overflow-x-auto text-accent-blue whitespace-pre-wrap">
        {p.diff.preview}
      </pre>

      <div className="flex flex-wrap gap-2 text-xs">
        {nsm && (
          <>
            <span className="tag tag-blue">
              +{nsm.qualified_clicks_delta} clicks
            </span>
            <span className="tag tag-gray">
              {nsm.rank_positions_delta >= 0 ? "+" : ""}
              {nsm.rank_positions_delta} positions
            </span>
            <span className="tag tag-gray">window {nsm.window}</span>
            <span className="tag tag-gray">
              conf {nsm.confidence.toFixed(2)}
            </span>
          </>
        )}
        <span className="tag tag-gray">
          sev {p.severity.toFixed(2)} · conf {p.confidence.toFixed(2)}
        </span>
      </div>

      {verdict.kind === "vetoed" && (
        <div className="text-xs text-accent-red border-l-2 border-accent-red pl-3">
          <span className="font-semibold">
            {verdict.entry.verifier} vetoed:
          </span>{" "}
          {verdict.entry.reason}
        </div>
      )}

      {verdict.kind === "applied" && (() => {
        const pr = ghPrUrl(verdict.entry.note);
        return (
          <div className="text-xs text-accent-green border-l-2 border-accent-green pl-3">
            <span className="font-semibold">
              {verdict.entry.executor}:
            </span>{" "}
            {pr ? (
              <a
                href={pr}
                target="_blank"
                rel="noreferrer"
                className="underline hover:text-white"
              >
                {pr}
              </a>
            ) : (
              <span className="font-mono">{verdict.entry.note.slice(0, 160)}</span>
            )}
          </div>
        );
      })()}

      {p.evidence.length > 0 && (
        <div className="text-xs text-muted border-t border-border pt-2">
          Evidence:{" "}
          {p.evidence.map((e, i) => (
            <span key={i} className="mr-3">
              [{e.kind}] {e.summary.slice(0, 80)}
            </span>
          ))}
        </div>
      )}

      <div className="text-[10px] text-muted font-mono">
        tick {p.tick} · {new Date(p.generated_at).toLocaleString()}
      </div>
    </div>
  );
}

export default async function ProposalsPage() {
  const [proposals, tick] = await Promise.all([loadProposals(), loadTickSummary()]);

  const vetoes = tick?.vetoes ?? [];
  const applied = tick?.applied ?? [];

  const counts = {
    total: proposals.length,
    applied: applied.filter((a) => a.ok).length,
    vetoed: vetoes.length,
    staged: proposals.filter((p) => {
      const v = verdictFor(p.finding_id, vetoes, applied);
      return v.kind === "pending";
    }).length,
  };

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <SectionHeader
          title="Proposals"
          subtitle={
            tick
              ? `Sandbox diffs across all ticks · latest ${new Date(tick.now).toLocaleString()}`
              : "No tick data yet"
          }
        />
      </div>

      <div className="grid grid-cols-4 gap-4">
        <div className="bg-card border border-border rounded-2xl p-4 text-center">
          <div className="text-2xl font-semibold text-white">{counts.total}</div>
          <div className="text-xs text-muted uppercase tracking-wider mt-1">
            Total
          </div>
        </div>
        <div className="bg-card border border-border rounded-2xl p-4 text-center">
          <div className="text-2xl font-semibold text-accent-green">
            {counts.applied}
          </div>
          <div className="text-xs text-muted uppercase tracking-wider mt-1">
            Applied
          </div>
        </div>
        <div className="bg-card border border-border rounded-2xl p-4 text-center">
          <div className="text-2xl font-semibold text-accent-red">
            {counts.vetoed}
          </div>
          <div className="text-xs text-muted uppercase tracking-wider mt-1">
            Vetoed
          </div>
        </div>
        <div className="bg-card border border-border rounded-2xl p-4 text-center">
          <div className="text-2xl font-semibold text-accent-yellow">
            {counts.staged}
          </div>
          <div className="text-xs text-muted uppercase tracking-wider mt-1">
            Staged
          </div>
        </div>
      </div>

      {proposals.length > 0 ? (
        <Card>
          <h3 className="text-white font-semibold mb-4">
            All proposals ({proposals.length})
          </h3>
          <div className="space-y-4">
            {proposals.map((p) => (
              <ProposalCard
                key={`${p.tick}-${p.finding_id}`}
                p={p}
                verdict={verdictFor(p.finding_id, vetoes, applied)}
              />
            ))}
          </div>
        </Card>
      ) : (
        <Card>
          <p className="text-muted text-sm">
            No proposals yet. This dashboard only reads what the seo-ops
            agent writes to <code className="text-accent-blue">$AGENT_DATA_DIR</code> —
            trigger a tick from the agent itself to populate this page.
          </p>
        </Card>
      )}
    </div>
  );
}
