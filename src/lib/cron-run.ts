import { db } from "@/lib/db";
import { cronRuns } from "@/lib/db/schema";
import { hasDatabase } from "@/lib/env";
import { createLogger } from "@/lib/logger";

const log = createLogger("cron-run");

/** Persist a cron execution to `cron_runs` for the admin monitoring dashboard. */
export async function recordCronRun(input: {
  job: string;
  startedAt: Date;
  status: "success" | "failure" | "skipped";
  result?: Record<string, unknown>;
  error?: string;
}) {
  if (!hasDatabase() || !db) return;
  const finishedAt = new Date();
  try {
    await db.insert(cronRuns).values({
      job: input.job,
      status: input.status,
      startedAt: input.startedAt,
      finishedAt,
      durationMs: finishedAt.getTime() - input.startedAt.getTime(),
      result: input.result ?? null,
      error: input.error ?? null,
    });
  } catch (insertError) {
    log.error("failed to record cron run", { job: input.job, error: insertError });
  }
}
