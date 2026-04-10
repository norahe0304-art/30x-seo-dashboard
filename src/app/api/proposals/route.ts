/**
 * [INPUT]:  @/lib/agent-data loadProposals, loadTickSummary
 * [OUTPUT]: GET → { proposals, vetoes, applied } — cross-joined view
 *           of sandbox proposals with current tick verdicts.
 * [POS]:    API bridge for the /proposals page
 * [PROTOCOL]: 变更时更新此头部，然后检查 CLAUDE.md
 */

import { NextResponse } from "next/server";
import { loadProposals, loadTickSummary, isAgentConnected } from "@/lib/agent-data";

export async function GET() {
  const connected = await isAgentConnected();
  if (!connected) {
    return NextResponse.json({ source: "none", proposals: [], vetoes: [], applied: [] });
  }
  const [proposals, tick] = await Promise.all([loadProposals(), loadTickSummary()]);
  return NextResponse.json({
    source: "agent",
    proposals,
    vetoes: tick?.vetoes ?? [],
    applied: tick?.applied ?? [],
  });
}
