"use client";

import { createContext, useContext, useEffect, useState } from "react";

import type { MarketSnapshot } from "@/lib/db/schema";
import { isUsMarketOpen } from "@/lib/market-hours";

const POLL_INTERVAL_MS = 5 * 60 * 1000;
const RECHECK_WHEN_CLOSED_MS = 60 * 1000;

const SnapshotContext = createContext<MarketSnapshot | null>(null);

type Props = {
  initial: MarketSnapshot;
  children: React.ReactNode;
};

export function MarketSnapshotProvider({ initial, children }: Props) {
  const [snapshot, setSnapshot] = useState<MarketSnapshot>(initial);

  useEffect(() => {
    let cancelled = false;
    let timer: ReturnType<typeof setTimeout> | null = null;

    async function tick() {
      if (cancelled) return;

      if (!isUsMarketOpen()) {
        timer = setTimeout(tick, RECHECK_WHEN_CLOSED_MS);
        return;
      }

      try {
        const res = await fetch("/api/snapshot");
        if (res.ok) {
          const data = (await res.json()) as MarketSnapshot;
          if (!cancelled) setSnapshot(data);
        }
      } catch {
        // network error — keep last known snapshot, retry next interval
      }

      if (!cancelled) {
        timer = setTimeout(tick, POLL_INTERVAL_MS);
      }
    }

    tick();

    return () => {
      cancelled = true;
      if (timer) clearTimeout(timer);
    };
  }, []);

  return <SnapshotContext.Provider value={snapshot}>{children}</SnapshotContext.Provider>;
}

export function useMarketSnapshot(): MarketSnapshot {
  const value = useContext(SnapshotContext);
  if (!value) {
    throw new Error("useMarketSnapshot must be used within MarketSnapshotProvider");
  }
  return value;
}
