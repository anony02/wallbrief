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

export const debateSideEnum = pgEnum("debate_side", ["bull", "bear"]);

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

/**
 * One Bull vs Bear debate per day. The unique index on `debate_date` keeps the
 * generate-debate cron idempotent (a re-run for the same day is skipped).
 */
export const debates = pgTable(
  "debates",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    debateDate: date("debate_date").notNull(),
    topic: text("topic").notNull(),
    context: text("context").notNull(),
    bullArgument: text("bull_argument").notNull(),
    bearArgument: text("bear_argument").notNull(),
    bullPoints: text("bull_points").array().notNull().default([]),
    bearPoints: text("bear_points").array().notNull().default([]),
    tags: text("tags").array().notNull().default([]),
    publishedAt: timestamp("published_at", { withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [uniqueIndex("debates_date_idx").on(table.debateDate)],
);

/**
 * One vote per (debate, voter). `voterKey` is an anonymous cookie id; the unique
 * index enforces one vote per reader per debate. Tallies are derived by counting
 * rows here, so there are no denormalized counters to keep in sync.
 */
export const debateVotes = pgTable(
  "debate_votes",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    debateId: uuid("debate_id")
      .notNull()
      .references(() => debates.id, { onDelete: "cascade" }),
    side: debateSideEnum("side").notNull(),
    voterKey: text("voter_key").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [uniqueIndex("debate_votes_idx").on(table.debateId, table.voterKey)],
);

/**
 * One AI market-sentiment reading per day. `score` is a 0 (극도의 공포) to
 * 100 (극도의 탐욕) Fear & Greed gauge derived from the day's headlines. The unique index on
 * `sentiment_date` keeps the generate-sentiment cron idempotent (a re-run for the
 * same day is skipped), and the accumulating rows power the 30-day trend.
 */
export const marketSentiments = pgTable(
  "market_sentiments",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    sentimentDate: date("sentiment_date").notNull(),
    score: integer("score").notNull(),
    summary: text("summary").notNull(),
    drivers: text("drivers").array().notNull().default([]),
    headlineCount: integer("headline_count").notNull().default(0),
    publishedAt: timestamp("published_at", { withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [uniqueIndex("market_sentiments_date_idx").on(table.sentimentDate)],
);

export type DebateSide = (typeof debateSideEnum.enumValues)[number];

export type Briefing = typeof briefings.$inferSelect;
export type Article = typeof articles.$inferSelect;
export type Subscriber = typeof subscribers.$inferSelect;
export type CronRun = typeof cronRuns.$inferSelect;
export type SubscriberBriefingSend = typeof subscriberBriefingSends.$inferSelect;
export type Debate = typeof debates.$inferSelect;
export type DebateVote = typeof debateVotes.$inferSelect;
export type MarketSentiment = typeof marketSentiments.$inferSelect;
