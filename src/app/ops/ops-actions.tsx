/**
 * [INPUT]:  @/lib/agent-data DashboardProposal type, next/navigation
 *           useRouter, lucide-react icons
 * [OUTPUT]: Client island — OpsQueue renders the pending HITL proposals
 *           with working Approve/Reject buttons that POST to
 *           /api/decide and refresh the server component on success.
 * [POS]:    The only client code on the /ops DECIDE surface. Everything
 *           else on ops/page.tsx is server-rendered. Each card here is
 *           a real button tied to the sandbox file state machine —
 *           no local-only state, no fake approvals.
 * [PROTOCOL]: 变更时更新此头部，然后检查 CLAUDE.md
 */

"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import {
  Check,
  X,
  ChevronDown,
  ChevronUp,
  Loader2,
  AlertCircle,
} from "lucide-react";
import type { DashboardProposal } from "@/lib/agent-data";

/* ============================================================ */
/*  Helpers                                                      */
/* ============================================================ */

function severityTag(sev: number): { label: string; cls: string } {
  if (sev >= 0.8) return { label: "high", cls: "tag-red" };
  if (sev >= 0.4) return { label: "medium", cls: "tag-yellow" };
  return { label: "low", cls: "tag-gray" };
}

function rationaleOf(p: DashboardProposal): string {
  const r = p.diff?.payload?.rationale;
  return typeof r === "string" && r.length > 0 ? r : "";
}

function nsmImpactOf(p: DashboardProposal) {
  const n = p.diff?.payload?.nsm_impact;
  if (!n || typeof n !== "object") return null;
  return n as {
    qualified_clicks_delta: number;
    rank_positions_delta: number;
    window: string;
    confidence: number;
  };
}

/* ============================================================ */
/*  Single card                                                  */
/* ============================================================ */

function ProposalCard({ p }: { p: DashboardProposal }) {
  const router = useRouter();
  const [expanded, setExpanded] = useState(false);
  const [isPending, startTransition] = useTransition();
  const [submitting, setSubmitting] = useState<"approved" | "rejected" | null>(
    null,
  );
  const [error, setError] = useState<string | null>(null);

  async function decide(decision: "approved" | "rejected") {
    setError(null);
    setSubmitting(decision);
    try {
      const res = await fetch("/api/decide", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          finding_id: p.finding_id,
          tick: p.tick,
          decision,
        }),
      });
      const body = (await res.json()) as { ok: boolean; error?: string };
      if (!res.ok || !body.ok) {
        setError(body.error ?? `http ${res.status}`);
        setSubmitting(null);
        return;
      }
      // Re-fetch the server component so the card moves to the right strip.
      startTransition(() => {
        router.refresh();
      });
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
      setSubmitting(null);
    }
  }

  const sev = severityTag(p.severity);
  const rationale = rationaleOf(p);
  const nsm = nsmImpactOf(p);
  const op = (p.diff?.payload?.op as string) ?? "unknown-op";
  const preview = p.diff?.preview ?? "";
  const busy = submitting !== null || isPending;

  return (
    <div className="border border-border rounded-2xl p-5 hover:bg-card-hover transition-colors">
      <div className="flex items-start justify-between gap-4">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-2 flex-wrap">
            <span className="text-xs text-muted uppercase tracking-widest font-mono">
              {p.signal}
            </span>
            <span className={`tag ${sev.cls}`}>{sev.label}</span>
            <span className="tag tag-gray font-mono">{op}</span>
            <span className="text-xs text-muted">
              conf {(p.confidence * 100).toFixed(0)}%
            </span>
          </div>
          <h3 className="text-white font-semibold text-base font-mono break-all">
            {p.locator}
          </h3>
          {rationale && (
            <p className="text-sm text-muted mt-1 line-clamp-2">{rationale}</p>
          )}
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            onClick={() => decide("approved")}
            disabled={busy}
            className="flex items-center gap-1.5 px-4 py-2 rounded-full bg-accent-green/15 text-accent-green text-sm hover:bg-accent-green/25 transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
          >
            {submitting === "approved" ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Check className="w-4 h-4" />
            )}
            Approve
          </button>
          <button
            onClick={() => decide("rejected")}
            disabled={busy}
            className="flex items-center gap-1.5 px-4 py-2 rounded-full bg-accent-red/15 text-accent-red text-sm hover:bg-accent-red/25 transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
          >
            {submitting === "rejected" ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <X className="w-4 h-4" />
            )}
            Reject
          </button>
        </div>
      </div>

      {error && (
        <div className="flex items-center gap-2 mt-3 text-xs text-accent-red">
          <AlertCircle className="w-3 h-3" />
          <span>{error}</span>
        </div>
      )}

      <button
        onClick={() => setExpanded(!expanded)}
        className="flex items-center gap-1 text-xs text-muted mt-3 hover:text-accent-blue transition-colors"
      >
        {expanded ? (
          <ChevronUp className="w-3 h-3" />
        ) : (
          <ChevronDown className="w-3 h-3" />
        )}
        {expanded ? "Less" : "Details"}
      </button>

      {expanded && (
        <div className="mt-3 pt-3 border-t border-border space-y-3">
          {preview && (
            <div>
              <div className="text-xs text-muted mb-1">Diff preview</div>
              <pre className="text-xs font-mono text-white bg-black/30 rounded-xl p-3 overflow-x-auto whitespace-pre-wrap break-all">
                {preview}
              </pre>
            </div>
          )}
          {p.expected_lift && (
            <div className="text-xs text-muted">
              Expected lift:{" "}
              <span className="text-white">
                {p.expected_lift.metric} +{p.expected_lift.delta.toFixed(2)}
              </span>{" "}
              · p={p.expected_lift.p.toFixed(2)} · {p.expected_lift.window} ·{" "}
              {p.expected_lift.source}
            </div>
          )}
          {nsm && (
            <div className="flex items-center gap-3 text-xs text-muted flex-wrap">
              <span>
                NSM:{" "}
                <span className="text-white">
                  +{nsm.qualified_clicks_delta} clicks
                </span>
              </span>
              <span>·</span>
              <span>
                rank Δ{" "}
                <span className="text-white">{nsm.rank_positions_delta}</span>
              </span>
              <span>·</span>
              <span>{nsm.window}</span>
              <span>·</span>
              <span>confidence {(nsm.confidence * 100).toFixed(0)}%</span>
            </div>
          )}
          {p.evidence?.length > 0 && (
            <div>
              <div className="text-xs text-muted mb-1">Evidence</div>
              <ul className="text-xs text-white space-y-1">
                {p.evidence.slice(0, 3).map((e, i) => (
                  <li key={i} className="font-mono break-all">
                    · {e.summary}
                  </li>
                ))}
              </ul>
            </div>
          )}
          <div className="text-xs text-muted font-mono">
            tick {p.tick} · finding {p.finding_id.slice(0, 8)}
          </div>
        </div>
      )}
    </div>
  );
}

/* ============================================================ */
/*  Queue wrapper                                                */
/* ============================================================ */

export function OpsQueue({ proposals }: { proposals: DashboardProposal[] }) {
  if (proposals.length === 0) {
    return (
      <p className="text-muted text-sm">
        No pending proposals. The verifier chain has nothing queued for you.
      </p>
    );
  }

  return (
    <div className="space-y-3">
      {proposals.map((p) => (
        <ProposalCard key={`${p.tick}-${p.finding_id}`} p={p} />
      ))}
    </div>
  );
}
