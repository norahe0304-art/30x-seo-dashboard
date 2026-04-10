/**
 * [INPUT]:  @/lib/agent-data loadTickSummary, loadTickHistory
 * [OUTPUT]: GET → { current, history } — current tick summary plus
 *           the append-only ledger of every prior run.
 * [POS]:    API bridge for the /ops home overview + history charts
 * [PROTOCOL]: 变更时更新此头部，然后检查 CLAUDE.md
 */

import { NextResponse } from "next/server";
import { loadTickSummary, loadTickHistory, isAgentConnected } from "@/lib/agent-data";

export async function GET() {
  const connected = await isAgentConnected();
  if (!connected) {
    return NextResponse.json({ source: "none", current: null, history: [] });
  }
  const [current, history] = await Promise.all([loadTickSummary(), loadTickHistory()]);
  return NextResponse.json({ source: "agent", current, history });
}
