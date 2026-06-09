import { asc, desc, gte } from "drizzle-orm";

import { db } from "@/lib/db";
import { marketSentiments, type MarketSentiment } from "@/lib/db/schema";
import { hasDatabase } from "@/lib/env";

export type SentimentTrendPoint = {
  date: string;
  score: number;
};

export async function getLatestSentiment(): Promise<MarketSentiment | null> {
  if (!hasDatabase() || !db) return null;

  const [sentiment] = await db
    .select()
    .from(marketSentiments)
    .orderBy(desc(marketSentiments.sentimentDate))
    .limit(1);

  return sentiment ?? null;
}

/**
 * The last `days` of sentiment readings (oldest → newest) for the trend chart.
 * Filters by date string, which sorts lexicographically for ISO YYYY-MM-DD.
 */
export async function getSentimentTrend(days = 30): Promise<SentimentTrendPoint[]> {
  if (!hasDatabase() || !db) return [];

  const since = new Date(Date.now() - days * 24 * 60 * 60 * 1000).toISOString().slice(0, 10);

  const rows = await db
    .select({ date: marketSentiments.sentimentDate, score: marketSentiments.score })
    .from(marketSentiments)
    .where(gte(marketSentiments.sentimentDate, since))
    .orderBy(asc(marketSentiments.sentimentDate));

  return rows;
}
