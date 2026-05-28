import { NextResponse } from "next/server";

import { db } from "@/lib/db";
import { cronRuns } from "@/lib/db/schema";
import { env, hasDatabase } from "@/lib/env";
import { createLogger } from "@/lib/logger";
import { generateDailyBriefing } from "@/lib/services/briefing-pipeline";

export const runtime = "nodejs";
export const maxDuration = 300;

const log = createLogger("cron/generate-briefing");

const JOB_NAME = "generate-briefing";

async function recordRun(input: {
  startedAt: Date;
  status: "success" | "failure" | "skipped";
  result?: Record<string, unknown>;
  error?: string;
}) {
  if (!hasDatabase() || !db) return;
  const finishedAt = new Date();
  try {
    await db.insert(cronRuns).values({
      job: JOB_NAME,
      status: input.status,
      startedAt: input.startedAt,
      finishedAt,
      durationMs: finishedAt.getTime() - input.startedAt.getTime(),
      result: input.result ?? null,
      error: input.error ?? null,
    });
  } catch (insertError) {
    log.error("failed to record cron run", { error: insertError });
  }
}

export async function GET(request: Request) {
  const authHeader = request.headers.get("authorization");
  const secret = env.CRON_SECRET;

  if (!secret || authHeader !== `Bearer ${secret}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const startedAt = new Date();

  try {
    const result = await generateDailyBriefing();
    await recordRun({
      startedAt,
      status: result.skipped ? "skipped" : "success",
      result: result as Record<string, unknown>,
    });
    return NextResponse.json({ ok: true, ...result });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Briefing generation failed";
    log.error("briefing generation failed", { error });
    await recordRun({ startedAt, status: "failure", error: message });
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
