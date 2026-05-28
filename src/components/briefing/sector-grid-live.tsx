"use client";

import { SectorGrid } from "@/components/briefing/sector-grid";
import { useMarketSnapshot } from "@/components/providers/market-snapshot-provider";

export function SectorGridLive() {
  const snapshot = useMarketSnapshot();
  return <SectorGrid sectors={snapshot.sectors} />;
}
