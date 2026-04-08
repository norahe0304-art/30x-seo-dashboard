/**
 * [INPUT]:  Agent's pending_actions.json
 * [OUTPUT]: GET → action list, POST → update action status
 * [POS]:    API bridge for /ops page
 * [PROTOCOL]: Update this header on changes, then check CLAUDE.md
 */

import { NextResponse } from "next/server";
import { loadActions, isAgentConnected } from "@/lib/agent-data";
import { mockActions } from "@/lib/mock-data";

export async function GET() {
  const connected = await isAgentConnected();

  if (connected) {
    const actions = await loadActions();
    return NextResponse.json({ source: "agent", actions });
  }

  // fallback to mock data for demo mode
  return NextResponse.json({ source: "mock", actions: mockActions });
}
