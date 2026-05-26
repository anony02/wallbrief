import { config } from "dotenv";

config({ path: ".env.local" });

async function main() {
  const { requireDb } = await import("../src/lib/db");
  const { articles, briefings } = await import("../src/lib/db/schema");
  const { mockArticles, mockBriefing } = await import("../src/lib/data/mock");

  const db = requireDb();

  const { eq } = await import("drizzle-orm");

  const [existing] = await db
    .select()
    .from(briefings)
    .where(eq(briefings.briefingDate, mockBriefing.briefingDate))
    .limit(1);

  if (existing) {
    console.log("Seed skipped: briefing already exists for", mockBriefing.briefingDate);
    return;
  }

  const [briefing] = await db
    .insert(briefings)
    .values({
      briefingDate: mockBriefing.briefingDate,
      summary: mockBriefing.summary,
      marketSnapshot: mockBriefing.marketSnapshot,
      tags: mockBriefing.tags,
      publishedAt: mockBriefing.publishedAt,
    })
    .returning();

  await db.insert(articles).values(
    mockArticles.map((article) => ({
      briefingId: briefing.id,
      slug: article.slug,
      category: article.category,
      title: article.title,
      excerpt: article.excerpt,
      body: article.body,
      sentiment: article.sentiment,
      sortOrder: article.sortOrder,
      keyTakeaways: article.keyTakeaways,
      relatedTickers: article.relatedTickers,
    })),
  );

  console.log("Seeded briefing", briefing.briefingDate, "with", mockArticles.length, "articles");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
