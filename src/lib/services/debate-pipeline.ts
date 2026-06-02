import { eq } from "drizzle-orm";

import { NEWS_WINDOW_FALLBACK_MS } from "@/lib/briefing-config";
import { todayKst } from "@/lib/date";
import { requireDb } from "@/lib/db";
import { debates } from "@/lib/db/schema";
import { hasDatabase } from "@/lib/env";
import { createLogger } from "@/lib/logger";
import { generateDebate } from "@/lib/services/debate";
import { fetchMarketNews } from "@/lib/services/finnhub";

const log = createLogger("debate-pipeline");

function newsWindowStart(): Date {
  return new Date(Date.now() - NEWS_WINDOW_FALLBACK_MS);
}

export async function generateDailyDebate() {
  if (!hasDatabase()) {
    return { skipped: true, reason: "DATABASE_URL not set" };
  }

  const db = requireDb();
  const debateDate = todayKst();

  const [existing] = await db
    .select({ id: debates.id })
    .from(debates)
    .where(eq(debates.debateDate, debateDate))
    .limit(1);

  if (existing) {
    return { skipped: true, reason: "Debate already exists", date: debateDate };
  }

  const windowStart = newsWindowStart();
  const news = await fetchMarketNews(windowStart);

  if (news.length === 0) {
    throw new Error(
      `No market news in the debate window (from ${windowStart.toISOString()}). Check FINNHUB_API_KEY and Finnhub API status.`,
    );
  }

  log.info("debate news window opened", {
    windowStart: windowStart.toISOString(),
    candidateCount: news.length,
  });

  const generated = await generateDebate(news);

  const [debate] = await db
    .insert(debates)
    .values({
      debateDate,
      topic: generated.topic,
      context: generated.context,
      bullArgument: generated.bull.argument,
      bearArgument: generated.bear.argument,
      bullPoints: generated.bull.points,
      bearPoints: generated.bear.points,
      tags: generated.tags,
      publishedAt: new Date(),
    })
    .returning();

  return {
    created: true,
    date: debateDate,
    topic: debate!.topic,
    candidateCount: news.length,
  };
}
