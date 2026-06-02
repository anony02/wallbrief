"use client";

import { MarketTicker } from "@/components/layout/market-ticker";
import { useMarketSnapshot } from "@/components/providers/market-snapshot-provider";

export function MarketTickerLive() {
  const snapshot = useMarketSnapshot();
  return <MarketTicker indices={snapshot.indices} />;
}
