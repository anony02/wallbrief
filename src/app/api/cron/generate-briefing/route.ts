import { NextResponse } from "next/server";

import { env } from "@/lib/env";
import { generateDailyBriefing } from "@/lib/services/briefing-pipeline";

export const runtime = "nodejs";
export const maxDuration = 300;

export async function GET(request: Request) {
  const authHeader = request.headers.get("authorization");
  const secret = env.CRON_SECRET;

  if (secret && authHeader !== `Bearer ${secret}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const result = await generateDailyBriefing();
    return NextResponse.json({ ok: true, ...result });
  } catch (error) {
    console.error("[cron/generate-briefing]", error);
    return NextResponse.json(
      {
        error:
          error instanceof Error ? error.message : "Briefing generation failed",
      },
      { status: 500 },
    );
  }
}
