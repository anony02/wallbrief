import { count, desc, eq, ne } from "drizzle-orm";

import { NEWS_WINDOW_FALLBACK_MS } from "@/lib/briefing-config";
import { requireDb } from "@/lib/db";
import { articles, briefings } from "@/lib/db/schema";
import { hasDatabase } from "@/lib/env";
import { createLogger } from "@/lib/logger";
import { fetchMarketNews, fetchMarketSnapshot } from "@/lib/services/finnhub";
import { summarizeNews } from "@/lib/services/openai";

const log = createLogger("briefing");

/** ASCII-only slugs avoid URL encoding issues in routes and links. */
function articleSlugs(briefingDate: string, articleCount: number): string[] {
  return Array.from({ length: articleCount }, (_, index) => `${briefingDate}-${index + 1}`);
}

function todayKst(): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Seoul",
  }).format(new Date());
}

function fallbackNewsWindowStart(): Date {
  return new Date(Date.now() - NEWS_WINDOW_FALLBACK_MS);
}

/** At least 24h of headlines; extend further back if the prior cron was earlier. */
async function getNewsWindowStart(
  db: ReturnType<typeof requireDb>,
  briefingDate: string,
): Promise<Date> {
  const minimumStart = fallbackNewsWindowStart();

  const [prior] = await db
    .select({
      publishedAt: briefings.publishedAt,
      createdAt: briefings.createdAt,
    })
    .from(briefings)
    .where(ne(briefings.briefingDate, briefingDate))
    .orderBy(desc(briefings.briefingDate))
    .limit(1);

  const anchor = prior?.publishedAt ?? prior?.createdAt;
  if (!anchor) return minimumStart;

  return anchor < minimumStart ? anchor : minimumStart;
}

export async function generateDailyBriefing() {
  if (!hasDatabase()) {
    return {
      skipped: true,
      reason: "DATABASE_URL not set",
    };
  }

  const db = requireDb();
  const briefingDate = todayKst();

  const [existing] = await db
    .select()
    .from(briefings)
    .where(eq(briefings.briefingDate, briefingDate))
    .limit(1);

  if (existing) {
    const [row] = await db
      .select({ value: count() })
      .from(articles)
      .where(eq(articles.briefingId, existing.id));

    if (row?.value === 0) {
      await db.delete(briefings).where(eq(briefings.id, existing.id));
    } else {
      return { skipped: true, reason: "Briefing already exists", date: briefingDate };
    }
  }

  const windowStart = await getNewsWindowStart(db, briefingDate);
  let news = await fetchMarketNews(windowStart);
  let effectiveWindowStart = windowStart;

  if (news.length === 0) {
    const fallbackStart = fallbackNewsWindowStart();
    if (fallbackStart.getTime() < windowStart.getTime()) {
      news = await fetchMarketNews(fallbackStart);
      effectiveWindowStart = fallbackStart;
    }
  }

  const marketSnapshot = await fetchMarketSnapshot();

  if (news.length === 0) {
    throw new Error(
      `No market news in the briefing window (from ${effectiveWindowStart.toISOString()}). Check FINNHUB_API_KEY and Finnhub API status.`,
    );
  }

  log.info("news window opened", {
    windowStart: effectiveWindowStart.toISOString(),
    candidateCount: news.length,
  });

  const generated = await summarizeNews(news);
  const slugs = articleSlugs(briefingDate, generated.articles.length);

  const [briefing] = await db
    .insert(briefings)
    .values({
      briefingDate,
      summary: generated.summary,
      tags: generated.tags,
      marketSnapshot,
      publishedAt: new Date(),
    })
    .returning();

  await db.insert(articles).values(
    generated.articles.map((article, index) => ({
      briefingId: briefing!.id,
      slug: slugs[index]!,
      category: article.category,
      title: article.title,
      excerpt: article.excerpt,
      body: article.body,
      sentiment: article.sentiment,
      sortOrder: index + 1,
      keyTakeaways: article.keyTakeaways ?? [],
    })),
  );

  return {
    created: true,
    date: briefingDate,
    articleCount: generated.articles.length,
    candidateCount: news.length,
    windowStart: effectiveWindowStart.toISOString(),
  };
}
