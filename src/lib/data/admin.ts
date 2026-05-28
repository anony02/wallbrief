import { desc, sql } from "drizzle-orm";

import { db } from "@/lib/db";
import {
  briefings,
  cronRuns,
  subscribers,
  type CronRun,
  type SubscriberFrequency,
} from "@/lib/db/schema";
import { hasDatabase } from "@/lib/env";
import { createLogger } from "@/lib/logger";

const log = createLogger("data/admin");

export type SubscriberStats = {
  total: number;
  active: number;
  pending: number;
  unsubscribed: number;
  confirmationsSent: number;
  newLast7Days: number;
  newLast30Days: number;
  byFrequency: Record<SubscriberFrequency, number>;
  topCategories: { category: string; count: number }[];
};

export type CronStats = {
  total: number;
  success: number;
  failure: number;
  skipped: number;
  lastRunAt: Date | null;
  lastSuccessAt: Date | null;
};

export type BriefingStats = {
  total: number;
  latestDate: string | null;
};

const ZERO_FREQUENCY: Record<SubscriberFrequency, number> = {
  daily: 0,
  weekdays: 0,
  weekly: 0,
};

const EMPTY_SUBSCRIBER_STATS: SubscriberStats = {
  total: 0,
  active: 0,
  pending: 0,
  unsubscribed: 0,
  confirmationsSent: 0,
  newLast7Days: 0,
  newLast30Days: 0,
  byFrequency: { ...ZERO_FREQUENCY },
  topCategories: [],
};

const EMPTY_CRON_STATS: CronStats = {
  total: 0,
  success: 0,
  failure: 0,
  skipped: 0,
  lastRunAt: null,
  lastSuccessAt: null,
};

const EMPTY_BRIEFING_STATS: BriefingStats = { total: 0, latestDate: null };

export async function getSubscriberStats(): Promise<SubscriberStats> {
  if (!hasDatabase() || !db) return EMPTY_SUBSCRIBER_STATS;

  try {
    const [counts] = await db
      .select({
        total: sql<number>`count(*)::int`,
        active: sql<number>`count(*) filter (where ${subscribers.status} = 'active')::int`,
        pending: sql<number>`count(*) filter (where ${subscribers.status} = 'pending')::int`,
        unsubscribed: sql<number>`count(*) filter (where ${subscribers.status} = 'unsubscribed')::int`,
        confirmationsSent: sql<number>`count(*) filter (where ${subscribers.confirmationSentAt} is not null)::int`,
        newLast7Days: sql<number>`count(*) filter (where ${subscribers.createdAt} >= now() - interval '7 days')::int`,
        newLast30Days: sql<number>`count(*) filter (where ${subscribers.createdAt} >= now() - interval '30 days')::int`,
      })
      .from(subscribers);

    const frequencyRows = await db
      .select({
        frequency: sql<SubscriberFrequency>`(${subscribers.preferences} ->> 'frequency')::text`,
        count: sql<number>`count(*)::int`,
      })
      .from(subscribers)
      .where(sql`${subscribers.status} = 'active'`)
      .groupBy(sql`(${subscribers.preferences} ->> 'frequency')`);

    const byFrequency: Record<SubscriberFrequency, number> = { ...ZERO_FREQUENCY };
    for (const row of frequencyRows) {
      if (row.frequency === "daily" || row.frequency === "weekdays" || row.frequency === "weekly") {
        byFrequency[row.frequency] = row.count;
      }
    }

    const categoryRows = await db.execute<{ category: string; count: number }>(sql`
      select category, count(*)::int as count
      from ${subscribers},
           jsonb_array_elements_text(${subscribers.preferences} -> 'categories') as category
      where ${subscribers.status} = 'active'
      group by category
      order by count desc
      limit 8
    `);

    const topCategories = (categoryRows.rows ?? categoryRows).map((row) => ({
      category: String(row.category),
      count: Number(row.count),
    }));

    return {
      total: counts?.total ?? 0,
      active: counts?.active ?? 0,
      pending: counts?.pending ?? 0,
      unsubscribed: counts?.unsubscribed ?? 0,
      confirmationsSent: counts?.confirmationsSent ?? 0,
      newLast7Days: counts?.newLast7Days ?? 0,
      newLast30Days: counts?.newLast30Days ?? 0,
      byFrequency,
      topCategories,
    };
  } catch (error) {
    log.error("getSubscriberStats failed", { error });
    return EMPTY_SUBSCRIBER_STATS;
  }
}

export async function getCronStats(): Promise<CronStats> {
  if (!hasDatabase() || !db) return EMPTY_CRON_STATS;

  try {
    const [counts] = await db
      .select({
        total: sql<number>`count(*)::int`,
        success: sql<number>`count(*) filter (where ${cronRuns.status} = 'success')::int`,
        failure: sql<number>`count(*) filter (where ${cronRuns.status} = 'failure')::int`,
        skipped: sql<number>`count(*) filter (where ${cronRuns.status} = 'skipped')::int`,
        lastRunAt: sql<Date | null>`max(${cronRuns.finishedAt})`,
        lastSuccessAt: sql<Date | null>`max(${cronRuns.finishedAt}) filter (where ${cronRuns.status} = 'success')`,
      })
      .from(cronRuns);

    return {
      total: counts?.total ?? 0,
      success: counts?.success ?? 0,
      failure: counts?.failure ?? 0,
      skipped: counts?.skipped ?? 0,
      lastRunAt: counts?.lastRunAt ? new Date(counts.lastRunAt) : null,
      lastSuccessAt: counts?.lastSuccessAt ? new Date(counts.lastSuccessAt) : null,
    };
  } catch (error) {
    log.error("getCronStats failed", { error });
    return EMPTY_CRON_STATS;
  }
}

export async function getRecentCronRuns(limit = 10): Promise<CronRun[]> {
  if (!hasDatabase() || !db) return [];

  try {
    return await db.select().from(cronRuns).orderBy(desc(cronRuns.finishedAt)).limit(limit);
  } catch (error) {
    log.error("getRecentCronRuns failed", { error });
    return [];
  }
}

export type RecentSubscriber = {
  email: string;
  status: string;
  createdAt: Date;
  confirmedAt: Date | null;
};

export async function getRecentSubscribers(limit = 10): Promise<RecentSubscriber[]> {
  if (!hasDatabase() || !db) return [];

  try {
    const rows = await db
      .select({
        email: subscribers.email,
        status: subscribers.status,
        createdAt: subscribers.createdAt,
        confirmedAt: subscribers.confirmedAt,
      })
      .from(subscribers)
      .orderBy(desc(subscribers.createdAt))
      .limit(limit);
    return rows;
  } catch (error) {
    log.error("getRecentSubscribers failed", { error });
    return [];
  }
}

export async function getBriefingStats(): Promise<BriefingStats> {
  if (!hasDatabase() || !db) return EMPTY_BRIEFING_STATS;

  try {
    const [row] = await db
      .select({
        total: sql<number>`count(*)::int`,
        latestDate: sql<string | null>`max(${briefings.briefingDate})::text`,
      })
      .from(briefings);

    return {
      total: row?.total ?? 0,
      latestDate: row?.latestDate ?? null,
    };
  } catch (error) {
    log.error("getBriefingStats failed", { error });
    return EMPTY_BRIEFING_STATS;
  }
}
