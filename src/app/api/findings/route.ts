/**
 * [INPUT]:  @/lib/agent-data loadFindings
 * [OUTPUT]: GET → { source, findings } — raw Phase 2/3 findings
 *           from reports/current/findings.json
 * [POS]:    API bridge for the /findings page
 * [PROTOCOL]: 变更时更新此头部，然后检查 CLAUDE.md
 */

import { NextResponse } from "next/server";
import { loadFindings, isAgentConnected } from "@/lib/agent-data";

export async function GET() {
  const connected = await isAgentConnected();
  if (!connected) {
    return NextResponse.json({ source: "none", findings: [] });
  }
  const findings = await loadFindings();
  return NextResponse.json({ source: "agent", findings });
}
