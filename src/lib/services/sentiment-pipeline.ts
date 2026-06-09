import { eq } from "drizzle-orm";

import { NEWS_WINDOW_FALLBACK_MS } from "@/lib/briefing-config";
import { todayKst } from "@/lib/date";
import { requireDb } from "@/lib/db";
import { marketSentiments } from "@/lib/db/schema";
import { hasDatabase } from "@/lib/env";
import { createLogger } from "@/lib/logger";
import { fetchMarketNews } from "@/lib/services/finnhub";
import { scoreSentiment } from "@/lib/services/sentiment";

const log = createLogger("sentiment-pipeline");

function newsWindowStart(): Date {
  return new Date(Date.now() - NEWS_WINDOW_FALLBACK_MS);
}

export async function generateDailySentiment() {
  if (!hasDatabase()) {
    return { skipped: true, reason: "DATABASE_URL not set" };
  }

  const db = requireDb();
  const sentimentDate = todayKst();

  const [existing] = await db
    .select({ id: marketSentiments.id })
    .from(marketSentiments)
    .where(eq(marketSentiments.sentimentDate, sentimentDate))
    .limit(1);

  if (existing) {
    return { skipped: true, reason: "Sentiment already exists", date: sentimentDate };
  }

  const windowStart = newsWindowStart();
  const news = await fetchMarketNews(windowStart);

  if (news.length === 0) {
    throw new Error(
      `No market news in the sentiment window (from ${windowStart.toISOString()}). Check FINNHUB_API_KEY and Finnhub API status.`,
    );
  }

  log.info("sentiment news window opened", {
    windowStart: windowStart.toISOString(),
    candidateCount: news.length,
  });

  const generated = await scoreSentiment(news);

  const [sentiment] = await db
    .insert(marketSentiments)
    .values({
      sentimentDate,
      score: generated.score,
      summary: generated.summary,
      drivers: generated.drivers,
      headlineCount: news.length,
      publishedAt: new Date(),
    })
    .returning();

  return {
    created: true,
    date: sentimentDate,
    score: sentiment!.score,
    headlineCount: news.length,
  };
}
