import { NextResponse } from "next/server";

import { recordCronRun } from "@/lib/cron-run";
import { env } from "@/lib/env";
import { createLogger } from "@/lib/logger";
import { sendDailyBriefing } from "@/lib/services/send-pipeline";

export const runtime = "nodejs";
export const maxDuration = 300;

const log = createLogger("cron/send-briefing");

const JOB_NAME = "send-briefing";

export async function GET(request: Request) {
  const authHeader = request.headers.get("authorization");
  const secret = env.CRON_SECRET;

  if (!secret || authHeader !== `Bearer ${secret}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const startedAt = new Date();

  try {
    const result = await sendDailyBriefing();
    await recordCronRun({
      job: JOB_NAME,
      startedAt,
      status: "skipped" in result ? "skipped" : "success",
      result: result as Record<string, unknown>,
    });
    return NextResponse.json({ ok: true, ...result });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Briefing send failed";
    log.error("briefing send failed", { error });
    await recordCronRun({ job: JOB_NAME, startedAt, status: "failure", error: message });
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
