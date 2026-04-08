"use client";

import { useState } from "react";
import { Card, SectionHeader } from "@/components/card";
import {
  Check,
  X,
  Pencil,
  ChevronDown,
  ChevronUp,
  Zap,
  Clock,
  AlertTriangle,
} from "lucide-react";
import { mockActions, type AgentAction, type ActionStatus } from "@/lib/mock-data";

const priorityStyles = {
  high: "tag-red",
  medium: "tag-yellow",
  low: "tag-gray",
};

const categoryIcons: Record<string, string> = {
  "Money Page": "\uD83D\uDCB0",
  "Page 1 Push": "\uD83C\uDFAF",
  "Trend Hijack": "\uD83D\uDD25",
  "Content Refresh": "\uD83D\uDD04",
  "AI Visibility": "\uD83E\uDD16",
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
      {/* Header Row */}
      <div className="flex items-start justify-between gap-4">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-2">
            <span className="text-lg">
              {categoryIcons[action.category] || "\u26A1"}
            </span>
            <span className="text-xs text-muted uppercase tracking-widest">
              {action.category}
            </span>
            <span className={`tag ${priorityStyles[action.priority]}`}>
              {action.priority}
            </span>
          </div>
          <h3 className="text-white font-semibold text-base">
            &ldquo;{action.keyword}&rdquo;
            <span className="text-muted font-normal text-sm ml-2">
              {action.volume.toLocaleString()}/mo
            </span>
          </h3>
          <p className="text-sm text-muted mt-1 line-clamp-2">
            {action.reasoning}
          </p>
        </div>

        {/* Approve / Reject Buttons */}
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
        {action.status === "done" && (
          <span className="tag tag-green">Done</span>
        )}
      </div>

      {/* Expand */}
      <button
        onClick={() => setExpanded(!expanded)}
        className="flex items-center gap-1 text-xs text-muted mt-3 hover:text-accent-blue transition-colors"
      >
        {expanded ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
        {expanded ? "Less" : "Details"}
      </button>

      {expanded && (
        <div className="mt-3 pt-3 border-t border-border space-y-2">
          <div>
            <span className="text-xs text-muted">Skill Chain: </span>
            <span className="text-xs text-accent-blue">
              {action.skill_chain.join(" → ")}
            </span>
          </div>
          <div>
            <span className="text-xs text-muted">Expected Impact: </span>
            <span className="text-xs text-white">{action.expected_impact}</span>
          </div>
        </div>
      )}
    </div>
  );
}

export default function OpsPage() {
  const [actions, setActions] = useState<AgentAction[]>(mockActions);

  function updateStatus(id: number, status: ActionStatus) {
    setActions((prev) =>
      prev.map((a) => (a.id === id ? { ...a, status } : a)),
    );
  }

  const pending = actions.filter((a) => a.status === "pending");
  const decided = actions.filter((a) => a.status !== "pending");

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <SectionHeader
          title="Agent Ops"
          subtitle="Review and approve Agent recommendations"
        />
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 px-4 py-2 rounded-full bg-card border border-border">
            <Clock className="w-4 h-4 text-muted" />
            <span className="text-sm text-muted">Last run: Today 8:00 AM</span>
          </div>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-4 gap-4">
        <div className="bg-card border border-border rounded-2xl p-4 text-center">
          <div className="text-2xl font-semibold text-accent-yellow">{pending.length}</div>
          <div className="text-xs text-muted uppercase tracking-wider mt-1">Pending</div>
        </div>
        <div className="bg-card border border-border rounded-2xl p-4 text-center">
          <div className="text-2xl font-semibold text-accent-green">
            {actions.filter((a) => a.status === "approved" || a.status === "done").length}
          </div>
          <div className="text-xs text-muted uppercase tracking-wider mt-1">Approved</div>
        </div>
        <div className="bg-card border border-border rounded-2xl p-4 text-center">
          <div className="text-2xl font-semibold text-accent-red">
            {actions.filter((a) => a.status === "rejected").length}
          </div>
          <div className="text-xs text-muted uppercase tracking-wider mt-1">Rejected</div>
        </div>
        <div className="bg-card border border-border rounded-2xl p-4 text-center">
          <div className="text-2xl font-semibold text-accent-blue">
            {actions.filter((a) => a.status === "running").length}
          </div>
          <div className="text-xs text-muted uppercase tracking-wider mt-1">Running</div>
        </div>
      </div>

      {/* Pending Actions */}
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

      {/* Decided Actions */}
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
    </div>
  );
}
