import { and, asc, desc, eq, gte, lt, or, sql } from "drizzle-orm";

import { db } from "@/lib/db";
import { articles, briefings, type Article, type Briefing } from "@/lib/db/schema";
import { hasDatabase } from "@/lib/env";
import { createLogger } from "@/lib/logger";
import { normalizeArticleSlug } from "@/lib/slug";

const log = createLogger("data/briefings");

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
    throw new Error("DATABASE_URL is not set. Add it to .env.local and run npm run db:push.");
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

export async function getBriefingByDate(date: string): Promise<BriefingWithArticles | null> {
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

  const [article] = await database.select().from(articles).where(eq(articles.slug, slug)).limit(1);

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
      log.error("getArticleBySlug failed", { slug, error: retryError, firstError });
      return null;
    }
  }
}

function toArchiveItem(b: Briefing): ArchiveListItem {
  return {
    id: b.id,
    briefingDate: b.briefingDate,
    summary: b.summary,
    tags: b.tags,
    headline: b.summary.slice(0, 40),
    indexChange: b.marketSnapshot.indices[0]?.change ?? "",
  };
}

export async function listArchiveBriefings(): Promise<ArchiveListItem[]> {
  if (!hasDatabase() || !db) return [];

  const rows = await db.select().from(briefings).orderBy(desc(briefings.briefingDate));

  return rows.map(toArchiveItem);
}

export type ArchiveFilterQuery = {
  year?: string;
  category?: string;
  q?: string;
  page: number;
  pageSize: number;
};

export type ArchivePage = {
  items: ArchiveListItem[];
  page: number;
  totalPages: number;
  totalItems: number;
};

export async function listFilteredArchive(query: ArchiveFilterQuery): Promise<ArchivePage> {
  const { year, category, q, page, pageSize } = query;

  if (!hasDatabase() || !db) {
    return { items: [], page: 1, totalPages: 1, totalItems: 0 };
  }

  const conditions = [] as Array<ReturnType<typeof eq>>;

  if (year && /^\d{4}$/.test(year)) {
    const start = `${year}-01-01`;
    const end = `${Number(year) + 1}-01-01`;
    conditions.push(gte(briefings.briefingDate, start), lt(briefings.briefingDate, end));
  }

  if (category) {
    const pattern = `%${category}%`;
    conditions.push(
      or(
        sql`EXISTS (SELECT 1 FROM unnest(${briefings.tags}) AS t WHERE t ILIKE ${pattern})`,
        sql`${briefings.summary} ILIKE ${pattern}`,
      )!,
    );
  }

  const trimmedQ = q?.trim();
  if (trimmedQ) {
    const pattern = `%${trimmedQ}%`;
    conditions.push(
      or(
        sql`${briefings.summary} ILIKE ${pattern}`,
        sql`${briefings.briefingDate}::text ILIKE ${pattern}`,
        sql`EXISTS (SELECT 1 FROM unnest(${briefings.tags}) AS t WHERE t ILIKE ${pattern})`,
      )!,
    );
  }

  const where = conditions.length > 0 ? and(...conditions) : undefined;

  const countRows = await db
    .select({ value: sql<number>`count(*)::int` })
    .from(briefings)
    .where(where);
  const totalItems = countRows[0]?.value ?? 0;

  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
  const safePage = Math.min(Math.max(1, page), totalPages);
  const offset = (safePage - 1) * pageSize;

  const rows = await db
    .select()
    .from(briefings)
    .where(where)
    .orderBy(desc(briefings.briefingDate))
    .limit(pageSize)
    .offset(offset);

  return {
    items: rows.map(toArchiveItem),
    page: safePage,
    totalPages,
    totalItems,
  };
}
