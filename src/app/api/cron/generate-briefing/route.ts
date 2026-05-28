import { NextResponse } from "next/server";

import { env } from "@/lib/env";
import { createLogger } from "@/lib/logger";
import { generateDailyBriefing } from "@/lib/services/briefing-pipeline";

export const runtime = "nodejs";
export const maxDuration = 300;

const log = createLogger("cron/generate-briefing");

export async function GET(request: Request) {
  const authHeader = request.headers.get("authorization");
  const secret = env.CRON_SECRET;

  if (!secret || authHeader !== `Bearer ${secret}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const result = await generateDailyBriefing();
    return NextResponse.json({ ok: true, ...result });
  } catch (error) {
    log.error("briefing generation failed", { error });
    return NextResponse.json(
      {
        error: error instanceof Error ? error.message : "Briefing generation failed",
      },
      { status: 500 },
    );
  }
}
