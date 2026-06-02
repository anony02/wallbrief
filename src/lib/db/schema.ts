import {
  date,
  integer,
  jsonb,
  pgEnum,
  pgTable,
  text,
  timestamp,
  uniqueIndex,
  uuid,
} from "drizzle-orm/pg-core";

export const sentimentEnum = pgEnum("sentiment", ["positive", "neutral", "negative"]);

export const subscriberStatusEnum = pgEnum("subscriber_status", [
  "pending",
  "active",
  "unsubscribed",
]);

export const subscriberFrequencyEnum = pgEnum("subscriber_frequency", [
  "daily",
  "weekdays",
  "weekly",
]);

export const cronStatusEnum = pgEnum("cron_status", ["success", "failure", "skipped"]);

export const sendStatusEnum = pgEnum("send_status", ["sent", "failed", "skipped"]);

export type SubscriberFrequency = (typeof subscriberFrequencyEnum.enumValues)[number];

export type SubscriberPreferences = {
  categories: string[];
  frequency: SubscriberFrequency;
};

export const DEFAULT_SUBSCRIBER_PREFERENCES: SubscriberPreferences = {
  categories: [],
  frequency: "daily",
};

export const briefings = pgTable(
  "briefings",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    briefingDate: date("briefing_date").notNull(),
    summary: text("summary").notNull(),
    marketSnapshot: jsonb("market_snapshot").$type<MarketSnapshot>().notNull(),
    tags: text("tags").array().notNull().default([]),
    publishedAt: timestamp("published_at", { withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [uniqueIndex("briefings_date_idx").on(table.briefingDate)],
);

export const articles = pgTable("articles", {
  id: uuid("id").defaultRandom().primaryKey(),
  briefingId: uuid("briefing_id")
    .notNull()
    .references(() => briefings.id, { onDelete: "cascade" }),
  slug: text("slug").notNull().unique(),
  category: text("category").notNull(),
  title: text("title").notNull(),
  excerpt: text("excerpt").notNull(),
  body: text("body").notNull(),
  sentiment: sentimentEnum("sentiment").notNull().default("neutral"),
  sortOrder: integer("sort_order").notNull().default(0),
  keyTakeaways: text("key_takeaways").array().notNull().default([]),
  relatedTickers: jsonb("related_tickers").$type<RelatedTicker[]>().notNull().default([]),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});

export const subscribers = pgTable(
  "subscribers",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    email: text("email").notNull(),
    status: subscriberStatusEnum("status").notNull().default("pending"),
    confirmationToken: text("confirmation_token"),
    confirmationSentAt: timestamp("confirmation_sent_at", { withTimezone: true }),
    confirmedAt: timestamp("confirmed_at", { withTimezone: true }),
    manageToken: text("manage_token"),
    preferences: jsonb("preferences")
      .$type<SubscriberPreferences>()
      .notNull()
      .default(DEFAULT_SUBSCRIBER_PREFERENCES),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [
    uniqueIndex("subscribers_email_idx").on(table.email),
    uniqueIndex("subscribers_confirmation_token_idx").on(table.confirmationToken),
    uniqueIndex("subscribers_manage_token_idx").on(table.manageToken),
  ],
);

export type MarketIndex = {
  name: string;
  value: string;
  change: string;
  positive: boolean;
};

export type SectorSnapshot = {
  name: string;
  ticker: string;
  change: string;
  positive: boolean;
};

export type MarketSnapshot = {
  indices: MarketIndex[];
  sectors: SectorSnapshot[];
};

export type RelatedTicker = {
  symbol: string;
  price: string;
  change: string;
  positive: boolean;
};

export const cronRuns = pgTable("cron_runs", {
  id: uuid("id").defaultRandom().primaryKey(),
  job: text("job").notNull(),
  status: cronStatusEnum("status").notNull(),
  startedAt: timestamp("started_at", { withTimezone: true }).notNull(),
  finishedAt: timestamp("finished_at", { withTimezone: true }).notNull(),
  durationMs: integer("duration_ms").notNull(),
  result: jsonb("result").$type<Record<string, unknown>>(),
  error: text("error"),
});

/**
 * One row per (subscriber, briefing) delivery attempt. The unique index makes the
 * send cron idempotent: a re-run skips subscribers already marked `sent` and may
 * retry a prior `failed` row via upsert.
 */
export const subscriberBriefingSends = pgTable(
  "subscriber_briefing_sends",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    subscriberId: uuid("subscriber_id")
      .notNull()
      .references(() => subscribers.id, { onDelete: "cascade" }),
    briefingId: uuid("briefing_id")
      .notNull()
      .references(() => briefings.id, { onDelete: "cascade" }),
    status: sendStatusEnum("status").notNull(),
    articleCount: integer("article_count").notNull().default(0),
    error: text("error"),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [
    uniqueIndex("subscriber_briefing_sends_idx").on(table.subscriberId, table.briefingId),
  ],
);

export type Briefing = typeof briefings.$inferSelect;
export type Article = typeof articles.$inferSelect;
export type Subscriber = typeof subscribers.$inferSelect;
export type CronRun = typeof cronRuns.$inferSelect;
export type SubscriberBriefingSend = typeof subscriberBriefingSends.$inferSelect;
