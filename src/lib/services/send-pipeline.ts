import { eq } from "drizzle-orm";

import { getBriefingByDate } from "@/lib/data/briefings";
import { requireDb } from "@/lib/db";
import {
  subscriberBriefingSends,
  subscribers,
  type Article,
  type Briefing,
  type Subscriber,
} from "@/lib/db/schema";
import { env, hasDatabase } from "@/lib/env";
import { formatBriefingDate } from "@/lib/format";
import { createLogger } from "@/lib/logger";
import { isFrequencyDueOn, kstDateString, selectArticlesForCategories } from "@/lib/send-schedule";
import {
  formatEpsEstimate,
  formatEventDate,
  formatRevenueEstimate,
  getUpcomingMarketEvents,
  sessionLabel,
  type MarketEvent,
} from "@/lib/services/calendar";
import { DailyBriefing, type DailyBriefingEvent } from "@/emails/daily-briefing";

const log = createLogger("send-briefing");

const MAX_SEND_ATTEMPTS = 3;

export type SendBriefingResult =
  | { skipped: true; reason: string; date?: string }
  | {
      sent: number;
      failed: number;
      skipped: number;
      due: number;
      date: string;
      briefingId: string;
    };

function siteUrl() {
  return env.NEXT_PUBLIC_SITE_URL ?? "https://wallbrief.com";
}

async function sleep(ms: number) {
  await new Promise((resolve) => setTimeout(resolve, ms));
}

/** Flatten a market event into the preformatted shape the email renders. */
function toEmailEvent(event: MarketEvent): DailyBriefingEvent {
  const eps = formatEpsEstimate(event.epsEstimate);
  const revenue = formatRevenueEstimate(event.revenueEstimate);
  const estimate = [eps && `EPS ${eps}`, revenue && `매출 ${revenue}`].filter(Boolean).join(" · ");

  return {
    date: formatEventDate(event.date),
    label: event.type === "fomc" ? event.label : `${event.symbol} 실적`,
    isFomc: event.type === "fomc",
    session: sessionLabel(event.session),
    estimate: estimate || null,
  };
}

async function deliver(
  subscriber: Subscriber,
  briefing: Briefing,
  articles: Article[],
  events: DailyBriefingEvent[],
): Promise<void> {
  const { Resend } = await import("resend");
  const resend = new Resend(env.RESEND_API_KEY!);

  const base = siteUrl();
  const manageToken = subscriber.manageToken;
  const manageUrl = manageToken
    ? `${base}/preferences?token=${manageToken}`
    : `${base}/preferences`;
  const unsubscribeUrl = manageToken
    ? `${base}/unsubscribe?token=${manageToken}`
    : `${base}/unsubscribe`;
  // Machine-actionable one-click endpoint (RFC 8058) — requires the token.
  const oneClickUrl = manageToken ? `${base}/api/unsubscribe?token=${manageToken}` : null;
  const briefingUrl = `${base}/archive/${briefing.briefingDate}`;

  const { error } = await resend.emails.send({
    from: env.RESEND_FROM_EMAIL!,
    to: subscriber.email,
    subject: `${formatBriefingDate(briefing.briefingDate)} 미국 증시 브리핑`,
    react: DailyBriefing({
      formattedDate: formatBriefingDate(briefing.briefingDate),
      summary: briefing.summary,
      indices: briefing.marketSnapshot.indices,
      articles: articles.map((a) => ({
        slug: a.slug,
        category: a.category,
        title: a.title,
        excerpt: a.excerpt,
      })),
      events,
      briefingUrl,
      articleUrl: (slug) => `${base}/article/${slug}`,
      manageUrl,
      unsubscribeUrl,
    }),
    headers: oneClickUrl
      ? {
          "List-Unsubscribe": `<${oneClickUrl}>`,
          "List-Unsubscribe-Post": "List-Unsubscribe=One-Click",
        }
      : { "List-Unsubscribe": `<${unsubscribeUrl}>` },
  });

  if (error) {
    throw new Error(typeof error === "string" ? error : (error.message ?? "Resend send failed"));
  }
}

