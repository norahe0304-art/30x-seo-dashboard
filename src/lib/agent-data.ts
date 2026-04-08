/**
 * [INPUT]:  Agent output files (pending_actions.json, latest_run.json, memory/)
 *           OR mock data as fallback
 * [OUTPUT]: Typed data for all dashboard pages
 * [POS]:    Data bridge — reads agent JSON output, transforms to dashboard types
 * [PROTOCOL]: Update this header on changes, then check CLAUDE.md
 */

import { promises as fs } from "fs";
import path from "path";
import type {
  AgentAction,
  DailyMetrics,
  ChannelData,
  KeywordRanking,
  Insight,
  LogEntry,
  VisibilityTrend,
} from "./mock-data";

// ── Agent output paths (configurable via env) ──────────────────────
const AGENT_DIR = process.env.AGENT_DATA_DIR
  || path.join(process.env.HOME || "", "Desktop/marketing outreach/ai-marketing-skills/seo-ops");

const PENDING_ACTIONS = path.join(AGENT_DIR, "pending_actions.json");
const LATEST_RUN = path.join(AGENT_DIR, "output/latest_run.json");
const MEMORY_DIR = path.join(AGENT_DIR, "memory");

// ── Helpers ────────────────────────────────────────────────────────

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
    return raw
      .trim()
      .split("\n")
      .filter(Boolean)
      .map((line) => JSON.parse(line) as T);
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

// ── Public API ─────────────────────────────────────────────────────

/**
 * Load pending actions for /ops page.
 * Source: pending_actions.json (written by agent after THINK phase)
 */
export async function loadActions(): Promise<AgentAction[]> {
  interface RawAction {
    id: number;
    status?: string;
    priority?: string;
    category?: string;
    keyword?: string;
    volume?: number;
    description?: string;
    reasoning?: string;
    skill_chain?: string[];
    expected_impact?: string;
  }
  interface PendingFile {
    actions: RawAction[];
    generated?: string;
  }

  const data = await readJSON<PendingFile>(PENDING_ACTIONS);
  if (!data?.actions) return [];

  return data.actions.map((a) => ({
    id: a.id,
    status: (a.status || "pending") as AgentAction["status"],
    priority: (a.priority || "medium") as AgentAction["priority"],
    category: a.category || "",
    keyword: a.keyword || "",
    volume: a.volume || 0,
    reasoning: a.reasoning || a.description || "",
    skill_chain: a.skill_chain || [],
    expected_impact: a.expected_impact || "",
    created_at: data.generated || new Date().toISOString(),
  }));
}

/**
 * Load execution logs for /logs page.
 * Source: memory/executions/*.json
 */
export async function loadLogs(): Promise<LogEntry[]> {
  const execDir = path.join(MEMORY_DIR, "executions");
  const files = await listJSONFiles(execDir);

  interface RawExecution {
    id?: string;
    timestamp?: string;
    category?: string;
    keyword?: string;
    skill_chain?: string[];
    status?: string;
    duration_sec?: number;
    result_summary?: string;
    metrics_before?: { position?: number };
    metrics_after?: { position?: number } | null;
  }

  const logs: LogEntry[] = [];
  for (const f of files) {
    const ex = await readJSON<RawExecution>(f);
    if (!ex) continue;

    logs.push({
      id: ex.id || path.basename(f, ".json"),
      timestamp: ex.timestamp || "",
      action: ex.category || "SEO Action",
      keyword: ex.keyword || "",
      skills_used: ex.skill_chain || [],
      status: (ex.status === "failed" ? "failed" : ex.status === "partial" ? "partial" : "success") as LogEntry["status"],
      duration_sec: ex.duration_sec || 0,
      result_summary: ex.result_summary || "",
      ranking_before: ex.metrics_before?.position,
      ranking_after: ex.metrics_after?.position ?? undefined,
    });
  }

  return logs.sort((a, b) => b.timestamp.localeCompare(a.timestamp));
}

/**
 * Load memory stats for dashboard header.
 */
export async function loadMemoryStats(): Promise<{
  totalExecutions: number;
  totalLearnings: number;
  totalModels: number;
}> {
  const execFiles = await listJSONFiles(path.join(MEMORY_DIR, "executions"));
  const learnFiles = await listJSONFiles(path.join(MEMORY_DIR, "learnings"));
  const modelFiles = await listJSONFiles(path.join(MEMORY_DIR, "models"));

  return {
    totalExecutions: execFiles.length,
    totalLearnings: learnFiles.length,
    totalModels: modelFiles.length,
  };
}

/**
 * Check if agent data is available (vs mock mode).
 */
export async function isAgentConnected(): Promise<boolean> {
  try {
    await fs.access(PENDING_ACTIONS);
    return true;
  } catch {
    return false;
  }
}
