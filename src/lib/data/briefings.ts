import { asc, desc, eq } from "drizzle-orm";

import { db } from "@/lib/db";
import {
  articles,
  briefings,
  type Article,
  type Briefing,
} from "@/lib/db/schema";
import { hasDatabase } from "@/lib/env";
import { normalizeArticleSlug } from "@/lib/slug";

export type BriefingWithArticles = {
  briefing: Briefing;
  articles: Article[];
};

export type ArchiveListItem = {
  id: string;
  briefingDate: string;
  summary: string;
  tags: string[];
  headline: string;
  indexChange: string;
};

function requireDatabase() {
  if (!hasDatabase() || !db) {
    throw new Error(
      "DATABASE_URL is not set. Add it to .env.local and run npm run db:push.",
    );
  }
  return db;
}

export async function getLatestBriefing(): Promise<BriefingWithArticles | null> {
  if (!hasDatabase() || !db) return null;

  const [briefing] = await db
    .select()
    .from(briefings)
    .orderBy(desc(briefings.briefingDate))
    .limit(1);

  if (!briefing) return null;

  const rows = await db
    .select()
    .from(articles)
    .where(eq(articles.briefingId, briefing.id))
    .orderBy(asc(articles.sortOrder));

  if (rows.length === 0) return null;

  return { briefing, articles: rows };
}

export async function getBriefingByDate(
  date: string,
): Promise<BriefingWithArticles | null> {
  if (!hasDatabase() || !db) return null;

  const [briefing] = await db
    .select()
    .from(briefings)
    .where(eq(briefings.briefingDate, date))
    .limit(1);

  if (!briefing) return null;

  const rows = await db
    .select()
    .from(articles)
    .where(eq(articles.briefingId, briefing.id))
    .orderBy(asc(articles.sortOrder));

  if (rows.length === 0) return null;

  return { briefing, articles: rows };
}

async function fetchArticleBySlugFromDb(slug: string) {
  const database = requireDatabase();

  const [article] = await database
    .select()
    .from(articles)
    .where(eq(articles.slug, slug))
    .limit(1);

  if (!article) return null;

  const [briefing] = await database
    .select()
    .from(briefings)
    .where(eq(briefings.id, article.briefingId))
    .limit(1);

  if (!briefing) return null;

  const related = await database
    .select()
    .from(articles)
    .where(eq(articles.briefingId, briefing.id))
    .orderBy(asc(articles.sortOrder))
    .limit(4);

  return {
    article,
    briefing,
    related: related.filter((a) => a.id !== article.id).slice(0, 3),
  };
}

export async function getArticleBySlug(rawSlug: string) {
  const slug = normalizeArticleSlug(rawSlug);

  if (!hasDatabase() || !db) return null;

  try {
    return await fetchArticleBySlugFromDb(slug);
  } catch (firstError) {
    try {
      return await fetchArticleBySlugFromDb(slug);
    } catch (retryError) {
      console.error("[wallbrief] getArticleBySlug failed:", retryError);
      if (process.env.NODE_ENV === "development") {
        console.error("[wallbrief] first attempt:", firstError);
      }
      return null;
    }
  }
}

export async function listArchiveBriefings(): Promise<ArchiveListItem[]> {
  if (!hasDatabase() || !db) return [];

  const rows = await db
    .select()
    .from(briefings)
    .orderBy(desc(briefings.briefingDate));

  return rows.map((b) => ({
    id: b.id,
    briefingDate: b.briefingDate,
    summary: b.summary,
    tags: b.tags,
    headline: b.summary.slice(0, 40),
    indexChange: b.marketSnapshot.indices[0]?.change ?? "",
  }));
}
