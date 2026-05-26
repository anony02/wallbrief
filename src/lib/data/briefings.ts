import { asc, desc, eq } from "drizzle-orm";

import { db } from "@/lib/db";
import { articles, briefings } from "@/lib/db/schema";
import { withDbFallback } from "@/lib/data/db-query";
import {
  mockArchiveBriefings,
  mockArticles,
  mockBriefing,
} from "@/lib/data/mock";

export type BriefingWithArticles = {
  briefing: typeof mockBriefing;
  articles: typeof mockArticles;
};

const mockLatest: BriefingWithArticles = {
  briefing: mockBriefing,
  articles: mockArticles,
};

export async function getLatestBriefing(): Promise<BriefingWithArticles> {
  return withDbFallback(async () => {
    const [briefing] = await db!
      .select()
      .from(briefings)
      .orderBy(desc(briefings.briefingDate))
      .limit(1);

    if (!briefing) {
      return mockLatest;
    }

    const rows = await db!
      .select()
      .from(articles)
      .where(eq(articles.briefingId, briefing.id))
      .orderBy(asc(articles.sortOrder));

    if (rows.length === 0) {
      return mockLatest;
    }

    return { briefing, articles: rows };
  }, mockLatest);
}

export async function getBriefingByDate(date: string) {
  return withDbFallback(async () => {
    const [briefing] = await db!
      .select()
      .from(briefings)
      .where(eq(briefings.briefingDate, date))
      .limit(1);

    if (!briefing) return null;

    const rows = await db!
      .select()
      .from(articles)
      .where(eq(articles.briefingId, briefing.id))
      .orderBy(asc(articles.sortOrder));

    return { briefing, articles: rows };
  }, date === mockBriefing.briefingDate ? mockLatest : null);
}

export async function getArticleBySlug(slug: string) {
  const mockResult = (() => {
    const article = mockArticles.find((a) => a.slug === slug);
    if (!article) return null;
    return {
      article,
      briefing: mockBriefing,
      related: mockArticles.filter((a) => a.slug !== slug).slice(0, 3),
    };
  })();

  return withDbFallback(async () => {
    const [article] = await db!
      .select()
      .from(articles)
      .where(eq(articles.slug, slug))
      .limit(1);

    if (!article) return null;

    const [briefing] = await db!
      .select()
      .from(briefings)
      .where(eq(briefings.id, article.briefingId))
      .limit(1);

    if (!briefing) return null;

    const related = await db!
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
  }, mockResult);
}

export type ArchiveListItem = {
  id: string;
  briefingDate: string;
  summary: string;
  tags: string[];
  headline: string;
  indexChange: string;
};

const mockArchiveList: ArchiveListItem[] = mockArchiveBriefings.map((item) => ({
  id: item.id,
  briefingDate: item.briefingDate,
  summary: item.summary,
  tags: item.tags,
  headline: item.headline,
  indexChange: item.indexChange,
}));

export async function listArchiveBriefings(): Promise<ArchiveListItem[]> {
  return withDbFallback(async () => {
    const rows = await db!
      .select()
      .from(briefings)
      .orderBy(desc(briefings.briefingDate))
      .limit(20);

    if (rows.length === 0) {
      return mockArchiveList;
    }

    return rows.map((b) => ({
      id: b.id,
      briefingDate: b.briefingDate,
      summary: b.summary,
      tags: b.tags,
      headline: b.summary.slice(0, 40),
      indexChange: b.marketSnapshot.indices[0]?.change ?? "",
    }));
  }, mockArchiveList);
}
