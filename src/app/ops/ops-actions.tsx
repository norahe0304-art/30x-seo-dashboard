/**
 * [INPUT]:  @/lib/mock-data types (AgentAction, ActionStatus),
 *           lucide-react icons, @/components/card Card
 * [OUTPUT]: Client island — receives the server-loaded action list
 *           and hosts local approve/reject state.
 * [POS]:    Split out of /ops/page.tsx so the parent can stay a
 *           server component and read agent-data directly.
 * [PROTOCOL]: 变更时更新此头部，然后检查 CLAUDE.md
 */

"use client";

import { useState } from "react";
import { Card } from "@/components/card";
import {
  Check,
  X,
  ChevronDown,
  ChevronUp,
  AlertTriangle,
} from "lucide-react";
import type { AgentAction, ActionStatus } from "@/lib/mock-data";

const priorityStyles: Record<AgentAction["priority"], string> = {
  high: "tag-red",
  medium: "tag-yellow",
  low: "tag-gray",
};

function ActionCard({
  action,
  onApprove,
  onReject,
}: {
  action: AgentAction;
  onApprove: () => void;
  onReject: () => void;
}) {
  const [expanded, setExpanded] = useState(false);

  return (
    <div className="border border-border rounded-2xl p-5 hover:bg-card-hover transition-colors">
      <div className="flex items-start justify-between gap-4">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-2">
            <span className="text-xs text-muted uppercase tracking-widest font-mono">
              {action.category}
            </span>
            <span className={`tag ${priorityStyles[action.priority]}`}>
              {action.priority}
            </span>
          </div>
          <h3 className="text-white font-semibold text-base font-mono break-all">
            {action.keyword}
          </h3>
          <p className="text-sm text-muted mt-1 line-clamp-2">
            {action.reasoning}
          </p>
        </div>

        {action.status === "pending" && (
          <div className="flex items-center gap-2 shrink-0">
            <button
              onClick={onApprove}
              className="flex items-center gap-1.5 px-4 py-2 rounded-full bg-accent-green/15 text-accent-green text-sm hover:bg-accent-green/25 transition-colors"
            >
              <Check className="w-4 h-4" /> Approve
            </button>
            <button
              onClick={onReject}
              className="flex items-center gap-1.5 px-4 py-2 rounded-full bg-accent-red/15 text-accent-red text-sm hover:bg-accent-red/25 transition-colors"
            >
              <X className="w-4 h-4" /> Reject
            </button>
          </div>
        )}
        {action.status === "approved" && (
          <span className="tag tag-green">Approved</span>
        )}
        {action.status === "rejected" && (
          <span className="tag tag-red">Rejected</span>
        )}
        {action.status === "running" && (
          <span className="tag tag-blue">Running...</span>
        )}
        {action.status === "done" && <span className="tag tag-green">Done</span>}
      </div>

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
        <div className="mt-3 pt-3 border-t border-border space-y-2">
          <div>
            <span className="text-xs text-muted">Skill chain: </span>
            <span className="text-xs text-accent-blue">
              {action.skill_chain.join(" → ")}
            </span>
          </div>
          <div>
            <span className="text-xs text-muted">Expected impact: </span>
            <span className="text-xs text-white">{action.expected_impact}</span>
          </div>
        </div>
      )}
    </div>
  );
}

export function OpsActions({
  initialActions,
}: {
  initialActions: AgentAction[];
}) {
  const [actions, setActions] = useState<AgentAction[]>(initialActions);

  function updateStatus(id: number, status: ActionStatus) {
    setActions((prev) =>
      prev.map((a) => (a.id === id ? { ...a, status } : a)),
    );
  }

  const pending = actions.filter((a) => a.status === "pending");
  const decided = actions.filter((a) => a.status !== "pending");

  if (actions.length === 0) {
    return (
      <Card>
        <p className="text-muted text-sm">
          No actions queued. Run{" "}
          <code className="text-accent-blue">
            tsx scripts/seo-tick.ts jetpartners.aero --phase2
          </code>{" "}
          to populate this list.
        </p>
      </Card>
    );
  }

  return (
    <>
      {pending.length > 0 && (
        <Card>
          <div className="flex items-center gap-2 mb-4">
            <AlertTriangle className="w-4 h-4 text-accent-yellow" />
            <h3 className="text-white font-semibold">
              Awaiting Your Decision ({pending.length})
            </h3>
          </div>
          <div className="space-y-3">
            {pending.map((action) => (
              <ActionCard
                key={action.id}
                action={action}
                onApprove={() => updateStatus(action.id, "approved")}
                onReject={() => updateStatus(action.id, "rejected")}
              />
            ))}
          </div>
        </Card>
      )}

      {decided.length > 0 && (
        <Card>
          <h3 className="text-white font-semibold mb-4">
            Decided ({decided.length})
          </h3>
          <div className="space-y-3">
            {decided.map((action) => (
              <ActionCard
                key={action.id}
                action={action}
                onApprove={() => updateStatus(action.id, "approved")}
                onReject={() => updateStatus(action.id, "rejected")}
              />
            ))}
          </div>
        </Card>
      )}
    </>
  );
}
