import type { MarketIndex } from "@/lib/db/schema";
import { cn } from "@/lib/utils";

type MarketTickerProps = {
  indices: MarketIndex[];
};

export function MarketTicker({ indices }: MarketTickerProps) {
  return (
    <div className="bg-[#1a1a1a] text-white dark:bg-black">
      <div className="mx-auto flex h-12 max-w-7xl flex-wrap items-center gap-8 overflow-x-auto px-6 lg:gap-12 lg:px-16">
        {indices.map((index) => (
          <div key={index.name} className="flex shrink-0 items-center gap-3">
            <span className="font-mono text-[11px] tracking-wide text-neutral-400">
              {index.name}
            </span>
            <span className="text-sm font-semibold">{index.value}</span>
            <span
              className={cn(
                "font-mono text-xs",
                index.positive ? "text-emerald-400" : "text-red-400",
              )}
            >
              {index.change}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
