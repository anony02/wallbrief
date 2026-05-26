import { eq } from "drizzle-orm";

import { requireDb } from "@/lib/db";
import { articles, briefings } from "@/lib/db/schema";
import { hasDatabase } from "@/lib/env";
import { fetchMarketNews, fetchMarketSnapshot } from "@/lib/services/finnhub";
import { summarizeNews } from "@/lib/services/openai";

function slugify(text: string) {
  return text
    .toLowerCase()
    .replace(/[^\w\s-]/g, "")
    .replace(/\s+/g, "-")
    .slice(0, 80);
}

function todayKst(): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Seoul",
  }).format(new Date());
}

export async function generateDailyBriefing() {
  if (!hasDatabase()) {
    return {
      skipped: true,
      reason: "DATABASE_URL not set — using mock data on the website",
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
    return { skipped: true, reason: "Briefing already exists", date: briefingDate };
  }

  const news = await fetchMarketNews();
  const marketSnapshot = await fetchMarketSnapshot();

  const generated = await summarizeNews(
    news.map((n) => ({ headline: n.headline, summary: n.summary })),
  );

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
      briefingId: briefing.id,
      slug: slugify(article.title) || `article-${index + 1}`,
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
  };
}
