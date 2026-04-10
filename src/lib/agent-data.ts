/**
 * [INPUT]:  seo-ops TypeScript agent outputs under $AGENT_DATA_DIR:
 *           reports/current/{tick,findings,diff}.json,
 *           sandbox/proposals/{tick}/*.json,
 *           ledger/ledger.ndjson, output/latest_run.json,
 *           memory/executions/*.json (legacy shim bridge)
 * [OUTPUT]: Typed Phase 2/3 loaders — loadTickSummary, loadFindings,
 *           loadProposals, loadTickHistory — plus legacy adapters
 *           (loadActions, loadLogs, loadMemoryStats, isAgentConnected)
 *           so existing pages keep working.
 * [POS]:    Dashboard ↔ agent bridge. Single source of truth for the
 *           filesystem shape of the agent's tenant directory. Every
 *           API route and page read path flows through here.
 * [PROTOCOL]: 变更时更新此头部，然后检查 CLAUDE.md
 */

import { promises as fs } from "fs";
import path from "path";
import type {
  AgentAction,
  LogEntry,
} from "./mock-data";

/* ============================================================ */
/*  Tenant directory resolution                                  */
/* ============================================================ */

// Default points at the current primary tenant. Override with
// AGENT_DATA_DIR in .env.local for multi-tenant or relocation.
const AGENT_DIR = process.env.AGENT_DATA_DIR
  || path.join(process.env.HOME || "", "Desktop/seo-ops/tenants/jetpartners.aero");

const CURRENT_DIR = path.join(AGENT_DIR, "reports/current");
const TICK_JSON = path.join(CURRENT_DIR, "tick.json");
const FINDINGS_JSON = path.join(CURRENT_DIR, "findings.json");
const DIFF_JSON = path.join(CURRENT_DIR, "diff.json");

const SANDBOX_DIR = path.join(AGENT_DIR, "sandbox/proposals");
const LEDGER_NDJSON = path.join(AGENT_DIR, "ledger/ledger.ndjson");
const LATEST_RUN = path.join(AGENT_DIR, "output/latest_run.json");

// Legacy shim — still present for /ops + /logs compatibility
const PENDING_ACTIONS = path.join(AGENT_DIR, "pending_actions.json");
const MEMORY_DIR = path.join(AGENT_DIR, "memory");

/* ============================================================ */
/*  Phase 2/3 types — mirror seo-ops core/finding.ts + loop.ts   */
/* ============================================================ */

export type FindingStatus = "new" | "persisting" | "regressed" | "resolved";

export interface EvidenceItem {
  kind: string;
  summary: string;
  data?: Record<string, unknown>;
}

export interface ProposedDiff {
  executor: string;
  payload: {
    op: string;
    rationale?: string;
    nsm_impact?: NsmImpact;
    [key: string]: unknown;
  };
  preview: string;
  rollback?: unknown;
}

export interface NsmImpact {
  qualified_clicks_delta: number;
  rank_positions_delta: number;
  window: "7d" | "14d" | "28d" | "90d";
  confidence: number;
}

export interface DashboardFinding {
  id: string;
  signal: string;
  locator: string;
  severity: number;
  confidence: number;
  blast_radius: number;
  time_constant: string;
  status: FindingStatus;
  first_seen: string;
  last_seen: string;
  evidence: EvidenceItem[];
  proposed_diff: ProposedDiff | null;
  expected_lift?: {
    metric: string;
    delta: number;
    p: number;
    window: string;
    source: string;
  };
  history?: Array<{ at: string; from: string | null; to: string }>;
}

export interface DashboardVeto {
  finding_id: string;
  verifier: string;
  reason: string;
}

export interface DashboardApplied {
  finding_id: string;
  executor: string;
  ok: boolean;
  note: string;
}

export interface DashboardTickSummary {
  now: string;
  tenant: string;
  fired_signals: string[];
  counts: {
    total: number;
    new: number;
    persisting: number;
    regressed: number;
    resolved: number;
    proposed: number;
    vetoes: number;
    applied: number;
    errors: number;
  };
  vetoes: DashboardVeto[];
  applied: DashboardApplied[];
  errors: Array<{ stage: string; source?: string; analyzer?: string; error: string }>;
}