async function deliverWithRetry(
  subscriber: Subscriber,
  briefing: Briefing,
  articles: Article[],
  events: DailyBriefingEvent[],
): Promise<void> {
  let lastError: unknown;
  for (let attempt = 1; attempt <= MAX_SEND_ATTEMPTS; attempt++) {
    try {
      await deliver(subscriber, briefing, articles, events);
      return;
    } catch (error) {
      lastError = error;
      if (attempt < MAX_SEND_ATTEMPTS) {
        await sleep(attempt * 500);
      }
    }
  }
  throw lastError instanceof Error ? lastError : new Error("send failed");
}

/**
 * Send today's briefing to every active subscriber whose frequency is due (KST),
 * filtered to their chosen categories. Idempotent per (subscriber, briefing):
 * already-`sent` rows are skipped; prior `failed` rows are retried via upsert.
 */
export async function sendDailyBriefing(options?: { now?: Date }): Promise<SendBriefingResult> {
  if (!hasDatabase()) {
    return { skipped: true, reason: "DATABASE_URL not set" };
  }
  if (!env.RESEND_API_KEY || !env.RESEND_FROM_EMAIL) {
    return { skipped: true, reason: "Resend not configured" };
  }

  const db = requireDb();
  const now = options?.now ?? new Date();
  const briefingDate = kstDateString(now);

  const briefingData = await getBriefingByDate(briefingDate);
  if (!briefingData) {
    return { skipped: true, reason: "No briefing for today", date: briefingDate };
  }
  const { briefing, articles } = briefingData;

  // Fetched once per run, shared across all recipients (calendar is identical for everyone).
  const events = (await getUpcomingMarketEvents({ from: now })).map(toEmailEvent);

  const activeSubscribers = await db
    .select()
    .from(subscribers)
    .where(eq(subscribers.status, "active"));

  const due = activeSubscribers.filter((s) => isFrequencyDueOn(s.preferences.frequency, now));

  if (due.length === 0) {
    return { sent: 0, failed: 0, skipped: 0, due: 0, date: briefingDate, briefingId: briefing.id };
  }

  const priorSends = await db
    .select({
      subscriberId: subscriberBriefingSends.subscriberId,
      status: subscriberBriefingSends.status,
    })
    .from(subscriberBriefingSends)
    .where(eq(subscriberBriefingSends.briefingId, briefing.id));
  const sentSubscriberIds = new Set(
    priorSends.filter((row) => row.status === "sent").map((row) => row.subscriberId),
  );

  let sent = 0;
  let failed = 0;
  let skipped = 0;

  for (const subscriber of due) {
    if (sentSubscriberIds.has(subscriber.id)) {
      skipped++;
      continue;
    }

    const selected = selectArticlesForCategories(articles, subscriber.preferences.categories);

    let status: "sent" | "failed" = "sent";
    let errorMessage: string | null = null;

    try {
      await deliverWithRetry(subscriber, briefing, selected, events);
      sent++;
    } catch (error) {
      status = "failed";
      errorMessage = error instanceof Error ? error.message : "send failed";
      failed++;
      log.error("failed to send briefing", { subscriberId: subscriber.id, error });
    }

    await db
      .insert(subscriberBriefingSends)
      .values({
        subscriberId: subscriber.id,
        briefingId: briefing.id,
        status,
        articleCount: selected.length,
        error: errorMessage,
      })
      .onConflictDoUpdate({
        target: [subscriberBriefingSends.subscriberId, subscriberBriefingSends.briefingId],
        set: { status, articleCount: selected.length, error: errorMessage, createdAt: new Date() },
      });
  }

  log.info("send run complete", { date: briefingDate, due: due.length, sent, failed, skipped });

  return { sent, failed, skipped, due: due.length, date: briefingDate, briefingId: briefing.id };
}
