import { env } from "@/lib/env";
import { createLogger } from "@/lib/logger";

const log = createLogger("calendar");

/** Days of the week-ahead window surfaced in the event calendar. */
export const EVENT_WINDOW_DAYS = 7;

/**
 * Major market-moving large caps. The Finnhub free-tier earnings calendar returns
 * every US ticker reporting in the window (thousands), so we filter to this set to
 * keep the widget/email focused on names that actually move the market.
 */
export const EARNINGS_WATCHLIST = new Set<string>([
  "AAPL",
  "MSFT",
  "NVDA",
  "AMZN",
  "GOOGL",
  "GOOG",
  "META",
  "TSLA",
  "AVGO",
  "ORCL",
  "AMD",
  "NFLX",
  "CRM",
  "ADBE",
  "INTC",
  "CSCO",
  "QCOM",
  "TXN",
  "IBM",
  "MU",
  "JPM",
  "BAC",
  "GS",
  "MS",
  "WFC",
  "C",
  "V",
  "MA",
  "AXP",
  "BRK.B",
  "WMT",
  "COST",
  "HD",
  "MCD",
  "NKE",
  "SBUX",
  "TGT",
  "LOW",
  "XOM",
  "CVX",
  "UNH",
  "JNJ",
  "LLY",
  "PFE",
  "MRK",
  "ABBV",
  "PG",
  "KO",
  "PEP",
  "DIS",
  "BA",
  "CAT",
  "GE",
  "UBER",
]);

/**
 * FOMC decision dates (the second/announcement day of each 2-day meeting), KST/ET
 * date. Finnhub's economic calendar is premium, but the Fed publishes the schedule
 * a year ahead, so we embed it. **Update this list each year.**
 * Source: federalreserve.gov/monetarypolicy/fomccalendars.htm
 */
export const FOMC_DECISION_DATES = [
  "2026-01-28",
  "2026-03-18",
  "2026-04-29",
  "2026-06-17",
  "2026-07-29",
  "2026-09-16",
  "2026-10-28",
  "2026-12-09",
] as const;

export type MarketEventType = "earnings" | "fomc";
export type EarningsSession = "bmo" | "amc" | "dmh";

export type MarketEvent = {
  type: MarketEventType;
  /** YYYY-MM-DD */
  date: string;
  /** Ticker for earnings, null for macro events. */
  symbol: string | null;
  /** Display label (ticker or event name). */
  label: string;
  session: EarningsSession | null;
  epsEstimate: number | null;
  revenueEstimate: number | null;
};

type FinnhubEarningsRow = {
  date?: string;
  symbol?: string;
  hour?: string;
  epsEstimate?: number | null;
  revenueEstimate?: number | null;
};

/** A calendar date (YYYY-MM-DD) in the Asia/Seoul timezone. */
function kstDate(d: Date): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Seoul" }).format(d);
}

function normalizeSession(hour: string | undefined): EarningsSession | null {
  if (hour === "bmo" || hour === "amc" || hour === "dmh") return hour;
  return null;
}

async function fetchEarnings(from: string, to: string): Promise<MarketEvent[]> {
  if (!env.FINNHUB_API_KEY) return [];

  const url = new URL("https://finnhub.io/api/v1/calendar/earnings");
  url.searchParams.set("from", from);
  url.searchParams.set("to", to);
  url.searchParams.set("token", env.FINNHUB_API_KEY);

  let res: Response;
  try {
    res = await fetch(url.toString(), { next: { revalidate: 3600 } });
  } catch (error) {
    log.warn("earnings calendar fetch error", { error });
    return [];
  }

  if (!res.ok) {
    log.warn("earnings calendar request failed", { status: res.status });
    return [];
  }

  const data = (await res.json()) as { earningsCalendar?: FinnhubEarningsRow[] };
  const rows = Array.isArray(data?.earningsCalendar) ? data.earningsCalendar : [];

  const seen = new Set<string>();
  const events: MarketEvent[] = [];

  for (const row of rows) {
    const symbol = row.symbol?.toUpperCase();
    if (!symbol || !row.date || !EARNINGS_WATCHLIST.has(symbol)) continue;

    const key = `${symbol}:${row.date}`;
    if (seen.has(key)) continue;
    seen.add(key);

    events.push({
      type: "earnings",
      date: row.date,
      symbol,
      label: symbol,
      session: normalizeSession(row.hour),
      epsEstimate: typeof row.epsEstimate === "number" ? row.epsEstimate : null,
      revenueEstimate: typeof row.revenueEstimate === "number" ? row.revenueEstimate : null,
    });
  }

  return events;
}

function fomcEvents(from: string, to: string): MarketEvent[] {
  return FOMC_DECISION_DATES.filter((date) => date >= from && date <= to).map((date) => ({
    type: "fomc" as const,
    date,
    symbol: null,
    label: "FOMC 정례회의 · 기준금리 결정",
    session: null,
    epsEstimate: null,
    revenueEstimate: null,
  }));
}

/**
 * This week's market events (earnings for watchlist names + FOMC decisions) with
 * consensus estimates, sorted by date. Macro events sort ahead of earnings on the
 * same day. Degrades gracefully: returns just the FOMC schedule (no estimates)
 * when `FINNHUB_API_KEY` is unset or the earnings request fails.
 */
export async function getUpcomingMarketEvents(options?: {
  from?: Date;
  days?: number;
}): Promise<MarketEvent[]> {
  const fromDate = options?.from ?? new Date();
  const days = options?.days ?? EVENT_WINDOW_DAYS;
  const from = kstDate(fromDate);
  const to = kstDate(new Date(fromDate.getTime() + days * 24 * 60 * 60 * 1000));

  const earnings = await fetchEarnings(from, to);
  const macro = fomcEvents(from, to);

  return [...macro, ...earnings].sort((a, b) => {
    if (a.date !== b.date) return a.date < b.date ? -1 : 1;
    if (a.type !== b.type) return a.type === "fomc" ? -1 : 1;
    return (a.symbol ?? "").localeCompare(b.symbol ?? "");
  });
}

const SESSION_LABELS: Record<EarningsSession, string> = {
  bmo: "장전",
  amc: "장후",
  dmh: "장중",
};

export function sessionLabel(session: EarningsSession | null): string | null {
  return session ? SESSION_LABELS[session] : null;
}

/** "$1.23" consensus EPS, or null when no estimate is published. */
export function formatEpsEstimate(eps: number | null): string | null {
  if (eps === null || !Number.isFinite(eps)) return null;
  const sign = eps < 0 ? "-" : "";
  return `${sign}$${Math.abs(eps).toFixed(2)}`;
}

/** Compact revenue estimate ("$88.5B", "$1.2T"), or null when unavailable. */
export function formatRevenueEstimate(revenue: number | null): string | null {
  if (revenue === null || !Number.isFinite(revenue) || revenue <= 0) return null;
  if (revenue >= 1e12) return `$${(revenue / 1e12).toFixed(2)}T`;
  if (revenue >= 1e9) return `$${(revenue / 1e9).toFixed(1)}B`;
  if (revenue >= 1e6) return `$${(revenue / 1e6).toFixed(0)}M`;
  return `$${revenue.toLocaleString("en-US")}`;
}

const WEEKDAY_NAMES = ["일", "월", "화", "수", "목", "금", "토"] as const;

/** "6/16 (화)" for a YYYY-MM-DD event date. */
export function formatEventDate(dateStr: string): string {
  const date = new Date(`${dateStr}T12:00:00`);
  return `${date.getMonth() + 1}/${date.getDate()} (${WEEKDAY_NAMES[date.getDay()]})`;
}
