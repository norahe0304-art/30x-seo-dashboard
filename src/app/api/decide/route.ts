/**
 * [INPUT]: POST { finding_id, tick, decision: "approved"|"rejected" }
 *          Reads the target sandbox proposal file under
 *          $AGENT_DATA_DIR/sandbox/proposals/{tick}/{finding_id}.json
 * [OUTPUT]: Rewrites the proposal file with the human decision. The
 *          apply cron will pick up status="approved" entries on its
 *          next run and ship them through githubPrExecutor.
 * [POS]: The HITL hand-off point. Dashboard → filesystem message
 *        queue → agent apply cron. No shared DB, no websockets, no
 *        RPC — the filesystem IS the API.
 * [PROTOCOL]: 变更时更新此头部，然后检查 CLAUDE.md
 */

import { NextResponse } from "next/server";
import { promises as fs } from "fs";
import path from "path";

const AGENT_DIR = process.env.AGENT_DATA_DIR
  || path.join(process.env.HOME || "", "Desktop/seo-ops/tenants/jetpartners.aero");

interface DecideBody {
  finding_id: string;
  tick: string;
  decision: "approved" | "rejected";
}

export async function POST(req: Request) {
  let body: DecideBody;
  try {
    body = (await req.json()) as DecideBody;
  } catch {
    return NextResponse.json({ ok: false, error: "invalid json body" }, { status: 400 });
  }

  const { finding_id, tick, decision } = body;
  if (!finding_id || !tick || !decision) {
    return NextResponse.json(
      { ok: false, error: "finding_id, tick, and decision are required" },
      { status: 400 },
    );
  }
  if (decision !== "approved" && decision !== "rejected") {
    return NextResponse.json(
      { ok: false, error: `decision must be 'approved' or 'rejected' (got ${decision})` },
      { status: 400 },
    );
  }

  // Resolve + sandbox the path: the input is untrusted, we must guarantee
  // the final path still lives under the sandbox proposals dir.
  const proposalsRoot = path.resolve(AGENT_DIR, "sandbox/proposals");
  const target = path.resolve(proposalsRoot, tick, `${finding_id}.json`);
  if (!target.startsWith(proposalsRoot + path.sep)) {
    return NextResponse.json({ ok: false, error: "path escapes sandbox" }, { status: 400 });
  }

  let raw: string;
  try {
    raw = await fs.readFile(target, "utf-8");
  } catch {
    return NextResponse.json({ ok: false, error: "proposal not found" }, { status: 404 });
  }

  let record: Record<string, unknown>;
  try {
    record = JSON.parse(raw) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ ok: false, error: "proposal file malformed" }, { status: 500 });
  }

  const current = record.status as string | undefined;
  // Guard against double-decide or racing with the apply cron
  if (current === "applied") {
    return NextResponse.json(
      { ok: false, error: "already applied — cannot change decision", status: current },
      { status: 409 },
    );
  }
  if (current === "rejected" && decision === "approved") {
    // Allow re-approving a rejected one
  }

  record.status = decision;
  record.decided_by = "human";
  record.decided_at = new Date().toISOString();

  await fs.writeFile(target, JSON.stringify(record, null, 2), "utf-8");

  return NextResponse.json({ ok: true, finding_id, tick, status: decision });
}
