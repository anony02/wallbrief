import { NEWS_CANDIDATE_CAP } from "@/lib/briefing-config";
import { env } from "@/lib/env";
import type { MarketIndex, MarketSnapshot, SectorSnapshot } from "@/lib/db/schema";

/** ETF proxies — Finnhub free tier often rejects index tickers (^GSPC, etc.). */
const INDEX_SYMBOLS = [
  { name: "S&P 500", symbol: "SPY" },
  { name: "NASDAQ", symbol: "QQQ" },
  { name: "DOW", symbol: "DIA" },
] as const;

const SECTOR_ETFS = [
  { name: "기술", ticker: "XLK" },
  { name: "헬스케어", ticker: "XLV" },
  { name: "금융", ticker: "XLF" },
  { name: "에너지", ticker: "XLE" },
  { name: "산업재", ticker: "XLI" },
  { name: "소비재", ticker: "XLY" },
] as const;

type QuoteResponse = {
  c?: number;
  dp?: number;
};

type FinnhubNewsRow = {
  category: string;
  datetime: number;
  headline: string;
  id: number;
  image: string;
  related: string;
  source: string;
  summary: string;
  url: string;
};

export type MarketNewsItem = {
  headline: string;
  summary: string;
  source: string;
  datetime: number;
  url: string;
};

function placeholderIndex(name: string): MarketIndex {
  return { name, value: "—", change: "—", positive: true };
}

function parseQuote(name: string, symbol: string, data: unknown): MarketIndex | null {
  if (!data || typeof data !== "object") {
    console.warn("[finnhub] invalid quote response", { symbol });
    return null;
  }

  const quote = data as QuoteResponse;
  const price = quote.c;

  if (typeof price !== "number" || !Number.isFinite(price) || price <= 0) {
    console.warn("[finnhub] missing or zero price", { symbol, c: quote.c });
    return null;
  }

  const value = price.toLocaleString("en-US", { maximumFractionDigits: 2 });

  if (typeof quote.dp !== "number" || !Number.isFinite(quote.dp)) {
    console.warn("[finnhub] missing percent change", { symbol });
    return { name, value, change: "—", positive: true };
  }

  const positive = quote.dp >= 0;
  return {
    name,
    value,
    change: `${positive ? "+" : ""}${quote.dp.toFixed(2)}%`,
    positive,
  };
}

export async function fetchMarketSnapshot(): Promise<MarketSnapshot> {
  if (!env.FINNHUB_API_KEY) {
    return {
      indices: INDEX_SYMBOLS.map((item) => placeholderIndex(item.name)),
      sectors: [],
    };
  }

  const indices: MarketIndex[] = [];

  for (const item of INDEX_SYMBOLS) {
    try {
      const url = new URL("https://finnhub.io/api/v1/quote");
      url.searchParams.set("symbol", item.symbol);
      url.searchParams.set("token", env.FINNHUB_API_KEY);

      const res = await fetch(url.toString(), { next: { revalidate: 300 } });
      if (!res.ok) {
        console.warn("[finnhub] quote request failed", {
          symbol: item.symbol,
          status: res.status,
        });
        indices.push(placeholderIndex(item.name));
        continue;
      }

      const data: unknown = await res.json();
      const parsed = parseQuote(item.name, item.symbol, data);
      indices.push(parsed ?? placeholderIndex(item.name));
    } catch (error) {
      console.warn("[finnhub] quote fetch error", {
        symbol: item.symbol,
        error: error instanceof Error ? error.message : error,
      });
      indices.push(placeholderIndex(item.name));
    }
  }

  const sectors: SectorSnapshot[] = [];

  for (const etf of SECTOR_ETFS) {
    try {
      const url = new URL("https://finnhub.io/api/v1/quote");
      url.searchParams.set("symbol", etf.ticker);
      url.searchParams.set("token", env.FINNHUB_API_KEY);

      const res = await fetch(url.toString(), { next: { revalidate: 300 } });
      if (!res.ok) continue;

      const data = (res as Response).json ? await res.json() : null;
      const quote = data as QuoteResponse;

      if (typeof quote?.dp === "number" && Number.isFinite(quote.dp)) {
        sectors.push({
          name: etf.name,
          ticker: etf.ticker,
          change: `${quote.dp >= 0 ? "+" : ""}${quote.dp.toFixed(2)}%`,
          positive: quote.dp >= 0,
        });
      }
    } catch {
      // skip failed sector fetch
    }
  }

  return { indices, sectors };
}

export async function fetchMarketNews(
  since: Date,
  cap = NEWS_CANDIDATE_CAP,
): Promise<MarketNewsItem[]> {
  if (!env.FINNHUB_API_KEY) {
    throw new Error("FINNHUB_API_KEY is not configured");
  }

  const url = new URL("https://finnhub.io/api/v1/news");
  url.searchParams.set("category", "general");
  url.searchParams.set("token", env.FINNHUB_API_KEY);

  const res = await fetch(url.toString());
  if (!res.ok) {
    throw new Error(`Finnhub news request failed (${res.status})`);
  }

  const data = (await res.json()) as FinnhubNewsRow[];
  const sinceUnix = Math.floor(since.getTime() / 1000);

  const inWindow = data
    .filter(
      (item) =>
        typeof item.datetime === "number" &&
        item.datetime >= sinceUnix &&
        item.headline &&
        item.summary,
    )
    .sort((a, b) => b.datetime - a.datetime);

  if (inWindow.length > cap) {
    console.info(`[finnhub] ${inWindow.length} articles in window; using newest ${cap}`);
  }

  return inWindow.slice(0, cap).map((item) => ({
    headline: item.headline,
    summary: item.summary,
    source: item.source,
    datetime: item.datetime,
    url: item.url,
  }));
}
