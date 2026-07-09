"use client";

import { useState } from "react";
import { Card, SectionHeader, DemoDataBadge } from "@/components/card";
import {
  CheckCircle,
  XCircle,
  AlertCircle,
  ChevronDown,
  ChevronUp,
  Clock,
  ArrowRight,
} from "lucide-react";
import { mockLogs, type LogEntry } from "@/lib/mock-data";

const statusConfig = {
  success: { icon: CheckCircle, color: "text-accent-green", tag: "tag-green" },
  failed: { icon: XCircle, color: "text-accent-red", tag: "tag-red" },
  partial: { icon: AlertCircle, color: "text-accent-yellow", tag: "tag-yellow" },
};

function LogRow({ log }: { log: LogEntry }) {
  const [expanded, setExpanded] = useState(false);
  const cfg = statusConfig[log.status];
  const StatusIcon = cfg.icon;
  const time = new Date(log.timestamp).toLocaleString("en-US", {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });

  return (
    <div className="border-b border-border last:border-0 py-4">
      <div
        className="flex items-center gap-4 cursor-pointer"
        onClick={() => setExpanded(!expanded)}
      >
        <StatusIcon className={`w-5 h-5 shrink-0 ${cfg.color}`} />

        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <span className="text-sm text-white font-medium">
              {log.action}
            </span>
            <span className="text-sm text-muted">&mdash;</span>
            <span className="text-sm text-accent-blue">{log.keyword}</span>
          </div>
          <div className="flex items-center gap-3 mt-1">
            <span className="text-xs text-muted flex items-center gap-1">
              <Clock className="w-3 h-3" /> {time}
            </span>
            <span className="text-xs text-muted">
              {log.duration_sec}s
            </span>
            <span className={`tag ${cfg.tag}`}>{log.status}</span>
            {log.ranking_before !== undefined && log.ranking_after !== undefined && (
              <span className="text-xs text-accent-green flex items-center gap-1">
                #{log.ranking_before} <ArrowRight className="w-3 h-3" /> #{log.ranking_after}
              </span>
            )}
          </div>
        </div>

        {expanded ? (
          <ChevronUp className="w-4 h-4 text-muted shrink-0" />
        ) : (
          <ChevronDown className="w-4 h-4 text-muted shrink-0" />
        )}
      </div>

      {expanded && (
        <div className="ml-9 mt-3 space-y-2">
          <div>
            <span className="text-xs text-muted">Skills Used: </span>
            <span className="text-xs text-accent-blue">
              {log.skills_used.join(" \u2192 ")}
            </span>
          </div>
          <div>
            <span className="text-xs text-muted">Result: </span>
            <span className="text-xs text-white">{log.result_summary}</span>
          </div>
        </div>
      )}
    </div>
  );
}

export default function LogsPage() {
  const [filter, setFilter] = useState<"all" | "success" | "failed" | "partial">("all");

  const filtered =
    filter === "all" ? mockLogs : mockLogs.filter((l) => l.status === filter);

  const successCount = mockLogs.filter((l) => l.status === "success").length;
  const failedCount = mockLogs.filter((l) => l.status === "failed").length;

  return (
    <div className="space-y-8">
      <SectionHeader
        title="Agent Logs"
        subtitle="Execution history and skill performance"
        badge={<DemoDataBadge />}
      />

      {/* Summary */}
      <div className="grid grid-cols-4 gap-4">
        <div className="bg-card border border-border rounded-2xl p-4 text-center">
          <div className="text-2xl font-semibold text-white">{mockLogs.length}</div>
          <div className="text-xs text-muted uppercase tracking-wider mt-1">
            Total Runs
          </div>
        </div>
        <div className="bg-card border border-border rounded-2xl p-4 text-center">
          <div className="text-2xl font-semibold text-accent-green">{successCount}</div>
          <div className="text-xs text-muted uppercase tracking-wider mt-1">
            Success
          </div>
        </div>
        <div className="bg-card border border-border rounded-2xl p-4 text-center">
          <div className="text-2xl font-semibold text-accent-red">{failedCount}</div>
          <div className="text-xs text-muted uppercase tracking-wider mt-1">
            Failed
          </div>
        </div>
        <div className="bg-card border border-border rounded-2xl p-4 text-center">
          <div className="text-2xl font-semibold text-accent-blue">
            {Math.round(
              mockLogs.reduce((a, l) => a + l.duration_sec, 0) / mockLogs.length,
            )}
            s
          </div>
          <div className="text-xs text-muted uppercase tracking-wider mt-1">
            Avg Duration
          </div>
        </div>
      </div>

      {/* Filter */}
      <div className="flex items-center gap-2">
        {(["all", "success", "failed", "partial"] as const).map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`px-4 py-1.5 rounded-full text-sm transition-colors ${
              filter === f
                ? "bg-accent-blue/15 text-accent-blue"
                : "text-muted hover:text-white hover:bg-card"
            }`}
          >
            {f.charAt(0).toUpperCase() + f.slice(1)}
          </button>
        ))}
      </div>

      {/* Log List */}
      <Card>
        {filtered.map((log) => (
          <LogRow key={log.id} log={log} />
        ))}
        {filtered.length === 0 && (
          <p className="text-muted text-sm text-center py-8">
            No logs matching this filter.
          </p>
        )}
      </Card>
    </div>
  );
}