export type ProposalStatus =
  | "pending"
  | "approved"
  | "rejected"
  | "applied"
  | "failed";

export interface DashboardProposal {
  finding_id: string;
  signal: string;
  locator: string;
  severity: number;
  confidence: number;
  tick: string; // tick timestamp directory
  diff: ProposedDiff;
  evidence: EvidenceItem[];
  generated_at: string;
  expected_lift?: {
    metric: string;
    delta: number;
    p: number;
    window: string;
    source: string;
  };

  /* HITL state machine — written by sandbox executor, flipped by
     /api/decide, finalised by the apply cron. Older sandbox files
     that predate the state machine get normalised to "pending". */
  status: ProposalStatus;
  decided_by: string | null;
  decided_at: string | null;
  applied_at: string | null;
  pr_url: string | null;
  error: string | null;
}

export interface DashboardTickHistoryEntry {
  at: string;
  fired: number;
  findings: number;
  new: number;
  regressed: number;
  resolved: number;
  proposed?: number;
  vetoes: number;
  applied?: number;
  dry_run: boolean;
}

/* ============================================================ */
/*  Helpers                                                       */
/* ============================================================ */

async function readJSON<T>(filePath: string): Promise<T | null> {
  try {
    const raw = await fs.readFile(filePath, "utf-8");
    return JSON.parse(raw) as T;
  } catch {
    return null;
  }
}

async function readJSONL<T>(filePath: string): Promise<T[]> {
  try {
    const raw = await fs.readFile(filePath, "utf-8");
    return raw.trim().split("\n").filter(Boolean).map((l) => JSON.parse(l) as T);
  } catch {
    return [];
  }
}

async function listDirs(dir: string): Promise<string[]> {
  try {
    const entries = await fs.readdir(dir, { withFileTypes: true });
    return entries.filter((e) => e.isDirectory()).map((e) => e.name);
  } catch {
    return [];
  }
}

async function listJSONFiles(dir: string): Promise<string[]> {
  try {
    const files = await fs.readdir(dir);
    return files.filter((f) => f.endsWith(".json")).map((f) => path.join(dir, f));
  } catch {
    return [];
  }
}

/* ============================================================ */
/*  Phase 2/3 public API                                         */
/* ============================================================ */

/**
 * Latest tick summary — counts, fired signals, vetoes, applied.
 * Source: reports/current/tick.json
 */
export async function loadTickSummary(): Promise<DashboardTickSummary | null> {
  const tick = await readJSON<DashboardTickSummary>(TICK_JSON);
  if (!tick) return null;
  // Older ticks may lack vetoes/applied/proposed — fill in safe defaults
  return {
    ...tick,
    counts: {
      ...tick.counts,
      proposed: tick.counts.proposed ?? 0,
      applied: tick.counts.applied ?? 0,
    },
    vetoes: tick.vetoes ?? [],
    applied: tick.applied ?? [],
    errors: tick.errors ?? [],
  };
}

/**
 * All findings from the latest tick.
 * Source: reports/current/findings.json
 */
export async function loadFindings(): Promise<DashboardFinding[]> {
  const findings = await readJSON<DashboardFinding[]>(FINDINGS_JSON);
  return findings ?? [];
}

/**
 * All sandbox proposal records across ticks, newest tick first.
 * Source: sandbox/proposals/{tick}/*.json
 */
export async function loadProposals(): Promise<DashboardProposal[]> {
  const tickDirs = (await listDirs(SANDBOX_DIR)).sort().reverse();
  const out: DashboardProposal[] = [];
  for (const tick of tickDirs) {
    const files = await listJSONFiles(path.join(SANDBOX_DIR, tick));
    for (const f of files) {
      const p = await readJSON<Partial<DashboardProposal>>(f);
      if (!p || !p.finding_id) continue;
      // Normalise older proposals (pre-HITL) so everything has a status.
      out.push({
        ...(p as DashboardProposal),
        tick,
        status: (p.status as ProposalStatus) ?? "pending",
        decided_by: p.decided_by ?? null,
        decided_at: p.decided_at ?? null,
        applied_at: p.applied_at ?? null,
        pr_url: p.pr_url ?? null,
        error: p.error ?? null,
      });
    }
  }
  return out;
}

