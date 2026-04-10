/**
 * [INPUT]: @/lib/agent-data loadTickSummary + loadProposals
 * [OUTPUT]: Server-rendered /ops page — the human decision surface of
 *          the HITL loop. Shows the real pending proposal queue from
 *          sandbox/proposals, each with a working Approve/Reject
 *          button wired through /api/decide.
 * [POS]: The DECIDE surface in Sense → Propose → Verify → **Decide** →
 *        Apply. Unlike the earlier draft this page no longer invents
 *        actions from findings.json — a proposal only appears here
 *        once it has survived the verifier chain.
 * [PROTOCOL]: 变更时更新此头部，然后检查 CLAUDE.md
 */

import { Card, SectionHeader } from "@/components/card";
import {
  Clock,
  AlertTriangle,
  CheckCircle2,
  XCircle,
  Send,
} from "lucide-react";
import { loadTickSummary, loadProposals } from "@/lib/agent-data";
import { OpsQueue } from "./ops-actions";

export const dynamic = "force-dynamic";

export default async function OpsPage() {
  const [tick, proposals] = await Promise.all([
    loadTickSummary(),
    loadProposals(),
  ]);

  const pending = proposals.filter((p) => p.status === "pending");
  const approved = proposals.filter((p) => p.status === "approved");
  const applied = proposals.filter((p) => p.status === "applied");
  const rejected = proposals.filter((p) => p.status === "rejected");
  const failed = proposals.filter((p) => p.status === "failed");

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <SectionHeader
          title="Agent Ops"
          subtitle="Human-in-the-loop queue · verifier chain has already approved these diffs"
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

      {/* Queue rollup */}
      <div className="grid grid-cols-5 gap-4">
        <div className="bg-card border border-border rounded-2xl p-4 text-center">
          <div className="text-2xl font-semibold text-accent-yellow">
            {pending.length}
          </div>
          <div className="text-xs text-muted uppercase tracking-wider mt-1">
            Pending
          </div>
        </div>
        <div className="bg-card border border-border rounded-2xl p-4 text-center">
          <div className="text-2xl font-semibold text-accent-blue">
            {approved.length}
          </div>
          <div className="text-xs text-muted uppercase tracking-wider mt-1">
            Approved
          </div>
        </div>
        <div className="bg-card border border-border rounded-2xl p-4 text-center">
          <div className="text-2xl font-semibold text-accent-green">
            {applied.length}
          </div>
          <div className="text-xs text-muted uppercase tracking-wider mt-1">
            Applied
          </div>
        </div>
        <div className="bg-card border border-border rounded-2xl p-4 text-center">
          <div className="text-2xl font-semibold text-muted">
            {rejected.length}
          </div>
          <div className="text-xs text-muted uppercase tracking-wider mt-1">
            Rejected
          </div>
        </div>
        <div className="bg-card border border-border rounded-2xl p-4 text-center">
          <div className="text-2xl font-semibold text-accent-red">
            {failed.length}
          </div>
          <div className="text-xs text-muted uppercase tracking-wider mt-1">
            Failed
          </div>
        </div>
      </div>

      {/* Info strip — explains how the HITL loop works */}
      {proposals.length === 0 && (
        <Card>
          <p className="text-muted text-sm">
            No proposals in the queue yet. Run{" "}
            <code className="text-accent-blue">
              tsx scripts/seo-tick.ts jetpartners.aero --phase2 --apply
            </code>{" "}
            to populate. The daily cron will do this automatically once it
            is armed.
          </p>
        </Card>
      )}

      {/* Approved-waiting-for-apply strip */}
      {approved.length > 0 && (
        <Card>
          <div className="flex items-center gap-2 mb-3">
            <Send className="w-4 h-4 text-accent-blue" />
            <h3 className="text-white font-semibold">
              Approved · waiting for apply cron ({approved.length})
            </h3>
          </div>
          <p className="text-xs text-muted mb-3">
            The apply cron picks these up every 10 minutes. Run{" "}
            <code className="text-accent-blue">
              tsx scripts/apply-approved.ts jetpartners.aero
            </code>{" "}
            to ship immediately.
          </p>
          <div className="space-y-2">
            {approved.map((p) => (
              <div
                key={`${p.tick}-${p.finding_id}`}
                className="flex items-center gap-2 text-xs font-mono border border-border rounded-xl p-2"
              >
                <Send className="w-3 h-3 text-accent-blue" />
                <span className="text-white">{p.signal}</span>
                <span className="text-muted">·</span>
                <span className="text-muted truncate">{p.locator}</span>
              </div>
            ))}
          </div>
        </Card>
      )}

      {/* Applied strip — real PR links */}
      {applied.length > 0 && (
        <Card>
          <div className="flex items-center gap-2 mb-3">
            <CheckCircle2 className="w-4 h-4 text-accent-green" />
            <h3 className="text-white font-semibold">
              Applied ({applied.length})
            </h3>
          </div>
          <div className="space-y-2">
            {applied.map((p) => (
              <div
                key={`${p.tick}-${p.finding_id}`}
                className="flex items-center gap-2 text-xs font-mono border border-border rounded-xl p-2"
              >
                <CheckCircle2 className="w-3 h-3 text-accent-green" />
                <span className="text-white">{p.signal}</span>
                <span className="text-muted">·</span>
                <span className="text-muted truncate flex-1">{p.locator}</span>
                {p.pr_url && (
                  <a
                    href={p.pr_url}
                    target="_blank"
                    rel="noreferrer"
                    className="text-accent-blue underline hover:text-white"
                  >
                    PR
                  </a>
                )}
              </div>
            ))}
          </div>
        </Card>
      )}

      {/* Failed strip */}
      {failed.length > 0 && (
        <Card>
          <div className="flex items-center gap-2 mb-3">
            <XCircle className="w-4 h-4 text-accent-red" />
            <h3 className="text-white font-semibold">
              Failed ({failed.length})
            </h3>
          </div>
          <div className="space-y-2">
            {failed.map((p) => (
              <div
                key={`${p.tick}-${p.finding_id}`}
                className="text-xs font-mono border border-border rounded-xl p-2"
              >
                <div className="flex items-center gap-2">
                  <XCircle className="w-3 h-3 text-accent-red" />
                  <span className="text-white">{p.signal}</span>
                  <span className="text-muted">·</span>
                  <span className="text-muted truncate">{p.locator}</span>
                </div>
                {p.error && (
                  <div className="text-accent-red mt-1 pl-5">{p.error}</div>
                )}
              </div>
            ))}
          </div>
        </Card>
      )}

      {/* Pending queue — the actual Approve/Reject UI */}
      {pending.length > 0 && (
        <Card>
          <div className="flex items-center gap-2 mb-4">
            <AlertTriangle className="w-4 h-4 text-accent-yellow" />
            <h3 className="text-white font-semibold">
              Awaiting Your Decision ({pending.length})
            </h3>
          </div>
          <OpsQueue proposals={pending} />
        </Card>
      )}
    </div>
  );
}
