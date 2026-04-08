/**
 * [INPUT]:  Agent's memory/executions/*.json
 * [OUTPUT]: GET → log entries for /logs page
 * [POS]:    API bridge for /logs page
 * [PROTOCOL]: Update this header on changes, then check CLAUDE.md
 */

import { NextResponse } from "next/server";
import { loadLogs, isAgentConnected } from "@/lib/agent-data";
import { mockLogs } from "@/lib/mock-data";

export async function GET() {
  const connected = await isAgentConnected();

  if (connected) {
    const logs = await loadLogs();
    if (logs.length > 0) {
      return NextResponse.json({ source: "agent", logs });
    }
  }

  return NextResponse.json({ source: "mock", logs: mockLogs });
}