/**
 * Historical tick ledger — append-only log of every tick run.
 * Source: ledger/ledger.ndjson
 */
export async function loadTickHistory(): Promise<DashboardTickHistoryEntry[]> {
  interface Raw {
    at: string;
    tick: Omit<DashboardTickHistoryEntry, "at">;
  }
  const rows = await readJSONL<Raw>(LEDGER_NDJSON);
  return rows.map((r) => ({ at: r.at, ...r.tick }));
}

/**
 * Raw latest_run.json — older legacy-shim rollup. Kept for ops page
 * backwards compatibility during transition.
 */
export async function loadLatestRun(): Promise<unknown | null> {
  return readJSON(LATEST_RUN);
}

/* ============================================================ */
/*  Legacy adapters — still used by /ops and /logs during       */
/*  transition. Each is a thin translation on top of new data.  */
/* ============================================================ */

/**
 * /ops pending actions — now derived from current findings so the
 * page reflects the real TS-agent state instead of stale shim JSON.
 */
export async function loadActions(): Promise<AgentAction[]> {
  const findings = await loadFindings();
  if (findings.length === 0) {
    // fall back to legacy pending_actions.json if present
    interface PendingFile { actions?: Array<Record<string, unknown>>; generated?: string }
    const legacy = await readJSON<PendingFile>(PENDING_ACTIONS);
    if (!legacy?.actions) return [];
    return legacy.actions.map((a, i) => ({
      id: (a.id as number) ?? i + 1,
      status: ((a.status as string) || "pending") as AgentAction["status"],
      priority: ((a.priority as string) || "medium") as AgentAction["priority"],
      category: (a.category as string) || "",
      keyword: (a.keyword as string) || "",
      volume: (a.volume as number) || 0,
      reasoning: ((a.reasoning as string) || (a.description as string) || ""),
      skill_chain: (a.skill_chain as string[]) || [],
      expected_impact: (a.expected_impact as string) || "",
      created_at: legacy.generated || new Date().toISOString(),
    }));
  }

  return findings.map((f, i) => ({
    id: i + 1,
    status: (f.proposed_diff ? "approved" : "pending") as AgentAction["status"],
    priority: (f.severity >= 0.8 ? "high" : f.severity >= 0.4 ? "medium" : "low") as AgentAction["priority"],
    category: f.signal,
    keyword: f.locator,
    volume: Math.round((f.expected_lift?.delta ?? 0) * 10),
    reasoning: f.evidence[0]?.summary ?? "",
    skill_chain: [f.signal.split(".")[0] || "agent"],
    expected_impact: f.proposed_diff?.payload?.rationale as string | undefined ?? "",
    created_at: f.last_seen,
  }));
}

/**
 * /logs — derived from the tick ledger so entries reflect real runs.
 */
export async function loadLogs(): Promise<LogEntry[]> {
  const ticks = await loadTickHistory();
  return ticks
    .slice(-200)
    .reverse()
    .map((t, i): LogEntry => ({
      id: `tick-${t.at}`,
      timestamp: t.at,
      action: t.dry_run ? "Dry run tick" : "Apply tick",
      keyword: `${t.findings} findings · ${t.proposed ?? 0} proposed`,
      skills_used: ["seo-ops", "verifier-chain"],
      status: (t.vetoes > 0 && (t.applied ?? 0) === 0 ? "partial" : "success") as LogEntry["status"],
      duration_sec: 0,
      result_summary: `+${t.new} new · ~${t.regressed} regressed · -${t.resolved} resolved · ${t.vetoes} vetoed · ${t.applied ?? 0} applied`,
    }));
}

export async function loadMemoryStats(): Promise<{
  totalExecutions: number;
  totalLearnings: number;
  totalModels: number;
}> {
  const [ticks, proposals, findings] = await Promise.all([
    loadTickHistory(),
    loadProposals(),
    loadFindings(),
  ]);
  return {
    totalExecutions: ticks.length,
    totalLearnings: proposals.length,
    totalModels: findings.length,
  };
}

export async function isAgentConnected(): Promise<boolean> {
  try {
    await fs.access(TICK_JSON);
    return true;
  } catch {
    try {
      await fs.access(PENDING_ACTIONS);
      return true;
    } catch {
      return false;
    }
  }
}
