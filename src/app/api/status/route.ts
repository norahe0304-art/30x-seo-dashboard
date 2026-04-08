/**
 * [INPUT]:  Agent connection check + memory stats
 * [OUTPUT]: GET → { connected, memoryStats, domain }
 * [POS]:    Health check for dashboard header
 * [PROTOCOL]: Update this header on changes, then check CLAUDE.md
 */

import { NextResponse } from "next/server";
import { isAgentConnected, loadMemoryStats } from "@/lib/agent-data";

export async function GET() {
  const connected = await isAgentConnected();
  const stats = connected ? await loadMemoryStats() : null;

  return NextResponse.json({
    connected,
    memoryStats: stats,
    domain: process.env.AGENT_DOMAIN || "jetpartners.aero",
  });
}
