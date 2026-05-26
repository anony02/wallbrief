import { env } from "@/lib/env";
import type { MarketIndex, MarketSnapshot } from "@/lib/db/schema";

const INDEX_SYMBOLS = [
  { name: "S&P 500", symbol: "^GSPC" },
  { name: "NASDAQ", symbol: "^IXIC" },
  { name: "DOW", symbol: "^DJI" },
] as const;

type QuoteResponse = {
  c: number;
  d: number;
  dp: number;
};

export async function fetchMarketSnapshot(): Promise<MarketSnapshot> {
  if (!env.FINNHUB_API_KEY) {
    return {
      indices: [
        { name: "S&P 500", value: "—", change: "—", positive: true },
        { name: "NASDAQ", value: "—", change: "—", positive: true },
        { name: "DOW", value: "—", change: "—", positive: true },
      ],
      sectors: [],
    };
  }

  const indices: MarketIndex[] = [];

  for (const item of INDEX_SYMBOLS) {
    const url = new URL("https://finnhub.io/api/v1/quote");
    url.searchParams.set("symbol", item.symbol);
    url.searchParams.set("token", env.FINNHUB_API_KEY);

    const res = await fetch(url.toString(), { next: { revalidate: 300 } });
    if (!res.ok) continue;

    const data = (await res.json()) as QuoteResponse;
    const positive = data.dp >= 0;
    indices.push({
      name: item.name,
      value: data.c.toLocaleString("en-US", { maximumFractionDigits: 2 }),
      change: `${positive ? "+" : ""}${data.dp.toFixed(2)}%`,
      positive,
    });
  }

  return {
    indices,
    sectors: [],
  };
}

export async function fetchMarketNews() {
  if (!env.FINNHUB_API_KEY) return [];

  const url = new URL("https://finnhub.io/api/v1/news");
  url.searchParams.set("category", "general");
  url.searchParams.set("token", env.FINNHUB_API_KEY);

  const res = await fetch(url.toString());
  if (!res.ok) return [];

  const data = (await res.json()) as Array<{
    headline: string;
    summary: string;
    source: string;
  }>;

  return data.slice(0, 20);
}
